// ══════════════════════════════════════════════════════════════════════════
// ACCÈS : qui voit quoi, et où partent les modifications
//
// Une seule appli, deux visages :
//   public  (par défaut) : les recettes de la base sont en lecture seule. Ce que
//           l'utilisateur ajoute reste sur son téléphone (IndexedDB). Pas de stats.
//   admin   (connectée)  : toutes les modifications partent en base.
//
// Masquer des boutons ne protège rien : c'est la base qui refuse les écritures
// de toute autre personne, voir supabase/securite.sql.
// Entrée admin : appui long sur le logo.
// ══════════════════════════════════════════════════════════════════════════

// Les utilisateurs peuvent-ils ajouter leurs recettes et changer leur planning
// (sur leur téléphone seulement) ? false : ils ne font que consulter.
const PERSO_ACTIF = true;

const SESSION_KEY = 'planner-menus-session-v1';
let session = null;   // { access_token, refresh_token, expires_at (s), email }
try { session = JSON.parse(localStorage.getItem(SESSION_KEY)); } catch {}

const estAdmin = () => !!session;
const peutAjouter = () => estAdmin() || PERSO_ACTIF;
const estPerso = r => !!r && String(r.id).startsWith('perso-');
const peutModifier = r => estAdmin() || (PERSO_ACTIF && estPerso(r));

function syncAcces(){
  document.body.classList.toggle('est-admin', estAdmin());
  document.body.classList.toggle('peut-ajouter', peutAjouter());
}

// ── Session ───────────────────────────────────────────────────────────────
function garderSession(s){
  session = s;
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {}
  syncAcces();
}

async function demanderJeton(type, corps){
  const res = await fetch(`${SB}/auth/v1/token?grant_type=${type}`, {
    method: 'POST',
    headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(corps)
  });
  if (!res.ok) throw Object.assign(new Error(`Auth ${res.status}`), { status: res.status });
  const j = await res.json();
  return {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + j.expires_in,
    email: j.user && j.user.email,
  };
}

// Jeton valable, renouvelé au besoin. Un jeton de renouvellement ne sert
// qu'une fois : les demandes simultanées partagent le même appel.
let renouvellement = null;
async function jeton(){
  if (!session) throw erreurSession();
  if (session.expires_at - 60 > Date.now() / 1000) return session.access_token;
  if (!renouvellement) {
    renouvellement = demanderJeton('refresh_token', { refresh_token: session.refresh_token })
      .then(garderSession)
      .finally(() => { renouvellement = null; });
  }
  try { await renouvellement; }
  catch (e) {
    // Refus net : il faut se reconnecter. Coupure réseau : on garde la session.
    if (e.status >= 400 && e.status < 500 && e.status !== 429) throw erreurSession();
    throw e;
  }
  return session.access_token;
}
function erreurSession(){
  return Object.assign(new Error('Session admin expirée'), {
    conseil: 'Ta connexion admin a expiré : appuie longuement sur le logo pour te reconnecter.'
  });
}

