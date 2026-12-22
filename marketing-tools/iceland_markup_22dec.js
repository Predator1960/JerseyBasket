// One-off, 22 Dec 2026: take the 5% delivery mark-up off Iceland prices. Do NOT run twice (it checks for its marker line).
const fs = require('fs'), shelf = require('../iceland-refresh/shelf_price.js');
const text = fs.readFileSync('src/App.jsx', 'utf8'), MARK = '// Iceland delivery mark-up removed 22 Dec 2026';
if (text.includes(MARK)) throw new Error('already done');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0], s0 = text.indexOf('const BASE_PRODUCTS = [');
const P = new Map(new Function(spDef + '\n' + text.slice(s0, text.indexOf('\n];', s0) + 3) + '\nreturn BASE_PRODUCTS;')().map(p => [p.id, p]));
const n = { corrected: 0, receipt: 0, alreadyNormal: 0, oldEstimate: 0 }, kept = [];
const lines = text.split('\n').map(l => {
  const m = l.match(/^\s*\{id:(\d+)/); if (!m) return l; const p = P.get(+m[1]); if (!p || !(p.prices.iceland > 0)) return l;
  const a = p.prices.iceland, segs = l.split(/\}\s*,?\s*\/\/ ?/).slice(1).join(' ').split(' | ');
  if (segs.some(s => /^\s*Iceland (branch|Bath|Broad|Parade|St )/.test(s) && /receipt/i.test(s))) { n.receipt++; return l; }
  if (/iceland offer £[\d.]+ seen 22 Dec, normal/.test(l)) { n.alreadyNormal++; return l; }
  const d = p.upds ? p.upds.iceland : p.upd;
  if (!/^(10 Oct|15 Oct|3 Nov|11 Nov|3 Dec|4 Dec|5 Dec)$/.test(d || '')) { n.oldEstimate++; kept.push(p.id + ' ' + p.name + ' ' + a + ' [' + d + ']'); return l; }
  const v = shelf('iceland', a); let r;
  const spm = l.match(/prices:sp\(([\d.]+),\[([^\]]*)\]\)/);
  if (spm) { const arr = spm[2].split(',').map(s => s.trim()); while (arr.length < 6) arr.push('0'); arr[4] = String(+(v - spm[1]).toFixed(2)); r = l.replace(spm[0], `prices:sp(${spm[1]},[${arr.join(',')}])`); }
  else r = l.replace(/(prices:\{[^}]*iceland:)[\d.]+/, '$1' + v);
  if (r === l) throw new Error('row ' + p.id); n.corrected++; return r;
});
const i = lines.findIndex(l => l.startsWith('const BASE_PRODUCTS = [')); lines.splice(i, 0, MARK);
fs.writeFileSync('src/App.jsx', lines.join('\n')); console.log(n); console.log(kept.slice(0, 25).join('\n'));
