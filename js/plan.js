/* What goes well together, what to buy, what should be left over. No DOM in here. */
(function () {
  'use strict';
  const D = window.D, P = window.P = {}, DAY = 864e5;

  P.dayKey = d => { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const noon = k => new Date(k + 'T12:00:00');
  P.daysSince = (key, now) => Math.round((noon(P.dayKey(now)) - noon(key)) / DAY);
  P.dateText = key => noon(key).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
  P.ago = (key, now) => { const n = P.daysSince(key, now); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? n + ' days ago' : n < 60 ? Math.round(n / 7) + ' weeks ago' : Math.round(n / 30) + ' months ago'; };
  P.week = now => Math.floor(+new Date(now || Date.now()) / DAY / 7);

  P.isStaple = (id, s) => { const o = s.settings.staples[id]; return o === undefined ? D.ingredient(id).keep === 'S' : o; };

  /* ---------- Similarity, 0 to 1 ---------- */
  P.similar = (a, b) => {
    let dot = 0, na = 0, nb = 0;
    for (const i of a.ids) { const w = (D.rarity[i] || .5) ** 2; na += w; if (i in b.all) dot += w; }
    for (const i of b.ids) nb += (D.rarity[i] || .5) ** 2;
    return (na && nb ? dot / Math.sqrt(na * nb) : 0) * .6 + (a.cuisine === b.cuisine ? .13 : 0) + (a.type === b.type ? .17 : 0) + (a.protein === b.protein ? .1 : 0);
  };
  const DULL = new Set('and with the in of style sauce chicken beef pork lamb prawn fish easy quick slow cooker a'.split(' '));
  const nameClash = (a, b) => { const w = new Set(b.nameKey.split(' ').filter(x => !DULL.has(x))); return a.nameKey.split(' ').some(x => w.has(x)); };

  /* ---------- History ---------- */
  P.cooked = (rid, s) => s.history.filter(h => h.rid === rid);
  P.counts = s => { const c = {}; for (const h of s.history) c[h.rid] = (c[h.rid] || 0) + 1; return c; };
  // Meals eaten or planned in the last two weeks
  P.recent = (s, now) => {
    const set = new Set();
    for (const h of s.history) if (P.daysSince(h.date, now) < 14) set.add(h.rid);
    for (const p of s.past) if (P.daysSince(p.created, now) < 14) for (const r of p.rids) set.add(r);
    if (s.plan && P.daysSince(s.plan.created, now) < 14) for (const m of s.plan.meals) set.add(m.rid);
    return set;
  };
  // How much we like it, from love, stars and how often we come back. Around -4 to +4.
  P.liking = (rid, s, counts) => {
    const m = s.meta[rid] || {}, n = counts[rid] || 0;
    let v = m.love ? 1.5 : 0;
    if (m.rating) v += (m.rating - 3) * (m.rating < 3 ? 2 : .8);
    if (!m.rating || m.rating >= 3) v += Math.min(1, n * .3);
    return v;
  };
  P.shuffle = (list, seed) => {
    let x = ((seed + 11) * 2654435761) >>> 0 || 1;
    const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    rnd(); rnd();
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // A new mixed order each week: neighbours differ in cuisine and dish type where possible, recent meals last.
  P.browseOrder = (list, s, now) => {
    const recent = P.recent(s, now), pool = P.shuffle(list, P.week(now)), queue = pool.filter(r => !recent.has(r.id)), out = [];
    while (queue.length) {
      const a = out[out.length - 1], b = out[out.length - 2];
      const i = queue.slice(0, 40).findIndex(r => (!a || (r.cuisine !== a.cuisine && r.type !== a.type)) && (!b || r.cuisine !== b.cuisine));
      out.push(queue.splice(Math.max(0, i), 1)[0]);
    }
    return out.concat(pool.filter(r => recent.has(r.id)));
  };
  P.forYou = (s, now) => {
    const recent = P.recent(s, now), counts = P.counts(s), like = {};
    for (const r of D.recipes) like[r.id] = P.liking(r.id, s, counts);
    const top = D.recipes.filter(r => like[r.id] >= .9).sort((a, b) => like[b.id] - like[a.id]);
    const known = D.recipes.filter(r => counts[r.id] || like[r.id] >= .9);
    if (!known.length) return { often: [], alike: [], different: [] };
    const often = top.filter(r => counts[r.id] && !recent.has(r.id)).slice(0, 4);
    const untried = D.recipes.filter(r => !counts[r.id] && !recent.has(r.id) && like[r.id] >= 0 && !(s.meta[r.id] || {}).love);
    const near = (r, set) => Math.max(0, ...set.map(k => P.similar(r, k)));
    const spread = (list, n) => { const out = []; for (const r of list) { if (out.length === n) break; if (!out.some(o => o.cuisine === r.cuisine && o.type === r.type)) out.push(r); } return out; };
    const sorted = (list, set, dir) => list.map(r => [near(r, set), r]).sort((a, b) => dir * (a[0] - b[0])).map(x => x[1]);
    const alike = top.length ? spread(sorted(untried, top.slice(0, 12), -1), 4) : [];
    const rest = P.shuffle(untried.filter(r => !alike.includes(r)), P.week(now));
    return { often, alike, different: spread(sorted(rest, known.slice(-40), 1).slice(0, 30), 4) };
  };

  /* ---------- Needs ---------- */
  // id -> { qty, uses, raw }. Fresh sides are not multiplied for frozen extras, but are bought for defrost nights.
  P.needs = plan => {
    const n = {};
    const add = (it, scale, name) => {
      const e = n[it.id] || (n[it.id] = { qty: 0, uses: [], raw: [] }), q = it.base * scale, u = e.uses.find(x => x.name === name);
      e.qty += q; if (u) u.qty += q; else e.uses.push({ name, qty: q });
      if (it.raw && it.raw !== true) e.raw.push(D.amountText(it, scale));
    };
    for (const m of plan.meals) {
      const r = D.byId[m.rid]; if (!r) continue;
      for (const it of r.main) add(it, (m.portions + (m.freeze || 0)) / r.serves, r.name);
      for (const it of r.fresh) add(it, m.portions / r.serves, r.name);
    }
    for (const d of plan.defrosts || []) {
      const r = D.byId[d.rid]; if (!r) continue;
      for (const it of r.fresh) add(it, d.portions / r.serves, r.name + ' (freezer night)');
    }
    return n;
  };

  /* ---------- Leftovers ---------- */
  // The cupboard as it should stand once the current plan is eaten: before + bought - used.
  P.settle = s => {
    const out = {}, plan = s.plan, needs = plan ? P.needs(plan) : {}, shop = plan ? plan.shop : Store.emptyShop();
    for (const id of new Set([...Object.keys(s.pantry), ...Object.keys(shop.bought)])) {
      const prior = s.pantry[id], b = shop.bought[id];
      const left = (prior && !shop.out[id] ? prior.left : 0) + (b ? b.qty : 0) - (needs[id] ? needs[id].qty : 0), date = b ? b.date : prior.date;
      if (left > 0 && date && D.ingredient(id).keep !== 'F') out[id] = { left, date };
    }
    return out;
  };
  // A leftover worth checking for: keeps well, bought inside the window, and more than a scrape.
  P.leftover = (pantry, id, s, now) => {
    const e = pantry[id], ing = D.ingredient(id);
    if (!e || ing.keep === 'F') return null;
    const age = P.daysSince(e.date, now);
    if (age > Math.min(31, s.settings.leftoverDays) || e.left < (ing.pack ? ing.pack * .04 : ing.base === 'ea' ? .5 : 10)) return null;
    return e;
  };

  /* ---------- Goes well with those ---------- */
  // opts: now, list, swapping, already (id -> amount bought but not spoken for)
  P.rank = (picked, s, opts) => {
    opts = opts || {};
    const now = opts.now, pantry = opts.swapping ? s.pantry : P.settle(s), have = Object.assign({}, opts.already);
    for (const m of picked) { const r = D.byId[m.rid]; if (r) for (const i of r.ids) have[i] = (have[i] || 0) + r.all[i] * (m.portions || 5) / 5; }
    const pickedR = picked.map(m => D.byId[m.rid]).filter(Boolean), taken = new Set(pickedR.map(r => r.id));
    const recent = P.recent(s, now), counts = P.counts(s), scale = s.settings.portions / 5, out = [];
    for (const r of opts.list || D.recipes) {
      if (taken.has(r.id)) continue;
      let gain = 0, score = 0, extra = 0; const shared = [], finishes = [];
      for (const id of r.ids) {
        if (P.isStaple(id, s)) continue;
        const ing = D.ingredient(id), fresh = ing.keep === 'F', need = r.all[id] * scale;
        if (id in have) {
          const rare = D.rarity[id] || .5;
          let v = fresh ? 3 : ing.aisle === 'spice' ? .5 : 1;
          if (ing.pack) {
            v += fresh ? .8 : .3;
            const spare = Math.max(1, Math.ceil(have[id] / ing.pack - .1)) * ing.pack - have[id];
            if (spare > ing.pack * .15 && need <= spare + ing.pack * .1) { v += fresh ? 1.8 : .4; if (fresh) finishes.push(id); }
          }
          gain += v * (.25 + .75 * rare);
          shared.push([v * rare, id]);
        } else {
          const lo = P.leftover(pantry, id, s, now);
          if (lo && lo.left >= need * .9) { score += .3; continue; }
          extra++;
          score -= fresh ? 1.6 : ing.aisle === 'spice' ? .8 : 1.2;
          if (fresh && ing.pack && need < ing.pack * .6) score -= .3;    // most of a new pack would go spare
        }
      }
      score += 16 * (1 - Math.exp(-gain / 13));          // sharing lots is good, but should not drown out variety
      // Crossover, not repetition
      let types = 0, prots = 0, cuis = 0;
      for (const p of pickedR) {
        const type = r.type === p.type, prot = r.protein === p.protein, cui = r.cuisine === p.cuisine, sim = P.similar(r, p);
        types += type; prots += prot && r.protein !== 'veg'; cuis += cui;
        if (sim > .72 || (type && cui && prot)) score -= 10;
        else if (nameClash(r, p) && (type || cui)) score -= 7;
        else score -= 20 * Math.max(0, sim - .38) + (sim > .5 ? 5 : 0) + (type && prot ? 3 : 0);
      }
      score -= types * types * 1.4 + prots * prots * 1.1 + cuis * cuis * .6;
      score += P.liking(r.id, s, counts) * .9;
      const held = recent.has(r.id);
      if (held) score -= 100;
      shared.sort((a, b) => b[0] - a[0]);
      out.push({ r, score, extra, shared: shared.map(x => x[1]), finishes, held });
    }
    return out.sort((a, b) => b.score - a.score || (a.r.name < b.r.name ? -1 : 1));
  };
  P.why = x => {
    const telling = x.shared.filter(id => (D.rarity[id] || 0) > .3), use = (telling.length ? telling : x.shared).slice(0, 3);
    const fin = x.finishes.find(id => use.includes(id) && /^(bunch|tub|bag|pack|punnet|block)$/.test(D.ingredient(id).packName)), rest = use.filter(i => i !== fin).map(D.short);
    const shares = !use.length ? '' : !fin ? 'Shares ' + D.list(use.map(D.short)) + '. ' : (rest.length ? 'Shares ' + D.list(rest) + ', and uses' : 'Uses') + ' up the ' + D.short(fin) + '. ';
    return (x.held ? 'You had this recently. ' : '') + shares + (x.extra === 0 ? 'Nothing extra to buy.' : x.extra + ' extra thing' + (x.extra === 1 ? '' : 's') + ' to buy.');
  };

  /* ---------- Shopping list ---------- */
  P.shopping = (s, now) => {
    const plan = s.plan, out = { buy: [], check: [], staples: [] };
    if (!plan) return out;
    const needs = P.needs(plan), shop = plan.shop;
    for (const id in needs) {
      const need = needs[id], ing = D.ingredient(id), line = { id, ing, need: need.qty, uses: need.uses };
      const lo = shop.out[id] ? null : P.leftover(s.pantry, id, s, now), b = shop.bought[id], covered = shop.covered[id] || 0;
      const got = covered || b ? Math.max(covered, (b ? b.qty : 0) + (lo ? lo.left : 0)) : 0;
      if (got >= need.qty * .95) continue;                        // sorted out in a finished shop
      if (P.isStaple(id, s) && !shop.out[id]) { out.staples.push(line); continue; }
      if (shop.have[id]) { out.check.push(Object.assign(line, { enough: true, said: true, note: 'You said you have this.' })); continue; }
      let short = need.qty - got;
      if (got) line.note = 'Extra, since your last shop.';
      else if (lo) {
        short = need.qty - lo.left;
        const enough = short <= need.qty * .1;
        out.check.push(Object.assign({}, line, { enough, note: 'About ' + D.baseText(lo.left, ing) + ' left from the shop on ' + P.dateText(lo.date) + '.' + (enough ? '' : ' You need ' + D.baseText(need.qty, ing) + ', so the rest is on the list.') }));
        if (enough) continue;
        line.note = 'Tops up what you have.';
      }
      const buy = D.toBuy(short, ing);
      out.buy.push(Object.assign(line, { qty: buy.qty, short, text: ing.loose ? D.list(need.raw) : buy.text }));
    }
    const order = Object.keys(D.AISLES), by = (a, b) => order.indexOf(a.ing.aisle) - order.indexOf(b.ing.aisle) || a.ing.name.localeCompare(b.ing.name);
    for (const k in out) out[k].sort(by);
    return out;
  };
  // Record a finished shop. `all` counts everything on the list as bought, otherwise only ticked things.
  P.finishShop = (s, all, now) => {
    const date = P.dayKey(now);
    if (s.plan) {
      const l = P.shopping(s, now), shop = s.plan.shop, missed = new Set();
      for (const x of l.buy) {
        if (!all && !shop.ticks[x.id]) { missed.add(x.id); continue; }
        const b = shop.bought[x.id];
        shop.bought[x.id] = { qty: (b ? b.qty : 0) + x.qty, date };
        shop.covered[x.id] = x.need;
      }
      for (const x of l.check.concat(l.staples)) if (!missed.has(x.id)) shop.covered[x.id] = x.need;
      shop.ticks = {}; shop.done = date;
    }
    s.manual = s.manual.filter(m => !(m.done || all));
  };
  P.countBuys = (meals, defrosts, s, now) => {
    const pantry = P.settle(s), needs = P.needs({ meals, defrosts });
    return Object.keys(needs).filter(id => { if (P.isStaple(id, s)) return false; const lo = P.leftover(pantry, id, s, now); return !(lo && lo.left >= needs[id].qty * .95); }).length;
  };
  // Bought for this plan but no longer spoken for (after taking a meal out)
  P.spare = (plan, without) => {
    const out = {}, needs = P.needs({ meals: plan.meals.filter(m => m.uid !== without), defrosts: plan.defrosts });
    for (const id in plan.shop.bought) { const left = plan.shop.bought[id].qty - (needs[id] ? needs[id].qty : 0); if (left > 0) out[id] = left; }
    return out;
  };

  /* ---------- Days ---------- */
  const SPOILS = { prawns: 6, 'white-fish': 6, salmon: 6, squid: 6, mussels: 7, 'marinara-mix': 6, 'tuna-sashimi': 8, 'bean-sprouts': 4, 'thai-basil': 2.5, basil: 2.5, coriander: 1.5, mint: 1.5, dill: 1.5, spinach: 2.5, rocket: 2.5, 'water-spinach': 3, asparagus: 2, avocado: 1, 'noodles-rice-fresh': 2.5, shiitake: 1.5, mushroom: 1.5, broccolini: 1.5, 'bok-choy': 1.5, 'chicken-mince': 3.5 };
  P.perish = r => r.ids.reduce((v, i) => { const k = D.ingredient(i); return v + (SPOILS[i] || (k.keep !== 'F' ? 0 : k.aisle === 'meat' ? (/mince|chicken/.test(i) ? 3 : 1.5) : k.aisle === 'sea' ? 6 : .3)); }, 0);
  P.entries = plan => plan.meals.map(m => m.uid).concat(plan.defrosts.map(d => d.uid), Array.from({ length: plan.out }, (_, i) => 'out' + (i + 1)));
  // Most perishable first; nights out towards the weekend, freezer nights late in the week.
  P.arrange = (plan, weekStart) => {
    const days = Array(7).fill(null), slots = [0, 1, 2, 3, 4, 5, 6];
    const place = (uid, prefs) => { const k = prefs.find(p => slots.includes(p)); if (k === undefined) return; days[k] = uid; slots.splice(slots.indexOf(k), 1); };
    for (let i = 1; i <= plan.out; i++) place('out' + i, [6, 5, 0, 4, 3, 2, 1].map(wd => (wd - weekStart + 7) % 7));
    const meals = plan.meals.filter(m => D.byId[m.rid]).sort((a, b) => P.perish(D.byId[b.rid]) - P.perish(D.byId[a.rid]));
    plan.defrosts.filter(d => d.name).slice(0, Math.max(0, slots.length - meals.length)).forEach(d => place(d.uid, slots.slice().reverse()));
    for (const m of meals) if (slots.length) days[slots.shift()] = m.uid;
    return days;
  };

  /* ---------- Freezer and cooking ---------- */
  P.stashAge = (item, now) => { const n = P.daysSince(item.date, now); return n >= 92 ? 'over' : n >= 75 ? 'soon' : 'ok'; };
  P.takeFromStash = (s, id, portions) => { const it = s.stash.find(x => x.id === id); if (!it) return; it.portions -= portions; if (it.portions <= 0) s.stash = s.stash.filter(x => x !== it); };
  P.logCooked = (s, { uid, rid, portions, frozen, date, rating }) => {
    // Named after the planned meal, so two phones both ticking it off make one entry
    const own = uid && 'c-' + uid + '-' + rid, r = D.byId[rid], h = { id: own && !s.history.some(x => x.id === own) ? own : Store.id(), rid, name: r ? r.name : rid, date: date || P.dayKey(), portions, frozen: frozen || 0 };
    s.history.push(h);
    if (rating) (s.meta[rid] || (s.meta[rid] = {})).rating = rating;
    if (frozen > 0) { h.stash = h.id === own && !s.stash.some(x => x.id === 's' + own) ? 's' + own : Store.id(); s.stash.push({ id: h.stash, rid, name: h.name, portions: frozen, date: h.date }); }
    return h;
  };
  P.undoCooked = (s, hid) => { const h = s.history.find(x => x.id === hid); s.history = s.history.filter(x => x.id !== hid); if (h && h.stash) s.stash = s.stash.filter(x => x.id !== h.stash); };

  // Turn the draft into this week's plan, closing off the last one.
  P.commit = (s, now) => {
    if (s.plan) {
      s.pantry = P.settle(s);
      s.past = s.past.concat({ created: s.plan.created, rids: s.plan.meals.map(m => m.rid) }).slice(-60);
    }
    const d = s.draft;
    s.plan = { id: Store.id(), created: P.dayKey(now), nights: d.nights, out: d.out, meals: d.meals, defrosts: d.defrosts.filter(x => x.name), days: d.useDays ? d.days : null, shop: Store.emptyShop() };
    s.draft = null;
  };
})();
