// Receipts sent 14 Dec 2026 (catalogue only): Co-op Millennium Park 13 Dec 11:53, Waitrose St Helier 334 12 Dec 14:17 (photo low-res: blurred middle lines skipped)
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
const MP = 'Co-op branch: Millennium Park (receipt 13 Dec 11:53)';
const WH = 'Waitrose branch: St Helier 334 (receipt 12 Dec 14:17)';
const C = (id, p, till, extra) => rec(id, 'coop', p, '13 Dec', MP + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
const W = (id, p, till, extra) => rec(id, 'waitrose', p, '12 Dec', WH + ': ' + till + ' ' + p.toFixed(2) + (extra ? ' (' + extra + ')' : ''));
[[2643,1.64,'Jersey Dairy 1% F'],[6979,1.39,'Cp Deli Sausages','4 x'],[6985,1.10,'Cp Dental Sticks Dog','5 x']]
  .forEach(([i,p,t,x]) => { C(i,p,t,x); gloss.push('Co-op,' + t + ',' + i + ','); });
// skipped: Cp Brt Lg Un Bf Jnts 11.55 (variable-weight joint)
[[18291,2.59,'TOBLERONE DARK','2 x'],[7528,1.34,"WR CHESTNUT M'ROOMS"],[14617,2.96,'SPROUT BROCCOLI P/P'],[7610,8.70,'WR NB BEEF MINCE 5%'],
 [16097,2.90,'WR BLUEBS'],[9618,1.28,'FAIRTRADE BANANAS','per kg'],[14203,7.40,'WR LARGE WHL CHICKEN','was £7.83'],
 [987,1.85,'JUS-ROL PUFF SHEET','2 x; was £2.32, may be a promo'],[18292,3.00,'LINDT DARK CHOC','2 x; was £3.48, may be a 2-for offer'],
 [16028,3.50,'LURPAK SALT SPREAD','was £4.35, may be a promo'],[7076,3.48,'WR PLADY APPLES 6S','was £2.78'],[13915,4.30,'WR BLANCHED HAZELNUT','size not confirmed']]
  .forEach(([i,p,t,x]) => W(i,p,t,x));
gloss.push('Waitrose,WR BLANCHED HAZELNUT,13915,');
// skipped (blurred, size unclear or by weight): stain remover, Scotts oats, F Berio oil, Marigold gloves, FG chicken & liver, mint thins,
// chestnuts, Philadelphia, Actimel, buttermilk, cheddar, leeks/parsnips/sweet potatoes/carrots loose, asparagus
fs.writeFileSync(f, lines.join('\n'), 'utf8');
const g0 = fs.readFileSync(fsG, 'utf8');
fs.writeFileSync(fsG, g0.replace(/\r?\n?$/, '\n') + gloss.join('\n') + '\n', 'utf8');
console.log('done,', gloss.length, 'glossary lines');
