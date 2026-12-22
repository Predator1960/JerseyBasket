// Finds the same product listed as separate rows, by barcode, across the Co-op, Iceland and Alliance files. Report only, changes nothing.
//   node coop-refresh/barcode_matches.js [out.json]      (DATA=folder holding coop-all.json, iceland-all.json, alliance-supermarket-all.json)
const fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '..') + '/', DATA = (process.env.DATA || ROOT).replace(/\/?$/, '/');
const text = fs.readFileSync(ROOT + 'src/App.jsx', 'utf8');
const sp = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0], st = text.indexOf('const BASE_PRODUCTS = [');
const P = new Function(`${sp}\n${text.slice(st, text.indexOf('\n];', st) + 3)}\nreturn BASE_PRODUCTS;`)(), byId = new Map(P.map(p => [p.id, p]));
const MERGED = JSON.parse(text.match(/const MERGED_IDS = (\{.*?\});/)[1]), ALIAS = JSON.parse(fs.readFileSync(__dirname + '/aliases.json', 'utf8'));
const src = fs.readFileSync(__dirname + '/coop_all_apply.js', 'utf8');
const { norm, toks, key, catKeys, feedKeys } = new Function('require', '__dirname', src.slice(src.indexOf('const norm ='), src.indexOf('const catIndex')) + '\nreturn{norm,toks,key,catKeys,feedKeys};')(require, __dirname);
const ix = new Map(), add = (k, id) => { const a = ix.get(k) || new Set(); a.add(id); ix.set(k, a); };
P.forEach(p => catKeys(p.name).forEach(k => add(k, p.id)));
for (const [n, id] of Object.entries(ALIAS)) { const t = MERGED[id] || id; if (byId.has(t)) catKeys(n).forEach(k => add(k, t)); }
const read = f => { try { return JSON.parse(fs.readFileSync(DATA + f, 'utf8')); } catch (e) { console.log('no file', f); return []; } };
const ean = e => { const s = String(e || '').replace(/\D/g, '').replace(/^0+/, ''); return s.length >= 7 && s.length <= 14 && !/^2\d{11,12}$/.test(s) ? s : null; };   // 2xxxx = shop's own weigh-scale code
const bar = new Map(), stat = {};
function link(store, name, codes, keys) {
  const s = stat[store] = stat[store] || { items: 0, linked: 0, ambiguous: 0 }; s.items++;
  const ids = new Set(); keys.forEach(k => (ix.get(k) || []).forEach(i => ids.add(i)));
  const good = [...ids].filter(i => byId.get(i).prices[store] > 0); if (!good.length) return; if (good.length > 1) { s.ambiguous++; return; } s.linked++;
  codes.map(ean).filter(Boolean).forEach(c => { const m = bar.get(c) || new Map(); const v = m.get(good[0]) || {}; v[store] = name; m.set(good[0], v); bar.set(c, m); });
}
read('coop-all.json').forEach(f => link('coop', f.description, [f.ean, ...(f.eans || [])], feedKeys(f)));
read('iceland-all.json').forEach(f => link('iceland', f.name, [f.ean], [key(toks(f.name))]));
read('snappy-iceland-5dec.json').forEach(f => link('iceland', f.name, [f.ean], [key(toks(f.name))]));
read('alliance-supermarket-all.json').forEach(f => link('alliance', f.name, [f.ean], [key(toks(f.name))]));
console.log(stat);
const par = new Map(), root = x => { while (par.has(x) && par.get(x) !== x) x = par.get(x); return x; };
for (const m of bar.values()) { const a = [...m.keys()]; a.forEach(i => { if (!par.has(i)) par.set(i, i); }); a.slice(1).forEach(i => par.set(root(i), root(a[0]))); }
const groups = new Map(); for (const i of par.keys()) { const r = root(i); groups.set(r, [...(groups.get(r) || []), i]); }
const G = [...groups.values()].filter(g => g.length > 1);
// each group: is it safe? same shop must not show two different prices, and sizes written in the names must not disagree
const ST = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'];
function size(n) { let t = norm(n).replace(/(\d+(?:\.\d+)?)cl\b/g, (m, a) => a * 10 + 'ml').replace(/(\d+(?:\.\d+)?)kg\b/g, (m, a) => a * 1000 + 'g').replace(/(\d+(?:\.\d+)?)l\b/g, (m, a) => a * 1000 + 'ml'); let m;
  if ((m = t.match(/(\d+)\s*x\s*(\d+(?:\.\d+)?)(g|ml)/))) return [m[1] * m[2], +m[2]]; const all = [...t.matchAll(/(\d+(?:\.\d+)?)(g|ml)\b/g)].map(x => +x[1]); return all; }
const out = G.map(g => { const rows = g.map(i => byId.get(i)).sort((a, b) => a.id - b.id), why = [];
  for (const s of ST) { const v = [...new Set(rows.map(r => r.prices[s] || 0).filter(x => x > 0))]; if (v.length > 1) why.push('two ' + s + ' prices ' + v.join('/')); }
  const zs = rows.map(r => size(r.name)).filter(z => z.length); if (zs.length > 1 && !zs[0].some(a => zs.slice(1).every(z => z.some(b => Math.abs(a - b) <= 0.03 * Math.max(a, b))))) why.push('sizes differ');
  return { ids: rows.map(r => r.id), rows: rows.map(r => ({ id: r.id, name: r.name, prices: Object.fromEntries(ST.filter(s => r.prices[s] > 0).map(s => [s, r.prices[s]])) })), why }; });
const cnt = p => ST.filter(s => p[s] > 0).length, now = P.filter(p => cnt(p.prices) > 1).length;
const after = set => { let n = now, less = 0; set.forEach(o => { const u = {}; o.rows.forEach(r => { if (cnt(r.prices) > 1) n--; Object.assign(u, r.prices); }); if (cnt(u) > 1) n++; less += o.rows.length - 1; }); return { compared: n, rowsFewer: less, listed: P.length - less }; };
const safe = out.filter(o => !o.why.length), check = out.filter(o => o.why.length);
console.log('compared at 2+ shops now', now, '\ngroups', out.length, 'agree', safe.length, 'need a look', check.length, '\nif the ones that agree are merged', after(safe), '\nif all are merged', after(out));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ safe, check }, null, 1));
