// Plays offline after the first visit. CACHE is renamed on every web deploy (see scripts/stamp-web.js).
// Every file the game loads must be in FILES. `npm run check` tells you if one is missing.
const CACHE = 'ghat-dev';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/base.css',
  './css/hud.css',
  './css/screens.css',
  './assets/fonts/fonts.css',
  './assets/icons/icon-192.png',
  './assets/models/kit.js',
  './assets/models/gun.js',
  './js/engine/math.js',
  './js/engine/context.js',
  './js/engine/shaders.js',
  './js/engine/programs.js',
  './js/engine/textures.js',
  './js/engine/meshes.js',
  './js/engine/bodies.js',
  './js/engine/scene.js',
  './js/engine/render.js',
  './js/world/map.js',
  './js/world/collision.js',
  './js/world/navigation.js',
  './js/world/characters.js',
  './js/world/hands.js',
  './js/core/platform.js',
  './js/modes/rules.js',
  './js/bots/bots.js',
  './js/modes/zone.js',
  './js/modes/match.js',
  './js/ui/minimap.js',
  './js/player/aim-help.js',
  './js/ui/tips.js',
  './js/modes/aura.js',
  './js/engine/auto-quality.js',
  './js/ui/speed-test.js',
  './js/modes/aura-hunt.js',
  './assets/models/soldier.js',
  './js/player/third-person.js',
  './js/ui/profile.js',
  './js/modes/story.js',
  './js/modes/training.js',
  './js/ui/objective.js',
  './js/ui/kill-card.js',
  './js/online/config.js',
  './js/online/matchmaker.js',
  './js/online/rooms.js',
  './js/online/links.js',
  './js/online/messages.js',
  './js/online/friends.js',
  './js/online/hits.js',
  './js/online/round.js',
  './js/online/lobby.js',
  './js/core/state.js',
  './js/core/sound.js',
  './js/player/effects.js',
  './js/bots/zombies.js',
  './js/modes/waves.js',
  './js/player/player.js',
  './js/player/camera.js',
  './js/ui/hud.js',
  './js/ui/input.js',
  './js/main.js',
  './js/bots/enemy-brain.js',
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(k.filter((n) => n.startsWith('ghat-') && n !== CACHE).map((n) => caches.delete(n))),
      )
      .then(() => self.clients.claim()),
  ),
);
const keep = (q, r) => {
  if (r.ok) {
    const c = r.clone();
    caches.open(CACHE).then((x) => x.put(q, c));
  }
  return r;
};
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    e.request.mode === 'navigate'
      ? fetch(e.request)
          .then((r) => keep(e.request, r))
          .catch(() => caches.match('./index.html'))
      : caches
          .open(CACHE)
          .then((c) => c.match(e.request))
          .then(
            (m) =>
              m ||
              fetch(e.request)
                .then((r) => keep(e.request, r))
                .catch(() => caches.match(e.request, { ignoreSearch: true })),
          ),
  );
});
