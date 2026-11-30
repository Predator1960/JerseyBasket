// 30 Nov: Sandra B (sent to Eamonn 30 Nov 09:19) - M&S King St 25 Nov (2), M&S St Peters 26 Nov (7) and 27 Nov (7), Morrisons Kensington 28 Nov (4)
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
const K25 = 'M&S branch: King Street St Helier (Sandra B receipt 25 Nov 11:48)';
const P26 = 'M&S branch: St Peters (Sandra B receipt 26 Nov 09:36)';
const P27 = 'M&S branch: St Peters (Sandra B receipt 27 Nov 15:53)';
const MK = 'Morrisons Kensington (Sandra B receipt 28 Nov 12:26)';
rec(15906, 'ms', 2.45, '25 Nov', K25 + ': Apple Cookie 2.45');
rec(18683, 'ms', 1.75, '26 Nov', P26 + ': ALRND POTS 2K 1.75');
rec(18424, 'ms', 1.70, '26 Nov', P26 + ': TSTEM BROC 20 1.70');
rec(430, 'ms', 1.65, '26 Nov', P26 + ': CI 1 LTR 1% F 1.65');
rec(9634, 'ms', 0.20, '27 Nov', P27 + ': EA BANANAS 0.20 (x2)');
addNote(18709, P27 + ': CHNKY CHIPS S 2.07 (reduced, price not changed)');
rec(423, 'ms', 0.87, '27 Nov', P27 + ': CI 500ML 1% F 0.87');
rec(15892, 'morrisons', 1.55, '28 Nov', MK + ': HARIBO GOLDBEARS 1.55');
rec(9680, 'morrisons', 2.65, '28 Nov', MK + ': CADBURY DAIRY MILK GIANT BUTTO 2.65');
rec(14052, 'morrisons', 1.65, '28 Nov', MK + ': MAOAM JOYSTIXX 1.65');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const P = { coop:0, morrisons:0, ms:0, waitrose:0, iceland:0, alliance:0 };
const NC = ', size not confirmed)';
function add(name, cat, icon, store, price, date, src, note) {
  const pr = { ...P, [store]: price };
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{' + Object.keys(P).map(s => s + ':' + pr[s]).join(',') + '}, upd:"' + date + '"}, // ' + src + ': ' + note);
  console.log(nid, name, price); nid++;
}
add('M&S 5 Gingerbread Cookies (as printed 5 GNGRB COOKI' + NC, '🍪 Biscuits', '🍪', 'ms', 4.00, '25 Nov', K25, '5 GNGRB COOKI 4.00 (code 29444960)');
add('M&S Crispy Nuggets (as printed CRISPY NUGGET, product not confirmed)', '🧊 Frozen', '🍗', 'ms', 4.55, '26 Nov', P26, 'CRISPY NUGGET 4.55 (code 29147182)');
add('M&S Plant Kitchen No Beef Mince (as printed NO BEEF MINCE' + NC, '🧊 Frozen', '🌱', 'ms', 6.20, '26 Nov', P26, 'NO BEEF MINCE 6.20 (code 29493258)');
add('M&S Simply Cheese (as printed SMPLY CHEESE, product not confirmed)', '🥛 Dairy & Eggs', '🧀', 'ms', 2.80, '26 Nov', P26, 'SMPLY CHEESE 2.80 (code 00556729)');
add('M&S Vegetable Medley (as printed VEG MEDLEY' + NC, '🥦 Fruit & Veg', '🥦', 'ms', 2.00, '26 Nov', P26, 'VEG MEDLEY 2.00 (code 00741644)');
add('M&S Wholegrain Biscuits (as printed RV WHLGRN BSK, product not confirmed)', '🍪 Biscuits', '🍪', 'ms', 2.60, '27 Nov', P27, 'RV WHLGRN BSK 2.60 (code 29310609)');
add('M&S Wholemeal & R (as printed WHOLEMEAL & R, product not confirmed)', '🍞 Bread & Bakery', '🍞', 'ms', 2.45, '27 Nov', P27, 'WHOLEMEAL & R 2.45 (code 00828079)');
add('M&S Bubbly Santa (as printed BUBBLY SANTA' + NC, '🍫 Confectionery', '🎅', 'ms', 1.25, '27 Nov', P27, 'BUBBLY SANTA 1.25 (code 00739429)');
add('M&S 100% Peanut Butter (as printed 100 PEANUT BU' + NC, '🍝 Pantry', '🥜', 'ms', 2.90, '27 Nov', P27, '100 PEANUT BU 2.90 (code 29173204)');
add('Maltesers (as printed MALTESERS at 2.92' + NC, '🍫 Confectionery', '🍫', 'morrisons', 2.92, '28 Nov', MK, 'MALTESERS 2.92');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('done');
