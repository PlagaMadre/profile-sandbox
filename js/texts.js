/* Вкладка «Тексты»: все надписи из Bio по плашкам, у каждой своё поле.
   Правится только сам текст: выделения, ссылки и оформление внутри фразы остаются на месте. */
(function () {
  const { $ } = JP, h = (...a) => JP.ui.h(...a), T = s => JPLang.t(s);
  const INL = /^(b|i|u|s|em|strong|span|small|mark|a|font|code|sup|sub|del|ins|kbd|q|cite|abbr|big|tt|label)$/, SKIP = /^(style|script|template|svg|textarea|select|option|video|audio|iframe)$/, WORD = /[\p{L}\p{N}]/u, BOXED = /(?:^|;)\s*(?:display\s*:\s*(?:block|flex|grid|inline-block|inline-flex|inline-grid)|position\s*:\s*absolute|grid-area|float)/i;
  const one = s => s.replace(/\s+/g, ' ');
  /* Кусок фразы: выделение или ссылка. Отдельная плашка внутри строки это уже своя надпись */
  const part = e => INL.test(e.localName) && !(BOXED.test(e.getAttribute('style') || '') && !/float/.test(e.getAttribute('style') || '')) && [...e.children].every(c => c.localName === 'br' || part(c));
  const direct = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  /* Куски одной фразы по порядку: текстовые узлы и переносы. Пробелы из разметки не показываем */
  function bits(e) {
    const L = [], keep = /white-space\s*:\s*(pre|break-spaces)/i.test(e.getAttribute('style') || ''); const go = p => [...p.childNodes].forEach(n => { if (n.nodeType === 3) L.push({ n, t: keep ? n.data : one(n.data) }); else if (n.localName === 'br') L.push({ n, br: true, t: '\n' }); else if (n.nodeType === 1 && part(n)) go(n); else if (n.nodeType === 1) L.push({ n, gap: true, t: '' }); }); go(e);
    /* Пробел на краю строки браузер не рисует */
    if (!keep) L.forEach((b, i) => { if (b.br || b.gap) return; const p = L.slice(0, i).reverse().find(x => x.t), q = L.slice(i + 1).find(x => x.t); if (!p || p.br || /\s$/.test(p.t)) b.t = b.t.replace(/^\s+/, ''); if (!q || q.br) b.t = b.t.replace(/\s+$/, ''); }); return L;
  }
  const say = L => L.map(b => b.t).join('');
  /* Меняется только то, что изменилось: соседние куски со своим оформлением не трогаем */
  function put(e, v) {
    v = v.replace(/\r/g, ''); const L = bits(e), old = say(L); if (old === v) return; const cap = (x, n) => Math.max(0, Math.min(n, x)); let p = 0, s = 0, at = 0; while (p < old.length && p < v.length && old[p] === v[p]) p++; while (s < old.length - p && s < v.length - p && old[old.length - 1 - s] === v[v.length - 1 - s]) s++;
    const to = old.length - s, add = v.slice(p, v.length - s); L.forEach(b => { b.a = at; at += b.t.length; b.b = at; }); const W = L.filter(b => !b.br && !b.gap);
    /* Замена остаётся в том куске, чьи буквы меняют; вставка продолжает кусок слева */
    let home = to > p ? W.find(b => b.a <= p && p < b.b) : W.find(b => b.a < p && p <= b.b) || W.find(b => b.a === p && b.b > p); const after = !home && L.filter(b => b.br && b.b <= p).pop(); if (!home && !after) home = W.find(b => b.a >= p) || W[W.length - 1];
    W.forEach(b => { const n = b.t.length, t = b.t.slice(0, cap(p - b.a, n)) + (b === home ? add : '') + b.t.slice(cap(to - b.a, n)); if (t !== b.t) b.n.data = t; }); L.forEach(b => { if (b.br && b.a >= p && b.b <= to) b.n.remove(); });
    let put1 = home && home.n; if (!put1 && add) { put1 = e.ownerDocument.createTextNode(add); after ? after.n.after(put1) : e.append(put1); }
    /* Новая строка в поле это перенос в коде */
    if (add.includes('\n') && put1 && !/white-space\s*:\s*(pre|break-spaces)/i.test(e.getAttribute('style') || '')) { const D = e.ownerDocument, F = D.createDocumentFragment(); put1.data.split('\n').forEach((x, i) => { if (i) F.append(D.createElement('br')); if (x) F.append(x); }); put1.replaceWith(F); }
  }
  /* У текста с движением или обводкой буквы разложены по своим тегам: снимаем оформление, меняем слова и надеваем обратно */
  const FX = e => JP.fxText && JP.fxText.has(e), clean = e => { const c = e.cloneNode(true); JP.fxText.strip(c); return c; };
  const read = e => say(bits(FX(e) ? clean(e) : e));
  function save(e, v) { if (!FX(e)) return put(e, v); const fx = JP.fxText.read(e); JP.fxText.strip(e); put(e, v); if (e.textContent.trim()) JP.fxText.put(e, fx); }

  /* ---------- список ---------- */
  const live = n => JP.elOf({ bio: n }), GEN = /^[.<]|^(Блок|Сетка|Ряд|Столбик|Текст|Подпись|Баннер Bio|Украшение|Пустой блок|Выделенный текст|Курсив)$/;
  function kind(e, n, t) {
    if (e.closest('summary')) return 'Заголовок раскрывашки'; if (e.localName === 'a' || e.closest('a')) return 'Кнопка или ссылка'; if (/^h[1-6]$/.test(e.localName)) return 'Заголовок'; if (e.localName === 'li') return 'Пункт списка'; if (e.closest('blockquote,q')) return 'Цитата'; if (e.closest('marquee')) return 'Бегущая строка';
    const r = JP.blockName(e); if (!GEN.test(r)) return r; const q = live(n), z = q ? parseFloat(JP.doc.defaultView.getComputedStyle(q).fontSize) : 0; return z >= 21 && t.length < 80 && /\p{L}{3}/u.test(t) ? 'Заголовок' : t.length <= 28 ? 'Подпись' : 'Текст';
  }
  function list() {
    const root = JP.tpl(JP.S.html).content, all = [...root.querySelectorAll('*')], num = new Map(all.map((e, i) => [e, i])), L = []; let top = root; while (top.children.length === 1 && !direct(top.children[0]) && top.children[0].children.length) top = top.children[0];
    const plate = e => { let q = e; while (q.parentNode && q.parentNode !== top) q = q.parentNode; return q.parentNode === top ? q : e; }, run = new Map();
    const go = p => [...p.children].forEach(e => {
      if (SKIP.test(e.localName) || e.localName === 'br' || e.matches('.bio-marquee-track[aria-hidden]')) return; /* вторую копию строки песочница собирает сама */ const own = direct(e) || FX(e); if (own) {
        const t = read(e); if (WORD.test(t)) { const m = e.closest('marquee'), k = m && num.get(m) + '|' + t, twin = k && run.get(k); if (twin) twin.ns.push(num.get(e)); else { const x = { n: num.get(e), ns: [num.get(e)], t, kind: kind(e, num.get(e), t), box: num.get(plate(e)), boxEl: plate(e) }; L.push(x); if (k) run.set(k, x); } }
        if (!FX(e)) go({ children: [...e.children].filter(c => !part(c)) }); /* плашка внутри фразы: сама себе надпись */ return;
      } go(e);
    });
    go(root); return L.sort((a, b) => a.n - b.n);
  }

  let key = '', rows = [], last = -1, busy = false, find = '', timer = 0, flushNow = null;
  const fit = a => { a.style.height = 'auto'; a.style.height = Math.min(260, a.scrollHeight + 2) + 'px'; };
  function show(n) { const e = live(n); if (!e) return; last = n; busy = true; JP.select({ bio: n }); busy = false; for (let p = e.parentElement; p; p = p.parentElement) if (p.localName === 'details') p.open = true; const q = live(n), r = q.getBoundingClientRect(), H = JP.doc.defaultView.innerHeight; if (r.top < 40 || r.bottom > H - 20) q.scrollIntoView({ block: 'center', behavior: 'instant' }); JP.mark(); }
  function write(x, v, k) { JP.change(() => JP.editHtml(all => x.ns.slice().reverse().forEach(n => save(all[n], v))), k); }
  function row(x) {
    const id = 'txt' + x.n, a = h('textarea', { id, rows: 1, spellcheck: 'true', translate: 'no' }), l = h('label', { for: id }), el = h('div', { class: 'txrow' }, l, a); let k = '';
    const flush = () => { clearTimeout(timer); flushNow = null; if (a.value !== el._x.t) { el._x.t = a.value; write(el._x, a.value, k); JP.mark(); } };
    a.oninput = () => { fit(a); clearTimeout(timer); flushNow = flush; timer = setTimeout(flush, 180); };
    a.onfocus = () => { k = 'txt' + Date.now(); show(el._x.n); }; a.onblur = () => { flush(); JP.emit('redraw'); };
    a.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); a.blur(); } };
    el._set = q => { el._x = q; l.textContent = T(q.kind); if (document.activeElement !== a && a.value !== q.t) { a.value = q.t; fit(a); } el.classList.toggle('s', (q.kind === 'Подпись' || q.kind === 'Тег' && q.t.length <= 28) && !/\n/.test(q.t)); el.classList.toggle('sel', JP.sel.some(s => q.ns.includes(s.bio))); }; el._fit = () => fit(a); el._set(x); return el;
  }
  function filter(p) { const f = find.trim().toLowerCase(); let n = 0; p.querySelectorAll('.txbox').forEach(b => { let m = 0; b.querySelectorAll('.txrow').forEach(r => { const ok = !f || r._x.t.toLowerCase().includes(f); r.hidden = !ok; if (ok) m++; }); b.hidden = !m; n += m; }); const s = p.querySelector('.txno'); if (s) s.hidden = !!n; }
  function draw(p) {
    const L = list(), k = JSON.stringify([JPLang.lang, L.map(x => [x.box === undefined ? 0 : L.findIndex(y => y.box === x.box), x.ns.length])]), act = document.activeElement, typing = rows.find(r => r.contains(act));
    if (k === key && rows.length && rows[0].isConnected) rows.forEach((r, i) => r._set(L[i]));
    else if (typing && flushNow === null && typing._x.t === '') return;
    else {
      const was = typing && [typing._x.n, act.selectionStart, act.selectionEnd]; key = k; rows = []; p.textContent = '';
      if (!L.length) { p.append(h('p', { class: 'lead' }, 'В вашем Bio пока нет текстов.'), h('p', { class: 'hint' }, 'Добавьте блок с текстом, и все его надписи появятся здесь.'), h('button', { class: 'btn full', onclick: () => JP.tab('banner') }, 'Открыть Bio')); return more(p); }
      const q = h('input', { type: 'search', id: 'txFind', placeholder: 'Найти текст', 'aria-label': 'Найти текст', autocomplete: 'off', spellcheck: 'false' }); q.value = find; q.oninput = () => { find = q.value; filter(p); };
      p.append(h('p', { class: 'hint' }, 'Все надписи с вашей страницы, по порядку. Поменяйте слова в поле, и они сразу поменяются в превью. Оформление останется.'), q, h('p', { class: 'hint txno', hidden: true }, 'Такого текста нет.'));
      const G = []; L.forEach(x => { const g = G.find(g => g[0].box === x.box); if (g) g.push(x); else G.push([x]); });
      G.forEach((g, i) => { const e = g[0].boxEl, r = JP.blockName(e), solo = g.length === 1 && g[0].n === g[0].box; p.append(h('section', { class: 'txbox' }, G.length > 1 || !solo ? h('button', { class: 'txhead', type: 'button', title: 'Показать в превью', onclick: () => show(g[0].box) }, h('span', {}, GEN.test(r) ? 'Плашка' : r), ' ', h('span', { translate: 'no' }, String(i + 1))) : '', g.map(x => { const w = row(x); rows.push(w); return w; }))); });
      more(p); rows.forEach(r => r._fit()); filter(p);
      if (was) { const r = rows.find(r => r._x.n === was[0]), a = r && r.querySelector('textarea'); if (a) { busy = true; a.focus({ preventScroll: true }); a.setSelectionRange(was[1], was[2]); busy = false; } }
    }
    /* Щёлкнули текст в превью: его поле само находится в списке */
    const on = rows.find(r => r.classList.contains('sel')), n = on ? on._x.n : -1; if (n !== last) { last = n; if (on && !busy) requestAnimationFrame(() => on.scrollIntoView({ block: 'nearest' })); }
  }
  /* Слова самого сайта (Follow, подсказка поиска) живут в соседней вкладке */
  const more = p => { if (!JP.area) p.append(h('button', { class: 'btn full small', style: 'margin-top:12px', onclick: () => JP.tab('words') }, 'Надписи самого сайта')); };

  let wide = 0; const refit = () => rows.forEach(r => r._fit());
  JP.drawTexts = () => { const p = $('#pane-texts'); if (!JP.doc) return; if (!wide) { wide = 1; new ResizeObserver(() => { const n = p.clientWidth; if (n !== wide) { wide = n; refit(); } }).observe(p); document.fonts.ready.then(refit); } draw(p); };
  window.JPTexts = { list, read, save, put, bits };
})();
