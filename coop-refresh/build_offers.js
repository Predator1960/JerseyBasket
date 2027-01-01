// Builds src/offersAuto.js from the price notes on the product rows in src/App.jsx:
//   "members £X until DD/MM/YY", "special offer £X until DD/MM/YY"  -> offer with an end date
//   "(receipt D Mon ...): ... members £X"                            -> member price seen on a receipt, no end date
// Runs by itself at the end of export_csv.js. Hand-typed offers live in src/offersManual.js.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const text = fs.readFileSync(path.join(root, 'src/App.jsx'), 'utf8');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0];
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const now = new Date(), today = iso(now), oldest = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14));
// dates on rows have no year: take the latest one that isn't in the future (so "30 Dec" read in January is last year)
const recent = (day, mon) => { const d = new Date(now.getFullYear(), MON.indexOf(mon), +day); return d > now ? new Date(now.getFullYear() - 1, MON.indexOf(mon), +day) : d; };
const SKIP = new Set([16291]);            // same fruit as 10584
const out = [];
for (const l of text.split('\n')) {
  const m = l.match(/^\s*(\{id:(\d+)[\s\S]*?\})\s*,?\s*\/\/(.*)$/); if (!m || SKIP.has(+m[2])) continue;
  if (!/members £|special offer £/.test(m[3])) continue;
  let o; try { o = new Function(spDef + '\nreturn ' + m[1] + ';')(); } catch { continue; }
  const reg = o.prices.coop; if (!(reg > 0) || (o.oos || []).includes('coop')) continue;
  let best = null;
  const offer = (price, card, until, seen) => { if (reg - price < 0.045) return; const c = { id:o.id, store:'coop', price, card, until, seen }; if (!best || (c.until && !best.until) || (!!c.until === !!best.until && (c.until || c.seen) > (best.until || best.seen))) best = c; };
  for (const x of m[3].matchAll(/(members|special offer) £([\d.]+) until (\d\d)\/(\d\d)\/(\d\d)/g)) { const u = `20${x[5]}-${x[4]}-${x[3]}`; if (u >= today) offer(+x[2], x[1] === 'members', u); }
  for (const seg of m[3].split(' | ')) {
    const r = seg.match(/receipt (\d{1,2}) ([A-Z][a-z]{2})\b/), p = seg.match(/members £([\d.]+\d)(?! until)/); if (!/Co-op/.test(seg) || !r || !p) continue;
    const d = recent(r[1], r[2]);
    const cd = String((o.upds && o.upds.coop) || o.upd || '').match(/^(\d+) (\w{3})/), checked = cd && iso(recent(cd[1], cd[2]));
    if (checked && checked > iso(d) && checked <= today) continue;   // price checked again since, and no offer noted: it has ended
    if (iso(d) >= oldest) offer(+p[1], true, undefined, iso(d));
  }
  if (best) out.push(best);
}
const line = o => `  { id:${o.id}, store:"${o.store}", price:${o.price}${o.card ? ', card:"Co-op members"' : ''}${o.until ? `, until:"${o.until}"` : `, seen:"${o.seen}"`} },`;
fs.writeFileSync(path.join(root, 'src/offersAuto.js'), '// Written by coop-refresh/build_offers.js, do not edit by hand (use offersManual.js)\nexport const AUTO_OFFERS = [\n' + out.map(line).join('\n') + '\n];\n');
console.log('offers', out.length, '(end date', out.filter(o => o.until).length + ', seen on receipt', out.filter(o => o.seen).length + ')');