// ── Écriture en base (admin) ──────────────────────────────────────────────
// La base répond « 0 ligne modifiée », sans erreur, quand elle refuse un
// changement : on demande toujours la ligne en retour pour s'en apercevoir.
async function ecrireEnBase(method, id, champs){
  const res = await fetch(`${SB}/rest/v1/recettes${id ? `?id=eq.${id}` : ''}`, {
    method,
    headers: {
      'apikey': KEY,
      'Authorization': `Bearer ${await jeton()}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: champs ? JSON.stringify(champs) : undefined
  });
  if (!res.ok) throw new Error(`DB ${res.status}: ${await res.text().catch(() => '')}`);
  const ligne = (await res.json())[0];
  if (!ligne) throw new Error('DB : aucune ligne modifiée (droits insuffisants ou recette absente)');
  return ligne;
}

// ── Données de l'utilisateur, sur son téléphone ───────────────────────────
// recettes : { id: recette } · semaines : { id d'une recette de la base :
// { plus: [...], moins: [...] } }. On garde l'écart, pas la liste complète :
// l'utilisateur continue ainsi de recevoir les changements du planning.
const perso = { recettes: {}, semaines: {} };

let baseLocale = null;
function ouvrirLocal(){
  if (!baseLocale) baseLocale = new Promise((ok, ko) => {
    const q = indexedDB.open('planner-menus-perso', 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('recettes', { keyPath: 'id' }); q.result.createObjectStore('reglages'); };
    q.onsuccess = () => ok(q.result);
    q.onerror = () => { baseLocale = null; ko(q.error); };
  });
  return baseLocale;
}
async function local(store, mode, action){
  try {
    const db = await ouvrirLocal();
    return await new Promise((ok, ko) => {
      const tx = db.transaction(store, mode);
      const q = action(tx.objectStore(store));
      tx.oncomplete = () => ok(q.result);
      tx.onerror = tx.onabort = () => ko(tx.error);
    });
  } catch (e) {
    throw Object.assign(new Error(`Stockage local : ${e && e.message}`), {
      conseil: 'Ton téléphone n\'a pas pu l\'enregistrer. Libère un peu de place et réessaie.'
    });
  }
}
async function chargerPerso(){
  if (!PERSO_ACTIF) return;
  try {
    (await local('recettes', 'readonly', s => s.getAll())).forEach(r => { perso.recettes[r.id] = r; });
    perso.semaines = await local('reglages', 'readonly', s => s.get('semaines')) || {};
  } catch (e) { console.warn('Données locales illisibles :', e); }
}
// Demande au navigateur de ne pas effacer ces données pour faire de la place.
function protegerLocal(){
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

async function ecrireRecetteLocale(method, id, champs){
  if (id && !estPerso({ id })) throw new Error('Recette de la base : lecture seule');
  protegerLocal();
  if (method === 'DELETE') {
    await local('recettes', 'readwrite', s => s.delete(id));
    delete perso.recettes[id];
    return null;
  }
  const r = { ...(perso.recettes[id] || { id: `perso-${crypto.randomUUID()}` }), ...champs };
  await local('recettes', 'readwrite', s => s.put(r));
  perso.recettes[r.id] = r;
  return r;
}

async function ecrireSemainesLocales(changes){
  protegerLocal();
  const ancien = perso.semaines, semaines = { ...ancien };
  for (const c of changes.filter(c => !estPerso(c))) {
    const avant = (base.find(r => String(r.id) === String(c.id)) || {}).semaines || [], apres = c.semaines || [];
    const plus = apres.filter(s => !avant.includes(s)), moins = avant.filter(s => !apres.includes(s));
    if (plus.length || moins.length) semaines[c.id] = { plus, moins };
    else delete semaines[c.id];
  }
  perso.semaines = semaines;   // avant l'écriture : un second changement peut arriver entre-temps
  try { await local('reglages', 'readwrite', s => s.put(semaines, 'semaines')); }
  catch (e) { perso.semaines = ancien; throw e; }
  for (const c of changes.filter(estPerso)) await ecrireRecetteLocale('PATCH', c.id, { semaines: c.semaines });
}

// Photo gardée dans la recette elle-même : 1000 px suffisent sur un téléphone.
async function photoLocale(file){
  const f = await compressImage(file, 1000, 0.8);
  if (f.size > 2 * 1024 * 1024) throw Object.assign(new Error('Photo trop lourde'), { conseil: 'Ce format de photo n\'est pas reconnu. Essaie avec une photo JPEG.' });
  return new Promise((ok, ko) => {
    const l = new FileReader();
    l.onload = () => ok(l.result);
    l.onerror = () => ko(l.error);
    l.readAsDataURL(f);
  });
}

// ── Recettes affichées ────────────────────────────────────────────────────
// Admin : la base telle quelle. Public : sans les plats « À remplacer » ni les
// avis tièdes, avec les changements et les recettes de l'utilisateur.
const AVIS_PUBLICS = ['❤️ Coup de coeur', '✅ Testé et approuvé'];
function composer(){
  if (estAdmin()) return base;
  const recettes = base.filter(r => r.avis !== '🤢 A remplacer').map(r => {
    const e = PERSO_ACTIF && perso.semaines[r.id];
    return {
      ...r,
      avis: AVIS_PUBLICS.includes(r.avis) ? r.avis : null,
      semaines: e ? [...new Set([...(r.semaines || []).filter(s => !e.moins.includes(s)), ...e.plus])] : r.semaines,
    };
  });
  return PERSO_ACTIF ? [...recettes, ...Object.values(perso.recettes)] : recettes;
}

// ── Entrée admin : appui long sur le logo ─────────────────────────────────
function bindEntreeAdmin(){
  const logo = document.querySelector('.app-brand-logo');
  let t = null;
  const stop = () => clearTimeout(t);
  logo.addEventListener('pointerdown', () => { stop(); t = setTimeout(() => { buzz(); openAdmin(); }, 900); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => logo.addEventListener(e, stop));
  logo.addEventListener('contextmenu', e => e.preventDefault());   // Android : menu « enregistrer l'image »
}

function openAdmin(){
  sheetStack = [];
  sheetWeek = null;
  currentSheetId = null;
  const fermer = `<button class="sheet-close" type="button" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>`;
  showSheet(estAdmin() ? `${fermer}
    <div class="admin-sheet">
      <div class="fiche-title">Espace admin</div>
      <p>Connectée${session.email ? ` avec ${escHtml(session.email)}` : ''}. Tes modifications sont visibles par tous les utilisateurs.</p>
      <button class="empty-btn" type="button" onclick="deconnexion()">Se déconnecter</button>
    </div>` : `${fermer}
    <form class="admin-sheet" onsubmit="connexion(event)">
      <div class="fiche-title">Espace admin</div>
      <label class="form-label" for="admin-email">Adresse e-mail</label>
      <input class="form-input" id="admin-email" type="email" autocomplete="username" autocapitalize="off" required>
      <label class="form-label" for="admin-mdp">Mot de passe</label>
      <input class="form-input" id="admin-mdp" type="password" autocomplete="current-password" required>
      <button class="empty-btn" type="submit" id="admin-ok">Se connecter</button>
    </form>`);
}

async function connexion(event){
  event.preventDefault();
  const done = setBusy(document.getElementById('admin-ok'));
  try {
    const s = await demanderJeton('password', {
      email: document.getElementById('admin-email').value.trim(),
      password: document.getElementById('admin-mdp').value
    });
    // Avoir un compte ne suffit pas : c'est la base qui dit qui est admin.
    const res = await fetch(`${SB}/rest/v1/rpc/est_admin`, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': `Bearer ${s.access_token}`, 'Content-Type': 'application/json' },
      body: '{}'
    });
    if (!res.ok) throw Object.assign(new Error(`est_admin ${res.status}`), { conseil: res.status === 404 ? 'La base n\'est pas encore protégée : voir supabase/securite.sql.' : '' });
    if (await res.json() !== true) { done(); toast('Ce compte n\'est pas administrateur', { type: 'error' }); return; }
    garderSession(s);
    changerDeVersion();
    toast('Connectée en admin');
  } catch (e) {
    done();
    if (e.status === 400) toast('Adresse ou mot de passe incorrect', { type: 'error' });
    else saveErrorToast(e, 'Connexion impossible');
  }
}

function deconnexion(){
  garderSession(null);
  changerDeVersion();
  toast('Déconnectée : voici la version publique');
}

function changerDeVersion(){
  closeSheet();
  if (!estAdmin() && currentPlanningTab === 'stats') currentPlanningTab = 'annee';
  if (!loaded) return;
  all = composer();
  refreshViews();
  renderCatBubbles();
  syncPlanningTabs();
  if (document.getElementById('screen-planning').classList.contains('active')) buildPlanning(0);
  if (document.getElementById('screen-courses').classList.contains('active')) buildCourses(0);
}
