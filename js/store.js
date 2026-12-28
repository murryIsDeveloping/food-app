/* The only place that touches device storage. The whole app state is one versioned JSON document with a
   last-changed time, and backup files are that same document. Sharing it between phones is js/sync.js; its link and
   notes are kept apart from this document, so they are never in a backup. */
(function () {
  'use strict';
  const KEY = 'dinner-sorted.v1', VERSION = 1;
  const backend = {
    read: () => localStorage.getItem(KEY),
    write: text => localStorage.setItem(KEY, text)
  };
  const fresh = () => ({
    app: 'dinner-sorted', version: VERSION, changed: '',
    settings: { adults: 2, kids: 1, portions: 5, nights: 5, defrost: 1, out: 1, leftoverDays: 21, dinner: '18:00', weekStart: 1, theme: 'auto', staples: {} },
    meta: {},        // recipe id -> { love, rating, notes }
    history: [],     // { id, rid, name, date, portions, frozen }
    stash: [],       // { id, rid, name, portions, date }
    own: [],         // recipe forms
    draft: null,     // the plan being made
    plan: null,      // the plan we are eating from
    past: [],        // { created, rids }
    pantry: {},      // ingredient id -> { left, date } as it stood before the current plan
    manual: []       // { id, text, done }
  });
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  function tidy(s) {
    const f = fresh();
    if (!obj(s)) return f;
    for (const k in f) if (s[k] == null || Array.isArray(f[k]) !== Array.isArray(s[k]) || (obj(f[k]) && !obj(s[k]))) s[k] = f[k];
    s.settings = Object.assign(f.settings, s.settings);
    if (!obj(s.settings.staples)) s.settings.staples = {};
    for (const k of ['history', 'stash', 'own', 'manual', 'past']) s[k] = s[k].filter(obj);
    s.past = s.past.filter(p => Array.isArray(p.rids));
    for (const k of ['draft', 'plan']) if (s[k] && !(obj(s[k]) && Array.isArray(s[k].meals) && Array.isArray(s[k].defrosts))) s[k] = null;
    if (s.plan) s.plan.shop = Object.assign(Store.emptyShop(), s.plan.shop);
    return s;
  }
  const subs = []; let lastId = 0;
  const Store = window.Store = {
    state: null, failed: false, fresh, KEY, VERSION,
    emptyShop: () => ({ ticks: {}, out: {}, have: {}, bought: {}, covered: {}, done: null }),
    id: () => (lastId = Math.max(Date.now(), lastId + 1)).toString(36) + Math.random().toString(36).slice(2, 7),
    load() {
      let text = null, s = null;
      try { text = backend.read(); s = JSON.parse(text); }
      catch (e) { try { if (text) localStorage.setItem(KEY + '.unreadable', text); } catch (_) { } }
      return Store.state = tidy(s);
    },
    update(fn) {
      const s = Store.state; fn(s); s.changed = new Date().toISOString();
      try { backend.write(JSON.stringify(s)); Store.failed = false; } catch (e) { Store.failed = true; }
      subs.forEach(f => f(s));
      return s;
    },
    // For big things like photos. Changes nothing and returns false unless it fits with room to spare for plans.
    tryUpdate(fn) {
      const next = JSON.parse(JSON.stringify(Store.state)); fn(next); next.changed = new Date().toISOString();
      const text = JSON.stringify(next);
      try { backend.write(text + ' '.repeat(300000)); backend.write(text); }
      catch (e) { try { backend.write(JSON.stringify(Store.state)); } catch (_) { } return false; }
      Store.failed = false; Store.receive(next);
      return true;
    },
    // The state after joining it with the shared copy. False, with nothing changed, if it doesn't fit.
    absorb(next) {
      try { backend.write(JSON.stringify(next)); } catch (e) { return false; }
      Store.failed = false; Store.state = tidy(next); return true;
    },
    // What is saved, which another tab may have changed a moment ago
    saved() { try { const s = JSON.parse(backend.read()); if (s && !Store.failed) return tidy(s); } catch (e) { } return Store.state; },
    receive(s) { Store.state = tidy(s); subs.forEach(f => f(Store.state)); },
    subscribe: f => subs.push(f),
    exportText: () => JSON.stringify(Store.state, null, 1),
    // Returns a checked document, or throws a plain-English error. Nothing changes until restore().
    readBackup(text) {
      let j; try { j = JSON.parse(text); } catch (e) { throw new Error('That file is not a Dinner Sorted backup.'); }
      if (obj(j) && obj(j.doc) && 'rev' in j) j = j.doc;        // the shared file, or one of its copies, straight from Drive
      if (obj(j) && j.sync && obj(j.cells)) { try { const doc = Merge.read(j, VERSION); return tidy(Object.assign(Merge.toState(doc.cells, fresh()), { changed: j.changed })); } catch (e) { if (e.code === 'newer') throw new Error('That backup is from a newer version of the app. Update this one first.'); throw new Error('That file is not a Dinner Sorted backup.'); } }
      if (!obj(j) || j.app !== 'dinner-sorted' || !obj(j.settings)) throw new Error('That file is not a Dinner Sorted backup.');
      if (j.version > VERSION) throw new Error('That backup is from a newer version of the app. Update this one first.');
      return tidy(j);
    },
    restore(doc) { Store.update(cur => { for (const k in cur) delete cur[k]; Object.assign(cur, doc); }); },
    async persist() { try { return navigator.storage && navigator.storage.persist ? (await navigator.storage.persisted()) || await navigator.storage.persist() : false; } catch (e) { return false; } }
  };
  window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { Store.receive(JSON.parse(e.newValue)); } catch (_) { } } });
})();
