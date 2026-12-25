/* Плашки с тегами: их вытягивают из панели прямо в текст, плашка встаёт в строку между словами.
   В Bio бота плашка одета в дизайн страницы (роль tag в js/bio-skin.js), в профиле у неё тонкая рамка цвета текста. */
(function () {
  const cs = e => JP.doc.defaultView.getComputedStyle(e), mine = e => !!e && !!e.dataset && e.dataset.jps !== undefined, UI = () => JP.UI;
  const LINE = { display: 'inline-block', 'box-sizing': 'border-box', 'max-width': '100%', padding: '1px 10px', border: '1px solid currentColor', 'border-radius': '99px', 'font-size': '.86em', 'line-height': '1.4', 'vertical-align': 'middle' };
  const texts = h => { const w = h.ownerDocument.createTreeWalker(h, 4), L = []; for (let n; (n = w.nextNode());) L.push(n); return L; }, chipOf = (n, h) => { const c = (n.parentElement || n).closest('.bio-chip'); return c && h.contains(c) ? c : null; };

  /* ---------- место под указателем: ближайшая граница слова ---------- */
  function at(x, y) {
    const D = JP.doc, r = D.caretRangeFromPoint && D.caretRangeFromPoint(x, y), t = r && r.startContainer; if (!t || t.nodeType !== 3 || !t.data.trim()) return null;
    let h = t.parentElement; if (!h.closest('#jp-bio')) return null; while (h && h.id !== 'jp-bio' && (/^inline/.test(cs(h).display) || !mine(h))) h = h.parentElement;
    if (!h || h.id === 'jp-bio' || !mine(h) || h.closest('button,.bio-hook,.bio-deco') || JP.fxText && JP.fxText.has(h)) return null;
    const b = h.getBoundingClientRect(); if (x < b.left - 6 || x > b.right + 6 || y < b.top - 4 || y > b.bottom + 4) return null;
    const spot = i => { const q = D.createRange(); q.setStart(t, i); q.collapse(true); const L = q.getClientRects(); return L[L.length - 1] || null; }, s = t.data, c = chipOf(t, h); let i = r.startOffset, line;
    if (c) { const z = c.getBoundingClientRect(), left = x < z.left + z.width / 2; i = left ? 0 : s.length; line = { left: left ? z.left - 2 : z.right + 2, top: z.top, height: z.height }; }
    else {
      let a = i, e = i; while (a > 0 && !/\s/.test(s[a - 1])) a--; while (e < s.length && !/\s/.test(s[e])) e++;
      const A = spot(a), E = spot(e), far = q => q ? Math.abs(q.left - x) + (y < q.top - 2 || y > q.bottom + 2 ? 999 : 0) : 1e6; i = far(A) <= far(E) ? a : e; const q = i === a ? A || E : E || A; if (!q || Math.hypot(Math.max(0, Math.abs(q.left - x) - 60), Math.max(q.top - y, 0, y - q.bottom)) > 26) return null; line = { left: q.left, top: q.top, height: q.height };
    }
    let k = 0; for (const n of texts(h)) { if (n === t) break; k += n.length; }
    return { n: +h.dataset.jps, k: k + i, chip: !!c, line: { c: 'drop', left: line.left - 1, top: line.top, width: 2, height: line.height } };
  }

  /* ---------- вставка ---------- */
  function put(h, s, k) {
    let sum = 0, done = false; const L = texts(h);
    for (const t of L) {
      const c = chipOf(t, h), end = sum + t.length; if (k > end || k === end && !c && t !== L[L.length - 1] && !/\s$/.test(t.data) && /^\s/.test((L[L.indexOf(t) + 1] || {}).data || '')) { sum = end; continue; }
      const i = k - sum; if (c) i < t.length / 2 ? c.before(s) : c.after(s); else if (i <= 0) t.before(s); else if (i >= t.length) t.after(s); else t.splitText(i).before(s); done = true; break;
    }
    if (!done) h.append(s);
    /* Вокруг плашки по одному пробелу, но не перед запятой и точкой */
    const a = s.previousSibling, b = s.nextSibling; if (a && !(a.nodeType === 3 && /\s$/.test(a.data)) && a.localName !== 'br') s.before(' '); if (b && !(b.nodeType === 3 && /^[\s.,;:!?…)»”]/.test(b.data)) && b.localName !== 'br') s.after(' ');
  }
  const make = word => { const s = document.createElement('span'); s.className = 'bio-chip'; s.textContent = word; if (!JP.area) return s;
    const R = JP.tpl(JP.S.html).content, look = JPBioSkin.of(R); if (look && look !== 'none') { const w = document.createElement('div'); s.classList.add('bio-r-tag'); s.setAttribute('style', 'display:inline-block;box-sizing:border-box;max-width:100%;vertical-align:middle;'); w.append(s); JPBioSkin.dress(w, look, JPBioSkin.count(R)); } else Object.entries(LINE).forEach(([p, v]) => JPBio.setCss(s, p, v)); return s; };
  function drop(word, q) {
    JP.snap(); JP.hold(() => {
      let n; JP.editHtml((all, root) => { const s = make(word); put(all[q.n], s, q.k); n = [...root.querySelectorAll('*')].indexOf(s); }); JP.sel = [{ bio: n }]; JP.target = null; JP.state = JP.pseudo = ''; JP.render(); if (!JP.area) { JP.put(JP.ownSel({ bio: n }), LINE); JP.render(); } JP.refresh();
    }); JP.emit('select'); JP.emit('state');
  }
  /* Мимо текста плашка становится отдельным рядом, щелчок ставит её в конец выделенного текста */
  const row = word => JP.area ? JPBio.mini(`<div style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;">${`<span class="bio-r-chip" style="display:inline-block;padding:5px 12px;border-radius:999px;background:#ffffff0f;font:500 14px/1.3 Lexend,sans-serif;color:#ece8f2;"></span>`.replace('></span>', () => '>' + word.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>')}</div>`) : `<div class="bio-tags"><span class="bio-tag">${word.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></div>`;
  const tap = word => { const e = JP.sel.length === 1 && JP.sel[0].bio !== undefined && JP.els()[0]; let h = e; while (h && mine(h) && /^inline/.test(cs(h).display)) h = h.parentElement; if (!h || !mine(h) || !JP.isText(h)) return JP.toast('Перетащите плашку в текст или сначала выделите абзац'); drop(word, { n: +h.dataset.jps, k: h.textContent.length }); };

  /* ---------- панель ---------- */
  const known = () => JP.area ? ((UI().bot || {}).tags || '').split(',') : [...JP.doc.querySelectorAll('.pp-cc-tags-item,[class*="pp-tag-"]')].map(e => e.textContent), clean = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  function panel() {
    const { h } = JP.ui, own = (UI().mytags || []).filter(Boolean), L = [...new Set([...own, ...known().map(clean).filter(Boolean)])].slice(0, 24);
    const one = w => { const b = h('button', { class: 'tchip', type: 'button', translate: 'no', title: 'Перетащите в текст. Щелчок ставит плашку в конец выделенного абзаца', onclick: () => tap(w) }, w); return JP.pull(b, () => row(w), w); };
    const add = () => { const v = clean(inp.value); if (!v) return; UI().mytags = [v, ...own.filter(x => x !== v)].slice(0, 16); JP.save(); JP.emit('redraw'); }, inp = h('input', { type: 'text', id: 'mytag', maxlength: 40, placeholder: 'Свой тег', 'aria-label': 'Свой тег', autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); add(); } } });
    return [h('p', { class: 'hint' }, 'Вытяните плашку прямо в текст: она встанет в строку между словами. Мимо текста она станет отдельным рядом.'), h('div', { class: 'chipsadd' }, inp, h('button', { class: 'btn', type: 'button', onclick: add }, 'Добавить')), L.length ? h('div', { class: 'chips textchips' }, L.map(one)) : ''];
  }
  JP.chips = { at, drop, panel };
})();
