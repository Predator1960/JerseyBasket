/**
 * JerseyBasket January Quiz (28 Dec 2026). Belongs to its own Google Sheet, "JerseyBasket Quiz".
 *   POST {week,name,contact,answers[5]}  -> saves (or replaces) that person's entry for the week
 *   GET ?board=1                         -> leaderboard and answers, for weeks that have CLOSED only
 * Tab "Key":     Week | Opens | Closes | Answer 1-5 (more than one accepted answer: 2.39|2.45) | Shown 1-5 (wording shown afterwards)
 *                Type * as an answer to give everyone that point.
 * Tab "Entries": Sent | Week | Name | Contact | Answer 1-5 | Hide (type x to keep a row off the leaderboard)
 * Opens and Closes are text such as 2027-01-04T00:00:00Z. Points are worked out from the Key each time, so correcting
 * the Key corrects every score.
 * Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone.
 */
const N = 5, BONUS = 5;
const HEAD = {
  Key: ['Week', 'Opens', 'Closes', 'Answer 1', 'Answer 2', 'Answer 3', 'Answer 4', 'Answer 5', 'Shown 1', 'Shown 2', 'Shown 3', 'Shown 4', 'Shown 5'],
  Entries: ['Sent', 'Week', 'Name', 'Contact', 'Answer 1', 'Answer 2', 'Answer 3', 'Answer 4', 'Answer 5', 'Hide'],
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
function contact_(s) {
  const t = String(s || '').trim().toLowerCase();
  if (/^[^\s@=+-][^\s@]*@[^\s@]+\.[^\s@]{2,}$/.test(t)) return t.slice(0, 80);
  const d = t.replace(/\D/g, '').replace(/^(00)?447/, '07');
  return /^07\d{9}$/.test(d) ? d : '';
}
function norm_(s) {
  const t = String(s || '').toLowerCase().replace(/£|,/g, '').replace(/\s+/g, ' ').trim();
  return /^\d*\.?\d+$/.test(t) ? Number(t).toFixed(2) : t;
}
function keys_() {
  const m = {};
  rows_('Key').forEach(r => { m[r[0]] = { week: r[0], opens: Date.parse(r[1]), closes: Date.parse(r[2]), ok: r.slice(3, 3 + N).map(x => x.split('|').map(norm_)), shown: r.slice(3 + N, 3 + 2 * N) }; });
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
  const week = String(d.week || ''), name = clean_(d.name, 30), contact = contact_(d.contact);
  const a = []; for (let i = 0; i < N; i++) a.push(clean_((d.answers || [])[i], 60));
  if (!name || !contact || !a.join('')) return json_({ ok: false, error: 'missing' });
  const k = keys_()[week], now = Date.now();
  if (!k || !(now >= k.opens && now < k.closes)) return json_({ ok: false, error: 'closed' });
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (x) { return json_({ ok: false, error: 'busy' }); }
  try {
    const sh = tab_('Entries'), v = sh.getDataRange().getDisplayValues();
    let row = sh.getLastRow() + 1, hide = '';
    for (let i = 1; i < v.length; i++) if (v[i][1] === week && v[i][3] === contact) { row = i + 1; hide = v[i][9]; break; }
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    sh.getRange(row, 1, 1, 10).setNumberFormat('@').setValues([[new Date().toISOString(), week, name, contact].concat(a, [hide])]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return json_({ ok: true });
}
function doGet() {
  const now = Date.now(), keys = keys_(), who = {};
  const closed = Object.keys(keys).map(w => keys[w]).filter(k => now >= k.closes).sort((x, y) => x.closes - y.closes);
  rows_('Entries').forEach(r => {
    const k = keys[r[1]];
    if (!k || now < k.closes || r[9]) return;
    const p = who[r[3]] = who[r[3]] || { name: '', points: 0 };
    p.name = r[2]; p.points += score_(r.slice(4, 4 + N), k);
  });
  const list = Object.keys(who).map(c => who[c]).filter(p => p.points > 0).sort((x, y) => y.points - x.points || x.name.localeCompare(y.name));
  list.forEach((p, i) => { p.rank = i && list[i - 1].points === p.points ? list[i - 1].rank : i + 1; });
  return json_({ ok: true, players: list.slice(0, 20), weeks: closed.map(k => ({ week: k.week, answers: k.shown })) });
}
