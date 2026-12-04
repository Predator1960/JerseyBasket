// 4 Dec 2026: meal-pack basics. Remove guessed (undated) store prices; set real same-size prices from Snappy Shopper (Alliance/Iceland, 4 Dec) and the Co-op feed (11 Nov).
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
// fix(id, {store: [price, date, source]}): every undated price on the row is removed, then the listed real prices are set
const SN = 'Snappy Shopper 4 Dec';
function fix(id, real, note) {
  rewrite(id, o => {
    const dateOf = st => (o.upds ? o.upds[st] : o.upd) || '';
    const prices = {}, upds = {};
    S.forEach(st => { if (o.prices[st] > 0 && dateOf(st)) { prices[st] = o.prices[st]; upds[st] = dateOf(st); } });
    Object.entries(real).forEach(([st, [p, d]]) => { prices[st] = p; upds[st] = d; });
    S.forEach(st => { o.prices[st] = prices[st] || 0; });
    o.upds = upds;
    const ds = Object.values(upds); o.upd = ds.length ? ds.reduce((a, b) => (dval(b) > dval(a) ? b : a)) : undefined;
    if (!ds.length) { delete o.upds; delete o.upd; }
  }, '4 Dec: guessed store prices removed' + (note ? '; ' + note : ''));
}
fix(105, { alliance: [1.25, '4 Dec'], iceland: [1.40, '4 Dec'] }, SN + ': Alliance Waitrose Essential Carrots 1kg 1.25, Iceland Carrots 1kg 1.40');
fix(106, { coop: [0.95, '11 Nov'], alliance: [1.65, '4 Dec'], waitrose: [1.05, '22 Nov'] }, 'Co-op Parsnips 500g 0.95 (feed 11 Nov); Alliance Waitrose Essential Parsnips 500g 1.65 (' + SN + '); Waitrose 1.05 from receipt row 17980');
fix(400, { coop: [1.19, '11 Nov'], alliance: [2.10, '4 Dec'] }, 'Co-op Cook\'s Kitchen Gravy Granules 170g 1.19 (feed 11 Nov); Alliance Waitrose Essential Gravy Granules 170g 2.10 (' + SN + ')');
fix(52, { alliance: [7.65, '4 Dec'] }, SN + ': Alliance only 500g beef mince is Shazans 7.65; Iceland has 450g 5.75 (not 500g)');
fix(181, { coop: [0.95, '11 Nov'], alliance: [1.50, '4 Dec'] }, 'Co-op Italian Spaghetti 500g 0.95 (feed 11 Nov); Alliance Waitrose Essential Spaghetti 500g 1.50 (' + SN + ')');
fix(184, { alliance: [1.10, '4 Dec'], iceland: [0.80, '4 Dec'] }, SN + ': Alliance Waitrose Essential 1.10; Iceland Don Mario 0.80 regular (on offer 0.45)');
fix(107, {}, '');
fix(110, { iceland: [1.40, '4 Dec'] }, SN + ': Iceland Garlic 1.40; Alliance none');
fix(219, { coop: [3.00, '11 Nov'], alliance: [3.65, '4 Dec'], iceland: [3.65, '4 Dec'] }, 'Oxo 12 Beef 71g: Co-op 3.00 (feed 11 Nov); Alliance and Iceland regular 3.65 (on offer 2.20 / 2.10, ' + SN + ')');
fix(188, { coop: [1.10, '11 Nov'], alliance: [1.10, '4 Dec'], iceland: [1.10, '4 Dec'] }, 'Co-op Red Kidney Beans 400g 1.10 (feed 11 Nov); Alliance Waitrose Essential 400g 1.10, Iceland Heera 400g 1.10 (' + SN + ')');
fix(103, { coop: [2.00, '11 Nov'], alliance: [3.10, '4 Dec'] }, 'Co-op Jsy Mixed Peppers 3s 2.00 (feed 11 Nov); Alliance Waitrose Sweet Peppers 3s 3.10 (' + SN + ')');
fix(197, { coop: [1.95, '11 Nov'], alliance: [2.60, '4 Dec'], iceland: [3.20, '4 Dec'] }, 'Co-op Long Grain Rice 1kg 1.95 (feed 11 Nov); Alliance Waitrose Essential 1kg 2.60, Iceland Tilda Everyday 1kg 3.20 (' + SN + ')');
fix(51, { alliance: [8.00, '4 Dec'] }, SN + ': Alliance Waitrose Medium Whole Chicken 1.5kg 8.00');
fix(97, { coop: [1.45, '11 Nov'], iceland: [1.40, '4 Dec'] }, 'Co-op Broccoli 1.45 (feed 11 Nov); Iceland Broccoli 1.40 (' + SN + ')');
fix(48, {}, 'no same-size real price found (500g); see the real chicken breast rows');
fix(196, { alliance: [3.60, '4 Dec'], iceland: [2.70, '4 Dec'] }, SN + ': Alliance Waitrose Essential Basmati 1kg 3.60, Iceland Tilda Everyday 1kg 2.70');
fix(39, {}, 'no same-size real price found');
fix(16, { alliance: [2.60, '4 Dec'] }, SN + ': Alliance Jersey Butter Salted 250g 2.60');
fix(423, { alliance: [1.00, '4 Dec'], iceland: [0.95, '4 Dec'] }, SN + ': Alliance 1.00, Iceland 0.95');
fix(128, {}, 'no same-size real price found');
fix(63, { alliance: [3.30, '4 Dec'], iceland: [3.10, '4 Dec'] }, SN + ': Alliance Richmond 8 Thick 410g 3.30, Iceland 8 Pork Sausages 3.10');
fix(136, { alliance: [2.20, '4 Dec'] }, SN + ': Alliance Young\'s 10 Fish Fingers 250g 2.20');
fix(512, { coop: [3.90, '11 Nov'], alliance: [4.70, '4 Dec'] }, 'McCain Straight Home Chips 1kg: Co-op 3.90 (feed 11 Nov), Alliance 4.70 (' + SN + ')');
fix(509, { coop: [3.00, '11 Nov'], alliance: [3.65, '4 Dec'] }, 'Cathedral City Mature Grated 180g: Co-op 3.00 (feed 11 Nov), Alliance 3.65 (' + SN + ')');
fix(190, { alliance: [0.95, '4 Dec'] }, SN + ': Alliance Waitrose Essential Baked Beans 420g 0.95');
fix(124, {}, 'no same-size real price found (2.5kg)');
fs.writeFileSync(f, lines.join('\n'), 'utf8');
console.log('done');
