// 14 Dec 2026 follow-up from clearer photos: Waitrose St Helier 334 12 Dec (rest of lines, chicken fix) + Waitrose St Saviour 332 14 Dec 13:24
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
// clearer photos from Eamonn: fix chicken misread (7.40 -> 7.83) and add the lines skipped earlier
const i14203 = find(14203); lines[i14203] = lines[i14203].replace(/ \| Waitrose branch: St Helier 334 \(receipt 12 Dec 14:17\): WR LARGE WHL CHICKEN 7\.40 \(was £7\.83\)/, '');
const WH = 'Waitrose branch: St Helier 334 (receipt 12 Dec 14:17)';
const WS = 'Waitrose branch: St Saviour 332 (receipt 14 Dec 13:24)';
const W = (id, p, till, extra) => rec(id, 'waitrose', p, '12 Dec', WH + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
const W2 = (id, p, till, extra) => rec(id, 'waitrose', p, '14 Dec', WS + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
[[14203,7.83,'WR LARGE WHL CHICKEN'],[16064,2.35,'MGOURMET CHESTNUTS'],[978,2.71,'PHILADELPHIA ORIGINL','was £2.82'],[862,5.80,'ACTIMEL MULTIFRUIT'],
 [16019,1.28,'WR BUTTERMILK','2 x; was £1.22'],[423,0.87,'JERSEY DAIRY 1% MILK'],[16027,1.11,'YEO YOG NATURAL'],[16090,3.11,'WR ESS MAT CHEDDAR']]
  .forEach(([i,p,t,x]) => W(i,p,t,x));
addNote(18280, WH + ': SCOTTS PORAGE OATS 4.14 (pack size differs from the £2.60 row? price not changed)');
addNote(16018, WH + ': MARIGOLD GLOVES 4.13 (size may differ from the £3.30 row, price not changed)');
gloss.push('Waitrose,MGOURMET CHESTNUTS,16064,','Waitrose,PHILADELPHIA ORIGINL,978,');
[[8120,1.79,'SULA MINT HUMBUGS','2 x'],[11030,5.22,'COCA-COLA ZERO','8 x 330ml assumed'],[7573,2.09,'WR RED ROMANO PPPRS','was £1.80, pack size not confirmed'],
 [3815,3.50,'MCCAIN FRENCH FRIES','was £3.89'],[15831,3.48,'FIXDNT+ FOOD BARRIER'],[2579,2.30,'WR ESS SALTED BUTTER'],[3494,2.05,'GINSTERS PASTY','Original Cornish 130g assumed']]
  .forEach(([i,p,t,x]) => W2(i,p,t,x));
gloss.push('Waitrose,COCA-COLA ZERO,11030,','Waitrose,WR RED ROMANO PPPRS,7573,','Waitrose,FIXDNT+ FOOD BARRIER,15831,','Waitrose,GINSTERS PASTY,3494,');
// skipped: DIET COKE 1.49 (size unknown), FG CHICKEN & LIVER 2.69 (product unknown), ASPARAGUS P/P 3.19 (pack unclear), loose veg by weight
const NEWROWS = [
  ['FBERIO EVIRGN OIL', 9.85, 'Filippo Berio Extra Virgin Olive Oil (as printed FBERIO EVIRGN OIL, size not confirmed)', '🍝 Pantry', '🫒'],
  ['WR STAIN REMOVER CLR', 3.48, 'Waitrose Stain Remover Colours (as printed WR STAIN REMOVER CLR, size not confirmed)', '🧹 Household', '🧺'],
  ['WE MINT THINS', 4.18, 'Waitrose Mint Thins (as printed WE MINT THINS, size not confirmed)', '🍫 Confectionery', '🍫'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [till, price, name, cat, icon] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === 'waitrose' ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"12 Dec"}, // ' + WH + ': ' + till + ' ' + price.toFixed(2));
  gloss.push('Waitrose,' + till + ',' + id + ',');
  id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
