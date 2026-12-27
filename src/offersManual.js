// Special offers typed in by hand (adverts, shelf photos, multi-buys on receipts).
// id: product id (leave out for an offer with no product row, and give title + icon instead)
// text: what the shopper pays. card: loyalty card needed, if any.
// until "YYYY-MM-DD" = printed end date. No end date: give seen, it then says "check in store" and drops off after 14 days.
// hideAfter: optional earlier cut-off for an offer with no printed end date (e.g. Christmas turkeys).
export const MANUAL_OFFERS = [
  { title:"Turkey, around 5kg", icon:"🦃", store:"morrisons", text:"About £13 to £14", card:"More Card", seen:"2026-12-21", hideAfter:"2026-12-24", note:"Spotted by a shopper. Price varies by weight" },
  { id:3796,  store:"morrisons", text:"3 for £6.30", seen:"2026-12-21", note:"Frozen mix and match" },
  { id:19080, store:"morrisons", text:"3 for £6.30", seen:"2026-12-21", note:"Frozen mix and match" },
  { id:91,    store:"ms", text:"3 for £6.30", seen:"2026-12-20", note:"Fruit mix and match" },
  { id:90,    store:"ms", text:"3 for £6.30", seen:"2026-12-20", note:"Fruit mix and match" },
  { id:18336, store:"ms", text:"3 for £6.30", seen:"2026-12-20", note:"Fruit mix and match" },
  { id:64,    store:"ms", text:"2 for £6.83", seen:"2026-12-20", note:"Sausage mix and match" },
  { id:19079, store:"ms", text:"2 for £6.83", seen:"2026-12-20", note:"Sausage mix and match" },
  { id:6201,  store:"morrisons", price:5.5, seen:"2026-12-24", note:"4 pint cans" },
  { id:10328, store:"morrisons", price:6.25, seen:"2026-12-26", note:"4 pack" },
];
