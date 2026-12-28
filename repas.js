// ══════════════════════════════════════════════════════════════════════════
// MA SEMAINE : les plats de chaque repas, pour l'agenda du téléphone et pour le frigo
//
// Un menu est une liste de plats sans jour. Cette fiche propose une
// répartition, que l'utilisateur change : il touche un jour, puis « Midi » ou
// « Soir » sur chaque recette. La même répartition sert à :
//   l'agenda  : /agenda.ics, un fichier rendu par le serveur (site/agenda.js).
//               Un iPhone refuse un calendrier fabriqué dans la page.
//   le frigo  : une page A4 (#frigo, mise en page dans frigo.css), avec un QR
//               code vers le menu en ligne. L'adresse est SITE, dans donnees.js.
// ══════════════════════════════════════════════════════════════════════════
const PLATS_MAX = 3;   // par repas : entrée, plat, dessert
const ENFANTS = 'Midi des enfants', TABLEE = 'Grande tablée';
const typeDe = r => typeTag(r.type_plat).label;
const SERVICE = { 'Entrée': 0, 'Dessert': 2, 'Goûter': 2 };   // le reste : 1, le plat
const service = r => SERVICE[typeDe(r)] ?? 1;

let maSemaine = null;   // la semaine ouverte : { w, lundi, dates, repas: { '2027-01-06-midi': [ids] } }

const MOMENTS = ['midi', 'soir'];
const NOM_MOMENT = { midi: 'Midi', soir: 'Soir' };
const HEURES = { midi: '12:30', soir: '19:00' };
const semaineKey = d => `repas-${dateKey(d)}`;
const cleRepas = (d, moment) => `${dateKey(d)}-${moment}`;
function heureDe(moment){
  let h; try { h = localStorage.getItem(`heure-${moment}`); } catch {}
  return /^\d\d:\d\d$/.test(h || '') ? h : HEURES[moment];
}
const semainePassee = w => dateKey(menuDates(w).sunday) < dateKey(new Date());

// ── Répartition ───────────────────────────────────────────────────────────
// Une proposition de départ. Le plat des enfants le mercredi midi, la grande
// tablée le dimanche midi avec une entrée et un dessert, si le menu en a. Puis
// un plat chaque soir, sans deux fois le même type de suite quand c'est possible.
function proposerRepas(dates, plats){
  const reste = plats.slice(), repas = {};
  const prendre = (...tests) => {
    const k = tests.map(t => reste.findIndex(t)).find(k => k >= 0);
    return k == null ? null : reste.splice(k, 1)[0];
  };
  const du = type => r => typeDe(r) === type;
  dates.forEach(d => {
    const type = { 3: ENFANTS, 0: TABLEE }[d.getDay()], plat = type && prendre(du(type));
    if (!plat) return;
    const table = type === TABLEE ? [prendre(du('Entrée')), plat, prendre(du('Dessert'))] : [plat];
    repas[cleRepas(d, 'midi')] = table.filter(Boolean).map(r => r.id);
  });
  let veille = null;
  dates.forEach(d => {
    const unPlat = r => service(r) === 1, duSoir = r => unPlat(r) && typeDe(r) !== ENFANTS && typeDe(r) !== TABLEE;
    // Un deuxième plat de fête ou d'enfants ne sert le soir que faute d'autre plat.
    const plat = prendre(r => duSoir(r) && typeDe(r) !== veille, duSoir, unPlat);
    veille = plat && typeDe(plat);
    if (plat) repas[cleRepas(d, 'soir')] = [plat.id];
  });
  return repas;
}

function chargerSemaine(w){
  const { monday, sunday } = menuDates(w), auj = new Date(), cle = dateKey(auj);
  // Le menu 52 peut couvrir deux semaines : on prend celle où l'on est.
  const debut = dateKey(monday) <= cle && cle <= dateKey(sunday) ? lundi(auj) : monday;
  // Semaine en cours : les jours déjà passés ne servent plus.
  const dates = Array.from({ length: 7 }, (_, i) => new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i)).filter(d => dateKey(d) >= cle);
  const plats = weekRecipes(w);
  let garde = null;
  try { garde = JSON.parse(localStorage.getItem(semaineKey(debut))); } catch {}
  return { w, lundi: debut, dates, repas: garde && typeof garde === 'object' ? garde : proposerRepas(dates, plats.filter(r => !isDone(r.id, w))) };
}
function garderSemaine(){
  try { localStorage.setItem(semaineKey(maSemaine.lundi), JSON.stringify(maSemaine.repas)); } catch {}
}
// Les plats d'un repas, dans l'ordre du service. Un plat retiré du menu
// entre-temps disparaît aussi d'ici.
function platsDu(d, moment){
  const ids = [].concat(maSemaine.repas[cleRepas(d, moment)] || []);
  return weekRecipes(maSemaine.w).filter(r => ids.includes(r.id)).sort((a, b) => service(a) - service(b));
}
// Où est placé ce plat : { d, moment }, ou rien.
function placeDe(r){
  for (const d of maSemaine.dates) for (const moment of MOMENTS) if (platsDu(d, moment).includes(r)) return { d, moment };
  return null;
}

