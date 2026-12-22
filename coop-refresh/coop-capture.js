(() => {
  const P = '/api/stores/1/products', F = window.fetch, X = XMLHttpRequest.prototype, O = X.open, S = X.setRequestHeader, N = X.send;
  let busy = false;
  const go = async (u, h) => {
    if (busy) return; busy = true; console.log('Caught it. Downloading, please wait...');
    const b = new URL(u, location.origin); b.searchParams.delete('filter[category]'); b.searchParams.set('per_page', '60');
    const all = []; let page = 1, last = 1, tries = 0;
    while (page <= last) {
      b.searchParams.set('page', page);
      let r = null; try { r = await F.call(window, b.toString(), { headers: h }); } catch (e) {}
      if (!r || !r.ok) { if (++tries > 3) { console.log('STOPPED at page', page, r && r.status, '- tell Claude'); busy = false; return; } await new Promise(s => setTimeout(s, 3000)); continue; }
      tries = 0; const j = await r.json(); all.push(...(j.data || [])); last = (j.meta && j.meta.last_page) || page;
      console.log('page ' + page + ' of ' + last + ', ' + all.length + ' products'); page++;
      await new Promise(s => setTimeout(s, 400));
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(all)], { type: 'application/json' })); a.download = 'coop-all.json'; a.click();
    console.log('FINISHED: coop-all.json saved, ' + all.length + ' products');
  };
  window.fetch = function (u, o) { const url = String((u && u.url) || u); if (!busy && url.includes(P)) go(url, Object.fromEntries(new Headers((o && o.headers) || (u && u.headers) || {}))); return F.apply(this, arguments); };
  X.open = function (m, u) { this.__u = String(u); this.__h = {}; return O.apply(this, arguments); };
  X.setRequestHeader = function (k, v) { if (this.__h) this.__h[k] = v; return S.apply(this, arguments); };
  X.send = function () { if (!busy && this.__u && this.__u.includes(P)) go(this.__u, this.__h); return N.apply(this, arguments); };
  console.log('Ready. Now click any food category on the page.');
})();
