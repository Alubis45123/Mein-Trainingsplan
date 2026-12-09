// The generated block is refreshed with node tools/update-offline.mjs.
const PREFIX = 'uebermensch:' + self.registration.scope + ':';
// BEGIN PRECACHE
const VERSION = "e4ad957016df9068";
const FILES = [
  "./assets/anatomy/atlas/0-back-wide.webp",
  "./assets/anatomy/atlas/0-back.webp",
  "./assets/anatomy/atlas/0-front-wide.webp",
  "./assets/anatomy/atlas/0-front.webp",
  "./assets/anatomy/atlas/1-back-wide.webp",
  "./assets/anatomy/atlas/1-back.webp",
  "./assets/anatomy/atlas/1-front-wide.webp",
  "./assets/anatomy/atlas/1-front.webp",
  "./assets/anatomy/atlas/2-back.webp",
  "./assets/anatomy/atlas/2-front.webp",
  "./assets/anatomy/atlas/3-back-wide.webp",
  "./assets/anatomy/atlas/3-back.webp",
  "./assets/anatomy/atlas/3-front-wide.webp",
  "./assets/anatomy/atlas/3-front.webp",
  "./assets/anatomy/atlas/4-back.webp",
  "./assets/anatomy/atlas/4-front.webp",
  "./assets/anatomy/atlas/5-back.webp",
  "./assets/anatomy/atlas/5-front.webp",
  "./assets/anatomy/atlas/mapping.json",
  "./assets/anatomy/atlas/mesh.gz",
  "./assets/anatomy/survey.webp",
  "./assets/anatomy/world-0.webp",
  "./assets/anatomy/world-1.webp",
  "./assets/anatomy/world-2.webp",
  "./assets/anatomy/world-3.webp",
  "./assets/anatomy/world-4.webp",
  "./assets/anatomy/world-5.webp",
  "./assets/anatomy/world-6.webp",
  "./assets/branding/apple-touch.png",
  "./assets/branding/icon-192.png",
  "./assets/branding/icon-512.png",
  "./assets/branding/wordmark.svg",
  "./assets/cosmos/horizon.webp",
  "./assets/cosmos/ignition.webp",
  "./assets/cosmos/plate.webp",
  "./assets/cosmos/scatter.png",
  "./assets/cosmos/transfer.png",
  "./assets/cosmos/veil.webp",
  "./assets/cosmos/worlds.webp",
  "./assets/fonts/manrope-latin.woff2",
  "./icon.svg",
  "./index.html",
  "./manifest.webmanifest",
  "./src/anatomy.js",
  "./src/app.js",
  "./src/audio.js",
  "./src/graphics/accretion.frag",
  "./src/graphics/anatomy-scene.js",
  "./src/graphics/engine.js",
  "./src/graphics/motion.js",
  "./src/graphics/orbits.js",
  "./src/graphics/planets.js",
  "./src/graphics/poster-preview.js",
  "./src/graphics/universe.js",
  "./src/measurements.css",
  "./src/measurements.js",
  "./src/measurements/data.js",
  "./src/measurements/landscape.css",
  "./src/measurements/landscape.js",
  "./src/plan.js",
  "./src/preferences.js",
  "./src/settings.js",
  "./src/styles/living.css",
  "./src/styles/shell.css",
  "./src/timer.css",
  "./src/timer.js",
  "./src/training.css",
  "./src/training.js"
];
// END PRECACHE
const CACHE = PREFIX + VERSION;
const entry = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  // Leave the active worker in charge until its last client closes.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    for (const name of names) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
      if (name === 'mein-training-v3') {
        const old = await caches.open(name);
        const keys = await old.keys();
        const originalURLs = ['./','./index.html','./icon.svg','./manifest.webmanifest']
          .map(path => new URL(path,self.registration.scope).href);
        if (keys.some(key => key.url === entry) && keys.every(key => originalURLs.includes(key.url))) {
          await caches.delete(name);
        }
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const shellNavigation = request.mode === 'navigate' &&
    (url.pathname === scope.pathname || url.pathname === new URL(entry).pathname);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(shellNavigation ? entry : request);
    return cached || fetch(request);
  })());
});
