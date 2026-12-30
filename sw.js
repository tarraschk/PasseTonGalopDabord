// Jeu hors connexion. La page et le code viennent du réseau quand il répond en moins de trois secondes ;
// les modèles, les images, les bibliothèques et les polices viennent du cache.
const CACHE = 'ptgd-266ad0c2babb', TOUT = ['./', 'index.html', 'style.css', 'jeu.js', 'manifest.webmanifest', 'icones/apercu.jpg', 'icones/embleme.svg', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-64.png', 'icones/icone-masque-512.png', 'img/allures.jpg', 'img/aplombs.jpg', 'img/bai.webp', 'img/bride.jpg', 'img/carriere.jpg', 'img/cheval.jpg', 'img/enrenements.jpg', 'img/equiper.jpg', 'img/filet.jpg', 'img/haras.webp', 'img/licol.jpg', 'img/mors.jpg', 'img/muscles.jpg', 'img/obstacles.jpg', 'img/pansage.jpg', 'img/pied.jpg', 'img/pistes.jpg', 'img/protections.jpg', 'img/robes.jpg', 'img/selle.jpg', 'img/squelette.jpg', 'img/trot.webp', 'lib/OrbitControls.js', 'lib/three.module.min.js', 'modeles/bandes.json', 'modeles/bride.json', 'modeles/cheval.json', 'modeles/enren.json', 'modeles/filet.json', 'modeles/licol.json', 'modeles/mors.json', 'modeles/outils.json', 'modeles/pied.json', 'modeles/protections.json', 'modeles/selle.json', 'modeles/squelette.json', 'polices/cormorant-400Regular.woff', 'polices/cormorant-400Regular_Italic.woff', 'polices/cormorant-700Bold.woff', 'polices/sofia-sans-condensed-latin-600-normal.woff2', 'polices/sofia-sans-condensed-latin-700-normal.woff2', 'polices/sofia-sans-condensed-latin-800-normal.woff2', 'polices/sofia-sans-latin-400-normal.woff2', 'polices/sofia-sans-latin-500-normal.woff2', 'polices/sofia-sans-latin-600-normal.woff2', 'polices/sofia-sans-latin-700-normal.woff2'];
const COEUR = TOUT.filter(f => f.endsWith('.svg') || f==='img/bai.webp' || f==='img/trot.webp' || !/^(modeles|img|icones)\//.test(f) || /^modeles\/(cheval|selle|filet|squelette)\.json$/.test(f));
const FIXE = /\/(modeles|img|icones|lib|polices)\//;

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(COEUR.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('ptgd-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// la page demande le reste des modèles quand elle est tranquille
self.addEventListener('message', e => { if (e.data === 'tout') e.waitUntil(completer()); });
async function completer() { const c = await caches.open(CACHE); for (const f of TOUT) if (!await c.match(f)) try { await c.add(f); } catch { } }

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(FIXE.test(u.pathname) ? duCache(e.request) : duReseau(e.request));
});
const range = (c, q, r) => { if (r.ok) c.put(q, r.clone()); return r; };
async function duCache(q) { const c = await caches.open(CACHE); return await c.match(q, { ignoreSearch: true }) || range(c, q, await fetch(q)); }
async function duReseau(q) {
  const c = await caches.open(CACHE), garde = await c.match(q, { ignoreSearch: true }) || (q.mode === 'navigate' ? await c.match('./') : null);
  const frais = fetch(q.url, { cache: 'no-cache' }).then(r => range(c, q, r)); if (!garde) return frais;
  return Promise.race([frais.catch(() => garde), new Promise(r => setTimeout(r, 3000, garde))]);
}
