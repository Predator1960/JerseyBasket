// Claire E receipts sent in the app 8 Dec 2026 (catalogue only): M&S King St 5 Dec, School Road 6 Dec, St Peters 7 Dec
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
// ---- M&S King Street, St Helier 5 Dec 10:42
const KS = 'M&S branch: King Street, St Helier (Claire E receipt 5 Dec 10:42)';
rec(18437, 'ms', 1.65, '5 Dec', KS + ': CROISSANT 1.65');
// ---- M&S School Road, St Clement 6 Dec 10:17
const SC = 'M&S branch: School Road St Clement (Claire E receipt 6 Dec 10:17)';
rec(18433, 'ms', 2.60, '6 Dec', SC + ': 6 YKSHIRE PUD 2.60');
rec(18424, 'ms', 1.70, '6 Dec', SC + ': TSTEM BROC 20 2 x 1.70');
rec(18335, 'ms', 1.00, '6 Dec', SC + ': SPROUTS 1.00');
rec(18427, 'ms', 0.55, '6 Dec', SC + ': CARROT BAG 50 0.55');
rec(18325, 'ms', 1.00, '6 Dec', SC + ': GREEN BEANS 1.00');
// ---- M&S St Peters 7 Dec 11:07
const SP = 'M&S branch: St Peters (Claire E receipt 7 Dec 11:07)';
rec(18431, 'ms', 0.95, '7 Dec', SP + ': 0% FAT GRK 15 4 x 0.95');
rec(19002, 'ms', 2.70, '7 Dec', SP + ': MARIS PIPER 2 2.70');
rec(18581, 'ms', 1.55, '7 Dec', SP + ': DBLE CRM 150M 1.55');
const NEWROWS = [
  ['4PK JAM DONUT', 1.50, 'M&S 4 Jam Doughnuts (as printed 4PK JAM DONUT, size not confirmed)', '🍞 Bread & Bakery', '🍩', KS, '5 Dec'],
  ['PAIN AU CHOC', 1.65, 'M&S Pain au Chocolat (single, as printed PAIN AU CHOC)', '🍞 Bread & Bakery', '🥐', SP + ' and School Road 6 Dec', '7 Dec'],
  ['GNOCCHI', 3.20, 'Gnocchi at M&S (as printed GNOCCHI, barcode 8006013316689, brand and size not confirmed)', '🍝 Pantry', '🍝', SC, '6 Dec'],
  ['PINK LADY BAG', 3.70, 'M&S Pink Lady Apples Bag (as printed PINK LADY BAG, size not confirmed)', '🥦 Fruit & Veg', '🍎', SC, '6 Dec'],
  ['WHOLE CUCUMBE', 1.05, 'M&S Whole Cucumber (as printed WHOLE CUCUMBE)', '🥦 Fruit & Veg', '🥒', SC, '6 Dec'],
  ['GRK STLE YOG', 0.95, 'M&S Greek Style Yogurt 150g (as printed GRK STLE YOG, size assumed)', '🥛 Dairy & Eggs', '🥛', SC + ' 2 x', '6 Dec'],
  ['ORANGE LOOSE', 0.95, 'M&S Orange (loose, each)', '🥦 Fruit & Veg', '🍊', SC, '6 Dec'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [till, price, name, cat, icon, where, date] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === 'ms' ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"' + date + '"}, // ' + where + ': ' + till + ' ' + price.toFixed(2));
  gloss.push('M&S,' + till + ',' + id + ',');
  id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
