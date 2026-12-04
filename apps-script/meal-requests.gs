/**
 * JerseyBasket "Meal requests" counter (4 Dec 2026)
 * ------------------------------------------------
 * Lives in its own Google Sheet ("JerseyBasket Meal requests") in the jerseybasket.receipts account,
 * separate from the receipts script, so nothing here can affect receipts.
 *
 * The app's My meals panel calls this web app:
 *   GET ?list=1          -> the tally of every requested meal
 *   GET ?ask=<meal name> -> adds 1 to that meal (or creates it), then returns the tally
 *
 * The sheet tab "Requests" has one row per meal:
 *   Key | Meal (as first asked) | Count | Merge into key | First asked | Last asked
 * Different spellings are grouped automatically by the Key (e.g. "Spag bol" = "Spaghetti bolognese for 4").
 * If two rows are really the same meal, type the other row's Key into "Merge into key" and its count is added there.
 * No names, emails or other personal data are stored: only the meal name and dates.
 *
 * Deploy: Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone. Copy the /exec URL into
 * MEAL_COUNT_URL in src/App.jsx.
 */

const TAB = 'Requests';
const GOAL = 5;

function tab_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(['Key', 'Meal (as first asked)', 'Count', 'Merge into key', 'First asked', 'Last asked']);
    sh.setFrozenRows(1);
    sh.getRange('A1:F1').setFontWeight('bold');
  }
  return sh;
}

// Same rules as mealKey() in src/App.jsx: keep the two in step.
const SYN_ = [
  [/\bspag(hetti)? ?bol(ognese)?\b|\bbolognese\b|\bspagbol\b/g, 'spaghetti bolognese'],
  [/\bchili\b/g, 'chilli'],
  [/\blasagna\b/g, 'lasagne'],
  [/\bstir[ -]?fry\b/g, 'stir fry'],
  [/\bmac(aroni)? (and|n) cheese\b|\bmac ?n ?cheese\b/g, 'macaroni cheese'],
  [/\bfajita\b/g, 'fajitas'],
  [/\btaco\b/g, 'tacos'],
];
function key_(s) {
  let t = String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ');
  t = t.replace(/\bfor \d+\b|\bserves \d+\b|\b\d+ (people|persons|portions)\b/g, ' ')
       .replace(/\b(my|our|the|a|an|homemade|home made|easy|quick|recipe|meal|dinner|please)\b/g, ' ');
  SYN_.forEach(([re, to]) => { t = t.replace(re, to); });
  return t.replace(/\s+/g, ' ').trim().slice(0, 60);
}

function tally_(sh) {
  const v = sh.getDataRange().getValues();
  v.shift();
  const byKey = {};
  v.forEach(r => { if (r[0]) byKey[r[0]] = { key: r[0], name: String(r[1]), count: Number(r[2]) || 0, merge: String(r[3] || '').trim(), keys: [r[0]] }; });
  // follow "Merge into key" (one level is enough; ignore loops)
  Object.values(byKey).forEach(x => {
    if (x.merge && x.merge !== x.key && byKey[x.merge]) { byKey[x.merge].count += x.count; byKey[x.merge].keys.push(x.key); x.count = 0; x.mergedInto = x.merge; }
  });
  return Object.values(byKey)
    .filter(x => !x.mergedInto)
    .map(x => ({ key: x.key, keys: x.keys, name: x.name, count: x.count }))
    .sort((a, b) => b.count - a.count);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const sh = tab_();
  if (p.ask) {
    const name = String(p.ask).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 60);
    const k = key_(name);
    if (!k) return json_({ ok: false, error: 'empty' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const v = sh.getDataRange().getValues();
      let row = -1;
      for (let i = 1; i < v.length; i++) if (v[i][0] === k) { row = i + 1; break; }
      const now = new Date();
      if (row < 0) sh.appendRow([k, name, 1, '', now, now]);
      else { sh.getRange(row, 3).setValue((Number(v[row - 1][2]) || 0) + 1); sh.getRange(row, 6).setValue(now); }
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }
    const t = tally_(sh);
    return json_({ ok: true, goal: GOAL, key: k, asked: t.find(x => x.keys.indexOf(k) >= 0) || null, tally: t.slice(0, 30) });
  }
  return json_({ ok: true, goal: GOAL, tally: tally_(sh).slice(0, 30) });
}
