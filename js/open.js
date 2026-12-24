/* Открытие и закрытие вложенных блоков: «Кнопка с содержимым», «Чат-список», вкладки с плашкой и слайды.
   Всё держится на details и классах-настройках, поэтому работает на сайте без скриптов.
   Содержимое лежит рядом с details, а не внутри: так его можно плавно не только открыть, но и закрыть. */
(function () {
  const B = 'var(--bio-radius)', LINE = '1px solid var(--bio-line)', { BLOCKS } = JPBanner, { MOD, SET, MORE, NAMES } = JPBlocks;
  const room = (t, s, on) => `<details class="bio-room" name="bio-rooms-1"${on ? ' open' : ''}><summary>${t}</summary><div class="bio-room-body">${s}</div></details>`;
  const group = (t, L, on) => `<div class="bio-room-group"><details class="bio-room-dir"${on ? ' open' : ''}><summary>${t}</summary></details><div class="bio-room-list">${L}</div></div>`;
  const wrapped = (key, body, cls = '') => `<div class="bio-reveal${cls}"><details class="bio-reveal-key"><summary>${key}</summary></details><div class="bio-reveal-body"><div class="bio-reveal-in">${body}</div></div></div>`;
  const text = s => `<div class="bio-text">${s}</div>`;

  Object.assign(BLOCKS, {
    reveal: ['Кнопка с содержимым', wrapped('Open me', text('This part slides out and hides again.')),
      `.bio-reveal { --bio-time: .4s; position: relative; }
.bio-reveal-key > summary { padding: 10px 14px; list-style: none; cursor: pointer; text-align: center; font-weight: 700; color: var(--bio-bg); background: var(--bio-accent); border-radius: ${B}; }
.bio-reveal-key > summary::-webkit-details-marker { display: none; }
.bio-reveal-body { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows var(--bio-time), visibility var(--bio-time); }
.bio-reveal-in { min-width: 0; min-height: 0; overflow: hidden; transition: transform var(--bio-time), opacity var(--bio-time), clip-path var(--bio-time); }
.bio-reveal-in > * { margin-top: 10px; }
.bio-reveal > .bio-reveal-key[open] + .bio-reveal-body { grid-template-rows: 1fr; visibility: visible; }
.bio-reveal > .bio-reveal-key[open] + .bio-reveal-body > .bio-reveal-in { opacity: 1; transform: none; }`],
    rooms: ['Чат-список', `<div class="bio-rooms">${group('Channels', room('# about-me', text('Hi! Tell people who you are.'), 1) + room('# news', text('A new bot is live.')) + room('# rules', text('Please ask before you translate my bots.')), 1)}${group('Direct messages', room('Best friend', text('Are your requests open?')) + room('Secret admirer', text('I read every bot of yours.')))}</div>`,
      `.bio-rooms { position: relative; box-sizing: border-box; min-height: 300px; padding: 10px; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }
.bio-room-group { width: 34%; }
.bio-room-dir > summary, .bio-room > summary { box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; list-style: none; cursor: pointer; font-size: 14px; }
.bio-room-dir > summary::-webkit-details-marker, .bio-room > summary::-webkit-details-marker { display: none; }
.bio-room-dir > summary { padding: 8px 6px; font-weight: 700; }
.bio-room-dir > summary::before { content: ""; display: inline-block; width: 6px; height: 6px; margin: 0 10px 2px 2px; border: solid; border-width: 0 2px 2px 0; transform: rotate(-45deg); transition: transform .3s; }
.bio-room-dir[open] > summary::before { transform: rotate(45deg); }
.bio-room > summary { height: 34px; padding: 0 10px; line-height: 34px; border-radius: ${B}; transition: height .3s, opacity .3s, visibility .3s; }
.bio-room > summary:hover { background: var(--bio-bg); }
.bio-room[open] > summary { color: var(--bio-bg); background: var(--bio-accent); }
.bio-room-dir:not([open]) + .bio-room-list > .bio-room > summary { height: 0; opacity: 0; visibility: hidden; }
.bio-room-body { position: absolute; top: 10px; right: 10px; bottom: 10px; left: calc(34% + 14px); box-sizing: border-box; overflow: auto; padding: 14px 16px; font-size: 14px; line-height: 1.5; background: var(--bio-bg); border-radius: ${B}; }
@media (max-width: 480px) {
  .bio-rooms { min-height: 0; }
  .bio-room-group { width: auto; }
  .bio-room-body { position: static; margin: 4px 0 8px; }
}`]
  });

  /* ---------- классы-настройки ---------- */
  const IN = '> .bio-reveal-body > .bio-reveal-in', start = (c, s) => `.${c} ${IN} { ${s} }`, hov = '.bio-rv-hover:hover > .bio-reveal-body';
  const enter = (c, from) => `.${c} > .bio-tab > .bio-tab-body, .${c} > .bio-mark > .bio-mark-body, .${c} .bio-room-body, body:has(.bio-tb-page.${c}) .profile-page-container-flex-box { animation: ${c} .45s ease-out; }\n@keyframes ${c} { from { ${from} } }`;
  /* То же, но с несколькими кадрами: %: свойства */
  const scene = (c, sec, frames, ease = 'ease-out') => `.${c} > .bio-tab > .bio-tab-body, .${c} > .bio-mark > .bio-mark-body, .${c} .bio-room-body, body:has(.bio-tb-page.${c}) .profile-page-container-flex-box { animation: ${c} ${sec}s ${ease}; }\n@keyframes ${c} { ${frames} }`;
  const wide = (c, from, to) => `${start(c, `clip-path: ${from};`)}\n.${c} > .bio-reveal-key[open] + .bio-reveal-body > .bio-reveal-in, .${c}.bio-rv-hover:hover > .bio-reveal-body > .bio-reveal-in { clip-path: ${to}; }`;
  const steps = n => Array.from({ length: n }, (_, i) => i + 1);
  Object.assign(MOD, {
    'bio-rv-left': start('bio-rv-left', 'transform: translateX(-100%);'), 'bio-rv-right': start('bio-rv-right', 'transform: translateX(100%);'),
    'bio-rv-fade': start('bio-rv-fade', 'opacity: 0;'), 'bio-rv-zoom': start('bio-rv-zoom', 'opacity: 0; transform: scale(.85);'),
    'bio-rv-iris': wide('bio-rv-iris', 'circle(0% at 50% 0%)', 'circle(150% at 50% 0%)'), 'bio-rv-door': wide('bio-rv-door', 'inset(0 50%)', 'inset(0 0%)'), 'bio-rv-slash': wide('bio-rv-slash', 'polygon(0 0, 0 0, -40% 100%, -40% 100%)', 'polygon(0 0, 140% 0, 100% 100%, -40% 100%)'),
    'bio-rv-flip': start('bio-rv-flip', 'opacity: 0; transform: perspective(700px) rotateX(-90deg); transform-origin: 50% 0;'), 'bio-rv-spin': start('bio-rv-spin', 'opacity: 0; transform: rotate(-25deg) scale(.3);'),
    'bio-rv-over': `.bio-rv-over > .bio-reveal-body { position: absolute; z-index: 20; top: calc(100% + 6px); left: 0; right: 0; }\n.bio-rv-over ${IN} { box-sizing: border-box; padding: 0 14px; background: var(--bio-panel); border-radius: ${B}; }\n.bio-rv-over ${IN} > * { margin: 12px 0; }`,
    'bio-rv-side': `@media (min-width: 481px) {\n  .bio-rv-side { display: flex; align-items: flex-start; gap: 10px; }\n  .bio-rv-side > .bio-reveal-key { flex: 0 0 36%; }\n  .bio-rv-side > .bio-reveal-body { flex: 1; min-width: 0; overflow: hidden; transition: grid-template-rows 0s var(--bio-time), visibility 0s var(--bio-time); }\n  .bio-rv-side > .bio-reveal-key[open] + .bio-reveal-body, .bio-rv-side.bio-rv-hover:hover > .bio-reveal-body { transition-delay: 0s; }\n  .bio-rv-side ${IN} > * { margin: 0; }\n}`,
    'bio-rv-hover': `${hov} { grid-template-rows: 1fr; visibility: visible; }\n${hov} > .bio-reveal-in { opacity: 1; transform: none; }`,
    'bio-rv-fast': '.bio-rv-fast { --bio-time: .2s; }', 'bio-rv-slow': '.bio-rv-slow { --bio-time: .9s; }',
    /* вкладки: плашка сама считает, сколько кнопок и какая открыта */
    'bio-tb-plate': `.bio-tb-plate { --bio-i: 0; }\n${steps(8).map(n => `.bio-tb-plate:has(> .bio-tab:nth-child(${n}):last-child) { --bio-n: ${n}; }`).join('\n')}\n${steps(8).map(n => `.bio-tb-plate:has(> .bio-tab:nth-child(${n})[open]) { --bio-i: ${n - 1}; }`).join('\n')}
.bio-tb-plate::before, .bio-tb-plate::after { content: ""; position: absolute; left: 0; top: 0; width: 100%; height: 38px; background: var(--bio-panel); border-radius: ${B}; }
.bio-tb-plate::after { left: calc(var(--bio-i) * (100% + 4px) / var(--bio-n)); width: calc((100% + 4px) / var(--bio-n) - 4px); background: var(--bio-accent); transition: left .45s cubic-bezier(.6, 0, .2, 1), top .45s cubic-bezier(.6, 0, .2, 1); }
.bio-tb-plate > .bio-tab > summary, .bio-tb-plate > .bio-tab[open] > summary { position: relative; z-index: 1; background: none; transition: color .45s; }
.bio-tabs-bottom.bio-tb-plate::before, .bio-tabs-bottom.bio-tb-plate::after { top: auto; bottom: 0; }
.bio-tabs-left.bio-tb-plate::before, .bio-tabs-right.bio-tb-plate::before { width: 30%; height: calc(var(--bio-n) * 42px - 4px); }
.bio-tabs-left.bio-tb-plate::after, .bio-tabs-right.bio-tb-plate::after { left: 0; top: calc(var(--bio-i) * 42px); width: 30%; }
.bio-tabs-right.bio-tb-plate::before, .bio-tabs-right.bio-tb-plate::after { left: 70%; }`,
    /* Поверх плашки: только её вид, ездит она так же */
    'bio-tb-neon': `.bio-tb-neon::before { background: linear-gradient(var(--bio-line) 0 0) 0 100% / 100% 1px no-repeat; }
.bio-tb-neon::after { background: radial-gradient(60% 100% at 50% 100%, var(--bio-accent), transparent); border-bottom: 3px solid var(--bio-accent); box-sizing: border-box; border-radius: 0; box-shadow: 0 6px 18px -4px var(--bio-accent); }
.bio-tb-neon > .bio-tab[open] > summary { color: inherit; text-shadow: 0 0 12px var(--bio-accent); }`,
    'bio-tb-slash': `.bio-tb-slash::before, .bio-tb-slash::after { border-radius: 3px; transform: skewX(-18deg); }
.bio-tb-slash::after { transition: left .3s cubic-bezier(.3, 1.6, .5, 1), top .3s cubic-bezier(.3, 1.6, .5, 1); box-shadow: -7px 0 0 -2px var(--bio-line); }`,
    'bio-tb-foil': `.bio-tb-foil::after { background: linear-gradient(100deg, #ff7bd5, #ffd86b 25%, #7dffc4 45%, #7bc7ff 65%, #c18bff 82%, #ff7bd5) 0 50% / 300% 100%; animation: bio-foil 5s linear infinite; }
.bio-tb-foil > .bio-tab[open] > summary { color: #1b1420; }
@keyframes bio-foil { to { background-position: 150% 50%; } }`,
    'bio-tb-dots': `.bio-tb-dots { flex-direction: row; align-items: flex-end; justify-content: center; overflow: hidden; }
.bio-tb-dots > .bio-tab { flex: none; width: auto; }
.bio-tb-dots > .bio-tab > summary { width: 28px; height: 28px; padding: 8px; font-size: 0; background: var(--bio-line) content-box; border-radius: 14px; }
.bio-tb-dots > .bio-tab[open] > summary { background: var(--bio-accent) content-box; }
.bio-tb-dots > .bio-tab > .bio-tab-body { inset: 0 0 34px 0; }`,
    'bio-in-fade': enter('bio-in-fade', 'opacity: 0;'), 'bio-in-side': enter('bio-in-side', 'opacity: 0; transform: translateX(60px);'), 'bio-in-up': enter('bio-in-up', 'opacity: 0; transform: translateY(30px);'), 'bio-in-zoom': enter('bio-in-zoom', 'opacity: 0; transform: scale(.92);'),
    'bio-in-iris': enter('bio-in-iris', 'clip-path: circle(0% at 50% 0%);').replace(/ \} \}$/, ' } to { clip-path: circle(150% at 50% 0%); } }').replace('.45s', '.7s'),
    'bio-in-flip': enter('bio-in-flip', 'opacity: 0; transform: perspective(900px) rotateY(-85deg);').replace('.45s ease-out', '.6s cubic-bezier(.2, .9, .3, 1.1)'),
    'bio-in-tv': scene('bio-in-tv', .6, '0% { transform: scale(0, .008); filter: brightness(9); } 35% { transform: scale(1, .008); filter: brightness(9); } 70% { transform: scale(1, 1.03); filter: brightness(2.2); } 100% { transform: none; filter: none; }'),
    'bio-in-flash': enter('bio-in-flash', 'opacity: 0; filter: brightness(5) blur(16px); transform: scale(1.06);').replace('.45s', '.65s'),
    'bio-in-glitch': scene('bio-in-glitch', .55, '0% { opacity: 0; clip-path: inset(40% 0 50% 0); transform: translateX(-26px); filter: hue-rotate(120deg); } 20% { opacity: 1; clip-path: inset(8% 0 62% 0); transform: translateX(20px); } 40% { clip-path: inset(66% 0 6% 0); transform: translateX(-14px) skewX(-6deg); filter: hue-rotate(-90deg); } 60% { clip-path: inset(22% 0 30% 0); transform: translateX(9px); } 80% { clip-path: inset(0); transform: translateX(-4px); filter: none; } 100% { clip-path: inset(0); transform: none; }', 'steps(1)'),
    'bio-rooms-right': '@media (min-width: 481px) {\n  .bio-rooms-right > .bio-room-group { margin-left: 66%; }\n  .bio-rooms-right .bio-room-body { left: 10px; right: calc(34% + 14px); }\n}'
  });

  /* ---------- настройки в правой панели ---------- */
  const COME = ['Содержимое меняется', [['', 'Сразу'], ['bio-in-fade', 'Проявляется'], ['bio-in-side', 'Едет сбоку'], ['bio-in-up', 'Поднимается снизу'], ['bio-in-zoom', 'Вырастает'], ['bio-in-tv', 'Включается экран'], ['bio-in-glitch', 'Сбой сигнала'], ['bio-in-iris', 'Раскрывается кругом'], ['bio-in-flip', 'Листается'], ['bio-in-flash', 'Из вспышки света']]];
  SET['bio-tabs'].unshift(['Вид кнопок', [['', 'Кнопки'], ['bio-tb-plate', 'Плашка ездит'], ['bio-tb-plate bio-tb-neon', 'Неоновая линия'], ['bio-tb-plate bio-tb-foil', 'Голограмма'], ['bio-tb-plate bio-tb-slash', 'Косая с отскоком'], ['bio-tb-dots', 'Точки, как у слайдов']]], COME); SET['bio-marks'].push(COME);
  SET['bio-reveal'] = [['Когда открывать', [['', 'По щелчку'], ['bio-rv-hover', 'При наведении']]], ['Где появляется', [['', 'Снизу, сдвигая соседей'], ['bio-rv-over', 'Снизу, поверх соседей'], ['bio-rv-side', 'Сбоку от кнопки']]], ['Как появляется', [['', 'Разворачивается'], ['bio-rv-left', 'Выезжает слева'], ['bio-rv-right', 'Выезжает справа'], ['bio-rv-fade', 'Проявляется'], ['bio-rv-zoom', 'Вырастает'], ['bio-rv-iris', 'Раскрывается кругом'], ['bio-rv-door', 'Двери разъезжаются'], ['bio-rv-slash', 'Косой разрез'], ['bio-rv-flip', 'Откидывается, как крышка'], ['bio-rv-spin', 'Вылетает с поворотом']]], ['Скорость', [['bio-rv-fast', 'Быстро'], ['', 'Обычно'], ['bio-rv-slow', 'Медленно']]]];
  SET['bio-rooms'] = [['Где список', [['', 'Слева'], ['bio-rooms-right', 'Справа']]], COME];
  const look = () => { const { h } = JP.ui; return h('button', { class: 'btn full', type: 'button', onclick: () => document.querySelector('#modes [data-mode=view]').click() }, 'Попробовать в «Просмотре»'); };
  const opened = (e, n, q, l) => { const { h } = JP.ui, i = h('input', { type: 'checkbox', checked: !!e.querySelector(q) && e.querySelector(q).hasAttribute('open') && !e.querySelector(q).dataset.jpTmp }); i.onchange = () => { JP.change(() => JP.editHtml(all => all[n].querySelector(q).toggleAttribute('open', i.checked))); JP.emit('redraw'); }; return h('label', { class: 'check', style: 'padding-left:0' }, i, l); };
  MORE['bio-reveal'] = ({ e, n, cls }) => { const { h } = JP.ui; return [opened(e, n, ':scope > .bio-reveal-key', 'Открыт сразу'), cls('bio-rv-hover') && h('p', { class: 'hint' }, 'На телефоне нет курсора, там содержимое откроется касанием.'), cls('bio-rv-side') && h('p', { class: 'hint' }, 'На телефоне сбоку нет места, там откроется вниз.'), look()]; };
  MORE['bio-rooms'] = ({ e, css1 }) => { const { h } = JP.ui; return [css1(e, '', { l: 'Не ниже', t: 'range', min: 120, max: 900, p: 'min-height' }), h('p', { class: 'hint' }, 'Щелчок по ветке сворачивает её, щелчок по пункту меняет большое окно.'), look()]; };
  MORE['bio-tabs'] = ({ cls }) => [cls('bio-tb-dots') && JP.ui.h('p', { class: 'hint' }, 'Каждая вкладка стала слайдом. Названия видны только в списке «Состав списка».'), look()];
  MORE['bio-marks'] = () => [look()];

  Object.assign(NAMES, { 'bio-reveal-key': 'Кнопка', 'bio-reveal-body': 'Место для содержимого', 'bio-reveal-in': 'Содержимое', 'bio-room-group': 'Ветка', 'bio-room-dir': 'Название ветки', 'bio-room-list': 'Пункты ветки', 'bio-room': 'Пункт', 'bio-room-body': 'Большое окно' });

  /* ---------- любой блок можно убрать под кнопку и достать обратно ---------- */
  /* Место в сетке записано у номерного класса блока. Оно переезжает на того, кто теперь стоит в ячейке */
  const SPOT = ['grid-column', 'grid-row'];
  const edit = (n, fn) => {
    const from = JP.peekBase0({ bio: n }), V = JP.S.visual, L = from ? Object.keys(V).map(sc => [sc, SPOT.filter(p => (V[sc][from] || {})[p]).map(p => [p, V[sc][from][p]])]).filter(x => x[1].length) : [];
    JP.snap(); JP.hold(() => {
      JP.editHtml((all, root) => { const to = fn(all, root); JP.sel = to ? [{ bio: [...root.querySelectorAll('*')].indexOf(to) }] : []; }); JP.refresh();
      if (JP.sel.length && L.length) { const was = JP.UI.scope, own = JP.ownSel(JP.sel[0]); L.forEach(([sc, P]) => { JP.UI.scope = sc; JP.put(from, Object.fromEntries(P.map(([p]) => [p, '']))); JP.put(own, Object.fromEntries(P)); }); JP.UI.scope = was; JP.refresh(); }
    }); JP.emit('select');
  };
  const wrap = (n, cls) => edit(n, (all, root) => {
    const e = all[n], w = root.ownerDocument.importNode(JP.tpl(wrapped('Open me', '', cls ? ' ' + cls : '')).content.firstElementChild, true);
    if (e.classList.contains('bio-half')) { e.classList.remove('bio-half'); w.classList.add('bio-half'); }
    e.before(w); w.querySelector('.bio-reveal-in').append(e); return w;
  });
  const unwrap = n => edit(n, all => { const w = all[n], L = [...w.querySelector(':scope > .bio-reveal-body > .bio-reveal-in').childNodes]; w.replaceWith(...L); return L.find(x => x.nodeType === 1); });
  window.JPOpen = { wrap, unwrap, room, group };
})();
