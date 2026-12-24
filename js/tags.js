/* Вкладка «Теги»: общий вид, свои правила для групп и отдельных тегов, значок и подпись.
   На сайте значок и слово лежат в одной строке («🔮 Magical»). Значок прячется через ::first-letter,
   своя подпись рисуется через ::after, а исходная строка сжимается до нуля. */
(function () {
  const { $, UI } = JP, ALL = '.pp-cc-tags-item', REG = '.pp-cc-tags-regular', CUS = '.pp-cc-tags-custom', BOX = '.pp-cc-tags', UL = '.pp-cc-tags > ul', T = JPSite.TAGS;
  const one = x => '.pp-tag-' + x, base = () => JP.S.visual.base, meta = (s, k) => ((base()[s] || {})['--jp-tag-' + k] || '').replace(/^"|"$/g, '');
  const GROUP = { all: ALL, regular: REG, custom: CUS }, WRAP = { regular: '.pp-cc-tags-wrap-regular', custom: '.pp-cc-tags-wrap-custom' };
  const selOf = t => GROUP[t] || one(t), wrapOf = t => WRAP[t] || `.pp-cc-tags-wrap:has(${one(t)})`;
  let now = 'all', find = '', more = false; const extra = new Set();

  /* Пишет прямо в правки «для всех экранов» */
  const put = (s, o) => { const m = base(), r = m[s] = m[s] || {}; Object.entries(o).forEach(([p, v]) => { if (v === '' || v == null) delete r[p]; else r[p] = v; }); if (!Object.keys(r).length) delete m[s]; };
  /* Как тег написан на сайте: [значок, слово] */
  const native = x => { const s = T[x]; if (x === 'limitless') return ['', 'Limitless']; if (s) { const i = s.indexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; } return ['', '#' + x]; };
  const has = (x, k) => (base()[one(x)] || {})['--jp-tag-' + k] !== undefined;
  const label = x => { const [i, t] = native(x); return [has(x, 'icon') ? meta(one(x), 'icon') : i, has(x, 'text') ? meta(one(x), 'text') : t]; };
  const mode = () => meta(BOX, 'show') || 'full';
  const noHash = () => mode() === 'text' && meta(BOX, 'hash') === 'no', bare = t => noHash() ? t.replace(/^#/, '') : t;
  /* Ширина решётки в долях кегля: у каждого шрифта своя */
  const hashW = () => { const d = JP.doc, e = d && (d.querySelector(CUS) || d.querySelector(ALL)); if (!e) return .62; const c = d.defaultView.getComputedStyle(e), x = document.createElement('canvas').getContext('2d'); x.font = `${c.fontWeight} 100px ${c.fontFamily}`; return Math.round(x.measureText('#').width) / 100 + (parseFloat(c.letterSpacing) || 0) / (parseFloat(c.fontSize) || 12); };
  /* Сайт красит свои теги в один из этих цветов и пишет цвет прямо в класс. Если дизайн задал один цвет на всех, inkOf вернёт его, иначе пусто */
  const TINTS = '00CED1 20B2AA 32CD32 45B7D1 48D1CC 4ECDC4 66CDAA 778899 87CEFA 8FBC8F 90EE90 98D8C8 AFEEEE B0C4DE BA55D3 BB8FCE C71585 D8BFD8 DDA0DD F08080 F0E68C F7DC6F FF69B4 FF6B6B FF85A1 FFA07A FFA500 FFB347 FFD700 FFDAB9 FFE4B5'.split(' '); let seen = '';
  const inkOf = () => { const b = base(), own = (b[CUS] || {}).color || (b[ALL] || {}).color; if (own) return own; const d = JP.doc, L = d ? [...d.querySelectorAll(CUS)] : []; for (const e of L) { const t = (/_sm([0-9A-F]{6})_/i.exec(e.className) || [])[1], c = JPFlat.read(d.defaultView.getComputedStyle(e).color); if (t && c && JPFlat.hexOf(c).toLowerCase() !== '#' + t.toLowerCase()) return JPFlat.hexOf(c); } return ''; };
  const isTag = s => /^\.pp-tag-[\w-]+$/.test(s);
  const nat = s => { const d = JP.doc, e = d && (d.querySelector(s) || d.querySelector(REG) || d.querySelector(ALL)); return e && parseFloat(d.defaultView.getComputedStyle(e).fontSize) || 12; };

  /* Собирает служебные правила заново из выбранного режима, подписей и размеров */
  function sync() {
    const m = base();
    Object.keys(m).filter(s => m[s]['--jp-tag-auto']).forEach(s => { put(s, { '--jp-tag-auto': '', 'font-size': '', display: '', 'align-content': '', 'text-indent': '', height: '' }); delete m[s + '::after']; delete m[s + '::first-letter']; delete m[s + ':hover::first-letter']; });
    JP.render();
    const M = mode(), block = { display: 'inline-block', 'align-content': 'center' }, set = (s, o) => put(s, { '--jp-tag-auto': '1', ...o });
    const rs = parseFloat(meta(REG, 'size')) || 0, size = s => parseFloat(meta(s, 'size')) || 0, reg = rs || nat(REG);
    if (M === 'text') { set(REG, { ...block, 'text-indent': '-.28em', ...(rs ? { 'font-size': rs + 'px' } : {}) }); m[REG + '::first-letter'] = { 'font-size': '0px' }; }
    else if (M === 'icon') { set(REG, { ...block, 'font-size': '0px' }); m[REG + '::first-letter'] = { 'font-size': (rs || Math.round(reg * 1.25)) + 'px' }; }
    else if (rs) set(REG, { 'font-size': rs + 'px' });
    /* «Первая буква» по правилам CSS — это «#n» целиком, поэтому её нельзя просто убрать. Сдвигаем её влево на ширину решётки, а красим градиентом: решётка прозрачная, буква цвета тега */
    Object.keys(m).filter(s => s.startsWith(CUS + '[class*="_sm')).forEach(s => delete m[s]);
    if (noHash()) {
      const n = +hashW().toFixed(3), z = size(CUS), ink = c => ({ 'background-image': `linear-gradient(90deg, transparent ${n}em, ${c} ${n}em)` }), c = inkOf(), hov = (m[CUS + ':hover'] || m[ALL + ':hover'] || {}).color; seen = c;
      set(CUS, { ...block, ...(z ? { 'font-size': z + 'px' } : {}) }); m[CUS + '::first-letter'] = { 'margin-left': -n + 'em', color: 'transparent', ...ink(c || '#ffdab9'), '-webkit-background-clip': 'text', 'background-clip': 'text' };
      if (!c) TINTS.forEach(t => { m[`${CUS}[class*="_sm${t}_"]::first-letter`] = ink('#' + t.toLowerCase()); });
      if (hov) m[CUS + ':hover::first-letter'] = ink(hov);
    }
    const own = new Set(Object.keys(m).filter(isTag).map(s => s.slice(8)));
    /* у Dead Dove два значка подряд, одной первой «буквой» их не спрятать */
    if (M !== 'full') own.add('deaddove');
    own.forEach(x => {
      const s = one(x), z = size(s), [i, t] = label(x), changed = has(x, 'icon') || has(x, 'text') || x === 'deaddove' && M !== 'full', plain = x === 'limitless' || !T[x];
      if (changed) {
        const str = M === 'text' ? bare(t) || i : M === 'icon' ? i || t : [i, t].filter(Boolean).join(' '), big = M === 'icon' && i;
        set(s, { 'font-size': '0px', 'text-indent': '0', height: 'auto' }); m[s + '::first-letter'] = { 'font-size': '0px' };
        m[s + '::after'] = { content: `"${str}"`, 'font-size': (z || (big ? rs || Math.round(reg * 1.25) : plain ? nat(x === 'limitless' ? s : CUS) || reg : reg)) + 'px' };
      } else if (z) { if (M === 'icon' && !plain) { set(s, {}); m[s + '::first-letter'] = { 'font-size': z + 'px' }; } else set(s, { 'font-size': z + 'px', height: 'auto' }); }
    });
  }
  /* Цвет тегов могли поменять в другой вкладке: буква после решётки догоняет его */
  let late = 0; const refresh0 = JP.refresh; JP.refresh = () => { refresh0(); if (JP.doc && noHash()) { clearTimeout(late); late = setTimeout(() => { if (JP.doc && noHash() && inkOf() !== seen) { sync(); refresh0(); } }, 320); } };
  const act = (fn, key) => { JP.snap(key); fn(); sync(); JP.refresh(); };
  const clean = v => v.replace(/["\\{};<>\n]/g, '').trim();

  /* ---------- готовый вид ---------- */
  const LOOK = ['background-color', 'background-image', 'border-width', 'border-style', 'border-color', 'border-radius', 'padding-inline', 'padding-block', 'box-shadow'];
  const flat = { 'background-image': 'none', 'box-shadow': 'none' };
  const LOOKS = [
    ['Как на сайте', {}],
    ['Капсула', { ...flat, 'background-color': 'rgba(136, 136, 136, 0.28)', 'border-width': '0', 'border-radius': '999px', 'padding-inline': '10px', 'padding-block': '2px' }],
    ['Контур', { ...flat, 'background-color': 'transparent', 'border-width': '1px', 'border-style': 'solid', 'border-color': 'currentColor', 'border-radius': '999px', 'padding-inline': '9px', 'padding-block': '1px' }],
    ['Ярлык', { ...flat, 'background-color': 'rgba(136, 136, 136, 0.2)', 'border-width': '0 0 0 3px', 'border-style': 'solid', 'border-color': 'currentColor', 'border-radius': '0', 'padding-inline': '7px', 'padding-block': '1px' }],
    ['Билет', { ...flat, 'background-color': 'transparent', 'border-width': '1px', 'border-style': 'dashed', 'border-color': 'currentColor', 'border-radius': '0', 'padding-inline': '8px', 'padding-block': '1px' }],
    ['С линией', { ...flat, 'background-color': 'transparent', 'border-width': '0 0 2px', 'border-style': 'solid', 'border-color': 'currentColor', 'border-radius': '0', 'padding-inline': '2px', 'padding-block': '0' }],
    ['Наклейка', { 'background-image': 'none', 'background-color': '#ffffff', 'border-width': '2px', 'border-style': 'solid', 'border-color': '#1a1a1a', 'border-radius': '5px', 'padding-inline': '7px', 'padding-block': '1px', 'box-shadow': '2px 2px 0 #1a1a1a' }],
    ['Только слова', { ...flat, 'background-color': 'transparent', 'border-width': '0', 'border-radius': '0', 'padding-inline': '0', 'padding-block': '0' }]
  ];
  const INK = { Наклейка: '#1a1a1a' };
  const putHere = (s, o) => JP.put(s, o);
  const lookNow = s => { const r = JP.S.visual[UI.scope][s] || {}, k = LOOK.filter(p => r[p] !== undefined); return !k.length ? 0 : LOOKS.findIndex(([, o]) => Object.keys(o).length === k.length && k.every(p => o[p] === r[p])); };

  /* ---------- тег, которого нет на карточках, временно показан на первой ---------- */
  function demo() {
    const d = JP.doc; if (!d) return false; d.querySelectorAll('[data-jp-demo]').forEach(e => e.remove());
    if (UI.tab !== 'tags' || GROUP[now] || d.querySelector(one(now))) return false;
    const ul = d.querySelector(UL); if (!ul) return false; const li = JP.tpl(JPSite.tag(T[now] || now === 'limitless' ? now : '#' + now)).content.firstElementChild; li.dataset.jpDemo = 1; ul.prepend(li); return true;
  }
  const pick = t => { now = t; demo(); const s = one(t); JP.select(GROUP[t] || !JP.doc.querySelector(s) ? null : { site: s, i: 0 }); };
  JP.tagOf = el => { const e = el && el.closest(ALL), c = e && [...e.classList].find(k => /^pp-tag-/.test(k)); return c ? c.slice(7) : ''; };
  JP.openTags = t => { if (t) now = t; JP.tab('tags'); };
  JP.on('select', () => { if (UI.tab !== 'tags') { demo(); return; } const t = JP.tagOf(JP.els()[0]); if (t && t !== now) { now = t; demo(); } });

  /* ---------- примеры в «Шаблонах и пресетах» и у выбранного тега ---------- */
  const looks = (h, s) => { const at = lookNow(s); return LOOKS.map(([l, o], n) => h('button', { class: 'tpl', 'aria-pressed': n === at, onclick: () => { JP.snap(); const wasInk = (JP.S.visual[UI.scope][s] || {}).color; putHere(s, Object.fromEntries(LOOK.map(x => [x, '']))); putHere(s, o); if (INK[l]) putHere(s, { color: INK[l] }); else if (Object.values(INK).includes(wasInk)) putHere(s, { color: '' }); JP.refresh(); JP.emit('redraw'); } }, h('span', { class: 'tagdemo', translate: 'no', style: Object.entries({ ...(n ? {} : { border: '1px solid #88888880', 'border-radius': '6px', 'padding-inline': '8px' }), ...o, ...(INK[l] ? { color: INK[l] } : {}) }).map(([a, b]) => `${a}:${b}`).join(';') }, 'Elf'), l)); };
  const LI = '.pp-cc-tags-wrap', LINK = '.pp-cc-tags-wrap > a', ANY = UL + ' > *';
  /* [название, правила, вид пунктов в маленьком примере] */
  const ROWS = [
    ['Как на сайте', {}],
    ['По центру', { [UL]: { 'justify-content': 'center' } }],
    ['Справа', { [UL]: { 'justify-content': 'flex-end' } }],
    ['Во всю ширину', { [LI]: { 'flex-grow': '1' }, [LINK]: { 'flex-grow': '1' }, [ALL]: { width: '100%', 'justify-content': 'center', 'text-align': 'center' } }],
    ['В две колонки', { [UL]: { display: 'grid', 'grid-template-columns': 'repeat(2, minmax(0, 1fr))' }, [LINK]: { 'flex-grow': '1', 'min-width': '0' }, [ALL]: { width: '100%', 'justify-content': 'center', 'text-align': 'center' } }],
    ['Столбиком', { [UL]: { 'flex-direction': 'column', 'align-items': 'flex-start' } }],
    ['Вплотную', { [UL]: { gap: '0' } }],
    ['Лесенкой', { [ANY + ':nth-child(even)']: { 'margin-top': '8px' } }],
    ['Вразнобой', { [UL]: { gap: '7px 6px' }, [ANY + ':nth-child(odd)']: { transform: 'rotate(-4deg)' }, [ANY + ':nth-child(even)']: { transform: 'rotate(3deg)' } }],
    ['Одна строка, листать вбок', { [UL]: { 'flex-wrap': 'nowrap', 'justify-content': 'flex-start', overflow: 'auto hidden', 'padding-bottom': '6px', 'scrollbar-width': 'thin', 'scrollbar-color': 'rgba(136, 136, 136, 0.7) transparent' }, [ANY]: { 'flex-shrink': '0' } }],
    ['Две строки', { [UL]: { gap: '4px', 'max-height': '52px', overflow: 'hidden' }, [LI]: { height: '24px', margin: '0', 'align-items': 'center' }, [ALL]: { 'white-space': 'nowrap' } }],
    ['Листать вниз', { [UL]: { gap: '4px', 'max-height': '80px', overflow: 'hidden auto', 'scrollbar-width': 'thin' }, [LI]: { height: '24px', margin: '0', 'align-items': 'center' }, [ALL]: { 'white-space': 'nowrap' } }],
    ['Скрыть', { [BOX]: { display: 'none' } }]
  ];
  const cell = (o, f) => Object.entries(o).forEach(([s, d]) => Object.entries(d).forEach(([p, v]) => f(JP.cardSel(s), p, v)));
  const USED = [...new Set(ROWS.flatMap(([, o]) => { const L = []; Object.entries(o).forEach(([s, d]) => Object.keys(d).forEach(p => L.push(s + '|' + p))); return L; }))].map(x => x.split('|'));
  const rowNow = () => { const m = JP.S.visual[UI.scope], mine = USED.filter(([s, p]) => (m[JP.cardSel(s)] || {})[p] !== undefined); return ROWS.findIndex(([, o]) => mine.length === Object.values(o).reduce((a, d) => a + Object.keys(d).length, 0) && mine.every(([s, p]) => (o[s] || {})[p] === m[JP.cardSel(s)][p])); };
  const setRow = o => { JP.snap(); USED.forEach(([s, p]) => JP.put(JP.cardSel(s), { [p]: '' })); cell(o, (s, p, v) => JP.put(s, { [p]: v })); JP.refresh(); JP.emit('redraw'); };
  /* Маленький пример: те же правила на пяти полосках */
  function mini(h, o) {
    const u = h('span', { class: 'tmini' }), css = (e, d) => Object.entries(d || {}).forEach(([p, v]) => e.style.setProperty(p, p === 'height' ? '' : p === 'max-height' ? (v === '52px' ? '19px' : '26px') : p === 'gap' ? v.split(' ').map(x => parseFloat(x) / 2 + 'px').join(' ') : p === 'margin-top' ? '4px' : v));
    css(u, o[UL]); if ((o[UL] || {})['flex-direction']) u.style.flexWrap = 'nowrap'; if ((o[BOX] || {}).display === 'none') u.classList.add('off');
    if ((o[UL] || {})['flex-wrap'] === 'nowrap') { u.style.scrollbarWidth = 'none'; u.style.paddingBottom = ''; } if ((o[UL] || {})['max-height'] === '80px') u.classList.add('bar');
    [22, 14, 18, 16, 24, 12, 20, 15, 19].forEach((w, i) => { const b = h('i'); b.style.width = (o[ALL] || {}).width ? o[UL] ? '100%' : 'auto' : w + 'px'; if ((o[ALL] || {}).width && !o[UL]) b.style.flexBasis = w + 'px'; css(b, o[LI]); css(b, o[ANY]); css(b, o[ANY + (i % 2 ? ':nth-child(even)' : ':nth-child(odd)')]); u.append(b); }); return u;
  }
  /* Решётку можно убрать только у голого текста, поэтому галочка есть лишь в этом режиме */
  const hashBox = h => { if (mode() !== 'text') return ''; const c = h('input', { type: 'checkbox', checked: noHash() }); c.onchange = () => { act(() => put(BOX, { '--jp-tag-hash': c.checked ? 'no' : '' })); JP.emit('redraw'); }; return h('label', { class: 'check', style: 'padding-left:0' }, c, 'Свои теги без #'); };
  JP.tagExamples = card => {
    const { h, opts } = JP.ui, out = [], at = rowNow(), m = mode(), box = card && card.querySelector(BOX), f = box && !JP.cardGrid.on(card) && JP.siteFlow(box);
    out.push(h('h4', {}, 'Как стоят'), h('div', { class: 'tpls' }, ROWS.map(([l, o], n) => h('button', { class: 'tpl', 'aria-pressed': n === at, onclick: () => setRow(o) }, mini(h, o), l))));
    if (at > 0 && (ROWS[at][1][UL] || {})['flex-wrap'] === 'nowrap') out.push(h('p', { class: 'hint' }, 'Листается полоской под тегами, Shift + колесо или пальцем на телефоне. В «Правке» работает Shift + колесо.'));
    if (f) {
      const S = h('select', { id: 'tgw' }, opts([['', 'в самом верху'], ...f.items.map((x, i) => [i, 'после: ' + JPLang.t(JP.pieceName[x.k])]).filter(x => x[0] !== f.at)], f.at ? f.at - 1 : ''));
      S.onchange = () => { JP.snap(); if (S.value === '') f.move(f.at, 0, false); else f.move(f.at, +S.value, true); JP.refresh(); JP.emit('redraw'); }; out.push(h('div', { class: 'field' }, h('label', { for: 'tgw' }, 'Место в карточке'), S));
    }
    out.push(h('h4', {}, 'Как выглядят'), h('div', { class: 'tpls taglooks' }, looks(h, JP.cardSel(ALL))));
    out.push(h('h4', {}, 'Что видно в тегах'), h('div', { class: 'tpls' }, [['full', 'Всё', '🧝 Elf'], ['text', 'Только текст', 'Elf'], ['icon', 'Только значки', '🧝']].map(([v, l, x]) => h('button', { class: 'tpl', 'aria-pressed': v === m, onclick: () => { act(() => put(BOX, { '--jp-tag-show': v === 'full' ? '' : v })); JP.emit('redraw'); } }, h('span', { class: 'tagdemo tagone', translate: 'no' }, x), l))), hashBox(h));
    out.push(h('p', { class: 'hint' }, 'Подпись и цвет отдельного тега меняются во вкладке «Теги».')); return out;
  };

  /* ---------- панель ---------- */
  JP.drawTags = () => {
    const { h, field, opts, cssApi } = JP.ui, p = $('#pane-tags'); p.textContent = ''; if (!JP.doc) return; const shown = demo(), S = JP.S.visual, d = JP.doc;
    const seg = (name, list, cur, go) => h('div', { class: 'seg wideseg', role: 'group', 'aria-label': name }, list.map(([v, l]) => h('button', { 'aria-pressed': v === cur, onclick: () => go(v) }, l)));
    const redo = fn => { act(fn); JP.emit('redraw'); };

    p.append(h('h4', {}, 'Что видно в тегах'), seg('Что видно в тегах', [['full', 'Всё'], ['text', 'Только текст'], ['icon', 'Только значки']], mode(), v => redo(() => put(BOX, { '--jp-tag-show': v === 'full' ? '' : v }))), hashBox(h),
      h('p', { class: 'hint' }, 'У Limitless и у своих тегов с решёткой значка нет, поэтому они всегда остаются текстом.'));
    const off = t => (base()[wrapOf(t)] || {}).display === 'none', eye = (t, l) => { const c = h('input', { type: 'checkbox', checked: !off(t) }); c.onchange = () => redo(() => put(wrapOf(t), { display: c.checked ? '' : 'none' })); return h('label', { class: 'check' }, c, l); };
    p.append(h('div', { class: 'tagshow' }, eye('regular', 'Обычные теги'), eye('custom', 'Свои теги с #'), eye('limitless', 'Limitless')));

    /* что настраиваем */
    const used = new Set([...d.querySelectorAll(ALL)].map(JP.tagOf)), edited = x => Object.keys(S.base).concat(Object.keys(S.tablet), Object.keys(S.mobile)).some(k => k === wrapOf(x) || k === one(x) && Object.keys(S.base[k] || {}).some(q => q !== '--jp-tag-auto' && !/^(font-size|display|align-content|text-indent|height)$/.test(q)) || k.startsWith(one(x) + ':') && !/::(after|first-letter)$/.test(k));
    const every = [...new Set(['limitless', ...Object.keys(T), ...used, ...extra, ...Object.values(S).flatMap(m => Object.keys(m).map(k => (/^\.pp-tag-([\w-]+)/.exec(k) || [])[1]).filter(Boolean))])];
    const chips = h('div', { class: 'chips' }), draw = () => {
      const q = find.toLowerCase().replace(/^#/, '').trim(), L = every.filter(x => q ? (label(x).join(' ') + ' ' + native(x)[1] + ' ' + x).toLowerCase().includes(q) : more || used.has(x) || edited(x) || x === now);
      chips.textContent = ''; chips.append(...L.map(x => h('button', { class: 'tchip' + (edited(x) ? ' set' : '') + (off(x) ? ' off' : ''), 'aria-pressed': now === x, onclick: () => pick(x), translate: 'no' }, label(x).filter(Boolean).join(' '))));
      const id = q.replace(/[^\p{L}\p{N}_-]/gu, ''); if (id && !every.includes(id)) chips.append(h('button', { class: 'tchip add1', onclick: () => { extra.add(id); find = ''; pick(id); } }, 'Добавить свой тег', h('b', { translate: 'no' }, ' #' + id)));
    };
    const q = h('input', { type: 'search', value: find, placeholder: 'Найти тег или вписать свой', 'aria-label': 'Найти тег или вписать свой' }); q.oninput = () => { find = q.value; draw(); };
    draw(); p.append(h('h4', {}, 'Что настраиваем'), seg('Что настраиваем', [['all', 'Все'], ['regular', 'Обычные'], ['custom', 'Свои #']], now, pick), h('p', { class: 'hint' }, 'Или один тег: щёлкните по нему здесь или на карточке. Его вид главнее общего.'), q, chips,
      h('button', { class: 'link', onclick: () => { more = !more; JP.emit('redraw'); } }, more ? 'Показать только теги с карточек' : 'Показать все теги сайта'));

    const s = selOf(now), single = !GROUP[now], el = () => JP.doc.querySelector(s) || JP.doc.querySelector(ALL), name = single ? label(now).filter(Boolean).join(' ') : { all: 'Все теги', regular: 'Обычные теги', custom: 'Свои теги с #' }[now];
    p.append(h('h3', { class: 'taghead', ...(single ? { translate: 'no' } : {}) }, name)); if (shown) p.append(h('p', { class: 'hint' }, 'На карточках этого тега нет. Пока вы его настраиваете, он показан на первой.'));

    if (single) {
      const [i, t] = label(now), [i0, t0] = native(now), txt = (k, l, v, v0) => { const api = { get: () => v, isSet: () => has(now, k), reset: () => act(() => put(one(now), { ['--jp-tag-' + k]: '' })), set: (f, x) => act(() => put(one(now), { ['--jp-tag-' + k]: clean(x) === v0 ? '' : `"${clean(x)}"` }), 'tag' + k + now) }; return field({ l, t: 'text', p: k, ph: 'пусто' }, api); };
      p.append(txt('icon', 'Эмодзи', i, i0), txt('text', 'Текст', t, t0), eye(now, 'Показывать этот тег'), h('p', { class: 'hint' }, 'Меняется только подпись на вашей странице. Сам тег у бота и поиск по нему остаются прежними.'));
    }
    p.append(h('h4', {}, 'Готовый вид'), h('div', { class: 'tpls taglooks' }, looks(h, s)));

    const api = cssApi(() => s, el, () => s), hov = cssApi(() => s + ':hover', el, () => s + ':hover'), sized = now === 'regular' || single;
    const sizeApi = !sized ? { ...api, set: (f, v) => { api.set(f, v); sync(); JP.refresh(); }, reset: f => { api.reset(f); sync(); JP.refresh(); } } : { get: () => meta(s, 'size') || nat(s) || nat(CUS), isSet: () => !!meta(s, 'size'), reset: () => act(() => put(s, { '--jp-tag-size': '' })), set: (f, v) => act(() => put(s, { '--jp-tag-size': v }), 'tagsize' + s) };
    if (sized && !meta(s, 'size')) { const a = JP.doc.defaultView, e = JP.doc.querySelector(s), z = e && [parseFloat(a.getComputedStyle(e).fontSize), parseFloat(((base()[s + '::after'] || base()[s + '::first-letter'] || base()[REG + '::first-letter'] || {})['font-size']))].find(x => x > 0); if (z) sizeApi.get = () => z; }
    p.append(h('h4', {}, 'Цвет и форма'), ...[
      field({ l: 'Фон', t: 'color', p: 'background-color', also: { 'background-image': 'none' } }, api), field({ l: 'Текст', t: 'color', p: 'color' }, api),
      field({ l: 'Рамка', t: 'range', min: 0, max: 8, p: 'border-width', also: { 'border-style': 'solid' } }, api), field({ l: 'Цвет рамки', t: 'color', p: 'border-color', also: { 'border-style': 'solid' } }, api), field({ l: 'Скругление', t: 'range', min: 0, max: 30, p: 'border-radius' }, api),
      field({ l: 'Поля по бокам', t: 'range', min: 0, max: 30, p: 'padding-inline' }, api), field({ l: 'Поля сверху и снизу', t: 'range', min: 0, max: 16, p: 'padding-block' }, api)]);
    p.append(h('h4', {}, 'Буквы'), ...[field({ l: 'Размер', t: 'range', min: 8, max: 32, p: 'font-size', also: { height: 'auto' } }, sizeApi), field({ l: 'Шрифт', t: 'font', p: 'font-family' }, api),
      field({ l: 'Жирность', t: 'select', p: 'font-weight', o: [['400', '400 обычный'], ['500', '500 средний'], ['700', '700 жирный'], ['900', '900 чёрный']] }, api), field({ l: 'Регистр', t: 'select', p: 'text-transform', o: [['none', 'как написано'], ['uppercase', 'ЗАГЛАВНЫЕ'], ['lowercase', 'строчные'], ['capitalize', 'С Заглавной']] }, api)]);
    p.append(h('h4', {}, 'При наведении'), field({ l: 'Фон', t: 'color', p: 'background-color', also: { 'background-image': 'none' } }, hov), field({ l: 'Текст', t: 'color', p: 'color' }, hov));
    if (now === 'all') {
      const row = cssApi(() => UL, () => d.querySelector(UL), () => UL);
      p.append(h('h4', {}, 'Ряд тегов'), field({ l: 'Между тегами', t: 'range', min: 0, max: 24, p: 'gap' }, row), field({ l: 'Ровнять', t: 'select', p: 'justify-content', o: [['normal', 'слева'], ['center', 'по центру'], ['flex-end', 'справа'], ['space-between', 'во всю ширину']] }, row), h('p', { class: 'hint' }, 'Больше вариантов ряда — в «Шаблонах и пресетах»: «Боты», раздел «Теги».'));
    }
    /* у общих селекторов снимаем только свойства этой вкладки: рядом могут лежать правила раскладки карточки */
    const OWN = [...LOOK, 'color', 'height', 'font-size', 'font-family', 'font-weight', 'text-transform'], strip = (m, k, L) => { if (!m[k]) return; L.forEach(x => delete m[k][x]); if (!Object.keys(m[k]).length) delete m[k]; };
    const wipe = (list, msg) => () => { JP.snap(); Object.values(S).forEach(m => Object.keys(m).forEach(k => list.forEach(t => { const q = selOf(t); if (k === ALL && t === 'all') strip(m, k, OWN); else if (k.startsWith(q + ':') || t !== 'all' && (k === q || k === wrapOf(t))) delete m[k]; }))); if (list.length > 1) { strip(base(), BOX, ['--jp-tag-show', '--jp-tag-hash']); Object.values(S).forEach(m => strip(m, UL, ['gap', 'justify-content'])); } sync(); JP.refresh(); JP.emit('redraw'); JP.toast(msg); };
    p.append(h('div', { class: 'tagreset' }, h('button', { class: 'btn', onclick: wipe([now], 'Вид сброшен. Вернуть: Ctrl+Z') }, single ? 'Сбросить этот тег' : 'Сбросить эту группу'), h('button', { class: 'btn', onclick: wipe(['all', 'regular', 'custom', ...every], 'Все теги снова как на сайте. Вернуть: Ctrl+Z') }, 'Сбросить все теги')));
  };
  JP.tagSync = sync;
})();
