// Co-op receipts sent 8 Dec 2026 (catalogue only): Millennium Park 4 Dec 16:48, Five Oaks 8 Dec 10:55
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
const MP = 'Co-op branch: Millennium Park (receipt 4 Dec 16:48)';
const FO = 'Co-op branch: Five Oaks (receipt 8 Dec 10:55)';
const C = (id, p, till, extra) => rec(id, 'coop', p, '4 Dec', MP + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
C(5192, 2.20, 'CIF OCEAN FLR CLNR');
C(3815, 3.89, 'CRISPY FRENCH FRIES');
C(12838, 4.95, 'FNTA OR Z 8X330ML');
C(5646, 3.70, '7UP ZERO 8PK');
C(7658, 1.00, 'CP FB STILL 2LTR');
C(8041, 5.80, 'COCA-COLAZEROSUGAR', 'members £2.90 off the 8pk, end date not shown; was £3.65 on 26 Nov');
C(15857, 1.25, 'ROBINSONS DC O&P');
C(5401, 3.40, 'ULTMT QLTS 4 620SHTS');
C(3966, 1.65, 'KG NDLE CRRY 114G', '3 x');
C(561, 2.10, 'MAMMOTH REFUSE SAC');
C(8035, 2.55, 'CP ORNG J SMTH 1LTR');
C(4618, 1.60, 'PRINGLES ORIGINAL', 'was £2.65 on 26 Nov, may be a promo');
C(2641, 1.64, 'JERSEY GREEN FAT R', '2 x');
C(15950, 2.65, 'FLAME GRILLED STEAK', 'was £1.73 on 6 Nov, size may differ');
C(10120, 1.80, 'KP RANCHEROS 100G');
C(901, 1.94, 'HULA HOOPS FAMILY');
C(4509, 2.85, 'CADBURY TWIRL BITES');
C(4223, 2.95, 'MCVT MLK CHC DIGESTV');
C(4251, 2.95, 'MCV DRK CHOC DGSTV');
C(8032, 2.80, 'RCE KRSPS SQURS CHC');
C(10670, 1.75, 'CP ALL PURPSE CLOTHS');
C(4637, 1.95, 'POMBEAR ORIGINAL');
C(926, 1.84, 'WOTSITS GIANTS SPICY', 'was £2.65 on 14 Nov, may be a promo');
C(8127, 2.79, 'SURE FW AP PURE', 'was £2.10 on 21 Nov');
C(4684, 1.60, 'PRNGL SOUR CREM&ONIN', 'was £2.65 on 21 Nov, may be a promo');
C(18500, 3.15, 'KLY RSPH CHCKE I/CRM');
C(4560, 2.50, 'CDM DAIM #');
C(4562, 2.50, 'CADBURY FRUIT & NUT');
C(10260, 0.55, 'CAD INSTNT SACHET');
C(18798, 2.75, 'FRDG R ROST CHCKN BT');
C(5156, 3.35, 'CO-OP CORNED BEEF', 'was £4.45 on 26 Nov');
C(5074, 0.70, 'CP BAKED BEANS');
C(15853, 2.99, 'CP CHS COLESLAW');
C(18799, 6.50, 'CP BEEF STEAK MINCE');
C(3605, 6.75, 'CP DICED CSSRLE STK');
C(15850, 1.00, 'CDBURY TWNPT BTN', '2 x');
C(8562, 4.55, 'GVSCON DOUBLE ACTION');
C(2680, 1.50, 'CP 10 CHSE SNGLS');
C(4495, 1.19, 'SKITTLES FLAVOUR');
C(10404, 2.15, 'CP TIGER BLOOMER');
C(15956, 1.39, 'CP FRSH SGL CRM');
C(556, 1.89, 'CP CHEESE BAPS 4S');
C(15964, 2.65, 'VIENNA LG HAM ROLL');
C(912, 1.05, 'MULLER CR CNR BN CH', '3 x');
C(3386, 2.20, 'CP F/RNGE EGGS');
C(1094, 1.75, 'WARB WHT/W.MEAL');
C(3685, 1.80, 'CP BAGUETTES', '2 x');
C(2725, 2.80, 'CP NAW BREADED HAM', '2 x');
C(4474, 1.55, 'LINDT CHOC');
C(4588, 1.60, 'MARS DUO 69G');
C(915, 1.05, 'KITKAT CHNK PEANUT B');
C(3736, 4.35, 'C/BURY R/BERRY ROLLS');
C(10609, 2.20, 'CP SALTED BTR 250G');
C(9615, 1.60, 'CP MINCE PIES');
C(10521, 3.15, 'RICHM 8 THCK SAUSAGE');
C(3018, 2.85, 'RCHMND S/LESS SAUS');
C(2812, 2.95, 'CP IR EASY PEELERS');
C(3542, 4.30, 'CP SPGTTI CRBNRA');
C(3433, 4.72, 'CP HT CHRNCH MNI FLT', 'read as Hot & Spicy mini fillets, same price');
C(5084, 0.90, 'CP PASSATA');
C(2645, 1.90, 'CP TOFFEE SUNDAE');
C(2822, 3.65, 'COOP DPHN PTS 400G');
C(3611, 5.61, 'CP BEEF MEDALLIONS');
C(5137, 0.90, 'CP TOMATO PUREE');
C(7667, 3.00, 'CP BRIT MILD CHDR GR', 'was £3.40 on 7 Nov');
C(12706, 2.10, 'MNSTR ENGRY ULT ROSA', '2 x');
C(3359, 0.26, 'CP F/T BANANAS', '6 x');
const D = (id, p, till) => rec(id, 'coop', p, '8 Dec', FO + ': ' + till + ' ' + p.toFixed(2));
D(2641, 1.64, 'JERSEY GREEN FAT R');
D(14430, 1.85, 'NOMADIC CHC/OATS YOG');
D(10609, 2.20, 'CP SALTED BTR 250G');
D(3678, 2.69, 'CP BTTR PAIN AU CHC');
D(1094, 1.75, 'WARB WHT/W.MEAL');
const NEWROWS = [
  // LCZADE 0 PNK LMNDE 1.30 went on existing row 9656 by hand (near-duplicate guard)
  ['PERSIL BIO LIQUID', 4.75, 'Persil Bio Liquid (as printed PERSIL BIO LIQUID, size not confirmed)', '🧹 Household', '🧺'],
  ['PEPERAMI ORIGINAL', 1.95, 'Peperami Original (as printed PEPERAMI ORIGINAL, size not confirmed)', '🥨 Snacks & Treats', '🌭'],
  ['CP FRSH CRM CHOC ECLR', 1.60, 'Co-op Fresh Cream Chocolate Eclair (as printed CP FRSH CRM CHOC ECLR, size not confirmed)', '🍞 Bread & Bakery', '🍰'],
  ['MCV MINI CHEDS XMAS', 2.65, 'Mini Cheddars Christmas pack (as printed MCV MINI CHEDS XMAS, size not confirmed)', '🥨 Snacks & Treats', '🧀'],
  ['CP MILLNRE MIN BITE', 2.30, 'Co-op Millionaire Mini Bites (as printed CP MILLNRE MIN BITE, size not confirmed)', '🍞 Bread & Bakery', '🍫'],
  ['SCHWZ RECIPE MIX', 0.79, 'Schwartz Recipe Mix (as printed SCHWZ RECIPE MIX, flavour not confirmed)', '🍝 Pantry', '🧂'],
  ['OXO CHKN CUBES', 1.84, 'Oxo Chicken Stock Cubes (as printed OXO CHKN CUBES, size not confirmed)', '🍝 Pantry', '🧂'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [till, price, name, cat, icon] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === 'coop' ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"4 Dec"}, // ' + MP + ': ' + till + ' ' + price.toFixed(2));
  gloss.push('Co-op,' + till + ',' + id + ',');
  id++;
}
// glossary lines for matches the lookup didn't already know (or knew wrongly)
[['CIF OCEAN FLR CLNR',5192],['ULTMT QLTS 4 620SHTS',5401],['MAMMOTH REFUSE SAC',561],['HULA HOOPS FAMILY',901],['CADBURY TWIRL BITES',4509],['MCVT MLK CHC DIGESTV',4223],['MCV DRK CHOC DGSTV',4251],['CP ALL PURPSE CLOTHS',10670],['POMBEAR ORIGINAL',4637],['WOTSITS GIANTS SPICY',926],['CAD INSTNT SACHET',10260],['CP DICED CSSRLE STK',3605],['GVSCON DOUBLE ACTION',8562],['SKITTLES FLAVOUR',4495],['CP BAGUETTES',3685],['MARS DUO 69G',4588],['KITKAT CHNK PEANUT B',915],['RCHMND S/LESS SAUS',3018],['CP IR EASY PEELERS',2812],['CP SPGTTI CRBNRA',3542],['CP HT CHRNCH MNI FLT',3433],['CP PASSATA',5084],['CP BEEF MEDALLIONS',3611],['CP TOMATO PUREE',5137],['CP BRIT MILD CHDR GR',7667],['MNSTR ENGRY ULT ROSA',12706],['NOMADIC CHC/OATS YOG',14430],['KLY RSPH CHCKE I/CRM',18500]].forEach(([t,i]) => gloss.push('Co-op,' + t + ',' + i + ','));
fs.writeFileSync(f, lines.join('\n'), 'utf8');
let g0 = fs.readFileSync(fsG, 'utf8');
// fix glossary entries that pointed at the wrong size
g0 = g0.replace(/^Co-op,ROBINSONS DC O&P,18249,.*$/mi, 'Co-op,Robinsons Dc O&P,15857,corrected from 18249 (1.25 = 1L)').replace(/^Co-op,CDM DAIM #,15966,.*$/mi, 'Co-op,Cdm Daim #,4560,120g at 2.50').replace(/^Co-op,CADBURY FRUIT & NUT,15965,.*$/mi, 'Co-op,Cadbury Fruit & Nut,4562,110g at 2.50');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
