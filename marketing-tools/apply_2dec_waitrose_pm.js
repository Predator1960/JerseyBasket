// 2 Dec: Waitrose St Helier 334, 2 Dec 15:49 (28 items, Scan&Go), catalogue only (competition closed)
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
const WS = 'Waitrose branch: St Helier 334 (receipt 2 Dec 15:49)';
const R = (id, p, t) => rec(id, 'waitrose', p, '2 Dec', WS + ': ' + t);
R(510, 3.08, 'ALBERT BART BAKE POT 3.08');
R(7528, 1.34, "WR CHESTNUT M'ROOMS 1.34");
R(7565, 0.93, 'ESS GREEN CELERY 0.93');
R(7520, 2.44, 'WR SWEET PEPPERS 2.44');
R(15980, 4.53, 'WR WILTSHIRE HAM 4.53 (x2, CookMeat 2 for 6.50)');
addNote(15890, WS + ': WR XL WHOLE CHICKEN 8.75 (by weight, price not changed)');
R(18417, 6.33, 'WR BBQ CHICK PIZZA 6.33');
R(14540, 2.03, 'WR D/STYLE COLESLAW 2.03');
R(13400, 1.73, 'WR ESS SOFT CHEESE 1.73');
R(430, 1.65, 'JD 1% FAT MILK 1.65 (x2)');
R(7675, 1.74, 'ESS FR WHITE EGGS 1.74 (x2)');
R(18482, 3.08, 'WR CI CHOPPED GINGER 3.08 (x2, Herbs/Spice 2 for 3)');
R(7733, 1.57, 'WR ESS TARTARE SAUCE 1.57');
R(14824, 1.61, 'WR ESS SPAGHETTI 1.61');
R(7862, 3.17, 'KLGS CORNFLAKES 3.17 (pack size not printed)');
R(10547, 4.37, 'MR MUSCLE OVEN CLEAN 4.37 (printed WR MUSCLE OVEN CLEAN, line partly hidden; price from receipt total)');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const P = { coop:0, morrisons:0, ms:0, waitrose:0, iceland:0, alliance:0 };
const NC = ', size not confirmed)';
const out = [];
function add(till, name, cat, icon, price) {
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{' + Object.keys(P).map(s => s + ':' + (s === 'waitrose' ? price : 0)).join(',') + '}, upd:"2 Dec"}, // ' + WS + ': ' + till + ' ' + price.toFixed(2));
  out.push([till, nid]); nid++;
}
add('CI WHITE BREADCRUMBS', "Waitrose Cooks' Ingredients White Breadcrumbs (as printed CI WHITE BREADCRUMBS" + NC, '🍝 Pantry', '🍞', 2.09);
add("YOUNG'S JUMBO SCAMPI", "Young's Jumbo Scampi (as printed YOUNG'S JUMBO SCAMPI" + NC, '🧊 Frozen', '🍤', 5.20);
add('MAYBAS SPORTSMIX', 'Maynards Bassetts Sports Mix (as printed MAYBAS SPORTSMIX at 1.00' + NC, '🍫 Confectionery', '🍬', 1.00);
add('PANDA LIQUORICE BARS', 'Panda Liquorice Bars (as printed PANDA LIQUORICE BARS, pack size not confirmed)', '🍫 Confectionery', '🍬', 1.84);
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g = out.map(([t, id]) => 'Waitrose,' + t + ',' + id + ',').concat([
  'Waitrose,ALBERT BART BAKE POT,510,', 'Waitrose,WR SWEET PEPPERS,7520,3 pack', 'Waitrose,WR D/STYLE COLESLAW,14540,',
  'Waitrose,WR ESS SOFT CHEESE,13400,', 'Waitrose,WR ESS SPAGHETTI,14824,', 'Waitrose,WR MUSCLE OVEN CLEAN,10547,Mr Muscle']);
fs.appendFileSync(require('path').resolve(__dirname, 'receipt_glossary.csv'), g.join('\n') + '\n');
console.log('new rows', out.map(o => o[1]).join(','));
