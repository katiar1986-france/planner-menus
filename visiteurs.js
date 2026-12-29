// ══════════════════════════════════════════════════════════════════════════
// VISITEURS : partager une recette, proposer d'installer l'appli
// Chargé par l'appli et par les pages publiques, après motion.js.
// ══════════════════════════════════════════════════════════════════════════

// ── Partage ───────────────────────────────────────────────────────────────
// Au doigt : le menu de partage du téléphone. À la souris : le lien est copié,
// prêt à coller dans un message ou sur un forum.
async function partagerLien(titre, chemin){
  const url = new URL(chemin, location.origin).href;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: titre, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast('Lien copié, prêt à coller'); }
  catch { ask({ title: 'Lien de la recette', text: 'Sélectionne le lien pour le copier.', input: '', value: url, ok: 'Fermer', cancel: '' }); }
}

// ── Soutien ───────────────────────────────────────────────────────────────
// Une page gardée en cache, ou une appli restée ouverte, peut dépasser le
// dernier jour de la cagnotte : on retire alors le bouton (SOUTIEN, donnees.js).
function retirerSoutienFini(){
  const jour = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  document.querySelectorAll('.soutien[data-fin]').forEach(e => { if (jour > e.dataset.fin) e.remove(); });
}
retirerSoutienFini();
document.addEventListener('visibilitychange', () => { if (!document.hidden) retirerSoutienFini(); });

// ── Installation ──────────────────────────────────────────────────────────
// Sur téléphone et tablette, hors appli installée. « Plus tard » : on n'en
// reparle pas avant un mois.
const INSTALL_KEY = 'installer-plus-tard';
const appareil = (() => {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return {
    ios, android: /Android/.test(ua),
    installee: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    // Navigateur intégré à une autre appli : il ne sait pas installer.
    integre: /FBAN|FBAV|Instagram|Pinterest|Snapchat|TikTok|musical_ly|; wv\)/.test(ua),
  };
})();
let invite = null;   // la fenêtre d'installation de Chrome, gardée pour notre bouton

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
window.addEventListener('appinstalled', () => { plusTard(); toast('C\'est installé, retrouve l\'icône sur ton écran d\'accueil'); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

function plusTard(){
  try { localStorage.setItem(INSTALL_KEY, Date.now()); } catch {}
  const b = document.getElementById('installer');
  if (b) { b.classList.remove('show'); setTimeout(() => b.remove(), 300); }
}

function proposerInstallation(){
  if (appareil.installee || !(appareil.ios || appareil.android) || document.getElementById('installer')) return;
  try { if (Date.now() - (+localStorage.getItem(INSTALL_KEY) || 0) < 30 * 86400e3) return; } catch {}
  document.body.insertAdjacentHTML('beforeend', `<aside class="installer" id="installer" aria-label="Installer l'appli">
    <img src="/icon-192.png" width="44" height="44" alt="">
    <div><b>Tes menus sur ton téléphone</b><small>L'appli est gratuite</small></div>
    <button class="installer-ok" type="button" onclick="installer()">Installer</button>
    <button class="installer-non" type="button" onclick="plusTard()" aria-label="Plus tard"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 18 18 6M6 6l12 12"/></svg></button>
  </aside>`);
  requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('installer').classList.add('show')));
}

async function installer(){
  if (invite) {
    const i = invite;
    invite = null;   // ne sert qu'une fois
    i.prompt();
    await i.userChoice;
    plusTard();
    return;
  }
  const etapes = appareil.integre
    ? ['Ouvre le menu de cette page (trois points).', `Choisis « Ouvrir dans ${appareil.ios ? 'Safari' : 'Chrome'} ».`, 'Touche à nouveau « Installer ».']
    : appareil.ios
    ? ['Touche le bouton Partager. S\'il n\'est pas visible, il est dans le menu trois points.', 'Fais défiler et choisis « Sur l\'écran d\'accueil ».', 'Touche « Ajouter ».']
    : ['Ouvre le menu du navigateur (trois points).', 'Choisis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».', 'Confirme.'];
  const d = document.createElement('dialog');
  d.className = 'ask';
  d.setAttribute('aria-labelledby', 'installer-titre');
  d.innerHTML = `<div class="ask-title" id="installer-titre">Installer l'appli</div>
    <ol class="installer-etapes">${etapes.map(e => `<li>${e}</li>`).join('')}</ol>
    <div class="ask-actions"><button class="ask-btn" type="button">J'ai compris</button></div>`;
  document.body.appendChild(d);
  d.querySelector('button').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { d.remove(); if (!appareil.integre) plusTard(); });
  d.showModal();
}

// Jamais à l'arrivée. Sur une page publique : quand la lecture touche à sa fin
// (.s-appel, l'encart qui suit la recette). Dans l'appli : après 20 secondes.
const finLecture = document.querySelector('.s-appel');
if (finLecture && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { io.disconnect(); proposerInstallation(); } });
  io.observe(finLecture);
} else setTimeout(proposerInstallation, 20000);
