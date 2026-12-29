/**
 * @OnlyCurrentDoc  (the script may only use this one sheet)
 * JerseyBasket January Quiz (28 Dec 2026). Belongs to its own Google Sheet, "JerseyBasket Quiz".
 * Two quizzes a week: "main" (full app) and "easy" (Easy view). One person can only enter one of them.
 *   POST {quiz,week,name,mobile,email,answers[5],guess} -> saves (or replaces) that person's entry for the week
 *   GET ?board=1 -> {main:{players,weeks}, easy:{players,weeks}}, for weeks that have CLOSED only
 * Tab "Key":     Quiz | Week | Opens | Closes | Answer 1-5 (more than one accepted answer: 2.39|2.45) | Shown 1-5 (wording shown afterwards)
 *                Type * as an answer to give everyone that point.
 * Tab "Entries": Sent | Quiz | Week | Name | Mobile | Email | Answer 1-5 | Hide (type x to keep a row off the leaderboard) | Guess (week 4 tie-breaker, main quiz)
 * Tab "Scores":  private table for Eamonn, one row per person. Cell A1 holds =QUIZSCORES(Entries!A2:M, Key!A2:N) and works itself out.
 *                It includes the week still open, so it can run ahead of the leaderboard in the app until that week closes.
 * To move someone to the other quiz, delete their rows and ask them to enter again.
 * Opens and Closes are text such as 2027-01-04T00:00:00Z. Points are worked out from the Key each time, so correcting
 * the Key corrects every score.
 * Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone.
 */
const N = 5, BONUS = 5;
const HEAD = {
  Key: ['Quiz', 'Week', 'Opens', 'Closes', 'Answer 1', 'Answer 2', 'Answer 3', 'Answer 4', 'Answer 5', 'Shown 1', 'Shown 2', 'Shown 3', 'Shown 4', 'Shown 5'],
  Entries: ['Sent', 'Quiz', 'Week', 'Name', 'Mobile', 'Email', 'Answer 1', 'Answer 2', 'Answer 3', 'Answer 4', 'Answer 5', 'Hide', 'Guess'],
};
function tab_(name) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, sh.getMaxRows(), HEAD[name].length).setNumberFormat('@');   // text, so 07... and 2.50 stay as typed
    sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function rows_(name) { const v = tab_(name).getDataRange().getDisplayValues(); v.shift(); return v.filter(r => r.join('')); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]+/g, ' ').trim().replace(/^[=+@-]+/, '').slice(0, max); }
