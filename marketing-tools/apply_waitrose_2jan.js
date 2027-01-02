// 2 Jan 2027: Eamonn receipt (catalogue only): Waitrose St Helier 334, 2 Jan 10:40, 8 items, £25.02.
const fs = require('fs'), path = require('path'), f = path.resolve(__dirname, '../src/App.jsx');
const lines = fs.readFileSync(f, 'utf8').split('\n');
const R = 'Waitrose branch: St Helier 334 (receipt 2 Jan 2027 10:40): ';
if (lines.some(l => l.includes(R))) throw new Error('already applied');
const edit = (id, reps, note) => {
  const i = lines.findIndex(l => l.startsWith(`  {id:${id},`)); if (i < 0) throw new Error('no row ' + id);
  let l = lines[i];
  for (const [a, b] of reps) { if (l.split(a).length !== 2) throw new Error('match ' + id + ' ' + a); l = l.replace(a, b); }
  lines[i] = l + (l.includes('}, //') ? ' | ' : ' // ') + R + note;
  return i;
};
edit(7134, [['waitrose:1.74,', 'waitrose:1.51,'], ['upds:{waitrose:"12 Aug"', 'upds:{waitrose:"2 Jan"'], ['upd:"20 Dec"', 'upd:"2 Jan"']], 'HOVIS BOB MED 1.51 (was 1.74, 12 Aug; 800g assumed)');
edit(889, [['waitrose:1.05,', 'waitrose:1.11,'], ['upd:"14 Nov"', 'upd:"2 Jan"']], 'ESS ICBRG LETTUCE 1.11 (was 1.05)');
edit(15831, [['upd:"14 Dec"', 'upd:"2 Jan"']], 'FIXDNT+ FOOD BARRIER 3.48 (unchanged)');
edit(8101, [['upd:"12 Nov"', 'upd:"2 Jan"']], 'WR ESS 10 BACON RSHR 3.25 (unchanged)');
edit(452, [['upd:"23 Nov", upds:{waitrose:"23 Nov"}', 'upd:"2 Jan", upds:{waitrose:"2 Jan"}']], 'WR FRZ QRTR POUNDER 4.60 (unchanged)');
const d = edit(7302, [['waitrose:1.35,', 'waitrose:1.74,'], ['alliance:0}}', 'alliance:0}, upd:"2 Jan"}']], 'WR 5 SUGRING DNUTS 1.74 (first Jersey price)');
const P = w => `{coop:0,morrisons:0,ms:0,waitrose:${w},iceland:0,alliance:0}, upd:"2 Jan"}, // ${R}`;
lines.splice(d + 1, 0,
  `  {id:19840, name:"Gaviscon Double Action Mint Flavour 12 Chewable Tablets", cat:"💊 Health & Beauty", icon:"💊", prices:${P(4.28)}GAVISCON DA MINT 12 4.28`,
  `  {id:19841, name:"Waitrose Chicken Korma & Rice (as printed WR CHKN KORMA & RICE, size not confirmed)", cat:"🥗 Deli & Salads", icon:"🍛", prices:${P(5.05)}WR CHKN KORMA & RICE 5.05`);
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g = path.resolve(__dirname, 'receipt_glossary.csv'), c = fs.readFileSync(g, 'utf8'), nl = c.includes('\r\n') ? '\r\n' : '\n';
fs.writeFileSync(g, c.replace(/\s*$/, nl) + ['Waitrose,HOVIS BOB MED,7134,800g assumed', 'Waitrose,GAVISCON DA MINT 12,19840,', 'Waitrose,WR CHKN KORMA & RICE,19841,size not confirmed', 'Waitrose,WR 5 SUGRING DNUTS,7302,'].join(nl) + nl, 'utf8');
