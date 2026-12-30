# Iceland full-catalogue capture (Snappy Shopper)

Source: https://www.snappyshopper.co.uk/stores/iceland-5154 (public, no login). Prices matched the app's existing Iceland prices on 10 Oct 2026.

1. Open the store page in Chrome, press F12, open the Console tab.
2. Paste the contents of `iceland-capture.js` and press Enter. It walks every category page (about 0.4s each) and logs progress.
3. When it prints `FINISHED`, `iceland-all.json` downloads. Move it into the JERSEYBASKET project folder.
4. Ask Claude to run the Iceland import (matching script to be written/saved here after the first run).

Notes
- Each category page embeds all its products in `__NUXT_DATA__` (price, fromPrice, outOfStock, EAN as `eposCode`, badge/offer info). No API token is involved.
- Test on 10 Oct 2026: item counts matched each category's stated total.
- Offers (e.g. "4 for £5.25 Mix and Match") appear as deal categories/badges; the import should record regular price only and note offers as comments.

## Alliance (and any other Snappy Shopper store) - added 15 Oct 2026
- Same capture script. Open https://www.snappyshopper.co.uk/stores/alliance-supermarket-5456 and paste `iceland-capture.js` -> downloads `alliance-supermarket-all.json`.
- Import: `STORE=alliance node iceland-refresh/snappy_apply.js` (dry run; add `--list` for detail, `--apply` to write). `STORE=iceland` does Iceland. `iceland_apply.js` is the older Iceland-only version.
- Rows that already carry other stores' prices get per-store dates (`upds`), so only the imported store is dated today.
- First Alliance run: 4,665 items -> 2,040 prices set on existing rows, 2,526 new items, 557 flagged out of stock.
- CAUTION: Alliance's Snappy prices run ~5% above Iceland's for the same barcode (median ratio 1.05, 1,431 of 1,550 shared products dearer). Not yet known whether that is a real Alliance shelf difference or a delivery-site markup - check against an Alliance receipt.

## Delivery mark-up (22 Dec 2026)
Feed prices carry a delivery mark-up (Alliance 10%, Iceland 5%). The importers convert to shelf price with `shelf_price.js`. "was" prices do not carry it.

## Update routine (30 Dec 2026 run: 2,015 prices, 112 new, 521 offers)
1. Collect the category pages (3 at a time), keeping name, price, wasPrice, stock, main category and barcode.
2. `STORE=alliance FEED=<file> node iceland-refresh/snappy_apply.js` (dry run), then the same for iceland. Add `--apply` to write, Alliance first.
   On offer: the "was" price is stored as the normal price. Receipt-checked prices are kept. Products listed twice: in stock first, then nearest our price.
3. New products that are really repeats (same barcode, or reworded) go in `aliases.json` (name -> row id).
4. `store_offers.js <offers.txt> <date> --apply`, then `coop-refresh/export_csv.js` (NEW near-dups must be 0).
5. Show Eamonn the big moves before going live, and recheck every open quiz question, offers included.
