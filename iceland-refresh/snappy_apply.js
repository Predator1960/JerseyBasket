// Snappy Shopper store full-catalogue import (Iceland, Alliance). Run from the project root:
//   STORE=iceland   node iceland-refresh/snappy_apply.js [--list] [--apply]
//   STORE=alliance  node iceland-refresh/snappy_apply.js [--list] [--apply]
const fs = require('fs');
const ROOT = require('path').resolve(__dirname, '..') + '/';
const APPLY = process.argv.includes('--apply');
const NOW = new Date();
const UPD = NOW.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][NOW.getMonth()];
const STORE_KEY = process.env.STORE || 'iceland';
const STORE_IDX = { coop: 0, morrisons: 1, ms: 2, waitrose: 3, iceland: 4, alliance: 5 }[STORE_KEY]; // sp() offset order
const STORE_LABEL = STORE_KEY[0].toUpperCase() + STORE_KEY.slice(1);
const DEFAULT_FEED = { iceland: 'iceland-all.json', alliance: 'alliance-supermarket-all.json' }[STORE_KEY];
const pricesObj = v => '{' + ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'].map(s => s + ':' + (s === STORE_KEY ? v : 0)).join(',') + '}';
const feed = JSON.parse(fs.readFileSync(require('path').resolve(ROOT, process.env.FEED || DEFAULT_FEED), 'utf8'));
let text = fs.readFileSync(ROOT + 'src/App.jsx', 'utf8');
if (text.includes('\r')) throw new Error('CRLF present');
const spMatch = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/);
const start = text.indexOf('const BASE_PRODUCTS = [');
const endRel = text.indexOf('\n];', start);
const P = new Function(`${spMatch[0]}\n${text.slice(start, endRel + 3)}\nreturn BASE_PRODUCTS;`)();
let lines = text.split('\n');
const idLine = new Map();
lines.forEach((l, i) => { const m = l.match(/^\s*\{id:(\d+)/); if (m) idLine.set(+m[1], i); });

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[®™©]/g, '').replace(/(\d)\s*(litres?|liters?|ltr)\b/g, '$1l').replace(/&/g, ' and ').replace(/[’']/g, '').replace(/(\d)\s+(g|kg|ml|l|gr)\b/g, '$1$2').replace(/(\d)gr\b/g, '$1g').replace(/[^a-z0-9. ]/g, ' ');
const toks = s => norm(s).split(/\s+/).filter(t => t && !['the', 'of'].includes(t));
const key = a => a.slice().sort().join(' ');
const SIZE = /^\d+(\.\d+)?(g|kg|ml|l|ltr|pack|pk)$|^\d+x\d+(\.\d+)?(g|ml|pack)?$/;
const hasSize = t => t.some(x => SIZE.test(x));
function catKeys(name) {
  const t = toks(name); const ks = [key(t)];
  const last = t[t.length - 1];
  if (t.length > 2 && ((SIZE.test(last) && t.slice(0, -1).some(x => SIZE.test(x))) || /^\d*(s|each|pk)$/.test(last))) ks.push(key(t.slice(0, -1)));
  return ks;
}
const catIndex = new Map();
// website names that belong to a row with a different name (same barcode, or reworded): name -> row id
const ALIAS = (JSON.parse(fs.readFileSync(__dirname + '/aliases.json', 'utf8'))[STORE_KEY]) || {}, aliasRow = f => P.find(p => p.id === ALIAS[f.name.replace(/[\x00-\x1f]/g, '').trim()]);
P.forEach(p => catKeys(p.name).forEach(k => { const a = catIndex.get(k) || []; if (!a.includes(p)) a.push(p); catIndex.set(k, a); }));

const SKIP = /^(Cigarettes|Rolling - Tobacco|Nicotine Pouches|Rolling - Papers & Tips|Vaping|Fuel|Newspapers & Magazines)$/;
const SKIP_NEW = /christmas|santa|festive|snowman|snowball|yule|mince ?pie|cecil|nordic noel|teacher|halloween|hallow figure|light bulb|gls bulb|football|flag/i;
const BUNDLE = /^(Big Roast Energy|£11 Harry Ramsden Meal Deal|Frozen - Mix&Match)/;
const MAP = [
  [/^Wrapping Paper/, '🧹 Household', '🎁'],
  [/^(Applied Nutrition)/, '🥨 Snacks & Treats', '💪'], [/^(Potatoes|Vegetables)$/, '🥦 Fruit & Veg', '🥔'], [/^(Savoury, Meat & Fish|Multipack Lollies|Lollies|Pizza & Garlic Bread)$/, '🧊 Frozen', '🧊'],
  [/^Baby$/, '🍼 Baby & Child', '🍼'], [/^Vitamins/, '💊 Health & Beauty', '💊'], [/^Flowers/, '💐 Fresh Flowers', '💐'], [/^Electrical/, '🧹 Household', '🔌'],
  [/Wine|Lager|Ale|Cider|Vodka|Gin|Whisky|Rum|Brandy|Spirits|Premixed/, '🍷 Wine & Beer', '🍷'],
  [/Tea, Coffee/, '🥤 Drinks', '☕'], [/Milkshakes|Juice|Fizzy|Energy|Water|Large Bottles|Multipack Drinks|Cordial|Mixers|Low & No|Dairy Free Drinks/, '🥤 Drinks', '🥤'],
  [/^(Milk|Cream|Eggs|Butter|Cheese|Yoghurts)/, '🥛 Dairy & Eggs', '🥛'], [/^(Meat|Chicken|Fish)/, '🧊 Frozen', '🥩'], [/Sausage, Bacon/, '🧊 Frozen', '🥓'],
  [/^(Fruit|Salad)/, '🥦 Fruit & Veg', '🥦'], [/Vegetables & Rice/, '🧊 Frozen', '🥦'],
  [/^(Ice|Pizzas|Chips|Ready Meals|Meat Free|Desserts|Pies Pasties|Frozen|Party Food|Yorkshire|Harry)/, '🧊 Frozen', '🧊'],
  [/^(Bread|Rolls|Cakes|Gluten)/, '🍞 Bread & Bakery', '🍞'], [/Biscuits/, '🥨 Snacks & Treats', '🍪'],
  [/Crisps|Popcorn|Nuts|Dips|Protein/, '🥨 Snacks & Treats', '🥨'], [/Chocolate|Sweets|Gum/, '🍫 Confectionery', '🍫'],
  [/Cooked Meat|Pies & Quiche|Sandwiches|Pasta & Salad|Coleslaw/, '🥗 Deli & Salads', '🥗'],
  [/Dog|Cat/, '🐾 Pet Care', '🐾'],
  [/Dental|Deodorants|Haircare|Soap|Medicines|Family Planning|Sanitary|Shaving|Skin|Toiletries/, '💊 Health & Beauty', '💊'],
  [/Toilet Rolls|Bags & Wrap|Dish Wash|Laundry|Cleaning|Air Fresheners|Tableware|Batteries|BBQ|Stationery|Party Decor|Car Care|Misc|Lighters/, '🧹 Household', '🧹'],
  [/Cereals|Breakfast|Rice|Pasta|Noodles|Preserves|Home Baking|Oils|Sauces|Cooks|Condiments|Baked Beans|Tomatoes|Pulses|Soup|Meals|Meat & Fish|Fruit & Vegetables/, '🍝 Pantry', '🥫'],
  [/Gift/, '🍫 Confectionery', '🎁']
];
function mapCat(f) { const c = String((typeof f.mainCategory === 'object' ? f.mainCategory && f.mainCategory.name : f.mainCategory) || '').trim(); for (const [re, cat, ic] of MAP) if (re.test(c)) return { cat, ic, raw: c }; return { cat: '🍝 Pantry', ic: '🛒', raw: c, unmapped: true }; }

function setStore(l, price) {
  const spm = l.match(/prices:sp\(([\d.]+),\[([^\]]*)\]\)/);
  if (spm) {
    const base = parseFloat(spm[1]); const arr = spm[2].split(',').map(s => s.trim());
    while (arr.length < 6) arr.push('0');
    arr[STORE_IDX] = (+(price - base).toFixed(2)).toString();
    return l.replace(spm[0], `prices:sp(${spm[1]},[${arr.join(',')}])`);
  }
  const re = new RegExp(STORE_KEY + ':[\\d.]+'); if (!re.test(l)) throw new Error('format ' + l);
  return l.replace(re, `${STORE_KEY}:${price}`);
}
function stamp(l) { if (/upd:"[^"]*"/.test(l)) return l.replace(/upd:"[^"]*"/, `upd:"${UPD}"`); const i = l.lastIndexOf('}'); return l.slice(0, i) + `, upd:"${UPD}"` + l.slice(i); }
// Date this import's store only. If the row also has other stores' prices, keep their own dates (per-store 'upds'),
// so a date is never shown for a price that wasn't checked.
function stampStore(l, p) {
  const others = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'].filter(s => s !== STORE_KEY && (p.prices[s] || 0) > 0);
  if (!others.length) return stamp(l);
  const dates = {};
  const um = l.match(/upds:\{([^}]*)\}/);
  if (um) um[1].split(',').forEach(kv => { const m = kv.match(/(\w+):"([^"]*)"/); if (m) dates[m[1]] = m[2]; });
  else { const u = l.match(/upd:"([^"]*)"/); if (u) others.forEach(s => { dates[s] = u[1]; }); }
  dates[STORE_KEY] = UPD;
  l = l.replace(/,\s*upds:\{[^}]*\}/, '');
  l = stamp(l);
  const txt = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'].filter(s => dates[s]).map(s => s + ':"' + dates[s] + '"').join(',');
  return l.replace(/upd:"([^"]*)"/, 'upd:"$1", upds:{' + txt + '}');
}
function setOos(l, on) {
  const q = `"${STORE_KEY}"`, has = l.match(/oos:\[([^\]]*)\]/);
  if (on) { if (!has) { const i = l.lastIndexOf('}'); return l.slice(0, i) + `, oos:[${q}]` + l.slice(i); } if (!has[0].includes(STORE_KEY)) return l.replace(/oos:\[([^\]]*)\]/, (m, a) => `oos:[${a},${q}]`); return l; }
  if (has && has[0].includes(STORE_KEY)) { const rest = has[1].split(',').map(s => s.trim()).filter(s => s && s !== q); return rest.length ? l.replace(/oos:\[[^\]]*\]/, `oos:[${rest.join(',')}]`) : l.replace(/,\s*oos:\[[^\]]*\]/, ''); }
  return l;
}
const storePrice = p => p.prices[STORE_KEY] || 0;

