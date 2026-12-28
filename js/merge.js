/* Joining two phones' data. No storage, network or DOM in here.
   The state is cut into small cells, such as one cooked meal, one rating or one tick, each with a stamp saying when
   it last changed. Joining keeps the later stamp cell by cell; a deleted thing leaves a stamp with no value. The
   shared file is just those cells. Everything read from it goes through `clean`, which drops what isn't ours.

   Not shared: the look (light or dark) and a half-made plan. They belong to the phone. */
(function () {
  'use strict';
  const M = window.Merge = {}, FORMAT = 1, DAY = 864e5, KEEP = 120 * DAY, MAX_TIME = Date.UTC(2100, 0, 1), MAX_CELLS = 40000;
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  /* ---------- What each kind of cell may hold. undefined means "not valid, leave it out" ---------- */
  const key = k => typeof k === 'string' && /^(x:)?[A-Za-z0-9_-]{1,400}$/.test(k) && !(k in {});
  const date = d => typeof d === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d);
  const num = (v, lo, hi, other) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : other;
  const int = (v, lo, hi, other) => Math.round(num(v, lo, hi, other));
  const text = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  const rid = v => key(v) ? v : null;
  const yes = v => v === true ? true : undefined, bool = v => !!v;
  const SETTINGS = { adults: [1, 10, 2], kids: [0, 10, 1], portions: [1, 20, 5], nights: [0, 7, 5], defrost: [0, 7, 1], out: [0, 7, 1], leftoverDays: [1, 60, 21], weekStart: [0, 6, 1] };
  const OWN = { name: 200, from: 400, kcal: 20, desc: 1000, photo: 400000, main: 20000, fresh: 20000, steps: 40000, serves: 20, mins: 20, cuisine: 20, type: 20, protein: 20, ahead: 20, low: 20, high: 20, slowNote: 5000, freeze: 5000, source: 2000, tags: 60 };
  const PICTURE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const KINDS = {
    set: (v, k) => k === 'dinner' ? (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '18:00') : has(SETTINGS, k) ? int(v, ...SETTINGS[k]) : undefined,
    staple: bool, love: bool, rating: v => int(v, 0, 5, 0), notes: v => text(v, 10000),
    cooked: (v, id) => { if (!obj(v) || !key(v.rid) || !date(v.date)) return; const h = { id, rid: v.rid, name: text(v.name, 200), date: v.date, portions: num(v.portions, 0, 1000, 1), frozen: num(v.frozen, 0, 1000, 0) }; if (key(v.stash)) h.stash = v.stash; return h; },
    stash: v => obj(v) && date(v.date) ? { rid: rid(v.rid), name: text(v.name, 200), date: v.date, base: num(v.base, 0, 1000, 1) } : undefined,
    n: v => num(v, -100000, 100000, undefined),
    own: (v, id) => {
      if (!obj(v) || typeof v.name !== 'string' || !v.name.trim()) return;
      const o = { id }; for (const k in OWN) if (typeof v[k] === 'string') o[k] = v[k].slice(0, OWN[k]); else if (typeof v[k] === 'number' && isFinite(v[k])) o[k] = v[k];
      if (typeof o.name !== 'string') return;
      if (o.photo && !PICTURE.test(o.photo)) o.photo = '';
      if (has(v, 'slowOnly')) o.slowOnly = !!v.slowOnly;
      return o;
    },
    item: v => typeof v === 'string' && v ? v.slice(0, 500) : undefined, itemdone: bool,
    past: v => obj(v) && date(v.created) && Array.isArray(v.rids) ? { created: v.created, rids: v.rids.filter(key).slice(0, 40) } : undefined,
    plan: v => {
      if (!obj(v) || !key(v.id) || !date(v.created)) return;
      const p = { id: v.id, created: v.created, nights: int(v.nights, 0, 50, 0), out: int(v.out, 0, 7, 0), pantry: {} };
      if (obj(v.pantry)) for (const k of Object.keys(v.pantry).slice(0, 3000)) { const x = v.pantry[k]; if (key(k) && obj(x) && date(x.date)) p.pantry[k] = { left: num(x.left, 0, 1e7, 0), date: x.date }; }
      return p;
    },
    meal: v => obj(v) && key(v.rid) ? { rid: v.rid, freeze: num(v.freeze, 0, 1000, 0), slow: !!v.slow, cooked: key(v.cooked) ? v.cooked : null } : undefined,
    cold: v => obj(v) ? { rid: rid(v.rid), stashId: rid(v.stashId), name: text(v.name, 200), eaten: !!v.eaten } : undefined,
    portions: v => num(v, 0, 1000, undefined),
    days: v => v === null ? null : Array.isArray(v) && v.length === 7 ? v.map(rid) : undefined,
    tick: yes, out: yes, have: yes, bought: v => obj(v) && date(v.date) ? { qty: num(v.qty, 0, 1e7, 0), date: v.date } : undefined, covered: v => num(v, 0, 1e7, undefined),
    shopped: v => date(v) ? v : null
  };
  const PARTS = { plan: 1, days: 2, shopped: 2, n: 3, meal: 3, cold: 3, portions: 3, tick: 3, out: 3, have: 3, bought: 3, covered: 3, past: 3 };   // pieces in the name; 2 unless said
  const OF_PLAN = new Set(['days', 'shopped', 'meal', 'cold', 'portions', 'tick', 'out', 'have', 'bought', 'covered']);
  const cleanCell = (path, v) => { const p = path.split('/'); return has(KINDS, p[0]) && p.length === (PARTS[p[0]] || 2) && p.slice(1).every(key) ? KINDS[p[0]](v, p[p.length - 1]) : undefined; };

  /* ---------- Small tools ---------- */
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join() + ']' : obj(v) ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v);
  const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((b >>> 0) * 2097152 + (a >>> 11)).toString(36); };
  M.canon = canon;
  const live = c => !!c && c.length > 1, bag = () => Object.create(null);

  /* ---------- Stamps: time, a counter, then which phone. They sort as plain text ----------
     A new stamp is always later than every stamp the phone has seen, so a phone with a slow clock still wins with a
     change made after it last synced. */
  const pad = (n, w) => n.toString(36).padStart(w, '0');
  const stampAt = (ms, n, dev) => pad(ms, 9) + '.' + pad(n, 3) + '.' + dev;
  const STAMP = /^[0-9a-z]{9}\.[0-9a-z]{3}\.[0-9a-z]{0,12}$/, timeOf = s => s ? parseInt(s.slice(0, 9), 36) : 0;
  M.timeOf = timeOf;
  M.next = (seen, ms, dev) => {
    ms = Math.min(MAX_TIME, Math.max(0, Math.floor(ms) || 0));
    const t = timeOf(seen); if (ms > t) return stampAt(ms, 0, dev);
    const n = parseInt(seen.slice(10, 13), 36) + 1; return n < 46656 ? stampAt(t, n, dev) : stampAt(t + 1, 0, dev);
  };
  const latest = cells => { let m = ''; for (const p in cells) if (cells[p][0] > m) m = cells[p][0]; return m; };

  /* ---------- State to cells ---------- */
  const planKey = p => key(p.id) ? p.id : 'p-' + p.created;
  // Each night holds something still on the plan, once
  const tidyDays = (days, out, on) => { const used = new Set(); return Array.isArray(days) ? days.map(u => { if (!u || used.has(u) || !(on(u) || (/^out\d$/.test(u) && +u[3] >= 1 && +u[3] <= out))) return null; used.add(u); return u; }) : days; };
  // { flat: cell name -> value, count: freezer id -> portions }
  function flatten(s) {
    const flat = bag(), count = bag(), put = (path, v) => { v = cleanCell(path, v); if (v !== undefined) flat[path] = v; return v !== undefined; };
    for (const k of Object.keys(SETTINGS).concat('dinner')) put('set/' + k, s.settings[k]);
    for (const k in s.settings.staples) put('staple/' + k, s.settings.staples[k]);
    for (const k in s.meta) if (obj(s.meta[k])) for (const f of ['love', 'rating', 'notes']) if (s.meta[k][f] !== undefined) put(f + '/' + k, s.meta[k][f]);
    for (const h of s.history) put('cooked/' + h.id, h);
    for (const x of s.stash) if (put('stash/' + x.id, Object.assign({}, x, { base: 0 }))) count[x.id] = num(x.portions, 0, 1000, 1);
    for (const o of s.own) put('own/' + o.id, o);
    for (const m of s.manual) if (put('item/' + m.id, m.text)) put('itemdone/' + m.id, m.done);
    for (const p of s.past) { const v = KINDS.past(p); if (v) put('past/' + v.created + '/' + hash(canon(v.rids)), v); }
    const p = s.plan, id = p && planKey(p);
    if (p && put('plan', Object.assign({}, p, { id, pantry: s.pantry }))) {
      for (const m of p.meals) if (put(`meal/${id}/${m.uid}`, flat['cooked/' + m.cooked] ? m : Object.assign({}, m, { cooked: null }))) put(`portions/${id}/${m.uid}`, num(m.portions, 1, 1000, 1));
      for (const x of p.defrosts) if (put(`cold/${id}/${x.uid}`, x)) put(`portions/${id}/${x.uid}`, num(x.portions, 1, 1000, 1));
      put('days/' + id, tidyDays(p.days || null, p.out, u => `meal/${id}/${u}` in flat || `cold/${id}/${u}` in flat)); put('shopped/' + id, p.shop.done || null);
      for (const [k, name] of [['ticks', 'tick'], ['out', 'out'], ['have', 'have'], ['bought', 'bought'], ['covered', 'covered']]) for (const i in p.shop[k]) put(`${name}/${id}/${i}`, p.shop[k][i]);
    }
    return { flat, count };
  }
  M.flatten = flatten;

  /* ---------- Freezer portions ----------
     Kept as a starting number plus what each phone has added or taken, so two people each taking one makes two gone.
     Portions taken by ticking a freezer night go under that night's own name: both ticking it takes them once. */
  const counts = cells => { const sum = bag(); for (const p in cells) if (p.startsWith('n/') && live(cells[p])) { const id = p.split('/')[1]; sum[id] = (sum[id] || 0) + cells[p][1]; } return sum; };
  const left = (cells, sum, id) => { const c = cells['stash/' + id]; return live(c) ? c[1].base + (sum[id] || 0) : 0; };

  /* ---------- Cells to state ---------- */
  M.toState = (cells, local) => {
    const s = Object.assign({}, local, { settings: Object.assign({}, local.settings, { staples: {} }), meta: {}, history: [], stash: [], own: [], manual: [], past: [], pantry: {}, plan: null });
    const at = bag(), sum = counts(cells);
    if (live(cells.plan)) { const p = cells.plan[1]; s.pantry = p.pantry; s.plan = { id: p.id, created: p.created, nights: p.nights, out: p.out, meals: [], defrosts: [], days: null, shop: Store.emptyShop() }; }
    const plan = s.plan, portions = (pid, uid) => { const c = cells[`portions/${pid}/${uid}`]; return live(c) ? c[1] : 1; };
    for (const path of Object.keys(cells).sort()) {
      if (!live(cells[path])) continue;
      const v = cells[path][1], [kind, a, b] = path.split('/');
      if (OF_PLAN.has(kind) && (!plan || a !== plan.id)) continue;
      if (kind === 'set') s.settings[a] = v; else if (kind === 'staple') s.settings.staples[a] = v;
      else if (kind === 'love' || kind === 'rating' || kind === 'notes') (s.meta[a] || (s.meta[a] = {}))[kind] = v;
      else if (kind === 'cooked') s.history.push(v); else if (kind === 'own') s.own.push(v); else if (kind === 'past') s.past.push(v);
      else if (kind === 'stash') { const n = left(cells, sum, a); if (n > 0) s.stash.push({ id: a, rid: v.rid, name: v.name, portions: n, date: v.date }); }
      else if (kind === 'item') s.manual.push(at[a] = { id: a, text: v, done: live(cells['itemdone/' + a]) && cells['itemdone/' + a][1] });
      else if (kind === 'meal') { const m = { uid: b, rid: v.rid, portions: portions(a, b), freeze: v.freeze, slow: v.slow }; if (v.cooked) m.cooked = v.cooked; plan.meals.push(m); }
      else if (kind === 'cold') { const x = { uid: b, stashId: v.stashId, rid: v.rid, name: v.name, portions: portions(a, b) }; if (v.eaten) x.eaten = true; plan.defrosts.push(x); }
      else if (kind === 'days') plan.days = v && v.slice(); else if (kind === 'shopped') plan.shop.done = v;
      else if (kind === 'tick') plan.shop.ticks[b] = v; else if (OF_PLAN.has(kind) && kind !== 'portions') plan.shop[kind][b] = v;
    }
    const by = f => (x, y) => x[f] < y[f] ? -1 : x[f] > y[f] ? 1 : x.id < y.id ? -1 : 1;
    s.history.sort(by('date')); s.stash.sort(by('date'));
    // Anything of this phone's that can't be shared (an odd id, say) stays on it
    for (const [k, kind] of [['history', 'cooked'], ['stash', 'stash'], ['own', 'own'], ['manual', 'item']]) s[k] = s[k].concat((local[k] || []).filter(x => cleanCell(kind + '/' + x.id, kind === 'item' ? x.text : x) === undefined));
    return JSON.parse(JSON.stringify(s));
  };

  /* ---------- Tidying, the same way on every phone ---------- */
  function settle(doc) {
    const cells = doc.cells, plan = live(cells.plan) ? cells.plan[1].id : null, newest = latest(cells);
    const step = 10 * DAY, t = Math.floor((timeOf(newest) - KEEP) / step) * step, mark = t > 0 ? stampAt(t, 0, '') : '';
    if (mark > doc.mark) doc.mark = mark;
    const past = [], dead = new Set(), sum = counts(cells), fresh = new Set();
    for (const p in cells) if (/^(n|stash)\//.test(p) && cells[p][0] >= doc.mark) fresh.add(p.split('/')[1]);
    for (const p in cells) {
      const [kind, a, b] = p.split('/'), c = cells[p];
      if (OF_PLAN.has(kind) && a !== plan) { delete cells[p]; continue; }             // from a week that has been replaced
      if (!live(c)) { if (c[0] < doc.mark) delete cells[p]; continue; }                // deleted long ago: see `mark` in merge
      if (kind === 'past') past.push(p);
      if (kind === 'stash' && left(cells, sum, a) <= 0 && !fresh.has(a)) dead.add(a);
      if (kind === 'n' && !live(cells['stash/' + a])) delete cells[p];
      if (kind === 'itemdone' && !live(cells['item/' + a])) cells[p] = [c[0]];
      if (kind === 'portions' && !live(cells[`meal/${a}/${b}`]) && !live(cells[`cold/${a}/${b}`])) cells[p] = [c[0]];
      if (kind === 'meal' && c[1].cooked && !live(cells['cooked/' + c[1].cooked])) cells[p] = [c[0], Object.assign({}, c[1], { cooked: null })];
      if (kind === 'tick') { const got = cells[`bought/${a}/${b}`]; if (live(got) && got[0] > c[0]) cells[p] = [c[0]]; }   // ticked in a shop someone else has finished
    }
    past.sort((x, y) => x < y ? -1 : 1).slice(0, -60).forEach(p => { delete cells[p]; });
    for (const p in cells) if (dead.size && /^(n|stash)\//.test(p) && dead.has(p.split('/')[1])) delete cells[p];
    const d = cells['days/' + plan];
    if (live(d)) cells['days/' + plan] = [d[0], tidyDays(d[1], cells.plan[1].out, u => live(cells[`meal/${plan}/${u}`]) || live(cells[`cold/${plan}/${u}`]))];
    return doc;
  }

  /* ---------- Joining two copies ----------
     `mark`: deletions older than this have been cleared out. So a cell one side lacks, stamped before that side's
     mark, was deleted there and stays deleted. */
  M.merge = (a, b) => {
    const out = { cells: bag(), mark: a.mark > b.mark ? a.mark : b.mark };
    for (const p in a.cells) {
      const x = a.cells[p], y = b.cells[p];
      if (!y) { if (x[0] >= b.mark) out.cells[p] = x; }
      else out.cells[p] = x[0] !== y[0] ? (x[0] > y[0] ? x : y) : live(x) !== live(y) ? (live(x) ? x : y) : !live(x) || canon(x[1]) >= canon(y[1]) ? x : y;
    }
    for (const p in b.cells) if (!a.cells[p] && b.cells[p][0] >= a.mark) out.cells[p] = b.cells[p];
    return settle(out);
  };
  M.digest = doc => hash(doc.mark + '\n' + Object.keys(doc.cells).sort().map(p => p + ' ' + doc.cells[p][0] + (live(doc.cells[p]) ? '+' : '-')).join('\n'));
  M.latest = doc => latest(doc.cells);

  /* ---------- Noticing what this phone changed ----------
     Compares the saved state with `doc`, the cells as last seen here, and stamps the differences. True if any. */
  M.note = (doc, state, ms, dev) => {
    const { flat, count } = flatten(state), cells = doc.cells, stamp = M.next(doc.seen > latest(cells) ? doc.seen : latest(cells), ms, dev), was = bag(); let n = 0;
    const set = (p, v) => { cells[p] = v === undefined ? [stamp] : [stamp, v]; n++; };
    for (const p in flat) {
      const c = cells[p]; let v = flat[p];
      if (p.startsWith('stash/')) { const id = p.slice(6); v = Object.assign({}, v, { base: live(c) ? c[1].base : count[id] }); }
      if (!live(c) || canon(c[1]) !== canon(v)) { if (p.startsWith('cold/')) was[p] = live(c) ? c[1] : {}; set(p, v); }
    }
    for (const p in cells) if (live(cells[p]) && !(p in flat) && !/^(n|stash|past)\//.test(p)) set(p);
    const sum = counts(cells);
    for (const p of Object.keys(cells)) if (p.startsWith('stash/') && live(cells[p])) {
      const id = p.slice(6), had = left(cells, sum, id), now = count[id] || 0; if (now === Math.max(0, had)) continue;
      let by = now - had; const add = (who, k) => { if (!k) return; const c = cells[`n/${id}/${who}`]; set(`n/${id}/${who}`, (live(c) ? c[1] : 0) + k); by -= k; };
      for (const q in was) { const x = flat[q], o = was[q], who = 'e-' + q.split('/')[2], c = cells[`n/${id}/${who}`], took = live(c) ? c[1] : 0;
        if (x.stashId === id && x.eaten && !o.eaten && by < 0) add(who, Math.max(by, -(flat[q.replace('cold/', 'portions/')] || 0)));
        else if (o.stashId === id && o.eaten && !x.eaten && by > 0 && took < 0) add(who, Math.min(by, -took)); }
      add(dev, by);
    }
    if (n) { doc.seen = stamp; settle(doc); }
    return n > 0;
  };

  /* ---------- Undo, when the other phone's changes have arrived since ---------- */
  M.undo = (before, after, now) => {
    const b = flatten(before), a = flatten(after), c = flatten(now), cells = bag();
    for (const p of new Set([...Object.keys(b.flat), ...Object.keys(a.flat)])) if (!p.startsWith('stash/') && canon(b.flat[p]) !== canon(a.flat[p])) { if (p in b.flat) c.flat[p] = b.flat[p]; else delete c.flat[p]; }
    for (const id of new Set([...Object.keys(b.count), ...Object.keys(a.count)])) { const by = (b.count[id] || 0) - (a.count[id] || 0); if (by) { const p = 'stash/' + id; c.flat[p] = c.flat[p] || b.flat[p] || a.flat[p]; c.count[id] = (c.count[id] || 0) + by; } }
    for (const p in c.flat) cells[p] = ['', p.startsWith('stash/') ? Object.assign({}, c.flat[p], { base: c.count[p.slice(6)] || 0 }) : c.flat[p]];
    return M.toState(cells, now);
  };

  /* ---------- First link: keep the shared copy, and add what only this phone has ---------- */
  M.combine = (shared, state, ms, dev) => {
    const mine = { cells: bag(), mark: '', seen: latest(shared.cells) }; M.note(mine, state, ms, dev);
    for (const p in shared.cells) if (p !== 'plan' || live(shared.cells[p])) mine.cells[p] = shared.cells[p];
    mine.mark = shared.mark; return settle({ cells: mine.cells, mark: mine.mark });
  };

  // After months away: if the shared copy has cleared out deletions since this phone last synced, what this phone added
  // in the meantime would look deleted too. Stamp those again so they count as new.
  M.keepUnsent = (doc, shared, sent, ms, dev) => {
    if (!(shared.mark > sent)) return;
    const stamp = M.next([doc.seen || '', latest(doc.cells), latest(shared.cells)].sort().pop(), ms, dev);
    for (const p in doc.cells) if (!shared.cells[p] && live(doc.cells[p]) && doc.cells[p][0] > sent) doc.cells[p] = [stamp, doc.cells[p][1]];
  };

  /* ---------- The shared document ---------- */
  M.empty = () => ({ cells: bag(), mark: '' });
  M.write = (doc, version) => { const last = timeOf(latest(doc.cells)); return { app: 'dinner-sorted', version, sync: FORMAT, changed: last ? new Date(last).toISOString() : '', mark: doc.mark, cells: doc.cells }; };
  M.read = (j, version) => {
    const bad = code => Object.assign(new Error(code), { code });
    if (!obj(j) || j.app !== 'dinner-sorted' || typeof j.version !== 'number' || typeof j.sync !== 'number' || !obj(j.cells)) throw bad('damaged');
    if (j.version > version || j.sync > FORMAT) throw bad('newer');
    const names = Object.keys(j.cells), out = { cells: bag(), mark: STAMP.test(j.mark) && timeOf(j.mark) <= MAX_TIME ? j.mark : '' }; if (names.length > MAX_CELLS) throw bad('damaged');
    for (const p of names) {
      const c = j.cells[p]; if (p.length > 1300 || !Array.isArray(c) || c.length < 1 || c.length > 2 || !STAMP.test(c[0]) || timeOf(c[0]) > MAX_TIME + DAY) continue;
      const kind = p.split('/')[0]; if (!has(KINDS, kind) || p.split('/').length !== (PARTS[kind] || 2) || !p.split('/').slice(1).every(key)) continue;
      if (c.length === 1) out.cells[p] = [c[0]]; else { const v = cleanCell(p, c[1]); if (v !== undefined) out.cells[p] = [c[0], v]; }
    }
    return settle(out);
  };
})();
