// 24 Dec 2026: Eamonn receipt (catalogue only): Morrisons Haute Croix 24 Dec 15:30, £12.39 (0.39 + 1.50 + 2.25 + 2.75 + 5.50)
// Lettuce 0.39 is printed under REDUCE TO CLEAR, so no price is changed. Carlsberg 5.50 is an offer (price saving 0.80), normal 6.30.
const fs = require('fs'), path = require('path'), f = path.resolve(__dirname, '../src/App.jsx');
const lines = fs.readFileSync(f, 'utf8').split('\n');
let max = 0, at = -1;
lines.forEach((l, i) => { const m = l.match(/^\s*\{id:(\d+)/); if (m && +m[1] > max) { max = +m[1]; at = i; } });
const R = 'Morrisons Haute Croix (receipt 24 Dec 15:30): ';
if (lines.some(l => l.includes(R))) throw new Error('already applied');
const edit = (id, from, to, note) => {
  const i = lines.findIndex(l => l.startsWith(`  {id:${id},`)); if (i < 0) throw new Error('no row ' + id);
  let l = lines[i];
  if (from) { if (l.split(from).length !== 2) throw new Error('match ' + id); l = l.replace(from, to); }
  lines[i] = l + (l.includes('}, //') ? ' | ' : ' // ') + R + note;
};
edit(17009, 'morrisons:0,ms:0,waitrose:0,iceland:2.25,alliance:0}, upd:"22 Dec", upds:{coop:"22 Dec",iceland:"11 Nov"}', 'morrisons:2.75,ms:0,waitrose:0,iceland:2.25,alliance:0}, upd:"24 Dec", upds:{coop:"22 Dec",morrisons:"24 Dec",iceland:"11 Nov"}', 'JACOBS CADDY MINI CHEDDARS 2.75');
edit(6201, 'morrisons:0,ms:0,waitrose:0,iceland:0,alliance:0}, upd:"22 Dec"', 'morrisons:6.3,ms:0,waitrose:0,iceland:0,alliance:0}, upd:"24 Dec", upds:{coop:"22 Dec",morrisons:"24 Dec"}', 'CARLSBERG PILSNER LAGER 5.50 on offer, normal 6.30 from price saving 0.80 (4 x 568ml pack assumed)');
edit(120, '', '', 'MORRISONS ICEBERG LETTUCE 0.39 printed under "Reduce to clear", no price added');
const rows = [
  ['Morrisons Strawberry Jam 420g', '🍝 Pantry', '🍓', 1.50, 'MORRISONS JAM STRAWBERRY', ' (420g from the Morrisons website)'],
  ['Morrisons Seasoned Southern Fries (size not confirmed)', '🧊 Frozen', '🍟', 2.25, 'MORRISONS SEASONED SOUTHERN FR', ''],
];
const out = rows.map(([n, c, ic, p, till, x], k) => `  {id:${max + 1 + k}, name:"${n}", cat:"${c}", icon:"${ic}", prices:{coop:0,morrisons:${p},ms:0,waitrose:0,iceland:0,alliance:0}, upd:"24 Dec"}, // ${R}${till} ${p.toFixed(2)}${x}`);
lines.splice(at + 1, 0, ...out);
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const o = path.resolve(__dirname, '../src/offersManual.js'); let t = fs.readFileSync(o, 'utf8');
const k = t.lastIndexOf('];'); t = t.slice(0, k) + '  { id:6201,  store:"morrisons", price:5.5, seen:"2026-12-24", note:"4 pint cans" },\n' + t.slice(k);
fs.writeFileSync(o, t, 'utf8');
const g = path.resolve(__dirname, 'receipt_glossary.csv'), c = fs.readFileSync(g, 'utf8'), nl = c.includes('\r\n') ? '\r\n' : '\n';
const gl = [...rows.map((r, i) => `Morrisons,${r[4]},${max + 1 + i},`), 'Morrisons,JACOBS CADDY MINI CHEDDARS,17009,', 'Morrisons,CARLSBERG PILSNER LAGER,6201,4 x 568ml assumed', 'Morrisons,MORRISONS ICEBERG LETTUCE,120,'];
fs.writeFileSync(g, c.replace(/\s*$/, nl) + gl.join(nl) + nl, 'utf8');
