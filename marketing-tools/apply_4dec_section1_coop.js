// 4 Dec 2026, catalogue clean-up Section 1: guessed (undated) Co-op prices.
// Matched rows get the real Co-op price from the Co-op feed (coop-all.json, 11 Nov; regular price, original_price if on offer).
// Unmatched rows lose the guessed Co-op price, unless it is the row's only price. Only the coop price and coop date are touched.
const fs = require('fs');
const ROOT = require('path').resolve(__dirname, '..') + '/';
const f = ROOT + 'src/App.jsx';
const text = fs.readFileSync(f, 'utf8');
if (text.includes('\r')) throw new Error('CRLF present');
const feed = JSON.parse(fs.readFileSync(process.env.FEED || 'C:/JerseyBasket/JERSEYBASKET/coop-all.json', 'utf8'));
const spDef = text.match(/const sp = \(base,\[c,m,ms2,w,i,a=0\]\) => \(\{[\s\S]*?\}\);/)[0];
const lines = text.split('\n');
const S = ['coop', 'morrisons', 'ms', 'waitrose', 'iceland', 'alliance'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dval = d => { const m = String(d || '').match(/^(\d+)\s+(\w+)/); return m ? MON.indexOf(m[2].slice(0, 3)) * 40 + +m[1] : -1; };
const evalRow = l => new Function(spDef + '\nreturn ' + l.replace(/^\s*/, '').replace(/\}\s*,?\s*(\/\/.*)?$/, '}') + ';')();
const ser = v => Array.isArray(v) ? '[' + v.map(ser).join(',') + ']' : (v && typeof v === 'object') ? '{' + Object.keys(v).map(k => k + ':' + ser(v[k])).join(',') + '}' : JSON.stringify(v);
const rowText = o => '  {' + Object.keys(o).map(k => k + ':' + (k === 'prices' ? '{' + S.map(s => s + ':' + (+(o.prices[s] || 0).toFixed(2))).join(',') + '}' : ser(o[k]))).join(', ') + '}';
const commentOf = l => { const m = l.match(/\}\s*,?\s*(\/\/.*)$/); return m ? m[1] : ''; };
const D = '11 Nov';
// [row id, exact Co-op feed description] — same product and same size only, eye-checked 4 Dec
const MATCH = [
  [11,'Co-op Mild Cheddar 400g'],[15,'Co-op Greek Feta Cheese 200g'],[24,'Co-op British Milk Double Cream 300ml'],[27,'Co-op Soft Cheese 200g'],
  [59,'Co-op 20% Fat Lamb Mince 500g'],[594,'Co-op Space To Thrive British Chicken Breast Fillets 850g'],[68,'Co-op Turkey Thigh Mince 500g'],
  [70,'Co-op Smoked Salmon 100g'],[78,'Co-op Mackerel Fillets in Brine 125g'],[87,'Co-op Strawberries'],[91,'Co-op Seedless Red Grapes 500g'],
  [101,'Co-op Mixed Leaf Salad 100g'],[111,'Jsy Cherry Tomatoes 250g'],[564,'Co-op Plums 400g'],[149,'Co-op Apple Juice 1L'],
  [150,'Co-op Cranberry Juice Drink 1L'],[151,'Co-op Pineapple Juice 1L'],[153,'Co-op Sparkling Natural Mineral Water 2 Litre'],
  [183,'Co-op Italian Menu Tagliatelle 500g'],[192,'Co-op Thai Menu Coconut Milk 400ml'],[519,'Heinz Cream of Tomato Soup 400g'],
  [193,'Co-op Extra Virgin Olive Oil 500ml'],[194,'Co-op Sunflower Oil 1 Litre'],[200,'Co Op Porridge Oats 1kg'],[203,'Co-op Swiss Style Muesli 500g'],
  [206,'Co-op British Self Raising White Flour 1.5kg'],[215,'Co-op Chinese Menu Light Soy Sauce 150ml'],[218,'Co-op Balsamic Vinegar of Modena 250ml'],
  [222,'Co Op Squeezy Clear Honey 340g'],[223,'Co-op Smooth Peanut Butter 340g'],[224,'Co-op Crunchy Peanut Butter 340g'],
  [229,'Co-op Italian Menu Bolognese Pasta Sauce 500g'],[237,"Co-op Cook's Kitchen Cornflour 250g"],[247,'Co-op Rich Tea 300g'],
  [248,'Co-op Milk Chocolate Digestives 300g'],[268,'Co-op Pure & Gentle Fabric Conditioner 1 Litre'],[278,'Co Op Thick Bleach Original 750ml'],
  [280,'Co-op Multi Surface & Floor Cleaner Lemon 1 Litre'],[396,'Co-op Freezer Favourite Hash Browns 700g'],[401,'Co-op Custard 400g'],
  [403,'Co-op Lemon Juice 250ml'],[405,'Ribena Blackcurrant Squash 850ml'],[407,'Carex The Original Antibacterial Hand Wash 250ml'],
  [428,'Co-op Outdoor Bred British Unsmoked Back Bacon 300g'],[454,'Jersey Whole Milk 1 Ltr'],[460,'Co-op Iceberg Lettuce'],[490,'Co-op Potatoes 1.5kg'],
  [501,'Pringles Original 165g'],[660,'Co-op British Plain White Flour 1.5kg'],[661,'Co-op British Wholemeal Bread Flour 1.5kg'],
  [663,'Co-op Space To Thrive British Chicken Breast Fillets 580g'],[666,'Stork 250g'],[668,'Co-op Tuna Chunks in Spring Water 145g'],
  [670,'Co-op Italian Menu Green Pesto 190g'],[2615,'Grove Mill Sauvignon Blanc, Marlborough 75cl'],[732,'Co-op Space To Thrive British Chicken Breast Fillets 850g'],
  [745,'Co-op Mild & Melting Grated Mozzarella 250g'],[898,'Old El Paso Taco Seasoning Mix 25g'],[902,'Cо-ор Garlic Bread Slices 220g'],
  [1199,'Jersey Dairy Spreadable 500g'],[1200,'Jersey Dairy Low Salt Butter 2'],[1214,'Jersey Organic Fat Reduced Mil'],[1256,'Warburtons Tiger Bloomer 600g'],
  [1294,'BFree 3 Gluten Free Tiger Rolls 165g'],[1521,'Freixenet Prosecco 75cl'],[1569,'Thatchers Haze Somerset Cider 500ml'],[2014,'Heinz Baked Beans Barbecue 390g'],
  [2069,'Heinz Oxtail Tinned Soup 400g'],[2111,"Ben's Original Egg Fried Rice 220g"],[2116,"Ben's Original Classic Basmati 220g"],[2117,"Ben's Original Classic Long Grain 220g"],
  [2118,"Ben's Original Savoury Chicken Flavour 220g"],[2119,"Ben's Original Golden Vegetable 220g"],[2120,"Ben's Original Pilau 220g"],
  [3996,'Paxo Sage & Onion The Original Stuffing Mix 170g'],[4318,"McVitie's Digestives The Caramel One with a Milk Chocolate Flavour Coating 250g"],
  [4459,'Kitkat Milk Chocolate 41.5g'],[4503,'MAOAM Stripes 140g'],[4566,'Rowntrees Jelly Tots Other Soft Sugar 150g'],[4568,'Aero Peppermint Chocolate 90g'],
  [4884,'Dolmio Stir in Roasted Garlic and Tomato Pasta Sauce 150g'],[5272,'Fairy Scent Booster 280g, Almond Milk & Manuka Honey'],
  [5429,"Colman's Original English Mustard 170 g"],[8569,"Lees' 10 Snowballs 130g"],[8736,'Weetos Delicious Chocolatey Hoops 420g'],
  [8804,'Pot Noodle Flame Grilled Steak Instant Noodles 90 g'],[8805,'Batchelors Mild Curry Flavour Super Noodles 90g'],[9404,'Quality Street 220g'],
  [10052,"Kellogg's Coco Pops 420g"],[12591,'San Miguel Alcohol Free Beer 4 x 330ml'],[12969,"McVitie's 6 The Original Jaffa Cakes"],
  [13220,'Madri Excepcional Lager 12 x 330ml'],[13237,'Thatchers Juicy Apple Cider 4 x 440ml'],
  [95,'Co-op Pineapple'],[96,'Co-op 4 Kiwi Fruit'],[108,'Co-op Spring Onions'],[113,'Co-op Cucumber'],[115,'Co-op Aubergine'],[116,'Co-op Butternut Squash'],
  [120,'Co-op Iceberg Lettuce'],[540,'Co-op 2 Garlic Baguettes 410g'],[457,'Co-op Bakery 4 Large White Baps'],[597,'Co-op Closed Cup Mushrooms 300g'],
  [600,'Co-op Peeled Brussels Sprouts 200g'],[602,'Co-op Blackcurrant & Liquorice 175g'],[612,'Loose Lemons'],[628,'Regina 32 Gentle Soft Roll'],
  [665,'Co-op Tenderstem Broccoli'],[671,'Co-op Mild & Melting Mozzarella Slices 200g'],[2620,'Co-op Sweet & Sour Chicken with Egg Fried Rice 400g'],
  [2621,'Co-op Outdoor Bred British Unsmoked Back Bacon Thick Cut 300g'],[748,'Co-op Mild & Melting Grated Mozzarella & Cheddar 250g'],
  [756,'Babybel Mini Original Cheese 12 x 20g (240g)'],[911,'Müller Corner Vanilla Chocolate Balls 124g'],[1101,'Co-op Classic Potato Salad 300g'],
  [1270,'Warburtons 6 Original Crumpets'],[1273,'Warburtons 6 Soft & Sliced Hotdog Rolls'],[1279,'Warburtons 5 Original Soft Bagels Sliced'],
  [2880,'Müller Corner Deliciously Creamy Yogurt 496g (4 x 124g)'],[4024,"Colman's Classic Comforts Sausage Casserole Recipe Mix 39 g"],
  [4029,'Knorr Chicken Stock Pot 4x 28 g'],[4131,"Hellmann's Light Mayonnaise 430ml"],[4489,'Cadbury Dairy Milk Caramel Nibbles Chocolate Sharing Bag 175 g'],
  [4564,'Aero Peppermint Chocolate 108g'],[8740,'Weetabix 24 Chocolate'],[8948,'Heinz Fish & Chips Sauce (Tartare Style) 400ml'],
  [9133,'Chicago Town Original Deep Dish Four Cheese Pizza 2 x 148g (296g)'],[427,'Co-op Irresistible Potato Dauphinoise 400g'],
  [30,'Co-op Bakery Wholemeal Toastie 800g'],[489,'Co-op Bakery White Toastie 800g'],[168,'Co-op Fairtrade Instant Hot Chocolate Drink 400g'],
  [635,"Ella's Kitchen Organic Beef Stew with Spuds 7+ Months 130g"],[6141,'Buzzballz Blue Cherry Cocktail Berry Limeade 20cl (13.5% ABV)'],[2576,"Young's 4 Cod Fish Cakes 200g"],
];
const ws = s => String(s).replace(/[\s ​]+/g, ' ').trim();
const feedBy = new Map(); feed.forEach(x => { if (x.price > 0 && !feedBy.has(ws(x.description))) feedBy.set(ws(x.description), x); });
const matchBy = new Map(MATCH);
const stats = { matched: 0, removed: 0, onlyPrice: 0, examples: [] };
for (let i = 0; i < lines.length; i++) {
  if (!/^\s*\{id:\d+[,\s]/.test(lines[i])) continue;
  const o = evalRow(lines[i]);
  const dateOf = st => (o.upds ? o.upds[st] : o.upd);
  if (!((o.prices.coop || 0) > 0) || dateOf('coop')) continue;
  const guess = +o.prices.coop.toFixed(2);
  let note;
  if (matchBy.has(o.id)) {
    const fd = feedBy.get(ws(matchBy.get(o.id))); if (!fd) throw new Error('feed item missing for ' + o.id);
    const price = +(((fd.original_price && fd.original_price > fd.price) ? fd.original_price : fd.price) / 100).toFixed(2);
    o.prices.coop = price; o.upds = o.upds || {}; o.upds.coop = D;
    o.upd = Object.values(o.upds).reduce((a, b) => (dval(b) > dval(a) ? b : a));
    note = `4 Dec: Co-op ${price.toFixed(2)} from feed 11 Nov (${fd.description}); was guessed ${guess.toFixed(2)}`;
    stats.matched++; stats.examples.push([o.id, o.name, guess, price]);
  } else if (S.some(s => s !== 'coop' && (o.prices[s] || 0) > 0)) {
    o.prices.coop = 0; note = `4 Dec: guessed Co-op price ${guess.toFixed(2)} removed (no same-size match in Co-op feed 11 Nov)`; stats.removed++;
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
