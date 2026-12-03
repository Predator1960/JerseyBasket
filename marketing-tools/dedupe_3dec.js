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
// 3 Dec 2026 catalogue de-duplication: 179 groups of the same product listed under reworded names
// (Co-op feed / Snappy Shopper / receipt spellings). Groups come from dedupe_3dec_groups.json, each checked by eye.
// For every group: keep the row with the most store prices (ties: lowest id); each store takes the newest-dated
// price across the group; a clean name beats an "as printed / size not confirmed" one; notes are carried; dup rows go.
// Writes marketing-tools/dedupe_3dec_map.json {dup: keep} for the app's saved-basket redirect and the Co-op aliases.
const GF = process.argv[2] || 'dedupe_3dec_groups.json', MF = process.argv[3] || 'dedupe_3dec_map.json';
const groups = JSON.parse(fs.readFileSync(require('path').resolve(__dirname, GF), 'utf8')).map(g => g.map(Number));
const map = {}, coopNames = {};
const ud = (o, s) => (o.upds && o.upds[s]) || o.upd || '';
const messy = n => /as printed|size not confirmed/i.test(n);
for (const g of groups) {
  const rows = g.map(id => { const i = find(id); if (i < 0) throw new Error('missing ' + id); return { id, o: evalRow(lines[i]), c: commentOf(lines[i]) }; });
  const nP = r => S.filter(s => (r.o.prices[s] || 0) > 0).length;
  rows.sort((a, b) => nP(b) - nP(a) || a.id - b.id);
  const keep = rows[0], dups = rows.slice(1);
  rewrite(keep.id, o => {
    const upds = {}, oos = new Set();
    for (const s of S) {
      let best = null;
      for (const r of rows) { const p = r.o.prices[s] || 0; if (p > 0 && (!best || dval(ud(r.o, s)) > dval(ud(best.o, s)))) best = r; }
      if (!best) { o.prices[s] = 0; continue; }
      o.prices[s] = best.o.prices[s]; upds[s] = ud(best.o, s);
      if ((best.o.oos || []).includes(s)) oos.add(s);
    }
    const st = Object.keys(upds);
    if (st.length > 1) o.upds = upds; else delete o.upds;
    if (st.length) o.upd = Object.values(upds).reduce((x, y) => (dval(y) > dval(x) ? y : x));
    if (oos.size) o.oos = [...oos]; else delete o.oos;
    if (messy(o.name)) { const clean = dups.find(r => !messy(r.o.name)); if (clean) o.name = clean.o.name; }
  }, 'merged dup ' + dups.map(r => r.id + ' "' + r.o.name + '"' + (r.c ? ' (its note: ' + r.c.replace(/^\/\/\s*/, '') + ')' : '')).join('; ') + ' 3 Dec');
  for (const r of dups) { map[r.id] = keep.id; if ((r.o.prices.coop || 0) > 0) coopNames[r.o.name] = keep.id; lines.splice(find(r.id), 1); }
}
// Weekly Essentials list: swap any merged id for the kept one
let text2 = lines.join('\n');
text2 = text2.replace(/const ESSENTIALS_IDS = new Set\(\[([\s\S]*?)\]\)/, (m, body) => {
  const ids = body.match(/\d+/g).map(Number).map(id => map[id] || id);
  return 'const ESSENTIALS_IDS = new Set([' + body.replace(/\d+/g, d => String(map[+d] || d)) + '])';
});
fs.writeFileSync(f, text2, 'utf8');
// glossary
const gp = require('path').resolve(__dirname, 'receipt_glossary.csv');
const g2 = fs.readFileSync(gp, 'utf8').split('\n').map(l => { const c = l.split(','); if (c.length > 2 && map[c[2]]) { c[2] = String(map[c[2]]); return c.join(','); } return l; }).join('\n');
fs.writeFileSync(gp, g2);
fs.writeFileSync(require('path').resolve(__dirname, MF), JSON.stringify({ map, coopNames }, null, 1));
console.log('groups', groups.length, 'rows removed', Object.keys(map).length, 'co-op aliases', Object.keys(coopNames).length);
