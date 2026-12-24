/* Вкладка «Движение»: бегущие строки, эффекты через ::before и ::after, движение самих элементов. */
(function () {
  const { $, UI } = JP, F = JPFx, cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  Object.assign(F.ANIM, {
    run: ['Бежать влево', 2, 'to { transform: translateX(-50%); }'], sweep: ['Проход луча', 2, 'from { transform: translateY(-100%); }\n  to { transform: translateY(400%); }'],
    fall: ['Падать', 2, 'to { background-position: 0 120px, 0 240px; }'], ring: ['Расходиться кольцом', 2, 'from { opacity: .9; }\n  to { transform: scale(1.18); opacity: 0; }'],
    caret: ['Мигать, как курсор', 2, '0%, 49% { opacity: 1; }\n  50%, 100% { opacity: 0; }'], noise: ['Помехи', 2, 'to { background-position: 0 24px; }'],
    drift: ['Плыть вбок', 2, 'to { background-position: 60px 0; }'], round: ['Бежать по кругу', 2, 'from { background-position: 0% 50%; }\n  to { background-position: 300% 50%; }']
  });
  const over = { content: '""', position: 'absolute', inset: '0', 'z-index': '2', 'pointer-events': 'none' }, inf = (n, d, e = 'linear', dir = 'normal') => `jpa-${n} ${d}s ${e} 0s infinite ${dir} both`;
  const clip = { position: 'relative', overflow: 'clip' }, on = { position: 'relative' }, rgba = (hex, a) => { const c = JPFlat.read(hex); return JPFlat.write({ ...c, a }); };
  const A = (k, ...v) => `jpa-${[k, ...v].join('-')}`, r2 = v => Math.round(v * 100) / 100;
  /* Точки снега и звёзд: ширина плитки, место, радиус, яркость. Высота плитки у всех одна, поэтому круг не виден */
  const DOT = [[90, 20, 30, 1.5, .9], [140, 70, 90, 2, .6], [110, 85, 60, 1.2, .8], [170, 40, 25, 2.2, .5], [75, 50, 95, 1, .7], [130, 100, 45, 1.8, .55], [100, 30, 75, 1.3, .85], [155, 120, 92, 1.6, .6]];
  Object.assign(F.VAR, {
    sweep: ['', 0, 0, 0, (to, p) => F.hold(p, 'transform: translateY(-100%);', `transform: translateY(${to}%);`)],
    ring: ['', 0, 0, 0, (z, p) => `0% { opacity: .9; transform: scale(1); }\n  ${100 - (p || 0)}%, 100% { transform: scale(${z / 100}); opacity: 0; }`],
    fall: ['', 0, 0, 0, (H, w, n) => `to { background-position: ${DOT.slice(0, w ? n : 2).map((t, i) => `${w ? (w === 1 ? -1 : 1) * r2(t[0] * H / 120) + 'px' : '0'} ${(i % 2 + 1) * H}px`).join(', ')}; }`],
    noise: ['', 0, 0, 0, (x, y) => `to { background-position: ${x}px ${y}px; }`], drift: ['', 0, 0, 0, (x, y) => `to { background-position: ${x / 100}px ${y / 100}px; }`]
  });
  const dots = (c, p, streak) => {
    const L = DOT.slice(0, p.n), H = Math.round(120 * p.z), m = H / 120;
    return { 'background-image': L.map(([, x, y, r, a], i) => { const q = rgba(i % 2 && p.c2 || c, a), R = r * p.dot, at = `at ${r2(x * m)}px ${r2(y * m)}px`; return streak ? `radial-gradient(ellipse ${r2(R * .6)}px ${r2(R * 7)}px ${at}, ${q} 50%, transparent)` : `radial-gradient(circle ${at}, ${q} ${r2(R * (1 - p.soft / 100))}px, transparent ${r2(R * (1 + p.soft / 100) + .5)}px)`; }).join(', '), 'background-size': L.map(t => `${r2(t[0] * m)}px ${H}px`).join(', ') };
  };
  const mixes = (p, a) => ({ ...a, ...(p.bl && p.bl !== 'normal' ? { 'mix-blend-mode': p.bl } : {}), ...(p.lay === 'under' && a.position ? { 'z-index': '-1' } : {}) });
  /* Параметры: ключ → [подпись, от, до, шаг] или [подпись, 'color'] или [подпись, варианты] */
  const N = { a: ['Яркость цвета', .05, 1, .05], ang: ['Угол, °', 0, 360, 5], w: ['Толщина', 1, 20, 1], c2: ['Второй цвет', 'color'], c3: ['Третий цвет', 'color'], stop: ['Пауза между проходами, %', 0, 90, 5], soft: ['Мягкость края, %', 0, 100, 5], glow: ['Свечение', 0, 40, 1], z: ['Расстояние между точками', .5, 3, .1], dot: ['Размер точек', .5, 5, .1], n: ['Плотность', 1, 8, 1],
    lay: ['Где слой', [['top', 'поверх содержимого'], ['under', 'под содержимым']]],
    bl: ['Наложение', [['normal', 'обычное'], ['screen', 'осветление'], ['multiply', 'затемнение'], ['overlay', 'перекрытие'], ['color-dodge', 'яркий свет'], ['difference', 'разница']]] };
  /* [название, свойства слоя (цвет, параметры), свойства самого элемента, цвет, параметры по умолчанию, свои подписи] */
  const FX = {
    shine: ['Блик', (c, p) => { const g = p.w * 2 + 3, s = Array.from({ length: p.n }, (_, i) => { const m = 50 + (i - (p.n - 1) / 2) * g; return `transparent ${r2(m - p.w)}%, ${p.c2 ? `${rgba(c, p.a)} ${r2(m - p.w / 3)}%, ${rgba(p.c2, p.a)} ${r2(m + p.w / 3)}%` : `${rgba(c, p.a)} ${r2(m)}%`}, transparent ${r2(m + p.w)}%`; }); return { ...over, 'background-image': `linear-gradient(${p.ang}deg, ${s.join(', ')})`, 'background-size': '250% 100%', animation: inf(p.stop ? 'shine-' + p.stop : 'shine', 4) }; }, clip, '#ffffff', { n: 1, w: 10, ang: 110, a: .45, stop: 0, c2: '' }, { n: ['Сколько полос', 1, 5, 1], w: ['Ширина блика, %', 1, 30, 1] }],
    border: ['Бегущая рамка', (c, p) => { const C = [c, p.c2, p.c3].filter(Boolean), s = Array.from({ length: Math.ceil(p.n / C.length) * C.length }, (_, i) => `${C[i % C.length]}, ${rgba(C[i % C.length], p.dim)}`); return { ...over, padding: p.w + 'px', 'border-radius': 'inherit', 'background-image': `linear-gradient(90deg, ${s.join(', ')}, ${c})`, 'background-size': '300% 100%', '-webkit-mask': 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)', mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)', ...(p.glow ? { filter: `drop-shadow(0 0 ${p.glow}px ${c})` } : {}), animation: inf('round', 6) }; }, on, '#ffb454', { n: 2, w: 2, dim: .1, glow: 0, c2: '', c3: '' }, { n: ['Сколько огней', 1, 12, 1], dim: ['Яркость между огнями', 0, 1, .05] }],
    ring: ['Кольцо', (c, p) => ({ ...over, 'border-radius': 'inherit', border: `${p.w}px ${p.st} ${c}`, ...(p.glow ? { 'box-shadow': `0 0 ${p.glow}px ${p.c2 || c}` } : {}), animation: inf(p.far === 118 && !p.stop ? 'ring' : `ring-${p.far}-${p.stop}`, 2, 'ease-out') }), on, '#ff6f9c', { w: 2, far: 118, stop: 0, st: 'solid', glow: 0, c2: '' }, { far: ['Насколько расходится, %', 102, 200, 2], st: ['Линия', [['solid', 'сплошная'], ['dashed', 'пунктир'], ['dotted', 'точки'], ['double', 'двойная']]], c2: ['Цвет свечения', 'color'], stop: ['Пауза между кольцами, %', 0, 90, 5] }],
    scan: ['Луч сканера', (c, p) => ({ ...over, bottom: 'auto', height: p.h + '%', 'background-image': `linear-gradient(180deg, transparent, ${p.c2 ? rgba(p.c2, p.a) + ', ' : ''}${rgba(c, p.a)})`, ...(p.edge ? { 'border-bottom': `${p.edge}px solid ${c}` } : {}), animation: inf(p.h === 30 && !p.stop ? 'sweep' : `sweep-${Math.round(12000 / p.h)}-${p.stop}`, 4) }), clip, '#61f5c0', { h: 30, a: .4, edge: 0, stop: 0, c2: '' }, { h: ['Высота луча, %', 5, 100, 5], edge: ['Яркая кромка', 0, 8, 1] }],
    snow: ['Снег', (c, p) => { const H = Math.round(120 * p.z), w = { left: 1, right: 2 }[p.wind] || 0; return { ...over, ...dots(c, p, p.st === 'rain'), animation: inf(H === 120 && !w ? 'fall' : `fall-${H}-${w}-${p.n}`, 9) }; }, clip, '#ffffff', { n: 2, z: 1, dot: 1, soft: 0, st: 'snow', wind: 'no', c2: '' }, { st: ['Что падает', [['snow', 'снег'], ['rain', 'дождь']]], wind: ['Ветер', [['no', 'нет'], ['left', 'влево'], ['right', 'вправо']]] }],
    stars: ['Звёзды', (c, p) => ({ ...over, ...dots(c, p), animation: inf(p.deep === 65 ? 'blink' : 'blink-' + p.deep, 3, 'ease-in-out', 'alternate') }), clip, '#ffe9a8', { n: 2, z: 1, dot: 1, soft: 0, deep: 65, c2: '' }, { deep: ['Глубина мерцания, %', 5, 100, 5] }],
    noise: ['Строки экрана', (c, p) => { const g = Math.max(p.gap, p.w + 1), m = Math.max(1, Math.round(24 / g)) * g, x = p.st !== 'h', y = p.st !== 'v', ln = d => `linear-gradient(${d}deg, ${rgba(c, p.a)} ${p.w}px, transparent ${p.w}px)`; return { ...over, 'background-image': [y && ln(180), x && ln(90)].filter(Boolean).join(', '), 'background-size': p.st === 'h' ? `100% ${g}px` : p.st === 'v' ? `${g}px 100%` : `${g}px ${g}px`, animation: inf(`noise-${x ? m : 0}-${y ? m : 0}`, 1.5) }; }, clip, '#000000', { gap: 4, w: 1, a: .3, st: 'h' }, { gap: ['Шаг линий', 2, 60, 1], st: ['Линии', [['h', 'поперёк'], ['v', 'вдоль'], ['x', 'сеткой']]] }],
    glow: ['Перелив', (c, p) => { const C = [rgba(c, p.a), p.c2 ? rgba(p.c2, p.a) : rgba(c, r2(p.a / 3)), p.c3 && rgba(p.c3, p.a)].filter(Boolean), s = Array.from({ length: p.n }, () => C).flat(); return { ...over, 'background-image': `linear-gradient(${p.ang}deg, ${s.concat(C[0]).join(p.st === 'gap' ? ', transparent, ' : ', ')})`, 'background-size': `${p.zoom}% ${p.zoom}%`, animation: inf('flow', 6, 'ease-in-out', 'alternate') }; }, clip, '#ae7bff', { n: 1, zoom: 300, ang: 120, a: .45, st: 'gap', c2: '', c3: '' }, { n: ['Повторы градиента', 1, 6, 1], zoom: ['Растяжение, %', 150, 800, 10], st: ['Между цветами', [['gap', 'просветы'], ['fill', 'сплошной переход']]] }],
    stripes: ['Полосы', (c, p) => { const t = p.ang * Math.PI / 180, sx = Math.abs(Math.sin(t)), sy = Math.abs(Math.cos(t)), W = sx > .01 ? r2(p.gap / sx) : 0, H = sy > .01 ? r2(p.gap / sy) : 0, f = p.gap * p.fill / 100, e = Math.min(f, p.gap - f) * p.soft / 100, k = rgba(c, p.a), q = p.c2 ? rgba(p.c2, p.a) : 'transparent'; return { ...over, 'background-image': `repeating-linear-gradient(${p.ang}deg, ${e ? q : k} 0px, ${k} ${r2(e)}px, ${k} ${r2(f - (e ? e / 2 : 0))}px, ${q} ${r2(f + e / 2)}px, ${q} ${p.gap}px)`, 'background-size': `${W ? W + 'px' : '100%'} ${H ? H + 'px' : '100%'}`, animation: inf(W ? `drift-${Math.round(W * 100)}-0` : `drift-0-${Math.round(H * 100)}`, 2) }; }, clip, '#ffffff', { gap: 60, fill: 50, ang: 90, soft: 0, a: .28, c2: '' }, { gap: ['Шаг полос', 4, 200, 2], fill: ['Ширина полосы, %', 5, 95, 5] }],
    caret: ['Курсор после текста', (c, p) => ({ content: '"▍"', color: c, ...(p.size !== 100 ? { 'font-size': p.size + '%' } : {}), ...(p.glow ? { 'text-shadow': `0 0 ${p.glow}px ${c}` } : {}), animation: inf('caret', 1) }), {}, '#61f5c0', { size: 100, glow: 0 }, { size: ['Размер, %', 50, 300, 10] }],
    badge: ['Парящий значок', (c, p) => ({ content: p.img ? '""' : '"✦"', ...(p.img ? { width: p.size + 'px', height: p.size + 'px', 'background-image': JP.pic.css(p.img), 'background-size': p.cut === 'no' ? 'contain' : 'cover', 'background-position': 'center', 'background-repeat': 'no-repeat', ...(p.cut === 'no' ? {} : { 'border-radius': p.cut === 'round' ? '50%' : '18%' }) } : {}), position: 'absolute', top: p.y + 'px', right: p.x + 'px', 'z-index': '3', color: c, 'font-size': p.size + 'px', 'line-height': '1', ...(p.turn ? { rotate: p.turn + 'deg' } : {}), ...(p.glow ? p.img ? { filter: `drop-shadow(0 0 ${p.glow}px ${c})` } : { 'text-shadow': `0 0 ${p.glow}px ${c}` } : {}), 'pointer-events': 'none', animation: p.mv === 'float' ? inf(p.far === 8 ? 'float' : 'float-' + p.far, 2, 'ease-in-out', 'alternate') : p.mv === 'hop' ? inf(p.far === 8 ? 'hop' : 'hop-' + p.far, 1.4, 'ease-in-out') : p.mv === 'spin' ? inf('spin', 6) : inf(p.mv === 'sway' ? 'sway-12' : 'pulse-15', 1.5, 'ease-in-out', 'alternate') }), on, '#ffd84a', { mv: 'float', cut: 'no', size: 22, x: 8, y: 4, far: 8, turn: 0, glow: 0 }, { mv: ['Движение', [['float', 'парить'], ['hop', 'прыгать'], ['sway', 'качаться'], ['pulse', 'пульсировать'], ['spin', 'вращаться']]], cut: ['Форма картинки', [['no', 'как есть'], ['soft', 'скруглённая'], ['round', 'круг']]], size: ['Размер', 8, 300, 1], x: ['Отступ справа', -40, 400, 1], y: ['Отступ сверху', -40, 400, 1], far: ['Высота движения', 1, 60, 1], turn: ['Поворот, °', -180, 180, 5] }]
  };
  const pars = (n, raw) => { const p = { ...FX[n][4], bl: 'normal', lay: 'top' }, own = {}; (raw || []).forEach(q => { const i = q.indexOf('='), k = q.slice(0, i), v = q.slice(i + 1); if (k in p) own[k] = p[k] = typeof p[k] === 'number' ? +v : v; }); return [p, own]; };
  const paintFx = (n, c, p) => mixes(p, FX[n][1](c, p)), tag = (n, c, own) => [n, c, ...Object.entries(own).map(q => q.join('='))].join(' ');
  const base = () => JP.S.visual[UI.scope], rule = s => (s && base()[s]) || {}, quote = t => `"${t.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  const meta = v => { const m = /^"([\s\S]*)"$/.exec(v || ''); return m ? m[1].replace(/\\(["\\])/g, '$1').split('¦') : null; };
  /* Строка: одна и та же надпись повторена чётное число раз, поэтому сдвиг на половину не виден */
  const line = (el, o) => {
    const unit = `${o.text}   ${o.sep}   `, wide = el.clientWidth > 900 ? Math.max(2560, el.clientWidth) : Math.max(el.clientWidth, 200), need = Math.max(8, Math.ceil(wide / (+o.size * .45) / unit.length)), v = o.dir === 'up' || o.dir === 'down';
    return { '--jp-run': quote([o.text, o.sep, o.at, o.dir, o.sec, o.size, o.color, o.back, o.room || ''].join('¦').replace(/;/g, ',')), content: quote(unit.repeat(Math.min(80, need) * 2)), position: 'absolute', left: '0', right: 'auto', top: o.at === 'top' ? '0' : o.at === 'mid' ? 'calc(50% - 1em)' : 'auto', bottom: o.at === 'bottom' ? '0' : 'auto', 'z-index': '3', width: 'max-content', 'max-width': 'none', padding: '0', 'white-space': 'pre', 'font-size': o.size + 'px', 'line-height': '2', color: o.color, 'background-color': o.back, 'pointer-events': 'none', animation: `jpa-run ${o.sec}s linear 0s infinite ${o.dir === 'right' ? 'reverse' : 'normal'} both` };
  };
  const RUN = { text: 'New bots every week', sep: '✦', at: 'bottom', dir: 'left', sec: 20, size: 13, color: '#ffffff', back: 'rgba(0, 0, 0, 0.7)' };
  const NOP = /^(img|input|br|hr|video|iframe|svg|textarea|summary)$/;
  const full = (el, p) => { const c = cs(el, p).content; return c !== 'none' && c !== 'normal'; }, scrub = s => { Object.values(JP.S.visual).forEach(m => { const q = m[s] && meta(m[s]['--jp-run']); if (q && q[8]) roomOff(m, s, q[8]); delete m[s]; }); };
  /* Место под строку — отступ у самого элемента. В пометке: сторона~отступ до строки~прежняя правка */
  const hostOf = s => s.replace(/::\w+$/, ''), roomOff = (m, s, room) => { const [side, , was] = room.split('~'), q = m[hostOf(s)]; if (!q) return; if (was) q['padding-' + side] = was; else delete q['padding-' + side]; if (!Object.keys(q).length) delete m[hostOf(s)]; };
  const PLACES = [
    ['Страница', ['.pp-page-background', '.profile-page-container', '.profile-page-container-flex-box', '.pp-footer']],
    ['Блок профиля', ['.pp-uc-background', '.profile-background-box-3', '.pp-uc-avatar-container', '.pp-uc-title', '.pp-uc-followers-count', '.pp-uc-member-since', '.pp-uc-about-me', '.pp-uc-follow-button', '.pp-uc-options-menu']],
    ['Карточки ботов', ['.pp-cc-list-container', '.pp-cc-wrapper', '.pp-cc-gradient-3', '.profile-character-card-avatar-aspect-ratio', '.pp-cc-name', '.pp-cc-ribbon-wrap', '.pp-cc-description', '.pp-cc-tags', '.pp-cc-tags-item', '.pp-cc-tokens-count']],
    ['Шапка сайта', ['.pp-top-bar', '.pp-top-bar-logo', '.pp-top-bar-create-char', '.pp-top-bar-search-input-group']],
    ['Вкладки и фильтры', ['.pp-tabs-wrapper', '.pp-tabs-button', '.pp-pg-total', '.pp-fl-filter-button', '.pp-pg-page-button']],
    ['Окна сайта', ['.pp-top-bar-notifications-popover', '.pp-top-bar-app-menu-list', '.pp-uc-options-menu-list']]
  ];
  const BACK = { '.profile-background-box-3': 'Фон профиля, под текстом', '.pp-cc-gradient-3': 'Фон карточки, под текстом' };
  /* Снять рисунок со слоя. Свойства, которые он добавил самому элементу (пометка --jp-fxh), уходят вместе с последним рисунком */
  const clearFx = s => {
    scrub(s); const H = hostOf(s), maps = Object.values(JP.S.visual); if (maps.some(m => ['::before', '::after'].some(q => { const r = m[H + q]; return r && (r['--jp-fx'] || r['--jp-run'] || r.content); }))) return;
    maps.forEach(m => { const r = m[H]; if (!r || !r['--jp-fxh']) return; r['--jp-fxh'].split(' ').forEach(p => { if ({ position: 'relative', overflow: 'clip', isolation: 'isolate' }[p] === r[p]) delete r[p]; }); delete r['--jp-fxh']; if (!Object.keys(r).length) delete m[H]; });
  };
  let layer = '', who = '', keep = false;

  JP.drawMotion = () => {
    const p = $('#pane-motion'), { h, field, opts } = JP.ui; p.textContent = ''; if (!JP.doc) return;
    const still = h('input', { type: 'checkbox', checked: !JP.still }); still.onchange = () => { JP.still = !still.checked; JP.doc.documentElement.classList.toggle('jp-live', !JP.still); };
    p.append(h('label', { class: 'check', style: 'padding-left:0' }, still, 'Показывать движение на холсте'));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) p.append(h('p', { class: 'hint' }, 'В вашей системе выключены анимации, поэтому здесь всё стоит. У посетителей без этой настройки движение будет.'));
    if (!JP.sel.length) p.append(...JPScenes.panel()); else p.append(...JPScenes.panel(), h('button', { class: 'btn full', type: 'button', onclick: () => JP.select(null) }, 'Крупные эффекты профиля'));
    p.append(h('h4', {}, 'Где двигать'), where());

    const el = JP.sel.length === 1 && JP.els()[0], d = JP.sel[0];
    if (!el) p.append(h('p', { class: 'hint' }, 'Выберите место в списке или щёлкните на холсте по любому элементу: фону, шапке, карточке, кнопке, тегу. Здесь появятся эффекты для него.'));
    else p.append(h('h3', { class: 'taghead' }, BACK[d.site] || JP.nameOf(d)));
    if (el) moves();
    if (!el || !NOP.test(el.localName)) { p.append(h('h4', {}, 'Бегущая строка')); run(); }
    if (el) {
      if (NOP.test(el.localName)) p.append(h('p', { class: 'hint' }, 'На сам этот элемент слой с эффектом не ляжет. Возьмите блок вокруг него.'), h('button', { class: 'btn full', onclick: () => { let e = el.parentElement; while (e && NOP.test(e.localName)) e = e.parentElement; const x = JP.descOf(e); x && JP.select(x); } }, 'Взять блок вокруг'));
      else layers();
    }
    list();

    /* Любая часть страницы, а не только Bio */
    function where() {
      const has = s => JP.doc.querySelector(s), one = JP.sel.length === 1 && JP.sel[0], bio = [...JP.doc.querySelectorAll('#jp-bio > *, #jp-bio .bio-banner > *')].filter(e => e.dataset.jps && e.localName !== 'br'), now = !one ? '' : one.site || 'bio:' + one.bio;
      const G = PLACES.map(([g, L]) => [g, L.filter(s => has(s)).map(s => [s, BACK[s] || JPSite.NAMES[s.slice(1)] || s])]).concat([['Моё Bio', bio.map(e => ['bio:' + e.dataset.jps, JP.blockName(e)])]]).filter(q => q[1].length), known = G.some(q => q[1].some(x => x[0] === now));
      const S = h('select', { id: 'mvw' }, h('option', { value: '' }, 'выберите'), now && !known && h('option', { value: now }, JP.nameOf(one)), G.map(([g, L]) => h('optgroup', { label: g }, opts(L, now)))); S.value = now;
      S.onchange = () => { const v = S.value; if (!v) { JP.sel = []; return JP.emit('select'); } const t = v.startsWith('bio:') ? { bio: +v.slice(4) } : { site: v, i: 0 }, w = JP.popOf(JP.elOf(t)); if (w && JP.pop !== w) JP.openWin(w); JP.select(t); const e = JP.elOf(t); if (e && e.getBoundingClientRect().height < JP.doc.defaultView.innerHeight) e.scrollIntoView({ block: 'nearest', behavior: 'instant' }); };
      return h('div', { class: 'field' }, h('label', { for: 'mvw' }, 'Место'), S);
    }

    /* Строка поверх любого элемента: рисуется его слоем ::before или ::after */
    function run() {
      if (!el) return p.append(h('p', { class: 'hint' }, 'Строку можно пустить по любому месту: шапке, карточке бота, блоку профиля, подвалу. Сначала выберите место вверху.'));
      if (NOP.test(el.localName)) return;
      const b = JP.peekBase0(d), mine = q => { const x = b && rule(b + q); return x && (x.content || x.animation || x['--jp-fx']); }, busy = q => mine(q) || full(el, q), Q = el.matches('.profile-character-card-avatar-aspect-ratio') ? ['::after'] : ['::after', '::before'];
      const L = Q.find(q => b && rule(b + q)['--jp-run']) || Q.find(q => !busy(q)) || Q.find(q => !mine(q)), m = L && b && meta(rule(b + L)['--jp-run']), o = m ? { text: m[0], sep: m[1], at: m[2], dir: m[3], sec: +m[4], size: +m[5], color: m[6], back: m[7], room: m[8] || '' } : { ...RUN };
      if (!L) return p.append(h('p', { class: 'hint' }, 'Оба слоя этого элемента заняты. Уберите ниже один из эффектов или выберите соседнее место.'));
      const save = sn => {
        JP.snap(sn); const s = JP.ownSel(d), c = cs(JP.elOf(d)), q = {}, now = rule(s); if (c.position === 'static') q.position = 'relative'; if (c.overflowX === 'visible') q.overflow = 'clip'; if (BACK[d.site]) q.isolation = 'isolate';
        const old = m && rule(s + L)['--jp-run'] && meta(rule(s + L)['--jp-run'])[8]; if (old) roomOff(base(), s + L, old);
        if (o.room && o.at !== 'mid') { JP.render(); const f = 'padding-' + o.at, was = rule(s)[f] || '', px = parseFloat(cs(JP.elOf(d))[o.at === 'top' ? 'paddingTop' : 'paddingBottom']) || 0; o.room = `${o.at}~${px}~${was}`; q[f] = Math.round(px + o.size * 2) + 'px'; }
        JP.put(s, q); JP.put(s + L, line(JP.elOf(d), o)); JP.refresh(); if (!sn) { layer = L; keep = true; JP.emit('redraw'); }
      };
      const F1 = (f, kk, fix = v => v) => field({ p: 'x', ...f }, { get: () => o[kk], isSet: () => false, reset() {}, set: (_, v) => { o[kk] = fix(v); if (m) save('run' + kk); } }), txt = v => v.replace(/[¦~]/g, '|');
      /* Сначала строка, потом её настройки: без строки менять нечего */
      if (!m) return p.append(h('button', { class: 'btn full', onclick: () => save() }, 'Пустить строку'), h('p', { class: 'hint' }, 'Текст, цвет и скорость появятся здесь, когда строка поедет.'));
      p.append(F1({ l: 'Текст', t: 'text' }, 'text', v => txt(v) || ' '), F1({ l: 'Между повторами', t: 'text' }, 'sep', txt), F1({ l: 'Где', t: 'select', o: [['top', 'сверху'], ['mid', 'посередине'], ['bottom', 'снизу']] }, 'at'), F1({ l: 'Куда', t: 'select', o: [['left', 'влево'], ['right', 'вправо']] }, 'dir'));
      const room = h('input', { type: 'checkbox', checked: !!o.room }); room.onchange = () => { o.room = room.checked ? 'on' : ''; save(); };
      p.append(F1({ l: 'Круг за, с', t: 'range', min: 2, max: 90, u: '' }, 'sec', v => Math.max(1, +v || 1)), F1({ l: 'Размер', t: 'range', min: 8, max: 60, u: '' }, 'size', v => Math.max(6, +v || 13)), F1({ l: 'Цвет текста', t: 'color' }, 'color'), F1({ l: 'Цвет полосы', t: 'color' }, 'back'),
        h('label', { class: 'check', style: 'padding-left:0' }, room, 'Отодвинуть содержимое, чтобы не закрывать'), h('button', { class: 'btn full', style: 'margin:8px 0', onclick: () => { JP.snap(); scrub(b + L); JP.refresh(); JP.emit('redraw'); } }, 'Убрать строку'));
    }

    function layers() {
      const key = q => { const b = JP.peekBase(d); return b ? b + q : ''; }, kind = q => { const r = rule(key(q)); return r['--jp-run'] ? 'run' : r['--jp-fx'] || (r.content || r.animation ? 'own' : full(el, q) ? 'site' : ''); };
      const K = { '::after': kind('::after'), '::before': kind('::before') }, hold = el.matches('.profile-character-card-avatar-aspect-ratio');
      /* у нового элемента сначала показываем слой с эффектом, иначе свободный */
      const id = JSON.stringify(d), mine = q => K[q] && K[q] !== 'site'; if (id !== who) { who = id; if (!keep) layer = ''; } keep = false;
      const L = layer = layer || (mine('::after') ? '::after' : mine('::before') && !hold ? '::before' : K['::after'] && !K['::before'] && !hold ? '::before' : '::after');
      const say = k => !k ? 'пусто' : k === 'run' ? 'строка' : k === 'site' ? 'занят сайтом' : FX[k.split(' ')[0]] ? FX[k.split(' ')[0]][0] : 'свой';
      p.append(h('h4', {}, 'Слой для рисунка'), h('div', { class: 'segm wideseg', role: 'group', 'aria-label': 'Слой для рисунка' }, ['::before', '::after'].map(q => h('button', { 'aria-pressed': q === L, disabled: hold && q === '::before', onclick: () => { layer = q; const P = $('#pane-motion'), y = P.scrollTop; JP.drawMotion(); P.scrollTop = y; } }, h('span', {}, q, ' ', h('small', {}, say(K[q])))))), h('p', { class: 'hint' }, 'У каждого элемента два слоя, поэтому рисунков может быть два: блик, снег, рамка и другие.'));
      const k = K[L], an = F.readAnim(rule(key(L)).animation), host = o => { if (BACK[d.site]) o = { ...o, isolation: 'isolate' }; const s = JP.ownSel(d), c = cs(el); const q = {}; if (o.position && c.position === 'static') q.position = o.position; if (o.overflow && c.overflowX === 'visible') q.overflow = o.overflow; if (o.isolation && c.isolation === 'auto') q.isolation = o.isolation; if (Object.keys(q).length) { const old = rule(s)['--jp-fxh']; JP.put(s, { ...q, '--jp-fxh': [...new Set([...(old ? old.split(' ') : []), ...Object.keys(q)])].join(' ') }); } };
      const write = (o, extra, snap) => { JP.snap(snap); const s = JP.ownSel(d) + L; if (!snap) scrub(s); JP.put(s, o); if (extra) host(extra); JP.refresh(); if (!snap) JP.emit('redraw'); };
      if (k === 'site') p.append(h('p', { class: 'hint' }, 'На этом слое уже рисует сайт или ваш CSS. Эффект его заменит.'));

      const m = k === 'run';

      p.append(h('h4', {}, 'Рисунок на слое ' + L), h('div', { class: 'tpls fxs' }, Object.entries(FX).map(([n, x]) => { const box = h('span', { class: 'fxbox' }), i = h('i'), css = paintFx(n, x[3], pars(n)[0]); Object.entries(css).forEach(([q, v]) => { if (q === 'content') { if (v !== '""') i.textContent = v.slice(1, -1); } else i.style.setProperty(q, v); }); box.append(i); return h('button', { class: 'tpl', 'aria-label': x[0], 'aria-pressed': k.split(' ')[0] === n, onclick: () => write({ '--jp-fx': `${n} ${x[3]}`, ...paintFx(n, x[3], pars(n)[0]) }, x[2]) }, box, h('span', {}, x[0])); }),
        h('button', { class: 'tpl fxoff', disabled: !k || k === 'site', title: k && k !== 'site' ? 'Убрать рисунок с этого слоя' : 'На этом слое пока нет вашего эффекта', onclick: () => { JP.snap(); clearFx(key(L)); keep = true; JP.refresh(); JP.emit('redraw'); } }, h('span', { class: 'fxbox' }, JP.ui.glyph('M6 6l12 12M18 6L6 18')), h('span', {}, 'Убрать эффект'))));
      const [fx, fc, ...raw] = k.split(' '); if (FX[fx]) {
        let col = fc; const [par, own] = pars(fx, raw), pic = fx === 'badge' ? JP.pic.urlOf(rule(key(L))['background-image']) : ''; if (pic) par.img = pic; const defs = { ...N, ...FX[fx][5] }, OLD = ['filter', 'box-shadow', 'border-bottom', 'text-shadow', 'rotate', 'font-size', 'mix-blend-mode', ...(fx === 'badge' ? ['width', 'height', 'background-image', 'background-size', 'background-position', 'background-repeat', 'border-radius'] : [])];
        /* Скорость и направление, которые уже выбраны, остаются прежними */
        const sync = sn => { const s = paintFx(fx, col, par), q = rule(key(L)), was = F.readAnim(q.animation), now = F.readAnim(s.animation); write({ ...Object.fromEntries(OLD.filter(x => !(x in s)).map(x => [x, ''])), '--jp-fx': tag(fx, col, own), ...s, animation: was && now && F.keyOf(was.name) === F.keyOf(now.name) ? F.makeAnim({ ...was, name: now.name }) : s.animation, ...(q.content && q.content !== '""' && s.content !== '""' ? { content: q.content } : {}) }, par.lay === 'under' ? { isolation: 'isolate' } : null, sn); if (was && an && now) an.name = now.name; };
        const put = (q, v) => { if (v === undefined || v === '') { delete own[q]; par[q] = { bl: 'normal', lay: 'top' }[q] || FX[fx][4][q]; } else own[q] = par[q] = v; sync('fx' + q); if (/^(lay|mv|cut)$/.test(q)) JP.emit('redraw'); };
        const row = q => { const [l, x, y, z] = defs[q], api = { get: () => x === 'color' ? par[q] || col : par[q], isSet: () => own[q] !== undefined, reset: () => put(q), set: (f, v) => { if (x === 'color') { const c = JPFlat.read(v); if (c) put(q, JPFlat.hexOf(c)); } else if (Array.isArray(x)) put(q, v); else { const n = parseFloat(v); if (!isNaN(n)) put(q, Math.min(y, Math.max(x, n))); } } }; return field(x === 'color' ? { l, t: 'color', p: 'x' } : Array.isArray(x) ? { l, t: 'select', p: 'x', o: x } : { l, t: 'range', min: x, max: y, step: z, u: '', p: 'x' }, api); };
        const luck = () => { Object.keys(FX[fx][4]).forEach(q => { const [, x, y, z] = defs[q]; if (x === 'color' || /^(x|y|turn|size|mv|cut)$/.test(q)) return; if (Array.isArray(x)) own[q] = par[q] = x[Math.floor(Math.random() * x.length)][0]; else { const d = FX[fx][4][q], hi = Math.min(y, Math.max(d * 3, x + (y - x) * .4)), v = x + Math.random() * (hi - x); own[q] = par[q] = r2(Math.round(v / z) * z < x ? x : Math.round(v / z) * z); } }); sync(); };
        const ks = Object.keys(FX[fx][4]).filter(q => !(q === 'cut' && !par.img) && !(q === 'far' && par.mv && !/float|hop/.test(par.mv))), cols = ks.filter(q => /^c\d$/.test(q));
        p.append(h('h4', {}, 'Настройки рисунка'), field({ l: 'Цвет эффекта', t: 'color', solid: 1, p: 'x' }, { get: () => col, isSet: () => false, reset() {}, set: (f, v) => { const c = JPFlat.read(v); if (c) { col = JPFlat.hexOf(c); sync('fxc'); } } }), ...cols.map(row), ...ks.filter(q => !cols.includes(q)).map(row), fx !== 'caret' && row('lay'), par.lay === 'under' && h('p', { class: 'hint' }, 'Не видно эффекта? Его закрывает фон того, что лежит внутри. Для профиля и карточек выберите вверху место «Фон … под текстом».'), row('bl'), field({ l: 'Непрозрачность', t: 'range', min: 0, max: 1, step: .05, u: '', p: 'opacity' }, { get: () => cs(el, L).opacity, isSet: () => rule(key(L)).opacity !== undefined, reset: () => write({ opacity: '' }, null, 'fxo'), set: (f, v) => write({ opacity: v }, null, 'fxo') }));
        p.append(h('div', { class: 'two', style: 'margin-top:8px' }, h('button', { class: 'btn small', title: 'Случайный вариант', onclick: luck }, 'Случайно'), h('button', { class: 'btn small', disabled: !Object.keys(own).length, onclick: () => { Object.keys(own).forEach(q => { delete own[q]; }); Object.assign(par, pars(fx)[0]); JP.snap(); sync('fxreset'); JP.emit('redraw'); } }, 'Как было')));
        if (fx === 'badge') p.append(field({ l: 'Картинка (https://…)', t: 'text', p: 'x', ph: 'https://…' }, { get: () => par.img || '', isSet: () => !!par.img, reset() { par.img = ''; sync(); }, set: (f, v) => { const old = !!par.img; par.img = v.trim(); if (par.img && !old && own.size === undefined) own.size = par.size = 64; sync(old === !!par.img ? 'fximg' : undefined); JP.emit('redraw'); } }));
        if (fx === 'badge' && !par.img || fx === 'caret') p.append(field({ l: 'Значок', t: 'text', p: 'x' }, { get: () => (/^"([\s\S]*)"$/.exec(rule(key(L)).content) || [])[1] || '', isSet: () => false, reset() {}, set: (f, v) => write({ content: quote(v || '✦') }, null, 'fxt') }));
      }
      if (an && !m) p.append(h('h4', {}, 'Скорость'), field({ l: 'Круг за, с', t: 'range', min: .2, max: 60, step: .1, u: '', p: 'x' }, { get: () => an.dur, isSet: () => false, reset() {}, set: (f, v) => { an.dur = Math.max(.1, +v || 1); write({ animation: F.makeAnim(an) }, null, 'fxs'); } }), field({ l: 'Направление', t: 'select', p: 'x', o: [['normal', 'вперёд'], ['reverse', 'назад'], ['alternate', 'туда и обратно']] }, { get: () => an.dir, isSet: () => false, reset() {}, set: (f, v) => { an.dir = v; write({ animation: F.makeAnim(an) }, null, 'fxd'); } }), field({ l: 'Характер', t: 'select', p: 'x', o: F.EASE }, { get: () => an.ease, isSet: () => false, reset() {}, set: (f, v) => { an.ease = v; write({ animation: F.makeAnim(an) }, null, 'fxe'); } }), field({ l: 'Ждёт, с', t: 'range', min: 0, max: 10, step: .1, u: '', p: 'x' }, { get: () => an.delay, isSet: () => false, reset() {}, set: (f, v) => { an.delay = Math.max(0, +v || 0); write({ animation: F.makeAnim(an) }, null, 'fxw'); } }));
    }
    function moves() {
      const G = JP.groups, peek = () => { const s = JP.peekBase(d); return s && JP.compose(s, JP.state, JP.pseudo); }, api = JP.ui.cssApi(() => JP.targetSel(d), () => JP.elOf(d), peek, () => JP.pseudo), c = { d, el, h, field, opts, peek, api }, none = JP.pseudo && /^(none|normal)$/.test(cs(el, JP.pseudo).content);
      p.append(G.when(c)); if (none) return p.append(h('p', { class: 'hint' }, 'Этот слой пока пуст. Добавьте на него рисунок ниже или выберите «Элемент».'));
      p.append(h('h4', {}, 'Эффекты элемента'), G.stateFx(c, JP.state ? G.ease(c) : () => {}));
      p.append(h('h4', {}, 'Готовое движение'), h('div', { class: 'mvs' }, G.anim(c)));
    }
    function list() {
      const out = [], bare = s => s.replace(/::(before|after)$/, '').replace(/:(hover|active|focus|focus-visible|focus-within|target)$/, ''), nm = s => { let e; try { e = JP.doc.querySelector(bare(s)); } catch (x) { /* сложный селектор */ } return [e ? JP.nameOf(JP.descOf(e) || { site: bare(s), i: 0 }) : bare(s), e]; };
      Object.entries(JP.S.visual).forEach(([sc, m]) => Object.entries(m).forEach(([s, r]) => { if (!r.animation || r.animation === 'none') return; const a = F.readAnim(r.animation), [n, e] = nm(s), w = (/::\w+$/.exec(s) || [''])[0], x = (r['--jp-fx'] || '').split(' ')[0]; out.push([n, r['--jp-run'] ? 'Бегущая строка' : FX[x] ? FX[x][0] : !a && /^jpx-/.test(r.animation) ? 'Эффекты' : a && F.keyOf(a.name) ? F.ANIM[F.keyOf(a.name)][0] : r.animation.split(' ')[0], w, () => { if (!e) return; if (w) { layer = w; keep = true; } JP.select(JP.descOf(e)); }, () => { JP.snap(); if (w) clearFx(s); else { if (r['--jp-fxa']) JP.fxStill(sc, s); if (m[s]) delete m[s].animation; if (m[s] && !Object.keys(m[s]).length) delete m[s]; } JP.refresh(); JP.emit('redraw'); }]); }));
      JP.doc.querySelectorAll('#jp-bio .bio-marquee').forEach(e => out.push([JP.blockName(e), e.textContent.trim().slice(0, 24), '', () => JP.select({ bio: +e.dataset.jps })]));
      JPCss.parse(JP.S.css).rules.forEach(r => { const x = r.decls.find(q => /^animation(-name)?$/.test(q.prop) && q.value !== 'none'); if (x && !/reduced-motion/.test(r.media || '')) out.push([nm(JPCss.splitSel(r.selector)[0])[0], x.value.replace(/^.*?\b([a-z][\w]*-[\w-]+)\b.*$/, '$1').split(' ')[0], `CSS ${JP.cssLine(r.line)}`, () => JP.goto('css', r.line)]); });
      p.append(h('h4', {}, 'Что уже движется'), out.length ? h('div', { class: 'rows' }, out.slice(0, 60).map(([n, t, w, go, del]) => h('div', { class: 'rowi' }, h('button', { class: 'nm', onclick: go }, n, h('small', {}, ' ', JPLang.t(t), ' ', w)), del && h('button', { class: 'mini', title: 'Убрать движение', 'aria-label': 'Убрать движение', onclick: del }, '×')))) : h('p', { class: 'hint' }, 'Пока ничего. Эффекты и бегущие строки появятся в этом списке.'));
      p.append(h('p', { class: 'hint' }, 'У посетителей, которые выключили анимации в системе, добавленное здесь движение остановится.'));
    }
  };
})();
