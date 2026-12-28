// Garde une copie de l'appli sur le téléphone : elle s'ouvre même sans réseau
// (au fond du supermarché), et Chrome accepte de proposer l'installation.
// Le réseau passe toujours en premier : une mise en ligne est visible aussitôt.
const COPIE = 'appli-v1';
const FICHIERS = /^\/(?:|index\.html|[\w-]+\.(?:js|css|svg|png|json))$/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const nom of await caches.keys()) if (nom !== COPIE) await caches.delete(nom);
  // Au tout premier passage, la page s'est chargée sans nous : on garde l'accueil.
  await (await caches.open(COPIE)).addAll(['/', '/styles.css', '/grand-ecran.css', '/motion.js', '/visiteurs.js', '/donnees.js', '/acces.js', '/ustensiles.js', '/app.js', '/repas.js', '/qrcode.js', '/frigo.css', '/banniere.js', '/logo-mark.svg', '/manifest.json']).catch(() => {});
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !FICHIERS.test(url.pathname)) return;
  e.respondWith((async () => {
    const copie = await caches.open(COPIE);
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(copie.put(url.pathname, res.clone()));
      return res;
    } catch (err) {
      const gardee = await copie.match(url.pathname);
      if (gardee) return gardee;
      throw err;
    }
  })());
});
