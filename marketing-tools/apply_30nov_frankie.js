// 30 Nov: Frankie D (sent without name, matched by cards ...9553 and ...1274) - Co-op Georgetown 29 Nov 17:47 (11) and M&S St Peters 29 Nov 16:02 (3)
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
const CG = 'Co-op branch: Georgetown (Frankie D receipt 29 Nov 17:47)';
const MP = 'M&S branch: St Peters (Frankie D receipt 29 Nov 16:02)';
const C = (id, p, t) => rec(id, 'coop', p, '29 Nov', CG + ': ' + t);
C(6486, 7.00, 'Barefoot Pink Moscto 2 @ 7.00');
C(1492, 7.00, 'Mateus Rose 7.00');
C(6443, 20.00, 'Baileys I/Cream 20.00 (member price -7.00, not stored)');
C(6300, 2.50, 'Andrew Signa Chard 3 @ 2.50 (Buy any 3 for 7)');
C(5457, 2.55, 'Cp Nfc Org Jce Bits 2 @ 2.55');
C(4879, 2.39, 'Cp Mncemeat 2 @ 2.39');
C(9615, 1.60, 'Cp Mince Pies 3 @ 1.60');
addNote(11292, CG + ": Cp I Ndj & Ht Hny 1.40 (pack size not printed, price not changed)");
addNote(4640, CG + ': Cp Ir S+V Crisps 1.40 (pack size not printed, price not changed)');
rec(454, 'ms', 1.65, '29 Nov', MP + ': JE Whole Milk 1.65');
rec(18745, 'ms', 1.00, '29 Nov', MP + ': SUPERSOFT THI 1.00');
rec(9607, 'ms', 1.00, '29 Nov', MP + ': THE 70 30 LOA 1.00');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const P = { coop:0, morrisons:0, ms:0, waitrose:0, iceland:0, alliance:0 };
function add(name, cat, icon, price, note) {
  const pr = { ...P, coop: price };
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{' + Object.keys(P).map(s => s + ':' + pr[s]).join(',') + '}, upd:"29 Nov"}, // ' + CG + ': ' + note);
  console.log(nid, name, price); nid++;
}
add('Stella Artois Bottles (as printed Ste Art Bottle at 15.50, pack size not confirmed)', '🍷 Wine & Beer', '🍺', 15.50, 'Ste Art Bottle 15.50');
add('Fever-Tree Tonic Water (as printed Fvr Tree Tonic Wtr at 2.10, size not confirmed)', '🥤 Drinks', '🥤', 2.10, 'Fvr Tree Tonic Wtr 2.10');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('done');
