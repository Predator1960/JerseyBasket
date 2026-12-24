/* ═══════════════════════════════════════════════════════════════════════════
   DISPLAY MODE — jerseybasket.je/?display
   A hands-off, auto-cycling version of the app for screensavers, shop-window
   TVs and counter screens. Nobody taps it, so instead of the shop view it
   rotates through: intro → verified price gaps → Price Hunt leaderboard → QR.
   The real AdBanner runs along the bottom so advertisers get seen too.
   ?display=venue is the version for libraries, parish halls, cafes etc: no
   adverts, no Price Hunt leaderboard and no alcohol in the price examples.
   Loaded from index.js instead of the main app when the URL has ?display.
═══════════════════════════════════════════════════════════════════════════ */
import React, { useEffect, useMemo, useState } from "react";
import { STORES, BASE_PRODUCTS, AdBanner, COMP, compPhase } from "./App";

const SCENE_MS = 10000;
const STORE_BY_ID = Object.fromEntries(STORES.map(s => [s.id, s]));
const money = v => `£${v.toFixed(2)}`;
const fmt = n => n.toLocaleString("en-GB");

// Only prices someone has actually checked (listed in upds) go on screen —
// estimates never do. Needs 3+ checked stores and a gap worth showing.
const VENUE = new URLSearchParams(window.location.search).get("display") === "venue";
const EXCLUDE = /durex|condom|tampon|incontinence|pregnancy test/i;
const ALCOHOL = /\b(vodka|gin|whisky|whiskey|rum|brandy|cognac|wine|beer|lager|cider|prosecco|champagne|cava|liqueur|baileys|port|sherry|stout|ale)\b/i;
function buildGapPool() {
  const pool = [];
  for (const p of BASE_PRODUCTS) {
    if (!p.upds || EXCLUDE.test(p.name)) continue;
    if (VENUE && (/wine|beer/i.test(p.cat) || ALCOHOL.test(p.name))) continue;
    const rows = Object.keys(p.upds)
      // Alliance prices come from Snappy Shopper (not yet receipt-verified) — keep off screen
      .filter(id => STORE_BY_ID[id] && id !== "alliance" && p.prices[id] > 0)
      .map(id => ({ id, price: p.prices[id] }))
      .sort((a, b) => a.price - b.price);
    if (rows.length < 3) continue;
    const lo = rows[0].price, hi = rows[rows.length - 1].price;
    const gap = hi - lo;
    if (gap < 0.75 || gap / hi < 0.15) continue;
    pool.push({ id: p.id, name: p.name, icon: p.icon, rows, gap, pct: Math.round(gap / hi * 100) });
  }
  // Shuffle so each screen shows a different mix, biased toward bigger gaps
  return pool
    .map(x => ({ x, k: Math.random() * (1 + x.gap) }))
    .sort((a, b) => b.k - a.k)
    .map(o => o.x);
}

// Phones stay in portrait. Android obeys "orientation" in the manifests, but
// iPhones ignore it, so when a phone is turned sideways the whole screen is
// drawn turned back. TVs, laptops and iPads are left alone (too tall to match).
function readFrame() {
  const w = window.innerWidth, h = window.innerHeight;
  const coarse = !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  const turned = coarse && w > h && h <= 500;
  let angle = typeof window.orientation === "number" ? window.orientation : (window.screen?.orientation?.angle || 0);
  if (angle > 180) angle -= 360;
  return { w, h, turned, dir: angle < 0 ? 1 : -1 };
}

const SCENES = ["intro", "gaps", "gaps", "hunt", "gaps", "fb", "gaps", "qr"];
// Facebook page (what /qr-facebook.png links to): https://www.facebook.com/profile.php?id=61590238925449

