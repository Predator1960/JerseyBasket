import React, { useState, useEffect, useLayoutEffect, useRef } from "react";

/* January Quiz (built 28 Dec 2026). Five questions a week, answered by finding things in the app.
   Questions: public/quiz.json (only the week that is open is shown). Correct answers are NEVER in the app or on
   GitHub (two quizzes a week: "questions" for the full app, "easy" for Easy view): they live in the "Key" tab of the quiz Google Sheet, and apps-script/quiz.gs marks and adds up the points.
   Private preview: add ?quiz=preview to the address. Public link for posts: jerseybasket.je/?quiz
   Nothing shows to the public until QUIZ.enabled is true, QUIZ.url is filled in and QUIZ.start has passed. */
export const QUIZ = {
  enabled: true,           // on since 30 Dec 2026: stays hidden until QUIZ.start, then opens by itself
  url: "https://script.google.com/macros/s/AKfycbxqAY13DEEcrvn4yLQr0z8Ll0dG4387o8Mg8HKifnuDjcuXEx3F0gLVmr9CAMTl4t-CFw/exec",                 // the quiz Google Apps Script web app (/exec)
  title: "January Quiz",
  soonFrom: Date.UTC(2027, 0, 1),   // "Starts Monday" teaser shows from here until start
  start: Date.UTC(2027, 0, 4),
  end: Date.UTC(2027, 1, 1),         // last quiz closes at midnight on Sunday 31 January
  hideAfter: Date.UTC(2027, 1, 9),   // results stay up for a week
  announce: "Tuesday 2 February 2027",
  first: "£25 shopping voucher", draw: "£10 shopping voucher",            // the quiz in the full app
  easyFirst: "£10 shopping voucher", easyDraw: "£5 shopping voucher",     // the easier quiz in Easy view
  joicReg: "104262",
};
const q_ = (() => { try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(""); } })();
export const QUIZ_PREVIEW = q_.get("quiz") === "preview";
export const quizPhase = () => {
  if (QUIZ_PREVIEW) return "live";
  if (!QUIZ.enabled || !QUIZ.url) return "off";
  const n = Date.now();
  return n < QUIZ.soonFrom ? "off" : n < QUIZ.start ? "soon" : n < QUIZ.end ? "live" : n < QUIZ.hideAfter ? "ended" : "off";
};
export const startsWhen = () => (Date.now() >= QUIZ.start - 86400000 ? "Starts tomorrow" : "Starts Monday");
export const QUIZ_LINK = q_.has("quiz") && quizPhase() !== "off";

const DRAFT = "jb_quiz_draft", SENT = "jb_quiz_sent", WHO = "jb_quiz_details";
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ga = (ev, p) => { try { !QUIZ_PREVIEW && window.gtag && window.gtag("event", ev, p || {}); } catch {} };
const keyOf = (k, w) => (w && w.kind === "easy" ? `${k}_easy` : k);   // each quiz keeps its own answers on the phone
const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const lastDay = (iso) => day(new Date(iso).getTime() - 1);
const STORES = [["coop", "Co-op"], ["morrisons", "Morrisons"], ["ms", "M&S"], ["waitrose", "Waitrose"], ["iceland", "Iceland"], ["alliance", "Alliance"]];
// Mobile: 11 digits starting 07 (a pasted or auto-filled +44 7... is turned into 07...). 070 and 076 are not mobiles.
export const tidyMobile = (s) => String(s || "").replace(/\D/g, "").replace(/^(00)?44(0)?(?=7)/, "0").slice(0, 11);
export const mobileOk = (s) => /^07[1-57-9]\d{8}$/.test(s);
export const emailOk = (s) => /^[^\s@,;]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(s) && !s.includes("..");

export function useQuiz(active) {
  const [week, setWeek] = useState(null);     // null = loading, false = none open
  useEffect(() => {
    if (!active) return undefined;
    let dead = false;
    fetch(`/quiz.json?v=${Math.floor(Date.now() / 300000)}`).then(r => (r.ok ? r.json() : null)).then(j => {
      if (dead) return;
      const ws = (j && j.weeks) || [], n = Date.now();
      setWeek(ws.find(w => n >= Date.parse(w.opens) && n < Date.parse(w.closes)) || (QUIZ_PREVIEW && ws[0]) || false);
    }).catch(() => { if (!dead) setWeek(false); });
    return () => { dead = true; };
  }, [active]);
  return week;
}
const TIE = 5;     // the tie-breaker guess (week 4, main quiz: "tie" in quiz.json) is kept after the five answers; it scores nothing
const lastQ = {};   // the question each quiz was left at, so it reopens there and not at question 1
// The week as one of its two quizzes: "main" (full app) or "easy" (Easy view)
export const quizFor = (week, kind) => {
  if (!week) return week;
  const questions = kind === "easy" ? week.easy : week.questions;
  return questions && questions.length ? { ...week, kind, questions } : false;
};
export const quizFound = (week) => {
  if (!week) return 0;
  const d = load(keyOf(DRAFT, week), {});
  return d.week === week.n ? week.questions.filter((_, i) => String((d.a || [])[i] || "").trim()).length : 0;
};

