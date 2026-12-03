// 2 Dec: Waitrose St Helier 334, 2 Dec 15:49 (28 items, Scan&Go), catalogue only (competition closed)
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
// 2 Dec 2026 unnamed receipts (catalogue only): Co-op Five Oaks St Saviour 11:39, M&S St Martin 12:44.
const CO = 'Co-op branch: Five Oaks St Saviour (receipt 2 Dec 11:39)';
const MS = 'M&S branch: St Martin (receipt 2 Dec 12:44)';
rec(430, 'coop', 1.64, '2 Dec', CO + ': JERSEY DAIRY 1% F 1.64');
rec(5195, 'coop', 1.20, '2 Dec', CO + ': CP WASHING UP LIQUID 1.20 (members 0.90 on receipt)');
rec(4001, 'coop', 3.60, '2 Dec', CO + ': BISTO CHKN 190G 3.60 (members £1.80 on receipt 02/12/26, end date not printed)');
rec(3999, 'coop', 3.60, '2 Dec', CO + ': BISTO G BF 190G 3.60 (members £1.80 on receipt 02/12/26, end date not printed)');
rec(9634, 'ms', 0.20, '2 Dec', MS + ': EA BANANAS 0.20');
rec(423, 'ms', 0.87, '2 Dec', MS + ': C1 500ML 1% F 0.87');
rec(9673, 'ms', 2.30, '2 Dec', MS + ': M* PORK PIE S 2.30');
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let nid = Math.max(...ids) + 1, at = find(Math.max(...ids));
const out = [];
function add(till, name, cat, icon, price, extra) {
  lines.splice(++at, 0, '  {id:' + nid + ', name:' + JSON.stringify(name) + ', cat:"' + cat + '", icon:"' + icon + '", prices:{coop:0,morrisons:0,ms:' + price + ',waitrose:0,iceland:0,alliance:0}, upd:"2 Dec"}, // ' + MS + ': ' + till + ' ' + price.toFixed(2) + (extra ? ' ' + extra : ''));
  out.push([till, nid]); nid++;
}
add('SPAG BOLOGNES', 'M&S Spaghetti Bolognese (as printed SPAG BOLOGNES, size not confirmed)', '🌡️ Chilled', '🍝', 5.20, '(in 3 for £10.50 offer; code 00429405)');
add('SFN CANNELLON', 'M&S Cannelloni (as printed SFN CANNELLON, variant and size not confirmed)', '🌡️ Chilled', '🍝', 5.20, '(x2, in 3 for £10.50 offer; code 00635257)');
add('9 MINCE PIES', 'M&S 9 Mince Pies (as printed 9 MINCE PIES, size not confirmed)', '🍞 Bread & Bakery', '🥧', 4.30, '(code 00960328)');
add('CARROT & COR', 'M&S Carrot & Coriander (as printed CARROT & COR, probably soup, size not confirmed)', '🌡️ Chilled', '🥕', 1.35, '(code 00816380)');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g = out.map(([t, id]) => 'M&S,' + t + ',' + id + ',').concat([
  'Co-op,CP WASHING UP LIQUID,5195,original 450ml', 'Co-op,BISTO CHKN 190G,4001,', 'Co-op,BISTO G BF 190G,3999,',
  'M&S,C1 500ML 1% F,423,', 'M&S,M* PORK PIE S,9673,Melton Mowbray small']);
fs.appendFileSync(require('path').resolve(__dirname, 'receipt_glossary.csv'), g.join('\n') + '\n');
console.log('new rows', out.map(o => o[1]).join(','));