function mobile_(s) {
  const d = String(s || '').replace(/\D/g, '').replace(/^(00)?44(0)?(?=7)/, '0');
  return /^07[1-57-9]\d{8}$/.test(d) ? d : '';
}
function email_(s) {
  const t = String(s || '').trim().toLowerCase();
  return /^[^\s@,;=+-][^\s@,;]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(t) && t.length <= 80 && t.indexOf('..') < 0 ? t : '';
}
function norm_(s) {
  const t = String(s || '').toLowerCase().replace(/£|,/g, '').replace(/\s+/g, ' ').trim();
  return /^\d*\.?\d+$/.test(t) ? Number(t).toFixed(2) : t;
}
function keys_() {
  const m = {};
  rows_('Key').forEach(r => { m[r[0] + r[1]] = { quiz: r[0], week: r[1], opens: Date.parse(r[2]), closes: Date.parse(r[3]), ok: r.slice(4, 4 + N).map(x => x.split('|').map(norm_)), shown: r.slice(4 + N, 4 + 2 * N) }; });
  return m;
}
function score_(answers, key) {
  let p = 0;
  for (let i = 0; i < N; i++) {
    const ok = key.ok[i] || [], a = norm_(answers[i]);
    if (ok.indexOf('*') >= 0 || (a && ok.indexOf(a) >= 0)) p++;
  }
  return p === N ? p + BONUS : p;
}
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'bad' }); }
  const quiz = d.quiz === 'easy' ? 'easy' : 'main', week = String(d.week || ''), name = clean_(d.name, 30), mobile = mobile_(d.mobile), email = email_(d.email);
  const a = []; for (let i = 0; i < N; i++) a.push(clean_((d.answers || [])[i], 60));
  const guess = quiz === 'main' ? String(d.guess || '').replace(/\D/g, '').slice(0, 7) : '';
  if (!name || !mobile || (String(d.email || '').trim() && !email) || !a.join('')) return json_({ ok: false, error: 'missing' });
  const k = keys_()[quiz + week], now = Date.now();
  if (!k || !(now >= k.opens && now < k.closes)) return json_({ ok: false, error: 'closed' });
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (x) { return json_({ ok: false, error: 'busy' }); }
  try {
    const sh = tab_('Entries'), v = sh.getDataRange().getDisplayValues();
    let row = sh.getLastRow() + 1, hide = '';
    for (let i = 1; i < v.length; i++) {
      const sameMobile = v[i][4] === mobile;
      if (sameMobile && v[i][1] !== quiz) return json_({ ok: false, error: 'other' });          // already in the other quiz
      if (!sameMobile && email && v[i][5] === email) return json_({ ok: false, error: 'email' });   // same email, different mobile
      if (sameMobile && v[i][2] === week) { row = i + 1; hide = v[i][11]; }
    }
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    sh.getRange(row, 1, 1, 13).setNumberFormat('@').setValues([[new Date().toISOString(), quiz, week, name, mobile, email].concat(a, [hide, guess])]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return json_({ ok: true });
}
function board_(quiz, keys, entries) {
  const now = Date.now(), who = {};
  const closed = Object.keys(keys).map(w => keys[w]).filter(k => k.quiz === quiz && now >= k.closes).sort((x, y) => x.closes - y.closes);
  entries.forEach(r => {
    const k = keys[r[1] + r[2]];
    if (r[1] !== quiz || !k || now < k.closes || r[11]) return;
    const p = who[r[4]] = who[r[4]] || { name: '', points: 0 };
    p.name = r[3]; p.points += score_(r.slice(6, 6 + N), k);
  });
  const list = Object.keys(who).map(c => who[c]).filter(p => p.points > 0).sort((x, y) => y.points - x.points || x.name.localeCompare(y.name));
  list.forEach((p, i) => { p.rank = i && list[i - 1].points === p.points ? list[i - 1].rank : i + 1; });
  return { players: list.slice(0, 20), weeks: closed.map(k => ({ week: k.week, answers: k.shown })) };
}
function doGet() {
  const keys = keys_(), entries = rows_('Entries');
  return json_({ ok: true, main: board_('main', keys, entries), easy: board_('easy', keys, entries) });
}
/**
 * One row per person: points for each week, total, place and tie-breaker guess. Main quiz first, then the easier one.
 * @customfunction
 */
function QUIZSCORES(entries, key) {
  const text = r => r.map(x => String(x == null ? '' : x)), keys = {}, who = {};
  key.map(text).forEach(r => { if (r[0]) keys[r[0] + r[1]] = { ok: r.slice(4, 4 + N).map(x => x.split('|').map(norm_)) }; });
  entries.map(text).forEach(r => {
    const k = keys[r[1] + r[2]], w = Number(r[2]);
    if (!r[4] || !k || r[11]) return;
    const p = who[r[1] + r[4]] = who[r[1] + r[4]] || { quiz: r[1], weeks: ['', '', '', ''], total: 0, guess: '' };
    const s = score_(r.slice(6, 6 + N), k);
    p.name = r[3]; p.mobile = r[4]; p.email = r[5] || p.email || ''; p.weeks[w - 1] = s; p.total += s; if (r[12]) p.guess = r[12];
  });
  const out = [['Quiz', 'Place', 'Name', 'Mobile', 'Email', 'Week 1', 'Week 2', 'Week 3', 'Week 4', 'Total', 'Tie-breaker guess']];
  ['main', 'easy'].forEach(q => {
    const list = Object.keys(who).map(c => who[c]).filter(p => p.quiz === q).sort((x, y) => y.total - x.total || x.name.localeCompare(y.name));
    list.forEach((p, i) => {
      p.rank = i && list[i - 1].total === p.total ? list[i - 1].rank : i + 1;
      out.push([q === 'main' ? 'Main' : 'Easier', p.rank, p.name, p.mobile, p.email].concat(p.weeks, [p.total, p.guess]));
    });
  });
  return out;
}
