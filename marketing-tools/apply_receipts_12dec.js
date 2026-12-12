// Receipts sent 12 Dec 2026 (catalogue only): Co-op Millennium Park 11 Dec 11:33, Waitrose St Saviour 332 9 Dec 16:39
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
const MP = 'Co-op branch: Millennium Park (receipt 11 Dec 11:33)';
const WS = 'Waitrose branch: St Saviour 332 (receipt 9 Dec 16:39)';
const C = (id, p, till, extra) => rec(id, 'coop', p, '11 Dec', MP + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
const W = (id, p, till, extra) => rec(id, 'waitrose', p, '9 Dec', WS + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
const CO = [
 [15960,3.15,'Sprite No Sugar'],[11030,5.80,'Coca-colazerosugar','members deal Coke/Dr Pepper 8pk -£2.90 on two packs, end date not shown'],[12838,4.95,'Fnta Or Z 8X330ml'],
 [3813,3.85,'Mccain Hme Chps Cc','was £3.90'],[3802,3.20,'B.E Chicken Dippers','frozen buy any 3 for £7'],[15857,1.25,'Robinsons Dc O&P'],
 [15958,1.30,'Lczade O Pnk Lmnde','was £1.35'],[15959,1.30,'Lczde Enrgy Orange','was £1.35'],[3815,3.89,'Crispy French Fries','frozen buy any 3 for £7'],
 [3817,3.40,'Mcc Lite Spiced Wedg','frozen buy any 3 for £7'],[3783,3.40,'Gf Sbaked Thin Pepp'],[8117,3.45,'2 Crispy Chick Grill'],
 [3386,2.20,'Cp F/Rnge Eggs'],[4009,0.79,'Sch Chilli C','was £1.30, may be a promo'],[7658,1.00,'Cp Fb Still 2Ltr'],
 [5404,2.65,'Cmplt Cln 4 760Shts','Andrex Complete Clean 4 rolls assumed; was £3.29, may be a promo'],[2641,1.64,'Jersey Green Fat R','2 x'],
 [3685,1.80,'Cp Baguettes','members £0.99, end date not shown'],[4604,1.31,'Aero Bbl Pmnt 92G'],[3557,1.40,'Cp Garlic Baguette'],
 [4632,1.60,'Pringl Salt&Vinegar','was £2.65, may be a promo'],[4618,1.60,'Pringles Original'],[2725,2.80,'Cp Naw Breaded Ham'],
 [4321,2.45,'Mcv Dk Choc Hbnbs'],[574,4.00,'Cp Garlic Kiev 260G'],[3433,4.72,'Cp Ht Chrnch Mni Flt','members £4.20, end date not shown'],
 [912,1.05,'Muller Cr Cnr Bn Ch','4 x'],[10263,0.55,'Malty Ht Chocolate'],[3314,3.40,'Cp Unsmkd B Bcn Thck','members £2.40, end date not shown'],
 [3523,4.30,'Cp Chk & Bac Psta Bk'],[10404,2.15,'Cp Tiger Bloomer','members £1.80, end date not shown'],[10264,0.42,'Hrlcks Instnt Scht','2 x'],
 [15850,1.05,'Cdbury Twnpt Btn','was £1.00'],[5150,0.85,'Cp Hv Tuna Flk Brine'],[18799,6.50,'Cp Beef Steak Mince','members £5.25, end date not shown'],
 [3966,1.65,'kg Ndle Crry 114G','3 x; offer £0.60 off each, end date not shown'],[8065,1.94,'Hula Hoops Bbq Beef','2 x; was £1.84'],[4509,2.85,'Cadbury Twirl Bites'],
 [8556,1.05,'Cp Gldn Vg Mcrw Rice','members £0.85, end date not shown'],[5012,1.00,'Cp Basmati Mcrw Rice'],[4589,1.84,'Mars 4Pack 160G','was £2.55, may be a promo'],
 [5149,0.70,'Cp Hon Val Chop Toma'],[897,2.55,'Hz Snghti Blonse'],[891,2.05,'Olde Oak Hot Dogs'],[3359,0.26,'Cp F/T Bananas','5 x; members £0.23, end date not shown'],
 [15968,2.30,'Cp C Muffins 4Pk'],[919,1.30,'Cp Closed Cups','members £1.15, end date not shown'],[4588,1.60,'Mars Duo 69G'],[915,1.05,'Kitkat Chnk Peanut B'],
 [5990,2.10,'Sure Ice Deodorant','Invisible Ice Fresh 200ml assumed; was £2.15'],[556,1.89,'Cp Cheese Baps 4S'],[3429,3.05,'Cornish Pasty'],
 [7304,1.94,'St P Croissants 6Pk','was £2.55, may be a promo'],[2937,2.00,'Cp Lem Cheeseck'],[12380,1.68,'Os Match Mint','was £2.40, may be a promo'],
 [1094,1.75,'Warb Wht/W.Meal','Warburtons offer £1.50, end date not shown'],[748,3.00,'Cp Mozz&Ched Mx Grtd','was £3.40'],
 [11092,6.35,'Hagndaz Sltd Caramel','members £4.15, end date not shown'],[2156,5.80,'Nutla I/Crem Tub'],[2966,1.95,'Cp Chc Trfle'],
 [1337,2.70,'Mr K Chrry Bkewlls'],[10609,2.20,'Cp Salted Btr 250G'],[1099,0.75,'Cp Still Mnrl Water'],
];
CO.forEach(([i,p,t,x]) => { C(i,p,t,x); gloss.push('Co-op,' + t + ',' + i + ','); });
const WA = [[888,1.63,'WR ESS SINGLE CREAM'],[8120,1.79,'SULA MINT HUMBUGS'],[15836,1.79,'SULA BUTTERSCOTCH'],[1098,2.04,'SPRITE NO SUGAR'],[16111,10.00,'BAILEYS','was £14, likely a Christmas offer']];
WA.forEach(([i,p,t,x]) => { W(i,p,t,x); if (t !== 'WR ESS SINGLE CREAM' && t !== 'SULA MINT HUMBUGS' && t !== 'BAILEYS') gloss.push('Waitrose,' + t + ',' + i + ','); });
// skipped: Lindt Choc 1.55 (bar not identifiable), Cp Crs Ps 300G 2.65 (crispy pancakes vs potato slices unclear), Cp Mash & Roast Pot (reduced to clear)
const NEWROWS = [
  ['Little Rolo Pouch', 1.31, 'Little Rolo Pouch (as printed Little Rolo Pouch, size not confirmed)', '🍫 Confectionery', '🍫'],
  ['Cp Ir Lmn Drz Cake', 2.89, 'Co-op Irresistible Lemon Drizzle Cake (as printed Cp Ir Lmn Drz Cake, size not confirmed)', '🍰 Cakes & Desserts', '🍋'],
];
const ids = lines.map(l => (l.match(/^\s*\{id:(\d+)/) || [])[1]).filter(Boolean).map(Number);
let id = Math.max(...ids) + 1, at = find(Math.max(...ids));
for (const [till, price, name, cat, icon] of NEWROWS) {
  const p = S.map(s => s + ':' + (s === 'coop' ? price : 0)).join(',');
  lines.splice(++at, 0, '  {id:' + id + ', name:' + JSON.stringify(name) + ', cat:' + JSON.stringify(cat) + ', icon:' + JSON.stringify(icon) + ', prices:{' + p + '}, upd:"11 Dec"}, // ' + MP + ': ' + till + ' ' + price.toFixed(2));
  gloss.push('Co-op,' + till + ',' + id + ',');
  id++;
}
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', NEWROWS.length, 'new rows, next id', id, ',', gloss.length, 'glossary lines');
