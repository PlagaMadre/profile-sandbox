/* Поиск по коду в нижней панели (Ctrl + F): HTML, CSS, All Code и код текущего элемента.
   Совпадения красит сама подсветка кода (code-paint.js), отсюда она берёт список JPFind.sync. */
(function () {
  const { $, UI } = JP, { h, glyph } = JP.ui, T = s => JPLang.t(s), dock = $('#dock');
  const field = () => (/^(html|css|all)$/.test(UI.dock) ? $('#code') : UI.dock === 'el' ? $('#elcode') : null);
  let on = false, i = 0, src = null, was = '', L = [], inside = false;
  const inp = h('input', { type: 'text', id: 'findIn', placeholder: 'Найти в коде', 'aria-label': 'Найти в коде', spellcheck: 'false', autocomplete: 'off' }), cnt = h('span', { class: 'fcnt', role: 'status', translate: 'no' });
  const b = (l, d, go) => h('button', { class: 'mini', type: 'button', title: l, 'aria-label': l, onclick: go }, glyph(d)), prev = b('Предыдущее совпадение: Shift + Enter', 'M6 15l6-6 6 6', () => step(-1)), next = b('Следующее совпадение: Enter', 'M6 9l6 6 6-6', () => step(1));
  const bar = h('div', { class: 'findbar', role: 'search', hidden: true }, inp, cnt, prev, next, b('Закрыть поиск: Esc', 'M6 6l12 12M18 6L6 18', () => close())), btn = b('Найти в коде: Ctrl + F', 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20', () => (on ? close() : open())); btn.id = 'findBtn';
  $('#dockTabs').after(bar); $('#dockTabs .grow').after(btn);

  const say = () => { const q = inp.value; cnt.textContent = !q ? '' : L.length ? `${i + 1} ${T('из')} ${L.length}` : T('Нет совпадений'); cnt.classList.toggle('none', !!q && !L.length); prev.disabled = next.disabled = !L.length; };
  /* Список мест пересчитывается, когда поменялся текст или запрос */
  const scan = v => {
    const q = inp.value; if (v === src && q === was) return; src = v; was = q; L = []; if (q) { const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); let m; while ((m = re.exec(v))) L.push([m.index, m.index + m[0].length]); }
    i = Math.max(0, Math.min(i, L.length - 1)); say();
  };
  const show = () => {
    const t = field(); if (!t) return; if (t.paint) t.paint(); const m = L[i]; if (!m) return; const v = t.value, c = getComputedStyle(t), lh = parseFloat(c.lineHeight), a = v.lastIndexOf('\n', m[0] - 1) + 1, row = v.slice(0, a).split('\n').length - 1, y = row * lh + parseFloat(c.paddingTop);
    if (y < t.scrollTop + lh || y > t.scrollTop + t.clientHeight - 2 * lh) t.scrollTop = Math.max(0, y - t.clientHeight / 2);
    /* Строка бывает очень длинной: сначала примерно, затем по самой подсветке */
    const x = (m[0] - a) * 7.2; if (x < t.scrollLeft + 20 || x > t.scrollLeft + t.clientWidth - 120) t.scrollLeft = x < t.clientWidth - 160 ? 0 : x - t.clientWidth / 3;
    if (t.paint) t.paint(); const e = t.parentNode.querySelector('mark.on'); if (!e) return; const r = e.getBoundingClientRect(), w = t.getBoundingClientRect(); if (r.left < w.left + 4 || r.right > w.right - 16) { t.scrollLeft += r.left - w.left - t.clientWidth / 3; if (t.paint) t.paint(); }
  };
  const step = d => { const t = field(); if (!t) return; scan(t.value); if (L.length) i = (i + d + L.length) % L.length; say(); show(); };
  /* Ближайшее совпадение от того места, где стоял курсор */
  const near = p => { const n = L.findIndex(m => m[0] >= p); i = n < 0 ? 0 : n; say(); show(); };
  let from = 0;
  function open() {
    const t = field(); if (!t) return; const s = document.activeElement === t ? t.value.slice(t.selectionStart, t.selectionEnd) : ''; from = t.selectionStart; on = true; bar.hidden = false; btn.setAttribute('aria-pressed', 'true');
    if (s && !s.includes('\n')) inp.value = s; inp.focus(); inp.select(); src = null; scan(t.value); near(from);
  }
  function close() {
    const t = field(), m = L[i], y = t && t.scrollTop, x = t && t.scrollLeft; on = false; bar.hidden = true; btn.setAttribute('aria-pressed', 'false'); if (!t) return;
    t.focus(); if (m && inp.value) { t.setSelectionRange(m[0], m[1]); t.scrollTop = y; t.scrollLeft = x; } if (t.paint) t.paint();
  }
  inp.oninput = () => { const t = field(); if (!t) return; scan(t.value); near(from); };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); if (L[i]) from = L[i][0]; } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  document.addEventListener('pointerdown', e => { inside = dock.contains(e.target); }, true); document.addEventListener('focusin', e => { inside = dock.contains(e.target); });
  document.addEventListener('keydown', e => {
    if (JP.bare || !inside && !dock.contains(document.activeElement) || !field() || document.querySelector('dialog:modal')) return; const c = (e.ctrlKey || e.metaKey) && !e.altKey;
    if (c && !e.shiftKey && e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); open(); } else if (on && (e.key === 'F3' || c && e.code === 'KeyG')) { e.preventDefault(); e.stopPropagation(); step(e.shiftKey ? -1 : 1); }
  }, true);
  window.JPFind = {
    open,
    sync(t, v) { if (!on || t !== field()) return null; scan(v); return { L, i }; },
    /* Сменилась вкладка панели: поиск остаётся, если в ней есть код */
    tab() { const t = field(); btn.hidden = !t; bar.hidden = !on || !t; if (on && t) { scan(t.value); if (t.paint) t.paint(); } }
  };
  window.JPFind.tab();
})();
