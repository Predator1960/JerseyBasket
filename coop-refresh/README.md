# Co-op full-catalogue refresh (about 10 minutes)

First run: 10 Oct 2026 (7,030 products -> 1,075 price updates, 2,200 new items). Repeat roughly monthly.

## 1. Capture (in your own browser, token never leaves it)
1. Open shop.channelislands.coop in Chrome and sign in. Press F12 -> Console.
2. Paste the whole of `coop-capture.js` (one paste, new 22 Dec 2026). It says "Ready".
3. Click any food category. It pages through everything and saves `coop-all.json` to Downloads.
4. Tell Claude "Co-op file is ready".

Never paste the Authorization header/token to anyone.

## 2. Import (ask Claude: "run the Co-op refresh from coop-refresh/README.md")
From the project root:
- Dry run:   `node coop-refresh/coop_all_apply.js` (add `--list` to see every new item)
- Apply:     `node coop-refresh/coop_all_apply.js --apply`. It stops if new products look like reworded copies of rows we already have
  (22 Dec 2026: 223 were). Put the true repeats in `aliases.json` ("Co-op name": row id), then run `--apply --reviewed`.
- Multi-buys for Special Offers: `node coop-refresh/coop_deals.js` (after the apply)
- Dup scan + CSV: `node coop-refresh/export_csv.js`  (must say `dup ids 0 exact-name dups 0`)
- Excel sheet: `python sync_products.py`
- Stage ONLY `src/App.jsx` and `JerseyBasket-Product-Database.xlsx`, commit with `git commit -F <msgfile>`, push.
- Poll https://www.jerseybasket.je/ for the new `main.<hash>.js` to confirm the deploy.

## Rules the script follows
- Matches by normalised name (ignores size tags like 10S/EACH/1KG). Updates Co-op to the REGULAR price (`original_price` if higher than `price`, else `price`).
- New items get mapped categories. Tobacco/vapes/lottery are skipped.
- Offer prices are written as `// special offer £X until DD/MM/YY` or `// members £X until ...` line comments. Multibuys/meal deals are skipped. Expired offer comments are removed.
- Out-of-stock flags are set/cleared (`oos:["coop"]`).
- Receipt-sourced prices can differ from the online shop. Rule `p.id === 5741` (Coke Zero 8-pack) keeps its receipt price; delete or change it once resolved.
- After the run: review the BIG MOVES list in the dry run; strip stale offer comments after 20/10/26, 27/10/26, 03/01/27 if not already removed.
## Duplicate guard (added 3 Dec 2026)
- 200 duplicate rows were merged on 3 Dec 2026 (reworded names from the Co-op feed, Snappy Shopper and receipts).
  The app redirects old ids in saved baskets, favourites and meals (`MERGED_IDS` in src/App.jsx).
- `aliases.json` maps Co-op website names to the row they were merged into, so the refresh updates that row
  instead of adding the old name back. Add a line there whenever a Co-op-named row is merged by hand.
- `export_csv.js` now also prints `near-dup groups N NEW n`. NEW should be 0. Any NEW line is a likely reworded
  duplicate: merge it (copy marketing-tools/dedupe_3dec.js with a groups file) or, if it is genuinely a different
  product (pack size, flavour), run `node coop-refresh/export_csv.js --accept-near-dups` to mark it as checked.
