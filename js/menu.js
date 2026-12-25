/* Меню по правой кнопке мыши: на холсте и в списке слоёв. */
(function () {
  const { $ } = JP, ov = $('#overlay'); let box = null, back = null;
  const close = () => { if (!box) return; box.remove(); box = null; JP.peek(null); };
  /* items: [подпись, действие, {key, off, sub, bad, over}] или null — черта */
  function list(items, cls) {
    const { h } = JP.ui, m = h('div', { class: 'ctx ' + (cls || ''), role: 'menu' });
    items.forEach(q => {
      if (!q) { if (m.lastChild && m.lastChild.localName !== 'hr') m.append(h('hr')); return; } const [t, go, o = {}] = q;
      const b = h('button', { role: 'menuitem', type: 'button', disabled: o.off, class: o.bad ? 'bad' : null, 'aria-haspopup': o.sub ? 'menu' : null, onclick: () => { if (o.sub) return fly(b, o.sub, true); close(); (back || ov).focus({ preventScroll: true }); go(); }, onpointerenter: () => { if (o.sub) fly(b, o.sub); else if (b.parentElement === box) box.querySelectorAll('.ctx').forEach(x => x.remove()); JP.peek(o.over || null); } }, h('span', {}, t), o.sub ? h('kbd', {}, '›') : o.key && h('kbd', {}, o.key)); m.append(b);
    });
    if (m.lastChild && m.lastChild.localName === 'hr') m.lastChild.remove(); return m;
  }
  const fit = (m, x, y, alt) => { const w = m.offsetWidth, H = m.offsetHeight; if (x + w > innerWidth - 8) x = Math.max(8, (alt === undefined ? innerWidth - 8 : alt) - w); m.style.left = x + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - H - 8)) + 'px'; };
  function fly(b, sub, focus) {
    let m = b.nextElementSibling; if (!m || !m.classList.contains('ctx')) { box.querySelectorAll('.ctx').forEach(x => x.remove()); m = list(sub(), 'sub'); b.after(m); const r = b.getBoundingClientRect(); fit(m, r.right + 2, r.top - 6, r.left - 2); }
    if (focus) { const f = m.querySelector('button:not(:disabled)'); f && f.focus(); }
  }
  function open(x, y, items) { close(); if (!items.length) return; back = document.activeElement; box = list(items); document.body.append(box); fit(box, x, y); const f = box.querySelector('button:not(:disabled)'); f && f.focus({ preventScroll: true }); }

  JP.menuAt = (x, y, L) => open(x, y, L);
  const BLOCKS = ['bot', 'bots', 'title', 'text', 'image', 'panel', 'links', 'quote', 'rules', 'spoiler', 'tabs', 'stats', 'line', 'grid'];
  const adds = d => (JP.area ? Object.keys(JPBanner.BLOCKS) : BLOCKS).filter(k => JPBanner.BLOCKS[k]).map(k => [JPBanner.BLOCKS[k][0], () => JP.addBlock(k, d)]);
  /* Что лежит под курсором, сверху вниз */
  const under = at => { const seen = new Set(); return !at ? [] : JP.doc.elementsFromPoint(...at).filter(e => !/^(html|body)$/.test(e.localName) && e.id !== 'root').map(e => JP.descOf(e)).filter(d => { const k = d && JSON.stringify(d); if (!d || seen.has(k)) return false; seen.add(k); return true; }).slice(0, 14).map(d => [JP.nameOf(d), () => JP.select(d), { over: d }]); };
  function items(at) {
    const L = JP.sel, d = L[0], el = d && JP.elOf(d); if (!el) return [['Добавить блок', null, { sub: () => adds(null) }]];
    const off = JP.isOff(el), eye = off ? ['Показать', () => JP.act.show()] : ['Скрыть', () => JP.act.hide()], some = L.some(x => x.bio !== undefined);
    const A = JP.arrange, place = ['Поставить в Bio', null, { sub: () => [['Слева', () => A.dock('l')], ['По центру', () => A.dock('c')], ['Справа', () => A.dock('r')]] }], mir = ['Отразить', null, { sub: () => [['По горизонтали', () => A.flip('x'), { key: 'Shift+H' }], ['По вертикали', () => A.flip('y'), { key: 'Shift+V' }]] }];
    if (L.length > 1) return [eye, JP.area && place, mir, JP.styleClip && ['Вставить стили', () => JP.act.pasteStyle(), { key: 'Ctrl+Alt+V' }], some && ['Удалить', () => JP.act.del(), { key: 'Del', bad: true }]].filter(Boolean);
    const bio = d.bio !== undefined, out = [], grid = bio && JP.grid.is(el.parentElement), win = !JP.popOf(el) && !bio && JP.opens(el);
    const deep = at && bio && !JP.isText(el) ? JP.descOf(JP.doc.elementFromPoint(...at)) : d, tx = deep && deep.bio !== undefined && JP.isText(JP.elOf(deep)); if (tx && !off) out.push(['Изменить текст', () => JP.editText(deep), { over: deep === d ? null : deep }]); const wr = bio && !off && JP.wrap.menu(deep && deep.bio !== undefined ? deep : d, at); if (wr) out.push(wr); if (win) out.push(['Открыть окно', () => JP.openWin(win)]);
    if (bio) out.push(['Дублировать', () => JP.act.dup(), { key: 'Ctrl+D' }], ['Сохранить в мои заготовки', () => JP.act.shelve()]); const inn = bio && !off && JPInside.items(el); if (inn) out.push(inn); const mk = !off && JP.maskHost && JP.maskHost(d); if (mk) out.push(['Маска картинки', () => JP.editMask(mk)]); if (bio || !d.site) out.push(['Добавить после', null, { sub: () => adds(d) }]); out.push(null);
    if (bio && !off) {
      const sib = grid ? JP.grid.items(el.parentElement).sort((a, b) => a.r - b.r || a.c - b.c) : [...el.parentElement.children].map(e => ({ n: +e.dataset.jps })), i = sib.findIndex(x => x.n === d.bio);
      out.push(['Передвинуть раньше', () => JP.act.shift(-1), { off: i <= 0 }], ['Передвинуть позже', () => JP.act.shift(1), { off: i >= sib.length - 1 }]);
    } else if (!bio && !off && !JP.siteGrid.host(el.parentElement)) {
      const f = JP.siteFlow(el); if (f) { const go = n => () => { JP.snap(); f.move(f.at, f.at + n, n > 0); JP.refresh(); JP.emit('select'); }; out.push(['Передвинуть раньше', go(-1), { off: f.at <= 0 }], ['Передвинуть позже', go(1), { off: f.at >= f.items.length - 1 }]); }
    }
    const S = JP.siteGrid, able = !off && (bio ? S.bioCan(el) : (q => q && q !== 'card' && !S.is(q))(S.find(el))); if (able) out.push(['Перевести в сетку', () => bio ? S.bioMake(d.bio) : S.make(el)]);
    if (!off) { const kc = !bio && el.closest('.pp-cc-wrapper'), q = kc ? JP.descOf(kc) : d, on = JP.held.has(JP.elOf(q), 'hover'); out.push(null, [on ? 'Отпустить наведение' : kc ? 'Держать карточку раскрытой' : 'Держать наведение', () => { JP.held.set(q, 'hover', !on); JP.emit('redraw'); }]); }
    out.push(null); const u = under(at); if (u.length > 1) out.push(['Выбрать под курсором', null, { sub: () => u }]); if (el.parentElement && el.parentElement.closest(bio ? '#jp-bio [data-jps]' : '#root')) out.push(['Выбрать родителя', () => JP.selectParent(), { key: 'Esc' }]);
    if (!off) out.push(null, JP.area && bio && place, mir, ['Копировать стили', () => { JP.act.copyStyle(); JP.emit('redraw'); }, { key: 'Ctrl+Alt+C' }], ['Вставить стили', () => JP.act.pasteStyle(), { key: 'Ctrl+Alt+V', off: !JP.styleClip }]);
    out.push(null, eye); const own = JP.peekBase(d); if (own && Object.values(JP.S.visual).some(v => JP.derived(v, own).some(([k]) => Object.keys(v[k]).some(p => !bio || !/^grid-(column|row)$/.test(p))))) out.push(['Сбросить правки', () => JP.act.reset()]);
    if (bio) out.push(['Удалить', () => JP.act.del(), { key: 'Del', bad: true }]); return out.filter(x => x !== false && x !== undefined);
  }
  ov.addEventListener('contextmenu', e => {
    e.preventDefault(); if (!JP.doc) return; const q = JP.at(e), keyb = e.button !== 2 && !e.pointerType, on = keyb || q.raw && JP.els().some(x => x.contains(JP.elOf(q.raw)));
    if (!on) JP.select(q.d || null); if (keyb) { const s = ov.querySelector('.box.sel'), r = (s || ov).getBoundingClientRect(); return open(r.left + 12, r.top + 12, items(null)); } open(e.clientX, e.clientY, items([q.x, q.y]));
  });
  /* Строка слоя: то же меню */
  JP.menuFor = (e, d) => { e.preventDefault(); JP.select(d); open(e.clientX, e.clientY, items(null)); };
  document.addEventListener('pointerdown', e => { if (box && !box.contains(e.target)) close(); }, true); window.addEventListener('blur', close); window.addEventListener('resize', close); document.addEventListener('wheel', e => { if (box && !box.contains(e.target)) close(); }, { passive: true });
  document.addEventListener('contextmenu', e => { if (box && box.contains(e.target)) e.preventDefault(); });
  document.addEventListener('keydown', e => {
    if (!box) return; const m = document.activeElement.closest('.ctx') || box, L = [...m.children].filter(x => x.localName === 'button' && !x.disabled), i = L.indexOf(document.activeElement), k = e.key; if (!/^(Arrow|Escape|Home|End|Tab)/.test(k)) return; e.preventDefault(); e.stopPropagation();
    if (k === 'Escape' || k === 'Tab') { close(); (back || ov).focus({ preventScroll: true }); } else if (k === 'ArrowRight') { if (L[i] && L[i].getAttribute('aria-haspopup')) L[i].click(); } else if (k === 'ArrowLeft') { if (m !== box) { const b = m.previousElementSibling; m.remove(); b.focus(); } } else { const n = k === 'Home' ? 0 : k === 'End' ? L.length - 1 : (i + (k === 'ArrowDown' ? 1 : -1) + L.length) % L.length; L[n] && L[n].focus(); }
  }, true);
})();
