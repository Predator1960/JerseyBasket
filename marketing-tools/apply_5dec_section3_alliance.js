// 5 Dec 2026, catalogue clean-up Section 3: guessed (undated) Alliance prices.
// Matched rows get the real Alliance price from a full Snappy Shopper crawl of Alliance Supermarket, Jersey (store 5456, 5 Dec 2026:
// 175 category pages, 4,772 products; regular price, wasPrice if on offer). Same product and same size only, eye-checked 5 Dec.
// Generic rows (e.g. "Double Cream (300ml)") are matched to Alliance's basic same-size item, usually Waitrose Essential.
// Unmatched rows lose the guessed Alliance price, unless it is the row's only price. Only the alliance price and alliance date are touched.
const fs = require('fs');
const ROOT = require('path').resolve(__dirname, '..') + '/';
const f = ROOT + 'src/App.jsx';
const text = fs.readFileSync(f, 'utf8');
if (text.includes('\r')) throw new Error('CRLF present');
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0];
const lines = text.split('\n');
const S = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dval = d => { const m = String(d || '').match(/^(\d+)\s+(\w+)/); return m ? MON.indexOf(m[2].slice(0, 3)) * 40 + +m[1] : -1; };
const evalRow = l => new Function(spDef + '\nreturn ' + l.replace(/^\s*/, '').replace(/\}\s*,?\s*(\/\/.*)?$/, '}') + ';')();
const ser = v => Array.isArray(v) ? '[' + v.map(ser).join(',') + ']' : (v && typeof v === 'object') ? '{' + Object.keys(v).map(k => k + ':' + ser(v[k])).join(',') + '}' : JSON.stringify(v);
const rowText = o => '  {' + Object.keys(o).map(k => k + ':' + (k === 'prices' ? '{' + S.map(s => s + ':' + (+(o.prices[s] || 0).toFixed(2))).join(',') + '}' : ser(o[k]))).join(', ') + '}';
const commentOf = l => { const m = l.match(/\}\s*,?\s*(\/\/.*)$/); return m ? m[1] : ''; };
const D = '5 Dec';
// [row id, Snappy item id, Snappy Alliance product name, regular price]
const MATCH = [
  [8,22141920,"Waitrose Essential Free Range White Eggs 6pk",2.1],
  [9,22507019,"Waitrose Free Range Mixed Size Blacktail 12pk",4.85],
  [12,22084352,"Galbani Mozzarella 125g",2.65],
  [13,22516867,"Waitrose Essential French Brie 200g",3.1],
  [17,22515115,"Waitrose Essential Unsalted Dairy Butter 250g",3.25],
  [19,22516002,"Waitrose Essential Greek Style Yoghurt 500g",2.2],
  [20,22515809,"Waitrose Essential Low Fat Natural Yoghurt 500g",2],
  [23,22517437,"Waitrose Creme Fraiche 300ml",2.4],
  [24,22516848,"Waitrose Essential Double Cream 300ml",2.95],
  [25,22515225,"Waitrose Essential Single Cream 300ml",2.1],
  [26,22516855,"Waitrose Essential Cottage Cheese 300g",2.3],
  [38,22497780,"Waitrose Large Tortilla Wraps 8pk",2.2],
  [456,22497780,"Waitrose Large Tortilla Wraps 8pk",2.2],
  [43,22534663,"Waitrose Ciabatta Rolls 4s",2.15],
  [49,22140317,"Waitrose & Partners Essential Chicken Thighs 1kg",5.25],
  [50,22085534,"Shazans Chicken Drumsticks 1kg",6.1],
  [389,22140106,"Waitrose Partners British Beef Sirloin Steak 200g",10.25],
  [57,22140161,"Waitrose Essential Free Range British Pork Hampshire Breed Mince 12% Fat 500g",3.7],
  [69,22141926,"Waitrose Scottish Salmon Fillets 2pk 260g",8.2],
  [70,22140049,"Waitrose Partners Scottish Mild Oak Smoked Salmon 100g",7.3],
  [76,22085962,"John West Tuna Chunks in Brine 4 x 132g",5.3],
  [77,22142113,"Waitrose Essential Sardines In Sunflower Oil 120g",1.85],
  [82,22141862,"Waitrose & Partners Granny Smiths Apples 6 Pack",3.25],
  [91,22140060,"Waitrose Essential Red Seedless Grapes 500g",3.6],
  [563,22140066,"Waitrose Essential Green Seedless Grapes 500g",3.6],
  [384,22140066,"Waitrose Essential Green Seedless Grapes 500g",3.6],
  [98,22141803,"Waitrose Cauliflower",2.35],
  [100,22140371,"Waitrose Essential Kale 200g",1.65],
  [101,22141908,"Waitrose Essential Mixed Salad 100g",1.5],
  [109,22140400,"Waitrose Red Onions 3pack",1.65],
  [119,22140145,"Waitrose Essential Celery",1.25],
  [120,22140053,"Waitrose Essential Iceberg Lettuce 250g",1.35],
  [122,22141893,"Waitrose & Partners Sweetcorn 2 Pack",2.2],
  [141,22140155,"Waitrose Frozen Edamame Beans 500g",3.8],
  [541,22083329,"The Ice Co Super Cubes 1kg",1.9],
  [148,22515683,"Waitrose Essential Pure Orange Juice 1litre",2.5],
  [149,22398120,"Waitrose Pressed Apple Juice 1litre",3.1],
  [547,22086601,"Actimel Blueberry Immunity Yoghurt Drink Multipack, 8x100g",5.45],
  [150,22515779,"Waitrose Essential Nas Cranberry Juice Drink 1L",1.9],
  [152,22398052,"Waitrose Essential Still Natural Mineral Water 2 Litres",1.3],
  [153,22398055,"Waitrose Essential Sparkling Natural Mineral Water 2 Litres",1.1],
  [154,22083987,"Coca-Cola Original Taste 1.75L",3.75],
  [175,22827836,"Waitrose London Dry Gin 37.5% 70cl",23.1],
  [176,22398085,"Waitrose Vodka 37.5% 70cl",20.9],
  [177,22827876,"Waitrose Blended Scotch Whisky 40% 70cl",22],
  [172,22398118,"Waitrose Prosecco 75cl",9.99],
  [180,22515694,"Waitrose Essential Penne Pasta 500g",1.5],
  [182,22506976,"Waitrose Fusilli Pasta 500g",2.45],
  [186,22398061,"Waitrose Essential Passata Sieved Italian Tomatoes 680g",1.95],
  [189,22141845,"Waitrose Essential Lentils In Water 400g",1.35],
  [192,22516860,"Waitrose Essential Coconut Milk 400ml",1.75],
  [399,22516860,"Waitrose Essential Coconut Milk 400ml",1.75],
  [520,22398067,"Waitrose Essential Cream of Tomato Soup 400g",1.5],
  [193,22514652,"Waitrose Extra Virgin Olive Oil 500ml",7.7],
  [194,22398144,"Waitrose Essential Sunflower Oil 1 Litre",3.3],
  [195,22398137,"Waitrose Essential Vegetable Oil 1 Litre",3.3],
  [200,22515686,"Waitrose Essential Porridge Oats 1kg",1.95],
  [206,22515229,"Waitrose Essential Self Raising White Flour 1.5kg",1.85],
  [208,22083943,"Tate & Lyle Fairtrade Pure Cane Caster Sugar 1kg",3.8],
  [209,22083663,"Tate & Lyle Fairtrade Cane Icing Sugar 500g",2.2],
  [527,22398308,"Waitrose Cooks' Ingredients White Marzipan 500g",3.85],
  [210,22083731,"Heinz Tomato Ketchup 460g",4.55],
  [217,22515807,"Waitrose Essential Malt Vinegar 568ml",1.6],
  [222,22083682,"Rowse Runny Honey 340g",4.15],
  [530,22083395,"Lyle's Golden Syrup Pouring 454g",2.3],
  [223,22140304,"Waitrose 100% Peanut Butter Smooth 340g",3.1],
  [224,22140309,"Waitrose 100% Peanut Butter Crunchy 340g",2.6],
  [232,22086293,"Maggi 3 Minute Instant Noodles Chicken Flavour 4 x 59g",1.8],
  [237,22534607,"Waitrose Cornflour 250g",2.1],
  [241,22515625,"Waitrose Essential Salted Tortilla Chips 200g",1.35],
  [242,22085408,"Doritos Mild Salsa Sharing Dip 300g",3.55],
  [247,22083615,"McVitie's Rich Tea 300g",2.7],
  [248,22091307,"Waitrose Milk Chocolate Digestives 300g",1.85],
  [253,22515626,"Waitrose Essential Salted Mixed Nuts 200g",3.7],
  [256,22083635,"Kallo Lightly Salted Wholegrain Rice Cakes 130g",2.6],
  [257,22084100,"Waitrose Sweet Popcorn 100g",1.45],
  [262,22085908,"Penn State Baked Original Sea Salted Pretzels 175g",2.75],
  [263,22515108,"Waitrose Essential Washing-up-liquid Original 500ml",1.4],
  [278,22515695,"Waitrose Essential Original Thick Bleach 750ml",1.1],
  [414,22083550,"Domestos Thick Bleach Original 750 ml",2.35],
  [280,22086243,"Flash Multipurpose Floor Liquid Cleaner Crisp Lemon 1L",3.5],
  [302,22087180,"Oral-B Essential Floss Waxed Mint 50m",3.3],
  [303,22516080,"Waitrose Essential Fresh Mint Mouthwash 500ml",1.85],
  [338,22083654,"Dreamies Cat Treat Biscuits with Chicken 60g",2.15],
  [339,22085283,"Catsan Hygiene Non-Clumping Odour Control Cat Litter 10L",9.25],
  [359,22083578,"Jersey Butter Salted 250g",2.6],
  [401,22516853,"Waitrose Essential Custard 400g",1.5],
  [403,22497777,"Waitrose Lemon Juice 250ml",2.15],
  [405,22084144,"Ribena Blackcurrant Squash 850ml",3.2],
  [407,22084170,"Carex The Original Antibacterial Hand Wash 250ml",2.15],
  [420,22084875,"Sudocrem Antiseptic Healing Cream 125g",6.55],
  [496,22084875,"Sudocrem Antiseptic Healing Cream 125g",6.55],
  [421,22086489,"FELIX Doubly Delicious Countryside Selection Wet Cat Food 12x85g",6.55],
  [430,22084098,"Jersey Milk 1% 1ltr",1.8],
  [454,22084111,"Jersey Milk Full Cream 1ltr",1.8],
  [461,22087444,"Monster Energy Drink 500ml",2.15],
  [476,22085472,"Popchips Sour Cream & Onion Flavour Potato Snacks 85g",2.85],
  [477,22084043,"Walkers Quavers Cheese Multipack Snacks 6x16g (Compact)",3],
  [498,22083536,"Cif Lemon Cream Cleaner 500 ml",2.4],
  [501,22087413,"Pringles Original 165g",3.1],
  [529,22398325,"Waitrose Arboric Risotto Rice 500g",3.6],
  [577,22083378,"Tilda Pure Microwave Basmati Rice Classics 250g",2.4],
  [508,22086729,"Rolo Delicious Milk Chocolate & Toffee Dessert 4 x 65g (260g)",2.75],
  [624,22084838,"Ella's Kitchen Organic Chicken and Rice Casserole Baby Pouch 7+ Months 130g",2.75],
  [634,22087378,"Ella's Kitchen Bananas + Coconuts From 4 Months 120g",2.75],
  [635,22084752,"Ella's Kitchen Organic Beef Stew with Spuds 7+ Months 130g",2.75],
  [632,22084016,"Robinsons Fruit Shoot Apple & Blackcurrant 4 x 200ml",2.35],
  [543,22083287,"Guinness Draught Stout Beer Cans 4.2% vol 4 x 440ml",7.49],
  [518,22140342,"Waitrose Essential Unsmoked Gammon Steak 2 x 300g",5.45],
  [1184,22083573,"Lurpak Slightly Salted Spreadable 400g",5.95],
  [4131,22083432,"Hellmann's Light Mayonnaise Condiment 430 ml",3.8],
  [5441,22083354,"Tropicana Smooth Orange with No Bits 900ml",4.1],
  [7,22085754,"Alpro Coconut Long Life Dairy Free Drink 1L",2.55],
  [4,22083439,"Alpro Oat Original Chilled Dairy Free Drink 1L",3],
  [5,22140034,"Waitrose Essential Unsweetened Almond Drink 1litre",2.1],
  [6,22515113,"Waitrose Essential Unsweetened Soya Drink 1litre",1.8],
  [15,22506900,"Waitrose Greek Feta S3 200g",4.15],
  [29,22083737,"Hovis Soft White Medium 800g",2],
  [489,22083737,"Hovis Soft White Medium 800g",2],
  [30,22083668,"Hovis Tasty Wholemeal Medium 800g",2],
  [36,22084598,"New York Bakery Co. 5 The Original Bagels",2.6],
  [37,22517141,"Waitrose Essential 6 White Pitta 6pk",1.4],
  [85,22091333,"Waitrose Lemon Each",0.55],
  [187,22140188,"Waitrose Essential Chick Peas in Water 400g",1.1],
  [207,22083922,"Tate & Lyle Pure Cane Granulated Sugar 1kg",1.65],
  [269,22398017,"Waitrose Essential Ultra Soft Bathroom Tissue 9 Rolls",5.45],
  [270,22398019,"Waitrose Essential Ultra Soft Bathroom Tissue 24 Rolls",12.1],
  [491,22399640,"Waitrose Essential 4 Ultra Soft Bathroom Tissue Rolls",3.1],
  [559,22398113,"Waitrose Quilted Toilet Tissue Cocon 9roll",6.55],
  [286,22086909,"Duracell Plus AA 4 Pack",5.25],
  [287,22086915,"Duracell Plus AAA 4 Pack",5.25],
  [475,22085450,"Popchips Barbeque Flavour Potato Snacks 85g",2.85],
  [506,22398063,"Waitrose Essential Long Grain Rice 1Kg",2.6],
  [571,22399643,"Waitrose Essential 10 Cheesy Slices 200g",2.15],
  [7304,22083719,"St Pierre 6 Croissants",3.15],
];
const matchBy = new Map(MATCH.map(m => [m[0], m]));
const stats = { matched: 0, removed: 0, onlyPrice: 0, examples: [] };
for (let i = 0; i < lines.length; i++) {
  if (!/^\s*\{id:\d+[,\s]/.test(lines[i])) continue;
  const o = evalRow(lines[i]);
  const dateOf = st => (o.upds ? o.upds[st] : o.upd);
  if (!((o.prices.alliance || 0) > 0) || dateOf('alliance')) continue;
  const guess = +o.prices.alliance.toFixed(2);
  let note;
  if (matchBy.has(o.id)) {
    const [, sid, sname, price] = matchBy.get(o.id);
    // keep the other stores' dates: if the row only had upd, copy it to each other priced store first
    if (!o.upds) { o.upds = {}; if (o.upd) S.forEach(s => { if (s !== 'alliance' && (o.prices[s] || 0) > 0) o.upds[s] = o.upd; }); }
    o.prices.alliance = price; o.upds.alliance = D;
    o.upd = Object.values(o.upds).reduce((a, b) => (dval(b) > dval(a) ? b : a));
    note = `5 Dec: Alliance ${price.toFixed(2)} from Snappy Shopper (${sname}); was guessed ${guess.toFixed(2)}`;
    stats.matched++; stats.examples.push([o.id, o.name, guess, price]);
  } else if (S.some(s => s !== 'alliance' && (o.prices[s] || 0) > 0)) {
    o.prices.alliance = 0; note = `5 Dec: guessed Alliance price ${guess.toFixed(2)} removed (no same-size match on Snappy Shopper Alliance 5 Dec)`; stats.removed++;
  } else { stats.onlyPrice++; continue; }
  const ordered = {}; ['id', 'name', 'cat', 'icon', 'prices', 'upd', 'upds', 'oos'].forEach(k => { if (o[k] !== undefined) ordered[k] = o[k]; });
  Object.keys(o).forEach(k => { if (ordered[k] === undefined) ordered[k] = o[k]; });
  const c = commentOf(lines[i]);
  lines[i] = rowText(ordered) + ', ' + (c ? c + ' | ' + note : '// ' + note);
}
if (stats.matched !== MATCH.length) throw new Error('matched ' + stats.matched + ' of ' + MATCH.length);
fs.writeFileSync(f, lines.join('\n'));
console.log('matched', stats.matched, 'removed', stats.removed, 'left (only price)', stats.onlyPrice);
stats.examples.sort((a, b) => Math.abs(b[3] - b[2]) - Math.abs(a[3] - a[2])).slice(0, 8).forEach(e => console.log(e.join(' | ')));
