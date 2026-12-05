// 5 Dec 2026, catalogue clean-up Section 4: guessed (undated) Morrisons, Waitrose and M&S prices.
// There is no reliable Jersey online price source for these three stores (Waitrose.com is UK pricing), so no new prices are added.
// On every row with at least one CONFIRMED (dated) price, guessed morrisons/waitrose/ms prices are set to 0.
// Rows with no confirmed price at all are left exactly as they are (they go on the Section 5 review list instead).
// Only those three guessed prices are touched; confirmed prices and dates stay exactly as they were.
const fs = require('fs');
const ROOT = require('path').resolve(__dirname, '..') + '/';
const f = ROOT + 'src/App.jsx';
const text = fs.readFileSync(f, 'utf8');
if (text.includes('\r')) throw new Error('CRLF present');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0];
const lines = text.split('\n');
const S = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'];
const T = ['morrisons', 'waitrose', 'ms'];
const LABEL = { morrisons: 'Morrisons', waitrose: 'Waitrose', ms: 'M&S' };
const evalRow = l => new Function(spDef + '\nreturn ' + l.replace(/^\s*/, '').replace(/\}\s*,?\s*(\/\/.*)?$/, '}') + ';')();
const ser = v => Array.isArray(v) ? '[' + v.map(ser).join(',') + ']' : (v && typeof v === 'object') ? '{' + Object.keys(v).map(k => k + ':' + ser(v[k])).join(',') + '}' : JSON.stringify(v);
const rowText = o => '  {' + Object.keys(o).map(k => k + ':' + (k === 'prices' ? '{' + S.map(s => s + ':' + (+(o.prices[s] || 0).toFixed(2))).join(',') + '}' : ser(o[k]))).join(', ') + '}';
const commentOf = l => { const m = l.match(/\}\s*,?\s*(\/\/.*)$/); return m ? m[1] : ''; };
const end = lines.findIndex((l, i) => i > lines.findIndex(x => x.startsWith('const BASE_PRODUCTS = [')) && /^\];/.test(l));
const start = lines.findIndex(x => x.startsWith('const BASE_PRODUCTS = ['));
const removed = { morrisons: 0, waitrose: 0, ms: 0 }, left = { coop: 0, morrisons: 0, ms: 0, waitrose: 0, iceland: 0, alliance: 0 };
let rowsChanged = 0, noConfirmedRows = 0;
for (let i = start + 1; i < end; i++) {
  if (!/^\s*\{id:\d+[,\s]/.test(lines[i])) continue;
  const o = evalRow(lines[i]);
  const dateOf = st => (o.upds ? o.upds[st] : o.upd);
  const priced = S.filter(s => (o.prices[s] || 0) > 0);
  const confirmed = priced.filter(s => dateOf(s));
  if (!confirmed.length) { noConfirmedRows++; priced.forEach(s => left[s]++); continue; }
  const drop = T.filter(s => priced.includes(s) && !dateOf(s));
  if (!drop.length) continue;
  const note = '5 Dec: guessed ' + drop.map(s => LABEL[s] + ' ' + o.prices[s].toFixed(2)).join(', ') + ' removed (no Jersey price source)';
  drop.forEach(s => { o.prices[s] = 0; removed[s]++; });
  const ordered = {}; ['id', 'name', 'cat', 'icon', 'prices', 'upd', 'upds', 'oos'].forEach(k => { if (o[k] !== undefined) ordered[k] = o[k]; });
  Object.keys(o).forEach(k => { if (ordered[k] === undefined) ordered[k] = o[k]; });
  const c = commentOf(lines[i]);
  lines[i] = rowText(ordered) + ', ' + (c ? c + ' | ' + note : '// ' + note);
  rowsChanged++;
}
fs.writeFileSync(f, lines.join('\n'));
console.log('rows changed', rowsChanged, 'removed', JSON.stringify(removed), 'total', removed.morrisons + removed.waitrose + removed.ms);
console.log('rows with no confirmed price (untouched)', noConfirmedRows, 'guesses left on them', JSON.stringify(left), 'total', Object.values(left).reduce((a, b) => a + b, 0));
