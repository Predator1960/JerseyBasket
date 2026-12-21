// 21 Dec 2026: app receipts (catalogue only): Waitrose St Helier 20 Dec 10:05, Waitrose St Helier Scan&Go (date cut off, sent 21 Dec), M&S St Peters 20 Dec 09:03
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
  wa: ['waitrose', '20 Dec', 'Waitrose branch: St Helier 334 (app receipt 20 Dec 10:05)'],
  wb: ['waitrose', '20 Dec', 'Waitrose branch: St Helier 334 Scan&Go (app receipt, date cut off in photo, sent 21 Dec)'],
  ms: ['ms', '20 Dec', 'M&S branch: St Peters (app receipt 20 Dec 09:03)'],
};
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push({ wa: 'Waitrose', wb: 'Waitrose', ms: 'M&S' }[b] + ',' + till + ',' + id + ',');
const RG = (b, id, p, till, extra) => { R(b, id, p, till, extra); G(b, till, id); };
const N = (b, id, p, till, extra) => { const [, , n] = B[b]; addNote(id, n + ': ' + till + ' ' + p.toFixed(2) + ' (' + extra + ', price not changed)'); };
// Waitrose St Helier 20 Dec 10:05 (herbs 2 for £3 offer)
N('wa', 15890, 8.32, 'WR XL WHOLE CHICKEN', 'sold by weight');
N('wa', 9618, 0.89, 'FAIRTRADE BANANAS', 'likely loose by weight');
RG('wa', 19028, 2.09, 'WR CI ROSEMARY', 'herbs and spices 2 for £3');
RG('wa', 14619, 2.09, 'WR CI THYME', 'herbs and spices 2 for £3; Cooks Ingredients jar assumed');
RG('wa', 16005, 2.09, 'WR CI SAGE', 'herbs and spices 2 for £3');
RG('wa', 18491, 2.09, 'WR CI BASIL', 'herbs and spices 2 for £3');
// Waitrose St Helier Scan&Go
RG('wb', 14611, 0.40, 'WR ESS CARROTS', 'Christmas veg offer price');
RG('wb', 18834, 1.28, 'WR TOMATOES');
RG('wb', 7675, 1.74, 'ESS FR WHITE EGGS', '2 x');
RG('wb', 8175, 2.61, 'WR D/S CHSE COLESLAW', 'was £2.56');
RG('wb', 18478, 5.18, 'WR ESS XMAT CHEDDAR');
RG('wb', 13380, 2.90, 'NO.1 CAVE ROQUEFORT', 'size not confirmed');
RG('wb', 17847, 1.86, 'WR RTR PUFF PASTRY', '2 x');
RG('wb', 430, 1.65, 'JD 1% FAT MILK', '2 x');
RG('wb', 450, 2.09, 'WR ESS DOUBLE CREAM', 'was £1.51, size not confirmed');
RG('wb', 15199, 4.06, 'WR TRIPLE CHIPS', 'was £3.24');
RG('wb', 18824, 1.74, 'WR ESS CRANBERRY SCE', '2 x');
RG('wb', 4106, 3.08, 'TLYLE ICING SUGAR');
// M&S St Peters (2 for £6.83 sausages, 3 for £6.30 fruit)
RG('ms', 64, 4.95, '12 CHIPOLATAS', '2 for £6.83 offer');
RG('ms', 430, 1.65, 'CI 1 LTR 1% F', '3 x');
RG('ms', 91, 3.10, 'RED GRAPE', '3 for £6.30 offer');
RG('ms', 18336, 3.20, 'EASYPEEL FAMI', '3 for £6.30 offer');
RG('ms', 90, 3.10, 'WHITE GRAPE', '3 for £6.30 offer');
const NEW = [
  ['wa','WR ESS CORNFLAKES',1.61,'Waitrose Essential Cornflakes (as printed WR ESS CORNFLAKES, size not confirmed)','🍝 Pantry','🥣'],
  ['wb','WR MUSH BAC MASC PIZ',4.71,'Waitrose Mushroom, Bacon & Mascarpone Pizza (as printed WR MUSH BAC MASC PIZ, size not confirmed)','🧊 Frozen','🍕'],
  ['wb','WR FRENCH MILD BRIE',2.13,'Waitrose French Mild Brie (as printed WR FRENCH MILD BRIE, size not confirmed)','🥛 Dairy & Eggs','🧀'],
  ['wb','WR BRWN BASMATI RICE',0.87,'Waitrose Brown Basmati Rice (as printed WR BRWN BASMATI RICE, size not confirmed)','🍝 Pantry','🍚'],
  ['wb','BLLNGTN LGHT MUSCVDO',2.73,"Billington's Light Muscovado Sugar (as printed BLLNGTN LGHT MUSCVDO, size not confirmed)",'🍝 Pantry','🍯'],
  ['wb','WR SOFFRITTO MIX',2.15,'Waitrose Soffritto Mix (as printed WR SOFFRITTO MIX, size not confirmed)','🥦 Fruit & Veg','🥕'],
  ['ms','O/B CUMBERLAN',4.95,'M&S Outdoor Bred Cumberland Sausages (as printed O/B CUMBERLAN, size not confirmed)','🥩 Meat & Fish','🌭'],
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
