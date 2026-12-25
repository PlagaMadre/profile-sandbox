/* Рисунки шаблонов: маленькие схемы, на которых видно будущую раскладку. */
(function () {
  const S = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
  const R = (x, y, w, h, c, r = 1.5, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:${c};${more}"/>`;
  const P = (d, c, w = 1.5) => `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
  const UI = { panel: 'var(--ic-box)', text: 'var(--ic-line)', accent: 'var(--ic-acc)', line: 'var(--ic-line)' };

  /* Один блок Bio шириной w. Возвращает [рисунок, высота]. */
  const DRAW = {
    cover: (x, y, w, c) => [R(x, y, w, 20, c.panel) + P(`M${x + w / 2 - 12} ${y + 15}l7-8 5 5 4-4 8 7`, c.accent), 20],
    image: (x, y, w, c) => [R(x, y, w, 20, c.panel) + P(`M${x + w / 2 - 10} ${y + 15}l6-7 5 5 3-3 6 5`, c.accent), 20],
    head: (x, y, w, c) => [R(x, y, 14, 14, c.accent, 3) + R(x + 18, y + 2, w * .42, 4, c.text) + R(x + 18, y + 9, w * .28, 2.5, c.accent, 1), 14],
    title: (x, y, w, c) => [R(x, y, w * .45, 4, c.accent) + R(x, y + 7, w, 1, c.line, 0), 8],
    text: (x, y, w, c) => [[1, .92, .6].map((k, i) => R(x, y + i * 4.5, w * k, 2, c.text, 1, 'opacity:.75')).join(''), 11],
    panel: (x, y, w, c) => [R(x, y, w, 18, c.panel, 2) + R(x + 4, y + 4, w * .4, 2.5, c.accent, 1) + R(x + 4, y + 9, w - 10, 1.8, c.text, 1, 'opacity:.7') + R(x + 4, y + 12.5, w * .5, 1.8, c.text, 1, 'opacity:.7'), 18],
    tags: (x, y, w, c) => [[0, .27, .5, .76].map((k, i) => R(x + w * k, y, w * [.23, .19, .22, .24][i], 5.5, c.panel, 2.7, `stroke:${c.line};stroke-width:.6`)).join(''), 6],
    links: (x, y, w, c) => [R(x, y, w / 2 - 2, 8, c.accent, 2) + R(x + w / 2 + 2, y, w / 2 - 2, 8, c.accent, 2), 8],
    quote: (x, y, w, c) => [R(x, y, w, 12, c.panel, 2) + R(x, y, 2, 12, c.accent, 0) + R(x + 6, y + 3, w * .7, 2, c.text, 1) + R(x + 6, y + 7, w * .45, 2, c.text, 1), 12],
    rules: (x, y, w, c) => [[.7, .8, .55].map((k, i) => R(x, y + i * 5, 2.5, 2.5, c.accent, 0) + R(x + 6, y + i * 5 + .3, (w - 6) * k, 2, c.text, 1)).join(''), 13],
    spoiler: (x, y, w, c) => [R(x, y, w, 9, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + P(`M${x + 4} ${y + 2.8}l2.500 1.800-2.500 1.800`, c.accent) + R(x + 10, y + 3.5, w * .5, 2, c.text, 1), 9],
    drop: (x, y, w, c) => [R(x, y, w, 8, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x + 4, y + 3, w * .4, 2, c.text, 1) + P(`M${x + w - 8} ${y + 3}l2 2 2-2`, c.accent) + R(x, y + 10, w, 14, c.panel, 2) + R(x + 4, y + 13, w * .5, 1.8, c.text, 1) + R(x + 4, y + 18, w * .35, 1.8, c.text, 1), 24],
    stats: (x, y, w, c) => [[0, 1, 2].map(i => { const q = (w - 6) / 3, a = x + i * (q + 3); return R(a, y, q, 14, c.panel, 2) + R(a + q * .25, y + 3, q * .5, 4, c.accent, 1) + R(a + q * .2, y + 9.500, q * .6, 1.8, c.text, 1); }).join(''), 14],
    line: (x, y, w, c) => [R(x, y, w, 1.2, c.line, 0), 1.2],
    sticker: (x, y, w, c) => [`<g transform="rotate(6 ${x + w - 9} ${y + 3})">${R(x + w - 18, y, 18, 7, c.accent, 1)}</g>`, 6],
    grid: (x, y, w, c) => [[0, 1].flatMap(i => [0, 1].map(j => R(x + j * (w / 2 + 1.5), y + i * 12, w / 2 - 1.5, 10, c.panel, 2, `stroke:${c.line};stroke-width:.6`))).join(''), 22],
    row: (x, y, w, c) => [[0, 1, 2].map(i => R(x + i * (w / 3 + .7), y, w / 3 - 1.5, 16, c.panel, 2, `stroke:${c.line};stroke-width:.6`)).join(''), 16],
    gallery: (x, y, w, c) => [[0, 1].flatMap(i => [0, 1, 2].map(j => { const q = (w - 4) / 3; return R(x + j * (q + 2), y + i * 11, q, 9, i + j === 1 ? c.accent : c.panel, 1.5, `stroke:${c.line};stroke-width:.6`); })).join(''), 20],
    win: (x, y, w, c) => [R(x, y, w, 20, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x, y, w, 5, c.accent, 1.5) + R(x + 4, y + 9, w * .7, 2, c.text, 1) + R(x + 4, y + 14, w * .5, 2, c.text, 1), 20],
    window: (x, y, w, c) => [R(x, y, w * .55, 7, c.accent, 2) + R(x + w * .2, y + 9, w * .8, 13, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x + w * .2, y + 9, w * .8, 3.5, c.line, 1.5) + R(x + w * .3, y + 16, w * .5, 2, c.text, 1), 22],
    ring: (x, y, w, c) => [[0, 1, 2].map(i => R(x, y + i * 8, 7, 6.5, i ? c.panel : c.accent, 1.5, `stroke:${c.line};stroke-width:.5`) + R(x + w - 7, y + i * 8, 7, 6.5, c.panel, 1.5, `stroke:${c.line};stroke-width:.5`)).join('') + R(x + 9, y, w - 18, 22.5, c.panel, 2) + R(x + 13, y + 7, w - 26, 8.5, c.line, 1.5) + R(x + 16, y + 10.2, w - 32, 2, c.panel, 1), 23],
    tabs: (x, y, w, c) => [[0, 1, 2].map(i => R(x + i * (w / 3 + .7), y, w / 3 - 1.5, 6, i ? c.panel : c.accent, 1.5, `stroke:${c.line};stroke-width:.5`)).join('') + R(x, y + 8, w, 13, c.panel, 2) + R(x + 4, y + 11.500, w * .6, 2, c.text, 1) + R(x + 4, y + 15.500, w * .4, 2, c.text, 1), 21],
    skins: (x, y, w, c) => [[c.accent, c.panel, c.text, c.line].map((f, i) => `<circle cx="${x + w * (.14 + i * .24)}" cy="${y + 7}" r="5" style="fill:${f}${i ? '' : `;stroke:${c.text};stroke-width:1.5`}"/>`).join(''), 14],
    slides: (x, y, w, c) => [R(x + 6, y, w - 6, 15, c.line, 2, 'opacity:.4') + R(x + 3, y + 2.500, w - 6, 15, c.line, 2, 'opacity:.7') + R(x, y + 5, w - 6, 15, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + P(`M${x + w / 2 - 12} ${y + 17}l6-6 5 4 3-3 5 5`, c.accent), 20],
    around: (x, y, w, c) => [R(x + w * .34, y, w * .32, 22, c.accent, 2) + `<circle cx="${x + w / 2}" cy="${y + 8}" r="3" style="fill:${c.panel}"/>` + P(`M${x + w / 2 - 4} ${y + 19}q4-8 8 0`, c.panel, 2) + [0, 1, 2].map(i => R(x, y + i * 8, w * .28, 6, c.panel, 1.5, `stroke:${c.line};stroke-width:.6`) + R(x + w * .72, y + i * 8, w * .28, 6, c.panel, 1.5, `stroke:${c.line};stroke-width:.6`)).join(''), 22],
    reveal: (x, y, w, c) => [R(x, y, w, 7, c.accent, 2) + P(`M${x + w / 2 - 3} ${y + 9.500}l3 2.500 3-2.500`, c.text) + R(x, y + 14, w, 8, c.panel, 2, `stroke:${c.line};stroke-width:.6;stroke-dasharray:2 1.500`), 22],
    rooms: (x, y, w, c) => [R(x, y, w, 22, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x + 2, y + 3, w * .26, 1.8, c.text, 1) + R(x + 2, y + 7, w * .3, 4, c.accent, 1) + R(x + 3, y + 13, w * .22, 1.8, c.text, 1) + R(x + 3, y + 17, w * .22, 1.8, c.text, 1) + R(x + w * .38, y + 2, w * .57, 18, c.line, 1.5, 'opacity:.45'), 22],
    marquee: (x, y, w, c) => [R(x, y, w, 9, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x + 9, y + 3.500, w * .3, 2, c.text, 1) + R(x + w * .65, y + 3.500, w * .3, 2, c.text, 1) + P(`M${x + 6} ${y + 2.500}l-2.500 2 2.500 2`, c.accent), 9],
    flip: (x, y, w, c) => [R(x + w / 2 - 11, y, 15, 20, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x + w / 2 + 1, y + 3, 11, 17, c.accent, 2) + P(`M${x + w / 2 + 8} ${y}q6 1 6 6`, c.text, 1.2), 20],
    bars: (x, y, w, c) => [[.9, .55, .3].map((k, i) => R(x, y + i * 6, w, 3.500, c.panel, 1.700) + R(x, y + i * 6, w * k, 3.500, c.accent, 1.700)).join(''), 16],
    steps: (x, y, w, c) => [R(x + 2.500, y + 2, 1, 16, c.line, 0) + [0, 1, 2].map(i => R(x + .5, y + i * 7, 5, 5, c.accent, 2.500) + R(x + 10, y + i * 7 + 1.500, (w - 12) * [.8, .6, .7][i], 2, c.text, 1)).join(''), 19],
    chat: (x, y, w, c) => [R(x, y, w * .65, 8, c.panel, 3, `stroke:${c.line};stroke-width:.6`) + R(x + 4, y + 3, w * .4, 2, c.text, 1) + R(x + w * .4, y + 11, w * .6, 8, c.accent, 3), 19],
    bot: (x, y, w, c) => [R(x, y, w, 20, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(x, y, w * .36, 20, c.accent, 2) + `<circle cx="${x + w * .18}" cy="${y + 7.5}" r="3" style="fill:${c.panel}"/>` + P(`M${x + w * .18 - 4} ${y + 17}q4-8 8 0`, c.panel, 2) + R(x + w * .44, y + 4, w * .42, 2.500, c.text, 1) + R(x + w * .44, y + 9, w * .48, 1.8, c.text, 1, 'opacity:.7') + R(x + w * .44, y + 13, w * .3, 1.8, c.text, 1, 'opacity:.7'), 20],
    marks: (x, y, w, c) => [[0, 1, 2, 3].map(i => R(x + i * w / 4 + .5, y + (i ? 2 : 0), w / 4 - 1, 8, i ? c.accent : c.panel, 1.5, i ? `opacity:${1 - i * .2}` : `stroke:${c.line};stroke-width:.6`)).join('') + R(x, y + 7, w, 15, c.panel, 1.5) + P(`M${x + w / 2} ${y + 8}v13`, c.line, 1) + [0, 1].map(j => R(x + 3 + j * w / 2, y + 11, w * .32, 1.8, c.text, 1) + R(x + 3 + j * w / 2, y + 15, w * .22, 1.8, c.text, 1)).join(''), 22],
    bots: (x, y, w, c) => [[0, 1, 2].map(i => { const q = (w - 5) / 3, a = x + i * (q + 2.500); return R(a, y, q, 21, c.panel, 2, `stroke:${c.line};stroke-width:.6`) + R(a, y, q, 12, c.accent, 1.5) + `<circle cx="${a + q / 2}" cy="${y + 5}" r="2.2" style="fill:${c.panel}"/>` + R(a + 2, y + 15, q - 4, 1.8, c.text, 1); }).join(''), 21],
    col: (x, y, w, c) => [[0, 1, 2].map(i => R(x, y + i * 8, w, 6, c.panel, 2, `stroke:${c.line};stroke-width:.6`)).join(''), 22]
  };
  const HALF = /^(panel|image)$/;
  /* Заготовка баннера в её собственных цветах */
  const bio = (t, blocks) => {
    const c = { panel: t.panel, text: t.text, accent: t.accent, line: t.line }; let y = 7, body = '';
    for (let i = 0; i < blocks.length; i++) {
      const k = blocks[i], pair = HALF.test(k) && HALF.test(blocks[i + 1] || ''), w = HALF.test(k) ? 41 : 86, [a, h] = DRAW[k](7, y, w, c); body += a;
      if (pair) { body += DRAW[blocks[i + 1]](52, y, 41, c)[0]; i++; } y += h + 5;
    }
    return S(100, 104, R(0, 0, 100, 104, t.bg, 0) + body);
  };
  const block = k => { if (JPShapes.LIST[k]) return JPShapes.icon(k); if (!DRAW[k]) return ''; const w = HALF.test(k) ? 30 : 38, [a, h] = DRAW[k](0, 0, w, UI); return S(38, 24, `<g transform="translate(${(38 - w) / 2} ${Math.max(0, (24 - h) / 2)})">${a}</g>`); };

  /* Карточка бота */
  const box = R(8, 1, 40, 54, 'var(--ic-box)', 3), T = UI.text, A = UI.accent, ln = (x, y, w, o = .75) => R(x, y, w, 1.8, T, 1, `opacity:${o}`), pill = (x, y, w) => R(x, y, w, 3.5, 'none', 1.7, `stroke:${T};stroke-width:.7`);
  const pic = (x, y, w, h, r = 1.5) => R(x, y, w, h, A, r, 'opacity:.85') + `<circle cx="${x + w / 2}" cy="${y + h * .42}" r="${Math.min(w, h) * .18}" style="fill:var(--ic-box)"/><path d="M${x + w * .22} ${y + h}q${w * .28}-${h * .55} ${w * .56} 0z" style="fill:var(--ic-box)"/>`;
  const CARD = {
    '': box + ln(11, 4, 22, 1) + pic(8, 8, 40, 23, 0) + ln(11, 34, 16, .5) + ln(11, 38, 32) + ln(11, 41.500, 24) + pill(11, 47, 9) + pill(22, 47, 12),
    top: box + pic(8, 1, 40, 25, 3) + ln(11, 29, 24, 1) + ln(11, 34, 14, .5) + ln(11, 38, 32) + ln(11, 41.500, 24) + pill(11, 47, 9) + pill(22, 47, 12),
    poster: R(8, 1, 40, 54, A, 3, 'opacity:.85') + '<circle cx="28" cy="16" r="7" style="fill:var(--ic-box)"/><path d="M13 36q15-24 30 0z" style="fill:var(--ic-box)"/>' + R(8, 33, 40, 22, 'var(--ic-box)', 3) + ln(11, 37, 24, 1) + ln(11, 42, 32) + ln(11, 45.500, 26) + pill(11, 49.500, 9) + pill(22, 49.500, 12),
    row: R(1, 9, 54, 38, 'var(--ic-box)', 3) + pic(1, 9, 22, 38, 3) + ln(26, 14, 22, 1) + ln(26, 19, 12, .5) + ln(26, 24, 26) + ln(26, 27.500, 26) + ln(26, 31, 18) + pill(26, 39, 9) + pill(37, 39, 12),
    tagtop: box + pill(11, 4, 9) + pill(22, 4, 12) + pill(36, 4, 8) + pic(8, 10, 40, 23, 0) + ln(11, 36, 24, 1) + ln(11, 41, 14, .5) + ln(11, 45, 32) + ln(11, 48.5, 24),
    cover: box + pic(8, 1, 40, 28, 3) + R(8, 21, 40, 8, 'var(--ic-box)', 0, 'opacity:.7') + ln(11, 24, 26, 1) + ln(11, 33, 14, .5) + ln(11, 38, 32) + ln(11, 41.5, 24) + pill(11, 47, 9) + pill(22, 47, 12),
    reveal: R(8, 1, 40, 54, A, 3, 'opacity:.85') + '<circle cx="28" cy="16" r="7" style="fill:var(--ic-box)"/><path d="M13 36q15-24 30 0z" style="fill:var(--ic-box)"/>' + R(8, 45, 40, 10, 'var(--ic-box)', 3) + ln(11, 49, 24, 1) + R(11, 28, 34, 14, 'none', 2, `stroke:${T};stroke-width:.8;stroke-dasharray:2.5 2`) + ln(14, 32, 26, .6) + pill(14, 36, 9) + pill(25, 36, 12),
    frame: box + pic(12, 5, 32, 24, 0) + ln(17, 33, 22, 1) + ln(21, 38, 14, .5) + ln(14, 42, 28) + pill(17, 47, 9) + pill(28, 47, 11),
    visit: box + '<circle cx="17" cy="12" r="7" style="fill:' + A + '"/>' + ln(27, 8, 17, 1) + ln(27, 13, 11, .5) + ln(11, 24, 34) + ln(11, 28, 34) + ln(11, 32, 26) + pill(11, 38, 9) + pill(22, 38, 12) + pill(36, 38, 9) + ln(11, 49, 10, .5) + ln(35, 49, 10, .5),
    mini: R(8, 7, 40, 42, 'var(--ic-box)', 3) + pic(8, 7, 40, 30, 3) + ln(11, 41, 24, 1) + ln(11, 45, 14, .5),
    hover: box + pic(8, 1, 40, 28, 3) + ln(11, 32, 24, 1) + R(11, 37, 34, 14, 'none', 2, `stroke:${T};stroke-width:.8;stroke-dasharray:2.500 2`) + ln(14, 41, 26, .4) + ln(14, 45, 18, .4) + `<path d="M38 30l0 12 3-3 2.500 5 2-1-2.500-5 4 0z" style="fill:${T};stroke:var(--ic-box);stroke-width:.8"/>`
  };
  const cd = (x, y, w, h, o = 1) => R(x, y, w, h, 'var(--ic-box)', 2, `opacity:${o}`) + R(x, y, w, h * .55, A, 2, `opacity:${.85 * o}`), many = (xs, ys, w, h) => ys.map(y => xs.map(x => cd(x, y, w, h)).join('')).join('');
  const LIST = {
    '': many([3, 23, 43], [3, 25], 17, 19), grid: many([3, 18, 33, 48], [3, 25], 13, 19),
    center: many([3, 23, 43], [3], 17, 19) + many([13, 33], [25], 17, 19), auto: many([3, 33], [3, 25], 27, 19) + P('M6 47h52M9 45l-3 2 3 2M55 45l3 2-3 2', T, 1),
    rail: cd(3, 6, 20, 30) + cd(26, 6, 20, 30) + cd(49, 6, 20, 30, .45) + P('M20 43h22M38 40l4 3-4 3', T, 1.4),
    window: R(2, 2, 60, 44, 'none', 3, `stroke:${T};stroke-width:1`) + cd(6, 6, 22, 24) + cd(31, 6, 22, 24) + cd(6, 33, 22, 12, .6) + cd(31, 33, 22, 12, .6) + R(57, 6, 2, 16, T, 1),
    masonry: cd(3, 3, 17, 26) + cd(3, 32, 17, 14) + cd(23, 3, 17, 15) + cd(23, 21, 17, 25) + cd(43, 3, 17, 21) + cd(43, 27, 17, 19),
    mosaic: cd(3, 3, 37, 43) + cd(43, 3, 17, 20) + cd(43, 26, 17, 20)
  };
  /* Окно уведомлений и шапка профиля */
  const face = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${A}"/>`, frame = (r = 4, m = '') => R(2, 2, 60, 46, 'var(--ic-box)', r, m), bar3 = (f) => ln(6, 6, 20, 1) + R(2, 10, 60, .8, T, 0, 'opacity:.5') + [0, 1, 2].map(f).join('');
  const tagp = (x, y, w) => R(x, y, w, 5, T, 2.5, 'opacity:.8'), fbox = (r, m, tr, c) => R(2, 6, 60, 38, 'var(--ic-box)', r, m) + ln(7, 11, 16, 1) + [[7, 18, 14], [24, 18, 20], [47, 18, 10], [7, 27, 20], [30, 27, 12], [45, 27, 12]].map(([x, y, w]) => R(x, y, w, 6, c, tr, 'opacity:.8')).join('') + R(51, 36, 7, 5, A, tr);
  const finn = ln(8, 24, 18) + P('M37 22h7l-2.500 3v4l-2-1v-3z', A, 1.200) + ln(49, 24, 8, 1), fbar = r => R(3, 16, 58, 18, 'var(--ic-box)', r, `stroke:${T};stroke-width:1`) + finn;
  const LOOK = {
    tags: {
      '': cd(18, 2, 28, 46) + tagp(21, 32, 10) + tagp(33, 32, 10) + tagp(21, 39, 15),
      side: cd(4, 4, 26, 42) + tagp(34, 8, 14) + tagp(34, 16, 20) + tagp(34, 24, 11) + P('M36 38h16M48 34l4 4-4 4', T, 1.4),
      under: cd(18, 2, 28, 46) + R(20, 26, 24, 15, 'var(--ic-box)', 2, `stroke:${T};stroke-width:.8`) + tagp(22, 28, 9) + tagp(33, 28, 9) + tagp(22, 35, 14) + P('M52 24v14M48.500 34.500l3.500 3.500 3.500-3.500', T, 1.4),
      fan: cd(18, 2, 28, 46) + `<g transform="rotate(-24 32 34)">${tagp(24, 12, 16)}</g><g transform="rotate(0 32 34)">${tagp(24, 9, 16)}</g><g transform="rotate(24 32 34)">${tagp(24, 12, 16)}</g>` + P('M32 32v-9M29.500 25.500l2.500-2.500 2.500 2.500', 'var(--ic-box)', 1.4),
      glass: cd(18, 2, 28, 46) + R(20, 9, 24, 17, T, 2, 'opacity:.35') + tagp(23, 12, 8) + tagp(33, 12, 8) + tagp(23, 19, 14),
      ticker: cd(18, 2, 28, 46) + tagp(14, 34, 9) + tagp(25, 34, 14) + tagp(41, 34, 10) + P('M10 44h10M13 41l-3 3 3 3M44 44h10M51 41l3 3-3 3', T, 1.2),
      roll: cd(18, 2, 28, 46) + [0, 1].map(i => R(21, 30 + i * 8, 22, 6, 'none', 1, `stroke:${T};stroke-width:.8`) + P(`M21 ${33 + i * 8}h22`, T, .8)).join(''),
      fade: cd(18, 2, 28, 46) + R(21, 32, 10, 5, T, 2.5, 'opacity:.75') + R(33, 32, 10, 5, T, 2.5, 'opacity:.4') + R(21, 39, 15, 5, T, 2.5, 'opacity:.2'),
      neon: cd(18, 2, 28, 46) + [[21, 31, 10], [33, 31, 10], [21, 39, 16]].map(([x, y, w]) => R(x, y, w, 5, 'none', 2.5, `stroke:${A};stroke-width:1.400`)).join('') + P('M49 30l5-3M49 36h6M49 41l5 3', A, 1.2)
    },
    filter: { '': fbox(3, '', 1.5, T), glass: fbox(6, `stroke:${T};stroke-width:.8;fill-opacity:.55`, 2, T), paper: R(1, 5, 62, 40, T, 2) + fbox(1.5, '', 1, T), hard: R(6, 10, 57, 37, T, 0, 'opacity:.5') + fbox(0, `stroke:${T};stroke-width:1.500`, 0, T), round: fbox(10, '', 3, T), ...(() => { const page = R(2, 4, 60, 42, 'none', 2, `stroke:${T};stroke-width:.8;opacity:.6`), box = (x, y, w, h, r = 1) => R(x, y, w, h, 'var(--ic-box)', r, `stroke:${A};stroke-width:1.2`), tags = L => L.map(a => tagp(...a)).join('');
      return { right: page + box(37, 4, 25, 42) + tags([[41, 13, 14], [41, 21, 9], [52, 21, 7], [41, 29, 12], [41, 37, 8]]), left: page + box(2, 4, 25, 42) + tags([[6, 13, 14], [6, 21, 9], [17, 21, 7], [6, 29, 12], [6, 37, 8]]), sheet: page + box(2, 25, 60, 21, 5) + tags([[10, 30, 10], [23, 30, 14], [40, 30, 11], [16, 38, 12], [31, 38, 14]]), top: page + box(2, 4, 60, 17) + ln(6, 11, 9, 1) + tags([[20, 8, 10], [33, 8, 14], [50, 8, 8], [20, 14.5, 14], [37, 14.5, 9]]), cells: page + box(7, 9, 50, 32, 3) + [0, 1, 2].flatMap(i => [0, 1, 2].map(j => R(11 + j * 15, 14 + i * 8.5, 12, 5, T, 1, 'opacity:.8'))).join(''), list: page + box(19, 7, 26, 36, 3) + [0, 1, 2, 3].map(i => ln(23, 14 + i * 7.5, 14) + R(23, 18 + i * 7.5, 18, .6, T, 0, 'opacity:.5')).join(''), split: page + box(7, 10, 50, 30, 2) + R(7, 10, 15, 30, A, 1) + tags([[26, 16, 11], [40, 16, 13], [26, 24, 15], [44, 24, 9], [26, 32, 10]]), corner: page + box(33, 13, 27, 21, 2) + tags([[36, 18, 9], [47, 18, 10], [36, 26, 13]]) + R(54, 8, 5, 3, A, 1), full: R(2, 4, 60, 42, 'var(--ic-box)', 2, `stroke:${A};stroke-width:1.2`) + ln(24, 11, 16, 1) + tags([[12, 20, 10], [25, 20, 14], [42, 20, 10], [17, 28, 13], [33, 28, 14], [24, 36, 15]]) }; })() },
    notif: {
      '': frame() + bar3(i => R(6, 14 + i * 11, 6, 8, A, 1.5) + ln(16, 15 + i * 11, 34, 1) + ln(16, 19 + i * 11, 24) + (i < 2 ? R(2, 23.5 + i * 11, 60, .5, T, 0, 'opacity:.4') : '')),
      cards: frame() + bar3(i => R(5, 13 + i * 11.5, 54, 10, 'none', 2.5, `stroke:${T};stroke-width:.8`) + R(8, 14.5 + i * 11.5, 5, 7, A, 1.5) + ln(17, 15.5 + i * 11.5, 32, 1) + ln(17, 19 + i * 11.5, 22)),
      chat: frame() + bar3(i => face(8, 21 + i * 11.500, 2.6) + R(13, 13.5 + i * 11.5, 40 - i % 2 * 9, 9.5, T, 3, 'opacity:.35') + ln(16, 16 + i * 11.5, 26, 1) + ln(16, 19.500 + i * 11.5, 18)),
      line: frame() + ln(6, 6, 20, 1) + R(2, 10, 60, .8, T, 0, 'opacity:.5') + [0, 1, 2, 3, 4].map(i => face(8, 15 + i * 7, 2) + ln(13, 14 + i * 7, 28, 1) + ln(48, 14 + i * 7, 9, .5)).join(''),
      big: frame() + ln(6, 6, 20, 1) + [0, 1].map(i => R(5, 12 + i * 18, 54, 16, 'none', 2, `stroke:${T};stroke-width:.8`) + R(5, 12 + i * 18, 14, 16, A, 1.5) + ln(23, 16 + i * 18, 30, 1) + ln(23, 20 + i * 18, 24) + ln(23, 24 + i * 18, 10, .5)).join(''),
      tiles: frame() + ln(6, 6, 20, 1) + [0, 1].map(i => R(5 + i * 28, 12, 26, 33, 'none', 2, `stroke:${T};stroke-width:.8`) + R(5 + i * 28, 12, 26, 15, A, 1.5) + ln(8 + i * 28, 31, 18, 1) + ln(8 + i * 28, 35, 20) + ln(8 + i * 28, 39, 8, .5)).join(''),
      time: frame() + ln(6, 6, 20, 1) + R(9.6, 13, .9, 32, T, 0, 'opacity:.6') + [0, 1, 2].map(i => face(10, 16 + i * 11.5, 2.8) + ln(17, 14 + i * 11.5, 10, .5) + ln(17, 17.500 + i * 11.5, 34, 1) + ln(17, 21 + i * 11.5, 24)).join(''),
      ticket: frame(1) + bar3(i => R(5, 13 + i * 11.5, 54, 10, 'none', 0, `stroke:${T};stroke-width:.9;stroke-dasharray:2 1.500`) + R(7.5, 15 + i * 11.5, 6, 6, A, .5) + P(`M16.500 ${13 + i * 11.5}v10`, T, .8) + ln(20, 15.5 + i * 11.5, 30, 1) + ln(20, 19 + i * 11.5, 20)),
      neon: frame() + ln(6, 6, 20, 1) + [0, 1, 2].map(i => R(5, 12 + i * 12, 54, 10, 'none', 3, `stroke:${i ? T : A};stroke-width:${i ? .6 : 1.800}`) + face(11, 17 + i * 12, 2.6) + ln(17, 15 + i * 12, 30, 1) + ln(17, 18.500 + i * 12, 20)).join(''),
      deck: frame() + ln(6, 6, 20, 1) + [0, 1, 2].map(i => R(6, 13 + i * 10, 52, 20 - i * 1.5, 'var(--ic-box)', 3, `stroke:${T};stroke-width:.9`) + R(10, 16 + i * 10, 5, 5, A, 1) + ln(18, 17 + i * 10, 28, 1)).join(''),
      hard: R(6, 6, 57, 43, T, 0, 'opacity:.5') + R(2, 2, 57, 43, 'var(--ic-box)', 0, `stroke:${T};stroke-width:1.500`) + ln(6, 5.5, 20, 1) + R(2, 10, 57, 1.500, T, 0) + [0, 1, 2].map(i => R(6, 14 + i * 10, 6, 7, A, 0) + ln(16, 15 + i * 10, 32, 1) + ln(16, 18.500 + i * 10, 22)).join('')
    },
    btn: { '': R(4, 18, 26, 14, 'none', 3, `stroke:${T};stroke-width:1.2`) + R(34, 18, 26, 14, 'var(--ic-box)', 3), fill: R(4, 18, 26, 14, A, 3) + R(34, 18, 26, 14, 'none', 3, `stroke:${A};stroke-width:1.2`), pill: R(4, 18, 26, 14, A, 7) + R(34, 18, 26, 14, 'var(--ic-box)', 7), line: R(4, 18, 26, 14, 'none', 2, `stroke:${A};stroke-width:2`) + R(34, 18, 26, 14, 'none', 2, `stroke:${T};stroke-width:2;opacity:.6`), hard: R(6, 20, 26, 14, T, 0) + R(4, 18, 26, 14, A, 0, `stroke:${T};stroke-width:1.2`) + R(36, 20, 26, 14, T, 0) + R(34, 18, 26, 14, 'var(--ic-box)', 0, `stroke:${T};stroke-width:1.2`), neon: [4, 34].map(x => R(x - 2, 16, 30, 18, A, 5, 'opacity:.25') + R(x, 18, 26, 14, 'var(--ic-box)', 3, `stroke:${A};stroke-width:1.4`)).join(''), glass: [4, 34].map(x => R(x, 18, 26, 14, T, 5, `opacity:.3`) + P(`M${x + 5} 20h16`, T, 1)).join(''), key: R(4, 18, 26, 14, A, 3) + R(4, 29, 26, 3, T, 1.5, 'opacity:.6') + R(34, 18, 26, 14, 'var(--ic-box)', 3) + R(34, 29, 26, 3, T, 1.5, 'opacity:.6'), text: R(8, 21, 18, 4, A, 1) + R(4, 30, 26, 2, A, 0) + R(38, 21, 18, 4, T, 1) + R(34, 30, 26, 2, T, 0, 'opacity:.6') },
    find: { '': R(3, 18, 26, 13, 'none', 3, `stroke:${T};stroke-width:1`) + R(32, 18, 9, 13, 'var(--ic-box)', 3) + R(44, 18, 17, 13, 'none', 3, `stroke:${T};stroke-width:1`), pill: fbar(8), plate: fbar(3) + P('M35 17v16M45 17v16', T, .8), line: finn + P('M3 34h58', A, 2), fill: R(3, 16, 58, 18, 'var(--ic-box)', 4, `stroke:${A};stroke-width:1.600`) + ln(8, 24, 16) + ln(32, 24, 10, 1) + R(48, 19, 10, 12, A, 2.500), stick: R(3, 4, 58, 13, 'var(--ic-box)', 4, `stroke:${A};stroke-width:1.300`) + ln(8, 10, 18) + ln(44, 10, 12, 1) + [3, 23, 43].map(x => R(x, 21, 17, 26, T, 2, 'opacity:.3')).join('') },
    head: {
      '': frame(3) + R(6, 6, 14, 14, A, 1.5) + ln(23, 7, 22, 1) + ln(23, 11.500, 14, .6) + ln(23, 16, 17, .5) + R(6, 24, 52, 12, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(6, 40, 13, 5, A, 1.5) + R(21, 40, 11, 5, T, 1.5, 'opacity:.4'),
      center: frame(3) + face(32, 11, 6) + ln(21, 19.500, 22, 1) + ln(25, 23.500, 14, .6) + R(6, 28, 52, 9, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(19, 40, 13, 5, A, 1.5) + R(34, 40, 11, 5, T, 1.5, 'opacity:.4'),
      right: frame(3) + R(44, 6, 14, 14, A, 1.5) + ln(6, 7, 22, 1) + ln(6, 11.500, 14, .6) + ln(6, 16, 17, .5) + R(6, 24, 52, 12, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(6, 40, 13, 5, A, 1.5) + R(21, 40, 11, 5, T, 1.5, 'opacity:.4'),
      cover: frame(3) + R(6, 5, 52, 15, A, 1.5) + ln(6, 23, 22, 1) + ln(6, 27, 14, .6) + R(6, 31, 52, 7, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(6, 41, 13, 4.500, A, 1.5) + R(21, 41, 11, 4.500, T, 1.5, 'opacity:.4'),
      poster: frame(3) + R(6, 5, 52, 23, A, 1.5) + R(6, 17, 52, 11, 'var(--ic-box)', 1, 'opacity:.75') + ln(9, 20, 24, 1) + ln(9, 24, 14, .7) + R(6, 31, 52, 7, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(6, 41, 13, 4.500, A, 1.5) + R(21, 41, 11, 4.500, T, 1.5, 'opacity:.4'),
      two: frame(3) + R(6, 6, 16, 16, A, 1.5) + ln(6, 25, 16, 1) + ln(8, 29, 12, .6) + ln(8, 33, 12, .5) + R(6, 38, 16, 4.500, A, 1.5) + R(26, 6, 32, 38, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`),
      line: frame(3) + face(10, 11, 4) + ln(17, 8, 20, 1) + ln(17, 12.500, 11, .6) + ln(31, 12.500, 13, .6) + ln(47, 12.500, 9, .5) + R(6, 19, 52, 17, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(6, 40, 13, 5, A, 1.5) + R(21, 40, 11, 5, T, 1.5, 'opacity:.4'),
      act: frame(3) + R(6, 6, 14, 14, A, 1.5) + ln(23, 7, 22, 1) + ln(23, 11.500, 14, .6) + ln(23, 16, 17, .5) + R(6, 23, 13, 5, A, 1.5) + R(21, 23, 11, 5, T, 1.5, 'opacity:.4') + R(6, 31, 52, 14, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`),
      foot: frame(3) + R(6, 6, 52, 14, 'none', 1.5, `stroke:${T};stroke-width:.6;stroke-dasharray:2 1.500`) + R(6, 24, 11, 11, A, 1.5) + ln(20, 25, 22, 1) + ln(20, 29, 14, .6) + ln(20, 33, 17, .5) + R(6, 40, 13, 5, A, 1.5) + R(21, 40, 11, 5, T, 1.5, 'opacity:.4')
    }
  };
  /* Живые рисунки утилит: движение задают классы ux- в app.css */
  const C = (cls, x, y, w, h, r = 1.5) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`, HUES = ['#e0526e', '#3fc8bc', '#b0622f'];
  const mini = () => C('ux-bg', 1, 1, 62, 48, 4) + '<circle class="ux-ac" cx="10" cy="10" r="4.500"/>' + C('ux-ac', 17, 7, 13, 2.500, 1) + C('ux-tx', 17, 11.500, 9, 1.800, 1) + [36, 49].flatMap(x => [5, 24].map(y => C('ux-pn', x, y, 11, 16, 1.500) + C('ux-ac', x, y, 11, 8, 1.500))).join('');
  const dots = (x, y, dx, dy) => HUES.map((c, i) => `<circle cx="${x + dx * i}" cy="${y + dy * i}" r="3" style="fill:${c}"/>`).join('') + `<circle class="ux-ring" cx="${x}" cy="${y}" r="4.300" style="--ux:${dx}px;--uy:${dy}px"/>`;
  const tabsBar = k => { const b = /foil/.test(k) ? 'foil' : /neon/.test(k) ? 'neon' : /slash/.test(k) ? 'slash' : /plate/.test(k) ? 'plate' : ''; return [0, 1, 2].map(i => C('ux-tab', 4 + i * 19.500, 5, 17, 8, 2)).join('') + (b === 'neon' ? C('ux-go ux-neon', 4, 12, 17, 1.800, .9) : C('ux-go' + (b ? ' ux-' + b : ' ux-hop'), 4, 5, 17, 8, 2)); };
  const UTIL = {
    skin: k => mini() + (/flip/.test(k) ? C('ux-pn', 5, 26, 20, 10, 5) + '<circle class="ux-knob ux-ac" cx="10" cy="31" r="3.600"/>' : /names/.test(k) ? HUES.map((c, i) => `<rect x="5" y="${20 + i * 9}" width="22" height="6.500" rx="3.200" style="fill:${c}"/>`).join('') + '<rect class="ux-ring" x="3.700" y="18.700" width="24.600" height="9.100" rx="4.500" style="--ux:0px;--uy:9px"/>' : dots(8, 26, 9.500, 0)),
    spot: k => mini() + (/corner/.test(k) ? C('ux-pn ux-lift', 29, 37, 32, 10, 5) + dots(35.500, 42, 9.500, 0) : /side/.test(k) ? C('ux-pn ux-lift', 51, 10, 10, 30, 5) + dots(56, 16, 0, 9) : dots(8, 26, 9.500, 0)),
    tabs: k => C('ux-box', 1, 1, 62, 48, 4) + tabsBar(k) + '<g class="ux-p1">' + [4, 24, 44].map(x => C('ux-a', x, 17, 16, 27, 2)).join('') + '</g><g class="ux-p2">' + [18, 24, 30, 36].map((y, i) => C('ux-t', 5, y, 52 - i % 2 * 14, 2.500, 1)).join('') + '</g><g class="ux-p3">' + [0, 1, 2].map(i => C('ux-a', 5, 18 + i * 9, 6, 6, 3) + C('ux-t', 15, 20 + i * 9, 36 - i * 6, 2.500, 1)).join('') + '</g>',
    come: k => { const m = (/bio-in-(\w+)/.exec(k) || [0, 'none'])[1]; return C('ux-box', 1, 1, 62, 48, 4) + [0, 1, 2].map(i => C(i ? 'ux-tab' : 'ux-a', 4 + i * 19.500, 5, 17, 6, 2)).join('') + `<g class="ux-in ux-in-${m}">` + C('ux-a', 5, 15, 20, 29, 2) + [18, 24, 30, 36].map((y, i) => C('ux-t', 29, y, 28 - i % 2 * 9, 2.500, 1)).join('') + '</g>'; }
  };
  window.JPIcon = { util: (g, k) => S(64, 50, UTIL[g](k)), bio, block, card: k => S(56, 56, CARD[k] || CARD['']), list: k => S(64, 50, LIST[k] || LIST['']), look: (g, k) => S(64, 50, LOOK[g][k]) };
})();
