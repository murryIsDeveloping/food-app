/* Keeps photos on the phone, in a cache of their own that app updates leave alone. */
(function () {
  'use strict';
  const NAME = 'dinner-sorted-photos', ok = 'caches' in window;      // the same name is in sw.js
  const full = p => new URL(p.src, location.href).href;
  const known = () => { const m = new Map(); for (const r of D.recipes) if (r.photo && !r.own) m.set(full(r.photo), r.photo); return m; };
  async function save(photos, step) {
    if (!ok) return { saved: 0, failed: photos.length };
    const cache = await caches.open(NAME), queue = photos.slice(); let saved = 0, failed = 0, stop = '';
    const worker = async () => {
      while (queue.length && !stop) {
        const url = full(queue.shift());
        try {
          if (!(await cache.match(url))) { const r = await fetch(url); if (!r.ok) throw new Error('missing'); await cache.put(url, r); }
          saved++;
        } catch (e) { failed++; if (e.name === 'QuotaExceededError') stop = 'full'; else if (!navigator.onLine) stop = 'offline'; }
        if (step) step(saved, photos.length);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    return { saved, failed: failed + queue.length, stop };
  }
  const done = new Set();
  const Photos = window.Photos = {
    all: () => [...known().values()],
    bytes: () => Photos.all().reduce((a, p) => a + p.bytes, 0),
    async have() { if (!ok) return 0; try { const k = known(); return (await (await caches.open(NAME)).keys()).filter(r => k.has(r.url)).length; } catch (e) { return 0; } },
    save,
    // Quietly make sure this week's meals have theirs
    week(s) {
      const l = [s.plan, s.draft].filter(Boolean).flatMap(p => p.meals.concat(p.defrosts)).map(x => (D.byId[x.rid] || {}).photo).filter(p => p && p.who && !done.has(p.src));
      if (!l.length || navigator.onLine === false) return;
      l.forEach(p => done.add(p.src));
      save(l).then(r => { if (r.failed) l.forEach(p => done.delete(p.src)); }).catch(() => { });
    },
    // The service worker saves what is shown. On the very first visit it isn't running yet, so do it here.
    seen(src) { if (ok && !(navigator.serviceWorker && navigator.serviceWorker.controller) && src.startsWith('images/')) save([{ src }]).catch(() => { }); },
    // Drop photos no recipe uses any more
    async tidy() { if (!ok) return; try { const bare = u => u.split('?')[0], k = new Set([...known().keys()].map(bare)), c = await caches.open(NAME); if (k.size) for (const r of await c.keys()) if (!k.has(bare(r.url))) await c.delete(r); } catch (e) { } },
    // A picture from the phone, cropped to 4:3 and squeezed to about 40 KB
    async shrink(file) {
      const url = URL.createObjectURL(file);
      try {
        const img = new Image(); img.src = url;
        try { await img.decode(); } catch (e) { throw new Error('This phone can’t read that picture. Try another one.'); }
        const w = Math.min(img.naturalWidth, img.naturalHeight * 4 / 3), h = w * 3 / 4, c = document.createElement('canvas'); c.width = 600; c.height = 450;
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 450); x.imageSmoothingQuality = 'high';
        x.drawImage(img, (img.naturalWidth - w) / 2, (img.naturalHeight - h) / 2, w, h, 0, 0, 600, 450);
        let out = ''; for (const q of [.8, .7, .6, .5, .4, .3]) { out = c.toDataURL('image/jpeg', q); if (out.length < 56000) break; }
        return out;
      } finally { URL.revokeObjectURL(url); }
    }
  };
})();
