/* Место шапки сайта: сверху, снизу, слева, справа. Окна шапки открываются в сторону страницы.
   Работает от 768px: на телефоне у сайта внизу своё меню, поэтому шапка остаётся сверху. */
(function () {
  const W = '#root > :has(> .pp-top-bar-outer)', T = '#root .pp-top-bar', MENU = 'html body :has(> .pp-top-bar-app-menu-list)';
  const LIST = 'html body .pp-top-bar-app-menu-list.pp-top-bar-app-menu-list';
  const SIZE = { slim: 72, wide: 232 };
  const rule = (s, d) => `  ${s} {\n${Object.entries(d).map(([p, v]) => `    ${p}: ${v}${p.startsWith('--') ? '' : ' !important'};`).join('\n')}\n  }`;
  const wrap = L => `@media (min-width: 768px) {\n${L.map(([s, d]) => rule(s, d)).join('\n')}\n}`;
  const menu = o => [MENU, { position: 'fixed', inset: 'auto', margin: '0', transform: 'none', ...o }];

  const bottom = () => [
    [W, { display: 'flex', 'flex-direction': 'column', 'min-height': '100vh' }],
    [`${W} > main`, { flex: '1 0 auto' }],
    [`${T}-outer`, { '--jp-head': 'bottom slim', order: '99', position: 'sticky', top: 'auto', bottom: '0' }],
    [T, { 'box-shadow': '0 -4px 6px -1px #0000001a, 0 -2px 4px -2px #0000001a' }],
    [`${T}-notifications-popover`, { top: 'auto', bottom: 'calc(100% + 8px)' }],
    [`${T}-notifications-list`, { 'max-height': 'min(450px, calc(100vh - 180px))' }],
    menu({ bottom: '64px', right: '48px' })
  ];
  const side = (at, size) => {
    const left = at === 'left', w = SIZE[size], slim = size === 'slim', near = left ? 'left' : 'right', far = left ? 'right' : 'left', page = `minmax(0, 1fr)`;
    return [
      [W, { display: 'grid', 'grid-template-columns': left ? `${w}px ${page}` : `${page} ${w}px`, 'grid-template-rows': '1fr auto', 'min-height': '100vh' }],
      [`${W} > *`, { 'grid-column': left ? '2' : '1', 'min-width': '0' }],
      [`${W} > .pp-top-bar-outer`, { '--jp-head': `${at} ${size}`, 'grid-column': left ? '1' : '2', 'grid-row': '1 / span 2', position: 'sticky', top: '0', height: '100vh' }],
      [T, { display: 'flex', 'flex-direction': 'column', 'align-items': slim ? 'center' : 'stretch', 'justify-content': 'flex-start', gap: '16px', width: '100%', height: '100%', padding: slim ? '12px 0' : '16px', 'box-shadow': `${left ? 4 : -4}px 0 6px -1px #0000001a, ${left ? 2 : -2}px 0 4px -2px #0000001a` }],
      [`${T}-left`, { 'flex-direction': 'column', 'align-items': slim ? 'center' : 'stretch', gap: '12px' }],
      [`${T}-tabs`, slim ? { 'flex-direction': 'column', width: '60px', height: 'auto', padding: '2px' } : { width: '100%' }],
      [`${T}-tabs > a`, slim ? { width: '100%', padding: '0', 'font-size': '12px' } : { flex: '1' }],
      [`${T}-tabs > [class*="_pill_"]`, { display: 'none' }],
      ['#root .profile-top-bar-search-wrapper', { flex: 'none', width: slim ? '40px' : '100%', 'min-width': '0' }],
      ['#root .pp-top-bar-search-box', { width: '100%', 'min-width': '0' }],
      ...(slim ? [
        [`${T}-search-form`, { display: 'flex', 'flex-direction': 'column' }],
        [`${T}-search-form form`, { position: 'relative', 'z-index': '5', flex: 'none', width: '40px', height: '36px' }],
        [`${T}-search-input-group`, { position: 'absolute', top: '0', [near]: '0', [far]: 'auto', width: '40px', overflow: 'hidden', 'border-radius': '12px', transition: 'width .2s' }],
        [`${T}-search-input-group:hover, ${T}-search-input-group:focus-within`, { width: '320px', background: '#2b2d31' }],
        [`${T}-search`, { 'min-width': '0', 'padding-right': '0' }],
        [`${T}-search-right`, { display: 'none' }],
        [`${T}-create-char`, { width: '40px', height: '40px', padding: '0', 'font-size': '0' }],
        [`${T}-create-char > svg`, { display: 'block', width: '18px', height: '18px' }],
        [`${T}-create-char > span`, { display: 'none' }]
      ] : [[`${T}-create-char`, { flex: '1 0 100%', height: '36px' }]]),
      [`${T}-right`, { position: 'static', 'justify-self': 'auto', 'margin-top': 'auto', width: slim ? 'auto' : '100%' }],
      [`${T}-right > *`, slim ? { position: 'static', 'flex-direction': 'column', gap: '12px' } : { position: 'static', 'flex-wrap': 'wrap', 'justify-content': 'space-between', gap: '12px', width: '100%' }],
      [`${T}-notifications`, { position: 'static' }],
      [`${T}-notifications-popover`, { top: 'auto', bottom: '12px', [near]: 'calc(100% + 8px)', [far]: 'auto' }],
      [`${T}-notifications-list`, { 'max-height': 'min(450px, calc(100vh - 140px))' }],
      ...(slim ? [menu({ bottom: '12px', [near]: `${w + 8}px` })] : [
        /* широкая шапка: меню пользователя видно сразу, между поиском и кнопкой Create */
        menu({ display: 'block', visibility: 'visible', top: '166px', bottom: '124px', [near]: '16px', width: `${w - 32}px`, 'min-width': '0', 'z-index': '3001', 'pointer-events': 'none' }),
        [LIST, { display: 'block', visibility: 'visible', opacity: '1', transform: 'none', 'pointer-events': 'auto', width: '100%', 'min-width': '0', 'max-height': '100%', 'overflow-x': 'hidden', 'overflow-y': 'auto', 'scrollbar-width': 'thin', background: 'transparent', border: '0', 'border-radius': '0', 'box-shadow': 'none' }],
        [`${LIST} hr`, { display: 'none' }],
        [`${LIST} .pp-top-bar-app-menu-list-item`, { width: '100%', height: 'auto', 'min-height': '0', padding: '9px 12px', gap: '12px', 'font-size': '16px', 'line-height': '22px', 'border-radius': '8px', 'white-space': 'nowrap' }]
      ])
    ];
  };
  /* ---------- радиальное меню ----------
     Шапка свёрнута в кружок с логотипом. Раскрывается от наведения, от клавиатуры (focus-visible) и пока открыто окно, которое из неё вызвали; щелчок мышью её не держит.
     Сама шапка сжата в точку у места кружка (origin), всё остальное отсчитывается от неё. Где мыши нет и у гостей остаётся обычная шапка */
  const SPOTS = [['c', 'По центру'], ['tl', 'Слева сверху'], ['tr', 'Справа сверху'], ['bl', 'Слева снизу'], ['br', 'Справа снизу']];
  const PARTS = ['.pp-top-bar-tabs a:first-of-type', '.pp-top-bar-tabs a:last-of-type', '.pp-top-bar-create-char', '.pp-top-bar-notifications', '.pp-top-bar-app-menu'];
  const cute = () => /Ready-made profile: Hypercute/.test(JP.S.css) && JPCute.ring;
  const solid = v => { const c = v && JPFlat.read(String(v)); return c && c.a > .3 ? JPFlat.hexOf(c) : ''; }, blend = (a, b, k) => { const x = JPFlat.read(a), y = JPFlat.read(b); return JPFlat.hexOf({ r: x.r + (y.r - x.r) * k, g: x.g + (y.g - x.g) * k, b: x.b + (y.b - x.b) * k }); };
  /* Цвета: свои, потом палитра страницы, потом цвета профиля, потом цвета сайта */
  const tones = h => { const S = JP.S, p = S.pal ? S.pal.c : S.theme || {}; return { c: solid(h.c) || solid(p.panel) || '#2b2d33', a: solid(h.a) || solid(p.accent) || '#f786f4' }; };
  const plain = h => {
    const { c, a } = tones(h), q = JPFlat.read(c), dark = q.r * .299 + q.g * .587 + q.b * .114 < 140, ink = dark ? '#ffffff' : '#1d1d22', skin = `color: ${ink} !important; background: radial-gradient(circle at 34% 24%, ${blend(c, '#ffffff', dark ? .2 : .7)}, ${c} 62%) !important; border: 2px solid ${a} !important; box-shadow: 0 6px 18px #00000059 !important;`;
    return { paint: Array(5).fill(skin), hub: skin, halo: [c + 'e6', c + '99', c + '00'], faces: ['⌂', '♥', '+'], face: `font: 700 20px/1 system-ui, sans-serif !important; color: ${blend(a, ink, .15)} !important;`, dot: a, seek: `color: ${ink} !important; background: ${c} !important; border: 2px solid ${a} !important; border-radius: 18px !important;`, ink, hover: `border-color: ${ink} !important; box-shadow: 0 0 0 4px ${a}66, 0 8px 22px #00000066 !important;` };
  };
  const ring = h => {
    const o = cute() || plain(h), at = SPOTS.some(x => x[0] === h.spot) ? h.spot : 'c', mid = at === 'c', R = mid ? 142 : 232, sx = /r/.test(at) ? -1 : 1, sy = /b/.test(at) ? -1 : 1, low = sy < 0;
    const MEMBER = ':has(.pp-top-bar-notifications):not(:has(.pp-top-bar-auth-buttons:not([hidden])))', RAW = '.pp-top-bar-inner' + MEMBER, BAR = '#root ' + RAW, SOFT = `#root :where(${RAW})`, SHUT = `${BAR}:not(:hover):not(:has(:focus-visible)):not(:has([aria-expanded="true"]))`;
    const HX = mid ? 0 : 46 * sx, HY = mid ? 38 : 46 * sy, D = [84, 84, 94, 80, 80], A = mid ? [170, 130, 90, 50, 10] : [90, 67.5, 45, 22.5, 0], POPW = 400;
    const place = A.map((g, i) => { const x = Math.round(R * Math.cos(g * Math.PI / 180)) * (mid ? 1 : sx), y = Math.round(R * Math.sin(g * Math.PI / 180)) * sy; return { x, y, l: HX + x - D[i] / 2, t: HY + y - D[i] / 2 }; }), bell = place[3];
    const box = (d, rest) => `position: absolute !important; ${rest} display: flex !important; align-items: center; justify-content: center; box-sizing: border-box; width: ${d}px !important; min-width: 0 !important; height: ${d}px !important; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; pointer-events: auto;`;
    const petals = PARTS.map((q, i) => `  ${BAR} ${q} { ${box(D[i], `z-index: 2; left: ${place[i].l}px !important; top: ${place[i].t}px !important; right: auto !important; bottom: auto !important;`)} flex-direction: column; gap: 2px; font-size: 14px !important; line-height: 1.1 !important; text-align: center; white-space: normal !important; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1) ${(i * .035).toFixed(3)}s, opacity .2s, filter .2s, box-shadow .2s !important; }
  ${SOFT} ${q} { ${o.paint[i]} }
  ${SHUT} ${q} { opacity: 0; pointer-events: none; transform: translate(${-place[i].x}px, ${-place[i].y}px) scale(.2); }`).join('\n');
    /* Подложка: по центру круг, в углу четверть круга, чтобы ничего не выходило за край страницы */
    const Q = 350, halo = mid ? `left: -200px; top: ${HY - 200}px; width: 400px; height: 400px; background: radial-gradient(circle, ${o.halo[0]} 34%, ${o.halo[1]} 52%, ${o.halo[2]} 70%); border-radius: 50%;` : `left: ${sx > 0 ? 0 : -Q}px; top: ${low ? -Q : 0}px; width: ${Q}px; height: ${Q}px; background: radial-gradient(circle at ${sx > 0 ? 46 : Q - 46}px ${low ? Q - 46 : 46}px, ${o.halo[0]} 58%, ${o.halo[1]} 72%, ${o.halo[2]} 98%); border-radius: ${{ tl: '0 0 100% 0', tr: '0 0 0 100%', bl: '0 100% 0 0', br: '100% 0 0 0' }[at]};`.replace('circle at', `circle ${Q - 46}px at`);
    const SW = mid ? 300 : 250, seek = mid ? { l: -150, t: HY + 197 } : { l: sx > 0 ? HX + R + 50 : HX - R - 50 - SW, t: HY - 18 };
    /* Окно уведомлений: по центру под кругом, в углу сбоку от него */
    const pop = mid ? { l: -POPW / 2, t: HY + 196 } : { l: sx > 0 ? HX + R + 50 : HX - R - 50 - POPW, t: 80 }, px = pop.l - bell.l - 3, py = low ? D[3] - 6 + bell.t + 80 : pop.t - bell.t - 3;
    const origin = low ? `position: fixed !important; inset: auto auto 0 ${sx > 0 ? '0' : '100%'} !important; height: 0 !important; margin: 0 !important;` : `position: relative !important; margin: 0 0 0 ${mid ? '50%' : sx > 0 ? '0' : '100%'} !important;`;
    return `/* Компьютер: шапка сайта свёрнута в кружок с логотипом и раскрывается веером. Кнопки прячутся прозрачностью, чтобы до них доходила клавиша Tab */
@media (hover: hover) and (min-width: 769px) {
  #root .pp-top-bar-outer${MEMBER} { pointer-events: none; background: none !important; border: 0 !important; box-shadow: none !important; }
  ${BAR} { ${origin} display: block !important; width: 0 !important; min-width: 0 !important; max-width: none !important; padding: 0 !important; overflow: visible !important; background: none !important; border: 0 !important; box-shadow: none !important; backdrop-filter: none !important; }
  ${BAR} .pp-top-bar-left, ${BAR} .pp-top-bar-right, ${BAR} .pp-top-bar-right > div:not([data-jp-pop]), ${BAR} .pp-top-bar-tabs { position: static !important; display: block !important; width: auto !important; height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: none !important; border: 0 !important; box-shadow: none !important; }
  ${BAR} .pp-top-bar-tabs > span { display: none !important; }
  /* Подложка держит меню открытым, пока мышь идёт между кружками */
  ${BAR}::before { content: ""; position: absolute; ${halo} pointer-events: auto; transition: opacity .2s, visibility .2s; }
  ${SHUT}::before { opacity: 0; visibility: hidden; pointer-events: none; }
  ${BAR} .profile-top-bar-logo-box { ${box(70, `z-index: 3; left: ${HX - 35}px; top: ${HY - 35}px;`)}${o.idle ? ' animation: ring-hub 4s ease-in-out infinite;' : ''} }
  ${SOFT} .profile-top-bar-logo-box { ${o.hub} }
  /* Непрочитанное видно и на свёрнутом меню */
  ${BAR}:has(.pp-top-bar-notifications-badge:not([hidden])) .profile-top-bar-logo-box::after { content: ""; position: absolute; right: 3px; top: 5px; width: 13px; height: 13px; background: ${o.dot}; border: 2px solid #ffffff; border-radius: 50%; }
${petals}
  /* Знаки на кнопках */
  ${BAR} .pp-top-bar-tabs a::before, ${BAR} .pp-top-bar-create-char::before { position: static !important; display: block !important; width: auto !important; height: auto !important; ${o.face} background: none !important; opacity: 1 !important; transform: none !important; animation: none !important; }
  ${BAR} .pp-top-bar-create-char::after { display: none !important; }
  ${BAR} .pp-top-bar-tabs a:first-of-type::before { content: "${o.faces[0]}" !important; }
  ${BAR} .pp-top-bar-tabs a:last-of-type::before { content: "${o.faces[1]}" !important; }
  ${BAR} .pp-top-bar-create-char::before { content: "${o.faces[2]}" !important; }
  ${SOFT} .pp-top-bar-create-char * { color: inherit !important; }
  ${BAR} .pp-top-bar-create-char svg { display: none !important; }
  ${BAR} .pp-top-bar-create-char span { width: 76px !important; height: auto !important; font-size: 13px !important; line-height: 1.1 !important; white-space: normal !important; }
  ${BAR} .pp-top-bar-app-menu > span { flex: none !important; }
  ${BAR} .pp-top-bar-app-menu .chakra-avatar { width: 52px !important; height: 52px !important; }
  ${BAR} .pp-top-bar-app-menu .chakra-avatar, ${BAR} .pp-top-bar-app-menu img { border-radius: 50% !important; }
  ${BAR} .pp-top-bar-notifications-button { width: 100% !important; height: 100% !important; color: inherit !important; background: none !important; border: 0 !important; box-shadow: none !important; }
  ${SOFT} .pp-top-bar-notifications-icon { color: inherit !important; }
  ${BAR} .pp-top-bar-notifications-button svg { width: 28px !important; height: 28px !important; }
  ${BAR} .pp-top-bar-notifications-badge { top: 8px !important; right: 6px !important; }
  ${PARTS.map(q => `${BAR} ${q}:hover`).join(', ')} { filter: brightness(1.06) saturate(1.15); ${o.hover || ''} }
  ${BAR} .profile-top-bar-search-wrapper { position: absolute !important; z-index: 2; left: ${seek.l}px; top: ${seek.t}px; width: ${SW}px !important; min-width: 0 !important; max-width: none !important; margin: 0 !important; pointer-events: auto; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1) .1s, opacity .2s; }
  ${BAR} .profile-top-bar-search-box, ${BAR} .pp-top-bar-search-form { width: 100% !important; max-width: none !important; }
${o.seek ? `  ${SOFT} .pp-top-bar-search { ${o.seek} }\n  ${SOFT} :is(.pp-top-bar-search input, .pp-top-bar-search-icon, .pp-top-bar-search-icon *, .pp-top-bar-search-shortcut) { color: ${o.ink} !important; }\n` : ''}  ${SHUT} .profile-top-bar-search-wrapper { opacity: 0; pointer-events: none; transform: translate(${mid ? 0 : HX - seek.l - SW / 2}px, ${mid ? -190 : 0}px) scale(.2); }
  /* Окно уведомлений открывается рядом с веером */
  ${BAR} .pp-top-bar-notifications-popover { left: ${px}px !important; right: auto !important; ${low ? `top: auto !important; bottom: ${py}px` : `top: ${py}px !important; bottom: auto`} !important; width: ${POPW}px !important; }
  ${BAR} .pp-top-bar-notifications-list { max-height: calc(100vh - ${mid ? 350 : 220}px) !important; }
}${mid && o.shift ? `\n@media (hover: hover) and (min-width: 1025px) {\n  ${BAR} { margin-left: ${o.shift} !important; }\n}` : ''}${o.idle ? '\n@keyframes ring-hub { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(3px) scale(1.04, .97); } }' : ''}
@media (prefers-reduced-motion: reduce) { ${BAR} .profile-top-bar-logo-box { animation: none; } ${[...PARTS, '.profile-top-bar-search-wrapper'].map(q => `${BAR} ${q}`).join(', ')} { transition: none !important; } }`;
  };
  window.JPHead = {
    SPOTS, tones, own: () => !!cute(),
    SIDES: [['top', 'Сверху'], ['bottom', 'Снизу'], ['left', 'Слева'], ['right', 'Справа']],
    css: h => !h || h.at === 'top' ? '' : h.at === 'ring' ? ring(h) : wrap(h.at === 'bottom' ? bottom() : side(h.at, SIZE[h.size] ? h.size : 'slim')),
    read: css => { const m = /--jp-head:\s*(bottom|left|right)\s+(slim|wide)/.exec(css); return m ? { at: m[1], size: m[2] } : null; }
  };
})();
