// Turns the Iceland / Alliance reductions into src/offersStores.js (Special Offers list).
//   node iceland-refresh/store_offers.js <offers.txt> <YYYY-MM-DD seen> [--apply]
// offers.txt: one offer per line, "A|name|price|was" or "I|name|price|was" (A = Alliance, I = Iceland), in-stock items only,
// taken from the category pages (price.wasPrice > price.price). Leave out the mix and match pages: they are "Delivery Only".
// Where the row's stored price IS the offer price, the row is put back to the normal ("was") price.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..') + '/', SEEN = process.argv[3], APPLY = process.argv.includes('--apply');
if (!/^\d{4}-\d\d-\d\d$/.test(SEEN || '')) throw new Error('give the date seen');
const D = +SEEN.slice(8) + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+SEEN.slice(5, 7) - 1];
const text = fs.readFileSync(root + 'src/App.jsx', 'utf8'), lines = text.split('\n');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0], s0 = text.indexOf('const BASE_PRODUCTS = [');
const P = new Function(spDef + '\n' + text.slice(s0, text.indexOf('\n];', s0) + 3) + '\nreturn BASE_PRODUCTS;')();
const src = fs.readFileSync(__dirname + '/snappy_apply.js', 'utf8');
const { toks, key, catKeys } = new Function(src.slice(src.indexOf('const norm ='), src.indexOf('const catIndex')) + '\nreturn{toks,key,catKeys}')();
const idx = new Map(); P.forEach(p => catKeys(p.name).forEach(k => idx.set(k, [...(idx.get(k) || []), p])));
const at = new Map(); lines.forEach((l, i) => { const m = l.match(/^\s*\{id:(\d+)/); if (m) at.set(+m[1], i); });
const ORDER = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'];
const out = [], seen = new Set(), fixed = [], capped = []; let small = 0, unmatched = 0;
for (const l of fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean)) {
  const [k, name, pr, w] = l.split('|'), store = k === 'A' ? 'alliance' : 'iceland', price = require('./shelf_price.js')(store, +pr); let was = +w;
  const p = (idx.get(key(toks(name))) || []).find(x => x.prices[store] > 0);
  if (!p) { unmatched++; continue; }
  if (seen.has(p.id + store)) continue; seen.add(p.id + store);
  const cur = p.prices[store], same = Math.abs(cur - price) < 0.01;
  if (!same && cur > price && was > cur * 1.15) { capped.push(`${name} was ${was} -> ${cur}`); was = cur; }   // "was" out of line with the price we know: use ours
  if (was <= price || price / was > 0.9) { small++; continue; }                                             // under 10% off: not worth listing
  if (same) {
    const i = at.get(p.id); let r = lines[i];
    if (!new RegExp('(^|\\| |// )' + store + ' [^|]*receipt', 'i').test(r)) {
      const spm = r.match(/prices:sp\(([\d.]+),\[([^\]]*)\]\)/);
      if (spm) r = r.replace(spm[0], 'prices:{' + ORDER.map(s => s + ':' + (s === store ? was : p.prices[s])).join(',') + '}');
      else r = r.replace(new RegExp('(prices:\\{[^}]*' + store + ':)[\\d.]+'), '$1' + was);
      if (r === lines[i]) throw new Error('row format ' + p.id);
      const note = `${store} offer £${price.toFixed(2)} seen ${D}, normal price ${was.toFixed(2)}`;
      lines[i] = /\}\s*,?\s*\/\/ /.test(r) ? r + ' | ' + note : r + ' // ' + note; fixed.push(p.id);
    }
  }
  out.push({ id: p.id, store, price, was });
}
console.log({ offers: out.length, alliance: out.filter(o => o.store === 'alliance').length, iceland: out.filter(o => o.store === 'iceland').length, under10pc: small, unmatched, rowsPutBackToNormal: fixed.length, wasCapped: capped.length }); console.log(capped.join('\n'));
if (APPLY) {
  fs.writeFileSync(root + 'src/offersStores.js', `// Written by iceland-refresh/store_offers.js, do not edit by hand\nconst SEEN = "${SEEN}";\nexport const STORE_OFFERS = [\n` + out.map(o => `  { id:${o.id}, store:"${o.store}", price:${o.price}, was:${o.was}, seen:SEEN },`).join('\n') + '\n];\n');
  fs.writeFileSync(root + 'src/App.jsx', lines.join('\n')); console.log('written');
}
