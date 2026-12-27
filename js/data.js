/* Ingredients, recipes, units and amounts. No DOM in here. */
(function () {
  'use strict';
  const D = window.D = { ingredients: {}, recipes: [], byId: {}, problems: [], rarity: {} };
  const ML = { ml: 1, tsp: 5, tbsp: 20, cup: 250 };          // Australian spoons and cups

  D.CUISINES = { it: 'Italian', cn: 'Chinese', jp: 'Japanese', kr: 'Korean', th: 'Thai', vn: 'Vietnamese', my: 'Malaysian', id: 'Indonesian', ph: 'Filipino', in: 'Indian', au: 'Comfort', mx: 'Mexican', gr: 'Greek', me: 'Middle Eastern' };
  D.TYPES = { pasta: 'Pasta', noodle: 'Noodles', curry: 'Curry', stirfry: 'Stir-fry', rice: 'Rice', soup: 'Soup', salad: 'Salad', stew: 'Stew', bake: 'Bake', grill: 'Grill', roast: 'Roast', fry: 'Pan-fry', bowl: 'Bowl', burger: 'Burger or roll', dumpling: 'Dumplings', steam: 'Steamed' };
  D.PROTEINS = { chicken: 'Chicken', beef: 'Beef', pork: 'Pork', lamb: 'Lamb', duck: 'Duck', fish: 'Fish', prawn: 'Prawns', seafood: 'Seafood', egg: 'Egg', tofu: 'Tofu', veg: 'Vegetables', mixed: 'Mixed' };
  D.TAGS = { w: 'Slow cooker', q: 'Simple', z: 'Freezes well', k: 'Kid-friendly', f: 'Fresh', h: 'Healthy', y: 'Hearty', c: 'Cheat meal', s: 'Spicy', v: 'Vegetarian', o: 'One pot', x: 'Takes planning' };
  D.AISLES = { veg: 'Fruit and veg', meat: 'Meat', sea: 'Seafood', bakery: 'Bakery', dairy: 'Fridge', asian: 'Asian aisle or grocer', pantry: 'Pantry', spice: 'Spices', frozen: 'Freezer', other: 'Everything else' };

  const cap = D.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  D.slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  D.fold = s => D.slug(s).replace(/-/g, ' ');

  D.parseIngredients = text => {
    for (const line of String(text || '').split(/\r?\n/)) {
      const f = line.split('|').map(x => x.trim());
      if (f.length < 7 || !f[0] || f[0][0] === '#' || D.ingredients[f[0]]) continue;
      const [base, label] = f[4].split(':');
      D.ingredients[f[0]] = { id: f[0], name: f[1], aisle: D.AISLES[f[2]] ? f[2] : 'other', keep: f[3], base, label: label || '', pack: +f[5] || 0, packName: f[6], perCup: +f[7] || 0 };
    }
  };

  // An ingredient with no catalogue entry still works: it shows as written.
  D.ingredient = id => D.ingredients[id] || (D.ingredients[id] = {
    id, name: cap(id.replace(/^x:/, '').replace(/-/g, ' ')), aisle: 'other', keep: 'F', base: 'ea', label: '', pack: 0, packName: '', perCup: 0, loose: true
  });

  // Amount in the ingredient's own base unit (g, ml or a count), or null when it cannot be converted.
  D.toBase = (amount, unit, ing) => {
    unit = unit || '';
    if (ing.base === 'ea') return unit === '' || ing.loose ? amount : null;
    if (unit === ing.base) return amount;
    if (!(unit in ML)) return null;
    if (ing.base === 'ml') return amount * ML[unit];
    if (unit !== 'ml' && ing.perCup) return amount * ML[unit] / 250 * ing.perCup;
    return null;
  };

  function parseItem(str) {
    const m = str.trim().match(/^(\d+(?:\.\d+)?)\s*(g|ml|tbsp|tsp|cup)?\s+([^\s(]+)\s*(?:\((.*)\))?$/);
    if (!m) throw new Error('cannot read "' + str.trim() + '"');
    const ing = D.ingredient(m[3]), amount = +m[1], unit = m[2] || '';
    const base = D.toBase(amount, unit, ing);
    if (base == null) throw new Error('unit does not suit "' + str.trim() + '"');
    return { id: ing.id, amount, unit, base, note: m[4] || '', raw: ing.loose ? amount + (unit ? ' ' + unit : '') : undefined };
  }

  D.parseRecipe = block => {
    const r = { main: [], fresh: [], steps: [], source: '', freeze: '', serves: 5, tags: '', ahead: null, slow: null, desc: '' };
    for (const raw of block.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      if (line[0] === '#') {
        const f = line.slice(1).split('|').map(x => x.trim());
        if (!f[0]) throw new Error('no name');
        Object.assign(r, { name: f[0], cuisine: D.CUISINES[f[1]] ? f[1] : 'au', type: D.TYPES[f[2]] ? f[2] : 'bowl', mins: parseInt(f[3], 10) || 30, tags: f[4] || '', protein: D.PROTEINS[f[5]] ? f[5] : 'mixed' });
      } else if (line[0] === '=') r.desc = line.slice(1).trim();
      else if (line[0] === '@') { const u = line.slice(1).trim(); if (/^https?:\/\//i.test(u)) r.source = u; }
      else if (line[0] === '!') { const m = line.match(/^!\s*(\d+)\s*(?:\|\s*(.*))?$/); if (m && +m[1]) r.ahead = { mins: +m[1], text: m[2] || '' }; }
      else if (line[0] === '%') { const m = line.match(/^%\s*low\s+([\d.]+|-)\s*\|\s*high\s+([\d.]+|-)\s*(?:\|\s*(.*))?$/i); if (m && (+m[1] || +m[2])) r.slow = { low: +m[1] || 0, high: +m[2] || 0, text: m[3] || '' }; }
      else if (/^-\s/.test(line)) r.steps.push(line.slice(1).trim());
      else if (line[0] === '~') r.freeze = line.slice(1).trim();
      else if (/^\d/.test(line)) {
        const [a, b] = line.split('>>');
        const items = s => (s || '').split(/,(?![^(]*\))/).filter(x => x.trim()).map(parseItem);   // a comma in brackets belongs to the note
        r.main = items(a); r.fresh = items(b);
      }
    }
    if (!r.name) throw new Error('no name');
    if (!r.main.length && !r.fresh.length) throw new Error('no ingredients');
    r.id = D.slug(r.name);
    return D.finishRecipe(r);
  };

  D.finishRecipe = r => {
    r.all = {};
    for (const it of r.main.concat(r.fresh)) r.all[it.id] = (r.all[it.id] || 0) + it.base * 5 / r.serves;   // always per 5 portions
    r.ids = Object.keys(r.all);
    // Labels only stand when the recipe backs them up
    if (!r.slow) r.tags = r.tags.replace(/w/g, ''); else if (!/w/.test(r.tags)) r.tags += 'w';
    r.slowOnly = !!r.slow && (r.slowOnly || /slow cooker/i.test(r.steps.join(' ')));   // no stovetop or oven method at all
    if (r.ahead || r.slowOnly) r.tags = r.tags.replace(/q/g, '');
    r.search = D.fold([r.name, D.CUISINES[r.cuisine], D.TYPES[r.type], D.PROTEINS[r.protein], r.slow ? 'slow cooker' : '', ...r.ids.map(i => D.ingredient(i).name)].join(' '));
    r.nameKey = D.fold(r.name);
    r.descKey = D.fold(r.desc || '');
    return r;
  };

  D.has = (r, tag) => r.tags.includes(tag);
  D.time = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
  // Never "15 min" alone when the slow cooker then runs all day
  D.hours = r => { const s = r.slow, h = s.low || s.high; return D.nice(h) + ' h slow cooker'; };
  D.timeText = (r, slow) => r.slowOnly ? D.time(r.mins) + ' hands-on, ' + D.hours(r) : slow && r.slow ? D.hours(r) : D.time(r.mins);
  // "Start the night before", "Start 2 hours ahead"
  D.aheadText = r => {
    if (!r.ahead) return '';
    const m = r.ahead.mins, h = Math.max(1, Math.round(m / 60));
    return m >= 2160 ? 'Start ' + Math.round(m / 1440) + ' days ahead' : m >= 420 ? 'Start the night before' : m < 60 ? 'Start ' + m + ' min ahead' : 'Start ' + h + ' hour' + (h > 1 ? 's' : '') + ' ahead';
  };
  // Clock time to switch the slow cooker on: dinner at "18:00", 8 hours -> "10 am"
  D.putOnBy = (dinner, hours) => {
    const [h, m] = String(dinner || '18:00').split(':').map(Number);
    const t = ((h * 60 + (m || 0) - Math.round(hours * 60)) % 1440 + 1440) % 1440, hh = Math.floor(t / 60), mm = t % 60;
    return t === 720 ? '12 noon' : (hh % 12 || 12) + (mm ? '.' + String(mm).padStart(2, '0') : '') + (hh < 12 ? ' am' : ' pm');
  };
  D.slowText = (r, dinner) => {
    if (!r.slow) return '';
    const a = [];
    if (r.slow.low) a.push(D.putOnBy(dinner, r.slow.low) + ' on low');
    if (r.slow.high) a.push(D.putOnBy(dinner, r.slow.high) + ' on high');
    return 'Put it on by ' + a.join(', or ');
  };

  D.addRecipe = r => {
    if (D.byId[r.id]) return false;
    D.byId[r.id] = r; D.recipes.push(r);
    return true;
  };
  D.parseRecipes = text => {
    for (const block of String(text).split(/\n(?=[ \t]*#)/)) {
      if (!/^\s*#/.test(block)) continue;
      const head = block.trim().split('\n')[0];
      try { if (!D.addRecipe(D.parseRecipe(block))) D.problems.push('Duplicate: ' + head); }
      catch (e) { D.problems.push(head + ': ' + e.message); }
    }
  };

  /* ---------- Calories ---------- */
  // nutrition.js has kcal per 100 g, per 100 ml or for one, matching each ingredient's base unit, and the share of an
  // ingredient that is eaten where that is not all of it (frying oil, brines). Anything missing means no figure at all.
  D.parseNutrition = (values, eaten) => {
    const rows = t => String(t || '').split(/\r?\n/).map(l => l.split('|').map(x => x.trim()));
    const num = x => /^\d+(\.\d+)?$/.test(x || '') ? +x : null;
    D.kcal = {}; D.eaten = {};
    for (const [id, v] of rows(values)) if (num(v) != null) D.kcal[id] = num(v);
    for (const [name, id, v] of rows(eaten)) if (num(v) != null && num(v) <= 1) { const k = D.slug(name); (D.eaten[k] || (D.eaten[k] = {}))[id] = num(v); }
  };
  const OIL_LEFT = 40;     // ml a serve: more oil than this in one of our own recipes is for frying, and we can't tell how much is eaten
  D.calories = r => {
    if (r.own && r.form.kcal) return Math.round(+r.form.kcal / 10) * 10 || null;
    if (r.own && !(+r.form.serves > 0)) return null;
    const share = D.eaten[r.own ? r.form.from : r.id] || {}; let sum = 0;
    for (const it of r.main.concat(r.fresh)) {
      const i = D.ingredients[it.id], v = D.kcal[it.id];
      if (!i || i.loose || v == null || !(it.base >= 0) || it.base == null) return null;
      const each = it.base * (i.base === 'ea' ? v : v / 100) * (it.id in share ? share[it.id] : 1) / r.serves;
      if (r.own && ((it.guess && each > 10) || (/(^|-)oil$/.test(it.id) && !(it.id in share) && it.base / r.serves > OIL_LEFT))) return null;
      sum += each;
    }
    return Math.round(sum / 10) * 10 || null;
  };

  /* ---------- Photos ---------- */
  // One line per photo: Recipe Name | file.jpg | photographer | licence | link
  D.parsePhotos = text => {
    for (const line of String(text).split(/\r?\n/)) {
      const f = line.split('|').map(x => x.trim()); if (f.length < 5) continue;
      const r = D.byId[D.slug(f[0])];
      if (!r || r.own || r.photo || !/^[a-z0-9-]+\.jpg$/.test(f[1]) || !/^https:\/\//.test(f[4])) { if (!r || !r.own) D.problems.push('Photo: ' + f[0]); continue; }
      const m = ((window.PHOTO_META || {})[f[1]] || '').split(':');      // "version:bytes", written by tools/stamp.sh
      r.photo = { src: 'images/' + f[1] + (m[0] ? '?v=' + m[0] : ''), bytes: +m[1] || 40000, who: f[2], licence: f[3], link: f[4] };
    }
  };
  D.licenceLink = l => {
    if (/^CC0/.test(l)) return 'https://creativecommons.org/publicdomain/zero/1.0/';
    const m = l.match(/^CC (BY(?:-SA)?) (\d\.\d)(?: ([A-Za-z]+))?$/);
    return m ? 'https://creativecommons.org/licenses/' + m[1].toLowerCase() + '/' + m[2] + '/' + (m[3] ? m[3].toLowerCase() + '/' : '') : '';
  };
  const OWN_PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

  /* ---------- Amounts in words ---------- */
  const FR = ['', '¼', '½', '¾'];
  D.nice = n => {                                              // nearest quarter, as a fraction
    if (n >= 10) return String(Math.round(n));
    const q = Math.max(1, Math.round(n * 4));
    return (Math.floor(q / 4) || '') + FR[q % 4];
  };
  D.metric = (n, unit) => {
    n = n < 20 ? Math.max(1, Math.round(n)) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10;
    if (n >= 1000) return String(+(Math.round(n / 50) / 20).toFixed(2)) + (unit === 'g' ? ' kg' : ' L');
    return n + ' ' + unit;
  };
  D.plural = (word, n) => {
    if (n <= 1 || word === 'dozen' || !word) return word;
    if (/(leaf|loaf)$/.test(word)) return word.replace(/f$/, 'ves');
    if (/(ch|x|s)$/.test(word)) return word + 'es';
    return word + 's';
  };
  // A scaled recipe amount: "3½ tbsp", "½ bunch", "800 g"
  D.amountText = (item, scale) => {
    const ing = D.ingredient(item.id);
    let n = item.amount * scale, unit = item.unit;
    if (ing.loose) return item.raw === true || !item.raw ? '' : (Math.abs(scale - 1) < .01 ? '' : D.nice(scale) + ' × ') + item.raw;
    if (unit === 'g' || unit === 'ml') return D.metric(n, unit);
    if (unit === 'tsp' && n >= 4) { n /= 4; unit = 'tbsp'; }
    if (unit) return D.nice(n) + ' ' + (unit === 'cup' ? D.plural(unit, n) : unit);
    return D.baseText(n, ing);
  };
  D.baseText = (q, ing) => ing.base === 'ea' ? D.nice(q) + (ing.label ? ' ' + D.plural(ing.label, q) : '') : D.metric(q, ing.base);

  // What to actually buy for a needed amount.
  D.toBuy = (q, ing) => {
    if (ing.pack) {
      const packs = Math.max(1, Math.ceil(q / ing.pack - 0.1));   // a whisker over one pack is still one pack
      const size = ing.base === 'ea' ? '' : ing.pack >= 1000 ? D.metric(ing.pack, ing.base) : ing.pack + ' ' + ing.base, name = D.plural(ing.packName || 'pack', packs);
      return { qty: packs * ing.pack, text: packs + (/^\d/.test(name) ? ' × ' : ' ') + name + (size ? ' (' + size + (packs > 1 ? ' each)' : ')') : '') };
    }
    if (ing.base === 'ea') { const n = Math.max(1, Math.ceil(q - 0.1)); return { qty: n, text: n + (ing.label ? ' ' + D.plural(ing.label, n) : '') }; }
    const step = q <= 100 ? 10 : 50, n = Math.max(step, Math.ceil(q / step - 0.05) * step);
    return { qty: n, text: D.metric(n, ing.base) };
  };

  const PROPER = /^(Thai|Japanese|Korean|Chinese|Greek|Italian|Peking|BBQ|Worcestershire|Dijon|Massaman|Panang|Shaoxing|Hokkien)\b/;
  // "Soy sauce, all-purpose" reads as "soy sauce" mid-sentence
  D.short = id => {
    const n = D.ingredient(id).name.replace(/\s*\(.*?\)/g, '').replace(/,.*$/, '').replace(/ or .*$/, '').replace(/ fillets$/, '').trim();
    return PROPER.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1);
  };
  D.list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  /* ---------- Reading ingredients people type ---------- */
  const UNITS = [
    [/^(kg|kgs|kilos?|kilograms?)$/, 'g', 1000], [/^(g|gm|gms|grams?)$/, 'g', 1], [/^(ml|mls|millilitres?)$/, 'ml', 1], [/^(l|litres?|liters?)$/, 'ml', 1000],
    [/^(tbsps?|tbs|tablespoons?)$/, 'tbsp', 1], [/^(tsps?|teaspoons?)$/, 'tsp', 1], [/^cups?$/, 'cup', 1], [/^(oz|ounces?)$/, 'g', 28.35], [/^(lbs?|pounds?)$/, 'g', 453.6],
    [/^(cloves?|stalks?|sprigs?|sheets?|leaf|leaves|heads?|fillets?|slices?|pieces?|whole|loaf|loaves)$/, 'ea', 1],
    [/^(bunch|bunches|tins?|cans?|packs?|packets?|jars?|bottles?|tubs?|bags?|punnets?|blocks?|cartons?|bulbs?|dozen)$/, 'pack', 1], [/^(pinch|pinches|handfuls?|splash|dash|drizzle|knob)$/, 'bit', 1]
  ];
  const VULGAR = { '¼': .25, '½': .5, '¾': .75, '⅓': .333, '⅔': .667, '⅛': .125 };
  const ALIAS = { mince: 'beef-mince', 'minced beef': 'beef-mince', 'ground beef': 'beef-mince', 'ground pork': 'pork-mince', chicken: 'chicken-thigh', 'chicken thigh': 'chicken-thigh', scallion: 'spring-onion', 'green onion': 'spring-onion', cilantro: 'coriander', pasta: 'penne', steak: 'beef-steak', fish: 'white-fish', shrimp: 'prawns', prawn: 'prawns', cheese: 'cheddar', 'light soy sauce': 'soy', 'soy sauce': 'soy', 'crushed tomato': 'canned-tomato', 'tinned tomato': 'canned-tomato', 'canned tomato': 'canned-tomato', 'diced tomato': 'canned-tomato', 'vegetable oil': 'oil', stock: 'chicken-stock', pepper: 'black-pepper', 'red pepper': 'capsicum', 'bell pepper': 'capsicum', yogurt: 'yoghurt', chili: 'chilli', tofu: 'tofu-firm', 'curry paste': 'red-curry-paste', cinnamon: 'cinnamon-ground', vinegar: 'white-vinegar', noodle: 'egg-noodles' };
  const singular = w => w.length > 3 ? w.replace(/(tch|sh|x|to)es$/, '$1').replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w;
  const FILL = /^(of|the|a|an|and|or|fresh|freshly|large|small|medium|chopped|diced|sliced|minced|grated|finely|roughly|good|about|for|to|taste|extra)$/;
  const words = s => D.fold(s).split(' ').filter(w => w && !FILL.test(w)).map(singular);

  D.findIngredient = text => {
    const slug = D.slug(text), ws = words(text);
    if (!ws.length) return null;
    for (const k of [slug, ws.join('-')]) if (D.ingredients[k] && !D.ingredients[k].loose) return D.ingredients[k];
    const alias = ALIAS[slug.replace(/-/g, ' ')] || ALIAS[ws.join(' ')];
    if (alias && D.ingredients[alias]) return D.ingredients[alias];
    let best = null, score = 0;
    for (const ing of Object.values(D.ingredients)) {
      if (ing.loose) continue;
      const plain = ing.name.replace(/\(.*?\)/g, '');
      for (const cand of [plain, plain.replace(/,.*/, ''), ing.id]) {
        const cw = words(cand); let hit = 0;
        for (const w of ws) if (cw.includes(w)) hit++;
        if (!hit) continue;
        const s = hit / ws.length * .65 + hit / cw.length * .35;
        if (s > score) { score = s; best = ing; }
      }
    }
    return score >= .74 ? best : null;
  };
  const EACH = { onion: 150, 'red-onion': 150, carrot: 120, capsicum: 200, zucchini: 200, tomato: 120, garlic: 5, lemon: 100, lime: 70, 'chicken-thigh': 150, 'chicken-breast': 250, potato: 180, 'sweet-potato': 300, sausages: 100, 'white-fish': 180, salmon: 180, egg: 55, coriander: 60, basil: 60, parsley: 60, mint: 60, broccoli: 350, cauliflower: 900, 'chicken-drumstick': 130, 'pork-chops': 220, 'beef-steak': 250, mushroom: 20, chorizo: 125 };

  // "2 x 400g tins crushed tomatoes", "1/2 bunch coriander, chopped", "a pinch of cumin"
  D.readLine = text => {
    let s = String(text).trim().replace(/^[-*•]\s*/, ''), note = '', m, amount = null, times = 1;
    if (!s) return null;
    const original = s;
    s = s.replace(/\((.*?)\)/, (_, x) => { note = x; return ' '; }).replace(/,\s*(.*)$/, (_, x) => { note = note || x; return ''; });
    s = s.replace(/[¼½¾⅓⅔⅛]/g, c => ' ' + VULGAR[c]).replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => +b ? String(+(a / b).toFixed(3)) : a).trim();
    s = s.replace(/^(an?|one)\s+/i, '1 ').replace(/^half\s+(an?\s+)?/i, '0.5 ');
    if ((m = s.match(/^(\d+)\s+(0?\.\d+)\s*/))) amount = +m[1] + +m[2];
    else if ((m = s.match(/^\d*\.?\d+\s*(?:-|–|to\s)\s*(\d*\.?\d+)\s*/))) amount = +m[1];
    else if ((m = s.match(/^(\d*\.?\d+)\s*/))) amount = +m[1];
    if (m) s = s.slice(m[0].length);
    if (amount != null && (m = s.match(/^[x×]\s*(\d*\.?\d+)\s*/i))) { times = amount; amount = +m[1]; s = s.slice(m[0].length); }
    let unit = '';
    m = s.match(/^([a-zA-Z]+)\.?\s+(?=\S)/);
    if (m) for (const [re, u, k] of UNITS) if (re.test(m[1].toLowerCase())) { s = s.slice(m[0].length); if (amount != null) amount *= k; unit = u; break; }
    let tins = 0;
    if ((unit === 'g' || unit === 'ml') && /^(tins?|cans?|packs?|packets?|jars?|bottles?)\s/i.test(s)) { tins = times; s = s.replace(/^\S+\s+/, ''); }
    s = s.replace(/^of\s+/i, '').trim();
    const ing = D.findIngredient(s);
    if (!ing) {
      const name = s || original, lead = original.slice(0, Math.max(0, original.toLowerCase().indexOf(name.toLowerCase()))).trim().replace(/\s+of$/, '');
      return { id: 'x:' + (D.slug(name) || 'item'), amount: 1, unit: '', base: 1, note, raw: lead || true, text: original, known: false };
    }
    const n = amount == null ? 1 : amount, total = n * times, ea = ing.base === 'ea';
    let out;
    if (tins) out = ea ? { amount: tins, unit: '' } : { amount: total, unit: ing.base };
    else if (unit === 'bit') out = ea ? { amount: .25, unit: '' } : { amount: n * (ing.keep === 'F' ? 30 : 2), unit: ing.base };
    else if (unit === 'pack') out = ea ? { amount: n * (ing.pack > 1 ? ing.pack : 1), unit: '' } : { amount: n * (ing.pack || 250), unit: ing.base };
    else if (unit === 'ea' || unit === '') out = ea ? { amount: total, unit: '' } : { amount: amount == null ? Math.min(ing.pack || 100, 100) : total * (EACH[ing.id] || 150), unit: ing.base };
    else if (D.toBase(total, unit, ing) != null) out = { amount: total, unit };
    else if (ea) out = { amount: unit === 'g' || unit === 'ml' ? Math.max(.25, Math.round(total / (EACH[ing.id] || (ing.pack === 1 ? 400 : 150)) * 4) / 4) : unit === 'cup' ? Math.max(.5, total * .5) : .25, unit: '' };
    else out = { amount: Math.round(total * (ML[unit] || 1) * (ing.base === 'g' && unit !== 'g' && unit !== 'ml' ? .6 : 1)) || 1, unit: ing.base };
    return { id: ing.id, amount: out.amount, unit: out.unit, base: D.toBase(out.amount, out.unit, ing), note, text: original, known: true, guess: amount == null };
  };

  D.fromForm = f => {
    const read = t => String(t || '').split(/\n/).map(D.readLine).filter(Boolean);
    if (!f || !String(f.name || '').trim()) throw new Error('no name');
    const slow = +f.low || +f.high ? { low: +f.low || 0, high: +f.high || 0, text: String(f.slowNote || '').trim() } : null;
    return D.finishRecipe({
      id: f.id, own: true, name: f.name.trim(), cuisine: D.CUISINES[f.cuisine] ? f.cuisine : 'au', type: D.TYPES[f.type] ? f.type : 'bowl', mins: +f.mins || 30, tags: f.tags || '',
      protein: D.PROTEINS[f.protein] ? f.protein : 'mixed', serves: +f.serves || 5, source: /^https?:\/\//i.test(f.source || '') ? f.source : '', freeze: f.freeze || '', desc: String(f.desc || '').trim(), photo: OWN_PHOTO.test(f.photo || '') ? { src: f.photo } : null,
      ahead: +f.ahead ? { mins: +f.ahead * 60, text: '' } : null, slow, slowOnly: !!f.slowOnly,
      steps: String(f.steps || '').split(/\n/).map(s => s.trim().replace(/^(\d+[.)]|[-*•])\s*/, '')).filter(Boolean), main: read(f.main), fresh: read(f.fresh), form: f
    });
  };

  /* ---------- Load ---------- */
  D.load = own => {
    D.ingredients = {}; D.recipes = []; D.byId = {}; D.problems = [];
    D.parseIngredients(window.RAW_INGREDIENTS);
    for (const t of window.RAW_RECIPES || []) D.parseRecipes(t);
    for (const f of own || []) {
      try { const r = D.fromForm(f); D.recipes = D.recipes.filter(x => x.id !== r.id); delete D.byId[r.id]; D.addRecipe(r); }
      catch (e) { D.problems.push((f && f.name) + ': ' + e.message); }
    }
    for (const t of window.RAW_PHOTOS || []) D.parsePhotos(t);
    D.parseNutrition(window.RAW_NUTRITION, window.RAW_NUTRITION_EATEN);
    for (const r of D.recipes) r.kcal = D.calories(r);
    // How telling an ingredient is: garlic is in everything, tamarind is not. 0 to 1.
    const df = {}, n = D.recipes.length;
    for (const r of D.recipes) for (const i of r.ids) df[i] = (df[i] || 0) + 1;
    D.rarity = {};
    for (const i in df) D.rarity[i] = n < 20 ? 1 : Math.max(.08, Math.min(1, Math.log(n / df[i]) / Math.log(n / 4)));
  };
})();
