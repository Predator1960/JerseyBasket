// 30 Nov: Jason L - Waitrose St Saviour 29 Nov 10:08 duplicate copy (11 products)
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
const J = 'Waitrose branch: St Saviour 332 (Jason L receipt 29 Nov 10:08, duplicate copy)';
const R = (id, p, t) => rec(id, 'waitrose', p, '29 Nov', J + ': ' + t);
R(18461, 1.75, 'TONYS CARA SALT 1.75');
R(430, 1.65, 'JD 1% FAT MILK 1.65 (x3)');
R(7086, 2.27, 'JASONS WHITE ROLLS 2.27');
R(7367, 1.70, 'HOVIS FARMHOUSE 1.70');
addNote(9618, J + ': FAIRTRADE BANANAS 1.15 (bunch weight not printed, price not changed)');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const P = { coop:0, morrisons:0, ms:0, waitrose:0, iceland:0, alliance:0 };
const NC = ', size not confirmed)';
function add(name, cat, icon, price, note) {
  const pr = { ...P, waitrose: price };
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{' + Object.keys(P).map(s => s + ':' + pr[s]).join(',') + '}, upd:"29 Nov"}, // ' + J + ': ' + note);
  console.log(nid, name, price); nid++;
}
add("Tony's Chocolonely Pretzel (as printed TONYS PRETZEL, small bar" + NC, '🍫 Confectionery', '🍫', 1.75, 'TONYS PRETZEL 1.75');
add("Tony's Chocolonely Pecan Crunch (as printed TONYS PECAN CRUNCH, small bar" + NC, '🍫 Confectionery', '🍫', 1.75, 'TONYS PECAN CRUNCH 1.75');
add("Tony's Chocolonely Everything (as printed TONYS EVERYTHING, small bar" + NC, '🍫 Confectionery', '🍫', 1.75, 'TONYS EVERYTHING 1.75');
add('Good Boy Venison Steaks dog treats (as printed GOOD BOY VSON STEAKS' + NC, '🐾 Pet Care', '🐶', 3.33, 'GOOD BOY VSON STEAKS 3.33 (x3, 3 for 7.50)');
add('Waitrose No.1 Ossau-Iraty AOP cheese (as printed NO.1 OSSAU IRATY AOP' + NC, '🥛 Dairy & Eggs', '🧀', 6.16, 'NO.1 OSSAU IRATY AOP 6.16');
add('Waitrose No.1 Kaltbach Creamy cheese (as printed NO1 KALTBACH CREAMY' + NC, '🥛 Dairy & Eggs', '🧀', 5.87, 'NO1 KALTBACH CREAMY 5.87');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('done');
