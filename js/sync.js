/* Optional sharing between phones, through a small script the family owns (sync/Code.gs) that keeps one file in
   their Google Drive. With no link, nothing in here makes a request. js/merge.js does the joining.

   Kept in localStorage under its own name, never in the state or a backup:
   { url, dev, rev, cells, mark, seen, sent, synced, at, offset }
     cells, mark, seen   what this phone last had, cell by cell, to notice what has changed since
     rev, synced         the shared file's version we last saw, and a fingerprint of what was in it
     sent                the newest stamp known to be in the shared file
     offset              how far this phone's clock is from the script's, when it is well out */
(function () {
  'use strict';
  const M = window.Merge, KEY = 'dinner-sorted.sync', COPY = 'dinner-sorted.before-sync';
  const EVERY = 60000, SOON = 2000, WAIT = 45000, MOST = 5e6, DAY = 864e5;
  const here = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const LINK = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,200}\/exec$/, TEST_LINK = /^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}\/macros\/s\/[A-Za-z0-9_-]{1,200}\/exec$/;
  const goodLink = u => LINK.test(u) || (here() && TEST_LINK.test(u));
  const SAY = {
    offline: 'You’re offline. Changes will go up when you’re back.', unreachable: 'Couldn’t reach the shared file. Check your internet, then the link.',
    odd: 'That link isn’t answering properly. Check the script was deployed for “Anyone”.', busy: 'The shared file is busy. We’ll try again soon.',
    drive: 'Google Drive had a problem. We’ll try again soon.', damaged: 'The shared file is damaged. An earlier copy is next to it in Google Drive.',
    newer: 'The shared data is from a newer version of the app. Update the app on this phone first.', big: 'There’s too much to share. Remove some recipe photos and try again.',
    full: 'This phone is out of space for the shared data.'
  };
  const oops = code => { const c = Object.prototype.hasOwnProperty.call(SAY, code) ? code : 'drive'; return Object.assign(new Error(SAY[c]), { code: c }); };

  /* ---------- What we remember ---------- */
  const parse = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  function read() {
    const s = parse(localStorage.getItem(KEY)); if (!s || typeof s !== 'object' || !goodLink(s.url) || !s.cells) return null;
    s.cells = Object.assign(Object.create(null), s.cells); return s;
  }
  let on = false, noted = '';                      // `noted` is the last thing that failed, for the settings screen
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  // Our own recipes can hold photos, so only a fingerprint of them is kept a second time
  const slim = cells => { const o = Object.create(null); for (const p in cells) o[p] = p.startsWith('own/') && cells[p].length > 1 ? [cells[p][0], cells[p][1].h ? cells[p][1] : { h: print(cells[p][1]) }] : cells[p]; return o; };
  const print = v => M.digest({ mark: M.canon(v), cells: {} });
  function whole(s, state) {
    const cells = Object.assign(Object.create(null), s.cells), own = new Map(state.own.map(o => [o.id, o])), flat = M.flatten(Object.assign({}, state, { own: [...own.values()] })).flat;
    for (const p in cells) if (p.startsWith('own/') && cells[p].length > 1) { const v = flat[p]; cells[p] = [cells[p][0], v && print(v) === cells[p][1].h ? v : cells[p][1]]; }
    return { cells, mark: s.mark, seen: s.seen };
  }
  const clock = s => Date.now() + (s.offset || 0);
  // Stamp whatever has changed on this phone since last time
  function take() {
    const s = read(); on = !!s; if (!s) return null;
    const state = Store.saved(), doc = whole(s, state), when = Date.parse(state.changed) || Date.now();
    if (M.note(doc, state, when + (s.offset || 0), s.dev)) { s.cells = slim(doc.cells); s.mark = doc.mark; s.seen = doc.seen; write(s); }
    return { s, state, doc };
  }

  /* ---------- Talking to the script ----------
     Plain GET and text/plain POST need no permission check from the browser first, which Apps Script can't answer. */
  let stop = null;
  async function ask(url, body) {
    if (navigator.onLine === false) throw oops('offline');
    const c = stop = new AbortController(), t = setTimeout(() => c.abort(), WAIT);
    const o = { redirect: 'follow', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: c.signal };
    if (body) { Object.assign(o, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }); if (document.hidden && body.length < 40000) o.keepalive = true; }
    let text;
    try { const r = await fetch(url, o); text = await r.text(); if (!r.ok) throw oops(r.status === 429 || r.status >= 500 ? 'drive' : 'odd'); }
    catch (e) { throw e.code && SAY[e.code] ? e : oops(navigator.onLine === false ? 'offline' : 'unreachable'); }
    finally { clearTimeout(t); }
    const j = text.length < MOST * 3 ? parse(text) : null;
    if (!j || typeof j !== 'object' || typeof j.ok !== 'boolean') throw oops('odd');
    if (!j.ok && !j.conflict) throw oops(j.error);
    if (typeof j.rev !== 'string' || j.rev.length > 100) throw oops('odd');
    const off = typeof j.now === 'number' && isFinite(j.now) ? j.now - Date.now() : 0;
    return { rev: j.rev, same: j.same === true, conflict: j.conflict === true, raw: j.doc, offset: Math.abs(off) > 30000 && Math.abs(off) < 40 * 365 * DAY ? Math.round(off) : 0 };
  }
  const get = (url, rev) => ask(url + (rev ? '?rev=' + encodeURIComponent(rev) : ''));
  const shared = r => { if (r.raw == null) return M.empty(); try { return M.read(r.raw, Store.VERSION); } catch (e) { throw oops(e.code || 'damaged'); } };

  /* ---------- One sync ---------- */
  let waiting = false;
  async function cycle() {
    let t = take(); if (!t) return;
    const url = t.s.url, mine = () => { const s = read(); return s && s.url === url && s.dev === t.s.dev ? s : null; };
    for (let turn = 0; turn < 8; turn++) {
      const mark = M.digest(t.doc), top = M.latest(t.doc), sent = mark !== t.s.synced && typeof t.s.rev === 'string'; let r;
      if (sent) {
        const body = JSON.stringify({ baseRev: t.s.rev, doc: M.write(t.doc, Store.VERSION) }); if (new Blob([body]).size > MOST) throw oops('big');
        r = await ask(url, body);
      } else r = await get(url, t.s.rev);
      if (!sent && !r.same && r.raw === undefined) throw oops('odd');
      let s = mine(); if (!s) return;               // unlinked while we waited
      if (!r.conflict && (r.same || sent)) {
        if (!r.same) Object.assign(s, { rev: r.rev, synced: mark, sent: top });
        Object.assign(s, { at: Date.now(), offset: r.offset }); write(s); waiting = false; return;
      }
      const theirs = shared(r);
      if (Sync.busy()) { waiting = true; return; }  // someone is typing or has something open: nothing moves under them
      t = take(); if (!t || !mine()) return;        // again, for anything changed while we waited
      s = t.s; const before = M.digest(t.doc), at = clock({ offset: r.offset });
      M.keepUnsent(t.doc, theirs, s.sent || '', at, s.dev);
      const joined = M.merge(t.doc, theirs), seen = [s.seen || '', M.latest(joined)].sort().pop(), after = M.digest(joined);
      if (after !== before) {
        const next = M.toState(joined.cells, t.state), last = M.timeOf(M.latest(theirs)); if (last > Date.parse(next.changed || 0)) next.changed = new Date(last).toISOString();
        if (!put(next, t.state)) throw oops('full');
        t.state = Store.state;
      }
      Object.assign(s, { cells: slim(joined.cells), mark: joined.mark, seen, rev: r.rev, synced: M.digest(theirs), offset: r.offset });
      if (after === s.synced) Object.assign(s, { at: Date.now(), sent: M.latest(joined) });
      if (!write(s)) throw oops('full');
      waiting = false; if (after === s.synced) return;
      t = { s, state: t.state, doc: whole(s, t.state) };
    }
    throw oops('busy');
  }
  // Save the joined state and let the screen know, unless nothing on it is different
  function put(next, was) {
    const strip = s => M.canon(Object.assign({}, s, { changed: '' })), differs = strip(next) !== strip(was), own = M.canon(next.own) !== M.canon(was.own);
    if (!Store.absorb(next)) return false;
    if (differs) { Sync.joined++; Sync.onjoin(own); }
    return true;
  }

  /* ---------- When to sync ---------- */
  let timer, due = Infinity, fails = 0, holdUntil = 0, running = null, again = false;
  function later(ms) { const at = Math.max(Date.now() + ms, holdUntil); clearTimeout(timer); due = at; timer = setTimeout(() => { due = Infinity; run(); }, Math.max(0, at - Date.now())); }
  function sooner(ms) { if (on && Date.now() + ms < due) later(ms); }
  function run() {
    if (!on) return Promise.resolve();
    if (running) { again = true; return running; }
    clearTimeout(timer); due = Infinity; again = false; tell();
    const go = async () => {
      try { await cycle(); fails = 0; holdUntil = 0; noted = ''; }
      catch (e) { if (!on) return; noted = e.code ? e.message : SAY.drive; fails++; holdUntil = Date.now() + Math.min(1800000, 15000 * 2 ** Math.min(fails, 8)) * (.85 + Math.random() * .3); }
    };
    // Two tabs of the app share one link, so only one of them syncs at a time
    const locked = navigator.locks && navigator.locks.request ? navigator.locks.request(KEY, { ifAvailable: true }, l => l ? go() : undefined) : go();
    running = locked.catch(() => { }).then(() => { running = null; if (on && !document.hidden) later(again ? SOON : EVERY); tell(); });
    tell(); return running;
  }
  const tell = () => Sync.onstatus();

  const Sync = window.Sync = {
    KEY, COPY, SAY, goodLink, joined: 0,           // `joined` counts the times another phone's changes came in
    busy: () => false, onjoin() { }, onstatus() { },   // set by app.js
    linked: () => on, link: () => (read() || {}).url || '', working: () => !!running, problem: () => noted,
    lastSynced: () => (read() || {}).at || 0,
    start() {
      on = !!read(); const c = parse(localStorage.getItem(COPY)); if (c && Date.now() - c.at > 60 * DAY) localStorage.removeItem(COPY);
      Store.subscribe(() => { if (on) { if (running) again = true; else later(SOON); } });
      addEventListener('online', () => { if (on) { holdUntil = 0; sooner(300); } });
      document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) { clearTimeout(timer); due = Infinity; const t = take(); if (t && M.digest(t.doc) !== t.s.synced && Date.now() > holdUntil) run(); } else { holdUntil = Math.min(holdUntil, Date.now() + 5000); later(0); } });
      addEventListener('storage', e => { if (e.key === KEY) { const was = on; on = !!read(); if (on !== was) tell(); if (on && !was) later(SOON); } });
      if (on) run();
    },
    now() { holdUntil = 0; return run(); },
    // The screen is free again
    poke() { if (waiting && on && !Sync.busy()) sooner(150); },

    /* ---------- Linking ---------- */
    async check(url) { const r = await get(url); return { rev: r.rev, doc: shared(r), empty: r.raw == null, offset: r.offset }; },
    // What this phone has now, kept in case linking isn't what they wanted. False if it won't fit.
    keepCopy() { try { localStorage.setItem(COPY, JSON.stringify({ at: Date.now(), state: Store.saved() })); return true; } catch (e) { Sync.dropCopy(); return false; } },
    dropCopy() { localStorage.removeItem(COPY); },
    copyAt: () => (parse(localStorage.getItem(COPY)) || {}).at || 0,
    // how: 'share' (nothing there yet), 'combine' or 'theirs'
    begin(url, found, how) {
      const dev = Math.random().toString(36).slice(2, 8).padEnd(6, '0'), state = Store.saved(), s = { url, dev, rev: found.rev, sent: '', offset: found.offset, at: 0, synced: M.digest(found.doc) };
      const doc = how === 'theirs' ? found.doc : M.combine(found.doc, state, clock(s), dev);
      if (how !== 'share' && !put(Object.assign(M.toState(doc.cells, how === 'theirs' ? Object.assign(Store.fresh(), { settings: Object.assign(Store.fresh().settings, { theme: state.settings.theme }) }) : state), { changed: new Date().toISOString() }), state)) return false;
      Object.assign(s, { cells: slim(doc.cells), mark: doc.mark, seen: M.latest(doc) }); if (s.synced === M.digest(doc)) Object.assign(s, { sent: s.seen, at: Date.now() });
      if (!write(s)) return false;
      on = true; noted = ''; fails = 0; holdUntil = 0; run(); return true;
    },
    unlink() { on = false; noted = ''; waiting = false; clearTimeout(timer); due = Infinity; localStorage.removeItem(KEY); if (stop) stop.abort(); tell(); },
    // Unlink and go back to how this phone was before
    goBack() { const c = parse(localStorage.getItem(COPY)); if (!c) return false; Sync.unlink(); Store.restore(Store.readBackup(JSON.stringify(c.state))); localStorage.removeItem(COPY); return true; }
  };
})();
