// ══════════════════════════════════════════════════════════════════════════
// MES DÎNERS : un plat par soir, pour l'agenda du téléphone et pour le frigo
//
// Un menu est une liste de plats sans jour. Cette fiche les répartit sur la
// semaine ; l'utilisateur change ce qu'il veut. La même répartition sert à :
//   l'agenda  : /agenda.ics, un fichier rendu par le serveur (site/agenda.js).
//               Un iPhone refuse un calendrier fabriqué dans la page.
//   le frigo  : une page A4 (#frigo, mise en page dans frigo.css), avec un QR
//               code vers le menu en ligne. L'adresse est SITE, dans donnees.js.
// ══════════════════════════════════════════════════════════════════════════
const PAS_UN_DINER = ['Midi des enfants', 'Dessert', 'Goûter', 'Entrée'];
const typeDe = r => typeTag(r.type_plat).label;

let diners = null;   // la semaine ouverte : { w, lundi, jours: [{ date, id }] }

const dinersKey = d => `diners-${dateKey(d)}`;
const HEURE_KEY = 'diners-heure';
function heureDiner(){
  let h; try { h = localStorage.getItem(HEURE_KEY); } catch {}
  return /^\d\d:\d\d$/.test(h || '') ? h : '19:00';
}
const semainePassee = w => dateKey(menuDates(w).sunday) < dateKey(new Date());

// ── Répartition ───────────────────────────────────────────────────────────
// Les grandes tablées le week-end, et jamais deux plats du même type de suite
// quand le menu le permet.
function proposerDiners(jours, plats){
  const reste = plats.filter(r => !PAS_UN_DINER.includes(typeDe(r)));
  const choix = jours.map(() => null);
  const weekend = i => jours[i].getDay() % 6 === 0;
  const poser = (i, test) => {
    const voisins = [choix[i - 1], choix[i + 1]].filter(Boolean).map(typeDe);
    const k = [r => test(r) && !voisins.includes(typeDe(r)), test].map(t => reste.findIndex(t)).find(k => k >= 0);
    if (k != null) choix[i] = reste.splice(k, 1)[0];
  };
  const tablee = r => typeDe(r) === 'Grande tablée';
  jours.forEach((_, i) => { if (weekend(i)) poser(i, tablee); });
  jours.forEach((_, i) => { if (!choix[i]) poser(i, r => !tablee(r)); });
  jours.forEach((_, i) => { if (!choix[i]) poser(i, () => true); });
  return choix.map(r => r && r.id);
}

function chargerDiners(w){
  const { monday, sunday } = menuDates(w), auj = new Date(), cle = dateKey(auj);
  // Le menu 52 peut couvrir deux semaines : on prend celle où l'on est.
  const debut = dateKey(monday) <= cle && cle <= dateKey(sunday) ? lundi(auj) : monday;
  // Semaine en cours : les soirs déjà passés ne servent plus.
  const dates = Array.from({ length: 7 }, (_, i) => new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i)).filter(d => dateKey(d) >= cle);
  const plats = weekRecipes(w);
  let garde = null;
  try { garde = JSON.parse(localStorage.getItem(dinersKey(debut))); } catch {}
  let ids;
  if (garde && typeof garde === 'object') {
    // Un plat remplacé entre-temps dans le menu laisse son soir vide.
    ids = dates.map(d => { const id = garde[dateKey(d)]; return plats.some(r => r.id === id) ? id : null; });
  } else ids = proposerDiners(dates, plats.filter(r => !isDone(r.id, w)));
  return { w, lundi: debut, jours: dates.map((date, i) => ({ date, id: ids[i] })) };
}
function garderDiners(){
  let garde = {};
  try { garde = JSON.parse(localStorage.getItem(dinersKey(diners.lundi))) || {}; } catch {}
  diners.jours.forEach(j => { garde[dateKey(j.date)] = j.id; });
  try { localStorage.setItem(dinersKey(diners.lundi), JSON.stringify(garde)); } catch {}
}
const platDe = id => id == null ? null : weekRecipes(diners.w).find(r => r.id === id) || null;

// ── Fiche ─────────────────────────────────────────────────────────────────
// but : 'agenda' ou 'frigo', selon le bouton touché ; l'autre reste proposé.
function openDiners(w, but){
  diners = chargerDiners(w);
  chargerQR();
  showSheet(`
    <button class="sheet-close" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>
    <div class="din">
      <div class="fiche-title">Mes dîners</div>
      <p>Touche un plat pour en changer.</p>
      <div class="din-jours" id="din-jours"></div>
      <label class="din-heure">Heure du dîner dans l'agenda <input type="time" value="${heureDiner()}" onchange="changerHeure(this)"></label>
      <div class="din-actions${but === 'frigo' ? ' frigo' : ''}">
        <a class="empty-btn din-agenda" id="din-agenda"${appareil.ios ? ' target="_blank" rel="noopener"' : ''} onclick="versAgenda(event)">${icon('calendar',{size:18,stroke:2})}Ajouter à mon agenda</a>
        <button class="empty-btn din-frigo" type="button" onclick="imprimerFrigo()">${icon('printer',{size:18,stroke:2})}Imprimer pour le frigo</button>
      </div>
    </div>`);
  dessinerDiners();
}

