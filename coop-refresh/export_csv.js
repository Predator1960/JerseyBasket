const fs = require('fs');
let text = fs.readFileSync('src/App.jsx', 'utf8');
const spMatch = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/);
const start = text.indexOf('const BASE_PRODUCTS = [');
const endRel = text.indexOf('\n];', start);
const P = new Function(`${spMatch[0]}\n${text.slice(start, endRel + 3)}\nreturn BASE_PRODUCTS;`)();
const ids = new Set(); let dup = 0; P.forEach(p => { if (ids.has(p.id)) dup++; ids.add(p.id); });
const n = {}; P.forEach(p => { const k = p.name.toLowerCase(); n[k] = (n[k]||0)+1; });
console.log('dup ids', dup, 'exact-name dups', Object.values(n).filter(v=>v>1).length);
// Near-duplicates (added 3 Dec 2026): same words once spelling noise is removed ("Essential Waitrose & Partners" =
// "Waitrose Essential", Cp = Co-op, "Bottle"/"Crisps"/"Each"/"4PACK" ignored, word order ignored). Groups already
// looked at are in near_dup_ok.json; only NEW ones are printed, so a reworded duplicate is caught the day it arrives.
const DROP = new Set('tinned the of and with in a pack pk packs each ea loose bottle box can cans tub crisps flavour flavoured snacks snack served belgium fine for partners size not confirmed as printed x pc pcs s'.split(' '));
const ndKey = name => {
  let t = name.toLowerCase().replace(/\(as printed[^)]*\)|\(size not confirmed\)|size not confirmed|\(each\)/g, '')
    .replace(/essential waitrose\s*(&|and)?\s*partners|waitrose\s*(&|and)\s*partners\s*essentials?|essential waitrose|waitrose essentials?|waitrose ess\b|\bwr ess\b/g, 'waitrose essential')
    .replace(/waitrose\s*(&|and)\s*partners/g, 'waitrose').replace(/\bcp\b|\bco-op\b|\bco op\b/g, 'coop').replace(/\bwr\b/g, 'waitrose')
    .replace(/&/g, ' and ').replace(/[’'`]/g, '').replace(/(\d)\s*(litres?|liters?|ltrs?|lt)\b/g, '$1l').replace(/(\d)\s*(g|kg|ml|l|gm|gr|cl)\b/g, (m, d, u) => d + ({ gm: 'g', gr: 'g' }[u] || u))
    .replace(/\b1000g\b/g, '1kg').replace(/\b1000ml\b/g, '1l');
  const out = new Set();
  for (let w of t.split(/[^a-z0-9.%]+/)) {
    if (!w || DROP.has(w) || /^\d+(pack|pk|each|ea|roll|rolls|s|x\d+(\.\d+)?(ml|l|g)?)$/.test(w) || /^\d+x$/.test(w)) continue;
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !/^\d/.test(w)) w = w.slice(0, -1);
    out.add(w);
  }
  return out.size >= 2 ? [...out].sort().join(' ') : '';
};
const ndG = {}; P.forEach(p => { const k = ndKey(p.name); if (k) (ndG[k] = ndG[k] || []).push(p); });
const okPath = require('path').resolve(__dirname, 'near_dup_ok.json');
const ok = new Set(fs.existsSync(okPath) ? JSON.parse(fs.readFileSync(okPath, 'utf8')) : []);
const ndAll = Object.entries(ndG).filter(([, v]) => v.length > 1);
const ndNew = ndAll.filter(([, v]) => !ok.has(v.map(p => p.id).sort((x, y) => x - y).join(',')));
console.log('near-dup groups', ndAll.length, 'NEW', ndNew.length);
ndNew.slice(0, 20).forEach(([, v]) => console.log('  NEW near-dup:', v.map(p => p.id + ' ' + p.name).join(' || ')));
if (process.argv.includes('--accept-near-dups')) { fs.writeFileSync(okPath, JSON.stringify(ndAll.map(([, v]) => v.map(p => p.id).sort((x, y) => x - y).join(',')), null, 0) + '\n'); console.log('near_dup_ok.json updated'); }
const f = v => { const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const rows = [['ID','Product Name','Category','Co-op Price','Morrisons Price','M&S Price','Waitrose Price','Iceland Price','Alliance Price'].join(',')];
for (const p of P) rows.push([p.id, p.name, p.cat, p.prices.coop, p.prices.morrisons, p.prices.ms, p.prices.waitrose, p.prices.iceland, p.prices.alliance].map(f).join(','));
fs.writeFileSync('product-full-export.csv', rows.join('\n') + '\n', 'utf8');
console.log('Wrote', P.length);
require('./build_offers.js');   // refresh src/offersAuto.js (special offers)