// ── Fiche : la semaine ────────────────────────────────────────────────────
// but : 'agenda' ou 'frigo', selon le bouton touché ; l'autre reste proposé.
let repBut = 'agenda';
const repFermer = () => `<button class="sheet-close" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>`;
const jourLong = d => d.toLocaleDateString('fr-FR', { weekday: 'long' });

function openMaSemaine(w, but){
  maSemaine = chargerSemaine(w);
  repBut = but;
  chargerQR();
  voirSemaine();
}

function voirSemaine(top){
  const heure = m => `<label>${NOM_MOMENT[m]}<input type="time" value="${heureDe(m)}" onchange="changerHeure('${m}', this)"></label>`;
  showSheet(`${repFermer()}
    <div class="rep">
      <div class="fiche-title">Ma semaine</div>
      <p>Touche un jour pour choisir ses plats.</p>
      <div class="rep-liste">${maSemaine.dates.map((d, i) => {
        const repas = MOMENTS.map(m => ({ m, plats: platsDu(d, m) })).filter(x => x.plats.length);
        return `<button class="rep-jour" type="button" onclick="choisirPlats(${i})">
          <span class="rep-date">${jourLong(d)}<small>${fmtDateShort(d)}</small></span>
          <span class="rep-du-jour">${repas.length ? repas.map(({ m, plats }) => `<span class="rep-repas"><small>${NOM_MOMENT[m]}</small>${plats.map(r =>
            `<span class="rep-ligne">${dishHTML(r, 'rep-plat')}<b>${escHtml(r.titre)}</b></span>`).join('')}</span>`).join('') : '<span class="rep-rien">Rien de prévu</span>'}</span>
          <span class="rep-plus">${icon(repas.length ? 'pencil' : 'plus',{size:16,stroke:2.2})}</span>
        </button>`;
      }).join('')}</div>
      <div class="rep-heures"><span>Heures dans l'agenda</span>${MOMENTS.map(heure).join('')}</div>
      <div class="rep-actions${repBut === 'frigo' ? ' frigo' : ''}">
        <a class="empty-btn rep-agenda" id="rep-agenda" href="${escAttr(lienAgenda())}"${appareil.ios ? ' target="_blank" rel="noopener"' : ''} onclick="versAgenda(event)">${icon('calendar',{size:18,stroke:2})}Ajouter à mon agenda</a>
        <button class="empty-btn rep-frigo" type="button" onclick="imprimerFrigo()">${icon('printer',{size:18,stroke:2})}Imprimer pour le frigo</button>
      </div>
    </div>`, top);
  dessinerFrigo();
}
function changerHeure(moment, champ){
  if (!champ.value) champ.value = heureDe(moment);   // champ vidé
  try { localStorage.setItem(`heure-${moment}`, champ.value); } catch {}
  document.getElementById('rep-agenda').href = lienAgenda({ [moment]: champ.value });
}

// ── Fiche : les plats d'un jour ───────────────────────────────────────────
// Toutes les recettes du menu, avec deux boutons chacune : Midi et Soir.
let repJour = 0, repTop = 0;
function choisirPlats(i){
  repTop = document.getElementById('sheet').scrollTop;
  repJour = i;
  // Les plats pas encore placés d'abord. L'ordre ne bouge plus ensuite.
  const plats = weekRecipes(maSemaine.w).slice().sort((a, b) => !!placeDe(a) - !!placeDe(b));
  showSheet(`<button class="sheet-close rep-retour" onclick="voirSemaine(repTop)" aria-label="Retour à la semaine">${icon('arrowLeft',{size:16,stroke:2.4})}</button>
    <div class="rep rep-choix">
      <div class="fiche-title" id="rep-titre"></div>
      <p>Midi ou soir, jusqu'à ${PLATS_MAX} plats par repas.</p>
      <div class="rep-jours">${maSemaine.dates.map((d, k) => `<button type="button" onclick="changerJour(${k})" aria-label="${jourLong(d)} ${fmtDateShort(d)}"><span>${jourLong(d).slice(0, 3)}</span><b>${d.getDate()}</b></button>`).join('')}</div>
      <div class="rep-recettes">${plats.map(r => `<div class="rep-recette" data-id="${escAttr(r.id)}">
        ${dishHTML(r, 'rep-plat')}
        <div class="rep-nom">${escHtml(r.titre)}<small></small></div>
        ${MOMENTS.map(m => `<button type="button" data-moment="${m}" onclick="placer(this)">${NOM_MOMENT[m]}</button>`).join('')}
      </div>`).join('')}</div>
      <div class="rep-pied"><button class="empty-btn" type="button" onclick="voirSemaine(repTop)">Terminé</button></div>
    </div>`);
  majChoix();
}
function changerJour(i){ repJour = i; majChoix(); }

