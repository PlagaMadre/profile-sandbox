/* Перестановка частей сайта и вкладка «Карточка»: состав карточки бота, шаблоны, режимы списка. */
(function () {
  const { $, UI } = JP, F = JPFx, P = F.P, W = '.pp-cc-wrapper';
  const cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  const curCard = () => JP.doc && JP.doc.querySelectorAll(W)[Math.max(0, UI.card - 1)];
  const vis = () => JP.S.visual[UI.scope];

  /* ---------- порядок частей карточки ----------
     Имя и картинка лежат внутри ссылки, остальное — рядом с ней. Чтобы ставить их куда угодно,
     ссылка получает display: contents: она работает, но перестаёт быть коробкой. */
  const PIECES = ['name', 'pic', 'author', 'desc', 'star', 'tags', 'tokens'];
  const pieces = card => {
    const link = card.querySelector(P.link), open = cs(link).display === 'contents', o = e => +cs(e).order || 0;
    const grid = JP.cardGrid.on(card), at = e => { const c = cs(e); return ((+c.gridRowStart || 0) * 20 + (+c.gridColumnStart || 0)) * 100; }; return PIECES.map((k, i) => { const el = card.querySelector(P[k]), inLink = k === 'name' || k === 'pic'; return { k, el, sel: P[k], n: grid && el ? at(el) + i : (inLink && !open ? o(link) : o(el)) * 100 + i }; }).filter(p => p.el).sort((a, b) => a.n - b.n);
  };
  const hasTpl = () => { const m = JP.S.visual.base[JP.cardSel(P.stack)]; return !!(m && m['--jp-tpl']); };
  function applyOrder(keys) {
    const S = s => JP.cardSel(s), n = keys.indexOf('name'), whole = keys[n + 1] === 'pic' && !hasTpl();
    if (whole) {
      JP.put(S(P.link), { display: '' }); JP.put(S(P.name), { order: '' }); JP.put(S(P.pic), { order: '' }); JP.put(S(P.stats), { top: '', right: '' });
      keys.filter(k => k !== 'pic').forEach((k, i) => JP.put(S(k === 'name' ? P.link : P[k]), { order: String(i + 1) }));
    } else {
      JP.put(S(P.link), { display: 'contents', order: '' }); keys.forEach((k, i) => JP.put(S(P[k]), { order: String(i + 1) }));
    }
    /* Токены на сайте прижаты к низу; в середине карточки их нужно вернуть в поток */
    JP.put(S(P.tokens), { position: keys[keys.length - 1] === 'tokens' ? '' : 'static' });
    if (!whole) { JP.render(); const c = curCard(), pic = c.querySelector(P.pic), st = c.querySelector(P.stack); JP.put(S(P.stats), { top: Math.max(0, Math.round(pic.getBoundingClientRect().top - st.getBoundingClientRect().top)) + 'px', right: '0' }); }
  }
  const shiftList = (L, a, b, after) => { const r = L.slice(), [x] = r.splice(a, 1); let t = b > a ? b - 1 : b; if (after) t++; r.splice(t, 0, x); return r; };
  const movePiece = (a, b, after) => { const L = pieces(curCard()).map(p => p.k); JP.snap(); if (JP.cardGrid.on()) JP.cardGrid.swap(L[a], L[b]); else applyOrder(shiftList(L, a, b, after)); JP.refresh(); JP.emit('redraw'); };

  /* ---------- порядок любых частей сайта ---------- */
  const selFor = e => { const c = JP.partClass(e); if (c) return '.' + c; const m = [...e.classList].map(x => /^(_[a-zA-Z]+_)[a-z0-9]{5}_\d+$/.exec(x)).find(Boolean); return m ? `[class*="${m[1]}"]` : null; };
  JP.siteFlow = el => {
    if (!el || el.closest('[data-jps]')) return null; const card = el.closest(W);
    if (card) {
      const L = pieces(card), at = L.findIndex(p => p.el.contains(el)); if (at < 0) return null;
      return { items: L, at, move: (a, b, after) => { if (UI.card && [...card.parentElement.children].indexOf(card) + 1 !== UI.card) UI.card = 0; if (JP.cardGrid.on(card)) return JP.cardGrid.swap(L[a].k, L[b].k); applyOrder(shiftList(L.map(p => p.k), a, b, after)); } };
    }
    for (let e = el; e.parentElement && e.parentElement.localName !== 'main' && e.parentElement.id !== 'root'; e = e.parentElement) {
      const p = e.parentElement; if (!/flex|grid/.test(cs(p).display) || p.matches('.pp-cc-list-container')) continue;
      const kids = [...p.children].filter(c => cs(c).display !== 'none' && !/absolute|fixed/.test(cs(c).position)), items = kids.map(c => ({ el: c, sel: selFor(c) }));
      if (items.length < 2 || items.some(i => !i.sel) || new Set(items.map(i => i.sel)).size < items.length) continue;
      const pos = new Map(items.map((it, i) => [it, (+cs(it.el).order || 0) * 100 + i])); items.sort((a, b) => pos.get(a) - pos.get(b));
      return { items, at: items.findIndex(i => i.el.contains(el)), move: (a, b, after) => shiftList(items, a, b, after).forEach((it, i) => JP.put(it.sel, { order: String(i + 1) })) };
    }
    return null;
  };

  /* ---------- готовые варианты для частей карточки ---------- */
  const pill = side => ({ [P.stats]: { [side]: '8px', [side === 'left' ? 'right' : 'left']: 'auto', width: 'auto', height: 'auto', 'margin-top': '8px' }, '.pp-cc-ribbon': { position: 'static', filter: 'none', 'border-radius': '999px' }, '.pp-cc-ribbon-wrap': { 'clip-path': 'none', 'box-shadow': 'none', padding: '2px 9px', 'border-radius': '999px' } });
  const UL = '.pp-cc-tags > ul', DB = P.desc;
  const CHOICES = [
    ['Счётчик чатов', [['лента сайта', {}], ['плашка справа', pill('right')], ['плашка слева', pill('left')], ['скрыть', { [P.stats]: { display: 'none' } }]]],
    ['Описание', [['целиком', {}], ['3 строки', { [DB]: { 'max-height': '51px', overflow: 'hidden' } }], ['6 строк', { [DB]: { 'max-height': '102px', overflow: 'hidden' } }], ['с прокруткой', { [DB]: { 'max-height': '120px', overflow: 'hidden auto', 'scrollbar-width': 'thin' } }], ['скрыть', { [DB]: { display: 'none' } }]]]
  ];
  const GRIDCH = [['Счётчик чатов', [['лента сайта', {}], ['плашка', { '.pp-cc-ribbon': { 'border-radius': '999px' }, '.pp-cc-ribbon-wrap': pill('right')['.pp-cc-ribbon-wrap'] }]]], ['Описание', CHOICES[1][1].slice(0, 4)]];
  const each = (m, f) => Object.entries(m).forEach(([s, d]) => Object.entries(d).forEach(([p, v]) => f(JP.cardSel(s), p, v)));
  const isOn = m => { let n = 0, ok = 0; each(m, (s, p, v) => { n++; if ((vis()[s] || {})[p] === v) ok++; }); return n && n === ok; };
  const wipe = (map, m) => each(m, (s, p, v) => { if (map[s] && map[s][p] === v) { delete map[s][p]; if (!Object.keys(map[s]).length) delete map[s]; } });

  /* Прежние шаблоны ставили карточку без сетки. Новых таких не бывает, но в сохранённых профилях их нужно уметь снять */
  JP.dropTpl = () => {
    const map = JP.S.visual.base, scope = UI.scope, st = JP.cardSel(P.stack), old = (map[st] || {})['--jp-tpl']; UI.scope = 'base';
    if (old && F.TPL[old]) { wipe(map, F.TPL[old][1]); JP.put(JP.compose(JP.cardSel(P.desc), 'card'), { 'max-height': '', opacity: '' }); JP.put(st, { '--jp-tpl': '' }); }
    [P.link, ...PIECES.map(x => P[x])].forEach(s => JP.put(JP.cardSel(s), { order: '' })); JP.put(JP.cardSel(P.link), { display: '' }); JP.put(JP.cardSel(P.stats), { top: '', right: '' }); JP.put(JP.cardSel(P.tokens), { position: '' }); UI.scope = scope;
  };

  /* ---------- режим списка ---------- */
  JP.tagSpeed = () => JP.looks.now('tags') === 'ticker' && JP.ui.field({ l: 'Туда и обратно за, с', t: 'range', min: 2, max: 40, u: '', p: 'sec' }, { get: () => (JPForms.read('base', 'tags') || {}).sec || 8, isSet: () => false, reset() {}, set: (f, v) => { JP.snap('tick'); JPForms.tune({ sec: Math.max(2, parseFloat(v) || 8) }); } });
  JP.listTiles = () => { const { h } = JP.ui, { on, o } = readList(); return h('div', { class: 'tpls' }, [['', ['Как на сайте']], ...Object.entries(F.LIST)].map(([k, x]) => h('button', { class: 'tpl', 'aria-pressed': on ? o.mode === k : !k, onclick: () => { JP.snap(); JP.hold(() => { JP.settle('.pp-cc-list-container'); setList(k ? { ...o, mode: k } : null); }); JP.emit('redraw'); } }, JP.ui.icon(JPIcon.list(k)), x[0]))); };
  const readList = () => { const L = '.pp-cc-list-container', m = (vis()[L] || {})['--jp-list'] || (JP.S.visual.base[L] || {})['--jp-list'], o = F.meta(m); const on = !!(vis()[L] || {})['--jp-list'], r = { ...F.LIST_DEF, ...(o || {}) }; if (!on && UI.scope === 'mobile') { r.cols = Math.min(2, r.cols); r.w = Math.min(200, r.w); } return { on, o: r }; };
  function setList(o, key) {
    JP.snap(key); Object.entries(F.LIST_PROPS).forEach(([s, ps]) => JP.put(s, Object.fromEntries(ps.map(p => [p, '']))));
    /* теги «Сбоку» сами ставят карточки в ряд, вместе с другой раскладкой списка они не живут */
    if (o && (JPForms.read('base', 'tags') || {}).id === 'side') { delete JP.S.visual.base['.pp-cc-tags']['--jp-form']; JP.toast('Теги вернулись на место: «Сбоку» работает только с карточками в ряд'); }
    if (o) Object.entries(F.list(o, UI.scope !== 'base')).forEach(([s, d]) => JP.put(s, d)); JP.refresh();
  }
  const LISTF = { cols: { l: 'Колонок', t: 'range', min: 1, max: 6 }, w: { l: 'Ширина карточки', t: 'range', min: 130, max: 500 }, rows: { l: 'Рядов', t: 'range', min: 1, max: 4 }, h: { l: 'Высота окна', t: 'range', min: 250, max: 1600, step: 10 }, gap: { l: 'Между колонками', t: 'range', min: 0, max: 60 }, rowgap: { l: 'Между рядами', t: 'range', min: 0, max: 60 }, equal: { l: 'Высота карточек', t: 'select', o: [['1', 'одинаковая в ряду'], ['0', 'по содержимому']] }, snap: { l: 'Остановка', t: 'select', o: [['none', 'свободная'], ['proximity', 'мягко липнет'], ['mandatory', 'всегда по карточке']] }, bar: { l: 'Полоса прокрутки', t: 'select', o: [['auto', 'обычная'], ['thin', 'тонкая'], ['none', 'скрыта']] }, color: { l: 'Цвет полосы', t: 'color' }, fade: { l: 'Края тают', t: 'select', o: [['0', 'нет'], ['1', 'да']] } };

  const NAME = { name: 'Имя', pic: 'Картинка', author: 'Автор', desc: 'Описание', star: 'Линия со звездой', tags: 'Теги', tokens: 'Токены' };
  JP.pieceName = NAME;
  /* Настоящая вложенность: обёртка внутри обёртки */
  const TREE = { name: [P.name, '.pp-cc-name'], pic: [P.pic, '.pp-cc-avatar'], author: [P.author, '.pp-cc-creator-name'], desc: [P.desc, '.pp-cc-description'], star: [P.star, '.pp-cc-star'], tags: [P.tags, UL, '.pp-cc-tags-wrap', '.pp-cc-tags-item'], tokens: [P.tokens, '.pp-cc-tokens-count'], stats: [P.stats, '.pp-cc-ribbon', '.pp-cc-ribbon-wrap', '.pp-cc-chats', '.pp-cc-chats-count'] };
  const COLORS = [{ l: 'Скругление', t: 'range', min: 0, max: 60, s: W, p: 'border-radius', all: 1 }, { l: 'Рамка', t: 'range', min: 0, max: 12, s: W, p: 'border-width', also: { 'border-style': 'solid' } }, { l: 'Цвет рамки', t: 'color', s: W, p: 'border-color', also: { 'border-style': 'solid' } }, { l: 'Между частями', t: 'range', min: 0, max: 40, s: P.stack, p: 'gap' }, { l: 'Высота картинки, %', t: 'range', min: 40, max: 220, s: P.pic + '::before', p: 'padding-bottom', u: '%', ratio: 1 }, { l: 'Цвет имени', t: 'color', s: '.pp-cc-name', p: 'color' }, { l: 'Размер имени', t: 'range', min: 9, max: 40, s: '.pp-cc-name', p: 'font-size', also: { 'line-height': '1.3' } }, { l: 'Шрифт имени', t: 'font', s: '.pp-cc-name', p: 'font-family' }, { l: 'Длинное имя', t: 'select', s: '.pp-cc-name', p: 'white-space', o: [['nowrap', 'обрезать'], ['normal', 'переносить']] }, { l: 'Описание', t: 'color', s: '.pp-cc-description', p: 'color' }, { l: 'Фон тегов', t: 'color', s: '.pp-cc-tags-item', p: 'background-color', also: { 'background-image': 'none' } }, { l: 'Текст тегов', t: 'color', s: '.pp-cc-tags-item', p: 'color' }];
  const ROUND = ['.pp-cc-gradient-1', '.pp-cc-gradient-2', '.pp-cc-gradient-3', P.stack];
  const openD = new Set(['Раскладка карточки']);

  /* «Боты» — это два подпункта: из чего собрана одна карточка и как карточки стоят на странице */
  JP.bots = k => { UI.bots = k; if (UI.left && UI.tab === 'card') { JPPresets.side(); JP.drawPane('card'); $('#pane-card').scrollTop = 0; JP.save(); } else JP.tab('card'); };
  function drawList(p) {
    const { h, field } = JP.ui, { on, o } = readList(), mode = on ? o.mode : 'grid';
    /* Пока расположение не выбирали, ползунки показывают то, что стоит на сайте; первая правка превращает его в сетку */
    if (!on) { const c = cs(JP.doc.querySelector('.pp-cc-list-container')), n = c.gridTemplateColumns.split(' ').filter(x => /px$/.test(x)).length; Object.assign(o, { mode, cols: Math.min(6, n || o.cols), gap: Math.round(parseFloat(c.columnGap)) || 0, rowgap: Math.round(parseFloat(c.rowGap)) || 0 }); }
    const api = { get: f => o[f.p], isSet: () => false, reset() {}, set: (f, v) => { o[f.p] = f.t === 'range' ? parseFloat(v) || f.min : v; setList(o, 'ls' + f.p); } };
    p.append(...[...F.LIST[mode][1].split(' ').map(k => field({ ...LISTF[k], p: k }, api)),
      h('p', { class: 'hint' }, (UI.scope === 'base' ? 'Действует на всех экранах.' : 'Действует: ' + $('#scope').selectedOptions[0].text + '.') + (on && /rail|window/.test(mode) ? ' Прокрутка работает и в «Правке»: ' + (mode === 'rail' ? 'Shift + колесо.' : 'колесо над списком.') : '')),
      h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show('list') }, 'Готовые расположения')]);
  }
  JP.drawCard = () => {
    const { h, field, opts, cssApi } = JP.ui, p = $('#pane-card'); p.textContent = ''; const card = curCard(); if (!card) return; if (UI.bots === 'list') return drawList(p);
    const ci = Math.max(0, UI.card - 1), total = JP.doc.querySelectorAll(W).length;
    const grp = (t, ...k) => { const g = h('details', { class: 'grp', open: openD.has(t), ontoggle: () => g.open ? openD.add(t) : openD.delete(t) }, h('summary', {}, t), h('div', { class: 'grp-in' }, k)); p.append(g); };
    const who = h('select', { id: 'whichCard', 'aria-label': 'Какие карточки менять' }, opts([[0, 'все карточки'], ...Array.from({ length: total }, (_, i) => [i + 1, `только карточку № ${i + 1}`])], UI.card));
    who.onchange = () => { UI.card = +who.value; JP.sel = []; JP.save(); JP.emit('select'); const c = curCard(); c && UI.card && c.scrollIntoView({ block: 'nearest', behavior: 'instant' }); };
    p.append(h('div', { class: 'field' }, h('label', { for: 'whichCard' }, 'Менять'), who)); if (UI.card) p.append(h('p', { class: 'hint' }, 'Номер — это место в списке. Когда появится новый бот, оформление перейдёт к соседу.'));

    const row = (s, depth, extra) => {
      const els = [...JP.doc.querySelectorAll(s)], el = card.matches(s) ? card : card.querySelector(s), i = els.indexOf(el); if (!el) return null;
      const on = JP.sel.some(d => d.site === s && d.i === i), key = JP.cardSel(s), off = cs(el).display === 'none' && s !== P.link;
      return h('div', { class: 'cr' + (on ? ' sel' : '') + (off ? ' off' : '') }, h('button', { class: 'nm', style: `padding-left:${4 + depth * 11}px`, title: s, onclick: () => JP.select({ site: s, i }) }, JPSite.NAMES[s.slice(1)] || s), extra, h('button', { class: 'mini', title: off ? 'Показать' : 'Скрыть', 'aria-label': (off ? 'Показать: ' : 'Скрыть: ') + (JPSite.NAMES[s.slice(1)] || s), onclick: () => JP.act.eye({ site: s, i }) }, JP.ui.glyph(JP.ui.SIGN[off ? 'eye0' : 'eye1'])));
    };
    const L = pieces(card), split = cs(card.querySelector(P.link)).display === 'contents'; let from = null;
    const piece = (it, i, d) => {
      const box = h('div', { class: 'piece', draggable: 'true', ondragstart: e => { from = i; e.dataTransfer.setData('text/plain', ''); }, ondragover: e => { e.preventDefault(); box.classList.add('over'); }, ondragleave: () => box.classList.remove('over'), ondrop: e => { e.preventDefault(); box.classList.remove('over'); if (from !== null && from !== i) movePiece(from, i, from < i); from = null; } },
        TREE[it.k].map((s, n) => row(s, d + n, n ? null : [h('button', { class: 'mini', disabled: !i, title: 'Выше', 'aria-label': 'Выше: ' + NAME[it.k], onclick: () => movePiece(i, i - 1, false) }, '↑'), h('button', { class: 'mini', disabled: i === L.length - 1, title: 'Ниже', 'aria-label': 'Ниже: ' + NAME[it.k], onclick: () => movePiece(i, i + 1, true) }, '↓')])));
      return box;
    };
    const stats = d => TREE.stats.map((s, n) => row(s, d + n)), body = [];
    if (split) { body.push(row(P.link, 2), ...stats(2)); L.forEach((it, i) => body.push(piece(it, i, 2))); }
    else L.forEach((it, i) => { if (it.k === 'name') body.push(row(P.link, 2)); const inl = it.k === 'name' || it.k === 'pic'; body.push(piece(it, i, inl ? 3 : 2)); if (it.k === 'name') body.push(...stats(3)); });
    /* На сетке место счётчика и видимость частей задаёт карта, поэтому здесь остаётся только то, чего в ней нет */
    const grid = JP.cardGrid.on(card), CH = grid ? GRIDCH.filter(c => c[0] !== 'Описание' || JP.cardGrid.now() !== 'hover') : CHOICES;
    grp('Раскладка карточки', JP.cardGrid.panel(), h('h4', {}, 'Вид частей'),
      CH.map(([l, O], ci) => { const now = O.findIndex(o => isOn(o[1])), s = h('select', { id: 'ch' + ci }, opts(O.map((o, i) => [i, o[0]]), Math.max(0, now))); s.onchange = () => { JP.snap(); O.forEach(o => wipe(vis(), o[1])); each(O[s.value][1], (a, p, v) => JP.put(a, { [p]: v })); if (grid && l === 'Описание' && s.value === '0') JP.put(JP.cardSel(DB), { 'max-height': 'none' }); JP.refresh(); JP.emit('redraw'); }; return h('div', { class: 'field' }, h('label', { for: 'ch' + ci }, l), s); }));

    grp('Состав карточки', h('p', { class: 'hint' }, 'Части можно перетаскивать здесь и прямо на карточке в превью. Кружок скрывает часть.'), h('div', { class: 'ctree' }, row(W, 0), ['1', '2', '3'].map(n => row('.pp-cc-gradient-' + n, 1)), row(P.stack, 1), body),
      split && h('p', { class: 'hint' }, 'Ссылка на бота развёрнута, поэтому имя и картинку можно ставить отдельно. Нажатия по ним работают.'));

    grp('Вид карточки', JPExtras.nameBox(), COLORS.map(f => {
      const base = f.s.replace(/::before$/, ''), key = () => JP.cardSel(base) + (f.ratio ? '::before' : ''), a = cssApi(key, () => card.matches(base) ? card : card.querySelector(base), key);
      if (f.ratio) a.get = () => { const v = (vis()[key()] || {})[f.p]; return v || Math.round(parseFloat(cs(card.querySelector(base), '::before').paddingBottom) / Math.max(1, card.querySelector(base).offsetWidth) * 100); };
      if (f.all) { const s = a.set, r = a.reset; a.set = (x, v) => { JP.snap('border-radius' + key()); ROUND.forEach(g => JP.put(JP.cardSel(g), { 'border-radius': 'inherit' })); s(x, v); }; a.reset = x => { r(x); ROUND.forEach(g => JP.put(JP.cardSel(g), { 'border-radius': '' })); JP.refresh(); }; }
      return field(f, a);
    }));
  };
})();
