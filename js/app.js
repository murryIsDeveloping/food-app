/* Screens and what happens when you tap things. */
(function () {
  'use strict';
  const D = window.D, P = window.P, ui = Icon.ui, dish = Icon.dish;
  const $ = (q, el) => (el || document).querySelector(q);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => Store.state, up = fn => Store.update(fn), R = id => D.byId[id];
  const meta = id => S().meta[id] || {};
  const nm = s => { const t = String(s).replace(/\s*\([^()]*\)\s*$/, ''); return t || s; };       // "Beef Pho (Pho Bo)" is "Beef Pho" in tight spots
  const many = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = i => WD[(S().settings.weekStart + i) % 7];
  const clone = x => JSON.parse(JSON.stringify(x));
  const isSlow = (m, r) => !!r && (r.slowOnly || !!(r.slow && m && m.slow));
  const eaters = () => Math.max(1, S().settings.adults + S().settings.kids);
  const dinnerText = () => D.putOnBy(S().settings.dinner, 0);

  /* ---------- Small pieces ---------- */
  const go = (href, text, cls) => `<a class="btn ${cls || ''}" href="${href}">${text}</a>`;
  const act = (name, text, cls, data) => `<button class="btn ${cls || ''}" data-do="${name}" ${attrs(data)}>${text}</button>`;
  const attrs = d => Object.entries(d || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
  const iconBtn = (name, icon, label, data, cls) => `<button class="round ${cls || ''}" data-do="${name}" ${attrs(data)} aria-label="${esc(label)}">${ui(icon)}</button>`;
  const stepper = (name, value, label, data, min, max) => `<div class="step" role="group" aria-label="${esc(label)}"><button data-do="${name}" data-by="-1" ${attrs(data)} data-k="${name}-${Object.values(data || {}).join('-')}-less" aria-label="Fewer: ${esc(label)}" ${value <= min ? 'disabled' : ''}>${ui('minus')}</button><output>${value}</output><button data-do="${name}" data-by="1" ${attrs(data)} data-k="${name}-${Object.values(data || {}).join('-')}-more" aria-label="More: ${esc(label)}" ${value >= max ? 'disabled' : ''}>${ui('plus')}</button></div>`;
  // The picture sits over the drawn icon, so a missing one simply leaves the icon. Photos already seen are drawn at once, so nothing blinks.
  const shown = new Set();
  const pic = (r, big) => { if (!r || !r.photo) return r ? drawn(r, big) : ''; const u = esc(r.photo.src), now = big || shown.has(r.photo.src); return `<img class="snap" src="${u}" alt="" width="600" height="450" ${now ? 'decoding="sync"' : 'loading="lazy" decoding="async"'}>`; };
  // No photo: a cartoon. In lists it is only made as it nears the screen, then reused. One that won't draw leaves the icon.
  const drawn = (r, big) => { if (!Draw.has(r)) return ''; const u = big ? Draw.url(r) : Draw.ready(r); return u ? snapOf(u) : big ? '' : `<i class="todraw" data-rid="${esc(r.id)}"></i>`; };
  const snapOf = u => `<img class="snap" src="${u}" alt="" width="600" height="450" decoding="sync">`;
  const nearScreen = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; nearScreen.unobserve(e.target); const r = D.byId[e.target.dataset.rid], u = r && Draw.url(r); if (u) e.target.outerHTML = snapOf(u); else e.target.remove(); }), { rootMargin: '500px 0px' });
  new MutationObserver(() => document.querySelectorAll('.todraw:not(.on)').forEach(i => { i.classList.add('on'); nearScreen.observe(i); })).observe(document.body, { childList: true, subtree: true });
  const plate = (r, icon, sm) => `<span class="plate ${r ? r.cuisine : 'none'} ${sm ? 'sm' : ''}">${dish(icon || (r ? r.type : 'bowl'))}${icon ? '' : pic(r)}</span>`;
  const head = (title, sub, right) => `<div class="top"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right || ''}</div>`;
  const empty = (icon, title, text, button) => `<div class="empty">${dish(icon)}<h2>${title}</h2><p>${text}</p>${button || ''}</div>`;
  const starsRow = (value, data) => `<div class="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button data-do="rate" data-n="${n}" ${attrs(data)} class="${n <= value ? 'on' : ''}" aria-pressed="${n === value}" aria-label="${many(n, 'star')}" data-k="star${n}">${ui('star')}</button>`).join('')}</div>`;

  function flags(r, m) {
    const f = [];
    if (r.slow) f.push(`<span class="flag">${ui('slow')}${r.slowOnly ? D.hours(r) : 'Slow cooker'}</span>`);
    if (D.has(r, 'q')) f.push(`<span class="flag">${ui('check')}Simple</span>`);
    if (r.ahead) f.push(`<span class="flag warn">${ui('moon')}${D.aheadText(r)}</span>`);
    else if (D.has(r, 'x')) f.push(`<span class="flag warn">${ui('clock')}Takes planning</span>`);
    return f.join('');
  }
  const calText = r => r.kcal + '\u00a0cal';
  function metaLine(r) {
    const m = meta(r.id), bits = [D.CUISINES[r.cuisine], r.slowOnly ? D.time(r.mins) + ' hands-on' : D.timeText(r)];   // the flag below adds the slow cooker hours
    if (r.kcal) bits.push(calText(r));
    if (D.has(r, 'z')) bits.push('freezes well');
    if (m.rating) bits.push(m.rating + ' of 5 stars');
    return bits.join(' · ');
  }
  function mealCard(r, o) {
    o = o || {};
    const on = o.on, side = o.side !== undefined ? o.side : `<button class="add" data-do="pick" data-id="${r.id}" data-k="pick-${r.id}" aria-pressed="${!!on}" aria-label="${on ? 'Take out' : 'Pick'} ${esc(r.name)}">${ui(on ? 'check' : 'plus')}</button>`;
    return `<li class="meal ${on ? 'on' : ''} ${o.why || r.desc ? 'said' : ''}"><a class="open" href="#/recipe/${r.id}">${plate(r)}<span class="txt"><h3>${esc(r.name)}</h3><p class="meta">${metaLine(r)}</p>${flags(r)}${o.why ? `<p class="why">${esc(o.why)}</p>` : r.desc ? `<p class="desc">${esc(r.desc)}</p>` : ''}</span></a><span class="side">${side}</span></li>`;
  }
  const loveBtn = r => `<button class="round ${meta(r.id).love ? 'loved' : ''}" data-do="love" data-id="${r.id}" data-k="love-${r.id}" aria-pressed="${!!meta(r.id).love}" aria-label="Love ${esc(r.name)}">${ui('heart')}</button>`;

  /* ---------- Browsing ---------- */
  const finds = {};
  const getFind = k => finds[k] || (finds[k] = { q: '', tags: [], pro: [], cui: [], view: 'all', limit: 40, seed: Math.floor(Math.random() * 1e6) });
  const ROW1 = [['w', 'Slow cooker', 1, 'slow'], ['q', 'Quick & simple', 1, 'clock'], ['z', 'Freezes well'], ['k', 'Kid-friendly'], ['f', 'Fresh'], ['h', 'Healthy'], ['y', 'Hearty'], ['c', 'Cheat meal'], ['s', 'Spicy'], ['v', 'Vegetarian'], ['o', 'One pot'], ['x', 'Takes planning']];
  const VIEWS = [['all', 'All'], ['love', 'Favourites'], ['new', 'Not tried'], ['surprise', 'Surprise me']];
  let ctx = null;            // which picker is on screen: { key, ranked, picked, on, opts }

  function finder(c) {
    ctx = c; const f = getFind(c.key);
    const chip = (kind, val, text, on, cls, extra) => `<button class="chip ${cls || ''}" data-do="chip" data-kind="${kind}" data-val="${val}" data-k="chip-${kind}-${val}" aria-pressed="${on}">${extra || ''}${esc(text)}</button>`;
    const have = k => new Set(D.recipes.map(r => r[k])), pro = have('protein'), cui = have('cuisine');
    return `<div class="find"><label class="search">${ui('search')}<span class="sr">Search meals or ingredients</span><input type="search" id="q" data-k="q" placeholder="Search meals or ingredients" value="${esc(f.q)}" autocomplete="off" enterkeyhint="search">${`<button class="round" id="clearq" data-do="clearq" aria-label="Clear search" ${f.q ? '' : 'hidden'}>${ui('x')}</button>`}</label></div>
      <div class="seg fit" role="group" aria-label="Show">${VIEWS.map(([v, t]) => `<button data-do="view" data-val="${v}" data-k="view-${v}" aria-pressed="${f.view === v}">${t}</button>`).join('')}</div>
      <div class="chips gap-s" id="row1" role="group" aria-label="Kind of meal">${ROW1.map(([t, text, big, ic]) => chip('tags', t, text, f.tags.includes(t), big ? 'big' : '', ic ? ui(ic) : '')).join('')}</div>
      <div class="chips" id="row2" role="group" aria-label="Main ingredient and cuisine">${Object.entries(D.PROTEINS).filter(([k]) => pro.has(k)).map(([k, t]) => chip('pro', k, t, f.pro.includes(k))).join('')}${Object.entries(D.CUISINES).filter(([k]) => cui.has(k)).map(([k, t]) => chip('cui', k, t, f.cui.includes(k), k, '<i></i>')).join('')}</div>
      <div id="results">${results()}</div>`;
  }
  const inWords = (hay, q) => D.fold(q).split(' ').filter(Boolean).every(w => hay.includes(' ' + (w.length > 3 ? w.replace(/s$/, '') : w)));
  function matches(f) {
    const counts = P.counts(S());
    return D.recipes.filter(r => {
      if (f.view === 'love' && !meta(r.id).love && !(meta(r.id).rating >= 4)) return false;
      if (f.view === 'new' && counts[r.id]) return false;
      if (f.tags.some(t => !D.has(r, t))) return false;
      if (f.pro.length && !f.pro.includes(r.protein)) return false;
      if (f.cui.length && !f.cui.includes(r.cuisine)) return false;
      return inWords(' ' + r.search + ' ' + r.descKey, f.q);
    });
  }
  function results() {
    const f = getFind(ctx.key), s = S(), filtered = f.q || f.tags.length || f.pro.length || f.cui.length;
    const list = matches(f), onSet = new Set((ctx.picked || []).map(m => m.rid));
    const card = (r, why) => mealCard(r, { on: onSet.has(r.id), why, side: ctx.side ? ctx.side(r) : undefined });
    let rows, title = '', note = '';
    if (f.view === 'surprise') {
      const recent = P.recent(s);
      rows = P.shuffle(list.filter(r => !recent.has(r.id) && !onSet.has(r.id)), f.seed).slice(0, 5).map(r => [r]);
      return `<div class="count"><span>${rows.length ? 'How about one of these?' : ''}</span>${rows.length ? '<button class="link" data-do="reshuffle">Show me others</button>' : ''}</div>` + (rows.length ? `<ul class="meals">${rows.map(x => card(x[0])).join('')}</ul>` : none(f));
    }
    if (ctx.ranked && (ctx.picked.length || ctx.opts.already)) {
      const ranked = P.rank(ctx.picked, s, Object.assign({ list }, ctx.opts));
      rows = ranked.map(x => [x.r, P.why(x)]);
      if (!filtered && f.view === 'all') note = '<p class="count">Best matches first</p>';
    } else {
      rows = P.browseOrder(list, s).map(r => [r]);
      if (!filtered && f.view === 'all') {
        const y = P.forYou(s), sec = (t, p, l) => l.length ? `<div class="sec"><h2>${t}</h2><p>${p}</p></div><ul class="meals">${l.map(r => card(r)).join('')}</ul>` : '';
        title = sec('You often enjoy', 'Old friends you haven’t had for a bit.', y.often) + sec('New, but your kind of thing', 'Close to meals you have rated well.', y.alike) + sec('Something different', 'A long way from the usual.', y.different);
        if (title) title += '<div class="sec"><h2>All meals</h2></div>';
      }
    }
    if (f.q) { const w = D.fold(f.q), rank = x => x[0].nameKey.includes(w) ? 0 : inWords(' ' + x[0].search, f.q) ? 1 : 2; rows = [0, 1, 2].flatMap(n => rows.filter(x => rank(x) === n)); }   // name first, then ingredients, then descriptions
    if (!rows.length) return none(f);
    if (filtered || f.view !== 'all') note = `<div class="count" role="status"><span>${many(rows.length, 'meal')}</span>${filtered ? '<button class="link" data-do="clearall">Clear filters</button>' : ''}</div>`;
    const shown = rows.slice(0, f.limit);
    return note + title + `<ul class="meals ${title || note ? '' : 'gap-s'}" id="list">${shown.map(x => card(x[0], x[1])).join('')}</ul>` + (rows.length > shown.length ? '<div id="more" style="height:60px"></div>' : '');
  }
  function none(f) {
    if (f.view === 'love' && !f.q && !f.tags.length) return empty('bowl', 'No favourites yet', 'Tap the heart on a meal, or give it 4 stars, and it will live here.');
    return empty('salad', 'Nothing matches', 'Try fewer filters or another word.', '<button class="btn" data-do="clearall">Clear filters</button>');
  }
  const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && ctx) { getFind(ctx.key).limit += 40; refresh(); } }, { rootMargin: '900px' });
  function watchMore() { seen.disconnect(); const m = $('#more'); if (m) seen.observe(m); }
  function refresh() { const el = $('#results'); if (el) { el.innerHTML = results(); watchMore(); } }

  /* ---------- Planning ---------- */
  const newDraft = () => { const t = S().settings; return { step: 1, nights: t.nights, defrost: t.defrost, out: t.out, meals: [], defrosts: [], useDays: false, days: null }; };
  const newMeal = (r, viaSlow) => ({ uid: Store.id(), rid: r.id, portions: S().settings.portions, freeze: 0, slow: !!(r.slowOnly || (r.slow && viaSlow)) });
  const wizHead = (n, back) => `<div class="wiz"><a class="round" href="${back}" aria-label="Back">${ui('back')}</a><span>Step ${n} of 5</span><button class="round" data-do="quitplan" aria-label="Close planning">${ui('x')}</button></div><div class="steps" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= n ? 'on' : ''}"></span>`).join('')}</div>`;
  const starters = d => Math.min(3, d.nights);
  function tray(d, total, text) {
    let h = d.meals.map(m => { const r = R(m.rid); return r ? `<button class="${r.cuisine}" data-do="pick" data-id="${r.id}" aria-label="Take out ${esc(r.name)}">${dish(r.type)}${pic(r)}</button>` : ''; }).join('');
    for (let i = d.meals.length; i < total; i++) h += '<span class="slot"></span>';
    return `<div class="tray">${h}<p>${text}</p></div>`;
  }
  const screens = {};
  screens.plan = n => {
    const s = S(); if (!s.draft) up(x => { x.draft = newDraft(); });
    const d = s.draft; n = +n || 1;
    return [null, planNights, planPick, planMatch, planPortions, planDays][n](d);
  };
  function planNights(d) {
    const s = S(), total = d.nights + d.defrost + d.out, icons = [...Array(d.nights).fill('cook'), ...Array(d.defrost).fill('cold'), ...Array(d.out).fill('out')];
    const undone = s.plan ? s.plan.meals.filter(m => !m.cooked && R(m.rid)) : [];
    const line = (k, t, sub) => `<div class="rowline"><div><h3>${t}</h3><small>${sub}</small></div>${stepper('night', d[k], t, { key: k }, 0, 7)}</div>`;
    return {
      title: 'Plan the week', foot: `<div class="row">${go('#/plan/' + (d.nights ? 2 : 4), d.nights ? 'Pick some meals' : 'Next', 'go')}</div>`,
      html: wizHead(1, '#/') + head('What are we eating this week?') +
        `<div class="nights" aria-hidden="true">${icons.slice(0, 7).map(k => `<span class="${k}">${dish(k === 'cook' ? 'stirfry' : k === 'cold' ? 'frozen' : 'out')}</span>`).join('')}${'<span></span>'.repeat(Math.max(0, 7 - total))}</div>
        <p class="soft" role="status">${total === 7 ? 'That’s all 7 nights.' : total < 7 ? many(7 - total, 'night') + ' left open. That’s fine.' : 'That’s ' + total + ' nights, ' + (total - 7) + ' more than a week.'}</p>
        <div class="gap-s">${line('nights', 'Nights cooking', 'Something fresh on the stove')}${line('defrost', 'Freezer nights', 'Something we made earlier')}${line('out', 'Nights out', 'Takeaway counts')}</div>
        ${undone.length ? `<section class="gap"><h2>Did you cook these?</h2><p class="soft small">Tick what you made. It helps with suggestions.</p><ul class="items gap-s">${undone.map(m => `<li><button class="tick" role="checkbox" aria-checked="false" data-do="quickcooked" data-uid="${esc(m.uid)}"><span class="box">${ui('check')}</span><span class="t"><b>${esc(R(m.rid).name)}</b></span></button></li>`).join('')}</ul></section>` : ''}`
    };
  }
  function planPick(d) {
    const max = starters(d), n = d.meals.length;
    return {
      title: 'Pick a few', wide: true, foot: tray(d, max, n >= max ? 'That’s plenty<br>to start with' : n ? 'Up to ' + (max - n) + ' more' : 'Pick up to ' + max) + `<div class="row">${go('#/plan/3', n ? 'See what goes well' : 'Skip, show me ideas', 'go')}</div>`,
      html: wizHead(2, '#/plan/1') + head(max === 1 ? 'What do you fancy?' : 'Pick a few you fancy', max === 1 ? '' : 'Start with up to ' + max + '. We’ll match the rest to them.') + finder({ key: 'pick', picked: d.meals })
    };
  }
  function planMatch(d) {
    const left = d.nights - d.meals.length, buys = d.meals.length ? P.countBuys(d.meals, d.defrosts, S()) : 0;
    const text = (left > 0 ? left + ' to go' : left === 0 ? 'All picked' : -left + ' extra') + (buys ? '<br>' + buys + ' to buy' : '');
    return {
      title: 'Goes well together', wide: true,
      foot: tray(d, d.nights, text) + `<div class="row">${left > 0 ? act('fillrest', 'Fill the rest', '') : ''}${go('#/plan/4', left > 0 ? 'Next' : 'Next: portions', 'go')}</div>`,
      html: wizHead(3, '#/plan/2') + head(left > 0 ? 'Goes well with those' : 'That’s the week', left > 0 ? '' : 'Swap anything you like, or carry on.') + finder({ key: 'match', ranked: true, picked: d.meals, opts: {} })
    };
  }
  const slowSwitch = (m, r, where) => !r.slow ? '' : r.slowOnly ? `<div class="how"><p>${ui('slow').replace('class="ic', 'style="vertical-align:-6px" class="ic')} ${D.slowText(r, S().settings.dinner)}.</p></div>` : `<div class="how"><div class="seg" role="group" aria-label="How to cook it"><button data-do="method" data-uid="${esc(m.uid)}" data-id="${r.id}" data-slow="" data-k="norm-${esc(m.uid)}" aria-pressed="${!m.slow}">Normal</button><button data-do="method" data-uid="${esc(m.uid)}" data-id="${r.id}" data-slow="1" data-k="slow-${esc(m.uid)}" aria-pressed="${!!m.slow}">Slow cooker</button></div>${m.slow && where !== 'recipe' ? `<p>${D.slowText(r, S().settings.dinner)}.</p>` : ''}</div>`;
  function fillDefrosts(s) {
    const d = s.draft; while (d.defrosts.length > d.defrost) d.defrosts.pop();
    while (d.defrosts.length < d.defrost) d.defrosts.push({ uid: Store.id(), stashId: null, rid: null, name: '', portions: eaters() });
    for (const x of d.defrosts) if (!x.name && !x.skipped) { const it = s.stash.slice().sort((a, b) => a.date < b.date ? -1 : 1).find(i => free(s, i, x) > 0); if (it) setDefrost(s, x, it); }
  }
  const free = (s, it, not) => it.portions - ((s.draft || s.plan).defrosts.filter(x => x !== not && x.stashId === it.id && !x.eaten).reduce((a, x) => a + x.portions, 0));
  const setDefrost = (s, x, it) => { x.stashId = it.id; x.rid = it.rid || null; x.name = it.name; x.portions = Math.min(eaters(), Math.max(1, free(s, it, x))); };
  function planPortions(d) {
    if (d.defrosts.length !== d.defrost) up(fillDefrosts);
    const s = S(), block = m => {
      const r = R(m.rid); if (!r) return '';
      return `<section class="block"><div class="head">${plate(r, '', 1)}<div><h3>${esc(r.name)}</h3>${flags(r).replace(/<span class="flag">.*?<\/span>/g, '')}</div></div>
        <div class="rowline"><span>Portions to eat</span>${stepper('portion', m.portions, 'portions of ' + r.name, { uid: m.uid }, 1, 20)}</div>
        ${D.has(r, 'z') ? `<div class="rowline"><span>Extra to freeze${m.freeze ? '' : `<br><button class="link small" data-do="double" data-uid="${esc(m.uid)}">Make double</button>`}</span>${stepper('freeze', m.freeze, 'extra portions to freeze of ' + r.name, { uid: m.uid }, 0, 20)}</div>` : ''}${slowSwitch(m, r)}</section>`;
    };
    const cold = (x, i) => `<section class="block"><div class="head"><span class="plate sm jp">${dish('frozen')}</span><div><h3>${x.name ? esc(x.name) : 'Freezer night' + (d.defrosts.length > 1 ? ' ' + (i + 1) : '')}</h3><p class="meta">${x.name ? (x.rid && R(x.rid) && R(x.rid).fresh.length ? 'We’ll add ' + D.list(R(x.rid).fresh.slice(0, 3).map(f => D.short(f.id))) + ' to the list' : 'From the freezer') : 'What’s coming out of the freezer?'}</p></div></div>
        ${x.name ? `<div class="rowline"><span>Portions</span>${stepper('coldportion', x.portions, 'portions of ' + x.name, { uid: x.uid }, 1, 20)}</div>` : ''}<div class="how">${act('choosecold', x.name ? 'Change' : 'Choose a meal', 'full', { uid: x.uid })}</div></section>`;
    return {
      title: 'Portions', foot: `<div class="row">${go('#/plan/5', 'Next: days', 'go')}</div>`,
      html: wizHead(4, '#/plan/' + (d.nights ? 3 : 1)) + head('How much of each?', 'Lunch the next day included.') + (d.meals.length ? d.meals.map(block).join('') : d.nights ? `<p class="soft">No meals picked yet. <a href="#/plan/3">Pick some</a></p>` : '') + (d.defrosts.length ? `<h2 class="gap" style="margin-bottom:12px">From the freezer</h2>${d.defrosts.map(cold).join('')}` : '')
    };
  }
  const entry = (plan, uid) => /^out/.test(uid || '') ? { out: true, name: 'Night out' } : (m => m ? { m, r: R(m.rid), name: R(m.rid) ? nm(R(m.rid).name) : 'Meal no longer here' } : (x => x ? { d: x, r: R(x.rid), name: nm(x.name || 'Freezer night') } : null)(plan.defrosts.find(x => x.uid === uid)))(plan.meals.find(m => m.uid === uid));
  const slotRow = (plan, uid, i) => { const e = uid && entry(plan, uid); return `<li><button data-do="chooseday" data-i="${i}" data-k="day${i}">${e ? (e.out ? `<span class="plate sm my">${dish('out')}</span>` : e.d ? `<span class="plate sm jp">${dish('frozen')}</span>` : plate(e.r, '', 1)) : `<span class="plate sm none">${ui('plus')}</span>`}<span><small>${dayName(i)}</small>${e ? esc(e.name) : 'Nothing yet'}</span></button></li>`; };
  function planDays(d) {
    const left = d.useDays ? P.entries({ meals: d.meals, defrosts: d.defrosts.filter(x => x.name), out: d.out }).filter(u => !d.days.includes(u)) : [];
    return {
      title: 'Days', foot: `<div class="row">${d.meals.length || d.defrosts.some(x => x.name) ? act('commit', 'Save and make the list', 'go') : go('#/plan/3', 'Pick a meal first', 'go')}</div>`,
      html: wizHead(5, '#/plan/4') + head('Which night?', 'Optional. A plain list works too.') +
        `<div class="seg" role="group" aria-label="How to lay out the week"><button data-do="usedays" data-val="" data-k="ud0" aria-pressed="${!d.useDays}">Just a list</button><button data-do="usedays" data-val="1" data-k="ud1" aria-pressed="${d.useDays}">Put on days</button></div>` +
        (d.useDays ? `<p class="soft small gap-s">Food that won’t keep comes first. Tap a day to change it.</p><ul class="opts gap-s">${d.days.map((u, i) => slotRow(d, u, i)).join('')}</ul>${left.length ? `<p class="gap-s">Not on a day: ${D.list(left.map(u => esc(entry(d, u).name)))}</p>` : ''}<div class="gap-s">${act('rearrange', 'Arrange for me', 'full')}</div>`
          : `<ul class="meals gap-s">${d.meals.map(m => R(m.rid)).filter(Boolean).map(r => mealCard(r, { side: '' })).join('')}</ul>`)
    };
  }

  /* ---------- The week ---------- */
  screens[''] = () => {
    const s = S(), p = s.plan;
    if (!p) {
      if (!s.draft) return { title: 'This week', nav: 'week', html: `<div class="welcome"><div class="line" aria-hidden="true">${[['th', 'curry'], ['it', 'pasta'], ['vn', 'noodle'], ['in', 'stew'], ['jp', 'dumpling']].map(([c, t]) => `<span class="plate ${c}">${dish(t)}</span>`).join('')}</div><h1>What are we eating this week?</h1><p>Pick a few meals you fancy. We’ll find others that use the same shopping, then write the list.</p>${act('startplan', 'Plan the week', 'go full')}<p class="gap-s" style="text-align:center"><a class="link" href="#/meals">Just browse ${D.recipes.length} meals</a></p></div>` };
      return { title: 'This week', nav: 'week', html: head('This week') + empty('stirfry', 'Halfway through a plan', many(s.draft.meals.length, 'meal') + ' picked so far.', go('#/plan/' + s.draft.step, 'Carry on planning', 'go') + '<div class="gap-s"><button class="link" data-do="restart">Start again</button></div>') };
    }
    const age = P.daysSince(p.created), today = (new Date().getDay() - s.settings.weekStart + 7) % 7;
    const row = uid => {
      const e = entry(p, uid); if (!e) return '';
      if (e.out) return `<li class="meal"><span class="open"><span class="plate my">${dish('out')}</span><span class="txt"><h3>Night out</h3></span></span></li>`;
      if (e.d) { const x = e.d; return `<li class="meal ${x.eaten ? 'done' : ''}"><${x.rid && e.r ? `a class="open" href="#/recipe/${x.rid}"` : 'span class="open"'}><span class="plate jp">${dish('frozen')}</span><span class="txt"><h3>${esc(nm(x.name))}</h3><p class="meta">${x.eaten ? 'Eaten' : many(x.portions, 'portion') + ' from the freezer'}</p>${x.eaten ? '' : `<span class="flag">${ui('moon')}Take it out the night before</span>`}</span></${x.rid && e.r ? 'a' : 'span'}><span class="side"><button class="add todo" data-do="eaten" data-uid="${esc(uid)}" data-k="e-${esc(uid)}" aria-pressed="${!!x.eaten}" aria-label="Eaten: ${esc(x.name)}">${ui('check')}</button>${iconBtn('coldmenu', 'dots', 'Options for ' + x.name, { uid })}</span></li>`; }
      const { m, r } = e;
      if (!r) return `<li class="meal"><span class="open"><span class="plate none">${dish('bowl')}</span><span class="txt"><h3>${e.name}</h3></span></span><span class="side">${iconBtn('mealmenu', 'dots', 'Options', { uid })}</span></li>`;
      const slow = isSlow(m, r);
      return `<li class="meal ours ${m.cooked ? 'done' : ''}"><a class="open" href="#/recipe/${r.id}">${plate(r)}<span class="txt"><h3>${esc(nm(r.name))}</h3><p class="meta">${m.cooked ? 'Cooked' : (r.slowOnly ? D.time(r.mins) + ' hands-on · ' : slow ? '' : D.time(r.mins) + ' · ') + many(m.portions, 'portion').replace(' ', '\u00a0') + (m.freeze ? ' + ' + m.freeze + '\u00a0to\u00a0freeze' : '')}${!m.cooked && r.kcal ? ' · ' + calText(r) : ''}</p>${m.cooked ? '' : (r.ahead ? `<span class="flag warn">${ui('moon')}${D.aheadText(r)}</span>` : '') + (slow ? `<span class="flag">${ui('slow')}${D.slowText(r, s.settings.dinner)}</span>` : '')}</span></a><span class="side"><button class="add todo" data-do="cooked" data-uid="${esc(uid)}" data-id="${r.id}" data-k="c-${esc(uid)}" aria-pressed="${!!m.cooked}" aria-label="Cooked: ${esc(r.name)}">${ui('check')}</button>${iconBtn('mealmenu', 'dots', 'Options for ' + r.name, { uid })}</span></li>`;
    };
    let body; const all = P.entries(p);
    if (p.days) {
      const loose = all.filter(u => !p.days.includes(u) && !/^out/.test(u));
      body = p.days.map((u, i) => `<h2 class="day ${i === today && age < 7 ? 'today' : ''}">${dayName(i)}</h2>${u && entry(p, u) ? `<ul class="meals">${row(u)}</ul>` : `<button class="free" data-do="chooseday" data-i="${i}">Nothing planned</button>`}`).join('') + (loose.length ? `<h2 class="day">Any night</h2><ul class="meals">${loose.map(row).join('')}</ul>` : '');
    } else body = `<ul class="meals">${all.map(row).join('')}</ul>`;
    const done = p.meals.every(m => m.cooked) && p.defrosts.every(d => d.eaten), l = P.shopping(s), n = l.buy.length;
    return {
      title: 'This week', nav: 'week',
      html: head('This week', 'Planned ' + P.ago(p.created)) + (n ? `<div style="margin-bottom:14px">${go('#/shop', ui('shop') + (p.shop.done ? many(n, 'more thing') + ' to buy' : 'Shopping list · ' + many(n, 'thing')), 'go full')}</div>` : '') + body +
        `<div class="wrap gap-s">${go('#/add', ui('plus') + 'Add a meal', 'line')}${p.days ? '' : act('putdays', 'Put on days', 'line')}</div>
        <div class="gap">${s.draft ? go('#/plan/' + s.draft.step, 'Carry on planning next week', (done || age > 5) && !n ? 'go full' : 'full') : act('startplan', 'Plan next week', (done || age > 5) && !n ? 'go full' : 'full')}</div>`
    };
  };
  const pickerFor = (title, sub, key, back, picked, opts) => ({ title, wide: true, html: `<div class="wiz"><a class="round" href="${back}" aria-label="Back">${ui('back')}</a></div>` + head(title, sub) + finder({ key, ranked: true, picked, opts }) });
  screens.swap = uid => { const p = S().plan, e = p && entry(p, uid); if (!e || !e.m) return screens[''](); return pickerFor('Swap ' + esc(e.name), 'These suit the rest of your week.', 'swap', '#/', p.meals.filter(m => m.uid !== uid), { swapping: true, already: p.shop.done ? P.spare(p, uid) : null }); };
  screens.add = () => { const p = S().plan; if (!p) return screens[''](); return pickerFor('Add a meal', 'These suit the rest of your week.', 'add', '#/', p.meals, { swapping: true, already: p.shop.done ? P.spare(p) : null }); };

  /* ---------- Shopping ---------- */
  screens.shop = () => {
    const s = S(), p = s.plan, l = P.shopping(s), shop = p ? p.shop : Store.emptyShop(), man = s.manual;
    const add = `<form class="addrow" data-form="manual"><label style="flex:1"><span class="sr">Add something else</span><input name="t" data-k="man" placeholder="Add something else" autocomplete="off" enterkeyhint="done"></label><button class="btn">Add</button></form>`;
    const uses = x => { const u = x.uses.map(y => / \(freezer night\)$/.test(y.name) ? nm(y.name.replace(/ \(freezer night\)$/, '')) + ' (freezer night)' : nm(y.name)); return esc(u.length > 3 ? u.slice(0, 2).join(', ') + ' and ' + (u.length - 2) + ' more' : D.list(u)); };
    const buy = x => `<li><button class="tick" role="checkbox" aria-checked="${!!shop.ticks[x.id]}" data-do="tick" data-id="${esc(x.id)}" data-k="t-${esc(x.id)}"><span class="box">${ui('check')}</span><span class="t"><b>${esc(x.ing.name)}</b><small>${x.note ? esc(x.note) + ' ' : ''}${uses(x)}</small></span><span class="amt">${esc(x.text)}</span></button>${iconBtn('item', 'dots', 'Options for ' + x.ing.name, { id: x.id })}</li>`;
    let html = '', aisle = '';
    for (const x of l.buy) { if (x.ing.aisle !== aisle) { html += (aisle ? '</ul>' : '') + `<h2 class="aisle">${D.AISLES[x.ing.aisle]}</h2><ul class="items">`; aisle = x.ing.aisle; } html += buy(x); }
    if (aisle) html += '</ul>';
    const extra = man.length ? `<h2 class="aisle">Also</h2><ul class="items">${man.map(m => `<li><button class="tick" role="checkbox" aria-checked="${!!m.done}" data-do="mtick" data-id="${esc(m.id)}" data-k="m-${esc(m.id)}"><span class="box">${ui('check')}</span><span class="t"><b>${esc(m.text)}</b></span></button>${iconBtn('mdel', 'x', 'Remove ' + m.text, { id: m.id })}</li>`).join('')}</ul>` : '';
    const total = l.buy.length + man.length, ticked = l.buy.filter(x => shop.ticks[x.id]).length + man.filter(m => m.done).length;
    const plain = (x, label) => `<li><div class="plain"><b>${esc(x.ing.name)}</b><small>${x.note ? esc(x.note) : 'You need ' + esc(D.baseText(x.need, x.ing)) + ' for ' + uses(x)}</small></div>${act('isout', label, '', { id: x.id })}</li>`;
    const check = l.check.length ? `<section class="gap"><h2>Check you have</h2><p class="soft small">These should be in the cupboard.</p><ul class="items gap-s">${l.check.map(x => plain(x, x.said ? 'Buy it' : 'We’re out')).join('')}</ul></section>` : '';
    const staples = l.staples.length ? `<details class="gap-s"><summary><h2>Staples</h2>${ui('next')}</summary><p class="soft small">Always in the cupboard, so not on the list.</p><ul class="items gap-s">${l.staples.map(x => plain(x, 'We’re out')).join('')}</ul></details>` : '';
    const got = Object.keys(shop.bought), bought = got.length ? `<details class="gap-s"><summary><h2>Already bought</h2>${ui('next')}</summary><p class="soft">${esc(D.list(got.map(D.short)))}.</p></details>` : '';
    if (!p && !man.length) return { title: 'Shopping', nav: 'shop', html: head('Shopping') + add + empty('salad', 'Nothing to buy yet', 'Plan a week and the list writes itself. You can also add things yourself.', s.draft ? go('#/plan/' + s.draft.step, 'Carry on planning', 'go') : act('startplan', 'Plan the week', 'go')) };
    const doneNote = shop.done && !l.buy.length ? `<div class="note" style="margin:0 0 14px">${ui('check')}<div><b>Shopping’s done</b>Bought ${P.ago(shop.done)}. <a href="#/">See the week</a></div></div>` : '';
    return {
      title: 'Shopping', nav: 'shop', foot: total ? `<div class="row">${act('finish', 'Finish shopping', 'go')}</div>` : '', footTabs: true,
      html: head('Shopping', total ? `<span role="status">${ticked} of ${total} in the trolley</span>` : '', total ? iconBtn('share', 'share', 'Share the list') : '') + (total ? `<div class="prog" aria-hidden="true"><i style="width:${ticked / total * 100}%"></i></div>` : '') + doneNote + add + html + extra + check + staples + bought
    };
  };
  function listText() {
    const s = S(), l = P.shopping(s), out = []; let a = '';
    for (const x of l.buy) { if (s.plan.shop.ticks[x.id]) continue; if (x.ing.aisle !== a) { a = x.ing.aisle; out.push('', D.AISLES[a].toUpperCase()); } out.push('- ' + x.ing.name + ': ' + x.text); }
    const m = s.manual.filter(x => !x.done); if (m.length) out.push('', 'ALSO', ...m.map(x => '- ' + x.text));
    if (l.check.length) out.push('', 'CHECK YOU HAVE', ...l.check.map(x => '- ' + x.ing.name));
    return 'Shopping list\n' + out.join('\n').replace(/^\n+/, '\n');
  }

  /* ---------- Meals, recipe ---------- */
  screens.meals = () => ({ title: 'Meals', nav: 'meals', wide: true, html: head('Meals', D.recipes.length + ' to choose from', go('#/edit/new', ui('plus') + 'Add ours', '')) + finder({ key: 'meals', side: loveBtn }) });
  const viewing = {};
  let from = '';             // the picker we came from
  const planned = rid => { const s = S(), d = /^#\/plan/.test(from) && s.draft; return (d ? d.meals : s.plan ? s.plan.meals.filter(m => !m.cooked) : []).find(m => m.rid === rid); };
  screens.recipe = id => {
    const r = R(id), s = S();
    if (!r) return { title: 'Not found', nav: 'meals', html: empty('bowl', 'That meal isn’t here', 'It may have been removed or renamed.', go('#/meals', 'Browse meals', 'go')) };
    const m = planned(id), v = viewing[id] || (viewing[id] = { portions: m ? m.portions : s.settings.portions, freeze: m ? m.freeze : 0, slow: r.slowOnly });
    const ph = r.photo, hero = pic(r, 1), credit = !ph || !ph.who ? '' : `<p class="credit">Photo: <a href="${esc(ph.link)}" target="_blank" rel="noopener noreferrer">${esc(ph.who)}</a>, ${licence(ph)}, cropped</p>`;
    const cur = m || v, slow = isSlow(cur, r), k = (v.portions + v.freeze) / r.serves, kf = v.portions / r.serves, mt = meta(id), hist = P.cooked(id, s).sort((a, b) => a.date < b.date ? 1 : -1);
    const ing = (it, sc) => `<li><b>${esc(D.amountText(it, sc))}</b><span>${esc(D.ingredient(it.id).name)}${it.note ? ` <span class="soft">${esc(it.note)}</span>` : ''}</span></li>`;
    const labels = r.tags.split('').filter(t => D.TAGS[t]).map(t => `<span>${D.TAGS[t]}</span>`).join('');
    const sims = D.recipes.filter(x => x !== r).map(x => [P.similar(r, x), x]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    const hours = r.slow ? [r.slow.low && D.nice(r.slow.low) + ' hours on low', r.slow.high && D.nice(r.slow.high) + ' hours on high'].filter(Boolean).join(', or ') : '';
    const slowBox = r.slow ? (r.slowOnly ? '' : slowSwitch(cur, r, 'recipe')) + (slow ? `<div class="note" style="margin-top:0">${ui('slow')}<div><b>${hours}</b>${D.slowText(r, s.settings.dinner)}, for dinner at ${dinnerText()}.${r.slow.text ? `<br>${esc(r.slow.text)}` : ''}</div></div>` : '') : '';
    let foot = '';
    if (/^#\/plan\/[23]/.test(from) && s.draft) foot = act('pickhere', s.draft.meals.some(x => x.rid === id) ? 'Take it out' : 'Pick this', 'go', { id });
    else if (/^#\/(swap|add)/.test(from) && s.plan && !s.plan.meals.some(x => x.rid === id)) foot = act('pickhere', /swap/.test(from) ? 'Swap to this' : 'Add to this week', 'go', { id });
    else if (m) foot = act('cooked', 'We cooked this', 'go', { uid: m.uid, id });
    return {
      title: r.name, foot: foot && `<div class="row">${foot}</div>`, wide: true,
      html: `<header class="hero ${r.cuisine} ${hero ? 'photo' : ''}">${hero.replace('alt=""', `alt="${ph ? '' : 'Drawing of '}${esc(r.name)}"`)}<div class="bar"><button class="round" data-do="back" aria-label="Back">${ui('back')}</button><button class="round ${mt.love ? 'on' : ''}" data-do="love" data-id="${id}" data-k="love" aria-pressed="${!!mt.love}" aria-label="Love this meal">${ui('heart', mt.love ? 'fill' : '')}</button></div><div class="in">${dish(r.type)}<div><h1>${esc(r.name)}</h1><p>${D.CUISINES[r.cuisine]} · ${D.timeText(r, slow)}</p></div></div></header>
        ${r.desc ? `<p class="lead">${esc(r.desc)}</p>` : ''}<div class="labels">${labels}</div>
        ${r.ahead ? `<div class="note warn">${ui('moon')}<div><b>${D.aheadText(r)}</b>${esc(r.ahead.text)}</div></div>` : ''}
        ${slowBox ? `<div class="gap-s">${slowBox}</div>` : ''}
        <div class="cols"><section class="gap"><div class="rowline" style="padding-top:0"><div><h2>Ingredients</h2><small>${v.freeze ? 'Portions, plus ' + v.freeze + ' to freeze' : 'Portions'}</small>${r.kcal ? `<small class="cal">About ${calText(r)} a serve</small>` : ''}</div>${stepper('viewportion', v.portions, 'portions', { id }, 1, 20)}</div><ul class="ings">${r.main.map(x => ing(x, k)).join('')}</ul>${r.fresh.length ? `<h3 class="gap-s">Fresh when serving</h3><ul class="ings">${r.fresh.map(x => ing(x, kf)).join('')}</ul>` : ''}</section>
        <section class="gap">${r.steps.length ? '<h2>Method</h2>' : ''}${slow && !r.slowOnly ? '<p class="soft small">The usual method. Use the slow cooker changes above.</p>' : ''}<ol class="method">${r.steps.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol>
        ${r.freeze ? `<div class="note">${dish('frozen').replace('class="dish"', 'class="ic"')}<div><b>Freezing</b>${esc(r.freeze)}</div></div>` : ''}
        ${r.source ? `<p class="gap-s"><a class="link" href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">Full recipe at ${esc(r.source.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a></p>` : ''}${credit}</section></div>
        <section class="gap"><h2>What did we think?</h2>${starsRow(mt.rating || 0, { id })}<p class="soft">${hist.length ? 'Cooked ' + many(hist.length, 'time') + ', last ' + P.ago(hist[0].date) + '.' : 'Not cooked yet.'}</p><label class="f"><span>Our notes</span><textarea data-note="${id}" style="min-height:84px" placeholder="Less chilli next time">${esc(mt.notes)}</textarea></label>
        <div class="wrap gap-s">${m && !foot.includes('We cooked') || !m ? act('cooked', 'We cooked this', 'line', { id }) : ''}${s.plan && !s.plan.meals.some(x => x.rid === id) && !foot ? act('addweek', 'Add to this week', 'line', { id }) : ''}${r.own ? go('#/edit/' + id, 'Edit', 'line') + act('delown', 'Delete', 'line danger', { id }) : go('#/edit/from-' + id, 'Make our version', 'line')}</div></section>
        <section class="gap"><h2>Similar meals</h2><ul class="meals gap-s">${sims.map(x => mealCard(x, { side: loveBtn(x) })).join('')}</ul></section>`
    };
  };

  /* ---------- Freezer ---------- */
  screens.freezer = () => {
    const s = S(), l = s.stash.slice().sort((a, b) => a.date < b.date ? -1 : 1), total = l.reduce((a, x) => a + x.portions, 0);
    const row = x => { const a = P.stashAge(x), r = R(x.rid); return `<section class="block"><div class="head">${r ? plate(r, '', 1) : `<span class="plate sm jp">${dish('frozen')}</span>`}<div><h3>${r ? `<a href="#/recipe/${r.id}" style="color:inherit;text-decoration:none">${esc(x.name)}</a>` : esc(x.name)}</h3><p class="meta">Frozen ${P.dateText(x.date)}, ${P.ago(x.date)}</p>${a === 'ok' ? '' : `<span class="flag warn">${ui('clock')}${a === 'soon' ? 'Eat this one soon' : 'Past 3 months, use it up'}</span>`}</div></div><div class="rowline"><span>Portions</span>${stepper('stash', x.portions, 'portions of ' + x.name, { id: x.id }, 0, 40)}</div></section>`; };
    return { title: 'Freezer', nav: 'freezer', html: head('Freezer', total ? many(total, 'portion') + ' put away' : '', total ? act('addcold', ui('plus') + 'Add', '') : '') + (l.length ? l.map(row).join('') : empty('frozen', 'Nothing in the freezer', 'When you cook extra, it shows up here with the date. Already have some meals in there? Add them.', act('addcold', 'Add a frozen meal', 'go'))) };
  };

  /* ---------- More ---------- */
  screens.more = sub => sub === 'history' ? history_() : sub === 'settings' ? settings() : sub === 'photos' ? credits() : (() => {
    const s = S(), link = (h, t, d) => `<a href="${h}"><span style="flex:1">${t}<small>${d}</small></span>${ui('next')}</a>`;
    return { title: 'More', nav: 'more', html: head('More') + `<div class="opts">${link('#/more/history', 'What we’ve cooked', s.history.length ? many(s.history.length, 'meal') + ' so far' : 'Nothing yet')}${link('#/edit/new', 'Add our own recipe', s.own.length ? many(s.own.length, 'recipe') + ' of yours so far' : 'Type it in however you like')}${link('#/more/settings', 'Settings', Sync.problem() ? 'Sync needs a look' : 'Portions, dinner time, staples, sync')}</div>
      ${photoBox()}<section class="gap"><h2>Backup</h2><p class="soft gap-s">${Sync.linked() ? 'Kept on this phone and in your shared file. Save a copy now and then too.' : 'Everything is kept on this phone only. Save a copy now and then, or to move to another phone.'}</p><div class="wrap gap-s">${act('backup', 'Save a backup', '')}<label class="btn line" style="cursor:pointer">Restore a backup<input type="file" accept=".json,application/json" data-restore class="sr"></label></div>${s.changed ? `<p class="hint">Last change ${P.ago(s.changed.slice(0, 10) && P.dayKey(s.changed))}.</p>` : ''}</section>${D.recipes.some(r => r.kcal) ? '<section class="gap"><h2>Calories</h2><p class="soft gap-s">Worked out from the ingredients, so a guide only. Brands, trimming and serving size all change them.</p></section>' : ''}` };
  })();
  const licence = p => { const l = D.licenceLink(p.licence); return l ? `<a href="${l}" target="_blank" rel="noopener noreferrer">${esc(p.licence)}</a>` : esc(p.licence); };
  const mb = n => n < 1e6 ? 'under 1 MB' : 'about ' + Math.round(n / 1e6) + ' MB';
  let saving = '';          // what the save button says while it works
  function photoBox() {
    const all = Photos.all(); if (!all.length) return '';
    if (!saving) Photos.have().then(n => { const e = $('#phnote'), b = $('#phsave'); if (!e || saving) return; e.textContent = n >= all.length ? 'All ' + all.length + ' are saved on this phone.' : n + ' of ' + all.length + ' saved so far.'; b.hidden = n >= all.length; });
    return `<section class="gap"><h2>Photos</h2><p class="soft gap-s">Photos are saved as you see them, and always for this week’s meals. <span id="phnote" role="status"></span></p><div class="wrap gap-s"><button class="btn" id="phsave" data-do="savephotos" ${saving ? 'disabled' : ''}>${saving || 'Save all photos for offline, ' + mb(Photos.bytes())}</button>${go('#/more/photos', 'Photo credits', 'line')}</div></section>`;
  }
  function credits() {
    const l = D.recipes.filter(r => r.photo && r.photo.who).sort((a, b) => a.name < b.name ? -1 : 1);
    return { title: 'Photo credits', nav: 'more', html: subHead('Photo credits') + `<p class="soft">Thank you to everyone who shares their photos. We cropped and resized them, and brightened a few.</p><ul class="credits gap-s">${l.map(r => `<li><a href="#/recipe/${r.id}">${esc(r.name)}</a><span><a href="${esc(r.photo.link)}" target="_blank" rel="noopener noreferrer">${esc(r.photo.who)}</a>, ${licence(r.photo)}</span></li>`).join('')}</ul>` };
  }
  const subHead = t => `<div class="wiz"><a class="round" href="#/more" aria-label="Back">${ui('back')}</a></div>` + head(t);
  function history_() {
    const h = S().history.slice().sort((a, b) => a.date < b.date ? 1 : -1); let mo = '';
    return { title: 'What we’ve cooked', nav: 'more', html: subHead('What we’ve cooked') + (h.length ? h.map(x => { const r = R(x.rid), t = new Date(x.date + 'T12:00').toLocaleDateString('en-AU', { month: 'long', year: 'numeric' }), hd = t !== mo ? `<h2 class="aisle">${mo = t}</h2>` : ''; return hd + `<ul class="opts"><li><a href="#/recipe/${esc(x.rid)}">${plate(r, '', 1)}<span style="flex:1">${esc(x.name)}<small>${P.dateText(x.date)}${meta(x.rid).rating ? ' · ' + meta(x.rid).rating + ' of 5 stars' : ''}${x.frozen ? ' · froze ' + x.frozen : ''}</small></span></a></li></ul>`; }).join('') : empty('rice', 'Nothing cooked yet', 'Tick a meal off your week and it lands here. Ratings help us suggest better meals.')) };
  }
  function settings() {
    const s = S(), t = s.settings, line = (k, a, b, min, max) => `<div class="rowline"><div><h3>${a}</h3>${b ? `<small>${b}</small>` : ''}</div>${stepper('setting', t[k], a, { key: k }, min, max)}</div>`;
    const st = Object.values(D.ingredients).filter(i => !i.loose && P.isStaple(i.id, s));
    return { title: 'Settings', nav: 'more', html: subHead('Settings') + `<h2>Our household</h2>${line('adults', 'Adults', '', 1, 10)}${line('kids', 'Kids', '', 0, 10)}${line('portions', 'Portions per meal', 'Includes leftovers for lunch', 1, 20)}
      <h2 class="gap">A usual week</h2>${line('nights', 'Nights cooking', '', 0, 7)}${line('defrost', 'Freezer nights', '', 0, 7)}${line('out', 'Nights out', '', 0, 7)}
      <div class="two"><label class="f"><span>Dinner time</span><input type="time" data-set="dinner" value="${esc(t.dinner)}"></label><label class="f"><span>Week starts</span><select data-set="weekStart">${[1, 2, 3, 4, 5, 6, 0].map(i => `<option value="${i}" ${t.weekStart === i ? 'selected' : ''}>${WD[i]}</option>`).join('')}</select></label></div>
      <h2 class="gap">Shopping</h2><label class="f"><span>Remember leftovers for</span><select data-set="leftoverDays">${[[7, '1 week'], [14, '2 weeks'], [21, '3 weeks'], [31, '1 month']].map(([v, x]) => `<option value="${v}" ${t.leftoverDays === v ? 'selected' : ''}>${x}</option>`).join('')}</select><small>After that, things go back on the list.</small></label>
      <div class="f"><span class="lab">Staples we always have</span><div class="wrap">${st.map(i => `<button class="chip" data-do="unstaple" data-id="${i.id}" aria-label="Remove ${esc(i.name)} from staples">${esc(i.name)}${ui('x')}</button>`).join('')}</div><form class="addrow gap-s" data-form="staple"><label style="flex:1"><span class="sr">Add a staple</span><input name="t" list="ings" placeholder="Add a staple" autocomplete="off"></label><button class="btn">Add</button></form><datalist id="ings">${Object.values(D.ingredients).filter(i => !i.loose).map(i => `<option value="${esc(i.name)}">`).join('')}</datalist></div>
      <h2 class="gap">Look</h2><div class="seg gap-s" role="group" aria-label="Look">${[['auto', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']].map(([v, x]) => `<button data-do="theme" data-val="${v}" data-k="th-${v}" aria-pressed="${t.theme === v}">${x}</button>`).join('')}</div>
      <h2 class="gap">Sync</h2>${syncBox()}` };
  }

  /* ---------- Sync ---------- */
  function syncBox() {
    const back = Sync.copyAt() ? `<button class="link" data-do="syncback">Go back to before linking</button>` : '';
    if (!Sync.linked()) return `<p class="soft small gap-s">Share one plan between phones, using a file in your own Google Drive. You make the link once, then enter it on each phone.</p><form data-form="sync" novalidate><label class="f"><span>Sync link</span><input name="t" type="url" inputmode="url" data-k="synclink" placeholder="https://script.google.com/…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><small>Anyone with this link can see and change what you share, so keep it private.</small></label><p class="syncmsg" id="syncmsg" role="status"></p><button class="btn full">Link</button></form>${back}`;
    return `<p class="gap-s" id="syncsay" role="status">${syncText()}</p><div class="wrap gap-s"><button class="btn" data-do="syncnow" data-k="syncnow" id="syncnow" ${Sync.working() ? 'disabled' : ''}>Sync now</button>${act('synccopy', 'Copy link', 'line')}${act('syncoff', 'Unlink', 'line')}</div><p class="soft small gap-s">Plans, shopping, freezer, recipes and ratings are shared. A plan you’re still making and the look stay on this phone.</p>${back}`;
  }
  function syncText() {
    const at = Sync.lastSynced(), min = Math.floor((Date.now() - at) / 60000), day = P.dayKey(at), when = !at ? '' : min < 1 ? 'just now' : min < 60 ? min + ' min ago' : day === P.dayKey() ? 'at ' + new Date(at).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }) : P.ago(day);
    return (Sync.problem() ? `<b class="bad">${esc(Sync.problem())}</b> ` : '') + (Sync.working() ? 'Syncing…' : at ? 'Last synced ' + when + '.' : 'Not synced yet.');
  }
  Sync.onstatus = () => { const e = $('#syncsay'); if (e) { const t = syncText(); if (e.innerHTML !== t) e.innerHTML = t; $('#syncnow').disabled = Sync.working(); } };
  let found = null;          // the link being entered, and what is in its file
  function linkUp(how) {
    const f = found; found = null; close(); if (!f) return;
    if (!Sync.begin(f.url, f.got, how)) return sheet('That didn’t work', '<p>This phone doesn’t have room for the shared data. Nothing was changed.</p>');
    render(); toast(how === 'share' ? 'Linked. This phone’s data is now shared.' : how === 'combine' ? 'Linked, with both combined' : 'Linked, using the shared data');
  }

  // Someone is in the middle of something, so changes from the other phone wait
  let pressing = false, keyed = 0;
  Sync.busy = () => {
    if (dlg.open || pressing || /^#\/edit/.test(location.hash)) return true;
    const a = document.activeElement; if (!a || !main.contains(a) || !a.matches('textarea, select, input')) return false;
    return !((a.id === 'q' || (a.value === '' && a.tagName === 'INPUT')) && Date.now() - keyed > 8000);
  };
  // Changes from the other phone: redraw with the same thing at the top of the screen, and anything half-typed kept
  Sync.onjoin = own => {
    if (own) D.load(S().own);
    for (const id in viewing) if (shownHash !== '#/recipe/' + id) delete viewing[id];
    Photos.week(S());
    const typedIn = {}, boxes = () => main.querySelectorAll('form input:not([type=hidden]):not([type=file]), form textarea'), name = i => i.form.dataset.form + '/' + i.name;
    boxes().forEach(i => { typedIn[name(i)] = i.value; });
    const things = () => [...main.querySelectorAll('[data-k], .meal a.open')], tag = e => e.dataset.k || e.getAttribute('href'), a = document.activeElement, caret = a && a.id === 'q' ? a.selectionStart : null;
    const mark = scrollY > 40 && things().map(e => [tag(e), e.getBoundingClientRect().top]).filter(x => x[1] >= 0 && x[1] < innerHeight);
    render();
    boxes().forEach(i => { if (typedIn[name(i)]) i.value = typedIn[name(i)]; });
    if (caret !== null && $('#q')) $('#q').setSelectionRange(caret, caret);
    if (mark) { const now = new Map(things().map(e => [tag(e), e])), m = mark.find(x => now.has(x[0])); if (m) { const by = now.get(m[0]).getBoundingClientRect().top - m[1]; if (Math.abs(by) > 1) scrollBy(0, by); } }
  };

  /* ---------- Own recipes ---------- */
  const typed = (list) => list.map(it => { const i = D.ingredient(it.id); return it.raw ? (it.raw === true ? '' : it.raw + ' ') + i.name : it.amount + (it.unit ? ' ' + it.unit : '') + ' ' + i.name.replace(/\s*\(.*\)/, '') + (it.note ? ' (' + it.note + ')' : ''); }).join('\n');
  screens.edit = id => {
    const base = /^from-/.test(id) ? R(id.slice(5)) : R(id), mine = base && base.own;
    const f = mine ? base.form : base ? { name: 'Our ' + base.name, from: base.id, desc: base.desc, cuisine: base.cuisine, type: base.type, protein: base.protein, mins: base.mins, serves: base.serves, tags: base.tags, main: typed(base.main), fresh: typed(base.fresh), steps: base.steps.join('\n'), freeze: base.freeze, source: base.source, ahead: base.ahead ? +(base.ahead.mins / 60).toFixed(1) : '', low: base.slow ? base.slow.low || '' : '', high: base.slow ? base.slow.high || '' : '', slowNote: base.slow ? base.slow.text : '', slowOnly: base.slowOnly } : { cuisine: 'au', type: 'bowl', protein: 'chicken', serves: S().settings.portions, tags: '' };
    const opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');
    const val = k => esc(f[k] == null ? '' : f[k]);
    return { title: mine ? 'Edit recipe' : 'Our own recipe', foot: `<div class="row"><button class="btn go" form="own">Save recipe</button></div>`,
      html: `<div class="wiz"><button class="round" data-do="back" aria-label="Back">${ui('back')}</button></div>` + head(mine ? 'Edit recipe' : 'Our own recipe') + `<form id="own" data-form="own" data-id="${mine ? base.id : ''}" novalidate>
      <label class="f"><span>Name</span><input name="name" value="${val('name')}" autocomplete="off"></label>
      <div class="f"><span class="lab">Photo</span><input type="hidden" name="photo" value="${val('photo')}"><div class="addphoto" id="ownpic">${ownPic(f.photo)}</div></div>
      <label class="f"><span>In a sentence</span><input name="desc" value="${val('desc')}" maxlength="160" autocomplete="off" placeholder="What it is and why we like it"></label>
      <label class="f"><span>Ingredients, one per line</span><textarea name="main" data-read="1" rows="7" placeholder="500g chicken thigh&#10;2 tbsp soy sauce&#10;half a bunch of coriander">${val('main')}</textarea><small>Type them however you like.</small></label>
      <label class="f"><span>Fresh when serving</span><textarea name="fresh" data-read="1" style="min-height:76px" placeholder="400g rice">${val('fresh')}</textarea><small>Rice, pasta, salad: things you don’t freeze.</small></label>
      <div id="read">${readout(f.main, f.fresh)}</div>
      <label class="f"><span>Method, one step per line</span><textarea name="steps" rows="6">${val('steps')}</textarea></label>
      <div class="two"><label class="f"><span>Makes (portions)</span><input name="serves" type="number" inputmode="numeric" min="1" max="30" value="${val('serves')}"></label><label class="f"><span>Minutes</span><input name="mins" type="number" inputmode="numeric" min="1" value="${val('mins')}" placeholder="30"></label></div>
      <input type="hidden" name="from" value="${val('from')}"><label class="f"><span>Calories a serve</span><input name="kcal" type="number" inputmode="numeric" min="1" max="5000" value="${val('kcal')}"><small>Leave it empty and we’ll estimate it if we know every ingredient.</small></label>
      <div class="two"><label class="f"><span>Cuisine</span><select name="cuisine">${opt(D.CUISINES, f.cuisine)}</select></label><label class="f"><span>Kind of dish</span><select name="type">${opt(D.TYPES, f.type)}</select></label></div>
      <label class="f"><span>Main ingredient</span><select name="protein">${opt(D.PROTEINS, f.protein)}</select></label>
      <fieldset class="f" style="border:0;padding:0"><legend class="lab">It is</legend><div class="wrap">${ROW1.filter(x => x[0] !== 'w').map(([t]) => `<button type="button" class="chip" data-do="formtag" data-val="${t}" aria-pressed="${String(f.tags || '').includes(t)}">${D.TAGS[t]}</button>`).join('')}</div></fieldset>
      <label class="f"><span>Start ahead (hours)</span><input name="ahead" type="number" inputmode="decimal" step="any" min="0" value="${val('ahead')}" placeholder="0"><small>For marinating or soaking.</small></label>
      <details class="gap-s" ${f.low || f.high ? 'open' : ''}><summary><h2>Slow cooker</h2>${ui('next')}</summary><div class="two"><label class="f"><span>Hours on low</span><input name="low" type="number" inputmode="decimal" step="any" min="0" value="${val('low')}"></label><label class="f"><span>Hours on high</span><input name="high" type="number" inputmode="decimal" step="any" min="0" value="${val('high')}"></label></div><label class="f"><span>What to do differently</span><input name="slowNote" value="${val('slowNote')}"></label><label class="checkline"><input type="checkbox" name="slowOnly" ${f.slowOnly ? 'checked' : ''}>Only made in the slow cooker</label></details>
      <label class="f"><span>Freezing note</span><input name="freeze" value="${val('freeze')}"></label><label class="f"><span>Link</span><input name="source" type="url" inputmode="url" value="${val('source')}" placeholder="https://"></label></form>` };
  };
  const ownPic = src => `${src ? `<img src="${esc(src)}" alt="Your photo" width="600" height="450">` : ''}<div class="wrap"><label class="btn line" style="cursor:pointer">${src ? 'Change photo' : 'Add a photo'}<input type="file" accept="image/*" data-ownphoto class="sr"></label>${src ? act('dropphoto', 'Remove', 'line') : ''}</div>`;
  function setOwnPic(src) { const f = $('#own'); if (!f) return; f.elements.photo.value = src; $('#ownpic').innerHTML = ownPic(src); }
  function readout(a, b) {
    const l = [].concat(...[a, b].map(t => String(t || '').split('\n').map(D.readLine).filter(Boolean))); if (!l.length) return '';
    return `<div class="block gap-s"><p class="lab" style="padding-top:10px">How we read that</p><ul class="read">${l.map(x => x.known ? `<li><span>${esc(D.ingredient(x.id).name)}</span><b>${esc(D.amountText(x, 1))}</b></li>` : `<li><span>${esc(x.text)}</span><span class="soft">kept as written</span></li>`).join('')}</ul></div>`;
  }

  /* ---------- Frame ---------- */
  const NAV = [['week', '#/', 'Week'], ['shop', '#/shop', 'Shop'], ['meals', '#/meals', 'Meals'], ['freezer', '#/freezer', 'Freezer'], ['more', '#/more', 'More']];
  const main = $('main'), scrolls = {}; let shownHash = null, theme;
  const applyTheme = () => { const t = S().settings.theme, dark = t === 'dark' || (t === 'auto' && theme.matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; $('meta[name=theme-color]').content = dark ? '#0e1713' : '#e9efe9'; };
  function render() {
    const hash = location.hash || '#/', [name, arg] = hash.slice(2).split('/').map(decodeURIComponent), changed = hash !== shownHash, k = !changed && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.k;
    const rows = changed ? {} : { row1: ($('#row1') || {}).scrollLeft, row2: ($('#row2') || {}).scrollLeft }, open = changed ? [] : [...main.querySelectorAll('details[open] > summary')].map(d => d.textContent), y = scrollY;
    if (changed && /^#\/(plan\/[23]|swap|add|meals|shop|more|freezer|$)/.test(hash)) from = hash;
    if (name === 'plan' && S().draft && S().draft.step !== +arg && +arg) up_quiet(s => { s.draft.step = +arg; });
    ctx = null;
    const v = (screens[name] || screens[''])(arg);
    main.className = (v.wide ? 'wide ' : '') + (v.foot ? 'has-foot' : ''); main.innerHTML = v.html; document.title = v.title + ' · Dinner Sorted';
    const foot = $('#foot'); foot.hidden = !v.foot; foot.className = 'foot' + (v.footTabs ? ' on-tabs' : ''); foot.innerHTML = v.foot ? `<div>${v.foot}</div>` : '';
    const nav = $('nav.tabs'); nav.hidden = !v.nav; nav.style.display = v.nav ? '' : 'none';
    if (v.nav) { const sh = P.shopping(S()), n = sh.buy.filter(x => !S().plan.shop.ticks[x.id]).length + S().manual.filter(m => !m.done).length; nav.innerHTML = NAV.map(([id, h, t]) => `<a href="${h}" ${id === v.nav ? 'aria-current="page"' : ''}>${ui(id)}${t}${id === 'shop' && n ? `<span class="badge"><span class="sr">, </span>${n}<span class="sr"> to buy</span></span>` : ''}</a>`).join(''); }
    if (changed && performance.now() - toastAt > 600) $('#toast').className = '';
    if (changed) { shownHash = hash; scrollTo(0, scrolls[hash] && navBack ? scrolls[hash] : 0); if (!first) main.focus({ preventScroll: true }); navBack = false; }
    else {
      for (const r in rows) if ($('#' + r) && rows[r]) $('#' + r).scrollLeft = rows[r];
      main.querySelectorAll('details').forEach(d => { if (open.includes(d.firstElementChild.textContent)) d.open = true; });
      if (Math.abs(scrollY - y) > 1) scrollTo(0, y);
      if (k) { const e = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (e) e.focus({ preventScroll: true }); }
    }
    first = false; watchMore();
  }
  const up_quiet = fn => { quiet = true; up(fn); quiet = false; };
  let quiet = false, navBack = false, first = true;

  /* ---------- Sheets and messages ---------- */
  const dlg = $('dialog'); let onSave = null;
  function sheet(title, body, save) { onSave = save || null; dlg.innerHTML = `<div class="pad"><div class="dhead"><h2 id="dt">${title}</h2>${iconBtn('close', 'x', 'Close')}</div>${body}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  let toastTimer, toastUndo, toastAt = 0;
  function toast(text, undo, label) { const t = $('#toast'); toastUndo = undo; toastAt = performance.now(); t.innerHTML = `<span role="status">${esc(text)}</span>${undo ? `<button data-do="undo">${label || 'Undo'}</button>` : ''}`; t.className = 'on' + ($('#foot').hidden ? '' : ' high'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, undo ? 6500 : 3200); }
  const undoable = (text, fn) => {
    const snap = clone(S()), at = Sync.joined; up(fn); const after = Sync.linked() && clone(S());
    // If the other phone's changes have come in since, take back only what this tap did
    toast(text, () => Store.restore(after && Sync.joined !== at ? Merge.undo(snap, after, S()) : snap));
  };
  const opt = (name, text, small, data, lead) => `<button data-do="${name}" ${attrs(data)}>${lead || ''}<span>${text}${small ? `<small>${small}</small>` : ''}</span></button>`;

  /* ---------- Taps ---------- */
  function setIn(plan, uid, fn) { const m = plan.meals.concat(plan.defrosts).find(x => x.uid === uid); if (m) fn(m); }
  const eitherPlan = (s, uid) => [s.draft, s.plan].find(p => p && p.meals.concat(p.defrosts).some(x => x.uid === uid));
  function pickMeal(id) {
    const s = S(), r = R(id), hash = shownHash.startsWith('#/recipe') ? from : shownHash, viaSlow = ['pick', 'match', 'swap', 'add'].some(k => finds[k] && ctxKey(hash) === k && finds[k].tags.includes('w'));
    if (/^#\/swap/.test(hash)) {
      const uid = hash.split('/')[2], old = s.plan && s.plan.meals.find(m => m.uid === uid); if (!old) return;
      undoable('Swapped to ' + r.name, x => setIn(x.plan, uid, m => Object.assign(m, { rid: id, cooked: null, freeze: D.has(r, 'z') ? m.freeze : 0, slow: newMeal(r, viaSlow).slow }))); location.hash = '#/'; return;
    }
    if (/^#\/add/.test(hash)) { undoable(r.name + ' added', x => { x.plan.meals.push(newMeal(r, viaSlow)); }); location.hash = '#/'; return; }
    const d = s.draft; if (!d) return;
    const on = d.meals.some(m => m.rid === id), limit = /plan\/2/.test(hash) ? Math.max(starters(d), 1) : d.nights;
    if (!on && d.meals.length >= limit) {
      if (/plan\/2/.test(hash)) toast('That’s enough to start. See what goes well with them.', () => { location.hash = '#/plan/3'; }, 'Next');
      else toast('All ' + d.nights + ' nights are filled.', () => up(x => { x.draft.nights++; x.draft.meals.push(newMeal(r, viaSlow)); }), 'Add a night');
      return;
    }
    up(x => { const dr = x.draft; if (on) { const m = dr.meals.find(y => y.rid === id); dr.meals = dr.meals.filter(y => y !== m); if (dr.days) dr.days = dr.days.map(u => u === m.uid ? null : u); } else { dr.meals.push(newMeal(r, viaSlow)); if (dr.useDays) dr.days = P.arrange({ meals: dr.meals, defrosts: dr.defrosts, out: dr.out }, x.settings.weekStart); } });
    if (/^#\/plan\/3/.test(shownHash) && !on && scrollY > 500) scrollTo(0, 0);
    return true;
  }
  const ctxKey = h => /plan\/2/.test(h) ? 'pick' : /plan\/3/.test(h) ? 'match' : /swap/.test(h) ? 'swap' : 'add';
  const daysOf = s => /^#\/plan/.test(shownHash) ? s.draft : s.plan;
  const cookedForm = { rating: 0, frozen: 0 };
  function cookedSheet() {
    const c = cookedForm, r = R(c.id);
    sheet('How was it?', `<p class="soft">${esc(r.name)}</p>${starsRow(c.rating, { sheet: 1 })}${D.has(r, 'z') ? `<div class="rowline"><span>Portions into the freezer</span>${stepper('cookfreeze', c.frozen, 'portions into the freezer', {}, 0, 20)}</div>` : ''}<label class="f"><span>Our notes</span><textarea id="cnote" style="min-height:76px" placeholder="Less chilli next time">${esc(c.notes === undefined ? meta(c.id).notes : c.notes)}</textarea></label><div class="dactions">${act('savecooked', 'Save', 'go')}</div>`);
  }
  const DO = {
    close, undo() { $('#toast').className = ''; if (toastUndo) toastUndo(); },
    back() { navBack = true; if (history.length > 1 && from) history.back(); else location.hash = from || '#/meals'; },
    startplan() { up_quiet(s => { s.draft = newDraft(); }); delete finds.pick; delete finds.match; location.hash = '#/plan/1'; },
    restart() { up(s => { s.draft = null; }); },
    quitplan() { location.hash = '#/'; toast('Saved. Carry on whenever you like.'); },
    night(d) { up(s => { s.draft[d.key] = Math.max(0, Math.min(7, s.draft[d.key] + +d.by)); if (s.draft.useDays) s.draft.days = P.arrange(s.draft, s.settings.weekStart); }); },
    quickcooked(d) { up(s => setIn(s.plan, d.uid, m => { m.cooked = P.logCooked(s, { uid: m.uid, rid: m.rid, portions: m.portions, frozen: m.freeze }).id; })); toast('Ticked off'); },
    pick(d) { pickMeal(d.id); },
    pickhere(d) { if (pickMeal(d.id)) { navBack = true; history.back(); } },
    fillrest() { up(s => { while (s.draft.meals.length < s.draft.nights) { const x = s.draft.meals.length ? P.rank(s.draft.meals, s).find(y => !y.held) : { r: P.browseOrder(D.recipes, s)[0] }; if (!x) break; s.draft.meals.push(newMeal(x.r)); } }); scrollTo(0, 0); toast('Filled in. Tap one to take it out.'); },
    portion(d) { up(s => setIn(s.draft, d.uid, m => { m.portions = Math.max(1, m.portions + +d.by); })); },
    freeze(d) { up(s => setIn(s.draft, d.uid, m => { m.freeze = Math.max(0, m.freeze + +d.by); })); },
    double(d) { up(s => setIn(s.draft, d.uid, m => { m.freeze = m.portions; })); },
    coldportion(d) { up(s => setIn(s.draft, d.uid, m => { m.portions = Math.max(1, m.portions + +d.by); })); },
    method(d) { const s = S(), p = d.uid && eitherPlan(s, d.uid); if (p) up(() => setIn(p, d.uid, m => { m.slow = !!d.slow; })); else { viewing[d.id].slow = !!d.slow; render(); } },
    choosecold(d) {
      const s = S(), p = daysOf(s), cur = p.defrosts.find(x => x.uid === d.uid), l = s.stash.filter(i => free(s, i, cur) > 0).sort((a, b) => a.date < b.date ? -1 : 1);
      sheet('From the freezer', (l.length ? `<div class="opts">${l.map(i => opt('setcold', esc(i.name), many(free(s, i, cur), 'portion') + ', frozen ' + P.ago(i.date), { uid: d.uid, stash: i.id }, plate(R(i.rid), R(i.rid) ? '' : 'frozen', 1))).join('')}</div>` : '') + `<form data-form="coldname" data-uid="${esc(d.uid)}"><label class="f"><span>${l.length ? 'Or something else in there' : 'What’s in there?'}</span><input name="t" list="frz" autocomplete="off" placeholder="Bolognese, soup, curry"><small>Froze it before using the app? Type its name.</small></label><datalist id="frz">${D.recipes.filter(r => D.has(r, 'z')).map(r => `<option value="${esc(r.name)}">`).join('')}</datalist><div class="dactions"><button class="btn go">Use this</button></div></form>`);
    },
    setcold(d) { up(s => { const p = daysOf(s); setIn(p, d.uid, x => { const it = s.stash.find(i => i.id === d.stash); if (it) { delete x.eaten; const others = p.defrosts.filter(y => y !== x && y.stashId === it.id && !y.eaten).reduce((a, y) => a + y.portions, 0); x.stashId = it.id; x.rid = it.rid || null; x.name = it.name; x.portions = Math.min(eaters(), Math.max(1, it.portions - others)); } }); }); close(); },
    usedays(d) { up(s => { s.draft.useDays = !!d.val; if (d.val && !s.draft.days) s.draft.days = P.arrange(s.draft, s.settings.weekStart); }); },
    rearrange() { up(s => { s.draft.days = P.arrange(s.draft, s.settings.weekStart); }); toast('Arranged'); },
    putdays() { undoable('Food that won’t keep comes first', s => { s.plan.days = P.arrange(s.plan, s.settings.weekStart); }); },
    chooseday(d) {
      const p = daysOf(S()), e = P.entries({ meals: p.meals, defrosts: p.defrosts.filter(x => x.name), out: p.out });
      sheet(dayName(+d.i), `<div class="opts">${e.map(u => { const x = entry(p, u), at = p.days.indexOf(u); return opt('setday', esc(x.name), at === +d.i ? 'Here now' : at >= 0 ? 'On ' + dayName(at) + (p.days[d.i] ? ', will swap' : '') : 'Not on a day', { i: d.i, uid: u }, x.out ? `<span class="plate sm my">${dish('out')}</span>` : x.d ? `<span class="plate sm jp">${dish('frozen')}</span>` : plate(x.r, '', 1)); }).join('')}${p.days[d.i] ? opt('setday', 'Leave it empty', '', { i: d.i, uid: '' }, `<span class="plate sm none">${ui('x')}</span>`) : ''}</div>`);
    },
    setday(d) { up(s => { const p = daysOf(s), at = p.days.indexOf(d.uid), was = p.days[d.i]; if (d.uid && at >= 0) p.days[at] = was; p.days[d.i] = d.uid || null; }); close(); },
    commit() { up_quiet(s => P.commit(s)); Object.keys(viewing).forEach(k => delete viewing[k]); location.hash = '#/shop'; toast('Week saved. Here’s the list.'); Store.persist(); },
    mealmenu(d) {
      const p = S().plan, e = entry(p, d.uid), m = e.m, days = p.days, r = e.r;
      sheet(esc(e.name), (r && !m.cooked ? `<div class="rowline"><span>Portions</span>${stepper('planportion', m.portions, 'portions', { uid: d.uid, f: 'portions' }, 1, 20)}</div>${D.has(r, 'z') ? `<div class="rowline"><span>Extra to freeze</span>${stepper('planportion', m.freeze, 'extra to freeze', { uid: d.uid, f: 'freeze' }, 0, 20)}</div>` : ''}${slowSwitch(m, r)}` : '') + `<div class="opts">${opt('goswap', 'Swap for another meal', '', { uid: d.uid }, ui('swap'))}${days ? opt('moveday', 'Move to another day', '', { uid: d.uid }, ui('week')) : ''}${m.cooked ? opt('uncook', 'Not cooked after all', '', { uid: d.uid }, ui('back')) : ''}${opt('dropmeal', 'Take it out', '', { uid: d.uid }, ui('x'))}</div>`);
    },
    planportion(d) { up(s => setIn(s.plan, d.uid, m => { m[d.f] = Math.max(d.f === 'portions' ? 1 : 0, m[d.f] + +d.by); })); delete viewing[(S().plan.meals.find(m => m.uid === d.uid) || {}).rid]; DO.mealmenu(d); },
    goswap(d) { close(); delete finds.swap; location.hash = '#/swap/' + d.uid; },
    moveday(d) { const p = S().plan; sheet('Move to', `<div class="opts">${p.days.map((u, i) => opt('setday', dayName(i), u ? (u === d.uid ? 'Here now' : esc(entry(p, u).name) + ', will swap') : 'Free', { i, uid: d.uid })).join('')}</div>`); },
    dropmeal(d) { close(); undoable('Taken out', s => { s.plan.meals = s.plan.meals.filter(m => m.uid !== d.uid); s.plan.defrosts = s.plan.defrosts.filter(m => m.uid !== d.uid); if (s.plan.days) s.plan.days = s.plan.days.map(u => u === d.uid ? null : u); }); },
    coldmenu(d) { sheet(esc(entry(S().plan, d.uid).name), `<div class="opts">${opt('choosecold', 'Choose something else', '', { uid: d.uid }, ui('swap'))}${S().plan.days ? opt('moveday', 'Move to another day', '', { uid: d.uid }, ui('week')) : ''}${opt('dropmeal', 'Take it out', '', { uid: d.uid }, ui('x'))}</div>`); },
    eaten(d) { const x = S().plan.defrosts.find(y => y.uid === d.uid); if (x.eaten) return up(() => { x.eaten = false; }); undoable('Eaten. ' + (x.stashId ? 'Freezer updated.' : ''), s => setIn(s.plan, d.uid, y => { y.eaten = true; if (y.stashId) P.takeFromStash(s, y.stashId, y.portions); })); },
    cooked(d) { const s = S(), m = d.uid && s.plan && s.plan.meals.find(x => x.uid === d.uid); if (m && m.cooked) return DO.uncook(d); Object.assign(cookedForm, { id: d.id, uid: m ? d.uid : '', rating: meta(d.id).rating || 0, frozen: m ? m.freeze : 0, notes: undefined }); cookedSheet(); },
    cookfreeze(d) { cookedForm.notes = $('#cnote').value; cookedForm.frozen = Math.max(0, cookedForm.frozen + +d.by); cookedSheet(); },
    savecooked() {
      const c = cookedForm, notes = $('#cnote').value; close();
      undoable('Nice one. Logged' + (c.frozen ? ', with ' + many(c.frozen, 'portion') + ' in the freezer.' : '.'), s => { const m = c.uid && s.plan.meals.find(x => x.uid === c.uid), h = P.logCooked(s, { uid: m && m.uid, rid: c.id, portions: m ? m.portions : s.settings.portions, frozen: c.frozen, rating: c.rating }); if (m) m.cooked = h.id; if (notes || meta(c.id).notes) (s.meta[c.id] || (s.meta[c.id] = {})).notes = notes; });
    },
    uncook(d) { close(); undoable('Back on the plan', s => setIn(s.plan, d.uid, m => { P.undoCooked(s, m.cooked); m.cooked = null; })); },
    rate(d) { const n = +d.n; if (d.sheet) { cookedForm.notes = $('#cnote').value; cookedForm.rating = cookedForm.rating === n ? 0 : n; return cookedSheet(); } up(s => { const m = s.meta[d.id] || (s.meta[d.id] = {}); m.rating = m.rating === n ? 0 : n; }); },
    love(d) { up_quiet(s => { const m = s.meta[d.id] || (s.meta[d.id] = {}); m.love = !m.love; }); const on = !!meta(d.id).love; if (shownHash === '#/recipe/' + d.id) render(); document.querySelectorAll(`.meal [data-do=love][data-id="${d.id}"]`).forEach(b => { b.classList.toggle('loved', on); b.setAttribute('aria-pressed', on); }); },
    viewportion(d) { viewing[d.id].portions = Math.max(1, viewing[d.id].portions + +d.by); render(); },
    addweek(d) { undoable('Added to this week', s => { s.plan.meals.push(newMeal(R(d.id))); }); },
    // shopping
    tick(d) { up(s => { const t = s.plan.shop.ticks; if (t[d.id]) delete t[d.id]; else t[d.id] = true; }); },
    mtick(d) { up(s => { const m = s.manual.find(x => x.id === d.id); m.done = !m.done; }); }, mdel(d) { undoable('Removed', s => { s.manual = s.manual.filter(x => x.id !== d.id); }); },
    item(d) { const x = P.shopping(S()).buy.find(y => y.id === d.id); if (!x) return; sheet(esc(x.ing.name), `<p>${esc(x.text)}</p><ul class="read gap-s">${x.uses.map(u => `<li><span>${esc(u.name)}</span><b>${x.ing.loose ? '' : esc(D.baseText(u.qty, x.ing))}</b></li>`).join('')}</ul><div class="opts gap-s">${opt('haveit', 'We already have this', 'Just for this shop', { id: d.id }, ui('check'))}${x.ing.loose ? '' : opt('staple', 'We always have this', 'Keep it off future lists', { id: d.id }, ui('heart'))}</div>`); },
    haveit(d) { close(); undoable('Off the list', s => { s.plan.shop.have[d.id] = true; delete s.plan.shop.out[d.id]; delete s.plan.shop.ticks[d.id]; }); },
    staple(d) { close(); undoable(D.ingredient(d.id).name + ' is a staple now', s => { s.settings.staples[d.id] = true; delete s.plan.shop.out[d.id]; }); }, unstaple(d) { undoable('Back on future lists', s => { s.settings.staples[d.id] = false; }); },
    isout(d) { undoable(D.ingredient(d.id).name + ' is on the list', s => { const sh = s.plan.shop; if (sh.have[d.id]) delete sh.have[d.id]; else sh.out[d.id] = true; }); },
    finish() {
      const s = S(), l = P.shopping(s), left = l.buy.filter(x => !s.plan.shop.ticks[x.id]).length + s.manual.filter(m => !m.done).length;
      if (!left) return DO.finishnow({ all: '1' });
      sheet('Got everything?', `<p class="soft">${many(left, 'thing')} not ticked off.</p><div class="opts gap-s">${opt('finishnow', 'Yes, got it all', '', { all: '1' }, ui('check'))}${left < l.buy.length + s.manual.length ? opt('finishnow', 'Only what’s ticked', 'Keep the rest on the list', { all: '' }, ui('shop')) : ''}${opt('close', 'Keep shopping', '', {}, ui('back'))}</div>`);
    },
    finishnow(d) { close(); undoable('Shopping’s done. We’ll remember what’s left over.', s => P.finishShop(s, !!d.all)); scrollTo(0, 0); },
    async share() { const text = listText(); try { if (navigator.share) return await navigator.share({ title: 'Shopping list', text }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Copied. Paste it anywhere.'); } catch (e) { sheet('Shopping list', `<textarea readonly style="min-height:300px">${esc(text)}</textarea>`); } },
    // browsing
    chip(d, el) { const f = getFind(ctx.key), a = f[d.kind], on = !a.includes(d.val); f[d.kind] = on ? a.concat(d.val) : a.filter(x => x !== d.val); f.limit = 40; el.setAttribute('aria-pressed', on); refresh(); },
    view(d) { const f = getFind(ctx.key); if (d.val === 'surprise') f.seed++; f.view = d.val; f.limit = 40; document.querySelectorAll('[data-do=view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.val === d.val)); refresh(); },
    reshuffle() { getFind(ctx.key).seed++; refresh(); }, clearq() { getFind(ctx.key).q = ''; $('#q').value = ''; $('#clearq').hidden = true; refresh(); $('#q').focus(); },
    clearall() { const f = getFind(ctx.key); Object.assign(f, { q: '', tags: [], pro: [], cui: [], view: 'all', limit: 40 }); render(); },
    // freezer, settings
    stash(d) { const it = S().stash.find(x => x.id === d.id); if (it.portions + +d.by <= 0) return undoable(it.name + ' is all gone', s => P.takeFromStash(s, d.id, it.portions)); up(() => { it.portions += +d.by; }); },
    addcold() { sheet('Into the freezer', `<form data-form="stash"><label class="f"><span>What is it?</span><input name="t" list="frz" autocomplete="off" placeholder="Bolognese"></label><datalist id="frz">${D.recipes.filter(r => D.has(r, 'z')).map(r => `<option value="${esc(r.name)}">`).join('')}</datalist><div class="two"><label class="f"><span>Portions</span><input name="n" type="number" inputmode="numeric" min="1" max="40" value="${S().settings.portions}"></label><label class="f"><span>Frozen on</span><input name="d" type="date" value="${P.dayKey()}" max="${P.dayKey()}"></label></div><div class="dactions"><button class="btn go">Add it</button></div></form>`); },
    setting(d) { up(s => { s.settings[d.key] = Math.max(0, s.settings[d.key] + +d.by); }); }, theme(d) { up(s => { s.settings.theme = d.val; }); },
    backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Store.exportText()], { type: 'application/json' })); a.download = 'dinner-sorted-' + P.dayKey() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Backup saved to your downloads'); },
    dorestore() { close(); if (onSave) onSave(); },
    formtag(d, el) { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); },
    delown(d) { sheet('Delete this recipe?', `<p>${esc(R(d.id).name)} will be gone from your meals.</p><div class="dactions">${act('close', 'Keep it', '')}${act('delnow', 'Delete', 'danger', { id: d.id })}</div>`); },
    delnow(d) { close(); up_quiet(s => { s.own = s.own.filter(f => f.id !== d.id); }); D.load(S().own); location.hash = '#/meals'; toast('Deleted'); },
    dropphoto() { setOwnPic(''); },
    async savephotos() {
      if (navigator.onLine === false) return toast('You’re offline. Try again when you’re connected.');
      const say = t => { saving = t; const b = $('#phsave'); if (b) { b.disabled = !!t; if (t) b.textContent = t; } };
      say('Saving photos'); Store.persist();
      const r = await Photos.save(Photos.all(), (n, all) => say(`Saved ${n} of ${all}`)); say('');
      toast(!r.failed ? 'All photos are saved' : r.stop === 'full' ? 'This phone ran out of space. The rest will show when you’re online.' : `${many(r.failed, 'photo')} didn’t save. Try again later.`);
      if (/^#\/more$/.test(shownHash)) render();
    },
    // sync
    syncnow() { Sync.now(); },
    async synccopy() { try { await navigator.clipboard.writeText(Sync.link()); toast('Link copied. Only give it to people you share with.'); } catch (e) { sheet('Sync link', `<label class="f"><span>Only give it to people you share with</span><textarea readonly style="min-height:110px">${esc(Sync.link())}</textarea></label>`); } },
    syncoff() { sheet('Unlink this phone?', `<p>Everything stays on this phone, but changes won’t be shared any more. Other phones stay linked.</p><div class="dactions">${act('close', 'Cancel', '')}${act('syncoffnow', 'Unlink', 'go')}</div>`); },
    syncoffnow() { close(); Sync.unlink(); render(); toast('Unlinked'); },
    syncback() { sheet('Go back to before linking?', `<p>This phone ${Sync.linked() ? 'is unlinked and ' : ''}goes back to how it was before you linked it ${P.ago(P.dayKey(Sync.copyAt()))}. Anything done since is lost from this phone. The shared file isn’t touched.</p><div class="dactions">${act('close', 'Cancel', '')}${act('syncbacknow', 'Go back', 'go')}</div>`); },
    syncbacknow() { close(); if (Sync.goBack()) { D.load(S().own); render(); toast('Back to how it was'); } },
    synccombine() { linkUp('combine'); }, synctheirs() { linkUp('theirs'); },
    updatenow() { if (waiting) waiting.postMessage('update'); }
  };
  const FORMS = {
    manual(f) { const t = f.t.value.trim(); if (t) up(s => { s.manual.push({ id: Store.id(), text: t.slice(0, 120), done: false }); }); },
    staple(f) { const i = D.findIngredient(f.t.value); if (!i) return toast('We don’t know that one'); up(s => { s.settings.staples[i.id] = true; }); },
    async sync(f) {
      const url = f.t.value.trim(), b = f.querySelector('button'), say = t => { const e = $('#syncmsg'); if (e) e.textContent = t; };
      if (b.disabled) return;
      if (!Sync.goodLink(url)) { f.t.focus(); return say(url ? 'That’s not a sync link. It starts with https://script.google.com/macros/s/ and ends with /exec.' : 'Paste your sync link first.'); }
      f.t.blur(); b.disabled = true; say('Checking the link…');
      let got; try { got = await Sync.check(url); } catch (e) { b.disabled = false; return say(e.code ? e.message : Sync.SAY.drive); }
      if (!f.isConnected) return;                // they have gone to another screen
      if (!Sync.keepCopy()) DO.backup();         // no room to keep a copy on the phone, so save one as a file
      found = { url, got }; b.disabled = false; say('');
      if (got.empty) return linkUp('share');
      const s = Merge.toState(got.doc.cells, Store.fresh()), last = Merge.timeOf(Merge.latest(got.doc));
      sheet('There’s shared data already', `<p>${[s.plan && 'A plan for ' + many(s.plan.meals.length, 'meal'), s.history.length && many(s.history.length, 'cooked meal'), last && 'last changed ' + P.ago(P.dayKey(last))].filter(Boolean).join(', ')}. We’ve kept a copy of what’s on this phone in case you want to go back.</p><div class="opts gap-s">${opt('synccombine', 'Combine both', 'Keeps what’s on each. Where they clash, like the week’s plan or a rating, the shared one wins.', {}, ui('plus'))}${opt('synctheirs', 'Use the shared data instead', 'Replaces what’s on this phone', {}, ui('swap'))}${opt('close', 'Don’t link yet', '', {}, ui('x'))}</div>`);
    },
    coldname(f) { const t = f.t.value.trim(); if (!t) return f.t.focus(); const r = D.byId[D.slug(t)]; up(s => setIn(daysOf(s), f.dataset.uid, x => { x.stashId = null; x.rid = r ? r.id : null; x.name = r ? r.name : t; x.portions = eaters(); delete x.eaten; })); close(); },
    stash(f) { const t = f.t.value.trim(); if (!t) return f.t.focus(); const r = D.byId[D.slug(t)]; up(s => { s.stash.push({ id: Store.id(), rid: r ? r.id : null, name: r ? r.name : t, portions: Math.max(1, Math.round(+f.n.value) || 1), date: /^\d{4}-\d\d-\d\d$/.test(f.d.value) ? f.d.value : P.dayKey() }); }); close(); },
    own(f) {
      const o = {}; for (const k of ['name', 'from', 'kcal', 'desc', 'photo', 'main', 'fresh', 'steps', 'serves', 'mins', 'cuisine', 'type', 'protein', 'ahead', 'low', 'high', 'slowNote', 'freeze', 'source']) o[k] = f.elements[k].value;
      o.slowOnly = f.elements.slowOnly.checked; o.tags = [...f.querySelectorAll('[data-do=formtag][aria-pressed=true]')].map(b => b.dataset.val).join('');
      if (!o.name.trim()) { f.elements.name.focus(); return toast('Give it a name first'); }
      if (!o.main.trim() && !o.fresh.trim()) { f.elements.main.focus(); return toast('Add at least one ingredient'); }
      o.id = f.dataset.id || 'own-' + (D.slug(o.name) || 'recipe') + '-' + Store.id().slice(-4);
      const old = S().own.find(x => x.id === o.id), put = s => { s.own = s.own.filter(x => x.id !== o.id).concat(o); }; let said = 'Saved';
      quiet = true;
      if (o.photo && o.photo !== (old || {}).photo && !Store.tryUpdate(put)) { o.photo = (old || {}).photo || ''; said = 'Saved, but this phone has no room for the photo'; }
      up_quiet(put); D.load(S().own); delete viewing[o.id]; location.replace('#/recipe/' + o.id); if (!Store.failed) toast(said);
    }
  };

  document.addEventListener('click', e => { const el = e.target.closest('[data-do]'); if (el && !el.disabled) { e.preventDefault(); DO[el.dataset.do](el.dataset, el); } });
  document.addEventListener('submit', e => { const f = e.target; if (FORMS[f.dataset.form]) { e.preventDefault(); FORMS[f.dataset.form](f); } });
  let typing;
  document.addEventListener('input', e => {
    const t = e.target; keyed = Date.now();
    if (t.id === 'q' && ctx) { const f = getFind(ctx.key); f.q = t.value; f.limit = 40; $('#clearq').hidden = !t.value; clearTimeout(typing); typing = setTimeout(refresh, 90); }
    if (t.dataset.read) { clearTimeout(typing); typing = setTimeout(() => { const f = t.form; $('#read').innerHTML = readout(f.main.value, f.fresh.value); }, 250); }
    if (t.dataset.note) up_quiet(s => { (s.meta[t.dataset.note] || (s.meta[t.dataset.note] = {})).notes = t.value; });
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.set) { if (t.value) up(s => { s.settings[t.dataset.set] = t.dataset.set === 'dinner' ? t.value : +t.value; }); }
    if ('ownphoto' in t.dataset && t.files[0]) Photos.shrink(t.files[0]).then(setOwnPic, err => toast(err.message));
    if ('restore' in t.dataset && t.files[0]) t.files[0].text().then(text => {
      try { const doc = Store.readBackup(text); sheet('Restore this backup?', `<p>It has ${many(doc.history.length, 'cooked meal')} and was last changed ${doc.changed ? P.ago(P.dayKey(doc.changed)) : 'some time ago'}. It replaces everything on this phone${Sync.linked() ? ', and on every phone linked to the same shared file' : ''}.</p><div class="dactions">${act('close', 'Cancel', '')}${act('dorestore', 'Restore', 'go')}</div>`, () => {
        let said = 'Restored';
        if (doc.own.some(o => o.photo) && !Store.tryUpdate(cur => { for (const k in cur) delete cur[k]; Object.assign(cur, clone(doc)); })) { doc.own.forEach(o => { o.photo = ''; }); said = 'Restored, but this phone has no room for your own photos'; }
        Store.restore(doc); D.load(S().own); render(); if (!Store.failed) toast(said);
      }); }
      catch (err) { sheet('That didn’t work', `<p>${esc(err.message)} Nothing was changed.</p>`); }
      t.value = '';
    });
  });
  // load and error don't bubble, so listen on the way down
  document.addEventListener('load', e => { const i = e.target; if (i.className === 'snap') { const s = i.getAttribute('src'); if (!shown.has(s)) { shown.add(s); Photos.seen(s); } } }, true);
  document.addEventListener('error', e => { const i = e.target; if (i.className !== 'snap') return; const h = i.closest('.hero'); if (h) h.classList.remove('photo'); Draw.fail(i.getAttribute('src')); i.remove(); }, true);
  addEventListener('hashchange', () => { close(); render(); Sync.poke(); });
  addEventListener('pointerdown', () => { pressing = true; }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { pressing = false; Sync.poke(); }, 350), true);
  document.addEventListener('focusout', () => setTimeout(Sync.poke, 50)); dlg.addEventListener('close', () => { if (found && !dlg.open) { found = null; Sync.dropCopy(); } Sync.poke(); });
  addEventListener('popstate', () => { navBack = true; });
  let st; addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { if (shownHash === (location.hash || '#/')) scrolls[shownHash] = scrollY; }, 80); }, { passive: true });

  /* ---------- Start ---------- */
  let waiting = null;
  window.startApp = () => {
    Store.load(); D.load(S().own); Draw.load(window.RAW_DRAWINGS);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    theme = matchMedia('(prefers-color-scheme: dark)'); theme.addEventListener('change', applyTheme); applyTheme();
    Store.subscribe(() => { applyTheme(); if (!quiet) render(); if (Store.failed) toast('This phone is out of space, so changes aren’t being saved.'); });
    if (D.problems.length) console.warn('Skipped or odd recipes:', D.problems);
    if (Draw.problems.length) console.warn('Drawings:', Draw.problems);
    render();
    Photos.week(S()); Store.subscribe(Photos.week); addEventListener('online', () => Photos.week(S())); setTimeout(Photos.tidy, 4000);
    if (S().plan) Store.persist();
    Sync.start();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      let asked = false;
      const offer = w => { waiting = w; $('#update').className = 'on'; };
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (waiting && !asked) { asked = true; location.reload(); } });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
        reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
        document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { }); });
      }).catch(() => { });
    }
  };
})();
