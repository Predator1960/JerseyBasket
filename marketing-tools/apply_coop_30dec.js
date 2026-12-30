// 30 Dec 2026: receipt (catalogue only): Co-op Millennium Park 30 Dec 16:51, 68 items, sold 158.37, savings 9.98, paid 148.39.
const fs = require('fs'), path = require('path'), f = path.resolve(__dirname, '../src/App.jsx');
const lines = fs.readFileSync(f, 'utf8').split('\n');
const R = 'Co-op Millennium Park (receipt 30 Dec 16:51): ';
if (lines.some(l => l.includes(R))) throw new Error('already applied');
const at = id => { const i = lines.findIndex(l => new RegExp(`^\\s*\\{id: ?${id},`).test(l)); if (i < 0) throw new Error('no row ' + id); return i; };
const D = '30 Dec', log = [];
const touch = (id, price, note, newPrice) => {
  const i = at(id); let l = lines[i];
  const m = l.match(/prices:\{coop:([\d.]+)/); if (!m) throw new Error('prices ' + id);
  if (+m[1] !== price) throw new Error(`${id} has ${m[1]}, expected ${price}`);
  const cd = l.match(/upds:\{[^}]*coop:"([^"]+)"/), u = l.match(/upd:"([^"]+)"/);
  const dated = (cd ? cd[1] : u && u[1]) === D;
  if (dated && !note && newPrice === undefined) return;
  if (newPrice !== undefined) l = l.replace(/prices:\{coop:[\d.]+/, 'prices:{coop:' + newPrice);
  if (cd) l = l.replace(/(upds:\{[^}]*coop:")[^"]+/, '$1' + D);
  if (u) l = l.replace(/upd:"[^"]+"/, `upd:"${D}"`); else throw new Error('no upd ' + id);
  l = l.replace(/\s+$/, '') + (/\},?\s*\/\//.test(l) ? ' | ' : ' // ') + R + (note || 'matches ' + price);
  lines[i] = l; log.push(id + (newPrice !== undefined ? ` ${price} -> ${newPrice}` : ' ok'));
};
// corrections
touch(926, 1.84, 'Wotsits Giants Spicy 1.32; 1.84 was an older offer, normal 2.65 | special offer £1.32 until 26/01/27', 2.65);
touch(4653, 1.85, 'Mccoys Steak 6Pk 1.60; normal now 2.49 | special offer £1.60 until 26/01/27', 2.49);
touch(8023, 3.15, 'Cp Fish Fingers 2.55 (pack size not printed)', 2.55);
touch(18245, 1.75, 'Td Vg Long Grin Ric 1.75, in the Tilda members offer | members £1.05 until 26/01/27');
touch(17008, 4.2, 'Cp Irit Stlen Sli 4.20 (20% off at the till, end date not shown)');
touch(1094, 1.75, 'Warb Wht/W.Meal 1.75 (members £1.55)');
// lines that match the price we show: date moved to today where it was older
for (const [id, p] of [[10906,4.75],[2997,4.79],[3549,4.3],[9751,5.75],[2725,2.8],[3316,3.4],[18799,6.5],[3523,4.3],[8035,2.55],[3311,5.35],[7667,3],[3793,3],[3815,3.9],[919,1.3],[10609,2.2],[4040,1.49],[12838,4.95],[3557,1.4],[5646,3.7],[4943,1.5],[920,1.19],[4650,1.85],[3817,3.4],[10120,1.8],[19067,1.6],[3386,2.2],[5321,2.55],[8032,2.8],[3966,1.65],[15958,1.3],[7658,1],[8031,1.84],[3359,.26],[8127,2.79],[11352,2.65],[3743,2.1],[5198,1.6],[2641,1.64],[10359,2.3],[2651,2.06],[5149,.7],[5074,.7],[7304,2.55],[874,2.65],[8557,1.75]]) {
  try { touch(id, p); } catch (e) { log.push('CHECK ' + e.message); }
}
lines.splice(at(15842) + 1, 0, '  {id:19838, name:"Co-op Cherry Bakewell Flapjack (size not confirmed)", cat:"🍰 Cakes & Desserts", icon:"🥧", prices:{coop:1.05,morrisons:0,ms:0,waitrose:0,iceland:0,alliance:0}, upd:"30 Dec"}, // ' + R + 'Cherry Bakewell Fl 1.05');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g = path.resolve(__dirname, 'receipt_glossary.csv'), c = fs.readFileSync(g, 'utf8'), nl = c.includes('\r\n') ? '\r\n' : '\n';
fs.writeFileSync(g, c.replace(/\s*$/, nl) + ['Rchmnd Sausages T Pk,10906,','Cp Chick Rogan Josh,2997,','Cp Ck Tik Msla,3549,','Irr Btr Chknrce,9751,','Cp Smked B Bcn Thck,3316,','Brit Dicd Chick Br,3311,','B&J Sn Dlc-de-lsh,11063,','Brd Ey 2 Fsh Fgr Btr,3793,price match','Cp Fish Fingers,8023,pack size not confirmed','Klo L/Slt Chc Sto Cu,4040,','Td Vg Long Grin Ric,18245,','Cp 10 Lrg Heavy Sack,5321,',"Mcvitie's Jaffa Cks,8587,10 pack",'Galaxy Pouch,8031,price match','Pringl Prwn Cocktail,11352,','Miss.Deli Wht.& Whit,3743,','Domes Rimblo Lime,5198,','Cp Frsh Crm Dnt,10359,','Cp Irit Stlen Sli,17008,','Cherry Bakewell Fl,19838,size not confirmed'].map(x => 'Co-op,' + x).join(nl) + nl, 'utf8');
console.log(log.join('\n'));
