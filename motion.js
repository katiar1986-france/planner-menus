// ═══════════════════════════════════════════════════════════════════════
// MOTION — le « moelleux » de l'appli.
// Chargé AVANT app.js. Aucune dépendance : Web Animations API + CSS.
//
// Règles :
//  - les courbes vivent dans styles.css (--spring, --glide, --ease-out, --ease-drawer),
//    on les lit ici pour n'avoir qu'une source ;
//  - ressort = ce que le doigt déplace (pastilles, coches, cartes) ;
//    ease-out = ce qui apparaît (listes, écrans, messages) ;
//  - on n'anime que transform / opacity : le navigateur les joue hors du fil
//    principal, donc sans saccade même quand l'appli travaille ;
//  - « réduire les animations » : on garde les fondus, plus aucun déplacement.
// ═══════════════════════════════════════════════════════════════════════
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const EASE = { spring: cssVar('--spring'), glide: cssVar('--glide'), out: cssVar('--ease-out') };

function motion(el, frames, opts){
  if (!el || !el.animate) return null;
  if (REDUCED.matches) {
    if (!frames.some(f => f.opacity != null)) return null;
    return el.animate(frames.map(f => ({ opacity: f.opacity == null ? 1 : f.opacity })), { duration: 150, easing: 'ease' });
  }
  return el.animate(frames, { duration: 260, easing: EASE.out, ...opts });
}

// Fait entrer les éléments visibles en cascade. Seuls ceux qui sont à
// l'écran sont animés : inutile de payer 240 animations sur le catalogue.
function staggerIn(els, { x = 0, y = 12, rotate = 0, step = 35, max = 10, duration = 320 } = {}){
  const visible = [];
  for (const el of els) {
    if (visible.length >= max) break;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) break;   // liste ordonnée : la suite est plus bas
    if (r.height && r.bottom > 0) visible.push(el);
  }
  visible.forEach((el, i) => motion(el,
    [{ opacity: 0, transform: `translate(${x}px, ${y}px) rotate(${rotate * (i % 2 ? -1 : 1)}deg)` },
     { opacity: 1, transform: 'none' }],
    { duration, delay: i * step, fill: 'backwards' }));
}

// Réordonne une liste sans saut : chaque élément (data-key) glisse de
// son ancienne position vers la nouvelle, même si le HTML a été recréé.
function flipList(root, selector, mutate){
  const before = new Map();
  if (root) root.querySelectorAll(selector).forEach(el => before.set(el.dataset.key, el.getBoundingClientRect()));
  mutate();
  if (root) root.querySelectorAll(selector).forEach(el => {
    const old = before.get(el.dataset.key);
    if (old == null) return;
    const now = el.getBoundingClientRect(), x = old.left - now.left, y = old.top - now.top;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) motion(el, [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 520, easing: EASE.spring });
  });
}

// Pastille orange qui glisse d'un onglet à l'autre. Elle vit DANS le bouton
// actif (donc toujours bien dimensionnée) et on anime depuis sa position
// d'avant. `from` : ancien rectangle, si le HTML a été recréé entre-temps.
function movePill(btn, from){
  if (!btn) return;
  const group = btn.closest('[data-pill]');
  if (!group) return;
  let pill = group.querySelector('.pill');
  const old = from || (pill ? pill.getBoundingClientRect() : null);
  if (!pill) {
    pill = document.createElement('span');
    pill.className = 'pill';
    pill.setAttribute('aria-hidden', 'true');
  }
  pill.getAnimations && pill.getAnimations().forEach(a => a.cancel());
  if (pill.parentNode !== btn) btn.prepend(pill);
  const now = pill.getBoundingClientRect();
  if (!old || !old.width || !now.width || Math.abs(old.left - now.left) < 1) return;
  motion(pill,
    [{ transform: `translateX(${old.left - now.left}px) scaleX(${old.width / now.width})` },
     { transform: 'translateX(0) scaleX(1)' }],
    { duration: 420, easing: EASE.glide });
}
function pillRect(group){
  const pill = group && group.querySelector('.pill');
  return pill ? pill.getBoundingClientRect() : null;
}

