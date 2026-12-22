// One-off, 22 Dec 2026: the Co-op refresh that morning added products Co-op had only reworded. Each pair is new id : the row we already had.
// The old row keeps its id (saved lists keep working) and takes today's Co-op price, date, stock and offer; the new id redirects via MERGED_IDS. Do not run again.
const fs = require('fs'), path = require('path'); const R = path.resolve(__dirname, '..') + '/';
const PAIRS = `19090:10822 19100:11400 19140:12024 19148:16916 19161:5833 19167:10845 19180:15697 19205:9023 19210:16270 19227:7043 19241:12515 19249:4447 19250:16495 19259:11372 19265:4280 19268:3006 19270:9357 19271:4335 19272:4334 19274:9455 19276:9416 19280:3015 19286:3791 19291:11119 19325:11784 19349:10434 19352:11016 19353:5402 19356:11306 19370:5393 19374:10651 19486:16779 19497:16801 19505:16823 19528:16911 19532:16929 19554:11393 19569:16912 19576:16922 19222:11474 19124:11396 19220:7033 19306:5028 19092:8777 19226:7047 19321:6227 19375:16474 19162:16744 19425:16624 19251:16496 19225:7036 19285:11651 19320:6224 19346:5037 19376:16482 19472:16753 19101:3252 19307:4583 19341:4396 19355:5599 19491:16793 19513:16854 19146:17017 19159:6275 19212:4597 19256:11370 19279:7113 19329:4219 19350:10316 19351:11015 19369:5447 19383:16512 19406:16583 19407:17661 19447:16702 19458:16721 19477:16761 19490:16787 19522:16891 19269:4281 19112:6467 19126:4191 19173:1446 19196:6524 19203:5897 19264:4279 19283:16732 19403:16572 19404:16578 19410:16595 19422:16621 19446:17691 19448:16703 19466:16743 19492:16794 19517:16870 19519:16873 19525:16899 19129:4902 19139:5974 19164:4903 19166:4962 19308:4904 19147:4915 19318:12342 19324:5803 19451:16706 19143:11867 19108:4963 19115:3538 19128:4906 19151:3174 19165:17016 19204:8863 19254:11369 19266:4487 19278:6442 19401:16560 19411:16601 19413:16612 19417:16616 19420:16619 19441:16686 19449:16704 19463:16734 19489:16784 19500:16807 19512:16843 19530:16925 19535:16944 19315:4584 19317:4585 19367:10332 19537:16949 19263:4556 19107:10766 19255:3059 19382:16508 19120:11330 19183:1467 19182:1411 19190:6532 19273:4558 19289:6191 19294:16748 19303:16751 19305:16764 19478:16762 19326:5534 19340:10378 19357:17649 19371:4315 19377:16484 19381:16503 19427:16628 19474:16756 19475:16758 19496:16800 19509:16832 19531:16927 19549:17018 19142:4905 19261:12279 19298:10672 19409:16592 19418:16617 19462:16730 19514:16862 19539:16951 19097:3675 19106:12838 19144:3978 19312:3979 19160:2014 19187:16973 19188:16243 19198:4863 19224:2989 19262:12443 19282:16499 19337:4824 19345:10767 19347:9928 19379:9498 19428:16630 19429:16633 19432:16659 19436:16671 19454:16712 19468:16747 19479:16763 19482:16772 19495:16799 19498:16802 19507:16825 19521:16880 19527:16909 19538:16950 19547:17014 19550:17021 19311:4918 19364:11818 19402:16561 19524:16893 19533:16931 19423:16622 19457:16720 19467:16745 19476:16759 19515:16866 19211:16563 19260:17026 19304:12132 19319:16774 19431:16657 19455:16713 19470:16750 19473:16754 19480:16766 19481:16771 19501:16810 19534:16937 19247:14652`.split(/\s+/).map(p => p.split(':').map(Number));
const src = fs.readFileSync(R + 'coop-refresh/coop_all_apply.js', 'utf8');
const UPD = '22 Dec', TODAY = new Date('2026-12-22');
const { setCoop, stampCoop, setOos, updateComment } = new Function('UPD', 'TODAY', src.slice(src.indexOf('function setCoop('), src.indexOf('const stats = {')) + '\nreturn {setCoop,stampCoop,setOos,updateComment};')(UPD, TODAY);
let text = fs.readFileSync(R + 'src/App.jsx', 'utf8');
const sp = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0], st = text.indexOf('const BASE_PRODUCTS = [');
const P = new Map(new Function(`${sp}\n${text.slice(st, text.indexOf('\n];', st) + 3)}\nreturn BASE_PRODUCTS;`)().map(p => [p.id, p]));
let lines = text.split('\n'); const at = new Map(); lines.forEach((l, i) => { const m = l.match(/^\s*\{id:(\d+)/); if (m) at.set(+m[1], i); });
const mi = lines.findIndex(l => l.startsWith('const MERGED_IDS = {')), ri = lines.findIndex(l => l.startsWith('const RETIRED_IDS = {'));
const obj = i => JSON.parse(lines[i].match(/\{.*\}/)[0]); const merged = obj(mi), retired = obj(ri);
const alias = JSON.parse(fs.readFileSync(R + 'coop-refresh/aliases.json', 'utf8'));
const drop = new Set(), used = new Set(), log = [];
for (const [n, o] of PAIRS) {
  const a = P.get(n), b = P.get(o); if (!a || !b) throw new Error('missing ' + n + ':' + o); if (used.has(o) || drop.has(n)) throw new Error('twice ' + n + ':' + o); used.add(o);
  if (retired[o] || merged[o]) throw new Error('old row is redirected ' + o);
  let l = lines[at.get(o)]; const others = ['morrisons', 'ms', 'waitrose', 'iceland', 'alliance'].some(s => (b.prices[s] || 0) > 0);
  if (/upds?:\{[^}]*coop:"22 Dec"/.test(l) || (!others && /upd:"22 Dec"/.test(l))) throw new Error('old row was in today\'s feed ' + n + ':' + o + ' ' + b.name);
  if (Math.abs((b.prices.coop || 0) - a.prices.coop) > .004) log.push(`${o} ${b.name}: ${b.prices.coop} -> ${a.prices.coop}`);
  l = setCoop(l, a.prices.coop); l = stampCoop(l, b); l = setOos(l, (a.oos || []).includes('coop'));
  const nc = (lines[at.get(n)].match(/\/\/ (.*)$/) || [])[1]; l = updateComment(l, nc || null);
  if (!others) l = l.replace(/name:\s*"(?:[^"\\]|\\.)*"/, () => 'name:' + JSON.stringify(a.name)); else alias[b.name] = o;
  alias[a.name] = o; lines[at.get(o)] = l; merged[n] = o; drop.add(n);
}
for (const k in merged) if (drop.has(merged[k])) merged[k] = merged[merged[k]];
for (const k in retired) if (drop.has(parseInt(retired[k]))) retired[k] = merged[parseInt(retired[k])] + '-' + retired[k].split('-')[1];
lines[mi] = lines[mi].replace(/\{.*\}/, () => JSON.stringify(merged)); lines[ri] = lines[ri].replace(/\{.*\}/, () => JSON.stringify(retired));
// KP Meanies: 110g on the till (22 Dec receipt) and in the feed's size field
const k = at.get(10121); lines[k] = lines[k].replace('Meanies 100g', 'Meanies 110g'); alias['KP Pickled Onion Flavour Meanies 100g'] = 10121;
lines = lines.filter(l => { const m = l.match(/^\s*\{id:(\d+)/); return !(m && drop.has(+m[1])); });
fs.writeFileSync(R + 'src/App.jsx', lines.join('\n')); fs.writeFileSync(R + 'coop-refresh/aliases.json', JSON.stringify(alias, null, 1) + '\n');
console.log('merged', drop.size, 'max id left', Math.max(...lines.map(l => +(l.match(/^\s*\{id:(\d+)/) || [])[1] || 0)), '\nprice changed on the old row:\n' + log.join('\n'));
