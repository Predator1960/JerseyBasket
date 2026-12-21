// 21 Dec 2026 (b): Eamonn receipts (catalogue only): Morrisons Haute Croix 21 Dec + 20 Dec, Co-op Millennium Park 21 Dec, M&S St John 21 Dec; plus corrections to yesterday's herb and cream rows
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
  mo: ['morrisons', '21 Dec', 'Morrisons branch: Haute Croix (receipt 21 Dec 11:39)'],
  mp: ['morrisons', '20 Dec', 'Morrisons branch: Haute Croix (receipt 12:25, date faint, taken as 20 Dec from till number and points balance)'],
  cm: ['coop', '21 Dec', 'Co-op Millennium Park (receipt 21 Dec 15:18)'],
  ms: ['ms', '21 Dec', 'M&S branch: St John (receipt 21 Dec 11:29)'],
};
const R = (b, id, p, till, extra) => { const [s, d, n] = B[b]; rec(id, s, p, d, n + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : '')); };
const G = (b, till, id) => gloss.push({ mo: 'Morrisons', mp: 'Morrisons', cm: 'Co-op', ms: 'M&S' }[b] + ',' + till + ',' + id + ',');
const RG = (b, id, p, till, extra) => { R(b, id, p, till, extra); G(b, till, id); };
// corrections: put back the rows as they were before commit 5b20c460, keeping the receipt as a note
const before = require('child_process').execSync('git show 5b20c460~1:src/App.jsx', { cwd: require('path').resolve(__dirname, '..'), maxBuffer: 1 << 28 }).toString('utf8').split('\n');
const restore = (id, note) => { const l = before.find(x => new RegExp('^\\s*\\{id:' + id + '[,\\s]').test(x)); if (!l) throw new Error('no old row ' + id); lines[find(id)] = l; addNote(id, note); };
for (const [id, h] of [[16005, 'SAGE'], [18491, 'BASIL'], [19028, 'ROSEMARY'], [14619, 'THYME']])
  restore(id, 'Waitrose St Helier app receipt 20 Dec: WR CI ' + h + ' 2.09 (2 for £3), pack not identified, price not changed');
restore(450, 'WR ESS DOUBLE CREAM 2.09 on 20 Dec is the 300ml, see row 7562');
rec(7562, 'waitrose', 2.09, '20 Dec', 'Waitrose branch: St Helier 334 Scan&Go (app receipt, date cut off, sent 21 Dec): WR ESS DOUBLE CREAM 2.09');
// receipts
RG('mo', 3796, 3.70, 'B/EYE CHICKEN Q/POUNDER 2PK', '2 x; frozen mix and match, 3 for £6.30');
RG('mp', 455, 2.35, 'JSY DAIRY SALTED BUTTER');
RG('cm', 3155, 5.25, 'Cp Irres Aber Beef', 'burgers assumed from exact price');
RG('cm', 2725, 2.80, 'Cp Naw Breaded Ham');
RG('cm', 3131, 4.20, 'Heck 97% Sausages', 'members £3.50');
RG('ms', 8044, 1.65, 'CI 1LTR MILK');
RG('ms', 13302, 2.70, '500G TCH BUTT');
RG('ms', 18678, 0.60, 'CUSTARD CREAM');
RG('ms', 19040, 0.60, 'BOURBON CREAM');
const NEW = [
  ['mo','BIRDS EYE CRISPY CHICKEN GRILL',3.70,'Birds Eye Crispy Chicken Grills (as printed BIRDS EYE CRISPY CHICKEN GRILL, size not confirmed)','🧊 Frozen','🍗'],
  ['mp','MORRISONS MEDIUM WHITE LOAF',1.05,'Morrisons Medium White Loaf (size not confirmed)','🍞 Bread & Bakery','🍞'],
  ['ms','RST TURKEY ME',8.75,'M&S Roast Turkey (as printed RST TURKEY ME, product and size not confirmed)','🥩 Meat & Fish','🦃'],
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