// Met à jour l'état des boutons sans recréer la liste : elle ne bouge pas.
function majChoix(){
  const jour = maSemaine.dates[repJour];
  document.getElementById('rep-titre').textContent = jour.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
  document.querySelectorAll('.rep-jours button').forEach((b, k) => {
    b.classList.toggle('on', k === repJour);
    b.classList.toggle('plein', MOMENTS.some(m => platsDu(maSemaine.dates[k], m).length));
    if (k === repJour) b.setAttribute('aria-current', 'date'); else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.rep-recette').forEach(el => {
    const r = weekRecipes(maSemaine.w).find(x => String(x.id) === el.dataset.id), place = r && placeDe(r);
    const ici = place && place.d === jour;
    el.classList.toggle('on', !!ici);
    el.querySelector('small').textContent = place && !ici ? `Déjà ${jourLong(place.d)} ${place.moment}` : typeTag(r && r.type_plat).label;
    el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!ici && place.moment === b.dataset.moment));
  });
}

// Un plat n'est placé qu'une fois : le poser ailleurs le déplace.
function placer(btn){
  const r = weekRecipes(maSemaine.w).find(x => String(x.id) === btn.closest('.rep-recette').dataset.id);
  if (!r) return;
  const jour = maSemaine.dates[repJour], moment = btn.dataset.moment, place = placeDe(r);
  const retirer = place && place.d === jour && place.moment === moment;
  if (!retirer && platsDu(jour, moment).length >= PLATS_MAX) { shake(btn); toast(`${PLATS_MAX} plats au plus par repas`, { type: 'error' }); return; }
  for (const d of maSemaine.dates) for (const m of MOMENTS) maSemaine.repas[cleRepas(d, m)] = platsDu(d, m).filter(x => x !== r).map(x => x.id);
  if (!retirer) { maSemaine.repas[cleRepas(jour, moment)].push(r.id); pop(btn); }
  buzz();
  garderSemaine();
  majChoix();
}

// ── Agenda ────────────────────────────────────────────────────────────────
// Un paramètre j par plat : date, midi ou soir, puis début de l'identifiant de
// la recette. Les recettes de l'utilisateur ne sont pas en base : on envoie
// leur titre.
function lienAgenda(heures = {}){
  const q = new URLSearchParams({ midi: heureDe('midi'), soir: heureDe('soir'), ...heures });
  for (const d of maSemaine.dates) for (const m of MOMENTS) for (const r of platsDu(d, m))
    q.append('j', `${cleRepas(d, m)}~${estPerso(r) ? `~${r.titre.trim().slice(0, 80)}` : String(r.id).slice(0, 8)}`);
  return `/agenda.ics?${q}`;
}
function versAgenda(e){
  if (!maSemaine.dates.some(d => MOMENTS.some(m => platsDu(d, m).length))) { e.preventDefault(); toast('Choisis au moins un plat', { type: 'error' }); return; }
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
  const dates = maSemaine.dates, fin = dates[dates.length - 1], lien = `${SITE}/menus/semaine-${maSemaine.w}`;
  f.innerHTML = `
    <header><div><h1>Cette semaine, <em>on mange…</em></h1><p>${dates.length > 1 ? `Du ${long(dates[0])} au ${long(fin)}` : `Le ${long(fin)}`}</p></div><img src="/icon-512.png" alt=""></header>
    <ol>${dates.map(d => {
      // Le soir a toujours sa place : vide, on peut l'écrire à la main.
      const repas = MOMENTS.map(m => ({ m, plats: platsDu(d, m) })).filter(x => x.m === 'soir' || x.plats.length);
      return `<li><div class="fr-jour">${jourLong(d)}<small>${long(d)}</small></div>${repas.map(({ m, plats }) => {
        const vedette = plats.find(r => service(r) === 1) || plats[0];   // une seule photo : le plat
        return `<div class="fr-repas${repas.length > 1 ? ' deux' : ''}${plats.length > 1 ? ' plusieurs' : ''}">${vedette ? dishHTML(vedette, 'fr-plat').replace('loading="lazy"', 'loading="eager"') : ''}
          <div class="fr-nom${plats.length ? '' : ' fr-ligne'}"><small>${NOM_MOMENT[m]}</small>${plats.map(r => `<span>${escHtml(r.titre)}</span>`).join('')}</div></div>`;
      }).join('')}</li>`;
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
    const fini = setBusy(document.querySelector('.rep-frigo'));
    await Promise.race([Promise.all(attente), new Promise(ok => setTimeout(ok, 3000))]);
    fini();
  }
  window.print();
}
