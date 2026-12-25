/* Сетка Bio: где стоит каждый блок, перестановка по ячейкам, контейнеры. */
(function () {
  const { UI } = JP, cs = e => JP.doc.defaultView.getComputedStyle(e), num = v => parseFloat(v) || 0;
  const px = v => /^[\d.]+px( [\d.]+px)*$/.test(v) ? v.split(' ').map(parseFloat) : null;
  const G = JP.grid = { cell: null, open: null };
  G.is = el => !!(el && el.closest('[data-jps]') && /grid/.test(cs(el).display));
  /* Линии сетки в координатах превью */
  G.lines = el => {
    const c = cs(el), C = px(c.gridTemplateColumns), R = px(c.gridTemplateRows) || []; if (!C) return null;
    const r = el.getBoundingClientRect(), run = (list, at, gap) => list.map(w => { const t = { a: at, b: at + w }; at += w + gap; return t; });
    return { cols: run(C, r.left + num(c.borderLeftWidth) + num(c.paddingLeft), num(c.columnGap)), rows: run(R, r.top + num(c.borderTopWidth) + num(c.paddingTop), num(c.rowGap)), cg: num(c.columnGap), rg: num(c.rowGap), rect: r };
  };
  const nearest = (L, k, v) => L.reduce((b, t, i) => Math.abs(t[k] - v) < Math.abs(L[b][k] - v) ? i : b, 0);
  const kids = el => [...el.children].filter(e => { const c = cs(e); return c.display !== 'none' && !/absolute|fixed/.test(c.position) && e.localName !== 'br'; });
  /* Картинку сайт заворачивает в свой span без номера: блоком сетки считаем саму картинку */
  const real = e => (e.dataset.jps === undefined && e.querySelector(':scope > [data-jps]')) || e;
  /* Место каждого блока: c, r — первая ячейка; w, h — сколько занимает */
  G.items = el => {
    const L = G.lines(el); if (!L) return []; const N = L.cols.length;
    const axis = (s, e, T, k1, k2, lo, hi, n) => {
      const a = /^-?\d+$/.test(s) ? +s : null, z = /^-?\d+$/.test(e) ? (+e < 0 ? n + 2 + +e : +e) : null, sp = +(/span (\d+)/.exec(e) || /span (\d+)/.exec(s) || [])[1] || 0;
      if (a !== null && a > 0) return [a, z !== null ? Math.max(1, z - a) : sp || 1]; if (!T.length) return [1, sp || 1];
      const i = nearest(T, k1, lo); return [i + 1, sp || Math.max(1, nearest(T, k2, hi) - i + 1)];
    };
    return kids(el).map(e => { const c = cs(e), q = e.getBoundingClientRect(), m = JP.moveOf(e), x = q.left - m[0], y = q.top - m[1], [cc, w] = axis(c.gridColumnStart, c.gridColumnEnd, L.cols, 'a', 'b', x, x + q.width, N), [r, h] = axis(c.gridRowStart, c.gridRowEnd, L.rows, 'a', 'b', y, y + q.height, L.rows.length); const o = real(e); return { n: +o.dataset.jps, name: JP.blockName(o), c: Math.min(cc, N), r, w: Math.min(w, N - Math.min(cc, N) + 1), h }; });
  };
  /* Все ли блоки сетки стоят на своих местах через правки: тогда ряды можно сжимать */
  G.fixed = el => kids(el).every(e => { const s = JP.peekBase0({ bio: +real(e).dataset.jps }), r = s && JP.S.visual.base[s]; return r && r['grid-row']; });
  /* Скрытые блоки: место берём из их правил. Если его уже заняли, показываем ниже остальных */
  G.hidden = el => {
    const L = G.lines(el); if (!L) return []; const N = L.cols.length, seen = G.items(el);
    return [...el.children].filter(e => e.dataset.jps !== undefined && cs(e).display === 'none' && e.localName !== 'br').map(e => {
      const c = cs(e), at = v => (/^[1-9]\d*$/.test(v) ? +v : 0), len = (a, b, n) => { const sp = /span (\d+)/.exec(b) || /span (\d+)/.exec(a); return sp ? +sp[1] : +b < 0 && at(a) ? n + 2 + +b - at(a) : at(b) > at(a) && at(a) ? at(b) - at(a) : 1; };
      const i = { n: +e.dataset.jps, name: JP.blockName(e), off: true, c: Math.min(N, at(c.gridColumnStart) || 1), r: at(c.gridRowStart), w: len(c.gridColumnStart, c.gridColumnEnd, N), h: Math.max(1, len(c.gridRowStart, c.gridRowEnd, 1)) };
      i.w = Math.max(1, Math.min(i.w, N - i.c + 1)); if (!i.r || seen.some(q => hit(q, i))) i.r = Math.max(0, ...seen.map(q => q.r + q.h - 1)) + 1; seen.push(i); return i;
    });
  };
  const hit = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w && a.r < b.r + b.h && b.r < a.r + a.h, byPos = (a, b) => a.r - b.r || a.c - b.c;
  /* Раздвигает соседей вниз и убирает пустые ряды */
  /* keep — сколько рядов человек задал сам: пустые среди них остаются */
  G.resolve = (items, lead, keep = 0) => {
    const done = lead ? [].concat(lead) : []; items.filter(i => !done.includes(i)).sort(byPos).forEach(i => { while (done.some(d => hit(d, i))) i.r++; done.push(i); });
    const top = Math.max(0, ...done.map(i => i.r + i.h - 1)); for (let r = top; r > keep; r--) if (!done.some(i => i.r <= r && i.r + i.h > r)) done.forEach(i => { if (i.r > r) i.r--; });
    return done.sort(byPos);
  };
  /* Свои ряды: список в grid-template-rows. Занятый ряд растёт по содержимому, пустой держит место, чтобы его было видно */
  const rowsRaw = el => { const s = JP.peekBase0({ bio: +el.dataset.jps }), V = JP.S.visual, g = v => ((v || {})[s] || {})['grid-template-rows']; return s && (g(V[UI.scope]) || g(V.base)) || ''; };
  G.keep = el => { const v = rowsRaw(el); if (!v || /repeat|none|\[/.test(v)) return 0; return v.replace(/\([^)]*\)/g, '').trim().split(/\s+/).length; };
  G.tune = (el, items, n) => {
    if (n === undefined && !(n = G.keep(el))) return; const s = G.sel(el), min = parseFloat((/minmax\((\d+)/.exec(cs(el).gridAutoRows) || [])[1]) || 0, busy = r => items.some(i => i.r <= r && i.r + i.h > r), all = Array.from({ length: n }, (x, r) => busy(r + 1)), m = JP.S.visual.mobile;
    const own = !!n && all.includes(false); JP.put(s, { 'grid-template-rows': own ? all.map(b => b ? (min ? `minmax(${min}px, auto)` : 'auto') : `minmax(${Math.max(min, 40)}px, auto)`).join(' ') : '' });
    if (UI.scope === 'base') { if (own) (m[s] = m[s] || {})['grid-template-rows'] = 'none'; else if (m[s] && m[s]['grid-template-rows'] === 'none') { delete m[s]['grid-template-rows']; if (!Object.keys(m[s]).length) delete m[s]; } }
  };
  G.used = items => Math.max(1, ...items.map(i => i.r + i.h - 1));
  G.setRows = (box, n) => { const el = JP.elOf({ bio: box }), L = G.items(el); JP.snap('rows' + box); G.tune(el, L, Math.max(G.used(L), n)); JP.refresh(); JP.emit('redraw'); };
  /* Записывает места в правки и ставит блоки в HTML в том же порядке, чтобы на телефоне они шли так же */
  G.write = (box, items, focus) => {
    G.tune(JP.elOf({ bio: box }), items);
    items.forEach(i => { const s = JP.ownSel({ bio: i.n }); JP.put(s, { 'grid-column': `${i.c} / span ${i.w}`, 'grid-row': `${i.r} / span ${i.h}` }); if (UI.scope === 'base') { const m = JP.S.visual.mobile[s] = JP.S.visual.mobile[s] || {}; if (!m['grid-column']) Object.assign(m, { 'grid-column': '1 / -1', 'grid-row': 'auto' }); } });
    if (UI.scope !== 'base') return;
    JP.editHtml((all, root) => { const p = all[box], L = items.concat(JP.elOf({ bio: box }) ? G.hidden(JP.elOf({ bio: box })) : []).sort(byPos).map(i => all[i.n]), f = focus !== undefined && [].concat(focus).map(n => all[n]); if (![...p.childNodes].some(x => x.nodeType === 3 && x.data.trim()) && L.some((e, i) => i && L[i - 1].compareDocumentPosition(e) & 2)) { const a = root.ownerDocument.createComment(''); L[0].before(a); const rest = [...p.children].filter(e => !L.includes(e)); [...p.childNodes].forEach(x => { if (x.nodeType === 3) x.remove(); }); L.concat(rest).forEach(e => p.append('\n  ', e)); p.append('\n'); a.remove(); } if (f) { const q = [...root.querySelectorAll('*')]; JP.sel = f.map(e => ({ bio: q.indexOf(e) })); } });
  };
  /* Ставит блок n в ячейку. o: {c, r, w, h} — что поменять */
  G.place = (n, o, key) => {
    const el = JP.elOf({ bio: n }), box = el.parentElement, N = G.lines(box).cols.length, L = G.items(box), me = L.find(i => i.n === n), old = { ...me }; if (!me) return;
    if (key !== false) JP.snap(key); G.open = null; Object.assign(me, o); me.w = Math.max(1, Math.min(N, me.w)); me.h = Math.max(1, me.h); me.c = Math.max(1, Math.min(N - me.w + 1, me.c)); me.r = Math.max(1, me.r);
    const over = L.filter(i => i !== me && hit(i, me)); if (key !== false && key !== 'into' && key !== 'add' && over.length === 1 && over[0].w === old.w && over[0].h === old.h && me.w === old.w && me.h === old.h && over[0].c === me.c && over[0].r === me.r) { over[0].c = old.c; over[0].r = old.r; }
    G.write(+box.dataset.jps, G.resolve(L, me, G.keep(box)), n); JP.refresh(); JP.emit('select');
  };
  /* Несколько блоков сразу. o.dc, o.dr — сдвиг; o.w, o.h — общий размер (число или функция от прежнего): блоки встают подряд с места первого */
  G.group = (ns, o, key) => {
    const box = JP.elOf({ bio: ns[0] }).parentElement, N = G.lines(box).cols.length, L = G.items(box), me = L.filter(i => ns.includes(i.n)).sort(byPos); if (!me.length) return;
    const val = (v, was, max) => Math.max(1, Math.min(max, typeof v === 'function' ? v(was) : v === undefined ? was : v)); JP.snap(key); G.open = null;
    if (o.w === undefined && o.h === undefined) { const [dc, dr] = G.clamp(me, N, o.dc || 0, o.dr || 0); me.forEach(i => { i.c += dc; i.r += dr; }); }
    else { const out = [], first = Math.min(...me.map(i => i.c)); let r = me[0].r, c = first; me.forEach(i => { i.w = val(o.w, i.w, N); i.h = val(o.h, i.h, 12); for (;;) { if (c + i.w - 1 > N) { c = 1; r++; continue; } i.c = c; i.r = r; if (!out.some(d => hit(d, i))) break; c++; } out.push(i); c = i.c + i.w; }); }
    G.write(+box.dataset.jps, G.resolve(L, me, G.keep(box)), me.map(i => i.n)); JP.refresh(); JP.emit('select');
  };
  /* Копии нескольких блоков со сдвигом; без сдвига встают под оригиналами. Прежние блоки остаются, соседи раздвигаются */
  G.copies = (ns, o = {}) => {
    const el = JP.elOf({ bio: ns[0] }).parentElement, N = G.lines(el).cols.length, L = G.items(el), me = L.filter(i => ns.includes(i.n)).sort(byPos); if (!me.length) return;
    const top = Math.min(...me.map(i => i.r)), [dc, dr] = o.dc === undefined ? [0, Math.max(...me.map(i => i.r + i.h)) - top] : G.clamp(me, N, o.dc, o.dr); let at = +el.dataset.jps, was, made; JP.snap(); G.open = null;
    JP.editHtml((all, root) => {
      const box = all[at], refs = L.map(i => all[i.n]), src = me.map(i => all[i.n]), cs = []; src.forEach(e => { const c = JP.twin(e, root); cs.push(c); (cs[cs.length - 2] || src.reduce((a, b) => (a.compareDocumentPosition(b) & 4 ? b : a))).after('\n  ', c); });
      const now = [...root.querySelectorAll('*')]; at = now.indexOf(box); was = L.map((i, k) => ({ ...i, n: now.indexOf(refs[k]) })); made = me.map((i, k) => ({ ...i, n: now.indexOf(cs[k]), c: i.c + dc, r: i.r + dr }));
    });
    JP.sel = made.map(i => ({ bio: i.n })); JP.target = null; JP.pseudo = JP.state = ''; JP.render();
    made.forEach(i => { const own = JP.peekBase0({ bio: i.n }); if (own) Object.entries(JP.S.visual).forEach(([k, v]) => { const r = v[own]; if (!r || k === UI.scope || r['grid-row'] === 'auto') return; delete r['grid-column']; delete r['grid-row']; if (!Object.keys(r).length) delete v[own]; }); });
    G.write(at, G.resolve(was.concat(made), made, G.keep(JP.elOf({ bio: at }))), made.map(i => i.n)); JP.refresh(); JP.emit('select');
  };
  G.clamp = (L, N, dc, dr) => [Math.max(1 - Math.min(...L.map(i => i.c)), Math.min(N + 1 - Math.max(...L.map(i => i.c + i.w)), dc)), Math.max(1 - Math.min(...L.map(i => i.r)), dr)];
  /* Переносит блок в другой контейнер-сетку */
  G.moveInto = (n, box, o) => {
    JP.snap(); JP.hold(() => { JP.editHtml((all, root) => { const e = all[n], b = all[box]; b.append(e); const q = [...root.querySelectorAll('*')]; JP.sel = [{ bio: q.indexOf(e) }]; });
    const s = JP.peekBase(JP.sel[0]); if (s) Object.values(JP.S.visual).forEach(v => v[s] && ['grid-column', 'grid-row', 'translate', 'width', 'max-width', 'min-width'].forEach(p => delete v[s][p])); JP.render();
    if (G.is(JP.elOf(JP.sel[0]).parentElement)) G.place(JP.sel[0].bio, { w: 1, h: 1, ...o }, 'into'); }); JP.refresh(); JP.emit('select');
  };
  /* Меняет местами с соседом и раскладывает по порядку заново */
  G.step = (n, dir) => {
    const box = JP.elOf({ bio: n }).parentElement, N = G.lines(box).cols.length, L = G.items(box).sort(byPos), i = L.findIndex(x => x.n === n), j = i + dir; if (!L[j]) return;
    [L[i], L[j]] = [L[j], L[i]]; const out = []; let r = 1, c = 1; L.forEach(x => { for (;;) { if (c + x.w - 1 > N) { c = 1; r++; continue; } x.c = c; x.r = r; if (!out.some(d => hit(d, x))) break; c++; } out.push(x); c = x.c + x.w; });
    JP.snap(); G.write(+box.dataset.jps, G.resolve(out), n); JP.refresh(); JP.emit('select');
  };
  G.setCols = (box, N) => {
    const el = JP.elOf({ bio: box }), was = G.lines(el), L = G.items(el), old = was ? was.cols.length : 1, ban = el.classList.contains('bio-banner') && JP.S.theme && UI.scope === 'base';
    JP.snap('cols' + box); const keep = JP.sel.slice(), tpl = `repeat(${N}, minmax(0, 1fr))`, s = JP.ownSelOf(el);
    if (ban) { JP.S.theme.cols = N; JP.put('.bio-banner', { 'grid-template-columns': '' }); const o = JP.peekBase({ bio: box }); if (o) JP.put(o, { 'grid-template-columns': '' }); } else JP.put(s, { display: 'grid', 'grid-template-columns': tpl });
    L.forEach(i => { if (i.w >= old) i.w = N; else i.w = Math.min(i.w, N); i.c = Math.min(i.c, N - i.w + 1); }); if (L.length) G.write(box, G.resolve(L, null, G.keep(el))); JP.sel = keep; JP.refresh(); JP.emit('redraw');
  };
  G.sel = el => JP.ownSel({ bio: +el.dataset.jps });
  JP.ownSelOf = el => JP.ownSel({ bio: +el.dataset.jps });
  /* Блок, внутри которого своя сетка («Цифры», «Сетка»), и сетка, в которой он сам лежит */
  G.outer = el => { for (let x = el.parentElement; x && x.closest('[data-jps]'); x = x.parentElement) if (G.is(x)) return x; return null; };
  /* Заходит внутрь блока. Обычный выбор и перетаскивание этого не делают */
  G.enter = n => { JP.select({ bio: n }); G.open = n; JP.emit('redraw'); };
  /* Сетка, с которой сейчас работает панель: та, где лежит выбранный блок, или открытая через G.enter */
  G.current = () => {
    if (!JP.doc) return null; let e = JP.els()[0]; if (e && G.is(e) && G.open !== +e.dataset.jps) e = G.outer(e) || e; for (let x = e; x && x.closest('[data-jps]'); x = x.parentElement) if (G.is(x)) return x;
    const b = JP.doc.querySelector('#jp-bio .bio-banner'); return b && G.is(b) ? b : null;
  };
  G.all = () => JP.doc ? [...JP.doc.querySelectorAll('#jp-bio [data-jps]')].filter(G.is) : [];
  /* Добавляет блок: в выбранную ячейку, либо новым рядом в текущую сетку */
  G.add = html => {
    const e = JP.els()[0], bioSel = e && e.closest('[data-jps]'), cont = bioSel && e.closest('.bio-row,.bio-col,.bio-spoiler-body,.bio-drop-list,.bio-tab-body,.bio-mark-body,.bio-win-body,.bio-room-body,.bio-reveal-in'), sub = bioSel && !G.cell && e.matches('.bio-grid') && G.is(e) ? e : null, cur = sub || G.current(), fx = JPFlex.current(), into = fx && !sub ? (cont && cont !== fx && fx.contains(cont) && !G.cell ? cont : fx) : cont && (!cur || cur.contains(cont)) && !G.cell ? cont : cur;
    const cell = G.cell && cur && G.cell.box === +cur.dataset.jps ? G.cell : null, box = into && +into.dataset.jps, last = into === cur && cur ? G.items(cur).reduce((m, i) => Math.max(m, i.r + i.h), 1) : 1, N = into === cur && cur ? G.lines(cur).cols.length : 1; let n, half; G.cell = null;
    JP.snap(); JP.editHtml((all, root) => { let x = JP.tpl(html).content.firstChild; if (into && /^[uo]l$/.test(into.localName) && x.localName !== 'li') { const li = root.ownerDocument.createElement('li'); li.append(x); x = li; } half = x.classList.contains('bio-half'); x.classList.remove('bio-half'); box === undefined || box === null ? root.append(root.childNodes.length ? '\n' : '', x) : all[box].append('  ', x, '\n'); n = [...root.querySelectorAll('*')].indexOf(x); }); JP.render();
    if (into && into === cur) JP.hold(() => G.place(n, cell ? { c: cell.c, r: cell.r, w: 1, h: 1 } : { c: 1, r: last, w: half ? Math.ceil(N / 2) : N, h: 1 }, 'add')); else JP.refresh(); if (!(into && into === cur)) { JP.sel = [{ bio: n }]; if (fx && into === fx) { JPFlex.fresh(JP.elOf({ bio: box }), n); G.open = null; JP.refresh(); } } JP.emit('select');
    const el = JP.els()[0]; el && el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  /* ---------- доска: маленькая карта сетки в панели ----------
     o: N — колонок, items — блоки, pick/place/key — что делать с блоком, sel — выбран ли, cell — свободная ячейка */
  /* Рамка выделения. Начало держится за карту, поэтому колесо мыши во время протяжки не сбивает её */
  G.lasso = (b, e, base) => {
    b._drawn = false;
    const q0 = b.getBoundingClientRect(), x0 = e.clientX - q0.left, y0 = e.clientY - q0.top, tiles = [...b.querySelectorAll('.tile')], pane = b.closest('.pane'), was = tiles.map(t => t.classList.contains('sel')); let m = null, X = e.clientX, Y = e.clientY, hot = [];
    const paint = () => {
      const q = b.getBoundingClientRect(), x = q.left + x0, y = q.top + y0; if (!m) { if (Math.hypot(X - x, Y - y) < 5) return; m = document.createElement('div'); m.className = 'lasso'; b._drawn = true; document.body.append(m); document.body.classList.add('lassoing'); getSelection().removeAllRanges(); }
      const v = pane ? pane.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, f = { l: Math.max(v.left, Math.min(x, X)), t: Math.max(v.top, Math.min(y, Y)), r: Math.min(v.right, Math.max(x, X)), b: Math.min(v.bottom, Math.max(y, Y)) };
      m.style.cssText = `left:${f.l}px;top:${f.t}px;width:${Math.max(0, f.r - f.l)}px;height:${Math.max(0, f.b - f.t)}px`;
      hot = tiles.filter(t => { const r = t.getBoundingClientRect(); return r.left < Math.max(x, X) && r.right > Math.min(x, X) && r.top < Math.max(y, Y) && r.bottom > Math.min(y, Y); }).map(t => +t.dataset.n); tiles.forEach(t => t.classList.toggle('sel', hot.includes(+t.dataset.n) || base.includes(+t.dataset.n)));
    };
    const move = v => { X = v.clientX; Y = v.clientY; if (m && pane) { const p = pane.getBoundingClientRect(); if (Y > p.bottom - 24) pane.scrollTop += 10; else if (Y < p.top + 24) pane.scrollTop -= 10; } paint(); };
    const stop = ok => {
      ['pointermove', 'pointerup', 'pointercancel', 'keydown', 'scroll'].forEach((k, i) => removeEventListener(k, [move, up, no, esc, paint][i], true)); document.body.classList.remove('lassoing'); if (!m) return false; m.remove();
      const eat = v => { v.stopPropagation(); v.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true)); if (!ok) { tiles.forEach((t, i) => t.classList.toggle('sel', was[i])); return true; }
      const all = [...new Set([...base, ...hot])]; b._many(all); return true;
    }, up = () => stop(true), no = () => stop(false), esc = v => { if (v.key === 'Escape') { v.preventDefault(); v.stopPropagation(); stop(false); } };
    ['pointermove', 'pointerup', 'pointercancel', 'keydown', 'scroll'].forEach((k, i) => addEventListener(k, [move, up, no, esc, paint][i], true));
  };
  /* Рамку можно начать и рядом с картой, на пустом месте панели */
  document.addEventListener('pointerdown', e => {
    const p = e.target.closest && e.target.closest('#pane-banner'), b = p && p.querySelector('.board'); if (!b || !b._many || e.button || e.pointerType === 'touch' && !b.contains(e.target)) return;
    if (e.target.closest('.tile') || !b.contains(e.target) && e.target.closest('button,input,select,textarea,a,label,summary,details')) return; if (e.target === p && e.clientX > p.getBoundingClientRect().left + p.clientWidth) return;
    G.lasso(b, e, e.shiftKey || e.ctrlKey || e.metaKey ? JP.sel.filter(s => s.bio !== undefined).map(s => s.bio).filter(n => b.querySelector(`.tile[data-n="${n}"]`)) : []);
  });
  /* Копия плашки под указателем. Двигается только через transform, поэтому страница не пересчитывается */
  G.float = (t, e, size, many) => {
    document.body.classList.add(size ? 'tilesize' : 'tiledrag'); let f = null; if (!size) { const n = t.querySelector('span'); f = document.createElement('div'); f.className = 'tilefloat'; f.append(JP.ui.glyph('M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3'), Object.assign(document.createElement('span'), { textContent: n && n.textContent || t.textContent })); f.style.cssText = `left:${e.clientX + 14}px;top:${e.clientY + 12}px`; if (many > 1) { const n = document.createElement('b'); n.textContent = many; f.append(n); } document.body.append(f); }
    return { move(v, copy) { if (f) f.style.transform = `translate3d(${v.clientX - e.clientX}px,${v.clientY - e.clientY}px,0)`; document.body.classList.toggle('tilecopy', !!copy); }, end() { if (f) f.remove(); document.body.classList.remove('tilesize', 'tiledrag', 'tilecopy'); } };
  };
  G.map = (h, o) => {
    const { N, items } = o, rows = Math.max(o.rows || 1, ...items.map(i => i.r + i.h - 1)) + 1, H = 38, gap = 4;
    const b = h('div', { class: 'board', style: `grid-template-columns:repeat(${N},minmax(0,1fr));grid-auto-rows:${H}px`, role: 'group', 'aria-label': 'Карта сетки' });
    for (let r = 1; r <= rows; r++) for (let c = 1; c <= N; c++) if (!items.some(i => hit(i, { c, r, w: 1, h: 1 }))) b.append(o.cell(c, r));
    const at = e => { const q = b.getBoundingClientRect(), w = (q.width + gap) / N; return [Math.max(1, Math.min(N, Math.floor((e.clientX - q.left) / w) + 1)), Math.max(1, Math.floor((e.clientY - q.top) / (H + gap)) + 1)]; };
    /* Новый блок из списка: v — указатель, null — убрать подсветку. Высокая карта у края прокручивается сама */
    if (o.box !== undefined) {
      let s = null; b._pull = v => {
        if (!v) { if (s) s.remove(); s = null; return null; }
        const q = b.getBoundingClientRect(); if (b.scrollHeight > b.clientHeight + 1) { if (v.clientY > q.bottom - 24) b.scrollTop += 6; else if (v.clientY < q.top + 24) b.scrollTop -= 6; }
        const w = N > 4 ? Math.ceil(N / 3) : 1, [c0, r0] = at({ clientX: v.clientX, clientY: v.clientY + b.scrollTop }), c = Math.min(c0, N - w + 1), r = Math.min(r0, rows); if (!s) b.append(s = h('i', { class: 'spotat' })); s.style.gridArea = `${r}/${c}/span 1/span ${w}`;
        return { cell: { box: o.box, c, r, w, h: 1 }, box: o.box };
      };
    }
    if (o.many) b._many = o.many; const team = () => items.filter(q => !q.off && o.sel(q)), inTeam = i => o.many && !i.off && o.sel(i) && team().length > 1;
    items.forEach(i => {
      const t = h('div', { class: 'tile' + (o.sel(i) ? ' sel' : '') + (i.back ? ' back' : '') + (i.w / N < .15 ? ' slim' : '') + (i.off ? ' off' : ''), style: `grid-area:${i.r}/${i.c}/span ${i.h}/span ${i.w}`, 'data-n': i.n, tabindex: 0, role: 'button', 'aria-label': `${i.name}: ряд ${i.r}, колонка ${i.c}, ширина ${i.w}` }, i.off && tb('eye0', 'Показать', () => o.eye(i)), h('span', { title: i.sub ? 'Двойной щелчок откроет блок изнутри' : i.name }, i.name), h('i', { class: 'grip', title: 'Растянуть по ячейкам' }), !i.off && (o.kill ? tb('bin', 'Удалить блок', () => o.del(i)) : tb('eye1', 'Скрыть', () => o.eye(i))));
      function tb(k, l, go) { const b = h('button', { class: 'tb ' + k, title: l, 'aria-label': `${l}: ${i.name}`, onpointerdown: e => e.stopPropagation(), onkeydown: e => e.stopPropagation(), onclick: e => { e.stopPropagation(); go(); } }, JP.ui.glyph(JP.ui.SIGN[k])); return b; }
      t.onpointerdown = e => {
        e.preventDefault(); if (e.button) return; t.focus(); const plus = o.many && (e.shiftKey || e.ctrlKey || e.metaKey), chosen = plus ? items.filter(o.sel).map(q => q.n) : []; if (plus && e.shiftKey) { G.lasso(b, e, chosen); t.onpointerup = () => { t.onpointerup = null; if (!b._drawn) o.many(flip(chosen)); }; return; } if (plus) return o.many(flip(chosen)); if (i.off) return o.pick(i); const all = inTeam(i) ? team() : null; t.setPointerCapture(e.pointerId); const size = e.target.classList.contains('grip'), [c0, r0] = at(e); let m = null;
        /* Плашка едет за указателем, её место остаётся видно бледным, а подсветка показывает ячейки, куда она встанет */
        let fl = null, last = null, raf = 0; const spots = new Map(), group = all || [i], tileOf = x => b.querySelector(`.tile[data-n="${x.n}"]`) || t;
        const show = (x, z) => { const area = `${z.r}/${z.c}/span ${z.h}/span ${z.w}`; if (size) { tileOf(x).style.gridArea = area; return; } let s = spots.get(x); if (!s) { s = h('i', { class: 'spotat' }); spots.set(x, s); b.append(s); } if (s._a !== area) s.style.gridArea = s._a = area; };
        const step = v => {
          if (!fl) { if (Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 4) return; fl = G.float(t, e, size, group.length); group.forEach(x => { tileOf(x).classList.add(size ? 'drag' : 'lift'); if (!size) show(x, x); }); }
          fl.move(v, !size && v.altKey && (o.copy || o.copies)); const [c, r] = at(v); if (c === c0 && r === r0 && !m) return;
          m = size ? { w: Math.max(1, c - i.c + 1), h: Math.max(1, r - i.r + 1) } : { c: Math.max(1, Math.min(N - i.w + 1, i.c + c - c0)), r: Math.max(1, i.r + r - r0) }; const q = { ...i, ...m }; q.w = Math.min(q.w, N - q.c + 1);
          if (all && !size) { const [dc, dr] = G.clamp(all, N, c - c0, r - r0); m = { dc, dr }; all.forEach(x => show(x, { ...x, c: x.c + dc, r: x.r + dr })); return; }
          group.forEach(x => show(x, x === i ? q : { ...x, w: Math.min(q.w, N - x.c + 1), h: q.h }));
        };
        t.onpointermove = v => { last = v; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (last) step(last); }); };
        t.onpointerup = t.onpointercancel = v => { cancelAnimationFrame(raf); if (v.type === 'pointerup' && last) step(v); last = null; t.onpointermove = t.onpointerup = t.onpointercancel = null; if (fl) fl.end(); spots.forEach(s => s.remove()); group.forEach(x => tileOf(x).classList.remove('lift', 'drag')); if (v.type === 'pointercancel') { if (size && m) JP.emit('redraw'); return; } if (all && m) { if (v.type === 'pointercancel' || !size && !m.dc && !m.dr) return void JP.emit('redraw'); return !size && v.altKey && o.copies ? o.copies(all.map(x => x.n), m) : o.group(all.map(x => x.n), size ? { w: m.w, h: m.h } : m); } if (m && Object.entries(m).some(([k, x]) => i[k] !== x)) { if (o.copy && !size && v.altKey) o.copy(i, m); else o.place(i, m); return; } const two = !m && G.tap && G.tap.n === i.n && Date.now() - G.tap.t < 400; G.tap = m ? null : { n: i.n, t: Date.now() }; two && i.sub && o.open ? o.open(i) : o.pick(i); };
      };
      t.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); if (i.off) return; if (inTeam(i)) { const at = JP.sel.findIndex(s => s.bio === i.n); o.group(team().map(q => q.n), e.shiftKey ? { w: v => v + d[0], h: v => v + d[1] } : { dc: d[0], dr: d[1] }, 'team'); const s = JP.sel[at] && document.querySelector(`.board .tile[data-n="${JP.sel[at].bio}"]`); s && s.focus(); return; } o.pick(i, true); o.place(i, e.shiftKey ? { w: i.w + d[0], h: i.h + d[1] } : { c: i.c + d[0], r: i.r + d[1] }); const s = document.querySelector('.tile.sel'); s && s.focus(); } else if (e.key === 'Enter') i.sub && o.open && o.sel(i) ? o.open(i) : o.pick(i); else if (e.key === 'Delete' || e.code === 'Delete' || e.code === 'NumpadDecimal' || o.many && e.key === 'Backspace') { e.preventDefault(); o.many && o.sel(i) && items.filter(o.sel).length > 1 ? o.delAll() : o.del(i); } else if (o.many && (e.ctrlKey || e.metaKey) && e.code === 'KeyA') { e.preventDefault(); o.many(items.map(q => q.n)); } else if (o.many && (e.ctrlKey || e.metaKey) && e.code === 'KeyD') { e.preventDefault(); if (!o.sel(i)) o.pick(i); JP.act.dup(); hold(); } else if (o.many && e.key === 'Escape') o.many([]); };
      const flip = L => (L.includes(i.n) ? L.filter(n => n !== i.n) : [...L, i.n]);
      b.append(t);
    });
    return b;
  };
  /* Карта после выбора рисуется заново: фокус возвращаем на выбранную плашку, иначе клавиши уходят в пустоту */
  const hold = () => { const t = document.querySelector('#pane-banner .tile.sel'); t && t.focus({ preventScroll: true }); };
  G.board = (h, box) => {
    const L = G.lines(box); if (!L) return null; const id = +box.dataset.jps;
    return G.map(h, {
      N: L.cols.length, rows: G.keep(box), box: id, kill: true, group: G.group, copies: G.copies, delAll: () => JP.act.del(),
      many: ns => { if (ns.length) { JP.selectMany(ns.map(n => ({ bio: n }))); hold(); } else if (box.classList.contains('bio-banner')) JP.select(null); else G.enter(id); }, eye: i => JP.act.eye({ bio: i.n }), items: G.items(box).concat(G.hidden(box)).map(i => ({ ...i, name: JPFlex.tag(JP.elOf({ bio: i.n })), sub: !!JPInside.gridOf(JP.elOf({ bio: i.n })) })), open: i => G.enter(+JPInside.gridOf(JP.elOf({ bio: i.n })).dataset.jps), sel: i => JP.sel.some(s => s.bio === i.n), place: (i, m) => G.place(i.n, m), copy: (i, m) => JP.act.copy(i.n, { cell: { home: true, w: i.w, h: i.h, ...m } }), pick: (i, quiet) => { if (quiet) JP.sel = [{ bio: i.n }]; else { JP.select({ bio: i.n }); hold(); } }, del: i => JP.act.del([{ bio: i.n }]),
      cell: (c, r) => { const on = G.cell && G.cell.box === id && G.cell.c === c && G.cell.r === r; return h('button', { class: 'cellb', style: `grid-area:${r}/${c}`, 'aria-pressed': on ? 'true' : 'false', title: 'Добавить блок сюда', 'aria-label': `Пустая ячейка: ряд ${r}, колонка ${c}`, onclick: () => { G.cell = on ? null : { box: id, c, r }; if (G.cell) JP.bioPart('add'); else JP.emit('redraw'); } }, on ? 'сюда' : '+'); }
    });
  };
})();