export const QUIZ_RULES = [
  ["1. Who is running it", [
    "The January Quiz (\"the quiz\") is run by JerseyBasket.je (\"we\", \"us\"), a sole-trader business operated by Eamonn O'Shea, The Mews, Hauteville, La Rue Coutanche, Trinity, Jersey JE3 5DW.",
    "Contact: hello@jerseybasket.je"]],
  ["2. Who can enter", [
    "You must live in Jersey and be aged 18 or over.",
    "The organiser, members of their family and anyone living in the same household cannot win.",
    "Entry is free. No purchase is necessary."]],
  ["3. When it runs", [
    "There are two quizzes each week: the main quiz in the full app, and an easier quiz in Easy view. Each has its own leaderboard and prizes.",
    "New questions open on Mondays 4, 11, 18 and 25 January 2027. Each week closes at midnight at the end of the following Sunday (10, 17, 24 and 31 January).",
    `Winners are announced on ${QUIZ.announce}.`]],
  ["4. How to enter", [
    "Choose one quiz. Each person can enter the main quiz or the easier quiz, not both. The first one you send answers to is your quiz for the whole of January.",
    "Open the quiz in the JerseyBasket app, find the answers in the app, and send them before that week closes. Answers in social media comments, messages or emails do not count.",
    "Give a name or alias and your own mobile number. An email address is optional. Use the same mobile number every week so your points are added together.",
    "One entry per person per week. We check mobile numbers and email addresses across both quizzes. You can change your answers until the week closes: the last answers you send are the ones that count."]],
  ["5. How scores work", [
    "Each correct answer scores 1 point. Getting all five right scores 5 extra points, so the most you can score is 10 a week and 40 over the month.",
    "Prices in the app can change during the week. We accept any answer that the app showed while that week's quiz was open.",
    "Answers and scores are published after each week closes. If a question turns out to be wrong or unclear, everyone who entered that quiz that week gets the point for it."]],
  ["6. The prizes", [
    `Main quiz: a ${QUIZ.first} for the entrant with the most points over the four weeks, and a ${QUIZ.draw} for one entrant drawn at random from everyone else who entered it at least once.`,
    `Easier quiz in Easy view: a ${QUIZ.easyFirst} for the entrant with the most points over the four weeks, and a ${QUIZ.easyDraw} for one entrant drawn at random from everyone else who entered it at least once.`,
    "In the draws you get one chance, however many weeks you enter.",
    "Each voucher is for one of the six supermarkets in the app, the winner's choice, subject to availability. There is no cash alternative, and prizes cannot be transferred or exchanged. The store's own voucher terms apply."]],
  ["7. How winners are chosen and told", [
    "Main quiz: if two or more people share the top score, the closest guess to the tie-breaker question wins. It is asked in the week 4 quiz (25 to 31 January): how many users will JerseyBasket have had, from its launch to midnight at the end of Sunday 31 January 2027? The answer is the total shown in our own app statistics when we check it on 2 February, and we publish it with the results. A guess can be too high or too low. The last guess sent before week 4 closes is the one that counts.",
    "If the closest guesses are equally close, or nobody who tied made a guess, the winner is drawn at random from those people.",
    "Easier quiz: if two or more people share the top score, the winner is drawn at random from them.",
    "Random draws are made with a prize wheel and are recorded.",
    "We contact winners using the details they gave. Winners are named by name or alias only, and only if they agree. If a winner does not reply within 7 days, or cannot win under section 2, the prize passes to the next eligible entrant."]],
  ["8. Your data", [
    `JerseyBasket.je (Eamonn O'Shea, sole trader) decides how your data is used. We are registered with the Jersey Office of the Information Commissioner, registration number ${QUIZ.joicReg}.`,
    "We collect your name or alias, your mobile number, your email address if you give one, your answers and the time you sent them. We use them only to run the quizzes, check that nobody enters twice, work out the scores and contact winners.",
    "The leaderboards and our social media posts show names or aliases and points only. We never publish phone numbers or email addresses.",
    "Entries are kept in a Google Sheet that only we can open. Google may store data outside Jersey, including in the EU and the USA; we rely on its standard data protection terms. We do not share or sell your details.",
    "The app remembers your name, mobile and email on your own phone so you don't have to type them each week. Tap \"Forget my details\" in the quiz to remove them.",
    "Contact details are deleted within 30 days after the prizes have been handed over, and by 31 March 2027 at the latest. Names or aliases and points may stay in the published results.",
    "You can ask to see, correct or delete your data, object to how we use it, or withdraw, by emailing hello@jerseybasket.je. If you're unhappy with how we handle it, you can complain to the Jersey Office of the Information Commissioner (jerseyoic.org)."]],
  ["9. General", [
    "We may disqualify anyone who breaks these rules or tries to cheat, for example by entering both quizzes or using several names or numbers.",
    "We may change or cancel the quiz if something outside our control makes that necessary. If so, we will say so in the app and on our social media pages.",
    "The quiz is not run by, sponsored by or connected with any of the supermarkets, or with Facebook, Instagram or LinkedIn.",
    "These rules are governed by the law of Jersey. Our decision on all matters to do with the quiz is final."]],
];

