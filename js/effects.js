/* Наборы эффектов: анимации, формы, псевдоэлементы, раскрытия, списки, шаблоны карточек.
   Здесь только данные и сборка CSS. Чтобы добавить свой вариант, допишите строку в нужный список.
   Свойства --jp-* ничего не рисуют: это пометки, по которым песочница узнаёт свои настройки при повторном открытии кода. */
(function () {
  const split = s => JPCss.splitSel(s);

  /* ---------- анимации: [название, повторять?, кадры, доп. свойства] ---------- */
  const ANIM = {
    fade: ['Проявиться', 0, 'from { opacity: 0; }'],
    rise: ['Всплыть снизу', 0, 'from { opacity: 0; transform: translateY(28px); }'],
    drop: ['Упасть сверху', 0, 'from { opacity: 0; transform: translateY(-28px); }'],
    left: ['Выехать слева', 0, 'from { opacity: 0; transform: translateX(-40px); }'],
    right: ['Выехать справа', 0, 'from { opacity: 0; transform: translateX(40px); }'],
    zoom: ['Вырасти', 0, 'from { opacity: 0; transform: scale(.7); }'],
    flip: ['Перевернуться', 0, 'from { opacity: 0; transform: perspective(700px) rotateY(80deg); }'],
    blur: ['Навестись на резкость', 0, 'from { opacity: 0; filter: blur(12px); }'],
    unroll: ['Развернуться шторкой', 0, 'from { clip-path: inset(0 0 100% 0); }\n  to { clip-path: inset(0); }'],
    iris: ['Раскрыться кругом', 0, 'from { clip-path: circle(0% at 50% 50%); }\n  to { clip-path: circle(150% at 50% 50%); }'],
    tv: ['Включиться, как экран', 0, '0% { transform: scale(0, .008); filter: brightness(9); }\n  35% { transform: scale(1, .008); filter: brightness(9); }\n  70% { transform: scale(1, 1.03); filter: brightness(2.2); }\n  100% { transform: none; filter: none; }'],
    flash: ['Возникнуть из вспышки', 0, 'from { opacity: 0; filter: brightness(5) blur(16px); transform: scale(1.1); }'],
    glitch: ['Глитч', 2, '0%, 100% { clip-path: inset(0); transform: none; }\n  6% { clip-path: inset(12% 0 55% 0); transform: translateX(-8px); }\n  9% { clip-path: inset(60% 0 8% 0); transform: translateX(9px) skewX(-6deg); }\n  12% { clip-path: inset(0); transform: none; }\n  60% { transform: translateX(5px); }\n  63% { transform: none; }'],
    float: ['Парить', 1, 'to { transform: translateY(-8px); }'],
    pulse: ['Пульсировать', 1, 'to { transform: scale(1.05); }'],
    sway: ['Качаться', 1, 'from { transform: rotate(-2deg); }\n  to { transform: rotate(2deg); }'],
    glow: ['Светиться', 1, 'to { filter: drop-shadow(0 0 10px currentColor) brightness(1.15); }'],
    blink: ['Мерцать', 1, '0%, 18%, 22%, 60%, 100% { opacity: 1; }\n  20%, 62% { opacity: .35; }'],
    shake: ['Дрожать', 1, '0%, 100% { transform: translateX(0); }\n  25% { transform: translateX(-3px); }\n  75% { transform: translateX(3px); }'],
    hue: ['Менять оттенок', 2, 'to { filter: hue-rotate(360deg); }'],
    spin: ['Вращаться', 2, 'to { transform: rotate(360deg); }'],
    flow: ['Перелив фона', 1, 'from { background-position: 0% 50%; }\n  to { background-position: 100% 50%; }', { 'background-size': '300% 300%' }],
    shine: ['Пробегающий блик', 2, 'from { background-position: 150% 0; }\n  to { background-position: -150% 0; }', { 'background-size': '250% 100%' }]
  };
  const EASE = [['ease-in-out', 'плавно'], ['linear', 'ровно'], ['ease-out', 'с замедлением'], ['ease-in', 'с разгоном'], ['cubic-bezier(.2,1.6,.4,1)', 'с отскоком'], ['steps(6)', 'рывками']];
  /* Сила движения записана в имени кадров: jpa-float-16. VAR: [подпись, от, до, обычное, кадры] */
  const hold = (p, a, b) => `0% { ${a} }\n  ${100 - (p || 0)}%, 100% { ${b} }`;
  const VAR = {
    rise: ['Путь, px', 4, 200, 28, v => `from { opacity: 0; transform: translateY(${v}px); }`], drop: ['Путь, px', 4, 200, 28, v => `from { opacity: 0; transform: translateY(-${v}px); }`],
    left: ['Путь, px', 4, 300, 40, v => `from { opacity: 0; transform: translateX(-${v}px); }`], right: ['Путь, px', 4, 300, 40, v => `from { opacity: 0; transform: translateX(${v}px); }`],
    zoom: ['Начальный размер, %', 0, 200, 70, v => `from { opacity: 0; transform: scale(${v / 100}); }`], flip: ['Угол, °', 10, 180, 80, v => `from { opacity: 0; transform: perspective(700px) rotateY(${v}deg); }`],
    blur: ['Размытие, px', 1, 40, 12, v => `from { opacity: 0; filter: blur(${v}px); }`], float: ['Высота, px', 1, 60, 8, v => `to { transform: translateY(-${v}px); }`],
    pulse: ['Увеличение, %', 1, 60, 5, v => `to { transform: scale(${(100 + v) / 100}); }`], sway: ['Угол, °', 1, 45, 2, v => `from { transform: rotate(-${v}deg); }\n  to { transform: rotate(${v}deg); }`],
    glow: ['Свечение, px', 1, 50, 10, v => `to { filter: drop-shadow(0 0 ${v}px currentColor) brightness(1.15); }`], blink: ['Глубина мерцания, %', 5, 100, 65, v => `0%, 18%, 22%, 60%, 100% { opacity: 1; }\n  20%, 62% { opacity: ${(100 - v) / 100}; }`],
    shake: ['Размах, px', 1, 30, 3, v => `0%, 100% { transform: translateX(0); }\n  25% { transform: translateX(-${v}px); }\n  75% { transform: translateX(${v}px); }`], hue: ['Сдвиг оттенка, °', 10, 360, 360, v => `50% { filter: hue-rotate(${v}deg); }`],
    shine: ['Пауза между проходами, %', 0, 90, 0, v => hold(v, 'background-position: 150% 0;', 'background-position: -150% 0;')]
  };
  const parts = n => { const m = /^jpa-([a-z]+)((?:-\d+)*)$/.exec(n || ''); return m && ANIM[m[1]] ? [m[1], m[2] ? m[2].slice(1).split('-').map(Number) : []] : ['', []]; }, keyOf = n => parts(n)[0];
  const frames = n => { const [k, a] = parts(n); return k && (a.length && VAR[k] ? VAR[k][4](...a) : ANIM[k][2]); };
  const power = n => { const [k, a] = parts(n); return !VAR[k] ? null : a.length ? a[0] : VAR[k][3]; }, named = (k, v) => 'jpa-' + k + (VAR[k] && +v !== VAR[k][3] ? '-' + Math.max(0, Math.round(v)) : '');
  /* Без анимации эффектов (jpx-…): она настраивается отдельно */
  const plainAnim = v => split(v || '').filter(x => x && !/^jpx-/.test(x)).join(', ');
  const readAnim = v => { v = plainAnim(v); const m = /^(\S+) ([\d.]+)s (cubic-bezier\([^)]*\)|steps\([^)]*\)|\S+) ([\d.]+)s (\S+) (\S+) both$/.exec(v || ''); return m ? { name: m[1], dur: +m[2], ease: m[3], delay: +m[4], count: m[5], dir: m[6] } : null; };
  const makeAnim = a => `${a.name} ${a.dur}s ${a.ease} ${a.delay}s ${a.count} ${a.dir} both`;
  const newAnim = k => { const a = ANIM[k]; return { name: 'jpa-' + k, dur: a[1] ? (a[1] === 2 ? 4 : 2) : .6, ease: a[1] === 2 ? 'linear' : a[1] ? 'ease-in-out' : 'ease-out', delay: 0, count: a[1] ? 'infinite' : '1', dir: a[1] === 1 && k !== 'shake' && k !== 'blink' ? 'alternate' : 'normal' }; };
  const keyframes = (css, own) => {
    const out = [...new Set(css.match(/\bjpa-[a-z]+(?:-\d+)*/g) || [])].map(n => frames(n) && `@keyframes ${n} {\n  ${frames(n)}\n}`).filter(Boolean);
    Object.entries(own || {}).forEach(([n, b]) => (!/^jpx-/.test(n) || css.includes(n)) && out.push(`@keyframes ${n} {${b}}`)); return out.join('\n');
  };

  /* ---------- раскрытие: закрытое и открытое состояние ---------- */
  const REVEAL = {
    fade: ['Проявиться', () => ({ opacity: '0' }), () => ({ opacity: '1' })],
    height: ['Развернуться по высоте', () => ({ 'max-height': '0', opacity: '0', overflow: 'hidden' }), h => ({ 'max-height': h + 'px', opacity: '1' })],
    up: ['Выехать снизу', () => ({ opacity: '0', transform: 'translateY(24px)' }), () => ({ opacity: '1', transform: 'none' })],
    left: ['Выехать слева', () => ({ opacity: '0', transform: 'translateX(-40px)' }), () => ({ opacity: '1', transform: 'none' })],
    right: ['Выехать справа', () => ({ opacity: '0', transform: 'translateX(40px)' }), () => ({ opacity: '1', transform: 'none' })],
    down: ['Выехать сверху', () => ({ opacity: '0', transform: 'translateY(-40px)' }), () => ({ opacity: '1', transform: 'none' })],
    zoom: ['Вырасти', () => ({ opacity: '0', transform: 'scale(.8)' }), () => ({ opacity: '1', transform: 'none' })],
    iris: ['Раскрыться кругом', () => ({ 'clip-path': 'circle(0% at 50% 50%)' }), () => ({ 'clip-path': 'circle(150% at 50% 50%)' })],
    door: ['Двери лифта', () => ({ 'clip-path': 'inset(0 50% 0 50%)' }), () => ({ 'clip-path': 'inset(0 0% 0 0%)' })],
    slash: ['Косой разрез', () => ({ 'clip-path': 'polygon(0 0, 0 0, -40% 100%, -40% 100%)' }), () => ({ 'clip-path': 'polygon(0 0, 140% 0, 100% 100%, -40% 100%)' })],
    tilt: ['Откинуться из глубины', () => ({ opacity: '0', transform: 'perspective(500px) rotateX(-85deg)' }), () => ({ opacity: '1', transform: 'none' })],
    spin: ['Влететь с поворотом', () => ({ opacity: '0', transform: 'rotate(-25deg) scale(.3)' }), () => ({ opacity: '1', transform: 'none' })],
    curtain: ['Шторка', () => ({ 'clip-path': 'inset(0 0 100% 0)' }), () => ({ 'clip-path': 'inset(0)' })],
    peek: ['Показать начало, потом всё', () => ({ 'max-height': '56px', overflow: 'hidden', ...mask('linear-gradient(#000 45%, transparent)') }), h => ({ 'max-height': h + 'px', ...mask('none') })]
  };
  const REVEAL_PROPS = ['opacity', 'max-height', 'overflow', 'transform', 'clip-path', 'mask', '-webkit-mask', 'transition', '--jp-open'];
  function mask(v) { return { '-webkit-mask': v, mask: v }; }

  /* ---------- формы и вырезы: s — размер в px ---------- */
  const c = 'calc(100% - ';
  const hole = (at, s) => `radial-gradient(circle at ${at}, transparent ${s}px, #000 ${s + .5}px)`;
  const SHAPES = {
    cut4: ['Срезать все углы', s => ({ 'clip-path': `polygon(${s}px 0, ${c}${s}px) 0, 100% ${s}px, 100% ${c}${s}px), ${c}${s}px) 100%, ${s}px 100%, 0 ${c}${s}px), 0 ${s}px)` })],
    cut2: ['Срезать два угла', s => ({ 'clip-path': `polygon(${s}px 0, 100% 0, 100% ${c}${s}px), ${c}${s}px) 100%, 0 100%, 0 ${s}px)` })],
    cut1: ['Срезать один угол', s => ({ 'clip-path': `polygon(0 0, ${c}${s}px) 0, 100% ${s}px, 100% 100%, 0 100%)` })],
    step: ['Пиксельные углы', s => { const h = Math.round(s / 2); return { 'clip-path': `polygon(0 ${s}px, ${h}px ${s}px, ${h}px ${h}px, ${s}px ${h}px, ${s}px 0, ${c}${s}px) 0, ${c}${s}px) ${h}px, ${c}${h}px) ${h}px, ${c}${h}px) ${s}px, 100% ${s}px, 100% ${c}${s}px), ${c}${h}px) ${c}${s}px), ${c}${h}px) ${c}${h}px), ${c}${s}px) ${c}${h}px), ${c}${s}px) 100%, ${s}px 100%, ${s}px ${c}${h}px), ${h}px ${c}${h}px), ${h}px ${c}${s}px), 0 ${c}${s}px))` }; }],
    concave: ['Вогнутые углы', s => mask(['0 0', '100% 0', '0 100%', '100% 100%'].map(p => `${hole(p, s)} ${p} / 51% 51% no-repeat`).join(', '))],
    ticket: ['Билет: вырезы по бокам', s => mask(`${hole('0 50%', s)} 0 0 / 51% 100% no-repeat, ${hole('100% 50%', s)} 100% 0 / 51% 100% no-repeat`)],
    notch: ['Выемка сверху', s => ({ 'clip-path': `polygon(0 0, calc(50% - ${s * 2}px) 0, calc(50% - ${s}px) ${s}px, calc(50% + ${s}px) ${s}px, calc(50% + ${s * 2}px) 0, 100% 0, 100% 100%, 0 100%)` })],
    tab: ['Хвостик снизу', s => ({ 'clip-path': `polygon(0 0, 100% 0, 100% ${c}${s}px), calc(50% + ${s}px) ${c}${s}px), 50% 100%, calc(50% - ${s}px) ${c}${s}px), 0 ${c}${s}px))` })],
    scallop: ['Волна снизу', s => mask(`linear-gradient(#000 0 0) 0 0 / 100% ${c}${s}px) no-repeat, radial-gradient(circle ${s}px at 50% 0, #000 97%, transparent) 50% 100% / ${s * 2}px ${s}px repeat-x`)],
    zigzag: ['Зубцы снизу', s => mask(`conic-gradient(from -45deg at bottom, transparent, #000 1deg 89deg, transparent 90deg) 50% / ${s * 2}px 100%`)],
    slant: ['Скошенный низ', s => ({ 'clip-path': `polygon(0 0, 100% 0, 100% ${c}${s}px), 0 100%)` })],
    skew: ['Параллелограмм', s => ({ 'clip-path': `polygon(${s}px 0, 100% 0, ${c}${s}px) 100%, 0 100%)` })],
    flag: ['Флажок', s => ({ 'clip-path': `polygon(0 0, 100% 0, 100% 100%, 50% ${c}${s}px), 0 100%)` })],
    hexa: ['Шестиугольник', s => ({ 'clip-path': `polygon(${s}px 0, ${c}${s}px) 0, 100% 50%, ${c}${s}px) 100%, ${s}px 100%, 0 50%)` })],
    rhomb: ['Ромб', () => ({ 'clip-path': 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' })],
    circle: ['Круг', () => ({ 'clip-path': 'circle(50%)' })],
    arch: ['Арка', () => ({ 'border-radius': '999px 999px 8px 8px' })],
    leaf: ['Лист', s => ({ 'border-radius': `${s * 2}px 4px ${s * 2}px 4px` })],
    hole: ['Дырка по центру', s => mask(hole('50% 50%', s))]
  };
  const SHAPE_PROPS = ['clip-path', '-webkit-mask', 'mask', '--jp-shape', '--jp-path'];
  const shape = (k, s) => ({ ...Object.fromEntries(SHAPE_PROPS.map(p => [p, ''])), ...(k ? { ...SHAPES[k][1](s), '--jp-shape': `${k} ${s}` } : {}) });

  /* ---------- заготовки ::before и ::after ---------- */
  const over = { content: '""', position: 'absolute', inset: '0', 'z-index': '1', 'pointer-events': 'none' };
  const PSEUDO = {
    film: ['Затемнение снизу', { ...over, 'background-image': 'linear-gradient(0deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0) 70%)' }],
    tint: ['Цветная плёнка', { ...over, 'background-color': '#ff3d8a', opacity: '.25', 'mix-blend-mode': 'screen' }],
    frame: ['Внутренняя рамка', { ...over, inset: '6px', 'border-width': '1px', 'border-style': 'solid', 'border-color': 'currentColor', opacity: '.6' }],
    shine: ['Блик', { ...over, 'background-image': 'linear-gradient(110deg, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.4) 50%, rgba(255, 255, 255, 0) 60%)', 'background-size': '250% 100%', animation: 'jpa-shine 4s linear 0s infinite normal both' }],
    lines: ['Строки экрана', { ...over, 'background-image': 'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.3) 0px, rgba(0, 0, 0, 0.3) 1px, rgba(0, 0, 0, 0) 1px, rgba(0, 0, 0, 0) 3px)' }],
    dots: ['Точки', { ...over, 'background-image': 'radial-gradient(circle, rgba(255, 255, 255, 0.25) 1px, rgba(255, 255, 255, 0) 1.5px)', 'background-size': '10px 10px' }],
    sticker: ['Наклейка с текстом', { content: '"NEW"', position: 'absolute', top: '8px', right: '8px', 'z-index': '3', padding: '2px 8px', 'background-color': '#ffd84a', color: '#1a1400', 'font-size': '12px', 'font-weight': '700', 'border-radius': '4px', rotate: '6deg', 'pointer-events': 'none' }],
    fold: ['Загнутый уголок', { content: '""', position: 'absolute', top: '0', right: '0', width: '28px', height: '28px', 'z-index': '3', 'background-image': 'linear-gradient(225deg, rgba(0, 0, 0, 0) 50%, #ffd84a 50%)', 'pointer-events': 'none' }],
    text: ['Значок перед текстом', { content: '"✦ "' }],
    rule: ['Линия', { content: '""', display: 'block', width: '100%', height: '1px', margin: '8px 0', 'background-color': 'currentColor', opacity: '.5' }]
  };

  /* ---------- градиенты ---------- */
  const rgba = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return { hex: /^#[0-9a-f]{6}$/i.test(s) ? s : '#000000', a: s === 'transparent' ? 0 : 1 }; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return { hex: '#' + p.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join(''), a: p[3] === undefined ? 1 : p[3] }; };
  const SIDE = { 'to top': 0, 'to top right': 45, 'to right': 90, 'to bottom right': 135, 'to bottom': 180, 'to bottom left': 225, 'to left': 270, 'to top left': 315 };
  function readGrad(v) {
    const first = v && split(v)[0], m = /^(linear|radial|conic)-gradient\(([\s\S]*)\)$/.exec(first || ''); if (!m) return null;
    const p = split(m[2]), head = /^(rgb|#|transparent|hsl|color)/.test(p[0]) ? '' : p.shift(), ang = /(-?[\d.]+)deg/.exec(head);
    const stops = p.map(s => { const k = /^(rgba?\([^)]*\)|\S+)\s*(-?[\d.]+)?(%|px)?/.exec(s), q = rgba(k[1]); return { ...q, pos: k[3] === '%' || k[2] === '0' ? +k[2] : null }; });
    stops.forEach((s, i) => { if (s.pos === null || isNaN(s.pos)) s.pos = Math.round(i / Math.max(1, stops.length - 1) * 100); s.pos = Math.round(s.pos); });
    return { type: m[1], angle: Math.round(ang ? +ang[1] : head in SIDE ? SIDE[head] : m[1] === 'linear' ? 180 : 0), stops, many: split(v).length > 1 };
  }
  const makeGrad = g => { const n = parseInt, col = s => `rgba(${n(s.hex.slice(1, 3), 16)}, ${n(s.hex.slice(3, 5), 16)}, ${n(s.hex.slice(5, 7), 16)}, ${s.a})`, L = g.stops.slice().sort((a, b) => a.pos - b.pos).map(s => `${col(s)} ${s.pos}%`).join(', '); return g.type === 'linear' ? `linear-gradient(${g.angle}deg, ${L})` : g.type === 'radial' ? `radial-gradient(circle at 50% 50%, ${L})` : `conic-gradient(from ${g.angle}deg, ${L})`; };

  /* ---------- прокрутка ---------- */
  const fadeEdge = x => mask(`linear-gradient(${x ? 90 : 180}deg, transparent, #000 24px, #000 ${c}24px), transparent)`);
  /* o: {dir:'x'|'y', h, snap, bar, color, fade} -> {'': свойства, ' > *': свойства детей, '::-webkit-scrollbar': …} */
  function scroll(o, kids, grid) {
    const x = o.dir === 'x', out = { '': { '--jp-scroll': `"${Object.entries(o).map(p => p.join('=')).join('|')}"` } }, a = out[''];
    if (x) Object.assign(a, { 'overflow-x': 'auto', 'overflow-y': 'hidden' }, grid ? {} : kids ? { display: 'flex', 'flex-direction': 'row', 'flex-wrap': 'nowrap' } : { 'white-space': 'nowrap' });
    else Object.assign(a, { 'overflow-y': 'auto', 'overflow-x': 'hidden', 'max-height': o.h + 'px' });
    if (o.snap !== 'none') { a['scroll-snap-type'] = `${o.dir} ${o.snap}`; }
    if (kids) out[' > *'] = { ...(x && !grid ? { 'flex-shrink': '0' } : {}), ...(o.snap !== 'none' ? { 'scroll-snap-align': 'start' } : {}) };
    if (o.bar === 'none') { a['scrollbar-width'] = 'none'; out['::-webkit-scrollbar'] = { display: 'none' }; } else if (o.bar === 'thin') { a['scrollbar-width'] = 'thin'; a['scrollbar-color'] = `${o.color} transparent`; }
    if (+o.fade) Object.assign(a, fadeEdge(x)); return out;
  }
  const SCROLL_PROPS = ['overflow-x', 'overflow-y', 'max-height', 'white-space', 'scroll-snap-type', 'scrollbar-width', 'scrollbar-color', 'mask', '-webkit-mask', '--jp-scroll'];
  const meta = v => v ? Object.fromEntries(v.replace(/^"|"$/g, '').split('|').map(p => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; })) : null;

  /* ---------- список ботов ---------- */
  const LIST = {
    grid: ['Сетка', 'cols gap rowgap equal'], center: ['Последний ряд по центру', 'cols gap rowgap equal'], auto: ['Сетка по ширине', 'w gap rowgap equal'], rail: ['Лента вбок', 'w rows gap snap bar color fade'], window: ['Окно с прокруткой вниз', 'cols h gap snap bar color fade'],
    masonry: ['Кладка', 'cols gap'], mosaic: ['Первая крупная', 'cols gap']
  };
  const LIST_DEF = { mode: 'grid', cols: 3, w: 230, rows: 1, h: 700, gap: 12, rowgap: 12, equal: 1, snap: 'proximity', bar: 'thin', color: '#8a7fb0', fade: 0 };
  const LS = '.pp-cc-list-container', WR = '.pp-cc-wrapper';
  function list(o, wide) {
    const col = `repeat(${o.cols}, minmax(0, 1fr))`, neutral = wide ? { display: 'grid', 'grid-auto-flow': 'row', 'grid-template-rows': 'none', 'grid-auto-columns': 'auto', 'max-height': 'none', overflow: 'visible', columns: 'auto', padding: '0', 'scroll-snap-type': 'none', ...mask('none') } : { display: 'grid' };
    const a = { '--jp-list': `"${Object.entries(o).map(p => p.join('=')).join('|')}"`, ...neutral }, w = wide ? { margin: '0', 'min-width': '0' } : {}, first = wide ? { 'grid-column': 'auto', 'grid-row': 'auto' } : {}, out = { [LS]: a, [WR]: w, [WR + ':nth-child(1)']: first };
    const sc = dir => { a.overflow = dir === 'x' ? 'auto hidden' : 'hidden auto'; a.padding = '4px 14px 14px 4px'; if (o.snap !== 'none') { a['scroll-snap-type'] = `${dir} ${o.snap}`; w['scroll-snap-align'] = 'start'; } if (o.bar === 'none') { a['scrollbar-width'] = 'none'; out[LS + '::-webkit-scrollbar'] = { display: 'none' }; } else if (o.bar === 'thin') { a['scrollbar-width'] = 'thin'; a['scrollbar-color'] = `${o.color} transparent`; } if (+o.fade) Object.assign(a, fadeEdge(dir === 'x')); };
    a.gap = o.mode === 'grid' || o.mode === 'auto' ? `${o.rowgap}px ${o.gap}px` : o.gap + 'px';
    if (o.mode === 'grid' || o.mode === 'auto') { a['grid-template-columns'] = o.mode === 'grid' ? col : `repeat(auto-fill, minmax(min(100%, ${o.w}px), 1fr))`; a['align-items'] = +o.equal ? 'stretch' : 'start'; w['min-width'] = '0'; }
    if (o.mode === 'center') { Object.assign(a, { display: 'flex', 'flex-flow': 'row wrap', 'justify-content': 'center', 'align-items': +o.equal ? 'stretch' : 'flex-start', gap: `${o.rowgap}px ${o.gap}px` }); Object.assign(w, { flex: '0 0 auto', width: `max((100% - ${o.gap * (o.cols - 1)}px) / ${o.cols} - 0.02px, min(${o.cols > 1 ? 160 : 0}px, (100% - ${o.gap}px) / 2 - 0.02px))`, 'min-width': '0', 'box-sizing': 'border-box' }); } else if (wide) { w.width = 'auto'; }
    if (o.mode === 'rail') { Object.assign(a, { 'grid-auto-flow': 'column', 'grid-template-columns': 'none', 'grid-template-rows': `repeat(${o.rows}, auto)`, 'grid-auto-columns': `min(${o.w}px, 85%)` }); sc('x'); }
    if (o.mode === 'window') { a['grid-template-columns'] = col; a['max-height'] = o.h + 'px'; w['min-width'] = '0'; sc('y'); }
    if (o.mode === 'masonry') { Object.assign(a, { display: 'block', columns: String(o.cols), 'column-gap': o.gap + 'px' }); delete a.gap; Object.assign(w, { 'break-inside': 'avoid', margin: `0 0 ${o.gap}px`, 'min-width': '0' }); }
    if (o.mode === 'mosaic') { a['grid-template-columns'] = col; w['min-width'] = '0'; Object.assign(first, { 'grid-column': `span ${Math.min(2, o.cols)}`, 'grid-row': 'span 2' }); out[WR + ':nth-child(1) .profile-character-card-avatar-aspect-ratio'] = { 'min-height': '55%' }; }
    return out;
  }
  const LIST_PROPS = { [LS]: ['--jp-list', 'display', 'flex-flow', 'justify-content', 'grid-auto-flow', 'grid-template-columns', 'grid-template-rows', 'grid-auto-columns', 'max-height', 'overflow', 'columns', 'column-gap', 'gap', 'padding', 'align-items', 'scroll-snap-type', 'scrollbar-width', 'scrollbar-color', 'mask', '-webkit-mask'], [LS + '::-webkit-scrollbar']: ['display'], [WR]: ['scroll-snap-align', 'break-inside', 'margin', 'min-width', 'flex', 'width', 'box-sizing'], [WR + ':nth-child(1)']: ['grid-column', 'grid-row'], [WR + ':nth-child(1) .profile-character-card-avatar-aspect-ratio']: ['min-height'] };

  /* ---------- части карточки и шаблоны расположения ---------- */
  const P = { stack: '.profile-character-card-stack', link: '.profile-character-card-stack-link-component', name: '.profile-character-card-stack-link-component-box', stats: '.profile-character-card-stats-box', pic: '.profile-character-card-avatar-aspect-ratio', author: '.profile-character-card-creator-name-link', desc: '.profile-character-card-description-box', star: '.pp-cc-star-line', tags: '.pp-cc-tags', tokens: '.profile-character-card-box' };
  const open = { [P.link]: { display: 'contents' }, [P.stats]: { top: '0', right: '0' } }, hide = { display: 'none' };
  const order = (...k) => Object.fromEntries(k.map((x, i) => [P[x], { order: String(i + 1) }]));
  const merge = (...L) => { const r = {}; L.forEach(m => Object.entries(m).forEach(([s, d]) => r[s] = { ...r[s], ...d })); return r; };
  const top = merge(open, order('pic', 'name', 'author', 'desc', 'star', 'tags', 'tokens'));
  const front = { position: 'relative', 'z-index': '2' };
  const TPL = {
    top: ['Картинка сверху', top],
    poster: ['Постер: текст на картинке', merge(open, { [P.stack]: { 'min-height': '430px', 'justify-content': 'flex-end', 'padding-bottom': '18px' }, [P.stats]: { 'z-index': '3' }, [P.pic]: { position: 'absolute', inset: '0', height: '100%' }, [P.pic + '::after']: { ...PSEUDO.film[1] }, [P.name]: front, [P.author]: front, [P.desc]: { ...front, 'max-height': '84px', overflow: 'hidden' }, [P.star]: hide, [P.tags]: front, [P.tokens]: { 'z-index': '2' } })],
    row: ['Картинка сбоку', merge(open, { [P.stack]: { display: 'grid', 'grid-template-columns': '40% minmax(0, 1fr)', 'grid-template-rows': 'repeat(5, auto) 1fr', gap: '4px 10px', 'padding-bottom': '18px' }, [P.pic]: { 'grid-column': '1', 'grid-row': '1 / span 6', 'min-height': '100%', 'margin-bottom': '-18px' }, [P.name]: { 'grid-column': '2', 'padding-right': '46px' }, [P.author]: { 'grid-column': '2' }, [P.desc]: { 'grid-column': '2' }, [P.star]: hide, [P.tags]: { 'grid-column': '2', overflow: 'hidden' } })],
    mini: ['Только картинка и имя', merge(top, { [P.desc]: hide, [P.star]: hide, [P.tags]: hide, [P.tokens]: hide, [P.author]: { 'margin-bottom': '10px' } })],
    hover: ['Описание при наведении', merge(top, { [P.desc]: { 'max-height': '0', opacity: '0', overflow: 'hidden', transition: 'all 0.4s ease', '--jp-open': 'height card 300 0.4' }, ['.pp-cc-wrapper:hover ' + P.desc]: { 'max-height': '300px', opacity: '1' }, [P.star]: hide })]
  };

  window.JPFx = { ANIM, VAR, hold, keyOf, power, named, EASE, readAnim, makeAnim, newAnim, keyframes, REVEAL, REVEAL_PROPS, plainAnim, SHAPES, SHAPE_PROPS, shape, PSEUDO, readGrad, makeGrad, scroll, SCROLL_PROPS, meta, LIST, LIST_DEF, LIST_PROPS, list, P, TPL };
})();
