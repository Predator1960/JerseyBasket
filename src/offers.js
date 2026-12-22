// Special offers (21 Dec 2026). Offers are extra information only: basket totals and "cheapest" always use normal prices,
// because many offers need a loyalty card.
import { AUTO_OFFERS } from "./offersAuto";
import { MANUAL_OFFERS } from "./offersManual";
import { STORE_OFFERS } from "./offersStores";
import { DEAL_OFFERS } from "./offersDeals";

export const OFFER_DAYS = 14;   // an offer with no end date drops off this many days after it was seen
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
export const offerDate = (s) => { const [, m, d] = s.split("-"); return `${+d} ${MON[+m-1]}`; };
const lastDay = (o) => {
  if (o.until) return o.until;
  const [y, m, d] = o.seen.split("-").map(Number);
  const end = iso(new Date(y, m-1, d + OFFER_DAYS));
  return o.hideAfter && o.hideAfter < end ? o.hideAfter : end;
};
const PRICED = new Set(AUTO_OFFERS.map(o => o.id));   // one Co-op offer per product: a plain offer price wins over a multi-buy
export const liveOffers = (now = new Date()) => {
  const today = iso(now);
  const manual = MANUAL_OFFERS.filter(o => lastDay(o) >= today);
  const taken = new Set(manual.filter(o => o.id).map(o => `${o.id}-${o.store}`));   // a hand-typed offer beats the automatic one
  return [...manual, ...[...AUTO_OFFERS, ...DEAL_OFFERS.filter(o => !PRICED.has(o.id)), ...STORE_OFFERS].filter(o => lastDay(o) >= today && !taken.has(`${o.id}-${o.store}`))];
};
export const offerText = (o) => o.text || `£${o.price.toFixed(2)}`;
export const offerEnds = (o) => o.until ? `until ${offerDate(o.until)}` : `seen ${offerDate(o.seen)}, check in store`;

const LIVE = liveOffers();
const BY_ID = new Map();
LIVE.forEach(o => { if (o.id) BY_ID.set(o.id, [...(BY_ID.get(o.id) || []), o]); });
const NONE = [];
export const offersFor = (id) => BY_ID.get(id) || NONE;
