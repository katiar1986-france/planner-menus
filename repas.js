// ══════════════════════════════════════════════════════════════════════════
// MA SEMAINE : un plat par repas, pour l'agenda du téléphone et pour le frigo
//
// Un menu est une liste de plats sans jour. Cette fiche les répartit : un plat
// chaque soir, celui des enfants le mercredi midi, la grande tablée le dimanche
// midi. L'utilisateur change ce qu'il veut. La même répartition sert à :
//   l'agenda  : /agenda.ics, un fichier rendu par le serveur (site/agenda.js).
//               Un iPhone refuse un calendrier fabriqué dans la page.
//   le frigo  : une page A4 (#frigo, mise en page dans frigo.css), avec un QR
//               code vers le menu en ligne. L'adresse est SITE, dans donnees.js.
// ══════════════════════════════════════════════════════════════════════════
const JAMAIS_PROPOSES = ['Dessert', 'Goûter', 'Entrée'];
const ENFANTS = 'Midi des enfants', TABLEE = 'Grande tablée';
const typeDe = r => typeTag(r.type_plat).label;

let maSemaine = null;   // la semaine ouverte : { w, lundi, dates, repas: [{ date, moment, id }] }

const semaineKey = d => `repas-${dateKey(d)}`;
const cleRepas = r => `${dateKey(r.date)}-${r.moment}`;
const HEURES = { midi: '12:30', soir: '19:00' };
function heureDe(moment){
  let h; try { h = localStorage.getItem(`heure-${moment}`); } catch {}
  return /^\d\d:\d\d$/.test(h || '') ? h : HEURES[moment];
}
const semainePassee = w => dateKey(menuDates(w).sunday) < dateKey(new Date());

// ── Répartition ───────────────────────────────────────────────────────────
// Les midis d'abord, seulement si le menu a le plat qui va avec. Puis les
// soirs, sans deux plats du même type de suite quand le menu le permet.
function proposerRepas(dates, plats){
  const reste = plats.filter(r => !JAMAIS_PROPOSES.includes(typeDe(r)));
  const prendre = (...tests) => {
    const k = tests.map(t => reste.findIndex(t)).find(k => k >= 0);
    return k == null ? null : reste.splice(k, 1)[0];
  };
  const midis = dates.map(d => {
    const type = { 3: ENFANTS, 0: TABLEE }[d.getDay()];
    return type ? prendre(r => typeDe(r) === type) : null;
  });
  const soirs = [];
  dates.forEach((_, i) => {
    const veille = soirs[i - 1] && typeDe(soirs[i - 1]);
    const duSoir = r => typeDe(r) !== ENFANTS && typeDe(r) !== TABLEE;
    // Un deuxième plat de fête ou d'enfants ne sert le soir que faute d'autre plat.
    soirs.push(prendre(r => duSoir(r) && typeDe(r) !== veille, duSoir, () => true));
  });
  return dates.flatMap((date, i) => [
    ...(midis[i] ? [{ date, moment: 'midi', id: midis[i].id }] : []),
    { date, moment: 'soir', id: soirs[i] && soirs[i].id },
  ]);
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
  const repas = garde && typeof garde === 'object'
    // Un plat remplacé entre-temps dans le menu laisse son repas vide.
    ? dates.flatMap(date => ['midi', 'soir'].map(moment => ({ date, moment })))
        .filter(r => r.moment === 'soir' || cleRepas(r) in garde)
        .map(r => { const id = garde[cleRepas(r)]; return { ...r, id: plats.some(p => p.id === id) ? id : null }; })
    : proposerRepas(dates, plats.filter(r => !isDone(r.id, w)));
  return { w, lundi: debut, dates, repas };
}
function garderSemaine(){
  let garde = {};
  try { garde = JSON.parse(localStorage.getItem(semaineKey(maSemaine.lundi))) || {}; } catch {}
  for (const d of maSemaine.dates) delete garde[cleRepas({ date: d, moment: 'midi' })];   // midi retiré
  maSemaine.repas.forEach(r => { garde[cleRepas(r)] = r.id; });
  try { localStorage.setItem(semaineKey(maSemaine.lundi), JSON.stringify(garde)); } catch {}
}
const platDe = id => id == null ? null : weekRecipes(maSemaine.w).find(r => r.id === id) || null;
const repasDu = d => maSemaine.repas.filter(r => r.date === d);

// ── Fiche ─────────────────────────────────────────────────────────────────
// but : 'agenda' ou 'frigo', selon le bouton touché ; l'autre reste proposé.
function openMaSemaine(w, but){
  maSemaine = chargerSemaine(w);
  chargerQR();
  const heure = m => `<label>${m === 'midi' ? 'Midi' : 'Soir'}<input type="time" value="${heureDe(m)}" onchange="changerHeure('${m}', this)"></label>`;
  showSheet(`
    <button class="sheet-close" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>
    <div class="rep">
      <div class="fiche-title">Ma semaine</div>
      <p>Touche un plat pour en changer.</p>
      <div id="rep-liste"></div>
      <div class="rep-heures"><span>Heures dans l'agenda</span>${heure('midi')}${heure('soir')}</div>
      <div class="rep-actions${but === 'frigo' ? ' frigo' : ''}">
        <a class="empty-btn rep-agenda" id="rep-agenda"${appareil.ios ? ' target="_blank" rel="noopener"' : ''} onclick="versAgenda(event)">${icon('calendar',{size:18,stroke:2})}Ajouter à mon agenda</a>
        <button class="empty-btn rep-frigo" type="button" onclick="imprimerFrigo()">${icon('printer',{size:18,stroke:2})}Imprimer pour le frigo</button>
      </div>
    </div>`);
  dessinerSemaine();
}

