// 30 Nov: Sandra B (sent to Eamonn) - Waitrose Red Houses 30 Nov 14:35 (46 products; Imodium x2 not counted; reduced noodle, hake and sherry mince pies counted, not stored; Ellas Kitchen pouch, Nutella and pinot grigio prices unclear, counted, not stored)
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
const W = 'Waitrose branch: Red Houses 336 (Sandra B receipt 30 Nov 14:35)';
const R = (id, p, t) => rec(id, 'waitrose', p, '30 Nov', W + ': ' + t);
R(14690, 2.76, 'RYVITA SOUR CREAM 2.76');
R(16063, 3.20, 'TWNGS SBLEND MTABLSM 3.20');
R(15701, 11.20, 'NORTON COLECCION 11.20 (grape not printed; Malbec assumed)');
R(18559, 1.99, 'PICCOLO YOG BLUE BAN 1.99');
R(15103, 2.67, 'OPIES CORNICHONS 2.67');
R(15626, 3.13, 'HAWKSTONE CIDER 3.13 (x4)');
R(13559, 1.64, 'CAWSTON RHUBARB 1.64');
R(18293, 3.19, 'WR STRAWBS 230G 3.19');
R(18823, 3.96, 'LENOR SA FAB CON 3.96');
R(18726, 2.90, 'WR MINCEMEAT 2.90');
R(4187, 2.85, 'BRANSTON ORIG PICKLE 2.85');
R(18034, 1.10, 'WR TOM PUREE TUBE 1.10');
R(16111, 14.00, 'BAILEYS 14.00');
R(2582, 3.57, 'HELLMANNS LIGHT MAYO 3.57');
R(4205, 4.10, 'HP SAUCE 4.10 (size not printed; 600g assumed from price)');
R(7738, 4.58, 'WR SOFT PRUNES 4.58 (size not printed)');
addNote(18294, W + ': NO1 SCHERRY MPIES 1.15 (reduced, price not changed)');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const P = { coop:0, morrisons:0, ms:0, waitrose:0, iceland:0, alliance:0 };
const NC = ', size not confirmed)';
function add(name, cat, icon, price, note) {
  const pr = { ...P, waitrose: price };
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{' + Object.keys(P).map(s => s + ':' + pr[s]).join(',') + '}, upd:"30 Nov"}, // ' + W + ': ' + note);
  console.log(nid, name, price); nid++;
}
add('Domestos Pine Bleach 1L (as printed DOMESTOS PINE 1L)', '🧹 Household', '🧴', 1.75, 'DOMESTOS PINE 1L 1.75 (x2)');
add('Hawkstone Lager multipack (as printed HAWKSTONE LAGER at 8.60, pack size not confirmed)', '🍷 Wine & Beer', '🍺', 8.60, 'HAWKSTONE LAGER 8.60');
add('Waitrose Wide Foil 10m (as printed WR 10M WIDE FOIL)', '🧹 Household', '🧻', 3.78, 'WR 10M WIDE FOIL 3.78');
add('Fairy The Big One (as printed FAIRY THE BIG ONE at 7.45, pack size not confirmed)', '🧺 Laundry', '🧺', 7.45, 'FAIRY THE BIG ONE 7.45');
add('Waitrose Raspberries, smaller pack (as printed WR RASPBERRIES at 2.90' + NC, '🥦 Fruit & Veg', '🍓', 2.90, 'WR RASPBERRIES 2.90 (row 18409 is 4.35)');
add('Waitrose No.1 Golden Mince Pies (as printed NO1 GLDN MINCE PIES, pack size not confirmed)', '🥨 Snacks & Treats', '🥧', 4.64, 'NO1 GLDN MINCE PIES 4.64 (free on the receipt via an offer)');
add("Campbell's Chicken Soup (as printed CAMPBELLS CHICK SOUP" + NC, '🍝 Pantry', '🥫', 2.09, 'CAMPBELLS CHICK SOUP 2.09');
add('Richmond Meat Free Sausages (as printed RICHMOND MF SAUSAGES' + NC, '🧊 Frozen', '🌭', 2.64, 'RICHMOND MF SAUSAGES 2.64');
add('Baxters Carrot & Butterbean Soup (as printed BAXTERS C&B SOUP' + NC, '🍝 Pantry', '🥫', 1.82, 'BAXTERS C&B SOUP 1.82');
add('Smoked Salmon (as printed G/GLEN SMOKED SALMON, brand and size not confirmed)', '🥩 Meat & Fish', '🐟', 7.07, 'G/GLEN SMOKED SALMON 7.07');
add('Waitrose No.1 Belgian Chocolate Biscuits (as printed NO1 BELGIAN CHOC BIS' + NC, '🍪 Biscuits', '🍪', 6.40, 'NO1 BELGIAN CHOC BIS 6.40');
add('Cadbury Heroes Tin (as printed CAD HEROES TIN at 11.92' + NC, '🍫 Confectionery', '🍫', 11.92, 'CAD HEROES TIN 11.92');
add("Jacob's Cream Crackers (as printed JACOBS CREAM CRACKER at 1.79" + NC, '🍪 Biscuits', '🍘', 1.79, 'JACOBS CREAM CRACKER 1.79');
add('Kendamil Stage 3 (as printed KENDAMIL STAGE 3 at 1.49, product and size not confirmed)', '🍼 Baby & Child', '🍼', 1.49, 'KENDAMIL STAGE 3 1.49');
add('Waitrose Pickled Silverskin Onions (as printed WR PCK SLVRSKN ONION' + NC, '🍝 Pantry', '🧅', 1.86, 'WR PCK SLVRSKN ONION 1.86');
add('Heinz Beanz No Added Sugar, single can (as printed HEINZ BEANZ NAS at 1.16' + NC, '🍝 Pantry', '🥫', 1.16, 'HEINZ BEANZ NAS 1.16 (row 18379 is 1.63)');
add('Starbucks Caramel Macchiato chilled coffee (as printed STARBUCKS MACCHIATO' + NC, '🥤 Drinks', '☕', 2.67, 'STARBUCKS MACCHIATO 2.67');
add('Lotus Biscoff Spread (as printed LOTUS BISCOFF SPREAD' + NC, '🍝 Pantry', '🍯', 3.00, 'LOTUS BISCOFF SPREAD 3.00');
add('Philadelphia Light, small tub (as printed PHILADELPHIA LIGHT at 2.02' + NC, '🥛 Dairy & Eggs', '🧀', 2.02, 'PHILADELPHIA LIGHT 2.02 (row 1117 280g is 3.91)');
add("Waitrose Cooks' Ingredients Ground Ginger (as printed WR CI GROUND GINGER" + NC, '🍝 Pantry', '🫚', 2.09, 'WR CI GROUND GINGER 2.09 (Herbs/Spices 2 for 3.00)');
add("Waitrose Cooks' Ingredients Ground Cinnamon (as printed WR CI GRND CINNAMON" + NC, '🍝 Pantry', '🫙', 2.09, 'WR CI GRND CINNAMON 2.09 (Herbs/Spices 2 for 3.00)');
add('Waitrose Essential Sweet Piccalilli (as printed WR ESS S PICCALILLI' + NC, '🍝 Pantry', '🫙', 1.51, 'WR ESS S PICCALILLI 1.51');
add('Waitrose Less Salt Medium Cheddar (as printed WR LSS MED CHEDDAR' + NC, '🥛 Dairy & Eggs', '🧀', 4.03, 'WR LSS MED CHEDDAR 4.03');
add('Merchant Gourmet Mango & Lime Rice (as printed MG MANGO LIME RICE' + NC, '🍝 Pantry', '🍚', 1.75, 'MG MANGO LIME RICE 1.75');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('done');
