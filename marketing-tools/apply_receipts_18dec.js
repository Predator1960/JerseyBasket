// 18 Dec 2026: Eamonn receipts (catalogue only): Co-op Millennium Park 18 Dec, Waitrose St Saviour 18 Dec 09:02 and 17 Dec 09:04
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
  cm: ['coop', '18 Dec', 'Co-op Millennium Park (receipt 18 Dec 14:50)'],
  w8: ['waitrose', '18 Dec', 'Waitrose branch: St Saviour 332 (receipt 18 Dec 09:02)'],
  w7: ['waitrose', '17 Dec', 'Waitrose branch: St Saviour 332 (receipt 17 Dec 09:04)'],
};
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push({ cm: 'Co-op', w8: 'Waitrose', w7: 'Waitrose' }[b] + ',' + till + ',' + id + ',');
const RG = (b, id, p, till, extra) => { R(b, id, p, till, extra); G(b, till, id); };
// Co-op Millennium Park
[[8563,4.20,'Bold Gel Sprng Awake'],[5404,2.65,'Cmplt Cln 4 760Shts'],[10859,4.65,'Kllys Hnycomb Ic Crm','members £3.15'],[2156,5.80,'Nutla I/Crem Tub'],
 [7658,1.00,'Cp Fb Still 2Ltr'],[3815,3.90,'Crispy French Fries','frozen any 3 for £7 offer'],[3783,3.40,'Gf Sbaked Thin Pepp'],[3813,3.85,'Mccain Hme Chps Cc'],
 [15857,1.25,'Robinsons Dc O&P'],[4106,2.70,'T&L F.T 1kg Sgr','icing sugar assumed from price'],[4129,3.95,'Heinz Ktchp No S&S'],[4618,1.60,'Pringles Original'],
 [4684,1.60,'Prngl Sour Crem&Onin'],[4251,2.95,'Mcv Drk Choc Dgstv','offer -1.01'],[926,1.84,'Wotsits Giants Spicy'],[2952,3.40,'Peperami Original','5 x 20g assumed from price'],
 [4223,2.95,'Mcvt Mlk Chc Digestv','offer -1.01'],[12838,4.95,'Fnta Or Z 8X330ml'],[15959,1.30,'Lczde Enrgy Ornge'],[3359,0.26,'Cp F/T Bananas','7 x; members £0.23'],
 [2641,1.64,'Jersey Green Fat R','2 x'],[8035,2.55,'Cp Orng J Smth 1Ltr'],[4637,1.95,'Pombear Original'],[10120,1.80,'Kp Rancheros 100G'],
 [19020,0.79,'Schwrtz Bf Mix','beef flavour mix'],[4506,2.85,'Cdbry Crunchie Rocks'],[15958,1.30,'Lczde 0 Pnk Lmnde'],[5074,0.70,'Cp Baked Beans','members £0.45'],
 [10265,1.45,'Jersey Pouring/Sin'],[5646,3.70,'7Up Zero 8Pk'],[8041,5.80,'Coca-colazerosugar','members £2.90'],[3210,1.40,'Jersey Cauliflower E'],
 [4224,1.90,'Mcvities Club Orange','7 pack assumed from price; offer -0.59'],[2945,2.30,'Cp Choux Buns'],[3433,4.72,'Cp Ht Chrnch Mni Flt','members £4.20'],
 [3386,2.20,'Cp F/Rnge Eggs'],[919,1.30,'Cp Closed Cups','members £1.15'],[18798,2.75,'Frug R Rost Chckn Bt'],[874,2.65,'Vienna Floury Rolls','was £2.35'],
 [10404,2.15,'Cp Tiger Bloomer','members £1.80'],[920,1.19,'Skittles Fruits 136G'],[3736,4.35,'C/Bury R/Berry Rolls'],[1337,2.70,'Mr K Chrry Bkewlls'],
 [8039,3.40,'Cp Unsmoked Bacon Uk','members £2.45'],[916,1.20,'Cad Twirl Orange'],[19031,1.31,'Little Rolo Pouch'],[2904,3.00,'Cp Mozz&Ched Mx Grtd','was £3.40'],
 [5156,4.45,'Co-op Corned Beef','was £3.35, size not re-checked'],[912,1.05,'Muller Cr Crn Bn Ch','2 x'],[5150,0.85,'Cp Hv Tuna Flk Brine'],[15968,2.30,'Cp C Muffins 4Pk'],
 [4474,1.55,'Lindt Choc'],[915,1.05,'Kitkat Chnk Peanut B'],[15957,4.65,'Cath City Lghtr Chd','was £3.65, size not confirmed'],
 [3385,6.41,'Cp B Chi B F 850G','was £8.00'],[3327,2.75,'A.Bartlett Potatoes','members £2.50'],[3542,4.30,'Cp Spgtti Crbnra'],[8562,4.55,'Gvscon Double Action'],
 [10609,2.20,'Cp Salted Btr 250G'],[16748,7.35,'Cdbry Heroes Tub','was £8.40'],[3315,3.19,'Cp Smked Streaky Bcn','members £2.80']].forEach(([i,p,t,x]) => RG('cm',i,p,t,x));
// Waitrose St Saviour 18 Dec 09:02
RG('w8', 8120, 1.79, 'SULA MINT HUMBUGS'); RG('w8', 18917, 3.48, 'NO1 GLDN MINCE PIES', 'was £4.64'); RG('w8', 2548, 1.25, 'SELLOTAPE ORIGINAL G');
// Waitrose St Saviour 17 Dec 09:04 (Food To Go meal deal -3.21 not applied to items)
RG('w7', 1098, 2.04, 'SPRITE NO SUGAR'); RG('w7', 15867, 4.64, 'WR BRIE BACON SWICH'); RG('w7', 8173, 2.03, 'WR STRWBERRY & GRAPE');
// new rows
const NEW = [
  ['cm','Wlkrs Roast Chicken',1.60,'Walkers Roast Chicken Crisps (as printed Wlkrs Roast Chicken, size not confirmed)','🥨 Snacks & Treats','🥔'],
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