const jourLong = d => d.toLocaleDateString('fr-FR', { weekday: 'long' });
function dessinerSemaine(){
  const plats = weekRecipes(maSemaine.w), sansMidi = maSemaine.dates.filter(d => repasDu(d).length === 1);
  document.getElementById('rep-liste').innerHTML = maSemaine.dates.map(d => `<div class="rep-jour">
    <div class="rep-date">${jourLong(d)}<small>${fmtDateShort(d)}</small></div>
    <div class="rep-du-jour">${repasDu(d).map((j, _, duJour) => {
      const r = platDe(j.id);
      return `<div class="rep-repas${r ? '' : ' vide'}">
        ${r ? dishHTML(r, 'rep-plat') : '<div class="rep-plat"></div>'}
        <div class="rep-nom">${duJour.length > 1 ? `<small>${j.moment === 'midi' ? 'Midi' : 'Soir'}</small>` : ''}${r ? escHtml(r.titre) : 'Rien de prévu'}</div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        <select data-cle="${cleRepas(j)}" aria-label="${jourLong(d)} ${j.moment}" onchange="changerRepas(this.dataset.cle, this.value)">
          <option value="">Rien de prévu</option>
          ${j.moment === 'midi' ? '<option value="retirer">Retirer ce midi</option>' : ''}
          ${plats.map(p => `<option value="${escAttr(p.id)}"${r === p ? ' selected' : ''}>${escHtml(p.titre)}</option>`).join('')}
        </select>
      </div>`;
    }).join('')}</div>
  </div>`).join('') + (sansMidi.length ? `<div class="rep-ajout">${icon('plus',{size:15,stroke:2.6})}Ajouter un midi
    <select aria-label="Ajouter un midi" onchange="ajouterMidi(this.value)"><option value="" selected>Quel jour ?</option>${sansMidi.map(d => `<option value="${dateKey(d)}">${jourLong(d)}</option>`).join('')}</select></div>` : '');
  document.getElementById('rep-agenda').href = lienAgenda();
  dessinerFrigo();
}

// Un plat déjà pris ailleurs : les deux repas échangent leurs plats.
function changerRepas(cle, valeur){
  const repas = maSemaine.repas.find(r => cleRepas(r) === cle);
  if (valeur === 'retirer') maSemaine.repas = maSemaine.repas.filter(r => r !== repas);
  else {
    const p = weekRecipes(maSemaine.w).find(p => String(p.id) === valeur), id = p ? p.id : null;
    const autre = id != null && maSemaine.repas.find(r => r !== repas && r.id === id);
    if (autre) autre.id = repas.id;
    repas.id = id;
  }
  garderSemaine();
  dessinerSemaine();
  viser(cle);
}
// Le midi ajouté prend un plat pas encore placé, d'abord un plat de midi.
function ajouterMidi(jour){
  const date = maSemaine.dates.find(d => dateKey(d) === jour);
  if (!date) return;
  const libres = weekRecipes(maSemaine.w).filter(r => !isDone(r.id, maSemaine.w) && !JAMAIS_PROPOSES.includes(typeDe(r)) && !maSemaine.repas.some(x => x.id === r.id));
  const plat = libres.find(r => [ENFANTS, TABLEE].includes(typeDe(r))) || libres[0];
  const midi = { date, moment: 'midi', id: plat ? plat.id : null };
  maSemaine.repas.splice(maSemaine.repas.findIndex(r => r.date === date), 0, midi);
  garderSemaine();
  dessinerSemaine();
  viser(cleRepas(midi));
}
function viser(cle){
  const s = document.querySelector(`#rep-liste select[data-cle="${cle}"]`);
  if (s) s.focus({ preventScroll: true });
}
function changerHeure(moment, champ){
  if (!champ.value) champ.value = heureDe(moment);   // champ vidé
  try { localStorage.setItem(`heure-${moment}`, champ.value); } catch {}
  document.getElementById('rep-agenda').href = lienAgenda({ [moment]: champ.value });
}

// ── Agenda ────────────────────────────────────────────────────────────────
// Un paramètre j par repas : date, midi ou soir, puis début de l'identifiant de
// la recette. Les recettes de l'utilisateur ne sont pas en base : on envoie
// leur titre.
function lienAgenda(heures = {}){
  const q = new URLSearchParams({ midi: heureDe('midi'), soir: heureDe('soir'), ...heures });
  maSemaine.repas.forEach(j => {
    const r = platDe(j.id);
    if (r) q.append('j', `${cleRepas(j)}~${estPerso(r) ? `~${r.titre.trim().slice(0, 80)}` : String(r.id).slice(0, 8)}`);
  });
  return `/agenda.ics?${q}`;
}
function versAgenda(e){
  if (!maSemaine.repas.some(j => platDe(j.id))) { e.preventDefault(); toast('Choisis au moins un plat', { type: 'error' }); return; }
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
    <ol>${dates.map(d => `<li><div class="fr-jour">${jourLong(d)}<small>${long(d)}</small></div>${repasDu(d).map((j, _, duJour) => {
      const r = platDe(j.id), quand = duJour.length > 1 ? `<small>${j.moment === 'midi' ? 'Midi' : 'Soir'}</small>` : '';
      return `<div class="fr-repas${duJour.length > 1 ? ' deux' : ''}">${r
        ? `${dishHTML(r, 'fr-plat').replace('loading="lazy"', 'loading="eager"')}<div class="fr-nom">${quand}<span>${escHtml(r.titre)}</span></div>`
        : `<div class="fr-ligne">${quand}</div>`}</div>`;
    }).join('')}</li>`).join('')}</ol>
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
