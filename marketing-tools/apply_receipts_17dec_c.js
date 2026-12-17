// 17 Dec 2026: Claire receipts (catalogue only): Co-op Val Plaisant 13 Dec, Co-op Millennium Park 13 Dec, Waitrose St Saviour 17 Dec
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
const B = {
  cv: ['coop', '13 Dec', 'Co-op Val Plaisant (receipt 13 Dec 09:55)'],
  cm: ['coop', '13 Dec', 'Co-op Millennium Park (receipt 13 Dec 09:34)'],
  ws: ['waitrose', '17 Dec', 'Waitrose branch: St Saviour 332 (receipt 17 Dec 13:20)'],
};
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push({ cv: 'Co-op', cm: 'Co-op', ws: 'Waitrose' }[b] + ',' + till + ',' + id + ',');
const RG = (b, id, p, till, extra) => { R(b, id, p, till, extra); G(b, till, id); };
// Co-op Val Plaisant
RG('cv', 6258, 8.00, 'Cp Irr Prosecco 75Cl', '6 x; members £5.50');
// Co-op Millennium Park
[[6158,13.25,'Stla Art 10X440ml'],[16589,8.00,'Rekorderlig Wild Ber','2 x; members £6.50'],[6237,12.00,'Fosters 10X440ml'],[16857,9.00,'Chambord'],
 [6225,8.00,'Rekorderlig Strawber','2 x; members £6.50'],[6207,4.75,'Wkd Blue Vodka Bott','4 x, 4 for 3 offer'],[16818,2.50,'Butcombe Original Bt'],
 [6121,3.00,'St Aust Prop Job'],[6272,11.00,'Taylors Port','members £9'],[16767,2.50,'Badger Golden Champn'],[5746,2.20,'Sch Indn Tonic Wtr','2 x'],
 [16766,2.75,'Fursty Ferret Bottle'],[6544,6.30,'Lenor Spring Aw'],[5710,3.15,'Appletiser 6X2550ml','6 x 250ml assumed; was £5.60'],
 [4274,1.85,'Lotus Orgnl Crml Bis'],[5408,5.25,'Kitchen Roll 2 Roll','members £2.65'],[5582,3.90,'Twinings Fruit Disc'],
 [9629,2.25,'Cp Alum Foil 300Mm'],[2347,0.75,'Galpharm Ibuprofen','16 caplets assumed'],[16295,5.45,'Epicure Goose Fat'],[2641,1.64,'Jersey Green Fat R'],
 [2679,1.65,'Cp Strawb Flav Milk'],[3994,3.69,'Cp Sea Salt Mill'],[4886,2.80,'Shrwd Tkka Msla'],[3806,1.95,'Cp Potato Wedges'],
 [3721,1.90,'Cp Lrg Trtila Wrap'],[4189,2.49,'Cb Brn Sml Chnk Pick'],[3717,1.30,'Cp Stch Pancakes'],[4964,0.95,'Cp Fusill Pasta Twst'],
 [2848,3.70,'Rust Camb','2 x; members £2.63'],[5068,5.25,'Tuna Chunks In Brine'],[4005,4.75,'Bsto Grv Granls Beef','beef granules, size not confirmed'],
 [4132,1.70,'Cp Cranberry Sauce'],[896,2.75,'Condensed Milk'],[2129,3.40,'Sunfower Oil Spry']].forEach(([i,p,t,x]) => RG('cm',i,p,t,x));
RG('cm', 10429, 2.30, 'Cbry Mlk Fgrs 20Ca', '2 x');
rewrite(10429, o => { if (o.oos) { o.oos = o.oos.filter(s => s !== 'coop'); if (!o.oos.length) delete o.oos; } }, 'back in stock at Co-op 13 Dec');
// Waitrose St Saviour
RG('ws', 15982, 6.33, 'WR 12 FR PIBS', '3 x, meat/fish 3 for £12 offer; was £3.16 on 9 Nov, probably a half-price offer');
RG('ws', 2641, 1.65, 'JDAIRY FAT RED MILK', '2 x'); RG('ws', 11053, 1.75, 'VIENNETTA VANILLA'); RG('ws', 13729, 1.59, 'WR ESS APPLE JUICE', '2 x');
RG('ws', 15200, 2.03, 'WR ESS FRENCH FRIES'); RG('ws', 4435, 3.30, 'KRAVE CHOC HAZELNUT', '410g assumed'); RG('ws', 18542, 1.74, 'WR SNOWMAN CRUMPETS');
// new rows
const NEW = [
  ['cm','Plylna Foil Veg Tray',1.00,'Polylina Foil Vegetable Tray (as printed Plylna Foil Veg Tray, size not confirmed)','🧹 Household','🏠'],
  ['cm','Baco Turkey Tray',2.39,'Bacofoil Turkey Roasting Tray (as printed Baco Turkey Tray, size not confirmed)','🧹 Household','🏠'],
  ['cm','Cp Xmas Doughnut',1.30,'Co-op Christmas Doughnut (as printed Cp Xmas Doughnut, pack size not confirmed)','🍞 Bread & Bakery','🍩'],
  ['cm','Jcbs Bscts Fr Cheese',3.15,"Jacob's Biscuits for Cheese (as printed Jcbs Bscts Fr Cheese, size not confirmed)",'🥨 Snacks & Treats','🧀'],
  ['cm','Mr Kip Snwflk Mince',2.10,'Mr Kipling Snowflake Mince Pies (as printed Mr Kip Snwflk Mince, pack size not confirmed)','🍞 Bread & Bakery','🥧'],
  ['cm','Crnsh Cltd Crm',3.65,'Cornish Clotted Cream (as printed Crnsh Cltd Crm, brand and size not confirmed)','🥛 Dairy & Eggs','🥛'],
  ['cm','Cp Orgnl Thck Bleach',0.95,'Co-op Original Thick Bleach (as printed Cp Orgnl Thck Bleach, size not confirmed)','🧹 Household','🧴'],
  ['ws','WR ESS FR PRK SAUS',5.47,'Waitrose Essential Free Range Pork Sausages (as printed WR ESS FR PRK SAUS, size not confirmed)','🥩 Meat & Fish','🌭'],
  ['ws','WR PORK & EGG SLICE',4.47,'Waitrose Pork & Egg Slice (as printed WR PORK & EGG SLICE, size not confirmed)','🥗 Deli & Salads','🥧'],
  ['ws','WR SCOT SMKED SALMON',6.62,'Waitrose Scottish Smoked Salmon (as printed WR SCOT SMKED SALMON, size not confirmed; 2 for £7.50 offer)','🥩 Meat & Fish','🐟'],
  ['ws','KELLYS VANILLA I/CRM',5.57,"Kelly's of Cornwall Vanilla Ice Cream (as printed KELLYS VANILLA I/CRM, size not confirmed)",'🧊 Frozen','🍨'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [b, till, price, name, cat, icon] of NEW) {
  const [s, d, n] = B[b];
  const p = S.map(x => x + ':' + (x === s ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"' + d + '"}, // ' + n + ': ' + till + ' ' + price.toFixed(2));
  G(b, till, id); id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
const have = new Set(g0.split(/\r?\n/).map(l => l.split(',').slice(0, 2).join(',')));
const add = gloss.filter(l => !have.has(l.split(',').slice(0, 2).join(',')));
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + add.join('\n') + '\n', 'utf8');
console.log('done,', NEW.length, 'new rows, next id', id, ',', add.length, 'glossary lines');
