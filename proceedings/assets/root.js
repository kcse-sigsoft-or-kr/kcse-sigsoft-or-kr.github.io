// Archive home: search across every year by loading each year's search.json once.
(function () {
  const q = document.getElementById('q'), out = document.getElementById('results'), status = document.getElementById('status');
  let data = null;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  async function load() {
    if (data) return data;
    const parts = await Promise.all((window.YEARS || []).map(y => fetch(y + '/search.json').then(r => r.ok ? r.json() : []).catch(() => [])));
    data = parts.flat();
    data.forEach(p => { p._h = [p.t, p.te, p.a.join(' '), p.af.join(' '), p.ab, p.abe].join(' ').toLowerCase(); });
    return data;
  }
  async function run() {
    const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { out.innerHTML = ''; status.textContent = ''; return; }
    const all = await load();
    const hits = all.filter(p => terms.every(t => p._h.includes(t)));
    status.textContent = hits.length ? '검색 결과 ' + hits.length + '편' : '찾는 논문이 없습니다. 다른 낱말로 검색해 보세요.';
    out.innerHTML = hits.slice(0, 200).map(p =>
      '<li class="entry"><div class="e-main"><a class="e-title" href="' + esc(p.u) + '">' + esc(p.t) + '</a>' +
      '<span class="e-en" lang="en">' + esc(p.te) + '</span><span class="e-auth">' + esc(p.a.join(', ')) + '</span></div>' +
      '<div class="e-side"><span class="e-year">KCSE ' + esc(p.y) + ', ' + esc(p.c) + '</span><a class="e-pdf" href="' + esc(p.pdf) + '" download>PDF</a></div></li>'
    ).join('');
  }
  let timer; q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
})();
