// Plays offline after the first visit. CACHE is renamed on every web deploy (see .github/workflows/pages.yml).
const CACHE = 'ghat-dev';
const FILES = ['./', './index.html', './device.js', './real.js', './engine.js', './world.js', './bots.js', './citymind.js', './mind.js', './help.js', './hunt.js', './soldier.js', './me.js', './crowd.js', './kashi.js', './guide.js', './net.js', './netbots.js', './match.js', './netsrv.js', './kanpur.js', './roam.js', './enemy-ai.js', './game.js', './gun.js', './kit.js', './tex/a.jpg', './tex/ax.jpg', './tex/b.jpg', './tex/bx.jpg', './tex/lite-a.jpg', './tex/lite-ax.jpg', './tex/lite-b.jpg', './tex/lite-bx.jpg', './tex/places-kanpur.jpg', './bodies.bin', './folk.bin', './fonts/fonts.css', './manifest.webmanifest', './icons/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.filter(f => !(/iPhone|iPad|iPod/.test(navigator.userAgent) && /tex\/[ab]x?\.jpg/.test(f)))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ghat-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const keep = (q, r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(q, c)); } return r; };
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).then(r => keep(e.request, r)).catch(() => caches.match('./index.html'))
    : caches.open(CACHE).then(c => c.match(e.request)).then(m => m || fetch(e.request).then(r => keep(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true }))));
});
