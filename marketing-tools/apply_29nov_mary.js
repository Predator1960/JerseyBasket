// 29 Nov: Mary C - M&S School Road 29 Nov 12:27 (26 products)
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
const MC = 'M&S branch: School Road St Clement (Mary C receipt 29 Nov 12:27)';
const R = (id, p, t) => rec(id, 'ms', p, '29 Nov', MC + ': ' + t);
R(18516, 17.50, 'ROSSOPUGL POU 17.50');
R(18328, 1.65, 'PLUM HOIS SAU 1.65');
R(454, 1.65, 'JE Whole Milk 1.65');
R(18691, 1.25, '4 LGE WHITE B 1.25');
R(18266, 2.45, 'MOZZA COWS 12 2.45');
R(114, 1.45, 'COURGETTES 1.45 (pack size not printed)');
R(115, 1.25, 'AUBERGINE 1.25');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const P = { coop:0, morrisons:0, ms:0, waitrose:0, iceland:0, alliance:0 };
const NC = ', size not confirmed)';
function add(name, cat, icon, price, note) {
  const pr = { ...P, ms: price };
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{' + Object.keys(P).map(s => s + ':' + pr[s]).join(',') + '}, upd:"29 Nov"}, // ' + MC + ': ' + note);
  console.log(nid, name, price); nid++;
}
add('M&S Mushroom Stir Fry (as printed MUSHROOM S/FR' + NC, '🥦 Fruit & Veg', '🍄', 3.20, 'MUSHROOM S/FR 3.20 (code 00659741)');
add('M&S British Beef Strips (as printed BR BEEF STRIP' + NC, '🥩 Meat & Fish', '🥩', 6.80, 'BR BEEF STRIP 6.80 (code 00911368)');
add('M&S High Protein Lentils (as printed HIGH PR LENT' + NC, '🍝 Pantry', '🫘', 2.15, 'HIGH PR LENT 2.15 (code 00769730)');
add('M&S Mini Panettone (as printed MINI PANETTON' + NC, '🍞 Bread & Bakery', '🍞', 4.65, 'MINI PANETTON 4.65 (code 00743686)');
add('M&S Apple & Walnut (as printed APPLE & WALNU, product not confirmed)', '🥗 Deli & Salads', '🍎', 3.70, 'APPLE & WALNU 3.70 (code 00869041)');
add('M&S Mild & Delicate (as printed MILD DELCTE S, product not confirmed)', '🥩 Meat & Fish', '🐟', 7.00, 'MILD DELCTE S 7.00 (code 00257329)');
add('M&S Smoky & Robust (as printed SMOKY ROBUST, product not confirmed)', '🥩 Meat & Fish', '🐟', 7.00, 'SMOKY ROBUST 7.00 (code 00234207)');
add('M&S Super Seeded Crackers (as printed S.seeded Crck' + NC, '🍪 Biscuits', '🍘', 3.60, 'S.seeded Crck 3.60 (code 29124220)');
add('M&S 3 Year Aged Cheese 250g (as printed CCRUN 3YR 250, product not confirmed)', '🥛 Dairy & Eggs', '🧀', 6.80, 'CCRUN 3YR 250 6.80 (code 29119912)');
add('M&S Big Cheese (as printed BIG CHEESE ME, product not confirmed)', '🥨 Snacks & Treats', '🧀', 1.85, 'BIG CHEESE ME 1.85 (code 29148738)');
add('M&S Roquefort (as printed ROQUEFORT' + NC, '🥛 Dairy & Eggs', '🧀', 4.00, 'ROQUEFORT 4.00 (code 29102341)');
add('M&S XL Cooked Honey Roast Ham (as printed XL CKD HOND P, product not confirmed)', '🥩 Meat & Fish', '🍖', 7.00, 'XL CKD HOND P 7.00 (code 29099795)');
add('M&S 4 Golden Slices (as printed 4 CLDN GLD SL, product not confirmed)', '🥩 Meat & Fish', '🥩', 12.75, '4 CLDN GLD SL 12.75 (code 00196260)');
add('M&S Green Tea & Lemon (as printed GRN TEA LEMON' + NC, '🥤 Drinks', '🍵', 1.85, 'GRN TEA LEMON 1.85 (code 29388396)');
add('Paysan Breton (as printed PAYSON BRETON, product not confirmed)', '🥛 Dairy & Eggs', '🧈', 3.25, 'PAYSON BRETON 3.25 (code 3236240070313)');
add('M&S Apple Sauce (as printed APPLE SAUCE' + NC, '🍝 Pantry', '🍎', 1.35, 'APPLE SAUCE 1.35 (code 00610605)');
add('M&S Rosa Vine Tomatoes (as printed ROSA VNE TOM' + NC, '🥦 Fruit & Veg', '🍅', 2.10, 'ROSA VNE TOM 2.10 (code 00052207)');
add('M&S Victoria Sponge Cake (as printed VIC SPONGE CA' + NC, '🍰 Cakes & Desserts', '🍰', 1.85, 'VIC SPONGE CA 1.85 (code 00656672)');
add('M&S BLT Sandwich (as printed BLT)', '🥗 Deli & Salads', '🥪', 4.80, 'BLT 4.80 (code 00680158)');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('done');
