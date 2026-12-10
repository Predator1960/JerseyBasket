// Claire E receipts sent in the app 10 Dec 2026 (catalogue only): Co-op Millennium Park 4 Dec 10:28, Waitrose St Helier 10 Dec 14:06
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
const MP = 'Co-op branch: Millennium Park (Claire E receipt 4 Dec 10:28)';
const WS = 'Waitrose branch: St Helier 334 (Claire E receipt 10 Dec 14:06)';
const C = (id, p, till, extra) => rec(id, 'coop', p, '4 Dec', MP + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
const W = (id, p, till, extra) => rec(id, 'waitrose', p, '10 Dec', WS + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
// Co-op
C(5610, 8.90, 'NSCFE ORIGINAL 190G', 'members £5.75, end date not shown');
C(4902, 1.84, 'DLM BLGNS ST PST SCE', 'was £2.85 on 11 Nov, may be a promo; smooth vs original not certain from till text');
C(2060, 2.15, 'HZ VEG SP');
C(4917, 1.84, 'DLM LSGN CWP SCE 440', 'was £2.85 on 11 Nov, may be a promo');
C(5104, 2.15, 'HZ CRM/CHKN SP');
C(4930, 1.16, 'VT BR 2X125G', '2 x; was £1.55 on 11 Nov, may be a promo');
C(19018, 2.65, 'MCV MINI CHEDS XMAS');
C(2641, 1.64, 'JERSEY GREEN FAT R', '4 x');
C(8245, 2.65, 'ORGNL TWDGLTS');
C(896, 2.75, 'CONDENSED MILK', '2 x; offer £1.17 off each, end date not shown');
C(5084, 0.90, 'CP PASSATA');
C(2059, 2.15, 'HZ CRM/TOMATO SP');
C(2679, 1.65, 'CP STRAWB FLAV MILK');
C(3852, 3.15, 'CP VANILLA', 'till text only says vanilla; price matches the 900ml ice cream');
C(16084, 1.85, 'ARLA ST PCH 200G', '2 x; 200g pouch');
C(3108, 2.95, 'CP TWIN CHOC SPONGE');
C(3533, 2.85, 'CP CHSE & CHRZO TORT', 'was £2.60 on 11 Nov');
C(3314, 3.40, 'CP UNSMKD B BCN THCK');
C(9706, 1.55, 'MILKYBAR SLICE');
C(2949, 2.95, 'CP TST PUD 210G');
C(3557, 1.40, 'CP GARLIC BAGUETTE');
C(3451, 8.15, 'CP XL WHOLEBIRD', 'members £6.75, end date not shown');
C(3096, 2.40, 'CP TOMTO BASIL SAUCE');
C(874, 2.35, 'VIENNA FLOURY ROLLS');
C(2680, 1.50, 'CP 10 CHSE SNGLS');
C(2931, 2.95, 'CP BRTH ROST CHICKEN');
C(19016, 1.95, 'PEPERAMI ORIGINAL');
C(18892, 1.65, 'CO-OP WHITE PARISIAN');
C(2973, 1.85, 'CP BRUSSELS PATE', '2 x');
C(17000, 4.75, 'CELEBRATIONS POUCH', 'offer £1.10 off, end date not shown');
C(3685, 1.80, 'CP BAGUETTES', 'members £0.99, end date not shown');
C(4651, 1.80, 'CP DRY ROAST PEANUTS');
C(4288, 1.05, 'CP BOURBON CREAMS');
C(4872, 1.80, 'CP MLK CHOC CHIPS', '2 x');
C(4264, 1.31, 'MLAND CHOC CHIP COOK', 'was £2.00 on 11 Nov, may be a promo');
C(922, 1.04, 'CP WHITE POTATOES', 'was £1.40, may be a promo');
C(4650, 1.85, 'CO-OP SLTD PEANUTS');
C(4263, 1.31, 'MRYLND DBL CHC CKIES', 'was £2.00 on 11 Nov, may be a promo');
C(4836, 1.19, 'DR O. MUFFIN CS');
C(555, 1.25, 'CP WHT TSTIE LOAF', 'members £0.99, end date not shown');
C(3387, 2.10, 'CP F/RANGE EGGS', 'members £1.60, end date not shown');
// Waitrose
W(17980, 0.90, 'ESS PARSNIPS 500G', 'was £1.05');
W(14611, 0.80, 'WR ESS CARROTS', 'was £0.93');
W(13729, 1.59, 'WR ESS APPLE JUICE', '2 x');
W(666, 1.92, 'STORK BLOCK');
W(2641, 1.65, 'JDAIRY FAT RED MILK', '2 x');
W(7984, 2.03, 'WR PINK & WHT MARSHM', 'was £1.35 on 2 Aug');
W(15856, 2.03, 'WR ESS HOT CROSS BUN');
W(9495, 2.98, 'AFTER EIGHT 300G');
W(5376, 7.95, 'ENERGIZER LR44/A76 4');
// WR TEMPURA PRWNS 4.83 was a reduced item: not recorded
const NEWROWS = [
  ['coop', '4 Dec', MP, 'TTLY RESEAL T/BG', 4.73, 'Tetley Original Tea Bags resealable pack (as printed TTLY RESEAL T/BG, size not confirmed)', '🥤 Drinks', '🍵'],
  ['coop', '4 Dec', MP, 'NESQUIK SNCK DESSERT', 1.55, 'Nesquik Snack Dessert (as printed NESQUIK SNCK DESSERT, size not confirmed)', '🥛 Dairy & Eggs', '🍮'],
  ['coop', '4 Dec', MP, 'CP CKD BRIT BF', 3.40, 'Co-op Cooked British Beef slices (as printed CP CKD BRIT BF, size not confirmed)', '🥗 Deli & Salads', '🥩'],
  ['waitrose', '10 Dec', WS, 'WR LRG TRMD CAULIF', 2.44, 'Waitrose Large Trimmed Cauliflower (as printed WR LRG TRMD CAULIF)', '🥦 Fruit & Veg', '🥦'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [store, date, br, till, price, name, cat, icon] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === store ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"' + date + '"}, // ' + br + ': ' + till + ' ' + price.toFixed(2));
  gloss.push((store === 'coop' ? 'Co-op' : 'Waitrose') + ',' + till + ',' + id + ',');
  id++;
}
[['NSCFE ORIGINAL 190G',5610],['DLM BLGNS ST PST SCE',4902],['HZ VEG SP',2060],['DLM LSGN CWP SCE 440',4917],['HZ CRM/CHKN SP',5104],['VT BR 2X125G',4930],['CONDENSED MILK',896],['CP VANILLA',3852],['ARLA ST PCH 200G',16084],['CP TWIN CHOC SPONGE',3108],['CP CHSE & CHRZO TORT',3533],['CP UNSMKD B BCN THCK',3314],['MILKYBAR SLICE',9706],['CP TST PUD 210G',2949],['CP XL WHOLEBIRD',3451],['CP TOMTO BASIL SAUCE',3096],['CP BRTH ROST CHICKEN',2931],['CP BRUSSELS PATE',2973],['CELEBRATIONS POUCH',17000],['CP DRY ROAST PEANUTS',4651],['CP MLK CHOC CHIPS',4872],['MLAND CHOC CHIP COOK',4264],['MRYLND DBL CHC CKIES',4263],['DR O. MUFFIN CS',4836],['CP F/RANGE EGGS',3387]].forEach(([t,i]) => gloss.push('Co-op,' + t + ',' + i + ','));
[['WR LRG TRMD CAULIF',0],['STORK BLOCK',666],['WR PINK & WHT MARSHM',7984],['AFTER EIGHT 300G',9495],['ENERGIZER LR44/A76 4',5376]].filter(x=>x[1]).forEach(([t,i]) => gloss.push('Waitrose,' + t + ',' + i + ','));
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
