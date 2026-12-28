/* Keeps the whole app on the phone. Run tools/stamp.sh before publishing: it changes VERSION, which is what tells
   installed phones there is something new. Saved plans live in localStorage and are never touched here. */
const VERSION = '67337c94b6';
const PREFIX = 'dinner-sorted-', CACHE = PREFIX + VERSION, PHOTOS = PREFIX + 'photos';   // PHOTOS outlives updates
importScripts('js/files.js');
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/files.js', 'js/photo-meta.js', 'js/data.js', 'js/merge.js', 'js/store.js', 'js/sync.js', 'js/plan.js', 'js/icons.js', 'js/photos.js', 'js/draw.js', 'js/app.js', 'data/ingredients.js',
  'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2', 'fonts/bricolage-vietnamese.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), get = u => fetch(new Request(u, { cache: 'reload' }));
  await Promise.all(SHELL.map(async u => { const r = await get(u); if (!r.ok) throw new Error(u + ' ' + r.status); await cache.put(u, r); }));
  await Promise.all(self.RECIPE_FILES.concat(self.PHOTO_FILES, self.DRAWING_FILES, 'data/nutrition.js').map(async u => { const r = await get(u); if (r.ok) await cache.put(u, r); }));   // a file that does not exist is fine. Photos are not fetched here
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Other sites share this origin, so only ever remove our own old caches.
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE && k !== PHOTOS) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

// Only this app's own files. Anything else, sync included, goes straight to the network and is never kept.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (url.href.startsWith(self.registration.scope + 'images/')) return e.respondWith(photo(e));
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const page = url.href.slice(self.registration.scope.length);
    if (e.request.mode === 'navigate' && !/^tests\//.test(page)) return (await cache.match('./')) || fetch(e.request);
    return fetch(e.request);
  })());
});

// Photos are kept as they are seen. A new version of a picture has a new ?v=, and replaces the old one.
async function photo(e) {
  const cache = await caches.open(PHOTOS), hit = await cache.match(e.request.url);
  if (hit) return hit;
  try {
    const r = await fetch(e.request.url);
    if (r.ok) { const copy = r.clone(); e.waitUntil(cache.delete(e.request.url, { ignoreSearch: true }).then(() => cache.put(e.request.url, copy)).catch(() => { })); }
    return r;
  } catch (err) { return (await cache.match(e.request.url, { ignoreSearch: true })) || Response.error(); }
}
