// 24 Dec 2026: Eamonn receipt (catalogue only): Morrisons Haute Croix 24 Dec 09:09, £27.82 (17.67 + 8.90 + 0.50 + 0.75)
// The 17.67 and 0.50 lines print only GROCERY, so they are not used.
const fs = require('fs'), path = require('path'), f = path.resolve(__dirname, '../src/App.jsx');
const lines = fs.readFileSync(f, 'utf8').split('\n');
let max = 0, at = -1;
lines.forEach((l, i) => { const m = l.match(/^\s*\{id:(\d+)/); if (m && +m[1] > max) { max = +m[1]; at = i; } });
const R = 'Morrisons Haute Croix (receipt 24 Dec 09:09): ';
const rows = [
  ['Gallo Family Vineyards White Zinfandel 75cl', '🍷 Wine & Beer', '🍷', 8.90, 'GALLO FAMILY VINEYARDS WHITE Z', ' (75cl taken from the price)'],
  ['Morrisons Bag for Life', '🧹 Household', '🛍️', 0.75, 'MORRISONS BAG FOR LIFE', ''],
];
if (lines.some(l => l.includes('name:"' + rows[0][0] + '"'))) throw new Error('already applied');
const out = rows.map(([n, c, ic, p, till, x], k) => `  {id:${max + 1 + k}, name:"${n}", cat:"${c}", icon:"${ic}", prices:{coop:0,morrisons:${p},ms:0,waitrose:0,iceland:0,alliance:0}, upd:"24 Dec"}, // ${R}${till} ${p.toFixed(2)}${x}`);
lines.splice(at + 1, 0, ...out);
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g = path.resolve(__dirname, 'receipt_glossary.csv'), t = fs.readFileSync(g, 'utf8'), nl = t.includes('\r\n') ? '\r\n' : '\n';
fs.writeFileSync(g, t.replace(/\s*$/, nl) + rows.map((r, k) => `Morrisons,${r[4]},${max + 1 + k},`).join(nl) + nl, 'utf8');
console.log(out.join('\n'));
