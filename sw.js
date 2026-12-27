/* Keeps the whole app on the phone. Run tools/stamp.sh before publishing: it changes VERSION, which is what tells
   installed phones there is something new. Saved plans live in localStorage and are never touched here. */
const VERSION = '2cbebc6980';
const PREFIX = 'dinner-sorted-', CACHE = PREFIX + VERSION;
importScripts('js/files.js');
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/files.js', 'js/data.js', 'js/store.js', 'js/plan.js', 'js/icons.js', 'js/app.js', 'data/ingredients.js',
  'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2', 'fonts/bricolage-vietnamese.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), get = u => fetch(new Request(u, { cache: 'reload' }));
  await Promise.all(SHELL.map(async u => { const r = await get(u); if (!r.ok) throw new Error(u + ' ' + r.status); await cache.put(u, r); }));
  await Promise.all(self.RECIPE_FILES.map(async u => { const r = await get(u); if (r.ok) await cache.put(u, r); }));   // a file that does not exist is fine
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Other sites share this origin, so only ever remove our own old caches.
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const page = url.href.slice(self.registration.scope.length);
    if (e.request.mode === 'navigate' && !/^tests\//.test(page)) return (await cache.match('./')) || fetch(e.request);
    return fetch(e.request);
  })());
});