const stats = { feed: feed.length, matchedRows: 0, priceChanged: 0, unchanged: 0, newItems: 0, skippedCat: 0, skippedBundle: 0, oosSet: 0, oosCleared: 0, feedDupKeys: 0, unmapped: 0 };
const receiptChecked = l => l.split(/\}\s*,?\s*\/\/ ?/).slice(1).join(' ').split(' | ').some(s => new RegExp('^\\s*' + STORE_LABEL + ' (branch|receipt|Sand|Broad|St )').test(s) && /receipt/i.test(s));
const receiptDiff = [], wasOdd = [], dropped = [];
const newRows = [], changeLog = [], bigMoves = [], seenNewKeys = new Set(), touched = new Set();
// The same product is sometimes listed twice at different prices: in stock first, then the one nearest the price we hold
const normalOf = f => { const s = require('./shelf_price.js')(STORE_KEY, f.price); return f.was > s + 0.04 ? f.was : s; };
const curOf = f => { const p = aliasRow(f) || (catIndex.get(key(toks(f.name))) || [])[0]; return p ? p.prices[STORE_KEY] || 0 : 0; };
feed.sort((a, b) => key(toks(a.name)) === key(toks(b.name)) ? (!!a.outOfStock - !!b.outOfStock) || (curOf(a) ? Math.abs(normalOf(a) - curOf(a)) - Math.abs(normalOf(b) - curOf(b)) : 0) : key(toks(a.name)) < key(toks(b.name)) ? -1 : 1);
for (const f of feed) {
  const c = mapCat(f);
  if (SKIP.test(c.raw)) { stats.skippedCat++; continue; }
  if (BUNDLE.test(c.raw)) { stats.skippedBundle++; continue; }
  const offerPrice = require('./shelf_price.js')(STORE_KEY, f.price), oos = !!f.outOfStock;
  // "was" prices carry no delivery mark-up. On offer now: the normal price is the "was" price, the offer itself goes in store_offers.js
  const onOffer = f.was > offerPrice + 0.04, price = onOffer ? f.was : offerPrice; if (onOffer) stats.onOffer = (stats.onOffer || 0) + 1;
  const seen = new Set(), targets = [];
  for (const k of [key(toks(f.name))]) for (const p of (catIndex.get(k) || [])) if (!seen.has(p.id)) { seen.add(p.id); targets.push(p); }
  if (!targets.length && aliasRow(f)) targets.push(aliasRow(f));
  if (targets.length) {
    for (const p of targets) {
      if (touched.has(p.id)) { stats.feedDupKeys++; continue; }
      touched.add(p.id); stats.matchedRows++;
      const i = idLine.get(p.id); let l = lines[i]; const cur = storePrice(p);
      if (cur > 0 && receiptChecked(l)) {   // a receipt beats the website: keep it, list any difference for a look
        if (Math.abs(cur - price) > 0.004) receiptDiff.push(`${p.id} ${p.name}: receipt ${cur}, feed ${price}`);
        stats.receiptKept = (stats.receiptKept || 0) + 1; const had = new RegExp('oos:\\[[^\\]]*' + STORE_KEY).test(l); l = setOos(l, oos); if (oos && !had) stats.oosSet++; if (!oos && had) stats.oosCleared++; lines[i] = l; continue;
      }
      if (onOffer && cur > offerPrice + 0.04 && f.was > cur * 1.15) { wasOdd.push(`${p.id} ${p.name}: ours ${cur}, offer ${offerPrice}, "was" ${f.was}`); lines[i] = setOos(stampStore(l, p), oos); continue; }   // "was" out of line with the price we know: keep ours
      if (cur > 0 && !onOffer && price < cur * 0.65) {
        dropped.push(`${p.id} ${p.name}: ${cur}, feed ${price}`);
        // feed has no "was" price; a big drop is most likely an offer, so keep the regular price and note the offer
        l = l.replace(new RegExp('\\s*\\|?\\s*' + STORE_KEY + ' offer £[\\d.]+ seen \\d+ \\w+'), '');
        const note = `${STORE_KEY} offer £${price} seen ${UPD}`;
        l = /\/\/ /.test(l) ? l + ' | ' + note : l + ' // ' + note;
        stats.offerKept = (stats.offerKept || 0) + 1; stats.unchanged++;
      } else if (Math.abs(cur - price) > 0.004) {
        l = setStore(l, price); stats.priceChanged++; changeLog.push(`${p.id} ${p.name}: ${cur} -> ${price}`);
        if (cur > 0 && (price / cur > 1.6 || price / cur < 0.6)) bigMoves.push(`${p.id} ${p.name}: ${cur} -> ${price}`);
      } else stats.unchanged++;
      l = stampStore(l, p);
      const had = new RegExp('oos:\\[[^\\]]*' + STORE_KEY).test(l);
      l = setOos(l, oos); if (oos && !had) stats.oosSet++; if (!oos && had) stats.oosCleared++;
      lines[i] = l;
    }
  } else {
    const ks = key(toks(f.name)); if (seenNewKeys.has(ks)) { stats.feedDupKeys++; continue; } seenNewKeys.add(ks);
    if (oos || SKIP_NEW.test(f.name)) { stats.newLeftOut = (stats.newLeftOut || 0) + 1; continue; }   // new but out of stock, or seasonal
    if (c.unmapped) stats.unmapped++;
    newRows.push({ name: f.name.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').trim(), price, oos, icon: /toothpaste/i.test(f.name) ? '💊' : c.ic, cat: /toothpaste/i.test(f.name) ? '💊 Health & Beauty' : c.cat, raw: c.raw });
    stats.newItems++;
  }
}
const notInFeed = P.filter(p => storePrice(p) > 0 && !touched.has(p.id));
let nid = Math.max(...idLine.keys()) + 1;
const newLines = newRows.map(r => {
  const l = `  {id:${nid++}, name:${JSON.stringify(r.name)}, cat:"${r.cat}", icon:"${r.icon}", prices:${pricesObj(r.price)}, upd:"${UPD}"${r.oos ? ', oos:["' + STORE_KEY + '"]' : ''}},`;
  if (r.oos) stats.oosSet++;
  return l;
});
console.log(JSON.stringify(stats));
console.log('catalogue rows with an ' + STORE_LABEL + ' price NOT in this feed (left untouched):', notInFeed.length);
const byCat = {}; newRows.forEach(r => byCat[r.cat] = (byCat[r.cat] || 0) + 1); console.log('new by app category', JSON.stringify(byCat));
console.log('\nBIG MOVES (>1.6x or <0.6x) ' + bigMoves.length); bigMoves.slice(0, 60).forEach(x => console.log('  ' + x));
for (const [t, a] of [['RECEIPT PRICES KEPT that differ from the feed', receiptDiff], ['ODD "was" PRICES, ours kept', wasOdd], ['BIG DROPS with no "was" price, ours kept and noted as an offer', dropped]]) { console.log('\n' + t + ' ' + a.length); a.slice(0, 40).forEach(x => console.log('  ' + x)); }
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ changeLog, bigMoves, newRows, receiptDiff, wasOdd, dropped, notInFeed: notInFeed.map(p => [p.id, p.name, storePrice(p), (p.upds || {})[STORE_KEY] || p.upd]) }));
if (process.argv.includes('--list')) { console.log('\nNEW:'); newRows.forEach(r => console.log(`  [${r.cat}] ${r.name} £${r.price}${r.oos ? ' [OOS]' : ''}`)); console.log('\nCHANGES:'); changeLog.forEach(x => console.log('  ' + x)); }
if (APPLY) {
  const s = lines.findIndex(l => l.startsWith('const BASE_PRODUCTS = ['));
  const c = lines.findIndex((l, i) => i > s && l.startsWith('];'));
  lines.splice(c, 0, '  /* ── ' + STORE_LABEL + ' full catalogue (Snappy Shopper), download ' + UPD + ' ── */', ...newLines);
  fs.writeFileSync(ROOT + 'src/App.jsx', lines.join('\n'), 'utf8');
  console.log('\nwritten');
} else console.log('\n(dry run)');
