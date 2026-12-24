/* Сетка карточки бота: те же ячейки, что и у Bio, но для имени, картинки, описания и остальных частей. */
(function () {
  const { UI } = JP, G = JP.grid, P = JPFx.P, W = '.pp-cc-wrapper';
  const KEYS = ['pic', 'stats', 'name', 'author', 'desc', 'star', 'tags', 'tokens'];
  const NAME = { pic: 'Картинка', stats: 'Счётчик чатов', name: 'Имя', author: 'Автор', desc: 'Описание', star: 'Линия со звездой', tags: 'Теги', tokens: 'Токены' };
  /* Что щёлкается на доске: сама часть, а не её обёртка */
  const INNER = { pic: '.pp-cc-avatar', stats: '.pp-cc-ribbon-wrap', name: '.pp-cc-name', author: '.pp-cc-creator-name', desc: '.pp-cc-description', star: '.pp-cc-star', tags: '.pp-cc-tags', tokens: '.pp-cc-tokens-count' };
  const cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null), S = s => JP.cardSel(s), hit = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w && a.r < b.r + b.h && b.r < a.r + a.h, byPos = (a, b) => a.r - b.r || a.c - b.c;
  const C = JP.cardGrid = {}, card = () => JP.doc && JP.doc.querySelectorAll(W)[Math.max(0, UI.card - 1)];

  C.on = c => { const e = c || card(), st = e && e.querySelector(P.stack); return !!st && cs(st).display === 'grid' && !!cs(st).getPropertyValue('--jp-cells').trim(); };
  const info = () => { const c = cs(card().querySelector(P.stack)), g = k => c.getPropertyValue(k).trim(); return { N: +g('--jp-cells') || 12, over: g('--jp-over') === '1', gap: parseFloat(c.rowGap) || 0, pad: parseFloat(c.paddingLeft) || 0, rowh: parseFloat((/minmax\((\d+)/.exec(c.gridAutoRows) || [])[1]) || 0 }; };
  C.items = () => KEYS.map(k => {
    const e = card().querySelector(P[k]); if (!e) return null; const c = cs(e), n = v => +v || 1, sp = v => +(/span (\d+)/.exec(v) || [])[1] || 1;
    return { k, name: NAME[k], c: n(c.gridColumnStart), r: n(c.gridRowStart), w: sp(c.gridColumnEnd), h: sp(c.gridRowEnd), off: c.display === 'none', back: false };
  }).filter(Boolean);
  const shown = () => { const o = info().over; return C.items().filter(i => !i.off).map(i => ({ ...i, back: o && i.k === 'pic' })); };

  /* Свойства, которые включают сетку: части возвращаются в поток и перестают прятаться */
  const flat = { position: 'relative', inset: 'auto', order: '0', margin: '0', 'min-width': '0' };
  const BASE = { [P.link]: { display: 'contents' }, ...Object.fromEntries(KEYS.map(k => [P[k], { ...flat, 'z-index': k === 'pic' ? '0' : '1' }])) };
  Object.assign(BASE[P.pic], { height: 'auto', 'align-self': 'stretch', 'justify-self': 'stretch', overflow: 'hidden' });
  Object.assign(BASE[P.stats], { width: 'auto', height: 'auto', 'justify-self': 'end', 'align-self': 'start', 'z-index': '2' });
  Object.assign(BASE[P.desc], { 'max-height': 'none', opacity: '1' }); Object.assign(BASE[P.tags], { 'max-height': 'none', opacity: '1' });
  BASE[P.tokens].width = 'auto';
  Object.assign(BASE, { '.pp-cc-tags-wrap': { 'max-width': '100%' }, '.pp-cc-tags-wrap > a': { 'min-width': '0', 'max-width': '100%' }, '.pp-cc-tags-item': { 'max-width': '100%', 'min-width': '0', overflow: 'visible', 'overflow-wrap': 'anywhere' }, '.pp-cc-tags-item:not(.pp-tag-limitless)': { height: 'auto' }, '.pp-cc-ribbon': { position: 'static', transform: 'none', filter: 'none' }, '.pp-cc-avatar': { position: 'absolute', inset: '0', width: '100%', height: '100%', 'object-fit': 'cover' } });
  const STACK = ['display', 'grid-template-columns', 'grid-template-rows', 'grid-auto-rows', 'align-content', 'align-items', 'gap', 'padding', 'height', 'flex', '--jp-cells', '--jp-over', '--jp-lay'];

  const write = L => L.forEach(i => JP.put(S(P[i.k]), { 'grid-column': `${i.c} / span ${i.w}`, 'grid-row': `${i.r} / span ${i.h}` }));
  const done = () => { JP.refresh(); JP.emit('redraw'); };
  /* Соседи уступают место. Картинка-подложка никого не двигает: на ней можно ставить текст */
  const settle = (L, lead) => {
    const back = L.find(i => i.back), rest = L.filter(i => i !== back), out = G.resolve(rest, lead === back ? null : lead);
    if (back && lead !== back) { const top = Math.max(1, ...out.map(i => i.r + i.h - 1)); if (back.r > top) back.r = 1; }
    return back ? [back, ...out] : out;
  };
  /* Пустые ряды над частями нужны, когда текст лежит внизу картинки, поэтому с подложкой ряды не сжимаются */
  const spread = (L, lead) => { const out = lead && !lead.back ? [lead] : []; L.filter(i => i !== lead && !i.back).sort(byPos).forEach(i => { while (out.some(d => hit(d, i))) i.r++; out.push(i); }); return L; };

  C.place = (k, m, key) => {
    const { N, over } = info(), L = shown(), me = L.find(i => i.k === k), was = { ...me }; if (!me) return; JP.snap(key);
    Object.assign(me, m); me.w = Math.max(1, Math.min(N, me.w)); me.h = Math.max(1, me.h); me.c = Math.max(1, Math.min(N - me.w + 1, me.c)); me.r = Math.max(1, me.r);
    const o = L.filter(i => i !== me && !i.back && !me.back && hit(i, me)); if (o.length === 1 && o[0].w === was.w && o[0].h === was.h && me.w === was.w && me.h === was.h) { o[0].c = was.c; o[0].r = was.r; }
    write(over ? spread(L, me) : settle(L, me)); done();
  };
  C.swap = (a, b) => { const L = shown(), x = L.find(i => i.k === a), y = L.find(i => i.k === b); if (!x || !y) return; [x.c, y.c] = [y.c, x.c]; [x.r, y.r] = [y.r, x.r]; const N = info().N; [x, y].forEach(i => { i.c = Math.min(i.c, N - i.w + 1); }); write(info().over ? spread(L, x) : settle(L, x)); };
  C.setCols = N => {
    const L = C.items(), old = info().N; JP.snap('ccols'); JP.put(S(P.stack), { 'grid-template-columns': `repeat(${N}, minmax(0, 1fr))`, '--jp-cells': String(N) });
    L.forEach(i => { const a = Math.round((i.c - 1) * N / old), z = Math.round((i.c - 1 + i.w) * N / old); i.c = Math.min(N, a + 1); i.w = Math.max(1, Math.min(N - i.c + 1, z - a)); }); JP.render(); const v = shown().map(i => ({ ...i, ...L.find(q => q.k === i.k), back: i.back })); write(info().over ? spread(v) : settle(v)); done();
  };
  C.setOver = v => { JP.snap(); JP.put(S(P.stack), { '--jp-over': v ? '1' : '0' }); JP.render(); if (!v) write(settle(shown())); done(); };
  /* Скрытые части остаются на карте: на своём месте или, если его заняли, ниже остальных */
  const away = () => { const seen = shown(), N = info().N; return C.items().filter(i => i.off).map(i => { const q = { ...i, back: info().over && i.k === 'pic' }, set = /^\d/.test(cs(card().querySelector(P[i.k])).gridRowStart); if (!set) q.w = Math.min(N, Math.max(q.w, Math.ceil(N / 2))); q.c = Math.min(q.c, N); q.w = Math.min(q.w, N - q.c + 1); if (!set || !q.back && seen.some(x => !x.back && hit(x, q))) q.r = Math.max(0, ...seen.map(x => x.r + x.h - 1)) + 1; seen.push(q); return q; }); };
  C.hide = (k, off) => { const back = JP.keepScroll(), spot = !off && away().find(i => i.k === k); JP.snap(); JP.put(S(P[k]), { '--jp-was': '', display: off ? 'none' : k === 'tags' || k === 'desc' || k === 'star' ? 'block' : k === 'pic' ? 'block' : 'flex' }); if (spot) write([spot]); done(); back(); };

  /* Готовые раскладки. m: часть → колонка, ряд, ширина, высота (сетка из 12 колонок); rows: ряды, где 1fr забирает лишнюю высоту;
     over: текст лежит на картинке; more: правила сверх сетки; shade: затемнение под текстом */
  const ALLP = 'repeat(4, 1fr) repeat(5, max-content)', TWO = { '.pp-cc-name': { 'white-space': 'normal', display: '-webkit-box', '-webkit-box-orient': 'vertical', '-webkit-line-clamp': '2' } }, HID = { 'max-height': '0', opacity: '0', overflow: 'hidden', transition: 'all 0.4s ease' };
  const MID = { [P.name]: { 'justify-content': 'center', 'text-align': 'center' }, [P.author]: { 'justify-content': 'center', 'justify-self': 'center' }, [P.desc]: { 'text-align': 'center' }, '.pp-cc-tags > ul': { 'justify-content': 'center' }, [P.tokens]: { 'justify-self': 'center' } };
  const LAY = {
    column: { t: 'Картинка сверху', over: 1, m: { name: [1, 1, 12, 1], pic: [1, 2, 12, 5], stats: [8, 2, 5, 1], author: [1, 7, 12, 1], desc: [1, 8, 12, 2], tags: [1, 10, 12, 2], tokens: [1, 12, 12, 1] }, rows: 'repeat(7, max-content) 1fr repeat(4, max-content)', more: { [P.desc]: { 'align-self': 'start' } } },
    tagtop: { t: 'Теги над картинкой', over: 1, m: { tags: [1, 1, 12, 2], pic: [1, 3, 12, 5], stats: [8, 3, 5, 1], name: [1, 8, 12, 1], author: [1, 9, 12, 1], desc: [1, 10, 12, 2], tokens: [1, 12, 12, 1] }, rows: 'repeat(9, max-content) 1fr repeat(2, max-content)', more: { [P.desc]: { 'align-self': 'start' }, [P.tags]: { 'align-self': 'start' } } },
    cover: { t: 'Имя на картинке', over: 1, m: { pic: [1, 1, 12, 5], stats: [8, 1, 5, 1], name: [1, 5, 12, 1], author: [1, 6, 12, 1], desc: [1, 7, 12, 2], tags: [1, 9, 12, 2], tokens: [1, 11, 12, 1] }, rows: 'repeat(6, max-content) 1fr repeat(4, max-content)', shade: c => `linear-gradient(${c}00 55%, ${c}d9 84%, ${c}f2 96%)`, more: { [P.name]: { 'align-self': 'end', 'padding-bottom': '6px' }, [P.desc]: { 'align-self': 'start' } } },
    poster: { t: 'Текст на картинке', over: 1, bleed: 1, pad: '12px', ratio: '2 / 3', m: { pic: [1, 1, 12, 9], stats: [8, 1, 5, 1], name: [1, 5, 12, 1], author: [1, 6, 12, 1], desc: [1, 7, 12, 1], tags: [1, 8, 12, 1], tokens: [1, 9, 12, 1] }, rows: ALLP, shade: c => `linear-gradient(${c}00 10%, ${c}cc 45%, ${c}f2 85%)`, more: { [P.desc]: { 'max-height': '51px', overflow: 'hidden' } } },
    reveal: { t: 'Детали при наведении', over: 1, bleed: 1, pad: '12px', ratio: '2 / 3', m: { pic: [1, 1, 12, 9], stats: [8, 1, 5, 1], desc: [1, 5, 12, 1], tags: [1, 6, 12, 1], name: [1, 7, 12, 1], author: [1, 8, 12, 1], tokens: [1, 9, 12, 1] }, rows: ALLP, shade: c => `linear-gradient(${c}00 50%, ${c}d9 76%, ${c}f2 92%)`, shade2: c => `linear-gradient(${c}80 0%, ${c}e6 40%, ${c}f2 90%)`, more: { [P.desc]: HID, [P.tags]: HID }, hot: { [P.desc]: { 'max-height': '51px', opacity: '1' }, [P.tags]: { 'max-height': '600px', opacity: '1' } } },
    frame: { t: 'Снимок в рамке', over: 1, pad: '14px', m: { pic: [1, 1, 12, 5], stats: [8, 1, 5, 1], name: [1, 6, 12, 1], author: [1, 7, 12, 1], desc: [1, 8, 12, 2], tags: [1, 10, 12, 2], tokens: [1, 12, 12, 1] }, rows: 'repeat(7, max-content) 1fr repeat(4, max-content)', more: { ...MID, [P.desc]: { ...MID[P.desc], 'align-self': 'start' } } },
    visit: { t: 'Визитка', ratio: '1 / 1', pad: '12px', m: { pic: [1, 1, 4, 2], name: [5, 1, 8, 1], author: [5, 2, 8, 1], desc: [1, 3, 12, 3], tags: [1, 6, 12, 2], stats: [1, 8, 6, 1], tokens: [7, 8, 6, 1] }, rows: 'repeat(2, max-content) 1fr repeat(5, max-content)', more: { ...TWO, [P.pic]: { 'border-radius': '50%' }, [P.name]: { 'align-self': 'end' }, [P.author]: { 'align-self': 'start' }, [P.desc]: { 'align-self': 'start' }, [P.stats]: { 'justify-self': 'start', 'align-self': 'center' }, [P.tokens]: { 'justify-self': 'end' } } },
    side: { t: 'Картинка сбоку', ratio: 'auto', m: { pic: [1, 1, 5, 6], name: [6, 1, 7, 1], author: [6, 2, 7, 1], desc: [6, 3, 7, 3], stats: [6, 6, 4, 1], tokens: [10, 6, 3, 1], tags: [1, 7, 12, 1] }, rows: 'repeat(2, max-content) 1fr repeat(4, max-content)', more: { ...TWO, [P.pic]: { 'min-height': '190px' }, [P.desc]: { 'align-self': 'start' } } },
    split: { t: 'Две колонки', m: { pic: [1, 1, 12, 5], name: [1, 6, 8, 1], stats: [9, 6, 4, 1], desc: [1, 7, 6, 3], tags: [7, 7, 6, 3], author: [1, 10, 7, 1], tokens: [8, 10, 5, 1] }, rows: 'repeat(6, max-content) 1fr repeat(3, max-content)', more: { [P.desc]: { 'align-self': 'start' }, [P.tags]: { 'align-self': 'start' } } },
    hover: { t: 'Описание при наведении', over: 1, m: { pic: [1, 1, 12, 5], stats: [8, 1, 5, 1], name: [1, 6, 12, 1], author: [1, 7, 12, 1], desc: [1, 8, 12, 1], tags: [1, 9, 12, 2], tokens: [1, 11, 12, 1] } },
    mini: { t: 'Только картинка и имя', over: 1, m: { pic: [1, 1, 12, 5], stats: [8, 1, 5, 1], name: [1, 6, 12, 1] } }
  };
  /* Затемнение под текстом берёт цвет самой карточки, чтобы подписи читались и в тёмных, и в светлых палитрах */
  const ground = c => { const F = JPFlat, L = v => F.lab(v)[0], b = F.read(cs(c).backgroundColor), t = F.read(cs(c.querySelector(P.desc + ' .pp-cc-description, .pp-cc-description') || c).color) || { r: 255, g: 255, b: 255, a: 1 }, pal = JP.S.pal && F.read(JP.S.pal.c.bg), g = pal || b && b.a > .3 && b; return g && Math.abs(L(g) - L(t)) > .35 ? F.hexOf({ ...g, a: 1 }) : L(t) > .55 ? '#0c0b0b' : '#ffffff'; };
  const OPEN = { 'max-height': '0', opacity: '0', overflow: 'hidden', transition: 'all 0.4s ease', '--jp-open': 'height card 300 0.4' }, OPENED = { 'max-height': '300px', opacity: '1' };
  /* Какая раскладка сейчас. Профили, сделанные прежними шаблонами без сетки, узнаём по их метке */
  const OLD = { top: 'column', row: 'side', poster: 'poster', mini: 'mini', hover: 'hover' };
  C.now = () => { if (C.on()) return cs(card().querySelector(P.stack)).getPropertyValue('--jp-lay').trim() || null; return OLD[(JP.S.visual.base[S(P.stack)] || {})['--jp-tpl']] || ''; };
  const inScopes = fn => { const was = UI.scope; (was === 'base' ? ['base', 'pc', 'tablet', 'mobile'] : [was]).forEach(k => { UI.scope = k; fn(); }); UI.scope = was; };
  /* Как на сайте: снимается и сетка, и прежний шаблон */
  C.site = () => { JP.snap(); JP.settleCards(); JP.dropTpl(); inScopes(C.clear); done(); if (C.on()) JP.toast('Здесь снова общая раскладка: она задана для всех карточек или экранов'); };
  C.LAY = LAY; 
  /* Возвращает тегам то, что им задала раскладка: «Детали при наведении» прячет их и показывает под курсором */
  C.tagsBack = () => { const L = LAY[(JP.S.visual[UI.scope][P.stack] || {})['--jp-lay']]; if (!L) return; JP.put(P.tags, { ...BASE[P.tags], ...(L.more || {})[P.tags] }); if ((L.hot || {})[P.tags]) JP.put(JP.compose(P.tags, 'card'), L.hot[P.tags]); };
  C.lay = k => {
    const L = LAY[k], M = L.m; JP.snap(); JP.settleCards(); JP.dropTpl(); inScopes(C.clear); JP.render(); const dye = L.shade && ground(card());
    Object.entries(BASE).forEach(([s, d]) => JP.put(S(s), d));
    const r = card().querySelector(P.pic).getBoundingClientRect(), pb = cs(card().querySelector(P.pic), '::before').paddingBottom, pc = /%$/.test(pb) ? parseFloat(pb) / 100 * r.width : parseFloat(pb) || 0;
    JP.put(S(P.pic), { 'aspect-ratio': L.ratio || (pc && r.width ? `1 / ${+(pc / r.width).toFixed(2)}` : '1 / 1') });
    JP.put(S(W), { 'aspect-ratio': 'auto' }); JP.put(S(P.stack + '::before'), { inset: '0' }); JP.put(S(P.pic + '::before'), { display: 'none' });
    JP.put(S(P.stack), { display: 'grid', 'grid-template-columns': 'repeat(12, minmax(0, 1fr))', 'grid-template-rows': L.rows || 'none', 'grid-auto-rows': 'max-content', flex: '1 0 auto', 'align-content': L.rows ? 'stretch' : 'start', 'align-items': 'center', gap: '6px', padding: L.pad || '8px', height: 'auto', '--jp-cells': '12', '--jp-over': L.over ? '1' : '0', '--jp-lay': k });
    KEYS.forEach(p => { if (M[p]) write([{ k: p, c: M[p][0], r: M[p][1], w: M[p][2], h: M[p][3] }]); else JP.put(S(P[p]), { display: 'none' }); });
    if (dye) JP.put(S(P.pic + '::after'), { content: '""', position: 'absolute', inset: '0', background: L.shade(dye) });
    if (L.shade2) JP.put(JP.compose(S(P.pic), 'card', '::after'), { background: L.shade2(dye) });
    if (L.bleed) { const q = cs(card()), r4 = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(x => Math.round(parseFloat(q[`border${x}Radius`]) || 0) + 'px').join(' '); JP.put(S(P.pic), { margin: '-' + L.pad, ...(/[1-9]/.test(r4) ? { 'border-radius': r4 } : {}) }); }
    Object.entries(L.more || {}).forEach(([s, d]) => JP.put(S(s), d)); Object.entries(L.hot || {}).forEach(([s, d]) => JP.put(JP.compose(S(s), 'card'), d));
    if (k === 'hover') { JP.put(S(P.desc), OPEN); JP.put(JP.compose(S(P.desc), 'card'), OPENED); }
    done();
  };
  /* В прежнем шаблоне «Текст на картинке» теги обрезались на середине строки: в сохранённых профилях снимаем этот предел */
  C.heal = () => Object.values(JP.S.visual).forEach(m => Object.entries(m).forEach(([s, d]) => { if (d['--jp-lay'] !== 'poster' || !s.endsWith(P.stack)) return; const t = m[s.slice(0, -P.stack.length) + P.tags]; if (t && t['max-height'] === '50px') { t['max-height'] = 'none'; delete t.overflow; } }));
  C.heal(); const load0 = JP.load; JP.load = S => { load0(S); C.heal(); JP.render(); };
  /* Убирает всё, что поставила сетка */
  C.clear = () => {
    const wipe = (s, ps) => JP.put(S(s), Object.fromEntries(ps.map(p => [p, '']))), pl = ['grid-column', 'grid-row', 'display', 'aspect-ratio', 'min-height', 'overflow'];
    Object.entries(BASE).forEach(([s, d]) => wipe(s, Object.keys(d))); KEYS.forEach(k => wipe(P[k], pl)); wipe(P.stack, STACK); wipe(P.desc, ['transition', '--jp-open']); JP.put(JP.compose(S(P.desc), 'card'), { 'max-height': '', opacity: '' }); wipe(P.pic + '::before', ['display']); wipe(W, ['aspect-ratio']); wipe(P.stack + '::before', ['inset']); wipe(P.pic + '::after', ['content', 'position', 'inset', 'background']); JP.put(JP.compose(S(P.pic), 'card', '::after'), { background: '' });
    const R4 = (JP.S.visual[UI.scope][S(P.pic)] || {})['border-radius']; if (/^(\d+px ){3}\d+px$/.test(R4 || '')) JP.put(S(P.pic), { 'border-radius': '' });
    const same = (s, d) => { const o = JP.S.visual[UI.scope][s]; if (o) JP.put(s, Object.fromEntries(Object.entries(d).filter(([p, v]) => o[p] === v).map(([p]) => [p, '']))); };
    Object.values(LAY).forEach(L => { Object.entries(L.more || {}).forEach(([s, d]) => same(S(s), d)); Object.entries(L.hot || {}).forEach(([s, d]) => same(JP.compose(S(s), 'card'), d)); });
  };

  /* ---------- панель ---------- */
  C.tiles = () => { const { h } = JP.ui, now = C.now(), tile = (k, l, pic, go) => h('button', { class: 'tpl', 'aria-pressed': now === k, title: now === k && k ? 'Щёлкните ещё раз, чтобы вернуть раскладке исходный вид' : null, onclick: go }, JP.ui.icon(JPIcon.card(pic)), l); return h('div', { class: 'tpls' }, tile('', 'Как на сайте', '', C.site), Object.entries(LAY).map(([k, x]) => tile(k, x.t, { column: 'top', side: 'row' }[k] || k, () => C.lay(k)))); };
  C.panel = () => {
    const { h, field } = JP.ui, on = C.on(), out = [], ready = k => h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show(k) }, 'Готовые раскладки');
    const now = C.now();
    if (!on) { out.push(h('p', { class: 'hint' }, now ? 'Этот профиль сделан прежним шаблоном. Щёлкните по раскладке ещё раз, и её части можно будет двигать по ячейкам.' : 'Выберите раскладку, и части карточки можно будет двигать по ячейкам.'), ready('card')); return out; }
    const o = info(), L = shown(), el = k => { const s = INNER[k], c = card(), e = c.matches(s) ? c : c.querySelector(s); return { site: s, i: [...JP.doc.querySelectorAll(s)].indexOf(e) }; };
    const isSel = i => JP.sel.some(s => s.site && (() => { const e = JP.elOf(s), b = card().querySelector(P[i.k]); return e && b && b.contains(e); })());
    const step = h('div', { class: 'field' }, h('label', {}, 'Колонок'), h('div', { class: 'stepper' }, h('button', { disabled: o.N <= 1, 'aria-label': 'Колонок: меньше', onclick: () => C.setCols(o.N - 1) }, '−'), h('output', {}, o.N), h('button', { disabled: o.N >= 12, 'aria-label': 'Колонок: больше', onclick: () => C.setCols(o.N + 1) }, '+')));
    const slide = (l, p, max, v, css) => field({ l, t: 'range', min: 0, max, u: '', p }, { get: () => v, isSet: () => false, reset() {}, set: (f, x) => { JP.snap('cg' + p); JP.put(S(P.stack), css(+x || 0)); if (p === 'pad' && (LAY[C.now()] || {}).bleed) JP.put(S(P.pic), { margin: -(+x || 0) + 'px' }); JP.refresh(); } });
    const over = h('input', { type: 'checkbox', id: 'cgOver', checked: o.over }); over.onchange = () => C.setOver(over.checked);
    out.push(h('h4', {}, 'Где стоят части'), step, G.map(h, { N: o.N, items: L.concat(away()), sel: isSel, eye: i => C.hide(i.k, !i.off), place: (i, m) => C.place(i.k, m), pick: (i, quiet) => { if (quiet) JP.sel = [el(i.k)]; else JP.select(el(i.k)); }, del: i => C.hide(i.k, true), cell: (c, r) => h('i', { class: 'cellf', style: `grid-area:${r}/${c}` }) }),
      h('p', { class: 'hint' }, 'Тащите часть по ячейкам, уголок растягивает. Delete скрывает часть, закрытый глаз возвращает.'));
    out.push(h('label', { class: 'check' }, over, h('span', {}, 'Ставить части поверх картинки')),
      slide('Промежуток', 'gap', 30, o.gap, v => ({ gap: v + 'px' })), slide('Поля по краям', 'pad', 40, o.pad, v => ({ padding: v + 'px' })), slide('Ряд не ниже', 'rowh', 120, o.rowh, v => ({ 'grid-template-rows': 'none', 'grid-auto-rows': v ? `minmax(${v}px, max-content)` : 'max-content' })));
    return out;
  };
})();
