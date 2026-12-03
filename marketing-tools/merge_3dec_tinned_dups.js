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
// 3 Dec 2026: merge Co-op "Tinned" duplicates into the main row (Eamonn spotted Heinz Oxtail twice in My meals search).
// Each pair: [keep, dup]. Prices/dates the keep row lacks (or has older) come over from the dup; the dup's comment is carried; the dup row is deleted.
const PAIRS = [[2043, 5069], [2064, 5102], [2072, 5110], [13284, 5106], [11124, 5161]];
for (const [keep, dup] of PAIRS) {
  const di = find(dup); if (di < 0) throw new Error('missing dup ' + dup);
  const d = evalRow(lines[di]), dc = commentOf(lines[di]);
  rewrite(keep, o => {
    const ud = s => (o.upds && o.upds[s]) || o.upd;
    const dd = s => (d.upds && d.upds[s]) || d.upd;
    const stores = S.filter(s => (o.prices[s] || 0) > 0 || (d.prices[s] || 0) > 0);
    const upds = {};
    for (const s of S) {
      const a = o.prices[s] || 0, b = d.prices[s] || 0;
      if (!a && !b) continue;
      if (b && (!a || dval(dd(s)) > dval(ud(s)))) { o.prices[s] = b; upds[s] = dd(s); } else upds[s] = ud(s);
    }
    if (stores.length > 1) o.upds = upds; else delete o.upds;
    o.upd = Object.values(upds).reduce((x, y) => (dval(y) > dval(x) ? y : x));
  }, 'merged dup ' + dup + ' "' + d.name + '" 3 Dec' + (dc ? ' (its note: ' + dc.replace(/^\/\/\s*/, '') + ')' : ''));
  lines.splice(find(dup), 1);
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
// glossary: point receipt lines at the kept rows
const gp = require('path').resolve(__dirname, 'receipt_glossary.csv');
let g = fs.readFileSync(gp, 'utf8');
for (const [keep, dup] of PAIRS) g = g.split('\n').map(l => { const c = l.split(','); if (c[2] === String(dup)) { c[2] = String(keep); return c.join(','); } return l; }).join('\n');
fs.writeFileSync(gp, g);
console.log('merged', PAIRS.map(p => p.join('<-')).join(' '));
