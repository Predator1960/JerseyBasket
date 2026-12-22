// Alliance prices in the feed carry a 10% delivery mark-up, rounded up to the next 5p (tested 22 Dec 2026: receipts, "was" prices, price endings).
// shelf("alliance", 2.10) -> 1.90. Iceland carries 5% the same way (120 of 130 items on offer in both shops share a "was" price). "was" prices do not carry it.
const MARKUP = { alliance: 1.10, iceland: 1.05 };
module.exports = (store, price) => { const m = MARKUP[store]; return m && price >= 0.1 ? Math.floor(+(price * 100 / m / 5).toFixed(6)) * 5 / 100 : price; };
