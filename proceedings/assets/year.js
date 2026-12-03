// Year page: filter the server-rendered list in place, optionally regroup by session.
(function () {
  const q = document.getElementById('q'), cat = document.getElementById('cat'), sess = document.getElementById('sess'),
        grp = document.getElementById('group'), list = document.getElementById('list'),
        status = document.getElementById('status'), empty = document.getElementById('empty');
  const entries = Array.from(list.querySelectorAll('.entry'));
  const original = list.innerHTML;
  entries.forEach(li => {
    li._title = li.querySelector('.e-title').textContent;
    li._auth = li.querySelector('.e-auth').innerHTML;
  });
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function highlight(text, terms) {
    let out = esc(text);
    terms.forEach(t => { if (t) out = out.replace(new RegExp('(' + reEsc(esc(t)) + ')', 'gi'), '<mark>$1</mark>'); });
    return out;
  }
  function regroup() {
    if (grp.value === 'session') {
      const by = {};
      entries.forEach(li => (by[li.dataset.session] = by[li.dataset.session] || []).push(li));
      list.innerHTML = '';
      (window.SESSIONS || []).forEach(s => {
        const items = by[s.code]; if (!items) return;
        const sec = document.createElement('section'); sec.className = 'group';
        sec.innerHTML = '<h2>' + esc(s.name) + ' <span class="count">' + esc(s.date + ' ' + s.time + ', ' + s.room) + '</span></h2>';
        const ol = document.createElement('ol'); ol.className = 'entries';
        items.forEach(li => ol.appendChild(li)); sec.appendChild(ol); list.appendChild(sec);
      });
    } else {
      list.innerHTML = original;
      // re-bind to the fresh nodes
      const fresh = Array.from(list.querySelectorAll('.entry'));
      fresh.forEach((li, i) => { entries[i] = li; li._title = li.querySelector('.e-title').textContent; li._auth = li.querySelector('.e-auth').innerHTML; });
    }
    apply();
  }
  function apply() {
    const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    entries.forEach(li => {
      const ok = terms.every(t => li.dataset.q.includes(t)) && (!cat.value || li.dataset.cat === cat.value) &&
                 (!sess.value || li.dataset.session === sess.value);
      li.hidden = !ok; if (ok) n++;
      li.querySelector('.e-title').innerHTML = terms.length ? highlight(li._title, terms) : esc(li._title);
    });
    list.querySelectorAll('.group').forEach(g => { g.hidden = !g.querySelector('.entry:not([hidden])'); });
    const filtered = terms.length || cat.value || sess.value;
    status.textContent = filtered ? '논문 ' + entries.length + '편 중 ' + n + '편' : '논문 ' + entries.length + '편';
    empty.hidden = n > 0;
    const url = new URL(location);
    q.value ? url.searchParams.set('q', q.value) : url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }
  const init = new URLSearchParams(location.search).get('q');
  if (init) q.value = init;
  q.addEventListener('input', apply); cat.addEventListener('change', apply); sess.addEventListener('change', apply);
  grp.addEventListener('change', regroup);
  if (init) apply();
})();