const jourLong = d => d.toLocaleDateString('fr-FR', { weekday: 'long' });
function dessinerDiners(){
  const plats = weekRecipes(diners.w);
  document.getElementById('din-jours').innerHTML = diners.jours.map((j, i) => {
    const r = platDe(j.id);
    return `<div class="din-jour${r ? '' : ' vide'}">
      <div class="din-date">${jourLong(j.date)}<small>${fmtDateShort(j.date)}</small></div>
      ${r ? dishHTML(r, 'din-plat') : '<div class="din-plat"></div>'}
      <div class="din-nom">${r ? escHtml(r.titre) : 'Rien de prévu'}</div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      <select aria-label="Dîner du ${jourLong(j.date)}" onchange="changerDiner(${i}, this.value)">
        <option value="">Rien de prévu</option>
        ${plats.map(p => `<option value="${escAttr(p.id)}"${r === p ? ' selected' : ''}>${escHtml(p.titre)}</option>`).join('')}
      </select>
    </div>`;
  }).join('');
  document.getElementById('din-agenda').href = lienAgenda();
  dessinerFrigo();
}

// Un plat déjà pris un autre soir : les deux soirs échangent leurs plats.
function changerDiner(i, valeur){
  const r = weekRecipes(diners.w).find(p => String(p.id) === valeur), id = r ? r.id : null;
  const autre = id != null && diners.jours.find((j, k) => k !== i && j.id === id);
  if (autre) autre.id = diners.jours[i].id;
  diners.jours[i].id = id;
  garderDiners();
  dessinerDiners();
  const s = document.querySelectorAll('#din-jours select')[i];
  if (s) s.focus({ preventScroll: true });
}
function changerHeure(champ){
  if (!champ.value) champ.value = heureDiner();   // champ vidé
  try { localStorage.setItem(HEURE_KEY, champ.value); } catch {}
  document.getElementById('din-agenda').href = lienAgenda(champ.value);
}

// ── Agenda ────────────────────────────────────────────────────────────────
// Un paramètre j par soir : date, puis début de l'identifiant de la recette.
// Les recettes de l'utilisateur ne sont pas en base : on envoie leur titre.
function lienAgenda(heure = heureDiner()){
  const q = new URLSearchParams({ heure });
  diners.jours.forEach(j => {
    const r = platDe(j.id);
    if (r) q.append('j', `${dateKey(j.date)}~${estPerso(r) ? `~${r.titre.trim().slice(0, 80)}` : String(r.id).slice(0, 8)}`);
  });
  return `/agenda.ics?${q}`;
}
function versAgenda(e){
  if (!diners.jours.some(j => platDe(j.id))) { e.preventDefault(); toast('Choisis au moins un dîner', { type: 'error' }); return; }
  if (!navigator.onLine) { e.preventDefault(); toast('Il faut du réseau pour remplir ton agenda', { type: 'error' }); return; }
  if (!appareil.ios) toast('Ouvre le fichier téléchargé pour remplir ton agenda', { duration: 7000 });
}

// ── Frigo ─────────────────────────────────────────────────────────────────
// La page est prête dès l'ouverture de la fiche : Safari n'imprime sans
// question que si print() suit directement le toucher.
let qrPret = null;
function chargerQR(){
  if (!qrPret) qrPret = new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = '/qrcode.js';
    s.onload = ok;
    s.onerror = () => { qrPret = null; s.remove(); ko(new Error('qrcode.js')); };
    document.head.appendChild(s);
  });
  qrPret.then(dessinerFrigo, () => {});
}
function qrSVG(texte){
  const q = qrcode(0, 'M');
  q.addData(texte);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path d="${d}"/></svg>`;
}

function dessinerFrigo(){
  let f = document.getElementById('frigo');
  if (!f) { f = document.createElement('div'); f.id = 'frigo'; f.setAttribute('aria-hidden', 'true'); document.body.appendChild(f); }
  const long = d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const jours = diners.jours, fin = jours[jours.length - 1].date, lien = `${SITE}/menus/semaine-${diners.w}`;
  f.innerHTML = `
    <header><div><h1>Ce soir, <em>on mange…</em></h1><p>${jours.length > 1 ? `Du ${long(jours[0].date)} au ${long(fin)}` : `Le ${long(fin)}`}</p></div><img src="/logo-mark.svg" alt=""></header>
    <ol>${jours.map(j => {
      const r = platDe(j.id);
      return `<li><div class="fr-jour">${jourLong(j.date)}<small>${long(j.date)}</small></div>${r
        ? `${dishHTML(r, 'fr-plat').replace('loading="lazy"', 'loading="eager"')}<div class="fr-nom">${escHtml(r.titre)}</div>`
        : '<div class="fr-ligne"></div>'}</li>`;
    }).join('')}</ol>
    <footer>
      <div class="fr-manque"><h2>Il manque…</h2>${'<i></i>'.repeat(8)}</div>
      ${typeof qrcode === 'function' ? `<div class="fr-qr">${qrSVG(lien)}<p><b>Les recettes et les courses</b>${escHtml(lien.replace(/^https?:\/\//, '')).replace('/', '<br>/')}</p></div>` : ''}
    </footer>`;
}

async function imprimerFrigo(){
  // Une photo ou le QR code en route : on lui laisse trois secondes.
  const attente = [...document.querySelectorAll('#frigo img')].filter(i => !i.complete).map(i => new Promise(ok => { i.onload = i.onerror = ok; }));
  if (typeof qrcode !== 'function') { chargerQR(); attente.push(qrPret.catch(() => {})); }
  if (attente.length) {
    const fini = setBusy(document.querySelector('.din-frigo'));
    await Promise.race([Promise.all(attente), new Promise(ok => setTimeout(ok, 3000))]);
    fini();
  }
  window.print();
}
