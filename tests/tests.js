(function () {
  'use strict';
  const D = window.D, P = window.P, S = window.Store, M = window.Merge, out = document.getElementById('out');
  let pass = 0, fail = 0, group = '';
  const eq = (a, b, name) => { const A = JSON.stringify(a), B = JSON.stringify(b), ok = A === B; ok ? pass++ : fail++; const li = document.createElement('li'); li.textContent = (ok ? '' : 'FAIL ') + group + ': ' + name + (ok ? '' : ' — got ' + A + ', wanted ' + B); if (!ok) li.className = 'no'; out.append(li); };
  const ok = (v, name) => eq(!!v, true, name);
  const near = (a, b, name) => eq(Math.abs(a - b) < .01, true, name + ' (' + a + ')');
  const at = d => new Date(d + 'T12:00:00');
  const meal = (rid, portions, freeze) => ({ uid: 'u-' + rid, rid, portions: portions || 5, freeze: freeze || 0 });
  const plan = (meals, defrosts, created) => ({ id: 'p', created: created || '2026-12-01', nights: meals.length, out: 0, meals, defrosts: defrosts || [], days: null, shop: S.emptyShop() });
  const start = () => { S.receive(S.fresh()); return S.state; };
  D.load([]); start();
  const ing = id => D.ingredients[id];

  group = 'Parsing';
  eq(D.byId['bolognese'].main.length, 6, 'main items'); eq(D.byId['bolognese'].fresh.map(x => x.id), ['spaghetti'], 'fresh items after >>');
  ok(!D.byId['broken-entry'], 'bad entry is skipped'); ok(D.problems.some(p => /Broken/.test(p)), 'and noted');
  ok(D.byId['mystery-dish'], 'unknown ingredient, cuisine and type do not break a recipe'); eq(D.ingredient('dragonfruit-powder').name, 'Dragonfruit powder', 'unknown ingredient reads normally');
  eq(D.byId['coconut-chicken-curry'].ahead, { mins: 480, text: 'Marinate overnight' }, 'start-ahead line'); eq(D.aheadText(D.byId['coconut-chicken-curry']), 'Start the night before', 'start-ahead words'); eq(D.aheadText(D.byId['prawn-noodles']), 'Start 1 hour ahead', 'short wait words');
  eq(D.byId['beef-stew'].slow, { low: 8, high: 4, text: 'Skip the browning. Halve the stock.' }, 'slow cooker line');
  ok(!D.has(D.byId['prawn-noodles'], 'q'), 'a start-ahead wait is never Simple'); ok(D.has(D.byId['pork-basil-stir-fry'], 'q'), 'Simple label');
  { const r = D.parseRecipe('# A | cn | steam | 20 | w | fish\n% low 6 | high - | Easy.\n1 onion\n- a'); eq([r.type, r.slow.low, r.slow.high], ['steam', 6, 0], 'steam type, dash for no high setting'); }
  { const r = D.parseRecipe('# B | cn | steam | 20 | w | fish\n1 onion\n- a'); ok(!D.has(r, 'w'), 'Slow cooker label needs its line'); }
  eq(D.parseRecipe('# Bánh Mì Đặc | vn | burger | 20 || pork\n1 onion\n- a').id, 'banh-mi-dac', 'accents in names');

  group = 'Units';
  near(D.toBase(3, 'tbsp', ing('soy')), 60, 'tablespoon is 20 ml'); near(D.toBase(1, 'tsp', ing('soy')), 5, 'teaspoon is 5 ml'); near(D.toBase(1, 'cup', ing('soy')), 250, 'cup is 250 ml');
  near(D.toBase(2, 'cup', ing('rice')), 400, 'cups of rice to grams'); near(D.toBase(3, 'tbsp', ing('tomato-paste')), 62.4, 'spoons of paste to grams');
  eq(D.toBase(1, 'cup', ing('beef-mince')), null, 'no cups of mince'); eq(D.toBase(100, 'g', ing('soy')), null, 'no grams of a liquid');

  group = 'Amounts';
  const b = D.byId['bolognese'], amt = (r, id, k) => D.amountText(r.main.concat(r.fresh).find(x => x.id === id), k);
  eq(amt(b, 'beef-mince', 1), '800 g', 'as written'); eq(amt(b, 'beef-mince', 2), '1.6 kg', 'doubled into kilos'); eq(amt(b, 'canned-tomato', .5), '1 tin', 'halved tins'); eq(amt(b, 'tomato-paste', 1.2), '3½ tbsp', 'nice fractions'); eq(amt(b, 'garlic', 1), '4 cloves', 'counted with a label');
  eq(amt(D.byId['pork-larb'], 'coriander', 1), '½ bunch', 'half a bunch'); eq(amt(D.byId['coconut-chicken-curry'], 'cumin', 2), '1 tbsp', '4 tsp is 1 tbsp here');
  eq(D.toBuy(4, ing('garlic')).text, '1 bulb', 'cloves to bulbs'); eq(D.toBuy(1.5, ing('coriander')).text, '2 bunches', 'whole bunches'); eq(D.toBuy(400, ing('rice')).text, '1 bag (2 kg)', 'bags'); eq(D.toBuy(3, ing('canned-tomato')).text, '3 × 400 g tins', 'tins'); eq(D.toBuy(1.05, ing('coriander')).qty, 1, 'a whisker over one bunch is one bunch'); eq(D.toBuy(1610, ing('beef-mince')).text, '1.65 kg', 'loose meat rounds up'); eq(D.toBuy(900, ing('soy')).text, '2 bottles (500 ml each)', 'two bottles');

  group = 'Fresh sides (>>)';
  let n = P.needs(plan([meal('bolognese', 5, 5)]));
  near(n['beef-mince'].qty, 1600, 'frozen extras double the sauce'); near(n['spaghetti'].qty, 500, 'but not the pasta');
  n = P.needs(plan([], [{ uid: 'd', rid: 'bolognese', name: 'Bolognese', portions: 5 }])); eq(Object.keys(n), ['spaghetti'], 'a defrost night buys only the fresh side');
  n = P.needs(plan([], [{ uid: 'd', rid: 'bolognese', name: 'Bolognese', portions: 3 }])); near(n['spaghetti'].qty, 300, 'scaled to the portions defrosted');
  n = P.needs(plan([meal('gone-recipe')], [{ uid: 'd', rid: null, name: 'Soup', portions: 3 }])); eq(n, {}, 'missing recipes and typed-in freezer meals need nothing');

  group = 'Goes well with those';
  let s = start();
  let r = P.rank([meal('pork-larb')], s, { now: at('2026-12-01') }), pos = id => r.findIndex(x => x.r.id === id);
  const pb = r.find(x => x.r.id === 'pork-basil-stir-fry'); { const c = P.rank([meal('coconut-chicken-curry')], s, { now: at('2026-12-01') }).map(x => x.r.id); ok(c.indexOf('chilli-beef') < c.indexOf('beef-stew') && c.indexOf('chilli-beef') < c.indexOf('bolognese'), 'coriander, cumin, onion and rice in common beats just an onion'); }; ok(pb.shared.includes('pork-mince'), 'knows what is shared');
  ok(!r.some(x => x.r.id === 'pork-larb'), 'never suggests what is picked'); ok(/^Shares pork mince/.test(P.why(pb)), 'says why: ' + P.why(pb));
  eq(pb.extra, 3, 'counts what is extra to buy'); ok(!/soy-|-/.test(P.why(pb)), 'no ids shown');
  const pr = r.find(x => x.r.id === 'prawn-noodles'); ok(pr.finishes.includes('coriander'), 'half a bunch left over gets used up'); ok(/uses up the coriander|Uses up the coriander/.test(P.why(pr)), P.why(pr));
  r = P.rank([meal('bolognese')], s, { now: at('2026-12-01') }); ok(pos('chilli-beef') < pos('second-spaghetti-bolognese'), 'crossover beats near-repeat');
  s.history.push({ id: 'h', rid: 'pork-basil-stir-fry', name: '', date: '2026-11-25', portions: 5 });
  r = P.rank([meal('pork-larb')], s, { now: at('2026-12-01') }); ok(pos('pork-basil-stir-fry') === r.length - 1 && r[r.length - 1].held, 'cooked 6 days ago is held back');
  r = P.rank([meal('pork-larb')], s, { now: at('2026-12-20') }); ok(!r.some(x => x.held), 'and back after two weeks');
  s.meta['pork-basil-stir-fry'] = { rating: 1 }; const low = P.rank([meal('pork-larb')], s, { now: at('2026-12-20') }).find(x => x.r.id === 'pork-basil-stir-fry').score; s.meta['pork-basil-stir-fry'] = { rating: 5, love: true }; const high = P.rank([meal('pork-larb')], s, { now: at('2026-12-20') }).find(x => x.r.id === 'pork-basil-stir-fry').score; ok(high > low + 4, 'ratings count');

  group = 'Shopping and leftovers';
  s = start(); s.plan = plan([meal('pork-larb'), meal('coconut-chicken-curry')]);
  let l = P.shopping(s, at('2026-12-01')); const line = id => l.buy.find(x => x.id === id), check = id => l.check.find(x => x.id === id);
  near(line('rice').need, 800, 'combined across meals'); eq(line('coriander').text, '1 bunch', 'two halves make one bunch'); eq(line('rice').uses.length, 2, 'shows which meals use it');
  s.plan = plan([meal('bolognese')]); l = P.shopping(s, at('2026-12-01')); ok(l.staples.some(x => x.id === 'olive-oil') && !line('olive-oil'), 'staples sit apart'); s.settings.staples['garlic'] = true; l = P.shopping(s, at('2026-12-01')); ok(!line('garlic'), 'own staples'); s.settings.staples = {};
  s.plan = plan([meal('pork-larb')]); P.finishShop(s, true, at('2026-12-01')); l = P.shopping(s, at('2026-12-01')); eq(l.buy.length + l.check.length + l.staples.length, 0, 'a finished shop is empty');
  let left = P.settle(s); near(left['rice'].left, 1600, 'bought minus used'); eq(left['rice'].date, '2026-12-01', 'dated by the shop'); ok(!left['coriander'] && !left['pork-mince'], 'fresh things are not carried over');
  s.draft = { nights: 1, out: 0, meals: [meal('pork-basil-stir-fry')], defrosts: [], days: null }; P.commit(s, at('2026-12-08'));
  l = P.shopping(s, at('2026-12-08')); ok(check('rice') && check('rice').enough && !line('rice'), 'next week it goes to Check'); eq(check('rice').note, 'About 1.6 kg left from the shop on 1 Dec.', 'with the reason');
  s.plan.shop.out['rice'] = true; l = P.shopping(s, at('2026-12-08')); ok(line('rice') && !check('rice'), '"we\'re out" moves it to Buy'); delete s.plan.shop.out['rice'];
  l = P.shopping(s, at('2026-12-22')); ok(check('rice'), 'still remembered at 21 days'); l = P.shopping(s, at('2026-12-23')); ok(line('rice'), 'forgotten at 22'); s.settings.leftoverDays = 60; l = P.shopping(s, at('2027-01-01')); ok(check('rice'), 'longer window'); l = P.shopping(s, at('2027-01-02')); ok(line('rice'), 'never past a month'); s.settings.leftoverDays = 21;
  s.pantry['rice'] = { left: 150, date: '2026-12-01' }; l = P.shopping(s, at('2026-12-08')); ok(check('rice') && !check('rice').enough, 'short leftovers say so'); ok(/You need 400 g/.test(check('rice').note), check('rice').note); near(line('rice').short, 250, 'and the shortfall is on the list');
  P.finishShop(s, true, at('2026-12-08')); near(P.settle(s)['rice'].left, 1750, 'leftover plus bag minus used');
  s.plan.meals.push(meal('bolognese')); l = P.shopping(s, at('2026-12-09')); ok(line('beef-mince') && !line('rice'), 'a swap after the shop lists only what is new');
  s = start(); s.plan = plan([meal('pork-larb')]); s.plan.shop.ticks = { 'rice': true }; P.finishShop(s, false, at('2026-12-01')); l = P.shopping(s, at('2026-12-01')); ok(!line('rice') && line('pork-mince'), 'counting only ticked things keeps the rest on the list');
  s.plan.shop.have['lime'] = true; l = P.shopping(s, at('2026-12-01')); ok(check('lime') && !line('lime'), '"already have it" moves to Check');

  group = 'Slow cooker';
  eq(D.putOnBy('18:00', 8), '10 am', '8 hours before a 6 pm dinner'); eq(D.putOnBy('18:30', 5), '1.30 pm', 'half past'); eq(D.putOnBy('18:00', 6), '12 noon', 'noon'); eq(D.putOnBy('06:00', 8), '10 pm', 'wraps past midnight');
  eq(D.slowText(D.byId['beef-stew'], '18:00'), 'Put it on by 10 am on low, or 2 pm on high', 'both settings');
  eq(D.recipes.filter(x => D.has(x, 'w')).map(x => x.id), ['beef-stew'], 'filter finds slow cooker meals'); eq(D.recipes.filter(x => D.has(x, 'q')).map(x => x.id), ['pork-basil-stir-fry'], 'filter finds simple meals');

  group = 'Days';
  { const p = { out: 1, meals: [meal('beef-stew'), meal('prawn-noodles'), meal('pork-larb')], defrosts: [{ uid: 'd1', name: 'Soup', portions: 3 }] }, d = P.arrange(p, 1); eq(d[0], 'u-prawn-noodles', 'seafood first'); eq(d[5], 'out1', 'night out on Saturday'); eq(d.filter(Boolean).length, 5, 'everything placed once'); ok(d.indexOf('u-beef-stew') > d.indexOf('u-pork-larb'), 'sturdier meals later'); }

  group = 'Freezer and history';
  s = start(); const h = P.logCooked(s, { rid: 'bolognese', portions: 5, frozen: 5, rating: 4, date: '2026-12-01' });
  eq([s.stash.length, s.stash[0].portions, s.meta['bolognese'].rating], [1, 5, 4], 'cooking stocks the freezer and keeps the rating');
  P.takeFromStash(s, s.stash[0].id, 3); eq(s.stash[0].portions, 2, 'eating takes portions out'); P.takeFromStash(s, s.stash[0].id, 2); eq(s.stash.length, 0, 'and clears an empty one');
  const h2 = P.logCooked(s, { rid: 'bolognese', portions: 5, frozen: 2 }); P.undoCooked(s, h2.id); eq([s.history.length, s.stash.length], [1, 0], 'undo removes both');
  eq([P.stashAge({ date: '2026-12-01' }, at('2026-12-20')), P.stashAge({ date: '2026-12-01' }, at('2027-02-20')), P.stashAge({ date: '2026-12-01' }, at('2027-03-10'))], ['ok', 'soon', 'over'], 'use-by nudge near 3 months');
  { const f = P.forYou(s, at('2027-01-10')); eq(f.often.map(x => x.id), ['bolognese'], 'what you often enjoy'); ok(f.alike.length && !f.alike.some(x => x.id === 'bolognese'), 'new ones like it'); ok(!f.different.some(x => f.alike.includes(x)), 'different ones are different'); }

  group = 'Typed ingredients';
  const rd = t => { const x = D.readLine(t); return [x.id, x.amount, x.unit]; };
  eq(rd('500g chicken thigh'), ['chicken-thigh', 500, 'g'], 'plain'); eq(rd('1 kg beef mince'), ['beef-mince', 1000, 'g'], 'kilos'); eq(rd('1/2 bunch coriander, chopped'), ['coriander', .5, ''], 'half a bunch'); eq(rd('2 x 400g tins crushed tomatoes'), ['canned-tomato', 2, ''], 'tins'); eq(rd('1½ tbsp soy sauce'), ['soy', 1.5, 'tbsp'], 'fractions'); eq(rd('3 cloves garlic'), ['garlic', 3, ''], 'cloves'); eq(rd('- 2 onions'), ['onion', 2, ''], 'dot points and plurals'); eq(rd('1 lb pork mince')[1].toFixed(0), '454', 'pounds become grams'); eq(rd('300g onion'), ['onion', 2, ''], 'weight of a counted thing');
  eq(D.readLine('2 cups purple yam').known, false, 'unknown things are kept as written');
  { const f = { id: 'own-1', name: 'Our pie', cuisine: 'au', type: 'bake', protein: 'beef', mins: 50, tags: 'q', serves: 4, main: '800g beef mince\n2 cups purple yam', fresh: '', steps: '1. Mix\n2. Bake', low: 6, high: '', slowNote: 'Easy', ahead: 0 }; D.load([f, null, {}]); const o = D.byId['own-1']; ok(o && o.own, 'own recipe loads beside broken ones'); eq(o.steps, ['Mix', 'Bake'], 'step numbers stripped'); eq(o.slow.low, 6, 'own slow cooker times'); near(P.needs(plan([meal('own-1', 8)]))['beef-mince'].qty, 1600, 'scales from its own serves'); s = start(); s.plan = plan([meal('own-1', 4)]); eq(P.shopping(s).buy.find(x => !D.ingredients[x.id] || x.ing.loose).text, '2 cups', 'unknown thing shops as written'); D.load([]); }

  group = 'Descriptions and photos';
  { const r = D.parseRecipe('# Stew A | au | stew | 20 || beef\n= Slow, dark and sticky, with café flavours.\n@ https://e.com/a\n1 onion\n- a'); eq(r.desc, 'Slow, dark and sticky, with café flavours.', 'description line'); eq(r.descKey.includes('cafe flavours'), true, 'searchable without accents'); eq([r.main.length, r.steps.length, r.source], [1, 1, 'https://e.com/a'], 'the rest of the recipe is unchanged'); }
  window.RAW_PHOTOS = ['\nBolognese | bolognese.jpg | Ann Lee | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:A.jpg\nNot A Recipe | not-a-recipe.jpg | Bo | CC0 | https://e.com/x\nBeef Stew | ../evil.jpg | Bo | CC0 | https://e.com/x\nPork Larb | pork-larb.jpg | Bo | CC0 | javascript:alert(1)\nhalf a line | x\n'];
  window.PHOTO_META = { 'bolognese.jpg': 'abc123:38000' }; D.load([]);
  eq(D.byId['bolognese'].photo, { src: 'images/bolognese.jpg?v=abc123', bytes: 38000, who: 'Ann Lee', licence: 'CC BY-SA 4.0', link: 'https://commons.wikimedia.org/wiki/File:A.jpg' }, 'photo joins its recipe by name');
  ok(!D.byId['beef-stew'].photo && !D.byId['pork-larb'].photo, 'odd file names and links are refused'); ok(D.byId['prawn-noodles'].photo == null, 'no photo is fine');
  eq([D.licenceLink('CC BY-SA 4.0'), D.licenceLink('CC BY 3.0'), D.licenceLink('CC0'), D.licenceLink('CC BY-SA 2.0 DE'), D.licenceLink('Public domain')], ['https://creativecommons.org/licenses/by-sa/4.0/', 'https://creativecommons.org/licenses/by/3.0/', 'https://creativecommons.org/publicdomain/zero/1.0/', 'https://creativecommons.org/licenses/by-sa/2.0/de/', ''], 'licence links');
  { const mk = photo => ({ id: 'own-p', name: 'Pic', main: '1 onion', steps: 'x', desc: 'Ours', photo }), pic = 'data:image/jpeg;base64,/9j/4AAQ';
    D.load([mk(pic)]); eq([D.byId['own-p'].photo, D.byId['own-p'].desc], [{ src: pic }, 'Ours'], 'own photo and sentence'); D.load([mk('https://e.com/track.jpg')]); eq(D.byId['own-p'].photo, null, 'an own photo is only ever a picture kept on the phone');
    s = start(); S.update(x => { x.own = [mk(pic)]; }); eq(S.readBackup(S.exportText()).own[0].photo, pic, 'own photos are in the backup');
    const kept = localStorage.getItem(S.KEY), set = localStorage.setItem; localStorage.setItem = (k, v) => { if (v.length > 400000) throw new DOMException('full', 'QuotaExceededError'); set(k, v); };
    eq([S.tryUpdate(x => { x.own[0].photo = 'y'.repeat(200000); }), localStorage.getItem(S.KEY) === kept, S.state.own[0].photo, S.failed], [false, true, pic, false], 'a photo that leaves no room for plans is refused and nothing changes');
    eq([S.tryUpdate(x => { x.own[0].name = 'Pic 2'; }), JSON.parse(localStorage.getItem(S.KEY)).own[0].name], [true, 'Pic 2'], 'one that fits is saved'); localStorage.setItem = set; }
  window.RAW_PHOTOS = []; D.load([]);

  group = 'Drawings';
  { const err = t => { try { Draw.svg(t, 'au'); return ''; } catch (e) { return e.message; } };
    for (const [set, kind] of [[Draw.VESSELS, 'vessel'], [Draw.PARTS, 'part']]) { const bad = Object.keys(set).filter(k => { const x = err('plate\n' + k + (['fill', 'rim', 'lid'].includes(k) ? '' : ' : 300 200')); if (k === 'rim') return !!err('bowl\nrim'); const d = !x && new DOMParser().parseFromString(Draw.svg('plate\n' + k + (['fill', 'lid'].includes(k) ? '' : ' : 300 200'), 'th'), 'image/svg+xml'); return x || d.querySelector('parsererror') || [...d.querySelectorAll('use')].some(u => !d.getElementById(u.getAttribute('href').slice(1))) || /NaN|undefined/.test(new XMLSerializer().serializeToString(d)); }); eq(bad, [], 'every ' + kind + ' draws'); }
    eq(Object.keys(Draw.CLOTH).filter(p => err('bg p=' + p + '\nplate')), [], 'every background draws');
    ok(Draw.svg('bowl\nfill c=gravy\npea n=5', 'in') === Draw.svg('bowl\nfill c=gravy\npea n=5', 'in'), 'the same layout always draws the same');
    eq(Draw.svg('def okra\npath c=green d="M0,0L9,9Z"\nend\nokra : 300 200', 'au').includes('M0,0L9,9Z'), true, 'a custom shape');
    ok(['glorp : 1 2', 'rice : 1', 'rice', 'plate c=nocolour', 'fill c=red', 'plate\npea n=900', 'plate\npea zz=4 : 1 2', 'def a\nplate', '', 'constructor : 1 2', 'rice w=1e9 : 1 2', 'path c=red d="M0,0<script>" : 1 1', 'plate c="red\'><script>"', 'x'.repeat(5000)].every(t => err(t)), 'bad layouts are refused with a reason');
    Draw.load(['\n# Bolognese\nplate\nmince : 300 220\n\n# Pork Larb\nglorp\n# Bolognese\nbowl\n', null, 'junk']); const b = D.byId['bolognese'], l = D.byId['pork-larb'];
    eq([Draw.has(b), Draw.ready(b), Draw.url(b).slice(0, 5), Draw.url(b) === Draw.url(b), Draw.ready(b) === Draw.url(b)], [true, '', 'blob:', true, true], 'made on first use, then reused');
    eq([Draw.has({ ...b, own: true }), Draw.has({ ...b, photo: {} }), Draw.has(D.byId['beef-stew'])], [false, false, false], 'own recipes, dishes with a photo and dishes without a layout are left alone');
    const w = console.warn; console.warn = () => { }; eq([Draw.has(l), Draw.url(l), Draw.has(l), Draw.problems.length], [true, '', false, 2], 'a broken or doubled layout is noted and falls back to the icon'); console.warn = w;
    const u = Draw.url(b); Draw.fail(u); eq(Draw.has(b), false, 'a picture the phone cannot show falls back too'); Draw.load([]); }


  group = 'Calories';
  { // 1 g-item, 1 counted, 1 ml-item in spoons, 1 g-item in cups, and rice after >>
    window.RAW_NUTRITION = '\nbeef-mince | 200\nonion | 40\nolive-oil | 800\nrice | 350\nspaghetti | 360\nwater | 0\nbad line\ncoriander | lots\n';
    window.RAW_RECIPES.push('# Cal Test | it | rice | 20 || beef\n500g beef-mince, 2 onion, 2tbsp olive-oil >> 1cup rice\n- a\n# Cal Fried | it | fry | 20 || beef\n500g beef-mince, 1000ml olive-oil\n- a\n# Cal Gap | it | fry | 20 || beef\n500g beef-mince, 1 lime\n- a');
    window.RAW_NUTRITION_EATEN = 'Cal Fried | olive-oil | 0.05\nCal Test | olive-oil | 7'; const form = (main, more) => Object.assign({ id: 'own-c', name: 'C', main, steps: 'x', serves: 4 }, more), own = f => { D.load([f]); return D.byId['own-c'].kcal; };
    D.load([]); const i = D.ingredients, has = i['olive-oil'] && i.rice.perCup === 200;
    ok(has, 'fixture has oil and rice'); eq(D.byId['cal-test'].kcal, 420, 'grams, each, spoons, cups and the served-with rice: (1000 + 80 + 320 + 700) / 5'); eq(D.byId['cal-fried'].kcal, 280, 'only the oil that is eaten'); eq(D.byId['cal-gap'].kcal, null, 'one missing value means no figure');
    eq(own(form('400g beef mince\n1 onion')), 210, 'own recipe, by its own portions'); eq(own(form('400g beef mince\n2 cups purple yam')), null, 'unknown ingredient means no figure'); eq(own(form('400g beef mince', { serves: '' })), null, 'no portions, no figure'); eq(own(form('400g beef mince\nrice')), null, 'an amount we had to guess, no figure'); eq(own(form('400g beef mince\n1 litre olive oil')), null, 'frying oil, no figure'); eq(own(form('500g beef mince\n1 litre olive oil', { from: 'cal-fried', serves: 5 })), 280, 'our version of a fried dish keeps its share eaten'); eq(own(form('2 cups purple yam', { kcal: '612' })), 610, 'typed in');
    { D.load([]); const a = JSON.stringify(D.recipes.map(r => r.kcal)); window.RAW_NUTRITION = undefined; window.RAW_NUTRITION_EATEN = undefined; D.load([]); ok(a !== JSON.stringify(D.recipes.map(r => r.kcal)) && D.recipes.every(r => r.kcal === null), 'no calorie file, no figures'); }
    window.RAW_RECIPES.pop(); D.load([]); }

  group = 'Backup';
  s = start(); S.update(x => { x.meta['bolognese'] = { love: true, notes: 'Extra garlic "yum"' }; x.plan = plan([meal('bolognese')]); P.logCooked(x, { rid: 'bolognese', portions: 5, frozen: 2 }); });
  const text = S.exportText(), before = JSON.parse(text); ok(before.version === 1 && before.changed, 'one versioned document with a changed time'); eq(JSON.parse(localStorage.getItem(S.KEY)), before, 'same document as the saved one');
  S.update(x => { x.meta = {}; x.plan = null; x.history = []; x.stash = []; }); S.restore(S.readBackup(text)); const after = JSON.parse(S.exportText()); delete before.changed; delete after.changed; eq(after, before, 'round trip');
  for (const bad of ['nope', '[]', '{"app":"other"}', '{"app":"dinner-sorted","version":99,"settings":{}}']) { let msg = ''; try { S.readBackup(bad); } catch (e) { msg = e.message; } ok(/backup/.test(msg), 'refuses ' + bad.slice(0, 24)); }
  localStorage.setItem(S.KEY, '{broken'); S.load(); eq(S.state.history, [], 'unreadable storage starts clean'); eq(localStorage.getItem(S.KEY + '.unreadable'), '{broken', 'and keeps the old text');

  group = 'Joining two phones';
  { const V = S.VERSION, T0 = +at('2026-12-01'), copy = x => JSON.parse(JSON.stringify(x)), same = (a, b, name) => eq(M.canon(a), M.canon(b), name);
    // A pretend phone: state plus cells, the way js/sync.js keeps them
    const phone = (dev, state) => { const p = { dev, off: 0, state: state || S.fresh(), doc: Object.assign(M.empty(), { seen: '' }), sent: '' }; return p; };
    let now = T0; const act = (p, fn, ms) => { fn(p.state); M.note(p.doc, p.state, (ms || (now += 1000)) + p.off, p.dev); };
    const file = { raw: JSON.stringify(M.write(M.empty(), V)) };
    const sync = p => { const theirs = M.read(JSON.parse(file.raw), V); M.note(p.doc, p.state, now + p.off, p.dev); M.keepUnsent(p.doc, theirs, p.sent, now + p.off, p.dev); const j = M.merge(p.doc, theirs); p.state = M.toState(j.cells, p.state); p.doc = Object.assign(j, { seen: M.latest(j) }); p.sent = p.doc.seen; file.raw = JSON.stringify(M.write(j, V)); };
    const pub = p => { const s = copy(p.state); delete s.draft; delete s.changed; delete s.settings.theme; return s; };
    const pair = () => { file.raw = JSON.stringify(M.write(M.empty(), V)); const a = phone('aaaaaa'), b = phone('bbbbbb'); return [a, b]; };
    const all = (...l) => { l.forEach(sync); l.forEach(sync); };
    const item = (s, id, t) => s.manual.push({ id, text: t, done: false });

    let [a, b] = pair();
    act(a, s => { item(s, 'm1', 'Milk'); item(s, 'm2', 'Bread'); s.meta['bolognese'] = { love: true }; s.plan = plan([meal('bolognese'), meal('pork-larb')]); s.plan.days = ['u-bolognese', null, 'u-pork-larb', null, null, null, null]; s.stash.push({ id: 'f1', rid: 'bolognese', name: 'Bolognese', portions: 4, date: '2026-11-20' }); s.own.push({ id: 'own-pie', name: 'Our pie', main: '800g beef mince' }); });
    all(a, b); same(pub(a), pub(b), 'everything arrives on the other phone'); eq([b.state.plan.meals.length, b.state.plan.days[2], b.state.stash[0].portions, b.state.own[0].name], [2, 'u-pork-larb', 4, 'Our pie'], 'with the plan, freezer and own recipes');
    eq(M.note(copy(a.doc), a.state, now + 9e6, 'aaaaaa'), false, 'and nothing looks changed straight after');
    act(a, s => { s.meta['bolognese'].rating = 5; s.plan.shop.ticks['rice'] = true; s.plan.meals[0].portions = 7; }); act(b, s => { s.meta['bolognese'].notes = 'More garlic'; s.plan.shop.ticks['lime'] = true; item(s, 'm3', 'Eggs'); }); all(a, b);
    same(pub(a), pub(b), 'changes to different things meet'); eq([b.state.meta['bolognese'], Object.keys(b.state.plan.shop.ticks).sort(), b.state.manual.length, b.state.plan.meals.find(m => m.rid === 'bolognese').portions], [{ love: true, notes: "More garlic", rating: 5 }, ['lime', 'rice'], 3, 7], 'and all of them are kept');
    act(a, s => { s.meta['bolognese'].rating = 2; }); act(b, s => { s.meta['bolognese'].rating = 4; }); all(a, b); eq([a.state.meta['bolognese'].rating, b.state.meta['bolognese'].rating], [4, 4], 'the same thing twice: the later one'); act(b, s => { s.meta['bolognese'].rating = 3; }); act(a, s => { s.meta['bolognese'].rating = 1; }); all(a, b); eq(b.state.meta['bolognese'].rating, 1, 'whichever phone it was on');
    act(a, s => { s.manual = s.manual.filter(m => m.id !== 'm1'); }); act(b, s => { s.manual.find(m => m.id === 'm1').done = true; }); all(a, b); all(b, a); eq([a, b].map(p => p.state.manual.some(m => m.id === 'm1')), [false, false], 'a deleted thing stays deleted, even if ticked later on the other phone');
    act(a, s => { s.own = []; }); all(a, b); act(b, s => { item(s, 'm9', 'x'); }); all(b, a); eq([a.state.own.length, b.state.own.length], [0, 0], 'a deleted recipe does not come back');
    act(a, s => { delete s.plan.shop.ticks['rice']; }); all(a, b); eq('rice' in b.state.plan.shop.ticks, false, 'unticking arrives too');

    // Freezer
    act(a, s => { s.stash[0].portions--; }); act(b, s => { s.stash[0].portions--; }); all(a, b); eq([a, b].map(p => p.state.stash[0].portions), [2, 2], 'one portion eaten on each phone makes two gone');
    act(a, s => P.takeFromStash(s, 'f1', 2)); act(b, s => { s.stash[0].portions--; }); all(a, b); eq([a, b].map(p => p.state.stash.length), [0, 0], 'never less than none');
    act(a, s => { s.stash.push({ id: 'f1', rid: 'bolognese', name: 'Bolognese', portions: 2, date: '2026-11-20' }); }); all(a, b); eq([a, b].map(p => p.state.stash[0].portions), [2, 2], 'and undo puts back what it should');
    act(a, s => { s.plan.defrosts.push({ uid: 'd1', stashId: 'f1', rid: 'bolognese', name: 'Bolognese', portions: 1 }); }); all(a, b); const eat = s => { s.plan.defrosts[0].eaten = true; P.takeFromStash(s, 'f1', 1); }; act(a, eat); act(b, eat); all(a, b); eq([a, b].map(p => p.state.stash[0].portions), [1, 1], 'the same freezer night ticked on both is only taken once');
    const cook = s => { const m = s.plan.meals.find(x => x.rid === 'pork-larb'); m.cooked = P.logCooked(s, { uid: m.uid, rid: m.rid, portions: 5, frozen: 3 }).id; }; act(a, cook); act(b, cook); all(a, b); eq([a.state.history.length, a.state.stash.length, a.state.stash.reduce((n, x) => n + x.portions, 0), !!b.state.plan.meals.find(x => x.rid === 'pork-larb').cooked], [1, 2, 4, true], 'the same dinner ticked on both is one entry');
    act(a, s => { const m = s.plan.meals.find(x => x.rid === 'pork-larb'); P.undoCooked(s, m.cooked); m.cooked = null; }); all(a, b); eq([b.state.history.length, b.state.stash.length, !!b.state.plan.meals.find(x => x.rid === 'pork-larb').cooked], [0, 1, false], 'and not cooked after all works on both'); act(b, cook); all(b, a); eq([a.state.history.length, a.state.stash.reduce((n, x) => n + x.portions, 0)], [1, 4], 'then cooked again');

    // A new plan on one phone while the other works on the old one
    act(a, s => { s.draft = { nights: 1, out: 0, meals: [meal('chilli-beef')], defrosts: [], days: null }; P.commit(s, at('2026-12-08')); s.plan.id = 'p2'; }); act(b, s => { s.plan.shop.ticks['soy'] = true; s.meta['pork-larb'] = { rating: 5 }; s.plan.meals.push(meal('beef-stew')); }); all(b, a); same(pub(a), pub(b), 'a replaced plan settles the same on both'); eq([b.state.plan.id, b.state.plan.meals.map(m => m.rid), b.state.meta['pork-larb'].rating, b.state.past.length], ['p2', ['chilli-beef'], 5, 1], 'the new plan wins whole, ratings from meanwhile are kept');
    act(a, s => { P.finishShop(s, true, at('2026-12-08')); }); act(b, s => { s.plan.shop.ticks['rice'] = true; P.finishShop(s, true, at('2026-12-08')); }); all(a, b); eq([a.state.plan.shop.bought['rice'].qty, a.state.plan.shop.ticks], [2000, {}], 'the same shop finished on both is only bought once');
    act(a, s => { s.plan.days = ['u-chilli-beef', null, null, null, null, null, null]; }); all(a, b); act(b, s => { s.plan.days = [null, 'u-chilli-beef', null, null, null, null, null]; }); act(a, s => { s.plan.meals = []; s.plan.days = Array(7).fill(null); }, now - 5000); all(a, b); eq([a.state.plan.days, b.state.plan.days], [Array(7).fill(null), Array(7).fill(null)], 'no night points at a meal that is gone');
    act(a, s => { s.draft = { meals: [meal('bolognese')], defrosts: [] }; s.settings.theme = 'dark'; s.settings.kids = 3; }); all(a, b); eq([b.state.draft, b.state.settings.theme, b.state.settings.kids, a.state.draft.meals.length], [null, 'auto', 3, 1], 'a half-made plan and the look stay on their phone');

    // Wrong clocks
    [a, b] = pair(); a.off = 3 * 365 * 864e5; act(a, s => { s.meta['bolognese'] = { rating: 1 }; item(s, 'm1', 'Milk'); }); all(a, b); act(b, s => { s.meta['bolognese'].rating = 5; s.manual = []; }); all(b, a); eq([a.state.meta['bolognese'].rating, a.state.manual.length], [5, 0], 'a change made after seeing the other wins, even against a clock 3 years fast');
    [a, b] = pair(); b.off = -400 * 864e5; act(a, s => { item(s, 'm1', 'Milk'); s.settings.kids = 2; }); all(a, b); act(b, s => { s.settings.kids = 4; s.manual = []; }); all(b, a); eq([a.state.settings.kids, a.state.manual.length], [4, 0], 'and from a phone more than a year slow');

    // Deletions are cleared out in time, without bringing anything back
    [a, b] = pair(); act(a, s => { item(s, 'm1', 'Milk'); item(s, 'm2', 'Bread'); s.stash.push({ id: 'f1', rid: null, name: 'Soup', portions: 1, date: '2026-12-01' }); }); all(a, b); act(a, s => { s.manual = s.manual.slice(1); s.stash = []; }); sync(a); now += 5 * 864e5; act(b, s => item(s, 'm5', 'Written while away')); now += 200 * 864e5; act(a, s => { s.settings.kids = 5; }); sync(a); eq(Object.keys(JSON.parse(file.raw).cells).filter(p => /m1|f1/.test(p)), [], 'old deletions are cleared from the file'); all(b, a); eq([a, b].map(p => p.state.manual.map(m => m.id).join() + p.state.stash.length), ['m2,m50', 'm2,m50'], 'a phone back after months: the deleted stays gone, what it added is kept'); now = T0;

    // First link
    [a, b] = pair(); act(a, s => { item(s, 'm1', 'Milk'); s.settings.kids = 3; s.plan = plan([meal('bolognese')]); s.stash.push({ id: 'f1', rid: null, name: 'Soup', portions: 4, date: '2026-12-01' }); }); act(a, s => { item(s, 'gone', 'Old'); }); act(a, s => { s.manual.pop(); }); sync(a);
    const mine = S.fresh(); item(mine, 'm8', 'Tea'); item(mine, 'gone', 'Old'); mine.plan = Object.assign(plan([meal('pork-larb')]), { id: 'mine' }); mine.stash.push({ id: 'f1', rid: null, name: 'Soup', portions: 4, date: '2026-12-01' }); P.logCooked(mine, { rid: 'pork-larb', portions: 5, date: '2026-12-01' }); const doc = M.combine(M.read(JSON.parse(file.raw), V), mine, T0, 'cccccc'), c = M.toState(doc.cells, mine); eq([c.manual.map(m => m.id), c.settings.kids, c.plan.meals.map(m => m.rid), c.history.length, c.stash[0].portions], [['m1', 'm8'], 3, ['bolognese'], 1, 4], 'combining keeps both, the shared one where they clash, and counts a shared freezer meal once');
    { const e = M.empty(); const x = M.combine(e, mine, T0, 'cccccc'); eq(M.toState(x.cells, mine).plan.id, 'mine', 'an empty file takes this phone as it is'); }

    // Undo after the other phone's changes came in
    { const before = S.fresh(); item(before, 'm1', 'Milk'); before.stash.push({ id: 'f1', rid: null, name: 'Soup', portions: 4, date: '2026-12-01' }); const after = copy(before); after.manual = []; after.stash[0].portions = 2; const later = copy(after); item(later, 'm2', 'From the other phone'); later.stash[0].portions = 1; const u = M.undo(before, after, later); eq([u.manual.map(m => m.id), u.stash[0].portions], [['m1', 'm2'], 3], 'undo takes back only its own change'); }

    // Whatever comes in, only sound data gets through
    { const st = '00abc0000.000.aaaaaa', bad = { app: 'dinner-sorted', version: 1, sync: 1, mark: 'zzz', cells: { 'own/own-x': [st, { name: 'X', photo: 'https://e.com/track.jpg', main: 5, source: 'javascript:alert(1)', evil: 1 }], 'own/own-y': [st, 'text'], 'love/__proto__': [st, true], 'love/constructor': [st, true], '__proto__': [st, 1], 'item/a"><img src=x>': [st, 'x'], 'item/ok': [st, '<img src=x onerror=alert(1)>'], 'item/nostamp': ['soon', 'x'], 'item/list': 'x', 'item/num': [st, 7], 'set/adults': [st, 'lots'], 'set/kids': [st, 1e9], 'set/dinner': [st, '"><b>'], 'set/theme': [st, 'dark'], 'cooked/h1': [st, { rid: 'bolognese', date: 'yesterday' }], 'cooked/h2': [st, { rid: 'bolognese', date: '2026-12-01', portions: '<b>', name: 4 }], 'plan': [st, { id: 'p', created: '2026-12-01', nights: 'x', out: 99, pantry: { rice: { left: 'x', date: '2026-12-01' }, '__proto__': 1 } }], 'meal/p/u1': [st, { rid: 'bolognese', cooked: '<b>' }], 'portions/p/u1': [st, null], 'days/p': [st, [1, 2]], 'glorp/1': [st, 1], 'n/zz/a': [st, 5] } };
      const r = M.read(JSON.parse(JSON.stringify(bad).replace('"glorp', '"__proto__":["' + st + '",1],"glorp')), V), x = M.toState(r.cells, S.fresh());
      eq([x.own, x.meta, x.manual, x.settings.adults, x.settings.kids, x.settings.dinner, x.settings.theme], [[{ id: 'own-x', name: 'X', photo: '', main: 5, source: 'javascript:alert(1)' }], {}, [{ id: 'ok', text: '<img src=x onerror=alert(1)>', done: false }], 2, 10, '18:00', 'auto'], 'odd values are dropped or put right'); eq([x.history, x.plan.out, x.plan.nights, x.pantry, x.plan.meals, x.plan.days, r.mark !== "zzz", ({}).love], [[{ id: 'h2', rid: 'bolognese', name: '', date: '2026-12-01', portions: 1, frozen: 0 }], 7, 0, { rice: { left: 0, date: '2026-12-01' } }, [{ uid: 'u1', rid: 'bolognese', portions: 1, freeze: 0, slow: false }], null, true, undefined], 'in the plan and history too'); D.load(x.own); eq(D.byId['own-x'].source, '', 'and a link that is not a web page is never used'); D.load([]);
      const code = j => { try { M.read(j, V); return 'fine'; } catch (e) { return e.code; } }; eq([null, [], {}, { app: 'x' }, { app: 'dinner-sorted', version: 1, sync: 1, cells: [] }, { app: 'dinner-sorted', version: 2, sync: 1, cells: {} }, { app: 'dinner-sorted', version: 1, sync: 2, cells: {} }].map(code), ['damaged', 'damaged', 'damaged', 'damaged', 'damaged', 'newer', 'newer'], 'other files are refused, and so is a newer version'); }
    { let msg = ''; const w = JSON.parse(file.raw), d = S.readBackup(JSON.stringify({ rev: 'x', doc: w })); eq([d.plan.meals.length, d.manual.length, 'cells' in d], [1, 1, false], 'the file from Drive restores like a backup'); w.version = 9; try { S.readBackup(JSON.stringify(w)); } catch (e) { msg = e.message; } ok(/newer version/.test(msg), 'unless it is from a newer version'); }

    // Lots of random use on three phones
    { let seed = 7; const rnd = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; }, rids = ['bolognese', 'pork-larb', 'beef-stew', 'chilli-beef']; let bad = [];
      const moves = [s => item(s, 'i' + rnd(30), 'x' + rnd(9)), s => { s.manual.splice(rnd(4), 1); }, s => { const m = s.manual[rnd(5)]; if (m) m.done = !m.done; }, s => { (s.meta[rids[rnd(4)]] || (s.meta[rids[rnd(4)]] = {})).rating = rnd(6); }, s => { const m = s.plan && s.plan.meals[rnd(3)]; if (m && !m.cooked) m.cooked = P.logCooked(s, { uid: m.uid, rid: m.rid, portions: 4, frozen: rnd(4), date: '2026-12-0' + (1 + rnd(8)) }).id; }, s => { const m = s.plan && s.plan.meals.find(x => x.cooked); if (m) { P.undoCooked(s, m.cooked); m.cooked = null; } }, s => { const x = s.stash[rnd(3)]; if (x) { if (rnd(2)) x.portions++; else P.takeFromStash(s, x.id, 1); } },
        s => { s.draft = { nights: 2, out: 1, meals: [Object.assign(meal(rids[rnd(4)]), { uid: 'u' + rnd(1e6) }), Object.assign(meal(rids[rnd(4)]), { uid: 'u' + rnd(1e6) })], defrosts: s.stash[0] ? [{ uid: 'd' + rnd(1e6), stashId: s.stash[0].id, rid: s.stash[0].rid, name: 'F', portions: 1 }] : [], days: null }; s.draft.days = P.arrange(s.draft, 1); s.draft.useDays = true; if (rnd(3) === 0) P.commit(s, at('2026-12-0' + (1 + rnd(8)))); }, s => { if (s.plan) P.finishShop(s, !!rnd(2), at('2026-12-05')); }, s => { if (s.plan) s.plan.shop.ticks[['rice', 'lime', 'onion'][rnd(3)]] = true; }, s => { const x = s.plan && s.plan.defrosts[0]; if (x && !x.eaten) { x.eaten = true; P.takeFromStash(s, x.stashId, x.portions); } }, s => { if (s.plan) { const m = s.plan.meals.pop(); if (m && s.plan.days) s.plan.days = s.plan.days.map(u => u === m.uid ? null : u); } }, s => { s.settings.kids = rnd(5); }, s => { s.own = s.own.filter(o => o.id !== 'own-a').concat(rnd(3) ? [{ id: 'own-a', name: 'A' + rnd(9), main: '1 onion' }] : []); }];
      for (let round = 0; round < 150 && !bad.length; round++) {
        [a, b] = pair(); const d = phone('dddddd'); b.off = (rnd(5) - 2) * 864e5; const three = [a, b, d];
        for (let i = 0; i < 60; i++) { const p = three[rnd(3)]; act(p, moves[rnd(moves.length)]); if (rnd(4) === 0) sync(three[rnd(3)]); if (rnd(12) === 0) now += rnd(40) * 864e5; }
        const x = { cells: a.doc.cells, mark: a.doc.mark }, y = { cells: b.doc.cells, mark: b.doc.mark }, xy = M.merge(x, y), yx = M.merge(y, x); const chk = (v, w, t) => { if (M.canon(v) !== M.canon(w)) bad.push(round + " " + t + (v.cells ? " " + [...new Set([...Object.keys(v.cells), ...Object.keys(w.cells)])].filter(p => M.canon(v.cells[p]) !== M.canon(w.cells[p])).slice(0, 4).map(p => p + " " + M.canon(v.cells[p]) + " | " + M.canon(w.cells[p])).join("; ") + " marks " + v.mark + " " + w.mark : "")); };
        chk(xy, yx, 'order'); chk(M.merge(xy, y), xy, 'repeat'); chk(M.merge(xy, x), xy, 'repeat 2'); chk(M.merge(xy, xy), xy, 'itself'); chk(M.read(copy(M.write(xy, V)), V), xy, 'through the file'); all(...three); chk(pub(a), pub(b), 'a and b'); chk(pub(a), pub(d), 'a and d'); const f = file.raw; all(...three); if (f !== file.raw) chk(JSON.parse(f).cells, JSON.parse(file.raw).cells, 'settled');
        for (const p of three) if (M.note(p.doc, p.state, now + 5e9, p.dev)) bad.push(round + ' looks changed'); if (a.state.stash.some(z => !(z.portions > 0)) || a.state.plan && a.state.plan.meals.some(m => m.cooked && !a.state.history.some(h => h.id === m.cooked))) bad.push(round + ' unsound');
      }
      eq(bad, [], 'random use on three phones always ends the same, in any order, however often it is repeated'); }
    { const l = Array.from({ length: 50 }, () => S.id()); eq(l.slice().sort(), l, 'new ids sort in the order they were made'); }
    eq(['https://script.google.com/macros/s/AKfycbx0123456789abcdefghij_-/exec', 'http://localhost:8150/macros/s/test/exec', 'http://script.google.com/macros/s/AKfycbx0123456789abcdefghij/exec', 'https://script.google.com.evil.com/macros/s/AKfycbx0123456789abcdefghij/exec', 'https://script.google.com/macros/s/AKfycbx0123456789abcdefghij/dev', 'https://script.google.com/macros/s/AKfycbx0123456789abcdefghij/exec?x=1', 'https://u@script.google.com/macros/s/AKfycbx0123456789abcdefghij/exec', 'javascript:alert(1)', 'http://192.168.0.2:80/macros/s/test/exec'].map(Sync.goodLink), [true, true, false, false, false, false, false, false, false], 'only real script links are taken'); S.receive(S.fresh()); }

  group = 'The Google script';
  { // sync/Code.gs run against a pretend Google Drive
    const x = new XMLHttpRequest(); x.open('GET', '../sync/Code.gs', false); x.send();
    const drive = []; let clock = 1.8e12, uuid = 0, locked = false, free = true, down = false, calls = [];
    const reply = (code, text) => ({ getResponseCode: () => code, getContentText: () => text });
    const fetchApp = { fetch(url, o) {
      const u = new URL(url), id = u.pathname.split('/').pop(), f = drive.find(y => y.id === id), how = (o.method || 'get').toLowerCase(); calls.push(how + ' ' + u.pathname);
      if (down) return reply(503, 'no'); if (o.headers.Authorization !== 'Bearer tok') return reply(401, 'no');
      if (u.pathname === '/drive/v3/files' && how === 'get') { const m = /^name = '([^']+)' and trashed = false$/.exec(u.searchParams.get('q')); return reply(200, JSON.stringify({ files: drive.filter(y => y.name === m[1]).slice(0, 1).map(y => ({ id: y.id, modifiedTime: new Date(y.at).toISOString() })) })); }
      if (u.pathname === '/drive/v3/files' && how === 'post') { const n = { id: 'f' + drive.length, name: JSON.parse(o.payload).name, text: '', at: clock }; drive.push(n); return reply(200, JSON.stringify({ id: n.id })); }
      if (u.pathname.startsWith('/upload/') && how === 'patch') { if (!locked) return reply(500, 'saved without the lock'); f.text = o.payload; f.at = clock; return reply(200, '{}'); }
      return u.searchParams.get('alt') === 'media' && f ? reply(200, f.text) : reply(404, ''); } };
    const lock = { waitLock() { locked = true; }, tryLock: () => free && (locked = true), releaseLock() { locked = false; } }, PDate = class extends Date { constructor(...a) { super(...(a.length ? a : [clock])); } static now() { return clock; } };
    const g = new Function('UrlFetchApp', 'LockService', 'ScriptApp', 'Utilities', 'ContentService', 'Date', 'console', x.responseText + '\nreturn { setup, doGet, doPost };')(fetchApp, { getScriptLock: () => lock }, { getOAuthToken: () => 'tok' }, { getUuid: () => 'rev-' + ++uuid }, { MimeType: { JSON: 'j' }, createTextOutput: t => ({ setMimeType: () => t }) }, PDate, { log() { } });
    const read = rev => JSON.parse(g.doGet({ parameter: rev ? { rev } : {} })), send = b => JSON.parse(g.doPost({ postData: { contents: typeof b === 'string' ? b : JSON.stringify(b) } })), doc = (v, n) => ({ app: 'dinner-sorted', version: v || 1, sync: 1, cells: { 'item/a': ['s', n || 'x'] } }), pick = (o, ...k) => k.map(y => o[y]);
    eq(pick(read(), 'ok', 'rev', 'doc', 'now'), [true, '', null, clock], 'before setup it reads as empty'); g.setup(); g.setup(); eq([drive.length, drive[0].name, locked], [1, 'Dinner Sorted shared data.json', false], 'setup makes one file, once');
    let r1 = send({ baseRev: '', doc: doc(1, 'one') }); eq(pick(r1, 'ok', 'rev'), [true, 'rev-1'], 'saves'); eq([read().doc.cells['item/a'][1], read('rev-1').same, 'doc' in read('rev-1'), read('old').rev], ['one', true, false, 'rev-1'], 'reads back, or says nothing is new');
    r1 = send({ baseRev: '', doc: doc(1, 'two') }); eq(pick(r1, 'ok', 'conflict', 'rev'), [false, true, 'rev-1'], 'a save based on an old copy is turned away'); eq(r1.doc.cells['item/a'][1], 'one', 'with the current one'); 
    eq(send({ baseRev: 'rev-1', doc: doc(1, 'two') }).ok, true, 'and works once based on it'); const names = () => drive.map(f => f.name.replace('Dinner Sorted shared data', '') + '=' + (JSON.parse(f.text).doc || { cells: { 'item/a': [] } }).cells['item/a'][1]); eq(names(), ['.json=two', ' (copy 1).json=one'], 'keeps the earlier copy'); send({ baseRev: 'rev-2', doc: doc(1, 'three') }); eq(names()[1], ' (copy 1).json=one', 'not one for every save'); clock += 9e7; send({ baseRev: 'rev-3', doc: doc(1, 'four') }); eq(names(), ['.json=four', ' (copy 1).json=one', ' (copy 2).json=three'], 'a second a day later'); clock += 9e7; send({ baseRev: 'rev-4', doc: doc(1, 'five') }); eq(names(), ['.json=five', ' (copy 1).json=four', ' (copy 2).json=three'], 'then the older one is replaced');
    eq([send('nope'), send({ baseRev: 'rev-5' }), send({ baseRev: 'rev-5', doc: { app: 'x' } }), send({ doc: doc() }), send(' '.repeat(5000001))].map(y => y.error), ['badrequest', 'badrequest', 'badrequest', 'badrequest', 'big'], 'refuses what isn’t ours'); eq(names()[0], '.json=five', 'and leaves the file alone');
    free = false; eq(send({ baseRev: 'rev-5', doc: doc() }).error, 'busy', 'says when it is busy'); free = true; eq(send({ baseRev: 'rev-5', doc: doc(2, 'six') }).ok, true, 'a newer app can save'); eq(send({ baseRev: 'rev-6', doc: doc(1, 'old') }).error, 'newer', 'an older one then cannot'); down = true; eq([read().error, send({ baseRev: 'rev-6', doc: doc(2) }).error, locked], ['drive', 'drive', false], 'Drive trouble is reported, and the lock let go'); down = false; drive[0].text = '{half'; eq([read().error, send({ baseRev: 'rev-6', doc: doc(2) }).error, drive[0].text], ['damaged', 'damaged', '{half'], 'a damaged file is left as it is'); }

  document.getElementById('sum').textContent = document.title = (fail ? fail + ' failed, ' : 'All passed: ') + pass + ' checks';
  window.RESULT = { pass, fail, fails: [...document.querySelectorAll('.no')].map(x => x.textContent) };
})();
