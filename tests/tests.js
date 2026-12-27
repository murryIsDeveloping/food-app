(function () {
  'use strict';
  const D = window.D, P = window.P, S = window.Store, out = document.getElementById('out');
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

  document.getElementById('sum').textContent = document.title = (fail ? fail + ' failed, ' : 'All passed: ') + pass + ' checks';
  window.RESULT = { pass, fail, fails: [...document.querySelectorAll('.no')].map(x => x.textContent) };
})();
