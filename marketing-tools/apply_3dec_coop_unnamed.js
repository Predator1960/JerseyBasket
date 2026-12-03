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
// Unnamed receipts (catalogue only): Co-op Millennium Park 2 Dec 15:09, Co-op Five Oaks St Saviour 3 Dec 16:37.
const MP = 'Co-op branch: Millennium Park (receipt 2 Dec 15:09)';
const FO = 'Co-op branch: Five Oaks St Saviour (receipt 3 Dec 16:37)';
rec(10117, 'coop', 1.50, '2 Dec', MP + ': Cadburys Golden Cris 1.50');
rec(11030, 'coop', 5.80, '2 Dec', MP + ': Coca-colazerosugar 5.80, 8 pack (members £2.90 on receipt 02/12/26 "Coke/Drpepper 8Pk", end date not printed)');
rec(5646, 'coop', 3.70, '2 Dec', MP + ': 7Up Zero 8Pk 3.70');
rec(4097, 'coop', 1.69, '3 Dec', FO + ': Sweetner Tablets 100 1.69 (brand not printed, price matches)');
rec(15853, 'coop', 2.99, '3 Dec', FO + ': Cp Chs Coleslaw 2.99');
rec(2682, 'coop', 3.15, '3 Dec', FO + ': Cp Twin App Crumble 3.15');
rec(15956, 'coop', 1.39, '3 Dec', FO + ': Cp Frsh Sgl Crm 1.39');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
fs.appendFileSync(require('path').resolve(__dirname, 'receipt_glossary.csv'), ['Co-op,Cadburys Golden Cris,10117,', 'Co-op,Sweetner Tablets 100,4097,brand not printed', 'Co-op,Cp Chs Coleslaw,15853,', 'Co-op,Cp Twin App Crumble,2682,'].join('\n') + '\n');
