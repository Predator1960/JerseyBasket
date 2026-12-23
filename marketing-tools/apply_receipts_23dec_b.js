// 23 Dec 2026 (b): Eamonn receipts (catalogue only): Co-op Millennium Park 23 Dec 12:12 (81 items) and 12:17 (6 items)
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
  a: ['coop', '23 Dec', 'Co-op Millennium Park (receipt 23 Dec 12:12)'],
  b: ['coop', '23 Dec', 'Co-op Millennium Park (receipt 23 Dec 12:17)'],
};
const SN = { a: 'Co-op', b: 'Co-op' };
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push(SN[b] + ',' + till + ',' + id + ',');
const RG = (b, id, p, till, extra) => { R(b, id, p, till, extra); G(b, till, id); };
// lines rung up at the special offer price: normal price and date stay as they are
const OF = (id, p, till) => { addNote(id, B.a[2] + ': ' + till + ' ' + p.toFixed(2) + ' (promo price at the till, normal price kept)'); G('a', till, id); };
OF(4618, 1.60, 'Pringles Original'); OF(4684, 1.60, 'Prngl Sour Crem&Onin'); OF(4011, 0.79, 'Spaghetti Blgnse');
OF(5709, 1.25, 'Robs Dc Orange 1L'); OF(4562, 1.84, 'Cadbury Fruit & Nut'); OF(4560, 1.84, 'Cdm Daim #');
OF(4528, 1.31, 'Munchies Pouch 104G'); OF(3504, 2.10, 'Chc Chip Cokie Dogh'); OF(5442, 2.10, 'Trop Orn Bits'); OF(5221, 4.20, 'Fairy Original Dw');
for (const [id, p, till, x] of [
  [5408,5.25,'Kitchen Roll 2 Roll'],[3815,3.90,'Crispy French Fries'],[8562,4.55,'Gvscon Double Action'],[3359,0.26,'Cp F/T Bananas','6 x'],
  [925,1.05,'Werthers Orig Sf Box'],[4637,1.95,'Pombear Original'],[10680,1.60,'Lynx Shwr Gel Africa'],[3802,3.20,'B.E Chicken Dippers'],
  [11092,6.35,'Hagndaz Sltd Caramel','members £4.15'],[891,2.05,'Olde Oak Hot Dogs'],[3022,2.65,'Cp Crs Ps 300G'],[1337,2.70,'Mr K Chrry Bkewlls'],
  [10120,1.80,'Kp Rancheros 100G'],[4223,2.95,'Mcvt Mlk Chc Digestv'],[4702,2.39,'Mm Chdrs O 6X23g'],[2154,6.00,'B&J Cookie Dough'],
  [926,1.84,'Wotsits Giants Spicy'],[4245,2.90,'Mcvitie Jaffa Cakes'],[15857,1.25,'Robinsons Dc O&P'],[4207,2.55,'Cp Sunflower Oil'],
  [5008,2.19,'Cp Plain Poppadums.'],[920,1.19,'Skittles Fruits 136G'],[12838,4.95,'Fnta Or Z 8X330ml'],[10037,2.45,'Bxtrs S/Food Sce'],
  [15959,1.30,'Lczde Enrgy Ornge'],[3966,1.65,'kg Ndle Crry 114G','3 x'],[5149,0.70,'Cp Hon Val Chop Toma'],[5150,0.85,'Cp Hv Tuna Flk Brine','members £0.65'],
  [15968,2.30,'Cp C Muffins 4Pk'],[3721,1.90,'Cp Lrg Trtila Wrap'],[5646,3.70,'7Up Zero 8Pk'],[4943,1.50,'Old El Paso Taco Mix'],
  [5012,1.00,'Cp Basmati Mcrw Rice','members £0.80'],[19067,1.60,'Wlkrs Roast Chicken'],[4474,1.55,'Lindt Choc'],[915,1.05,'Kitkat Chnk Peanut B'],
  [4506,2.85,'Cdbry Crunchie Rocks'],[916,1.20,'Cad Twirl Orange'],[8041,5.80,'Coca-colazerosugar','members £2.90'],[8556,1.05,'Cp Gldn Vg Mcrw Rice','members £0.85'],
  [3557,1.40,'Cp Garlic Baguette'],[8039,3.40,'Cp Unsmoked Bacon Uk','members £2.45'],[5029,0.95,'Cp Conchiglie Pasta','members £0.75'],[10404,2.15,'Cp Tiger Bloomer','members £1.80'],
  [10521,3.15,'Richm 8 Thck Sausage'],[4883,1.15,'Cp Grlc Criandr Naan'],[2725,2.80,'Cp Naw Breaded Ham','2 x'],[2641,1.64,'Jersey Green Fat R','2 x'],
  [3306,4.75,'Cp King Prawns','cooked & peeled assumed'],[10594,5.75,'Brtsh 15% Ft Bf Mnce','3 x'],[3523,4.30,'Cp Chk & Bac Psta Bk'],[3445,4.00,'Cp Fresh Pork Mince'],
  [10609,2.20,'Cp Salted Btr 250G'],[1094,1.75,'Warb Wht/W.Meal','members £1.50'],[19060,2.10,'Mr Kip Snwflk Mince'],[9669,1.75,'Cp Mash & Roast Pot'],[3158,1.10,'Cp Onions','members £0.90'],
]) RG('a', id, p, till, x);
RG('b', 10243, 2.10, 'Ft Cappuccinosachets');
RG('b', 5587, 3.70, 'Cp Ft Idr&G 200G', 'Italian style ground assumed');
RG('b', 10999, 7.90, 'Lindt Lndor Cornt Bx', 'milk assumed');
RG('b', 19293, 7.35, 'Kenco Intense');
const NEW = [
  ['a','Gaviscon Core Liquid',7.60,'Gaviscon Liquid (as printed Gaviscon Core Liquid, flavour and size not confirmed)','💊 Health & Beauty','💊'],
  ['a','Finger Rolls 4 Pkt',2.45,'Finger Rolls 4 Pack (as printed Finger Rolls 4 Pkt, brand not confirmed)','🍞 Bread & Bakery','🥖'],
  ['a','Mllr Crnr Crnch Bsct',3.50,'Müller Corner Crunch Biscuit (as printed Mllr Crnr Crnch Bsct, pack size not confirmed)','🥛 Dairy & Eggs','🥛'],
  ['b','Cst Sltcrmllt Sngsch',0.55,'Costa Salted Caramel Latte Single Sachet (as printed Cst Sltcrmllt Sngsch)','🥤 Drinks','☕'],
  ['b','Hfcoatdtch Shrtk',1.60,'Half Coated Dutch Shortcake (as printed Hfcoatdtch Shrtk, brand and size not confirmed)','🍪 Biscuits','🍪'],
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
