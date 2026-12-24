// Keeps a copy of the site for use without a connection. The network always wins when there is one.
const CACHE = 'notebooks';
const FILES = ['./', 'examples/', 'ame-20216-lab-1/', 'ame-20216-lab-lectures/', 'assets/site.css', 'manifest.webmanifest', 'assets/source-serif-4-latin-opsz-normal.woff2', 'assets/source-serif-4-latin-opsz-italic.woff2', 'assets/icon-192.png',
  'assets/kinematics.jpg', 'assets/dynamics.jpg', 'assets/fluids.jpg', 'assets/energy.jpg',
  'outputs/examples/01-kinematics/how-things-move.html', 'outputs/examples/02-dynamics/why-things-move.html',
  'outputs/examples/03-fluids/how-water-moves.html', 'outputs/examples/04-energy/where-the-joules-go.html'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()));
});
