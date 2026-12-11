// Unnamed receipt sent in the app 11 Dec 2026 (catalogue only): Waitrose St Saviour 332 scan & go, 11 Dec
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
const WS = 'Waitrose branch: St Saviour 332, scan & go (receipt 11 Dec)';
const W = (id, p, till, extra) => rec(id, 'waitrose', p, '11 Dec', WS + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
W(16031, 0.76, 'CI GARLIC', 'was £0.58');
W(15890, 9.22, 'WR XL WHOLE CHICKEN', 'sold by weight, price is for this bird');
W(7562, 2.09, 'WR ESS DOUBLE CREAM', '2 x');
W(1201, 2.58, 'J/D BUTTER UNSALTED', '2 x');
W(430, 1.65, 'JD 1% FAT MILK', '2 x');
W(11975, 2.35, 'DR O DRK CHOC CHUNKS');
W(4848, 2.35, 'DR OETKER WHITE CHOC', 'bar vs chips not confirmed from till text');
W(18405, 2.21, 'WR TERIYAKI SAUCE', 'was WR TERIYAKI SCE 1.57 on 14 Nov; may be a different size');
W(7993, 1.40, 'WR RICE NOODLES', 'was £1.50 on 2 Aug');
W(896, 2.21, 'CARNTN CONDENSE MILK', '2 x');
W(11151, 2.55, 'MERIDIAN PNUT BUTTER', 'two Meridian lines at 2.55 with different till text; which is crunchy vs smooth not shown');
W(11186, 2.55, 'MERIDIAN PEANUT BUTR', 'two Meridian lines at 2.55 with different till text; which is crunchy vs smooth not shown');
W(4249, 1.96, 'MCVITIES GINGER NUTS');
W(7745, 1.86, 'MCVITIES DIGESTIVE');
W(13749, 2.93, 'SHLOER GRAPE', '2 x, Shloer 2 for £4 offer, end date not shown; till text does not say red or white');
W(7666, 2.25, 'CADBURY DAIRY MILK', 'size inferred from price');
W(15010, 1.74, 'CI THAI CHILLIES MIX');
const NEWROWS = [
  ['ESS PB SMOOTH', 2.07, 'Waitrose Essential Smooth Peanut Butter (as printed ESS PB SMOOTH, size not confirmed)', '🍝 Pantry', '🥜'],
  ["LYLE'S GOLDEN SYRUP", 3.19, "Lyle's Golden Syrup (as printed LYLE'S GOLDEN SYRUP, size not confirmed)", '🍝 Pantry', '🍯'],
  ['WR CI ROSEMARY', 1.05, "Waitrose Cooks' Ingredients Rosemary (as printed WR CI ROSEMARY, size not confirmed)", '🥦 Fruit & Veg', '🌿'],
  ['CI SCOTCH B CHILLIES', 1.74, "Waitrose Cooks' Ingredients Scotch Bonnet Chillies (as printed CI SCOTCH B CHILLIES, size not confirmed)", '🥦 Fruit & Veg', '🌶️'],
  ['WR AVO OIL', 4.64, 'Waitrose Avocado Oil (as printed WR AVO OIL, size not confirmed)', '🍝 Pantry', '🥑'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [till, price, name, cat, icon] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === 'waitrose' ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"11 Dec"}, // ' + WS + ': ' + till + ' ' + price.toFixed(2));
  gloss.push('Waitrose,' + till + ',' + id + ',');
  id++;
}
[['CI GARLIC',16031],['DR O DRK CHOC CHUNKS',11975],['DR OETKER WHITE CHOC',4848],['WR TERIYAKI SAUCE',18405],['WR RICE NOODLES',7993],['CARNTN CONDENSE MILK',896],['MERIDIAN PNUT BUTTER',11151],['MERIDIAN PEANUT BUTR',11186],['MCVITIES GINGER NUTS',4249],['SHLOER GRAPE',13749],['CADBURY DAIRY MILK',7666],['CI THAI CHILLIES MIX',15010],['J/D BUTTER UNSALTED',1201]].forEach(([t,i]) => gloss.push('Waitrose,' + t + ',' + i + ','));
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