export default function DisplayMode() {
  const pool = useMemo(buildGapPool, []);
  const [step, setStep] = useState(0);
  const [now, setNow] = useState(new Date());
  const [board, setBoard] = useState(null);
  const [cursorHidden, setCursorHidden] = useState(false);
  const [frame, setFrame] = useState(readFrame);
  useEffect(() => {
    let t;
    // iPhones can report the old size at first, so read it again shortly after
    const r = () => { setFrame(readFrame()); clearTimeout(t); t = setTimeout(() => setFrame(readFrame()), 350); };
    window.addEventListener("resize", r);
    window.addEventListener("orientationchange", r);
    return () => { clearTimeout(t); window.removeEventListener("resize", r); window.removeEventListener("orientationchange", r); };
  }, []);
  const { turned, dir } = frame;
  // Phones: one price card per screen, and Hunt/Facebook trimmed to fit
  const narrow = turned || frame.w < 700;
  const inset = side => `env(safe-area-inset-${side})`;
  const turnedStyle = turned ? {
    "--jw": `${frame.h / 100}px`, "--jh": `${frame.w / 100}px`,
    inset: "auto", left: "50%", top: "50%", width: frame.h, height: frame.w,
    transform: `translate(-50%,-50%) rotate(${dir * 90}deg)`,
    paddingTop: inset(dir < 0 ? "left" : "right"), paddingBottom: inset(dir < 0 ? "right" : "left"),
    paddingLeft: inset(dir < 0 ? "bottom" : "top"), paddingRight: inset(dir < 0 ? "top" : "bottom"),
  } : null;

  useEffect(() => {
    const t = setInterval(() => setStep(s => s + 1), SCENE_MS);
    const c = setInterval(() => setNow(new Date()), 15000);
    return () => { clearInterval(t); clearInterval(c); };
  }, []);

  // Refresh the leaderboard every 10 minutes so a long-running screen stays current
  useEffect(() => {
    const load = () => fetch(`/leaderboard.json?t=${Date.now()}`).then(r => r.json()).then(setBoard).catch(() => {});
    load();
    const t = setInterval(load, 10 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  // Reload every hour so a screen left on for days picks up new prices
  // (and reshuffles its comparisons). Skips the reload while offline, so a
  // dropped connection never leaves the screen blank.
  useEffect(() => {
    const t = setInterval(() => { if (navigator.onLine) window.location.reload(); }, 60 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  // Hide the mouse pointer when idle; Esc goes to the normal app
  useEffect(() => {
    let timer;
    const wake = () => { setCursorHidden(false); clearTimeout(timer); timer = setTimeout(() => setCursorHidden(true), 3000); };
    const key = e => { if (e.key === "Escape") window.location.href = "/"; };
    wake();
    window.addEventListener("mousemove", wake);
    window.addEventListener("keydown", key);
    return () => { clearTimeout(timer); window.removeEventListener("mousemove", wake); window.removeEventListener("keydown", key); };
  }, []);

  // Leaderboard only while a competition is open, and only with that
  // competition's own standings. Returns by itself once COMP has new dates.
  const hasHunt = !VENUE && compPhase() === "live" && board?.competition === COMP.id && !!board?.entries?.length;
  const order = hasHunt ? SCENES : SCENES.filter(s => s !== "hunt");
  const scene = order[step % order.length];
  // Each "gaps" scene takes the next 3 products (1 on phones) from the pool
  const per = narrow ? 1 : 3;
  const gapIndex = Math.floor(step / order.length) * order.filter(s => s === "gaps").length
    + order.slice(0, step % order.length).filter(s => s === "gaps").length;
  const gapItems = pool.length
    ? Array.from({ length: per }, (_, i) => pool[(gapIndex * per + i) % pool.length])
    : [];

  return (
    <div className="jbd-root" style={{
      display: "flex", flexDirection: "column", overflow: "hidden",
      background: "linear-gradient(160deg,#050d1a 0%,#0b1c35 55%,#061220 100%)",
      fontFamily: "'Georgia',serif", color: "#f0f4f8", cursor: cursorHidden ? "none" : "default", ...turnedStyle,
    }}>
      <style>{`
        @keyframes jbdFade { from { opacity:0; transform:translateY(calc(var(--jh) * 1.5)); } to { opacity:1; transform:none; } }
        .jbd-scene { animation: jbdFade .8s ease-out both; }
        .jbd-bar { transition: width 1.2s ease-out; }
        /* Pinned to the screen so it can't be pulled/scrolled, and padded by
           the iPhone safe areas: a home-screen icon runs full screen under the
           status bar (black-translucent), which hid the header and clock. */
        .jbd-root { --jw: 1vw; --jh: 1vh; position: fixed; inset: 0; box-sizing: border-box;
          padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);
          padding-left: env(safe-area-inset-left); padding-right: env(safe-area-inset-right); }
      `}</style>

      {/* header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "calc(var(--jh) * 2) calc(var(--jw) * 3)", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div style={{ fontSize: "clamp(20px,calc(var(--jw) * 3.2),48px)", fontWeight: 700, letterSpacing: "-.01em" }}>
          🛒 Jersey<span style={{ color: "#22c55e" }}>Basket</span><span style={{ color: "#64748b" }}>.je</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "clamp(18px,calc(var(--jw) * 2.6),40px)", fontWeight: 700 }}>
            {now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
          </div>
          <div style={{ fontSize: "clamp(11px,calc(var(--jw) * 1.1),18px)", color: "#94a3b8" }}>
            {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </div>
        </div>
      </div>

      {/* scene */}
      <div key={step} className="jbd-scene" style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", padding: "calc(var(--jh) * 2) calc(var(--jw) * 4)" }}>
        {scene === "intro" && <Intro />}
        {scene === "gaps" && <Gaps items={gapItems} />}
        {scene === "hunt" && <Hunt board={board} narrow={narrow} />}
        {scene === "fb" && <Facebook narrow={narrow} />}
        {scene === "qr" && <QR />}
      </div>

      {/* progress dots */}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", paddingBottom: "calc(var(--jh) * 1.5)" }}>
        {order.map((_, i) => (
          <div key={i} style={{ width: i === step % order.length ? 26 : 8, height: 8, borderRadius: 4, background: i === step % order.length ? "#22c55e" : "rgba(255,255,255,.18)", transition: "width .4s" }} />
        ))}
      </div>

      {!VENUE && <AdBanner onEnquiry={() => {}} externalPause={false} />}
    </div>
  );
}

const H1 = { fontSize: "clamp(28px,calc(var(--jw) * 5),84px)", fontWeight: 700, lineHeight: 1.1, margin: 0, textAlign: "center" };
const SUB = { fontSize: "clamp(14px,calc(var(--jw) * 1.8),30px)", color: "#94a3b8", textAlign: "center", marginTop: "calc(var(--jh) * 1.5)" };

function Intro() {
  const stats = [
    [`${fmt(Math.floor(BASE_PRODUCTS.length / 100) * 100)}+`, "products"],
    [`${STORES.length}`, "supermarkets"],
    ["3,800+", "local users"],
    ["Free", "no sign-up"],
  ];
  return (
    <div style={{ textAlign: "center" }}>
      <h1 style={H1}>Are you paying too much<br />for your <span style={{ color: "#22c55e" }}>groceries?</span></h1>
      <div style={SUB}>Compare prices across Jersey's supermarkets, in one place.</div>
      <div style={{ display: "flex", gap: "calc(var(--jw) * 2.5)", justifyContent: "center", marginTop: "calc(var(--jh) * 5)", flexWrap: "wrap" }}>
        {stats.map(([v, l]) => (
          <div key={l} style={{ minWidth: "calc(var(--jw) * 14)", padding: "calc(var(--jh) * 2.5) calc(var(--jw) * 2)", borderRadius: 18, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.1)" }}>
            <div style={{ fontSize: "clamp(24px,calc(var(--jw) * 4),64px)", fontWeight: 700, color: "#22c55e" }}>{v}</div>
            <div style={{ fontSize: "clamp(12px,calc(var(--jw) * 1.3),22px)", color: "#cbd5e1" }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "calc(var(--jw) * 1.2)", justifyContent: "center", marginTop: "calc(var(--jh) * 4)", flexWrap: "wrap" }}>
        {STORES.map(s => (
          <span key={s.id} style={{ padding: "calc(var(--jh) * 0.8) calc(var(--jw) * 1.2)", borderRadius: 999, border: `2px solid ${s.color}`, fontSize: "clamp(12px,calc(var(--jw) * 1.4),24px)", fontWeight: 700 }}>{s.emoji} {s.short}</span>
        ))}
      </div>
    </div>
  );
}

function Gaps({ items }) {
  return (
    <div style={{ width: "100%", maxWidth: 1700 }}>
      <h2 style={{ ...H1, fontSize: "clamp(22px,calc(var(--jw) * 3.4),56px)" }}>Same product. <span style={{ color: "#f59e0b" }}>Different price.</span></h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "calc(var(--jw) * 2)", marginTop: "calc(var(--jh) * 4)" }}>
        {items.map(p => {
          const hi = p.rows[p.rows.length - 1].price;
          return (
            <div key={p.id} style={{ padding: "calc(var(--jh) * 2.5) calc(var(--jw) * 1.6)", borderRadius: 20, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.1)" }}>
              <div style={{ fontSize: "clamp(16px,calc(var(--jw) * 1.7),30px)", fontWeight: 700, minHeight: "2.6em", lineHeight: 1.3 }}>{p.icon} {p.name}</div>
              <div style={{ marginTop: "calc(var(--jh) * 2)", display: "flex", flexDirection: "column", gap: "calc(var(--jh) * 1.2)" }}>
                {p.rows.map((r, i) => {
                  const s = STORE_BY_ID[r.id];
                  const best = i === 0;
                  return (
                    <div key={r.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "clamp(13px,calc(var(--jw) * 1.4),24px)", marginBottom: 4 }}>
                        <span style={{ color: best ? "#22c55e" : "#cbd5e1", fontWeight: best ? 700 : 400 }}>{s.short}{best ? " ✓ cheapest" : ""}</span>
                        <span style={{ fontWeight: 700, color: best ? "#22c55e" : "#f0f4f8" }}>{money(r.price)}</span>
                      </div>
                      <div style={{ height: "calc(var(--jh) * 1)", minHeight: 6, borderRadius: 6, background: "rgba(255,255,255,.07)" }}>
                        <div className="jbd-bar" style={{ width: `${(r.price / hi) * 100}%`, height: "100%", borderRadius: 6, background: best ? "#22c55e" : s.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: "calc(var(--jh) * 2.2)", fontSize: "clamp(15px,calc(var(--jw) * 1.7),30px)", fontWeight: 700, color: "#f59e0b" }}>
                Save {money(p.gap)} <span style={{ color: "#94a3b8", fontWeight: 400 }}>({p.pct}% less)</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ ...SUB, fontSize: "clamp(11px,calc(var(--jw) * 1.1),18px)", marginTop: "calc(var(--jh) * 3)" }}>Prices can change, so always check in store.</div>
    </div>
  );
}

function Hunt({ board, narrow }) {
  const top = (board.entries || []).slice(0, narrow ? 4 : 5);
  const stores = narrow ? [] : Object.entries(board.stores || {});
  const medal = ["🥇", "🥈", "🥉", "4", "5"];
  return (
    <div style={{ width: "100%", maxWidth: 1500 }}>
      <h2 style={{ ...H1, fontSize: "clamp(22px,calc(var(--jw) * 3.4),56px)" }}>🏆 The <span style={{ color: "#22c55e" }}>Price Hunt</span> leaderboard</h2>
      <div style={SUB}>Send in your shopping receipts to climb the table. Updated {board.updated}.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "calc(var(--jw) * 3)", marginTop: "calc(var(--jh) * 4)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "calc(var(--jh) * 1.4)" }}>
          {top.map((e, i) => (
            <div key={e.name} style={{ display: "flex", alignItems: "center", gap: "calc(var(--jw) * 1.2)", padding: "calc(var(--jh) * 1.6) calc(var(--jw) * 1.6)", borderRadius: 16, background: i === 0 ? "rgba(34,197,94,.14)" : "rgba(255,255,255,.05)", border: `1px solid ${i === 0 ? "rgba(34,197,94,.5)" : "rgba(255,255,255,.1)"}` }}>
              <span style={{ fontSize: "clamp(18px,calc(var(--jw) * 2.2),38px)", width: "calc(var(--jw) * 2.4)", minWidth: 28, textAlign: "center", fontWeight: 700 }}>{medal[i]}</span>
              <span style={{ flex: 1, fontSize: "clamp(16px,calc(var(--jw) * 2),34px)", fontWeight: 700 }}>{e.name}</span>
              <span style={{ fontSize: "clamp(16px,calc(var(--jw) * 2),34px)", fontWeight: 700, color: "#22c55e" }}>{e.points} pts</span>
            </div>
          ))}
        </div>
        {stores.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "calc(var(--jh) * 2.4)", justifyContent: "center" }}>
            <div style={{ fontSize: "clamp(14px,calc(var(--jw) * 1.6),26px)", color: "#cbd5e1", fontWeight: 700 }}>Prices collected so far</div>
            {stores.map(([id, s]) => {
              const st = STORE_BY_ID[id];
              const pct = Math.min(100, (s.prices / s.goal) * 100);
              return (
                <div key={id}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "clamp(13px,calc(var(--jw) * 1.5),26px)", marginBottom: 6 }}>
                    <span>{st ? st.name : id}</span><span style={{ fontWeight: 700 }}>{s.prices} / {s.goal}</span>
                  </div>
                  <div style={{ height: "calc(var(--jh) * 1.4)", minHeight: 8, borderRadius: 8, background: "rgba(255,255,255,.07)" }}>
                    <div className="jbd-bar" style={{ width: `${pct}%`, height: "100%", borderRadius: 8, background: st ? st.color : "#22c55e" }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Facebook's Page Plugin won't show posts for this page to logged-out viewers
// (new-style profile.php pages), so only its live header is used: name, logo,
// follower count, Follow button. The QR opens the page on a phone.
function Facebook({ narrow }) {
  // Our own card rather than Facebook's Page Plugin: the plugin overlaps its
  // follower line with the Follow bar and can't be styled from outside.
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "calc(var(--jw) * 5)", flexWrap: "wrap", justifyContent: "center" }}>
      <img src="/qr-facebook.png" alt="QR code for JerseyBasket on Facebook" style={{ width: "min(calc(var(--jh) * 32),calc(var(--jw) * 30))", height: "min(calc(var(--jh) * 32),calc(var(--jw) * 30))", background: "#fff", padding: "calc(var(--jh) * 1.5)", borderRadius: 20 }} />
      <div>
        <h2 style={{ ...H1, textAlign: "left", fontSize: "clamp(26px,calc(var(--jw) * 4.4),74px)" }}>Follow us on<br /><span style={{ color: "#1877f2" }}>Facebook</span></h2>
        <div style={{ ...SUB, textAlign: "left" }}>{VENUE || compPhase() !== "live" ? "Price gaps and ways to save on your weekly shop." : "Price gaps, Price Hunt news and the best deals, first."}</div>
        <div style={{ marginTop: "calc(var(--jh) * 3)", display: "inline-flex", alignItems: "center", gap: narrow ? 12 : "calc(var(--jw) * 1.4)",
          padding: narrow ? "12px 16px" : "calc(var(--jh) * 1.6) calc(var(--jw) * 1.6)", borderRadius: 16,
          background: "linear-gradient(180deg,rgba(24,119,242,.22) 0%,rgba(24,119,242,.1) 100%)",
          border: "1px solid rgba(24,119,242,.55)", boxShadow: "0 6px 24px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.12)" }}>
          <div style={{ width: narrow ? 44 : "clamp(44px,calc(var(--jw) * 5),90px)", height: narrow ? 44 : "clamp(44px,calc(var(--jw) * 5),90px)", borderRadius: "50%", flexShrink: 0,
            background: "#1877f2", display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontFamily: "Arial,Helvetica,sans-serif", fontWeight: 900, fontSize: narrow ? 30 : "clamp(30px,calc(var(--jw) * 3.4),62px)" }}>f</div>
          <div>
            <div style={{ fontSize: narrow ? 18 : "clamp(18px,calc(var(--jw) * 2.2),40px)", fontWeight: 700 }}>
              Jersey<span style={{ color: "#22c55e" }}>Basket</span>
            </div>
            <div style={{ fontSize: narrow ? 13 : "clamp(13px,calc(var(--jw) * 1.4),26px)", color: "#93c5fd", marginTop: 2 }}>Scan the code to follow us</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QR() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "calc(var(--jw) * 5)", flexWrap: "wrap", justifyContent: "center" }}>
      <img src="/qr-jerseybasket.png" alt="QR code for jerseybasket.je" style={{ width: "min(calc(var(--jh) * 32),calc(var(--jw) * 30))", height: "min(calc(var(--jh) * 32),calc(var(--jw) * 30))", background: "#fff", padding: "calc(var(--jh) * 1.5)", borderRadius: 20 }} />
      <div>
        <h2 style={{ ...H1, textAlign: "left", fontSize: "clamp(26px,calc(var(--jw) * 4.4),74px)" }}>Scan to compare<br /><span style={{ color: "#22c55e" }}>your shop</span></h2>
        <div style={{ ...SUB, textAlign: "left" }}>Free. No sign-up. Works on any phone.</div>
        <div style={{ marginTop: "calc(var(--jh) * 3)", fontSize: "clamp(20px,calc(var(--jw) * 3),50px)", fontWeight: 700 }}>jerseybasket.je</div>
      </div>
    </div>
  );
}