// Compteur qui défile jusqu'à sa valeur.
function countUp(el, to, from = 0){
  if (!el) return;
  const run = (el._count = (el._count || 0) + 1);   // un nouveau compte annule le précédent
  if (REDUCED.matches || from === to) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 600;
  const tick = t => {
    if (el._count !== run) return;
    const p = Math.min(1, Math.max(0, (t - t0) / dur));
    el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function pop(el){
  motion(el, [{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], { duration: 480, easing: EASE.spring });
}
function shake(el){
  motion(el, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: 'ease-out' });
}
// Retour tactile (Android ; sans effet sur iPhone, qui ne l'expose pas au web).
function buzz(ms = 8){
  if (navigator.vibrate) try { navigator.vibrate(ms); } catch {}
}

// Récompense : les plats de la semaine sautent depuis l'élément touché.
function burst(from, emojis){
  if (REDUCED.matches || !from || !emojis.length) return;
  const r = from.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'burst';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.left = `${r.left + r.width / 2}px`;
  layer.style.top = `${r.top + r.height / 2}px`;
  document.body.appendChild(layer);
  const n = 12, runs = [];
  // On vise le centre de l'écran pour que rien ne parte hors champ.
  const lean = (window.innerWidth / 2 - (r.left + r.width / 2)) * 0.6;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = emojis[i % emojis.length];
    layer.appendChild(s);
    const x = lean + (i / (n - 1) - 0.5) * 260 + (Math.random() - 0.5) * 40;
    const up = 90 + Math.random() * 90, rot = (Math.random() - 0.5) * 240;
    const a = motion(s, [
      { transform: 'translate(-50%,-50%) scale(0.5)', opacity: 1, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      { transform: `translate(calc(-50% + ${x * 0.7}px), calc(-50% - ${up}px)) scale(1.1) rotate(${rot * 0.6}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.5, 0, 0.8, 0.6)' },
      { transform: `translate(calc(-50% + ${x}px), calc(-50% + 220px)) scale(0.9) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 300, delay: i * 14, easing: 'linear', fill: 'both' });
    if (a) runs.push(a.finished);
  }
  Promise.allSettled(runs).then(() => layer.remove());
}

// ── Messages (remplacent les alert()) ──────────────────────────────────
// toast('Recette enregistrée')
// toast('Remplacée', { action: 'Annuler', onAction: fn })
// toast('Échec', { type: 'error' })
let toastEl = null, toastTimer = null;
function toast(text, { type = 'ok', action, onAction, duration } = {}){
  hideToast();
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = `<span class="toast-ic">${icon(type === 'error' ? 'exclamation' : 'check', { size: 16, stroke: 2.6 })}</span><span class="toast-txt"></span>`;
  el.querySelector('.toast-txt').textContent = text;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'toast-action'; b.textContent = action;
    b.addEventListener('click', e => { e.stopPropagation(); hideToast(); onAction(); });
    el.appendChild(b);
  }
  el.addEventListener('click', hideToast);
  document.body.appendChild(el);
  el.getBoundingClientRect();          // force l'état de départ avant la transition
  el.classList.add('show');
  toastEl = el;
  toastTimer = setTimeout(hideToast, duration || (type === 'error' ? 7000 : action ? 6000 : 2600));
}
function hideToast(){
  clearTimeout(toastTimer);
  const el = toastEl;
  toastEl = null;
  if (!el) return;
  el.classList.remove('show');
  setTimeout(() => el.remove(), 260);
}

// ── Dialogue (remplace confirm() et prompt()) ──────────────────────────
// Retourne une promesse : false si annulé, sinon true ou le texte saisi.
function ask({ title, text = '', ok = 'OK', cancel = 'Annuler', danger = false, input, value, multiline = false }){
  return new Promise(resolve => {
    const d = document.createElement('dialog');
    d.className = 'ask';
    const field = input == null ? '' : multiline
      ? `<textarea class="form-textarea" rows="8"></textarea>`
      : `<input class="form-input" type="url" inputmode="url" autocapitalize="off" autocomplete="off">`;
    d.innerHTML = `<form method="dialog">
      <div class="ask-title"></div><div class="ask-text"></div>${field}
      <div class="ask-actions">
        ${cancel ? '<button type="button" class="ask-btn ask-cancel"></button>' : ''}
        <button type="submit" class="ask-btn ask-ok${danger ? ' danger' : ''}"></button>
      </div></form>`;
    d.querySelector('.ask-title').textContent = title;
    d.querySelector('.ask-text').textContent = text;
    d.querySelector('.ask-ok').textContent = ok;
    const f = d.querySelector('input, textarea');
    if (f) { f.placeholder = input; f.value = value || ''; }
    let result = false;
    const close = () => {
      d.classList.add('closing');
      setTimeout(() => { d.close(); d.remove(); resolve(result); }, REDUCED.matches ? 0 : 150);
    };
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); result = f ? f.value : true; close(); });
    const c = d.querySelector('.ask-cancel');
    if (c) { c.textContent = cancel; c.addEventListener('click', close); }
    d.addEventListener('cancel', e => { e.preventDefault(); close(); });      // touche Échap / retour Android
    d.addEventListener('click', e => { if (e.target === d) close(); });       // toucher à côté
    document.body.appendChild(d);
    d.showModal();
  });
}

// ── Boutons en attente ─────────────────────────────────────────────────
// setBusy(btn) remplace le contenu par un petit spinner sans changer la
// taille du bouton ; la fonction rendue restaure le contenu d'origine.
function setBusy(btn){
  if (!btn) return () => {};
  const html = btn.innerHTML, width = btn.style.width;
  btn.style.width = `${btn.offsetWidth}px`;
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  btn.innerHTML = '<span class="spin" role="img" aria-label="En cours"></span>';
  return () => {
    btn.innerHTML = html;
    btn.style.width = width;
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  };
}

// ── Photos : fondu à la première apparition ────────────────────────────
// L'événement load ne remonte pas, on l'écoute donc en capture. Une photo
// déjà vue s'affiche sans fondu (sinon tout clignote à chaque re-rendu).
const seenPhotos = new Set();
document.addEventListener('load', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.dataset.full) return;
  img.dataset.ready = '';
  if (img.classList.contains('sheet-photo') || seenPhotos.has(img.src)) return;
  seenPhotos.add(img.src);
  motion(img, [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 380 });
}, true);
