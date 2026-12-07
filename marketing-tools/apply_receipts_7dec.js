// Receipts sent in the app 7 Dec 2026 (no competition running: catalogue only)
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
// ---- Co-op store 37 receipt 4 Dec 12:58
const CO = 'Co-op branch: store 37 (receipt 4 Dec 12:58)';
setPrice(4003, 'coop', 4.95, '4 Dec', CO + ': Bisto Best Beef 4.95 (members -2.40 on the receipt)');
setPrice(430, 'coop', 1.64, '4 Dec', CO + ': Jersey Dairy 1% F 1.64');
setPrice(5433, 'coop', 2.40, '4 Dec', CO + ': Colmans Sce Jr Tatre 2.40 (members -1.20 on the receipt)');
{ const i = find(5432); lines[i] = lines[i].replace('// members £1.20 until 01/12/26 | ', '// '); }
setPrice(5432, 'coop', 2.40, '4 Dec', CO + ': Colmns Brmley Appl 2.40 (members -1.20 on the receipt)');
gloss.push('Co-op,BISTO BEST BEEF,4003,', "Co-op,COLMANS SCE JR TATRE,5433,Colman's tartare sauce");
// ---- Morrisons Five Oaks receipt (date not printed; has a Christmas Draw 2026 ticket, sent 7 Dec)
const MO = 'Morrisons branch: Five Oaks (receipt sent 7 Dec, date not printed)';
setPrice(4534, 'morrisons', 1.35, '7 Dec', MO + ': SQUASHIES DRUMSTICK STRAWBERRY 5 x 1.35');
setPrice(430, 'morrisons', 1.64, '7 Dec', MO + ': JERSEY DAIRY 1% FAT MILK 2 x 1.64');
gloss.push('Morrisons,SQUASHIES DRUMSTICK STRAWBERRY,4534,', 'Morrisons,JERSEY DAIRY 1% FAT MILK,430,1 litre');
// ---- Waitrose St Helier 334 receipt 12 Oct 15:02 (older receipt)
const W1 = 'Waitrose branch: St Helier 334 (receipt 12 Oct 15:02)';
rec(7602, 'waitrose', 1.74, '12 Oct', W1 + ': WR BUTTERHEAD SALAD 1.74');
rec(7076, 'waitrose', 3.48, '12 Oct', W1 + ': WR PLADY APPLES 6S 3.48');
rec(18293, 'waitrose', 2.90, '12 Oct', W1 + ': WR STRAWBS 230G 2.90');
gloss.push('Waitrose,WR BUTTERHEAD SALAD,7602,');
// ---- Waitrose St Helier 334, 34 items £79.22 (date not on the photo, sent 7 Dec): fill gaps only, never overwrite
const W2 = 'Waitrose branch: St Helier 334 (34-item receipt sent 7 Dec, date not on the photo)';
setPrice(15430, 'waitrose', 1.99, '7 Dec', W2 + ': WR ESS TISS WHITE 1.99');
setPrice(867, 'waitrose', 1.60, '7 Dec', W2 + ': LU PETIT BEURRE SALT 1.60');
setPrice(13841, 'waitrose', 1.79, '7 Dec', W2 + ': NO.1 S&P CRISP 1.79');
setPrice(18762, 'waitrose', 1.45, '7 Dec', W2 + ': WR SWEET POTATOS 1.45/kg');
addNote(16055, W2 + ': HOVIS 7SEEDS ORGNAL 2.44 (not applied, undated receipt)');
addNote(16004, W2 + ': BROCCOLI TIPS 1.00 (not applied, undated receipt)');
addNote(3889, W2 + ": A/DELIGHT B'SCOTCH 1.00 (not applied, undated receipt)");
addNote(18650, W2 + ': LINDT LINDOR MILK 2.50 (not applied, undated receipt)');
gloss.push('Waitrose,WR ESS TISS WHITE,15430,', 'Waitrose,LU PETIT BEURRE SALT,867,', 'Waitrose,NO.1 S&P CRISP,13841,', 'Waitrose,WR SWEET POTATOS,18762,per kg', 'Waitrose,WR STREAKY RASHERS,8097,smoked streaky assumed');
const NEWROWS = [
  ['WR CHK& GRVY PIE 550', 4.60, 'Waitrose Chicken & Gravy Pie 550g', '🥗 Deli & Salads', '🥧'],
  ['WR ESS 2 SCOTCH EGGS', 1.74, 'Waitrose Essential 2 Scotch Eggs (size not confirmed)', '🥗 Deli & Salads', '🥚'],
  ['WR DEWLAY LANCASHIRE', 3.45, 'Dewlay Creamy Lancashire Cheese (as printed WR DEWLAY LANCASHIRE, size not confirmed)', '🥛 Dairy & Eggs', '🧀'],
  ['WR BREADSTICKS', 1.27, 'Waitrose Breadsticks (as printed WR BREADSTICKS, size not confirmed)', '🍞 Bread & Bakery', '🥖'],
  ['SMALL ONIONS P/P', 1.40, 'Waitrose Small Onions Pre-packed (as printed SMALL ONIONS P/P, size not confirmed)', '🥦 Fruit & Veg', '🧅'],
  ['WR ITALIAN MORTADELL', 4.06, 'Waitrose Italian Mortadella (as printed WR ITALIAN MORTADELL, size not confirmed)', '🥗 Deli & Salads', '🥓'],
  ['RFJ CAULIFLOWER', 1.65, 'Jersey Cauliflower (as printed RFJ CAULIFLOWER, size not confirmed)', '🥦 Fruit & Veg', '🥦'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [till, price, name, cat, icon] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === 'waitrose' ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"7 Dec"}, // ' + W2 + ': ' + till + ' ' + price.toFixed(2));
  gloss.push('Waitrose,' + till + ',' + id + ',');
  id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
