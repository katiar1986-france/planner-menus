// ══════════════════════════════════════════════════════════════════════════
// BANNIÈRE d'accueil : à quoi sert l'appli, en trois messages qui défilent.
// Les textes sont dans index.html (Google les lit) ; ici, le défilement et les
// photos, prises dans les recettes. Fermée une fois, elle ne revient plus.
// ══════════════════════════════════════════════════════════════════════════
const BANNIERE_DUREE = 6000;   // temps de lecture d'un message

// Remplit les assiettes : le menu de la semaine, puis un plat par saison.
function remplirBanniere(){
  const b = document.getElementById('banniere');
  if (!b) return;
  const avecPhoto = all.filter(ownPhoto), cur = menuWeek(new Date()), prises = new Set();
  const prendre = test => {
    const r = avecPhoto.find(r => !prises.has(r) && test(r)) || avecPhoto.find(r => !prises.has(r)) || all[0];
    prises.add(r);
    return r;
  };
  const deLaSemaine = r => (r.semaines || []).some(s => WM[s] === cur);
  b.querySelectorAll('[data-plat]').forEach(el => {
    const s = el.dataset.plat, r = prendre(s === 'semaine' ? deLaSemaine : r => { const t = saisonTags(r.saison); return t.length === 1 && t[0] === SAISONS[s]; });
    if (r) el.innerHTML = dishHTML(r, '');
  });
}

function fermerBanniere(){
  try { localStorage.setItem('banniere-fermee', '1'); } catch {}
  const b = document.getElementById('banniere');
  const fin = () => b.remove();
  const a = motion(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  if (a) a.finished.then(fin, fin); else fin();
}

(function(){
  const b = document.getElementById('banniere');
  if (!b) return;
  const piste = b.querySelector('.bv-piste'), slides = [...piste.children], points = [...b.querySelectorAll('.bv-points button:not(.bv-pause)')], lecture = b.querySelector('.bv-pause');
  let i = 0, enPause = REDUCED.matches, survol = false, timer = null;
  const aller = n => piste.scrollTo({ left: n * piste.clientWidth, behavior: REDUCED.matches ? 'auto' : 'smooth' });
  const relancer = () => {
    clearTimeout(timer);
    b.classList.toggle('en-pause', enPause);
    lecture.setAttribute('aria-label', enPause ? 'Relancer le défilement' : 'Arrêter le défilement');
    if (enPause || survol || !b.isConnected) return;
    timer = setTimeout(() => {
      // Inutile de défiler hors de la vue.
      if (!document.hidden && piste.getBoundingClientRect().bottom > 0 && piste.clientWidth) aller((i + 1) % slides.length);
      relancer();
    }, BANNIERE_DUREE);
  };
  piste.addEventListener('scroll', () => {
    const n = Math.round(piste.scrollLeft / (piste.clientWidth || 1));
    if (n === i) return;
    i = n;
    points.forEach((p, k) => p.toggleAttribute('aria-current', k === i));
    relancer();
  }, { passive: true });
  points.forEach((p, k) => p.addEventListener('click', () => aller(k)));
  lecture.addEventListener('click', () => { enPause = !enPause; relancer(); });
  const tenir = v => () => { survol = v; relancer(); };
  b.addEventListener('mouseenter', tenir(true));
  b.addEventListener('mouseleave', tenir(false));
  b.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) tenir(true)(); });
  b.addEventListener('focusout', tenir(false));
  piste.addEventListener('touchstart', tenir(true), { passive: true });
  piste.addEventListener('touchend', tenir(false), { passive: true });
  piste.addEventListener('touchcancel', tenir(false), { passive: true });
  window.addEventListener('resize', () => piste.scrollTo({ left: i * piste.clientWidth, behavior: 'instant' }));
  relancer();
})();
