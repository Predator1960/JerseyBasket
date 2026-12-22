// Multi-buys and "% off" deals from coop-all.json -> src/offersDeals.js (Special Offers list). Run after coop_all_apply.js --apply.
// Plain "special offer £X" / "members £X" prices are not here: they are row notes, picked up by build_offers.js.
const fs = require('fs'), path = require('path'); const root = path.resolve(__dirname, '..') + '/';
const src = fs.readFileSync(__dirname + '/coop_all_apply.js', 'utf8');
const { P, catIndex, feedKeys, feed } = new Function('require', 'process', '__dirname', src.slice(0, src.indexOf('const SKIP')) + '\nreturn{P,catIndex,feedKeys,feed};')(require, process, __dirname);
const today = new Date().toISOString().slice(0, 10), money = s => /p$/.test(s) ? +s.slice(0, -1) / 100 : +s.replace('£', ''), show = v => '£' + v.toFixed(2);
function read(d, normal) {                       // -> { text, save (fraction), note } or null
  const members = /^members?\b/i.test(d), t = d.replace(/^members?\s*(offer|price)?\s*(only)?\s*/i, '').replace(/^FROZEN\s+/i, '').trim(); let m; const card = members;
  if ((m = t.match(/^(?:BUY )?(?:ANY )?(\d+) FOR (£[\d.]+|\d+p)$/i))) { const v = money(m[2]); return { card, text: `${/any/i.test(t) ? 'Any ' : ''}${m[1]} for ${show(v)}`, save: 1 - v / (m[1] * normal) }; }
  if ((m = t.match(/^(?:BUY )?(?:ANY )?(\d) FOR (\d)$/i))) return { card, text: `${m[1]} for ${m[2]}`, save: 1 - m[2] / m[1], note: /any/i.test(t) ? 'Mix and match' : undefined };
  if (/^BUY ONE GET ONE FREE$/i.test(t)) return { card, text: 'Buy one get one free', save: .5 };
  if ((m = t.match(/^(?:SAVE )?(\d+)%(?: OFF)?$/i))) return { card, text: `${m[1]}% off, about ${show(Math.round(normal * (100 - m[1])) / 100)}`, save: m[1] / 100 };
  if ((m = t.match(/^SAVE £([\d.]+)$/i)) && +m[1] < normal) return { card, text: `£${(+m[1]).toFixed(2)} off, now ${show(normal - m[1])}`, save: m[1] / normal };
  if (/\+/.test(t) && (m = t.match(/^(.*?)\s*(£[\d.]+)$/))) return { card, text: `Meal deal ${show(money(m[2]))}`, save: 0.05, note: m[1].replace(/^BUY (ANY )?/i, '').replace(/(\d)([A-Za-z])/g, '$1 $2').replace(/\s*\+\s*/g, ' + ').toLowerCase() };
  return null;
}
const out = [], seen = new Set(), skipped = {}; let poor = 0;
for (const f of feed) {
  if (/^Tobacco/.test(((f.categories || {}).lvl1 || [])[0] || '') || (f.stock_details && f.stock_details.out_of_stock)) continue;
  const normal = (f.original_price > f.price ? f.original_price : f.price) / 100; let best = null;
  for (const d of f.deals || []) { const until = String(d.end_date).slice(0, 10); if (until < today || String(d.start_date).slice(0, 10) > today) continue;
    const t = (d.till_description || '').trim(), r = read(t, normal); if (!r) { if (!/^(Special Offer|Members? (Price|Offer)( Only)? (£|\d+p))/i.test(t)) skipped[t] = (skipped[t] || 0) + 1; continue; }
    if (r.save < 0.045) { poor++; continue; } if (!best || r.save > best.save) best = { ...r, until }; }
  if (!best) continue;
  for (const k of feedKeys(f)) for (const p of catIndex.get(k) || []) if (!seen.has(p.id) && p.prices.coop > 0 && !(p.oos || []).includes('coop')) {
    const a = (p.name.match(/\b(\d+)s$/i) || [])[1], b = (String(f.actual_size || '').match(/^(\d+)S$/i) || [])[1]; if (a && b && a !== b) continue;
    seen.add(p.id); out.push({ id: p.id, ...best }); }
}
fs.writeFileSync(root + 'src/offersDeals.js', '// Written by coop-refresh/coop_deals.js, do not edit by hand\nexport const DEAL_OFFERS = [\n' + out.map(o => `  { id:${o.id}, store:"coop", text:${JSON.stringify(o.text)}, save:${Math.round(o.save * 100)}${o.card ? ', card:"Co-op members"' : ''}, until:"${o.until}"${o.note ? `, note:${JSON.stringify(o.note)}` : ''} },`).join('\n') + '\n];\n');
const c = {}; out.forEach(o => c[o.text] = (c[o.text] || 0) + 1); console.log('deals', out.length, 'no real saving', poor, 'skipped', skipped); console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 14));
