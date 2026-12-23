// 23 Dec 2026: Waitrose prices dated 30 Jul, 31 Jul and 2 Aug were copied from the Waitrose UK website, not Jersey shops.
// Taking the Waitrose date off makes the app show them as "Estimated price" and leave them out of savings totals.
// A Jersey receipt puts the date back by itself (setPrice in the receipt scripts). Prices are not changed.
const fs = require('fs'), f = require('path').resolve(__dirname, '../src/App.jsx');
const text = fs.readFileSync(f, 'utf8'), lines = text.split('\n');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0];
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dval = d => { const [a, b] = d.split(' '); return MON.indexOf(b) * 40 + +a; };
const ev = s => new Function(spDef + '\nreturn ' + s + ';')();
const KEEP = new Set([7568]); // real price from a Jersey receipt, 5 Aug
let n = 0, solo = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(\s*)(\{id:\d+[\s\S]*?\})(\s*,?\s*(?:\/\/.*)?)$/); if (!m) continue;
  let o; try { o = ev(m[2]); } catch { continue; }
  if (KEEP.has(o.id) || !(o.prices && o.prices.waitrose > 0)) continue;
  const d = (o.upds ? o.upds.waitrose : o.upd) || ''; if (!/^(30 Jul|31 Jul|2 Aug)$/.test(d)) continue;
  const u = {}; for (const s in o.prices) if (s !== 'waitrose' && o.prices[s] > 0) { const x = o.upds ? o.upds[s] : o.upd; if (x) u[s] = x; }
  let row = m[2].replace(/, ?upds:\{[^}]*\}/, '').replace(/, ?upd:"[^"]*"/, '');
  const ds = Object.values(u);
  if (ds.length) row = row.replace(/\}$/, `, upd:"${ds.reduce((a, b) => dval(b) > dval(a) ? b : a)}", upds:{${Object.entries(u).map(([k, v]) => `${k}:"${v}"`).join(',')}}}`); else solo++;
  const c = ev(row); if (JSON.stringify(c.prices) !== JSON.stringify(o.prices) || c.name !== o.name || JSON.stringify(c.oos) !== JSON.stringify(o.oos)) throw new Error('row changed ' + o.id);
  const note = `Waitrose ${o.prices.waitrose.toFixed(2)} (${d}) was the UK website price, shown as an estimate until a Jersey receipt`;
  const tail = m[3].replace(/\s+$/, ''), has = tail.includes('//');
  lines[i] = m[1] + row + (has ? tail + ' | ' + note : ', // ' + note); n++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('marked', n, 'rows;', solo, 'now have only an estimate');
