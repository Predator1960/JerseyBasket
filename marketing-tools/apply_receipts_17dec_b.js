// 17 Dec 2026 (catalogue only): M&S King Street 17 Dec, Morrisons Five Oaks 17 Dec, Waitrose St Helier 334 16 Dec, Co-op Millennium Park 12 Dec, Co-op Trinity 14 Dec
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
  ms: ['ms', '17 Dec', 'M&S branch: King Street St Helier (receipt 17 Dec 11:54)'],
  mo: ['morrisons', '17 Dec', 'Morrisons Five Oaks (receipt sent 17 Dec, 11:57, date cut off)'],
  wr: ['waitrose', '16 Dec', 'Waitrose branch: St Helier 334 (receipt 16 Dec 13:33)'],
  cm: ['coop', '12 Dec', 'Co-op Millennium Park (receipt 12 Dec 10:19)'],
  ct: ['coop', '14 Dec', 'Co-op Trinity (receipt 14 Dec 10:58)'],
};
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push({ ms: 'M&S', mo: 'Morrisons', wr: 'Waitrose', cm: 'Co-op', ct: 'Co-op' }[b] + ',' + till + ',' + id + ',');
// M&S
R('ms', 430, 1.65, 'CI 1 LTR 1% F');
// Morrisons
R('mo', 430, 1.64, 'JERSEY DAIRY 1% FAT MILK');
R('mo', 18203, 2.40, 'MORRISONS MULTI KITCHEN TOWEL');
// Waitrose
[[7539,1.11,'WR ESS LARGE POTS 4S','was £0.99'],[7528,1.34,"WR CHESTNUT M'ROOMS"],[15980,4.53,'WR WILTSHIRE HAM','2 x, 2 for £6.50 offer'],
 [18416,4.99,'WR THICK SMK BACON','2 x, 2 for £6.50 offer; was £4.93'],[14234,4.60,'WR PORK APP SAUSAGES','2 x, 2 for £6 offer'],
 [18417,4.71,'WR BBQ CHICK PIZZA','was £6.33'],[14540,2.15,'WR D/STYLE COLESLAW','was £2.03'],[13416,2.88,'WR ESS MASCARPONE','2 x'],
 [13375,2.85,'JARLSBERG ORIGINAL','was £3.57, size may differ'],[17942,3.17,'WR SMOKED CHEESE','Beechwood 150g assumed'],
 [7133,2.27,'JASONS TGR ROLLS 4S','was £1.40'],[430,1.65,'JD 1% FAT MILK','3 x'],[18483,2.15,'WR CI DICED ONIONS','2 x'],
 [18698,2.15,'WR MASHED POTATO'],[7267,2.56,'WR DOUBLE CHOC MUFFI','4 pack assumed; was £2.00'],[18703,0.90,'WR ESS THICK BLEACH','2 x'],
 [838,1.98,'FAIRY HDW ORIG 520ML']].forEach(([i,p,t,x]) => R('wr',i,p,t,x));
G('wr','WR PORK APP SAUSAGES',14234); G('wr','WR ESS MASCARPONE',13416); G('wr','WR SMOKED CHEESE',17942); G('wr','JASONS TGR ROLLS 4S',7133);
G('wr','WR DOUBLE CHOC MUFFI',7267); G('wr','FAIRY HDW ORIG 520ML',838);
// Co-op Millennium Park 12 Dec
[[2990,3.55,'Cp 2 Brd Hdk Fillets'],[2992,6.55,'Cath City Mat Chd'],[3513,2.80,'Cp Garlic Cbtta Stck','was £2.95'],[5411,2.65,'Cp Quilt Bthrm Tiss'],
 [430,1.64,'Jersey Dairy 1% F','2 x'],[2913,1.75,'Db Lt Cm 270Ml','Elmlea Double Light assumed'],[3210,1.40,'Jersey Cauliflower E'],
 [5529,4.05,'Toh Italian Coffee'],[3552,4.30,'Cp Lasagne 400G','beef assumed'],[11940,1.45,'Crf Madeleines Recip'],[10404,2.15,'Cp Tiger Bloomer'],
 [3157,0.68,'Cp Carrots','was £0.65'],[10774,0.70,'Cp S/R Wht Flour'],[3826,2.10,'Cp Crinkle Cut Chips'],[3894,0.95,'Cp Evap Milk','2 x'],
 [3008,3.10,'D Act Rhub 4X115g'],[4103,1.35,'T&G F/T G.Sgr','1kg assumed'],[2851,3.60,'Cp Irr Blueberries','2 x'],[919,1.30,'Cp Closed Cups']]
  .forEach(([i,p,t,x]) => R('cm',i,p,t,x));