// 04.73 becomes 4.73 as it is typed; 0.95 is left alone
export const tidyPrice = v => v.replace(/^(\s*£?\s*)0+(?=\d)/, "$1");

const G = "#14532d", INK = "#0b1f12";
const glossy = { border: "none", borderRadius: 12, fontWeight: 900, cursor: "pointer", fontFamily: "inherit" };
const input = { width: "100%", padding: "11px 12px", borderRadius: 10, border: "1.5px solid rgba(20,83,45,.45)", background: "#fff", color: INK, fontSize: 16, boxSizing: "border-box", fontFamily: "inherit" };

// Live countdown to QUIZ.start. Ticks on its own (the rest of the app is not redrawn), then tells the app to open the quiz.
function QuizClock({ onStart, big = false }) {
  const [left, setLeft] = useState(() => QUIZ.start - Date.now());
  const done = useRef(onStart);
  done.current = onStart;
  useEffect(() => {
    const t = setInterval(() => {
      const l = QUIZ.start - Date.now();
      setLeft(l);
      if (l <= 0) { clearInterval(t); if (done.current) done.current(); }
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.ceil(left / 1000)), two = (n) => String(n).padStart(2, "0");
  const parts = [[Math.floor(s / 86400), "days"], [two(Math.floor(s / 3600) % 24), "hrs"], [two(Math.floor(s / 60) % 60), "min"], [two(s % 60), "sec"]];
  return (
    <span role="timer" aria-label="Time until the quiz starts" style={{ display: "flex", justifyContent: "center", gap: big ? 8 : 4, margin: big ? "10px 0 10px" : "5px 0 7px", fontFamily: "Arial, Helvetica, sans-serif" }}>
      {parts.map(([n, l]) => (
        <span key={l} style={{ width: big ? 58 : 31, padding: big ? "8px 0 6px" : "4px 0 3px", borderRadius: big ? 10 : 7, background: "linear-gradient(180deg,#1f7a44,#14532d)", color: "#fff", textAlign: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 2px 0 #0b2e18" }}>
          <span style={{ display: "block", fontSize: big ? 26 : 15, fontWeight: 900, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>{n}</span>
          <span style={{ display: "block", fontSize: big ? 11 : 8.5, fontWeight: 700, lineHeight: 1.2 }}>{l}</span>
        </span>
      ))}
    </span>
  );
}

export function QuizBanner({ week, found, phase, onOpen }) {
  if (phase === "live" && !week) return null;
  return (
    <button onClick={onOpen} style={{ ...glossy, width: "100%", marginBottom: 18, padding: "15px 16px", display: "flex", alignItems: "center", gap: 12, textAlign: "left", background: "linear-gradient(180deg,#FFF27A 0%,#FFD60A 45%,#F5A700 100%)", borderRadius: 16, boxShadow: "0 4px 0 #b45309, 0 8px 20px rgba(245,167,0,.35)" }}>
      <span style={{ fontSize: 34 }} aria-hidden="true">🧠</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 17, color: INK, lineHeight: 1.25 }}>{phase === "ended" ? "January Quiz: the results" : phase === "soon" ? `January Quiz: ${startsWhen().toLowerCase()}` : `January Quiz: win a ${QUIZ.first}`}</span>
        <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "#3f2a00", marginTop: 3 }}>{phase === "ended" ? "Tap to see the leaderboard" : phase === "soon" ? `Win a ${QUIZ.first}. Tap to find out more` : load(keyOf(SENT, week), []).includes(week.n) ? "✅ Your answers are in. Tap to see or change them" : found ? `${found} of ${week.questions.length} answered so far. Tap to carry on` : `Find 5 answers in the app. Closes ${lastDay(week.closes)}`}</span>
      </span>
      <span style={{ fontSize: 28, color: "#78350f" }} aria-hidden="true">›</span>
    </button>
  );
}

// Quiz (yellow) and My meals (purple) side by side, half the width each, while both are being promoted
export function QuizMealsRow({ week, found, phase, onQuiz, onMeals, onStart }) {
  const sent = week && load(keyOf(SENT, week), []).includes(week.n);
  const tile = { ...glossy, minWidth: 0, padding: "13px 8px 12px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", borderRadius: 16 };
  const title = { fontSize: 16, lineHeight: 1.2, marginTop: 4 }, sub = { fontSize: 12, fontWeight: 700, lineHeight: 1.35, marginTop: 4 };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
      <button onClick={onQuiz} style={{ ...tile, background: "linear-gradient(180deg,#FFF27A 0%,#FFD60A 45%,#F5A700 100%)", boxShadow: "0 4px 0 #b45309, 0 8px 20px rgba(245,167,0,.3)", color: INK }}>
        <span style={{ fontSize: 30, lineHeight: 1.1 }} aria-hidden="true">🧠</span>
        <span style={title}>January Quiz</span>
        <span style={{ ...sub, color: "#3f2a00" }}>{phase === "ended" ? "See the results" : phase === "soon" ? <>Starts in<QuizClock onStart={onStart} />Win a £25 voucher</> : sent ? "✅ Answers sent" : found ? `${found} of ${week.questions.length} done. Carry on` : "Win a £25 voucher"}</span>
      </button>
      <button onClick={onMeals} style={{ ...tile, background: "linear-gradient(180deg,#9333ea 0%,#7e22ce 50%,#581c87 100%)", boxShadow: "0 4px 0 #3b0764, 0 8px 20px rgba(126,34,206,.35), inset 0 1px 0 rgba(255,255,255,.35)", color: "#fff" }}>
        <span style={{ fontSize: 30, lineHeight: 1.1 }} aria-hidden="true">🍽️</span>
        <span style={title}>My Meals</span>
        <span style={sub}>Shop your dinners in one tap</span>
      </button>
    </div>
  );
}

// The Easy view button: one big, plain button
export function QuizEasyButton({ week, found, phase, onOpen }) {
  if (phase === "live" && !week) return null;
  const sent = week && load(keyOf(SENT, week), []).includes(week.n);
  return (
    <button onClick={onOpen} style={{ width: "100%", marginBottom: 18, padding: "14px 16px", borderRadius: 14, border: "2px solid #92400e", background: "#FFE14D", color: "#111827", textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}>
      <span style={{ display: "block", fontSize: 21, fontWeight: 700 }}>🧠 January Quiz</span>
      <span style={{ display: "block", fontSize: 18, marginTop: 3, lineHeight: 1.4 }}>{phase === "ended" ? "See the results" : phase === "soon" ? `${startsWhen()}. Win a ${QUIZ.easyFirst}` : sent ? "✓ Your answers are in" : found ? `${found} of ${week.questions.length} answered. Tap to carry on` : `5 easy questions. Win a ${QUIZ.easyFirst}`}</span>
    </button>
  );
}

export function QuizPill({ week, found, onOpen, easy = false }) {
  if (easy) return (
    <button onClick={onOpen} style={{ position: "fixed", left: 16, right: 16, maxWidth: 608, margin: "0 auto", bottom: "calc(14px + env(safe-area-inset-bottom, 0px))", zIndex: 240, padding: "15px 16px", borderRadius: 14, border: "2px solid #92400e", fontSize: 20, fontWeight: 700, color: "#111827", background: "#FFE14D", boxShadow: "0 6px 20px rgba(0,0,0,.35)", cursor: "pointer", fontFamily: "Arial, Helvetica, sans-serif" }}>
      🧠 Back to the quiz ({found} of {week.questions.length})
    </button>
  );
  return (
    <button onClick={onOpen} style={{ ...glossy, position: "fixed", left: 12, bottom: "calc(150px + env(safe-area-inset-bottom, 0px))", zIndex: 240, padding: "11px 15px", borderRadius: 30, fontSize: 13.5, color: INK, background: "linear-gradient(180deg,#FFF27A,#F5A700)", boxShadow: "0 3px 0 #b45309, 0 6px 18px rgba(0,0,0,.45)" }}>
      🧠 Back to quiz ({found}/{week.questions.length})
    </button>
  );
}

export function QuizModal({ week, phase, onClose, onFind, onSwitch, onStart, easy = false }) {
  const fs = (n) => (easy ? Math.max(18, Math.round(n * 1.4)) : n);   // Easy view: nothing smaller than 18
  const scroller = useRef(null), qRefs = useRef([]);
  const spot = easy ? "easy" : "main";
  useLayoutEffect(() => {
    const box = scroller.current, el = qRefs.current[lastQ[spot]];
    if (box && el) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
  }, [spot]);
  const D = keyOf(DRAFT, week), S = keyOf(SENT, week);
  const [a, setA] = useState(() => { const d = load(D, {}); return week && d.week === week.n ? d.a || [] : []; });
  const [who, setWho] = useState(() => ({ name: "", mobile: "", email: "", ...load(WHO, {}) }));
  const [state, setState] = useState(() => (week && load(S, []).includes(week.n) ? "sent" : "idle"));
  const [board, setBoard] = useState(null);
  const [rules, setRules] = useState(false);
  const [adult, setAdult] = useState(false);
  useEffect(() => {
    if (!QUIZ.url) return undefined;
    let dead = false;
    fetch(`${QUIZ.url}?board=1`).then(r => r.json()).then(j => { if (!dead && j && j.ok) setBoard(j[easy ? "easy" : "main"] || null); }).catch(() => {});
    return () => { dead = true; };
  }, [easy]);
  const put = (i, v) => { lastQ[spot] = i; setA(o => { const n = [...o]; n[i] = v; save(D, { week: week.n, a: n }); return n; }); };
  const n = week ? week.questions.filter((_, i) => String(a[i] || "").trim()).length : 0;
  const email = who.email.trim();
  const tie = !easy && week && week.tie;
  const ready = n > 0 && who.name.trim() && mobileOk(who.mobile) && (!email || emailOk(email)) && adult && state !== "sending";
  const send = async () => {
    if (!ready) return;
    setState("sending");
    try {
      if (!QUIZ.url) throw new Error("no address yet");
      const r = await fetch(QUIZ.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ quiz: easy ? "easy" : "main", week: week.n, name: who.name.trim(), mobile: who.mobile, email, answers: week.questions.map((_, i) => String(a[i] || "").trim()), ...(tie ? { guess: a[TIE] || "" } : {}) }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "failed");
      save(WHO, { name: who.name.trim(), mobile: who.mobile, email });
      save(S, [...new Set([...load(S, []), week.n])]);
      delete lastQ[spot];
      setState("sent");
      ga("quiz_send", { quiz: easy ? "easy" : "main", week: week.n, answered: n });
    } catch (e) { setState(["closed", "other", "email"].includes(e.message) ? e.message : "error"); }
  };
  const share = () => {
    const text = phase === "soon" ? `The JerseyBasket ${QUIZ.title} starts on Monday 4 January. Find 5 answers in the app and you could win a ${easy ? QUIZ.easyFirst : QUIZ.first}. Free to enter: https://jerseybasket.je/?quiz` : `I'm doing the JerseyBasket ${QUIZ.title}. Find 5 answers in the app and you could win a ${easy ? QUIZ.easyFirst : QUIZ.first}. Free to enter: https://jerseybasket.je/?quiz`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    ga("quiz_share");
  };
  const inp = easy ? { ...input, fontSize: 22, padding: "13px 12px", border: "2px solid #374151" } : input;
  const err = { color: "#991b1b" };
  const box = { background: easy ? "#fff" : "rgba(255,255,255,.62)", border: "1px solid rgba(20,83,45,.3)", borderRadius: 13, padding: "13px 14px", marginBottom: 12 };
  const small = { fontSize: fs(12), fontWeight: easy ? 400 : 600, color: easy ? "#1f2937" : G, lineHeight: 1.55 };
  return (
    <div role="dialog" aria-modal="true" aria-label={QUIZ.title} onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", top: 0, left: 0, right: 0, height: "var(--app-height, 100%)", zIndex: 560, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,.8)" }}>
      <div style={{ width: "100%", maxWidth: 520, maxHeight: "94%", display: "flex", flexDirection: "column", background: "linear-gradient(160deg,#FFE74C 0%,#FFD60A 55%,#FFC300 100%)", border: `3px solid ${G}`, borderBottom: "none", borderRadius: "20px 20px 0 0", ...(easy ? { background: "#FFF6C7", fontFamily: "Arial, Helvetica, sans-serif" } : {}) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px 11px", borderBottom: "2px solid rgba(20,83,45,.35)" }}>
          <div>
            <div style={{ fontSize: fs(19), fontWeight: 900, color: INK }}>{rules ? "📜 Quiz rules" : `🧠 ${QUIZ.title}${easy ? ": easier quiz" : ""}`}</div>
            {!rules && week && phase === "live" && <div style={{ fontSize: fs(12), fontWeight: 700, color: G }}>Week {week.n} of 4 · closes {lastDay(week.closes)}</div>}
          </div>
          <button aria-label={rules ? "Back to the quiz" : "Close the quiz"} onClick={() => (rules ? setRules(false) : onClose())} style={{ ...glossy, width: 38, height: 38, background: "rgba(20,83,45,.15)", color: G, fontSize: fs(17) }}>✕</button>
        </div>
        <div ref={scroller} style={{ overflowY: "auto", padding: "14px 18px 26px" }}>
          {rules ? QUIZ_RULES.map(([h, ls]) => (
            <div key={h} style={{ marginBottom: 13 }}>
              <div style={{ fontSize: fs(13.5), fontWeight: 900, color: INK, marginBottom: 3 }}>{h}</div>
              {ls.map((l, i) => <div key={i} style={{ ...small, marginBottom: 3 }}>• {l}</div>)}
            </div>
          )) : (<>
            {phase === "live" && week && state !== "sent" && (<>
              <div style={{ ...small, fontSize: fs(13), marginBottom: 12 }}>{easy ? <>Tap <strong>Go and find it</strong> to look up each price, then come back here. Your answers are kept.</> : <>Every answer is somewhere in the app. Tap <strong>Go and find it</strong>, then come back: your answers are kept.</>} <strong>1 point each, plus 5 more if you get them all.</strong></div>
              <div style={{ ...box, ...small, fontSize: fs(13) }}>{easy ? "There is also a harder quiz in the normal view, with bigger prizes. " : "Prefer something simpler? There's an easier quiz in Easy view, with big text and its own prizes. "}<strong>You can only enter one of them.</strong>
                {onSwitch && <button onClick={onSwitch} style={{ ...glossy, display: "block", marginTop: 8, padding: "8px 13px", fontSize: fs(12.5), background: "rgba(20,83,45,.14)", color: G }}>{easy ? "See the harder quiz" : "Try the easier quiz"}</button>}</div>
              {week.questions.map((q, i) => (
                <div key={i} ref={el => { qRefs.current[i] = el; }} data-q={i + 1} style={box}>
                  <div style={{ fontSize: fs(14.5), fontWeight: 800, color: INK, lineHeight: 1.4 }}>{i + 1}. {q.q}</div>
                  {q.items && <ul style={{ margin: "8px 0 8px", paddingLeft: 22, fontSize: fs(14), fontWeight: 700, color: INK, lineHeight: 1.7 }}>{q.items.map(x => <li key={x}>{x}</li>)}</ul>}
                  {q.hint && <div style={{ ...small, margin: "4px 0 9px" }}>💡 {q.hint}</div>}
                  {q.type === "store" || q.type === "choice" ? (
                    <div style={{ display: "grid", gridTemplateColumns: easy ? "1fr 1fr" : "repeat(3,1fr)", gap: easy ? 10 : 7 }}>
                      {(q.type === "choice" ? q.options.map(o => [o, o]) : STORES).map(([id, nm]) => <button key={id} aria-pressed={a[i] === id} onClick={() => put(i, id)} style={{ ...glossy, padding: easy ? "14px 4px" : "11px 4px", fontSize: fs(13), color: a[i] === id ? "#fff" : INK, background: a[i] === id ? G : "#fff", border: "1.5px solid rgba(20,83,45,.4)" }}>{nm}</button>)}
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {q.type === "price" && <span style={{ fontSize: fs(19), fontWeight: 900, color: INK }}>£</span>}
                      <input aria-label={`Answer to question ${i + 1}`} inputMode={q.type === "price" ? "decimal" : q.type === "number" ? "numeric" : "text"} maxLength={60} value={a[i] || ""} onChange={e => put(i, q.type === "price" ? tidyPrice(e.target.value) : e.target.value)} placeholder={q.type === "price" ? "Type the price" : "Your answer"} style={inp} />
                    </div>
                  )}
                  <button onClick={() => { ga("quiz_find", { week: week.n, question: i + 1 }); lastQ[spot] = i; onFind(); }} style={{ ...glossy, marginTop: 9, padding: "8px 13px", fontSize: fs(12.5), background: "rgba(20,83,45,.14)", color: G }}>🔍 Go and find it</button>
                </div>
              ))}
              {tie && (
                <div ref={el => { qRefs.current[TIE] = el; }} data-q="tie" style={{ ...box, border: `2px dashed ${G}` }}>
                  <div style={{ fontSize: fs(14.5), fontWeight: 800, color: INK, lineHeight: 1.4 }}>🎯 Tie-breaker: {tie.q}</div>
                  <div style={{ ...small, margin: "4px 0 9px" }}>Just your best guess: you can't look this one up. It scores no points. If there's a tie for first place, the closest guess wins.{tie.hint ? ` ${tie.hint}` : ""}</div>
                  <input aria-label="Your tie-breaker guess" inputMode="numeric" value={a[TIE] || ""} onChange={e => put(TIE, e.target.value.replace(/\D/g, "").slice(0, 7))} placeholder="Your guess" style={inp} />
                </div>
              )}
              <div style={box}>
                <label style={{ ...small, display: "block", fontSize: fs(13), fontWeight: 800 }}>Name or alias (shown on the leaderboard)
                  <input value={who.name} maxLength={30} autoComplete="name" onChange={e => setWho({ ...who, name: e.target.value })} style={{ ...inp, margin: "4px 0 10px" }} /></label>
                <label style={{ ...small, display: "block", fontSize: fs(13), fontWeight: 800 }}>Mobile number (11 digits, starting 07)
                  <input value={who.mobile} type="tel" inputMode="numeric" autoComplete="tel" placeholder="07" onChange={e => setWho({ ...who, mobile: tidyMobile(e.target.value) })} style={{ ...inp, marginTop: 4 }} /></label>
                {who.mobile && !mobileOk(who.mobile) && <div role="status" style={{ ...small, ...err, marginTop: 4 }}>{!"07".startsWith(who.mobile.slice(0, 2)) || (who.mobile.length > 2 && !/^07[1-57-9]/.test(who.mobile)) ? "A mobile number starts 07, for example 07797." : `${who.mobile.length} of 11 digits so far.`}</div>}
                <label style={{ ...small, display: "block", fontSize: fs(13), fontWeight: 800, marginTop: 10 }}>Email (optional)
                  <input value={who.email} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" maxLength={80} placeholder="name@example.com" onChange={e => setWho({ ...who, email: e.target.value })} style={{ ...inp, marginTop: 4 }} /></label>
                {email && !emailOk(email) && <div role="status" style={{ ...small, ...err, marginTop: 4 }}>Please check the email address. It should look like name@example.com.</div>}
                <div style={{ ...small, marginTop: 6 }}>Only used to add up your points, check nobody enters twice and contact you if you win. Use the same mobile every week.</div>
                <label style={{ ...small, display: "flex", gap: 9, alignItems: "flex-start", marginTop: 10 }}>
                  <input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} style={{ width: 20, height: 20, flexShrink: 0, accentColor: G }} />
                  <span>I'm 18 or over, I live in Jersey and I agree to the quiz rules.</span></label>
                {(who.name || who.mobile || who.email) && <button onClick={() => { try { localStorage.removeItem(WHO); } catch {} setWho({ name: "", mobile: "", email: "" }); }} style={{ background: "none", border: "none", padding: "8px 0 0", fontSize: fs(12), fontWeight: 700, textDecoration: "underline", color: G, cursor: "pointer" }}>Forget my details</button>}
              </div>
              {state === "error" && <div role="alert" style={{ ...small, color: "#991b1b", fontSize: fs(13), marginBottom: 8 }}>Sorry, that didn't send. Your answers are still here, so please try again.</div>}
              {state === "other" && <div role="alert" style={{ ...small, ...err, fontSize: fs(13), marginBottom: 8 }}>This mobile number has already been used in the {easy ? "harder quiz in the normal view" : "easier quiz in Easy view"}. Each person can only enter one of them, so please carry on with that one.</div>}
              {state === "email" && <div role="alert" style={{ ...small, ...err, fontSize: fs(13), marginBottom: 8 }}>This email address has already been used with a different mobile number. Please use the same mobile as before, or email hello@jerseybasket.je if you need help.</div>}
              {state === "closed" && <div role="alert" style={{ ...small, color: "#991b1b", fontSize: fs(13), marginBottom: 8 }}>Sorry, this week's quiz has closed. Close the app and open it again for the next one.</div>}
              <button disabled={!ready} onClick={send} style={{ ...glossy, width: "100%", padding: 15, fontSize: fs(16), color: "#fff", background: ready ? "linear-gradient(180deg,#22c55e,#14532d)" : "rgba(20,83,45,.4)", cursor: ready ? "pointer" : "default" }}>
                {state === "sending" ? "Sending..." : `Send my answers (${n} of ${week.questions.length})`}</button>
            </>)}
            {phase === "live" && week && state === "sent" && (
              <div style={{ ...box, textAlign: "center" }}>
                <div style={{ fontSize: fs(40) }} aria-hidden="true">🎉</div>
                <div style={{ fontSize: fs(18), fontWeight: 900, color: INK }}>Your answers are in!</div>
                <div style={{ ...small, fontSize: fs(13), margin: "6px 0 12px" }}>Answers and scores appear here after {lastDay(week.closes)}. You can change your answers until then.</div>
                <button onClick={share} style={{ ...glossy, width: "100%", padding: 13, fontSize: fs(14.5), color: "#fff", background: "linear-gradient(180deg,#22c55e,#14532d)", marginBottom: 8 }}>📣 Challenge a friend</button>
                <button onClick={() => setState("idle")} style={{ ...glossy, width: "100%", padding: 11, fontSize: fs(13), background: "rgba(20,83,45,.14)", color: G }}>Change my answers</button>
              </div>
            )}
            {phase === "soon" && (
              <div style={{ ...box, textAlign: "center" }}>
                <div style={{ fontSize: fs(40) }} aria-hidden="true">⏰</div>
                <div style={{ fontSize: fs(18), fontWeight: 900, color: INK }}>{startsWhen() === "Starts tomorrow" ? "Starts tomorrow, Monday 4 January" : "Starts on Monday 4 January"}</div>
                {!easy && <QuizClock big onStart={onStart} />}
                <div style={{ ...small, fontSize: fs(13), margin: "8px 0 12px", textAlign: "left" }}>• 5 questions, and every answer is somewhere in the app<br />• 1 point each, plus 5 more if you get them all<br />• New questions every Monday in January<br />• Free to enter, for Jersey residents aged 18 or over<br />• {easy ? "There is a harder quiz in the normal view too. You can only enter one of them" : "There's an easier quiz in Easy view too, with its own prizes. You can only enter one of them"}</div>
                <button onClick={share} style={{ ...glossy, width: "100%", padding: 13, fontSize: fs(14.5), color: "#fff", background: "linear-gradient(180deg,#22c55e,#14532d)" }}>📣 Tell a friend</button>
              </div>
            )}
            {phase === "live" && !week && <div style={{ ...box, ...small, fontSize: fs(13) }}>{week === null ? "Loading the quiz..." : "The next quiz opens on Monday."}</div>}
            {board && board.weeks && board.weeks.length > 0 && board.weeks.slice(-1).map(w => (
              <div key={w.week} style={box}>
                <div style={{ fontSize: fs(14), fontWeight: 900, color: INK, marginBottom: 5 }}>✅ Week {w.week} answers</div>
                {w.answers.map((x, i) => <div key={i} style={{ ...small, fontSize: fs(13) }}>{i + 1}. {x}</div>)}
              </div>
            ))}
            {board && board.players && board.players.length > 0 && (
              <div style={box}>
                <div style={{ fontSize: fs(14), fontWeight: 900, color: INK, marginBottom: 6 }}>🏆 Leaderboard</div>
                {board.players.map((p, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: fs(14), fontWeight: 700, color: G, padding: "4px 0", borderTop: i ? "1px solid rgba(20,83,45,.18)" : "none" }}><span>{p.rank}. {p.name}</span><span>{p.points}</span></div>)}
              </div>
            )}
            <div style={box}>
              <div style={{ fontSize: fs(14), fontWeight: 900, color: INK, marginBottom: 4 }}>🎁 Prizes</div>
              <div style={{ ...small, fontSize: fs(13) }}>Most points in January: <strong>{easy ? QUIZ.easyFirst : QUIZ.first}</strong><br />Drawn from everyone else who plays: <strong>{easy ? QUIZ.easyDraw : QUIZ.draw}</strong><br />Your choice of supermarket. Winners announced {QUIZ.announce}.</div>
              <button onClick={() => setRules(true)} style={{ ...glossy, marginTop: 9, padding: "8px 13px", fontSize: fs(12.5), background: "rgba(20,83,45,.14)", color: G }}>📜 Full rules and your data</button>
            </div>
          </>)}
        </div>
      </div>
    </div>
  );
}
