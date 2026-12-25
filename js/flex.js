/* Flex в панели Bio: то же рабочее место, что у сетки, но блоки идут потоком. Любой контейнер можно перевести в Flex и обратно в Grid. */
(function () {
  const { UI } = JP, G = JP.grid, cs = e => JP.doc.defaultView.getComputedStyle(e), num = v => parseFloat(v) || 0, F = {};
  /* Любой Flex, в том числе написанный руками в CSS. Мелкие части готовых блоков вроде «Аватар и имя» не в счёт, пока их не перевели в Flex отсюда */
  const BOX = '.bio-row,.bio-col,.bio-grid,.bio-banner,.bio-bots,.bio-stats,.bio-gallery', SMALL = '.bio-head,.bio-tags,.bio-links,.bio-pick,.bio-win-bar,.bio-tabs,.bio-marquee,.bio-marquee-track,.bio-flip-front,.bio-flip-back,.bio-bars,.bio-bar,.bio-steps,.bio-step,.bio-chat,.bio-bot,.bio-bot-info,.bio-bot-tags,.bio-bot-nums';
  F.is = el => { if (!el || !el.closest || !el.closest('[data-jps]') || !/flex/.test(cs(el).display) || !/^(div|section|article|aside|main|header|footer|figure|nav|center|ul|ol|li)$/.test(el.localName)) return false; if (el.matches(BOX) || !el.matches(SMALL)) return true; const s = JP.peekBase0({ bio: +el.dataset.jps }); return !!s && Object.values(JP.S.visual).some(v => /flex/.test((v[s] || {}).display || '')); };
  /* Обычный блок со своим классом или без класса, внутри которого лежат другие: архитектура, написанная в HTML руками. Части готовых блоков bio-… сюда не входят */
  const HOST = '.bio-banner,.bio-grid,.bio-row,.bio-col,.bio-spoiler-body,.bio-tab-body,.bio-mark-body,.bio-win-body,.bio-room-body,.bio-reveal-in', names = e => [...e.classList].filter(c => !/^jp-\d+$/.test(c)), INLINE = /^(br|b|i|u|s|em|strong|span|small|mark|a|font|code|sup|sub)$/;
  F.own = el => {
    if (!el || !el.closest || !el.closest('[data-jps]') || !/^(div|section|article|aside|main|header|footer|figure|nav|center|ul|ol|li|details|blockquote|form|fieldset|dl)$/.test(el.localName) || names(el).some(c => /^bio-/.test(c))) return false;
    for (let x = el; x && x.dataset.jps !== undefined; x = x.parentElement) { const c = names(x); if (c.length) return !c.some(q => /^bio-/.test(q)) || x.matches(HOST); } return true;
  };
  F.flow = el => {
    if (!F.own(el) || !/^(block|list-item|flow-root|inline-block)$/.test(cs(el).display)) return false; const K = [...el.children].filter(e => e.localName !== 'br'), text = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
    return K.some(e => !INLINE.test(e.localName) || !/^inline$|^none$/.test(cs(e).display)) || !text && K.length > 1 || !text && !K.length && (names(el).length > 0 || /^[uo]l$/.test(el.localName));
  };
  F.laid = el => G.is(el) || F.is(el);
  F.any = el => F.laid(el) || F.flow(el);
  F.outer = el => { for (let x = el.parentElement; x && x.closest('[data-jps]'); x = x.parentElement) if (F.any(x)) return x; return null; };
  F.all = () => JP.doc ? [...JP.doc.querySelectorAll('#jp-bio [data-jps]')].filter(F.any) : [];
  /* Flex-контейнер, с которым сейчас работает панель; null, если ближе лежит обычная сетка */
  F.current = () => {
    if (!JP.doc) return null; let e = JP.els()[0]; if (e && !e.closest('[data-jps]')) e = null; if (e && F.any(e) && G.open !== +e.dataset.jps) e = F.outer(e) || e;
    for (let x = e; x && x.closest('[data-jps]'); x = x.parentElement) if (F.any(x)) return G.is(x) ? null : x;
    const b = JP.doc.querySelector('#jp-bio .bio-banner') || F.all()[0]; return b && F.any(b) && !G.is(b) ? b : null;
  };
  const kids = el => { const flow = F.flow(el); return [...el.children].filter(e => e.dataset.jps !== undefined && !/^(br|summary)$/.test(e.localName) && cs(e).display !== 'none' && (flow || !/absolute|fixed/.test(cs(e).position))); }, pc = v => +(100 * v).toFixed(3) + '%', ITEM = ['flex', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-self', 'order'];
  const share = (w, N, gap) => { const off = gap * (N - w) / N; return w >= N ? '100%' : off ? `calc(${pc(w / N)} - ${+off.toFixed(2)}px)` : pc(w / N); };
  const again = id => { G.open = id; G.cell = null; JP.sel = [{ bio: id }]; JP.refresh(); JP.emit('select'); };
  /* Grid → Flex: ширина каждого блока остаётся той же, что была в колонках */
  F.make = el => {
    /* обычный блок становится столбиком: вид тот же, дальше направление меняют стрелками */
    if (F.flow(el)) { JP.snap(); JP.put(G.sel(el), { display: 'flex', 'flex-direction': 'column' }); return again(+el.dataset.jps); }
    const id = +el.dataset.jps, L = G.items(el), N = Math.max(1, (G.lines(el) || { cols: [1] }).cols.length), gap = num(cs(el).columnGap); JP.snap();
    /* Ряд и столбик сами по себе Flex: достаточно снять Grid */
    if (el.matches('.bio-row,.bio-col')) { const k = G.sel(el); Object.values(JP.S.visual).forEach(v => { if (!v[k]) return; ['display', 'grid-template-columns', 'grid-template-rows', 'grid-auto-rows'].forEach(q => delete v[k][q]); if (!Object.keys(v[k]).length) delete v[k]; }); return again(id); }
    JP.put(G.sel(el), { display: 'flex', 'flex-direction': 'row', 'flex-wrap': 'wrap' }); L.forEach(i => { const s = JP.ownSel({ bio: i.n }); JP.put(s, { 'flex-grow': '0', 'flex-shrink': '1', 'flex-basis': share(i.w, N, gap) }); if (UI.scope === 'base') { const m = JP.S.visual.mobile; (m[s] = m[s] || {})['flex-basis'] = '100%'; } });
    again(id);
  };
  /* Flex → Grid: блоки встают по рядам так, как стояли */
  F.toGrid = el => {
    JP.snap(); /* раньше номерных классов: их тоже снимает отмена */
    const id = +el.dataset.jps, base = el.matches('.bio-grid,.bio-banner,.bio-bots,.bio-stats,.bio-gallery'), K = kids(el), col = /column/.test(cs(el).flexDirection), top = K.length && K[0].getBoundingClientRect(), N = col ? 1 : Math.max(1, Math.min(12, K.filter(e => { const r = e.getBoundingClientRect(); return r.top < top.bottom - 1 && r.bottom > top.top + 1; }).length)), s = G.sel(el), put = K.map(e => JP.ownSel({ bio: +e.dataset.jps }));
    put.forEach(k => { Object.values(JP.S.visual).forEach(v => { if (!v[k]) return; ITEM.forEach(p => delete v[k][p]); if (!Object.keys(v[k]).length) delete v[k]; }); });
    JP.put(s, { display: base ? '' : 'grid', 'flex-direction': '', 'flex-wrap': '', 'justify-content': '', 'align-items': '', 'align-content': '' });
    if (!base) { const own = JP.S.visual[UI.scope][s] || {}; if (!own['grid-template-columns']) JP.put(s, { 'grid-template-columns': `repeat(${N}, minmax(0, 1fr))` }); if (UI.scope === 'base') { const m = JP.S.visual.mobile; (m[s] = m[s] || {})['grid-template-columns'] = 'minmax(0, 1fr)'; } }
    if (UI.scope !== 'base') JP.put(s, { display: 'grid' }); again(id);
  };
  /* Обратно в обычный поток: снимаем всё, что относится к раскладке, у блока и у того, что в нём */
  const BOXP = ['display', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-content', 'justify-items', 'grid-template-columns', 'grid-template-rows', 'grid-auto-rows', 'column-gap', 'row-gap', 'gap'];
  const strip = (k, P) => k && Object.values(JP.S.visual).forEach(v => { if (!v[k]) return; P.forEach(p => delete v[k][p]); if (!Object.keys(v[k]).length) delete v[k]; });
  F.toFlow = el => {
    const id = +el.dataset.jps; JP.snap(); strip(JP.peekBase0({ bio: id }), BOXP); [...el.children].forEach(e => e.dataset.jps !== undefined && strip(JP.peekBase0({ bio: +e.dataset.jps }), [...ITEM, 'grid-column', 'grid-row', 'justify-self']));
    JP.render(); const e = JP.elOf({ bio: id }); if (F.laid(e)) JP.put(G.sel(e), { display: 'block' }); again(id);
  };
  /* Все контейнеры списком, вложенные с отступом */
  F.options = L => L.map((e, i) => { let d = 0; for (let x = F.outer(e); x; x = F.outer(x)) d++; return [e.dataset.jps, '\u2003'.repeat(Math.min(d, 6)) + JPLang.t(JP.blockName(e)) + (i && !e.matches('.bio-banner') ? ' ' + i : '')]; });
  F.picker = el => { const { h, opts } = JP.ui, all = F.all(); if (all.length < 2) return null; const s = h('select', { id: 'gridSel', translate: 'no' }, opts(F.options(all), +el.dataset.jps)); s.onchange = () => G.enter(+s.value); return h('div', { class: 'field' }, h('label', { for: 'gridSel' }, 'Какой контейнер'), s); };
  /* Переложить выбранный блок в другой контейнер */
  F.home = e => {
    const { h, opts } = JP.ui, p = e.parentElement; if (!p || p.dataset.jps === undefined || e.matches('summary')) return null; const all = F.all(), to = all.filter(x => x === p || !e.contains(x) && (e.localName !== 'li' || /^[uo]l$/.test(x.localName))); if (!to.includes(p)) to.unshift(p); if (to.length < 2) return null;
    const num = F.options(all), s = h('select', { id: 'homeSel', translate: 'no' }, opts(to.map(x => num.find(q => q[0] === x.dataset.jps) || [x.dataset.jps, JPLang.t(JP.blockName(x))]), +p.dataset.jps)); s.onchange = () => F.moveTo(+e.dataset.jps, +s.value); return h('div', { class: 'field' }, h('label', { for: 'homeSel' }, 'Где лежит'), s);
  };
  F.moveTo = (n, box) => {
    const b = JP.elOf({ bio: box }), e = JP.elOf({ bio: n }), wrap = /^[uo]l$/.test(b.localName) && e.localName !== 'li'; if (G.is(b) && !wrap) return G.moveInto(n, box, { c: 1, r: G.items(b).reduce((m, i) => Math.max(m, i.r + i.h), 1) });
    JP.snap(); strip(JP.peekBase0({ bio: n }), [...ITEM, 'grid-column', 'grid-row', 'justify-self', 'translate']); JP.editHtml((all, root) => { const x = all[n]; let w = x; if (wrap) { w = root.ownerDocument.createElement('li'); w.append(x); } all[box].append('  ', w, '\n'); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(x) }]; }); G.open = null; JP.refresh(); JP.emit('select');
  };
  F.toggle = el => { const { h } = JP.ui, flow = F.flow(el), flex = !flow && !G.is(el), b = (k, on, t, go) => h('button', { type: 'button', 'aria-pressed': on, title: t, onclick: () => on || go(el) }, k); return h('div', { class: 'field' }, h('label', {}, 'Чем раскладывать'), h('div', { class: 'segm fxseg', role: 'group', 'aria-label': 'Чем раскладывать' }, F.own(el) && b('Обычный', flow, 'Как в HTML, друг под другом', F.toFlow), b('Grid', !flex && !flow, 'Колонки и ряды', F.toGrid), b('Flex', flex, 'Поток', F.make))); };
  /* После вставки: в столбце и баннере блок идёт на всю ширину */
  F.fresh = (box, n) => { if (!F.is(box) || box.matches('.bio-row,.bio-col') || /column/.test(cs(box).flexDirection)) return; JP.put(JP.ownSel({ bio: n }), { 'flex-basis': '100%' }); };

  /* Одинаковые пункты и блоки без класса различаем по их тексту */
  const tag = F.tag = e => { const n = JP.blockName(e), flat = n => n.nodeType === 3 ? n.data : [...n.childNodes].map(flat).join(' '), x = flat(e).trim().replace(/\s+/g, ' ').slice(0, 24); return x && !/^bio-/.test(names(e)[0] || '') ? `${JPLang.t(n)} · ${x}` : n; };
  /* Карта: блоки нарисованы там, где стоят на самом деле. Щелчок выбирает, перетаскивание меняет порядок */
  function board(el, K, fixed) {
    const { h } = JP.ui, R0 = el.getBoundingClientRect(), q0 = K.map(e => e.getBoundingClientRect()), flow = F.flow(el), list = flow && q0.every((r, i) => !i || r.top >= q0[i - 1].bottom - 2 || !r.height), R = list ? { left: 0, right: 1 } : R0;
    /* Обычные блоки друг под другом рисуем ровным списком: пустые из кода часто нулевой высоты, иначе их не видно */
    const q = list ? K.map((e, i) => ({ left: 0, right: 1, width: 1, top: i, bottom: i + 1, height: 1 })) : q0, x0 = Math.min(R.left, ...q.map(r => r.left)), x1 = Math.max(R.right, ...q.map(r => r.right)), W = x1 - x0 || 1;
    /* Высота на карте считается по рядам: каждый ряд не ниже строки текста, каким бы высоким ни был соседний блок на странице */
    const bands = [], Y = []; q.map((r, i) => i).sort((a, b) => q[a].top - q[b].top || q[a].bottom - q[b].bottom).forEach(i => { const r = q[i], b = bands[bands.length - 1]; if (b && r.top < b.y1 - Math.min(b.y1 - b.y0, r.bottom - r.top) / 2) { b.y1 = Math.max(b.y1, r.bottom); b.L.push(i); } else bands.push({ y0: r.top, y1: r.bottom, L: [i] }); });
    let H = 0; bands.forEach(b => { const s = b.y1 - b.y0 || 1, low = Math.max(s / 6, Math.min(...b.L.map(i => q[i].height))), tall = b.L.length > 1 ? Math.max(34, Math.min(200, 32 * s / low)) : 34; b.L.forEach(i => { const hh = Math.max(low, q[i].height), t = Math.min(q[i].top - b.y0, s - Math.min(s, hh)); Y[i] = [H + t / s * tall, Math.min(1, hh / s) * tall]; }); H += tall; });
    const order = K.map((e, i) => i).sort((a, b) => num(cs(K[a]).order) - num(cs(K[b]).order) || a - b), box = h('div', { class: 'fxboard', role: 'group', 'aria-label': 'Карта блоков', style: `height:${H}px` }), line = h('i', { class: 'fxline', hidden: true }), col = list || !flow && /column/.test(cs(el).flexDirection), back = !flow && /reverse/.test(cs(el).flexDirection);
    const T = K.map((e, i) => { const r = q[i], n = +e.dataset.jps, t = h('button', { type: 'button', class: 'tile' + (JP.sel.some(s => s.bio === n) ? ' sel' : JP.els()[0] && e.contains(JP.els()[0]) ? ' has' : ''), title: JPInside.gridOf(e) ? 'Двойной щелчок откроет блок изнутри' : 'Щелчок выбирает, перетаскивание меняет порядок', style: `left:${pc((r.left - x0) / W)};top:${Y[i][0].toFixed(1)}px;width:calc(${pc(r.width / W)} - 3px);height:${(Y[i][1] - 3).toFixed(1)}px`, onclick: e => { if (!moved) JP.select({ bio: n }, e.shiftKey); }, ondblclick: () => { const g = JPInside.gridOf(e); if (g) G.enter(+g.dataset.jps); } }, h('span', {}, tag(e))); return t; });
    let moved = false; if (!fixed) T.forEach((t, i) => { t.onpointerdown = d => { if (d.button) return; moved = false; let to = null, fl = null; const mv = m => {
      if (!moved && Math.hypot(m.clientX - d.clientX, m.clientY - d.clientY) < 5) return; moved = true; t.classList.add('drag'); if (!fl) fl = G.float(t, d, false, JP.sel.length > 1 && JP.sel.some(s => s.bio === +K[i].dataset.jps) && m.altKey ? JP.sel.length : 1); fl.move(m, m.altKey); to = null; line.hidden = true;
      const at = T.findIndex((x, j) => { const r = x.getBoundingClientRect(); return j !== i && m.clientX >= r.left && m.clientX <= r.right && m.clientY >= r.top && m.clientY <= r.bottom; }); if (at < 0) return; const r = T[at].getBoundingClientRect(), b = box.getBoundingClientRect(), far = col ? m.clientY > r.top + r.height / 2 : m.clientX > r.left + r.width / 2; to = [at, far !== back]; line.hidden = false; line.style.cssText = col ? `left:0;right:0;height:3px;top:${(far ? r.bottom : r.top) - b.top - 2}px` : `width:3px;height:${r.height}px;top:${r.top - b.top}px;left:${(far ? r.right : r.left) - b.left - 2}px`;
    }, up = v => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); t.classList.remove('drag'); if (fl) fl.end(); line.hidden = true; if (to && v.type !== 'pointercancel' && v.altKey) { const n = +K[i].dataset.jps, S = JP.sel.map(s => s.bio), many = S.length > 1 && S.includes(n) && K.map(e => +e.dataset.jps).filter(x => S.includes(x)); F.copies(many || [n], +K[to[0]].dataset.jps, to[1]); } else if (to) { const L = order.filter(x => x !== i); L.splice(L.indexOf(to[0]) + (to[1] ? 1 : 0), 0, i); F.sort(el, L.map(x => +K[x].dataset.jps), +K[i].dataset.jps); } setTimeout(() => { moved = false; }); }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); }; });
    /* Новый блок из списка встаёт рядом с тем, над чьей половиной его отпустили */
    if (!fixed && !el.matches('ul,ol')) box._pull = v => {
      line.hidden = true; if (!v) return null; const b = box.getBoundingClientRect(); if (box.scrollHeight > box.clientHeight + 1) { if (v.clientY > b.bottom - 24) box.scrollTop += 6; else if (v.clientY < b.top + 24) box.scrollTop -= 6; }
      let n = null; T.forEach((x, j) => { const r = x.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - v.clientX, 0, v.clientX - r.right), Math.max(r.top - v.clientY, 0, v.clientY - r.bottom)); if (!n || q < n.q) n = { q, j, r }; }); if (!n) return { box: +el.dataset.jps };
      const r = n.r, far = col ? v.clientY > r.top + r.height / 2 : v.clientX > r.left + r.width / 2, y = box.scrollTop; line.hidden = false; line.style.cssText = col ? `left:0;right:0;height:3px;top:${(far ? r.bottom : r.top) - b.top - 2 + y}px` : `width:3px;height:${r.height}px;top:${r.top - b.top + y}px;left:${(far ? r.right : r.left) - b.left - 2}px`;
      return { to: +K[n.j].dataset.jps, after: far !== back, box: +el.dataset.jps };
    };
    box.append(...T, line); return box;
  }
  /* Что лежит внутри выбранного блока: видно сразу, заходить в него не нужно. В сетке места задают ячейки, поэтому там плашки только выбирают */
  F.inner = g => {
    if (!g) return []; const { h } = JP.ui, K = kids(g), out = [h('h4', {}, 'Внутри блока', ' ', h('span', { translate: 'no' }, JPLang.t(JP.blockName(g))))];
    if (K.length) { const b = board(g, K, G.is(g)); b.classList.add('inner'); out.push(b); } out.push(h('button', { class: 'btn full small', style: 'margin-bottom:8px', onclick: () => G.enter(+g.dataset.jps) }, 'Открыть блок изнутри')); return out;
  };
  /* Копии рядом с блоком to. Без to встают после последнего из выбранных */
  F.copies = (ns, to, after) => {
    JP.snap(); JP.editHtml((all, root) => { const src = ns.map(n => all[n]).sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1)), cs = src.map(e => JP.twin(e, root)), mark = root.ownerDocument.createComment(''), at = to === undefined ? src[src.length - 1] : all[to]; at[to === undefined || after ? 'after' : 'before'](mark); cs.forEach(c => mark.before('\n  ', c)); mark.remove(); const now = [...root.querySelectorAll('*')]; JP.sel = cs.map(c => ({ bio: now.indexOf(c) })); });
    G.open = null; JP.target = null; JP.pseudo = JP.state = ''; JP.refresh(); JP.emit('select');
  };
  /* Порядок меняется в самом HTML, поэтому читается одинаково глазами, с клавиатуры и на телефоне; order при этом снимается */
  F.sort = (el, ns, keep) => {
    const open = +el.dataset.jps; JP.snap(); ns.forEach(n => { const s = JP.peekBase0({ bio: n }); if (s) Object.values(JP.S.visual).forEach(v => { if (!v[s]) return; delete v[s].order; if (!Object.keys(v[s]).length) delete v[s]; }); });
    JP.editHtml((all, root) => { const L = ns.map(n => all[n]), a = root.ownerDocument.createComment(''); [...all[open].children].find(x => L.includes(x)).before(a); L.forEach(x => a.before(x)); a.remove(); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(all[keep]) }]; }); G.open = null; JP.refresh(); JP.emit('select');
  };

  const J = [['normal', 'normal: как есть'], ['flex-start', 'flex-start: в начале'], ['center', 'center: по центру'], ['flex-end', 'flex-end: в конце'], ['space-between', 'space-between: по краям'], ['space-around', 'space-around: с полями'], ['space-evenly', 'space-evenly: поровну']];
  const A = [['stretch', 'stretch: растянуть'], ['flex-start', 'flex-start: в начале'], ['center', 'center: по центру'], ['flex-end', 'flex-end: в конце'], ['baseline', 'baseline: по строке текста']];
  /* Пустой контейнер: сюда можно бросить первый блок */
  const empty = el => { const p = JP.ui.h('p', { class: 'hint fxempty' }, 'Внутри пока пусто: перетащите блок сюда или нажмите на него ниже.'); if (!el.matches('ul,ol')) p._pull = v => { p.classList.toggle('on', !!v); return v ? { box: +el.dataset.jps } : null; }; return p; };
  /* Пока тянут ползунок или печатают число, панель не пересобирается: иначе поле под мышкой заменилось бы новым и отпустило её. Меняются только карта и раздел справа */
  let later; F.panel = el => {
    let shown; const live = () => { const e = JP.elOf(d), L = e && kids(e); if (L && L.length && shown.isConnected) { const b = board(e, L); shown.replaceWith(b); shown = b; } clearTimeout(later); later = setTimeout(() => { if (!JP.$('#inspector').contains(document.activeElement)) JP.drawInsp(); }, 250); };
    const { h, field, cssApi, glyph, SIGN } = JP.ui, id = +el.dataset.jps, d = { bio: id }, flow = F.flow(el), K = kids(el), c = cs(el), col = /column/.test(c.flexDirection), out = [], map = K.length ? board(el, K) : empty(el), redraw = a => ({ ...a, set: (f, v) => { a.set(f, v); /range|len/.test(f.t) ? live() : JP.emit('redraw'); } }), api = redraw(cssApi(() => G.sel(JP.elOf(d)), () => JP.elOf(d), () => JP.peekBase0(d) || '\0'));
    out.push(F.picker(el)); const up = F.outer(el); out.push(F.toggle(el), up && h('button', { class: 'btn full small', style: 'margin-bottom:8px', onclick: () => { G.open = null; JP.select(d); } }, '← К внешнему контейнеру'));
    out.push(shown = map);
    if (flow) {
      const x = JP.sel.length === 1 && JP.els()[0], e = x && K.includes(x) && x, g = e && JPInside.gridOf(e), q = e && { bio: +e.dataset.jps };
      if (e) out.push(h('h4', {}, 'Выбранный блок'), F.home(e), h('div', { class: 'two' }, h('button', { class: 'btn small', onclick: () => JP.act.eye(q) }, glyph(SIGN.eye1), 'Скрыть'), h('button', { class: 'btn small', onclick: () => JP.act.del() }, glyph(SIGN.bin), 'Удалить блок')), ...F.inner(g));
      out.push(h('p', { class: 'hint' }, 'Блоки стоят как в обычном HTML. Чтобы разложить их по колонкам или в ряд, включите Grid или Flex.')); return out.filter(Boolean);
    }
    out.push(field({ l: 'Направление', t: 'seg', p: 'flex-direction', o: [['row', '→', 'row: вправо'], ['row-reverse', '←', 'row-reverse: влево'], ['column', '↓', 'column: вниз'], ['column-reverse', '↑', 'column-reverse: вверх']] }, api), field({ l: 'Перенос', t: 'seg', p: 'flex-wrap', o: [['nowrap', 'nowrap', 'В одну линию'], ['wrap', 'wrap', 'Переносить на новую линию'], ['wrap-reverse', 'reverse', 'Новая линия сверху']] }, api),
      field({ l: col ? 'По вертикали' : 'По горизонтали', title: 'justify-content', t: 'select', p: 'justify-content', o: J }, api), field({ l: col ? 'По горизонтали' : 'По вертикали', title: 'align-items', t: 'select', p: 'align-items', o: [['normal', 'normal: как есть'], ...A] }, api), c.flexWrap !== 'nowrap' && field({ l: 'Линии', title: 'align-content', t: 'select', p: 'align-content', o: [...J, ['stretch', 'stretch: растянуть']] }, api),
      field({ l: 'Между колонками', title: 'column-gap', t: 'range', min: 0, max: 60, p: 'column-gap' }, api), field({ l: 'Между рядами', title: 'row-gap', t: 'range', min: 0, max: 60, p: 'row-gap' }, api));
    const one = JP.sel.length === 1 && JP.els()[0], e = one && K.includes(one) && one;
    if (e) {
      const n = +e.dataset.jps, q = { bio: n }, own = redraw(cssApi(() => JP.ownSel(q), () => JP.elOf(q), () => JP.peekBase0(q) || '\0')), gap = col ? 0 : num(c.columnGap), now = own.raw({ p: 'flex-basis' }), W = [['', 'авто'], [share(1, 4, gap), '¼'], [share(1, 3, gap), '⅓'], [share(1, 2, gap), '½'], [share(2, 3, gap), '⅔'], ['100%', 'вся']], g = JPInside.gridOf(e);
      out.push(h('h4', {}, 'Выбранный блок'), !col && h('div', { class: 'segm fxw', role: 'group', 'aria-label': 'Ширина блока' }, W.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': v === now, onclick: () => own.set({ p: 'flex-basis' }, v) }, t))),
        field({ l: 'Растёт', title: 'flex-grow: какую долю свободного места забирает', t: 'range', min: 0, max: 6, u: '', p: 'flex-grow' }, own), field({ l: 'Сжимается', title: 'flex-shrink: насколько уступает, когда тесно', t: 'range', min: 0, max: 6, u: '', p: 'flex-shrink' }, own), field({ l: 'Основа', title: 'flex-basis: размер до роста и сжатия', t: 'len', p: 'flex-basis', ph: 'auto' }, own), field({ l: 'Прижать', title: 'align-self', t: 'select', p: 'align-self', o: [['auto', 'auto: как у всех'], ...A] }, own), field({ l: 'Порядок', title: 'order: меньше число, раньше блок', t: 'range', min: -5, max: 10, u: '', p: 'order' }, own), F.home(e),
        h('div', { class: 'two' }, h('button', { class: 'btn small', onclick: () => JP.act.eye(q) }, glyph(SIGN.eye1), 'Скрыть'), h('button', { class: 'btn small', onclick: () => JP.act.del() }, glyph(SIGN.bin), 'Удалить блок')), ...F.inner(g));
    } else out.push(h('p', { class: 'hint' }, 'Щёлкните по блоку на карте, чтобы настроить его рост, ширину и порядок. Перетащите, чтобы поменять местами. С Alt тянется копия.'));
    return out.filter(Boolean);
  };
  window.JPFlex = F;
})();