G('cm','Cp 2 Brd Hdk Fillets',2990); G('cm','Cp Garlic Cbtta Stck',3513); G('cm','Toh Italian Coffee',5529); G('cm','D Act Rhub 4X115g',3008); G('cm','T&G F/T G.Sgr',4103); G('cm','Cp Irr Blueberries',2851);
// Co-op Trinity 14 Dec
R('ct', 3350, 0.95, 'Cp Swede'); R('ct', 5216, 1.45, 'Fairy Liquid Original', '320ml assumed');
R('cm', 4221, 1.30, 'Jcbs Tuc Cr 150G', 'was £2.00'); G('cm','Jcbs Tuc Cr 150G',4221);
// new rows
const NEW = [
  ['ms','B LATTE SACHE',4.95,'M&S Latte Sachets (as printed B LATTE SACHE, size not confirmed)','🥤 Drinks','☕'],
  ['ms','Bel Flkd Truf',10.00,'M&S Belgian Flaked Truffles (as printed Bel Flkd Truf, size not confirmed)','🍫 Confectionery','🍫'],
  ['ms','OCH SMKSAL BR',4.95,'M&S Smoked Salmon & Broccoli Quiche (as printed QCH SMKSAL BR, size not confirmed)','🥗 Deli & Salads','🥧'],
  ['ms','OCH LORRAINE',4.95,'M&S Quiche Lorraine (as printed QCH LORRAINE, size not confirmed)','🥗 Deli & Salads','🥧'],
  ['ms','BOURBON CREAM',0.60,'M&S Bourbon Creams (as printed BOURBON CREAM, size not confirmed)','🍫 Confectionery','🍪'],
  ['ms','LUX FRUITED L',3.10,'M&S Luxury Fruited Loaf (as printed LUX FRUITED L, size not confirmed)','🍞 Bread & Bakery','🍞'],
  ['mo','HARTLEYS JAM RASPBERRY',2.30,"Hartley's Raspberry Jam (as printed HARTLEYS JAM RASPBERRY, size not confirmed)",'🍝 Pantry','🍓'],
  ['mo','ALWAYS DAILIES LINER NORMAL',1.61,'Always Dailies Normal Liners (as printed ALWAYS DAILIES LINER NORMAL, pack size not confirmed)','💊 Health & Beauty','💊'],
  ['wr','WR PORK R/O SAUSAGES',4.60,'Waitrose Pork R/O Sausages (as printed WR PORK R/O SAUSAGES, R/O not confirmed, size not confirmed)','🥩 Meat & Fish','🌭'],
  ['wr','MILLERS PLUM DATE',3.68,"Miller's Plum & Date (as printed MILLERS PLUM DATE, product not confirmed)",'🍝 Pantry','🫙'],
  ['wr','WR BR GOATS CHEESE',2.88,"Waitrose British Goats' Cheese (as printed WR BR GOATS CHEESE, size not confirmed)",'🥛 Dairy & Eggs','🧀'],
  ['wr','NO1 BURFORD',7.72,'Waitrose No.1 Burford Brown Eggs (as printed NO1 BURFORD, pack size not confirmed)','🥛 Dairy & Eggs','🥚'],
  ['wr','WR WENSLEYDALE/CBERR',3.45,'Waitrose Wensleydale with Cranberries (as printed WR WENSLEYDALE/CBERR, size not confirmed)','🥛 Dairy & Eggs','🧀'],
  ['wr','LE RUSTIQUE BON BRIE',2.95,'Le Rustique Brie (as printed LE RUSTIQUE BON BRIE, size not confirmed)','🥛 Dairy & Eggs','🧀'],
  ['wr','WR CI BLND PEPR MILL',3.48,"Waitrose Cooks' Ingredients Blended Peppercorn Mill (as printed WR CI BLND PEPR MILL)",'🍝 Pantry','🧂'],
  ['wr','BILL DEMERARA CN SGR',2.83,"Billington's Demerara Cane Sugar (as printed BILL DEMERARA CN SGR, size not confirmed)",'🍝 Pantry','🍬'],
  ['cm','Vienna Bakery Gros P',2.55,'Vienna Bakery Gros Pain (as printed Vienna Bakery Gros P, size not confirmed)','🍞 Bread & Bakery','🥖'],
  ['cm','Oxo Rsalt Beef Stock',1.84,'Oxo Reduced Salt Beef Stock Cubes (as printed Oxo Rsalt Beef Stock, size not confirmed)','🍝 Pantry','🍲'],
  ['cm','Tetley Teabags',2.63,'Tetley Tea Bags (as printed Tetley Teabags, pack size not confirmed)','🥤 Drinks','🍵'],
  ['cm','Nescafe Original',3.68,'Nescafé Original Instant Coffee (as printed Nescafe Original, size not confirmed)','🥤 Drinks','☕'],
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
