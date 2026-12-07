// Second batch of receipts sent in the app 7 Dec 2026 (catalogue only)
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
// ---- M&S St Peters receipt 6 Dec 09:06 (fruit "2 for £4.73" offer on the receipt)
const MS = 'M&S branch: St Peters (receipt 6 Dec 09:06)';
rec(18427, 'ms', 0.55, '6 Dec', MS + ': CARROT BAG 50 0.55 x2');
rec(18336, 'ms', 3.20, '6 Dec', MS + ': EASYPEEL FAMI 3.20 (2 for £4.73 offer)');
rec(89, 'ms', 3.10, '6 Dec', MS + ': BLUEBRY 150G 3.10 (2 for £4.73 offer)');
rec(91, 'ms', 3.10, '6 Dec', MS + ': RED GRAPE 3.10 (2 for £4.73 offer)');
rec(90, 'ms', 3.10, '6 Dec', MS + ': WHITE GRAPE 3.10 (2 for £4.73 offer)');
gloss.push('M&S,BLUEBRY 150G,89,');
// ---- Waitrose St Helier 334 receipt 5 Dec 11:04
const WA = 'Waitrose branch: St Helier 334 (receipt 5 Dec 11:04)';
rec(15430, 'waitrose', 1.99, '5 Dec', WA + ': WR ESS TISS WHITE 1.99');
rec(15666, 'waitrose', 6.83, '5 Dec', WA + ': ALTA ITALIA P/GRIGIO 6.83 (x7)');
rec(1210, 'waitrose', 1.95, '5 Dec', WA + ': OATLY OAT DRINK BARI 1.95 x2');
rec(7525, 'waitrose', 5.98, '5 Dec', WA + ': WR SALMON FILLETS 5.98');
rec(18293, 'waitrose', 3.19, '5 Dec', WA + ': WR STRAWBS 230G 3.19');
rec(7076, 'waitrose', 2.78, '5 Dec', WA + ': WR PLADY APPLES 6S 2.78');
rec(85, 'waitrose', 0.47, '5 Dec', WA + ': WR LEMON 2 @ 0.47');
rec(16009, 'waitrose', 1.57, '5 Dec', WA + ': WR AB CROISSANT 1.57');
rec(18398, 'waitrose', 2.32, '5 Dec', WA + ': WR PR AVOCADOS 2.32');
rec(7617, 'waitrose', 2.90, '5 Dec', WA + ': WR FINE ASPAR 100G 2.90');
rec(9618, 'waitrose', 1.28, '5 Dec', WA + ': FAIRTRADE BANANAS 1.28/kg');
rec(14203, 'waitrose', 7.83, '5 Dec', WA + ': WR LARGE WHL CHICKEN 7.83');
addNote(888, WA + ': WR ESS SINGLE CREAM 1.11 (not applied, pack size may differ from the 1.63 row)');
gloss.push('Waitrose,ALTA ITALIA P/GRIGIO,15666,', 'Waitrose,OATLY OAT DRINK BARI,1210,', 'Waitrose,WR LEMON,85,each');
// ---- Waitrose St Helier 334 scan & go 5 Dec 20:14
const WB = 'Waitrose branch: St Helier 334, scan & go (receipt 5 Dec 20:14)';
rec(14163, 'waitrose', 3.89, '5 Dec', WB + ': WR BREADED HAM 6SLI 3.89 x2');
rec(18478, 'waitrose', 5.18, '5 Dec', WB + ': WR ESS XMAT CHEDDAR 5.18');
rec(13375, 'waitrose', 3.57, '5 Dec', WB + ': JARLSBERG ORIGINAL 3.57');
rec(430, 'waitrose', 1.65, '5 Dec', WB + ': JD 1% FAT MILK 1.65 x3');
rec(7086, 'waitrose', 2.27, '5 Dec', WB + ': JASONS WHITE ROLLS 2.27');
rec(13749, 'waitrose', 2.93, '5 Dec', WB + ': SHLOER RED GRAPE 2.93 x4');
gloss.push('Waitrose,WR BREADED HAM 6SLI,14163,6 slices', 'Waitrose,SHLOER RED GRAPE,13749,750ml');
const NEWROWS = [
  ['ms', 'MARIS PIPER 2', 2.70, 'M&S Maris Piper Potatoes 2kg', '🥦 Fruit & Veg', '🥔', MS, '6 Dec'],
  ['waitrose', 'BELVOIR ELDERFLOWER', 2.50, 'Belvoir Elderflower (as printed BELVOIR ELDERFLOWER, size not confirmed)', '🥤 Drinks', '🥤', WA, '5 Dec'],
  ['waitrose', 'ANDREX SENS WIPES', 1.10, 'Andrex Sensitive Hygiene Wipes (as printed ANDREX SENS WIPES, single pack, size not confirmed)', '🧹 Household', '🧻', WA, '5 Dec'],
  ['waitrose', 'WR ESS COTTON BUDS', 0.80, 'Waitrose Essential Cotton Buds (as printed WR ESS COTTON BUDS, size not confirmed)', '💊 Health & Beauty', '🧴', WA, '5 Dec'],
  ['waitrose', 'WR CI UNSMKD PANCETT', 3.72, "Waitrose Cooks' Ingredients Unsmoked Pancetta (as printed WR CI UNSMKD PANCETT, size not confirmed)", '🥩 Meat & Fish', '🥓', WA, '5 Dec'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [store, till, price, name, cat, icon, where, date] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === store ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"' + date + '"}, // ' + where + ': ' + till + ' ' + price.toFixed(2));
  gloss.push((store === 'ms' ? 'M&S' : 'Waitrose') + ',' + till + ',' + id + ',');
  id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
