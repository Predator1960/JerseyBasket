// 23 Dec 2026: Eamonn app receipts (catalogue only): Waitrose St Helier (date hidden in photo), Co-op Val Plaisant 18 Dec, Morrisons Five Oaks 20 Dec
const fs = require('fs');
const f = require('path').resolve(__dirname, '..') + '/src/App.jsx';
const text = fs.readFileSync(f, 'utf8');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0];
const lines = text.split('\n');
const S = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dval = d => { const m = String(d || '').match(/^(\d+)\s+(\w+)/); return m ? MON.indexOf(m[2].slice(0, 3)) * 40 + +m[1] : -1; };
const find = id => lines.findIndex(l => new RegExp('^\\s*\\{id:' + id + '[,\\s]').test(l));
const evalRow = l => new Function(spDef + '\nreturn ' + l.replace(/^\s*/, '').replace(/\}\s*,?\s*(\/\/.*)?$/, '}') + ';')();
const ser = v => Array.isArray(v) ? '[' + v.map(ser).join(',') + ']' : (v && typeof v === 'object') ? '{' + Object.keys(v).map(k => k + ':' + ser(v[k])).join(',') + '}' : JSON.stringify(v);
const rowText = o => '  {' + Object.keys(o).map(k => k + ':' + (k === 'prices' ? '{' + S.map(s => s + ':' + (+(o.prices[s] || 0).toFixed(2))).join(',') + '}' : ser(o[k]))).join(', ') + '}';
const commentOf = l => { const m = l.match(/\}\s*,?\s*(\/\/.*)$/); return m ? m[1] : ''; };
function rewrite(id, mutate, note) {
  const i = find(id); if (i < 0) throw new Error('missing row ' + id);
  const old = lines[i], o = evalRow(old);
  mutate(o);
  const ordered = {}; ['id', 'name', 'cat', 'icon', 'prices', 'upd', 'upds', 'oos'].forEach(k => { if (o[k] !== undefined) ordered[k] = o[k]; });
  Object.keys(o).forEach(k => { if (ordered[k] === undefined) ordered[k] = o[k]; });
  const c = commentOf(old);
  lines[i] = rowText(ordered) + ', ' + (c ? c + ' | ' + note : '// ' + note);
}
function setPrice(id, store, price, date, note) {
  rewrite(id, o => {
    const others = S.filter(s => s !== store && (o.prices[s] || 0) > 0);
    if (!o.upds && others.length && o.upd) { o.upds = {}; others.forEach(s => { o.upds[s] = o.upd; }); }
    else if (!o.upds && others.length) o.upds = {};
    o.prices[store] = price;
    if (o.upds) { o.upds[store] = date; o.upd = Object.values(o.upds).reduce((a, b) => (dval(b) > dval(a) ? b : a)); } else o.upd = date;
  }, note);
}
const addNote = (id, note) => rewrite(id, () => {}, note);
// rec: update the store price only when this receipt is at least as new as the row's current date for that store (or the store has no price); otherwise just add a note
function rec(id, store, price, date, note) {
  const i = find(id); if (i < 0) throw new Error('missing row ' + id);
  const o = evalRow(lines[i]);
  const cur = o.prices[store] || 0;
  const curDate = (o.upds && o.upds[store]) || (cur > 0 ? o.upd : '') || '';
  if (cur === 0 || dval(date) >= dval(curDate)) setPrice(id, store, price, date, note);
  else addNote(id, note + ' (older receipt, price not changed)');
}
const fsG = require('path').resolve(__dirname, 'receipt_glossary.csv');
const gloss = [];
const B = {
  w: ['waitrose', '20 Dec', 'Waitrose branch: St Helier 334 (receipt sent 23 Dec, date hidden in the photo, taken as 20 Dec)'],
  c: ['coop', '18 Dec', 'Co-op Val Plaisant (receipt 18 Dec 14:11)'],
  m: ['morrisons', '20 Dec', 'Morrisons branch: Five Oaks (receipt 20 Dec)'],
};
const SN = { w: 'Waitrose', c: 'Co-op', m: 'Morrisons' };
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push(SN[b] + ',' + till + ',' + id + ',');
const RG = (b, id, p, till, extra) => { R(b, id, p, till, extra); G(b, till, id); };
const N = (b, id, txt) => addNote(id, B[b][2] + ': ' + txt);
RG('w', 16103, 2.80, 'H/F FR MED J/EGGS');
N('w', 7677, 'WR ESS BKD BEANS TMT 0.47 x2, may be the 220g or a price cut, price not changed');
RG('w', 15439, 2.54, 'WR 50L SWING BINLINE', '20 pack assumed');
RG('w', 4408, 2.30, 'WEETABIX', '12 pack assumed');
RG('w', 430, 1.65, 'JD 1% FAT MILK');
RG('w', 18362, 2.65, 'GROS PAIN');
RG('w', 7179, 3.89, 'BMAMAN MADELEINE', 'plain 175g assumed');
RG('w', 18836, 2.59, 'WR ESS LGE CLOTHS');
RG('w', 2912, 1.80, 'ELMLEA DOUBLE', '270ml assumed');
RG('w', 14490, 2.21, 'WR MMOWBRA PORK PIE', '145g assumed from price');
RG('w', 437, 1.57, 'WR ESS POTATO SALAD');
RG('w', 1121, 3.80, 'BOURSIN GARLIC&HERBS', '150g assumed');
RG('w', 13416, 2.88, 'WR ESS MASCARPONE');
RG('w', 18636, 1.57, 'WR CHOC TWIST');
RG('w', 8097, 3.25, 'WR STREAKY RASHERS', 'smoked streaky assumed');
N('w', 16074, 'JACKSON WHTE BLOOMER 2.12 printed under "Reduced item", price not changed');
RG('w', 9618, 1.28, 'FAIRTRADE BANANAS', 'per kg');
RG('w', 17980, 0.40, 'ESS PARSNIPS 500G', 'Christmas offer price');
N('w', 15978, 'WR REGAL WHITE POTS 2.32, taken as a bigger bag, see separate row');
RG('w', 19069, 0.40, 'ESS B SPROUTS 500G');
RG('w', 16059, 1.74, 'WR ONIONS 4S');
RG('w', 14611, 0.40, 'WR ESS CARROTS');
RG('c', 6079, 6.85, 'Strpsls Hny/Lmn', '36 pack from exact price');
RG('c', 3243, 4.00, 'Cp Profiteroles', 'members £3.00');
N('m', 472, 'ISLANDS CHOICE PORTUGUESE ROLL 0.69 printed under "Reduce to clear", price not changed');
RG('m', 7134, 1.65, 'HOVIS BEST OF BOTH MEDIUM', '800g assumed');
const NEW = [
  ['w','SURF PEONY LIQUID',3.68,'Surf Peony Washing Liquid (as printed SURF PEONY LIQUID, size not confirmed)','🧹 Household','🧺'],
  ['w','HARVEYS BRISTOL CRM',11.62,'Harveys Bristol Cream Sherry (as printed HARVEYS BRISTOL CRM, size not confirmed)','🍷 Wine & Beer','🍷'],
  ['w','MYTHOS',5.53,'Mythos Greek Lager (as printed MYTHOS, pack size not confirmed)','🍷 Wine & Beer','🍺'],
  ['w','NO.1 VNTGE RED FOX',1.52,'Waitrose No.1 Vintage Red Fox Cheese (as printed NO.1 VNTGE RED FOX, size not confirmed)','🥛 Dairy & Eggs','🧀'],
  ['w','WR PETIT POIS 200G',0.93,'Waitrose Petit Pois 200g','🍝 Pantry','🫛'],
  ['w','BICARBONATE OF SODA',2.49,'Bicarbonate of Soda from Waitrose (as printed, brand and size not confirmed)','🍝 Pantry','🧂'],
  ['w','AQF CMPLT CR ORIG',1.56,'Aquafresh Complete Care Original Toothpaste (as printed AQF CMPLT CR ORIG, size not confirmed)','💊 Health & Beauty','🪥'],
  ['w','AUNT BESSIE ROAST/P',2.05,"Aunt Bessie's Roast Potatoes (as printed AUNT BESSIE ROAST/P, size not confirmed)",'🧊 Frozen','🥔'],
  ['w','WR LAMB LN CHP',8.49,'Waitrose Lamb Loin Chops (as printed WR LAMB LN CHP, size not confirmed)','🥩 Meat & Fish','🥩'],
  ['w','WR MULTISEED BATCH',1.74,'Waitrose Multiseed Batch Loaf (as printed WR MULTISEED BATCH, size not confirmed)','🍞 Bread & Bakery','🍞'],
  ['w','WR CONFERENCE PEARS',2.67,'Waitrose Conference Pears (as printed WR CONFERENCE PEARS, pack size not confirmed)','🥦 Fruit & Veg','🍐'],
  ['w','WR REGAL WHITE POTS',2.32,'Waitrose Regal White Potatoes, bigger bag (as printed WR REGAL WHITE POTS at 2.32, size not confirmed)','🥦 Fruit & Veg','🥔'],
  ['w','WR STROOPWAFFLE',2.54,'Waitrose Stroopwafels (as printed WR STROOPWAFFLE, size not confirmed)','🍪 Biscuits','🧇'],
  ['m','MORRISONS DELI WILTSHIRE HAM',3.35,'Morrisons Deli Wiltshire Ham (size not confirmed)','🥩 Meat & Fish','🥓'],
  ['m','MORRISONS DELI BREADED HAM PMP',2.89,'Morrisons Deli Breaded Ham (size not confirmed)','🥩 Meat & Fish','🥓'],
  ['m','MORRISONS SAVERS MATURE WHITE',3.50,'Morrisons Savers Mature White Cheddar (as printed MORRISONS SAVERS MATURE WHITE, size not confirmed)','🥛 Dairy & Eggs','🧀'],
  ['m','MORRISONS BAKING POTATOES',1.75,'Morrisons Baking Potatoes (pack size not confirmed)','🥦 Fruit & Veg','🥔'],
  ['m','MORRISONS PURE CLEAR HONEY',2.50,'Morrisons Pure Clear Honey (size not confirmed)','🍝 Pantry','🍯'],
  ['m','LOOSE CARROTS',1.05,'Loose Carrots (per kg, as printed LOOSE CARROTS)','🥦 Fruit & Veg','🥕'],
  ['m','CAULIFLOWER LARGE (LOCAL)',1.99,'Jersey Cauliflower Large (as printed CAULIFLOWER LARGE (LOCAL))','🥦 Fruit & Veg','🥦'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [b, till, price, name, cat, icon] of NEW) {
  const [s, d, n] = B[b];
  const p = S.map(x => x + ':' + (x === s ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"' + d + '"}, // ' + n + ': ' + till + ' ' + price.toFixed(2));
  G(b, till, id); id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
const have = new Set(g0.split(/\r?\n/).map(l => l.split(',').slice(0, 2).join(',')));
const add = gloss.filter(l => !have.has(l.split(',').slice(0, 2).join(',')));
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + add.join('\n') + '\n', 'utf8');
console.log('done,', NEW.length, 'new rows, next id', id, ',', add.length, 'glossary lines');
