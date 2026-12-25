/* Дополнительные блоки Bio и их настройки.
   Настройка — это класс на блоке (bio-to-up, bio-cols-3): так она живёт в самом HTML и не теряется при переносе.
   Правила для класса попадают в CSS, только если класс есть в HTML. */
(function () {
  const pic = (n, w = 400, h = 400) => JPBanner.stub(w, h, 'Picture ' + n), B = 'var(--bio-radius)', LINE = '1px solid var(--bio-line)';
  const shot = n => `<details class="bio-shot"><summary><img src="${pic(n)}" alt=""></summary></details>`;
  const track = (hide, s) => `<div class="bio-marquee-track"${hide ? ' aria-hidden="true"' : ''}>${s}</div>`, run = '<span>New bots every week</span><span>✦</span><span>Requests are open</span><span>✦</span>';
  const win = (title, text) => `<div class="bio-win"><div class="bio-win-bar">${title}</div><div class="bio-win-body">${text}</div></div>`;

  const ringPic = () => `<div class="bio-ring-pic"><img src="${JPBanner.stub(900, 600, 'Picture')}" alt=""></div>`;
  const ring = () => `<div class="bio-tabs bio-tabs-ring">${ringPic()}${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<details class="bio-tab" name="bio-tabs-1"${n > 1 ? '' : ' open'}><summary>${n}</summary><div class="bio-tab-body"><div class="bio-title">Title ${n}</div><div class="bio-text">Your text</div></div></details>`).join('')}</div>`;

  Object.assign(JPBanner.BLOCKS, {
    ring: ['Вкладки вокруг картинки', ring(), ''],
    gallery: ['Галерея', `<div class="bio-gallery bio-cols-3">${[1, 2, 3, 4, 5, 6].map(shot).join('')}</div>`,
      `.bio-gallery { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.bio-shot { display: block; min-width: 0; aspect-ratio: 1; overflow: hidden; border-radius: ${B}; }
.bio-shot summary { display: block; width: 100%; height: 100%; list-style: none; cursor: zoom-in; }
.bio-shot summary::-webkit-details-marker { display: none; }
.bio-shot img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .3s, filter .3s, opacity .3s; }
.bio-shot[open] > summary { position: absolute; inset: 0; z-index: 30; box-sizing: border-box; padding: 12px; background: rgba(0, 0, 0, .86); border-radius: ${B}; cursor: zoom-out; animation: bio-show .2s ease-out; }
.bio-shot[open] img { object-fit: contain; transform: none; filter: none; opacity: 1; }
@keyframes bio-show { from { opacity: 0; } }`],
    win: ['Псевдо-окно', win('notes.txt', 'A window that is always open. Put rules, news or a short story here.'),
      `.bio-win { box-sizing: border-box; overflow: hidden; color: var(--bio-text); background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }
.bio-win-bar { display: flex; align-items: center; gap: 10px; padding: 8px 12px; font-size: 13px; font-weight: 700; color: var(--bio-accent); border-bottom: ${LINE}; }
.bio-win-body { padding: 12px 14px; font-size: 14px; line-height: 1.5; }`],
    window: ['Окно по кнопке', `<details class="bio-window"><summary>Open the note</summary>${win('note.txt', 'This window opens on click.')}</details>`,
      `.bio-window { position: relative; }
.bio-window > summary { padding: 9px 14px; list-style: none; cursor: pointer; text-align: center; font-weight: 700; color: var(--bio-bg); background: var(--bio-accent); border-radius: ${B}; }
.bio-window > summary::-webkit-details-marker { display: none; }
.bio-window > .bio-win { position: absolute; z-index: 31; left: 0; top: calc(100% + 8px); width: 100%; max-height: 420px; overflow: auto; box-shadow: 0 16px 40px rgba(0, 0, 0, .5); animation: bio-pop .2s ease-out; }
@keyframes bio-pop { from { opacity: 0; scale: .95; } }`],
    tabs: ['Вкладки', `<div class="bio-tabs"><details class="bio-tab" name="bio-tabs-1" open><summary>About</summary><div class="bio-tab-body">First tab. Tell people who you are.</div></details><details class="bio-tab" name="bio-tabs-1"><summary>Rules</summary><div class="bio-tab-body">Second tab. Write your rules here.</div></details><details class="bio-tab" name="bio-tabs-1"><summary>Links</summary><div class="bio-tab-body">Third tab. Links to your pages.</div></details></div>`,
      `.bio-tabs { position: relative; display: flex; gap: 4px; box-sizing: border-box; height: 220px; }
.bio-tab { flex: 1; min-width: 0; }
.bio-tab > summary { box-sizing: border-box; height: 38px; padding: 0 10px; overflow: hidden; line-height: 38px; text-align: center; text-overflow: ellipsis; white-space: nowrap; list-style: none; cursor: pointer; font-size: 14px; font-weight: 700; background: var(--bio-panel); border-radius: ${B}; }
.bio-tab > summary::-webkit-details-marker { display: none; }
.bio-tab[open] > summary { color: var(--bio-bg); background: var(--bio-accent); pointer-events: none; }
.bio-tab-body { position: absolute; inset: 44px 0 0 0; box-sizing: border-box; overflow: auto; padding: 12px 14px; font-size: 14px; line-height: 1.5; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }`],
    marquee: ['Бегущая строка', `<div class="bio-marquee">${track(0, run)}${track(1, run)}</div>`,
      `.bio-marquee { display: flex; overflow: hidden; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }
.bio-marquee-track { display: flex; flex: none; align-items: center; justify-content: space-around; gap: 24px; box-sizing: border-box; min-width: 100%; padding: 8px 12px; white-space: nowrap; font-size: 14px; font-weight: 700; animation: bio-run-x 14s linear infinite; }
.bio-marquee-track img { height: 48px; width: auto; }
@keyframes bio-run-x { to { transform: translateX(-100%); } }
@media (prefers-reduced-motion: reduce) {
  .bio-marquee-track { animation: none; }
}`],
    flip: ['Карточка с оборотом', '<div class="bio-flip bio-half"><div class="bio-flip-in"><div class="bio-flip-front">Hover me</div><div class="bio-flip-back">The other side</div></div></div>',
      `.bio-flip { height: 160px; perspective: 900px; }
.bio-flip-in { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .6s; }
.bio-flip:hover .bio-flip-in { transform: rotateY(180deg); }
.bio-flip-front, .bio-flip-back { position: absolute; inset: 0; box-sizing: border-box; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; text-align: center; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; -webkit-backface-visibility: hidden; backface-visibility: hidden; }
.bio-flip-back { color: var(--bio-bg); background: var(--bio-accent); transform: rotateY(180deg); }`],
    bars: ['Шкалы', '<div class="bio-bars"><div class="bio-bar bio-w-90"><span>Angst</span><b></b></div><div class="bio-bar bio-w-60"><span>Fluff</span><b></b></div><div class="bio-bar bio-w-30"><span>Comedy</span><b></b></div></div>',
      `.bio-bars { display: flex; flex-direction: column; gap: 8px; }
.bio-bar { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.bio-bar span { flex: 0 0 30%; min-width: 0; overflow-wrap: anywhere; }
.bio-bar b { flex: 1; height: 10px; background: linear-gradient(var(--bio-accent), var(--bio-accent)) 0 0 / 50% 100% no-repeat var(--bio-panel); border-radius: ${B}; }`],
    steps: ['Лента событий', '<div class="bio-steps"><div class="bio-step"><b>2025</b><span>Joined the site</span></div><div class="bio-step"><b>2026</b><span>The first hundred followers</span></div><div class="bio-step"><b>Soon</b><span>A new series of bots</span></div></div>',
      `.bio-steps { display: flex; flex-direction: column; }
.bio-step { position: relative; display: flex; flex-direction: column; gap: 2px; padding: 0 0 16px 22px; font-size: 14px; border-left: 2px solid var(--bio-line); }
.bio-step:last-child { padding-bottom: 0; }
.bio-step::before { content: ""; position: absolute; left: -7px; top: 4px; width: 12px; height: 12px; background: var(--bio-accent); border-radius: 50%; }
.bio-step b { color: var(--bio-accent); }`],
    chat: ['Переписка', '<div class="bio-chat"><div class="bio-msg">Are your requests open?</div><div class="bio-msg bio-msg-me">Yes, write to me on Discord!</div></div>',
      `.bio-chat { display: flex; flex-direction: column; gap: 8px; }
.bio-msg { align-self: flex-start; max-width: 80%; box-sizing: border-box; padding: 8px 12px; font-size: 14px; line-height: 1.4; background: var(--bio-panel); border: ${LINE}; border-radius: 14px 14px 14px 2px; }
.bio-msg-me { align-self: flex-end; color: var(--bio-bg); background: var(--bio-accent); border-color: var(--bio-accent); border-radius: 14px 14px 2px 14px; }`]
  });

  /* ---------- правила для классов-настроек ---------- */
  const SP = '.bio-spoiler', DR = '.bio-drop', WN = '.bio-window', bodies = c => `${SP}.${c} > .bio-spoiler-body, ${DR}.${c} > .bio-drop-list, ${WN}.${c} > .bio-win`;
  const float = `${SP}.C { position: relative; }\n${SP}.C > .bio-spoiler-body { position: absolute; z-index: 20; left: 0; right: 0; box-sizing: border-box; margin: 0; padding: 10px 14px; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; box-shadow: 0 12px 30px rgba(0, 0, 0, .45); }\n`;
  const aside = (c, near, far) => float.replace(/C(?=[ .>])/g, c) + `@media (min-width: 481px) {\n  ${SP}.${c}, ${DR}.${c}, ${WN}.${c} { box-sizing: border-box; width: calc(50% - 4px);${near === 'right' ? ' margin-left: auto;' : ''} }\n  ${bodies(c)} { top: 0; bottom: auto; ${near}: calc(100% + 8px); ${far}: auto; width: 100%; }\n}\n@media (max-width: 480px) {\n  ${SP}.${c} > .bio-spoiler-body { top: calc(100% + 6px); }\n}`;
  const cover = pos => `.bio-win { left: 50%; top: 50%; width: min(520px, 92%); max-height: 80%; transform: translate(-50%, -50%); pointer-events: none; }\n${pos} .bio-win-body { pointer-events: auto; }\n${pos}[open] > summary::before { content: ""; position: POS; inset: 0; z-index: 30; background: rgba(0, 0, 0, .7); cursor: zoom-out; }`;
  const MOD = {
    'bio-to-over': float.replace(/C(?=[ .>])/g, 'bio-to-over') + `${SP}.bio-to-over > .bio-spoiler-body { top: calc(100% + 6px); }`,
    'bio-to-push': `${DR}.bio-to-push > .bio-drop-list, ${WN}.bio-to-push > .bio-win { position: static; margin-top: 8px; max-height: none; box-shadow: none; }`,
    'bio-to-up': float.replace(/C(?=[ .>])/g, 'bio-to-up') + `${bodies('bio-to-up')} { top: auto; bottom: calc(100% + 6px); }`,
    'bio-to-right': aside('bio-to-right', 'left', 'right'),
    'bio-to-left': aside('bio-to-left', 'right', 'left'),
    'bio-at-banner': `.bio-banner { position: relative; }\n${WN}.bio-at-banner { position: static; }\n${WN}.bio-at-banner > ` + cover(WN + '.bio-at-banner').replace('POS', 'absolute'),
    'bio-at-page': `${WN}.bio-at-page > ` + cover(WN + '.bio-at-page').replace('POS', 'fixed') + `\n${WN}.bio-at-page > .bio-win { position: fixed; z-index: 3101; max-height: 80vh; }\n${WN}.bio-at-page[open] > summary::before { z-index: 3100; }`,
    /* вид окна */
    'bio-look-os': `.bio-look-os { border: 2px solid var(--bio-accent); border-radius: 0; box-shadow: 5px 5px 0 rgba(0, 0, 0, .45); }\n.bio-look-os > .bio-win-bar { justify-content: space-between; padding: 5px 8px 5px 10px; color: var(--bio-bg); background: var(--bio-accent); border: 0; }\n.bio-look-os > .bio-win-bar::after { content: "_ □ ×"; font-family: 'Courier New', monospace; white-space: pre; }`,
    'bio-look-mac': `.bio-look-mac { border-radius: 12px; }\n.bio-look-mac > .bio-win-bar::before { content: ""; flex: none; width: 48px; height: 12px; background: radial-gradient(circle at 6px 6px, #ff5f57 5.5px, transparent 6px), radial-gradient(circle at 24px 6px, #febc2e 5.5px, transparent 6px), radial-gradient(circle at 42px 6px, #28c840 5.5px, transparent 6px); }`,
    'bio-look-term': `.bio-look-term { color: var(--bio-accent); background: #0a0c0a; border-color: var(--bio-accent); border-radius: 4px; font-family: 'Courier New', monospace; }\n.bio-look-term > .bio-win-bar::before { content: ">_"; }\n.bio-look-term > .bio-win-body::after { content: "▍"; animation: bio-caret 1s steps(2) infinite; }\n@keyframes bio-caret { to { opacity: 0; } }`,
    'bio-look-paper': `.bio-look-paper { color: #2b2418; background: #efe6d0; border: 0; border-radius: 2px; box-shadow: 0 10px 24px rgba(0, 0, 0, .4); font-family: Georgia, serif; }\n.bio-look-paper > .bio-win-bar { justify-content: center; color: #6b4a2b; border-bottom: 1px solid #c9b88f; }`,
    /* галерея */
    'bio-gal-strip': `.bio-gal-strip { display: flex; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: var(--bio-accent) transparent; padding-bottom: 6px; }\n.bio-gal-strip > .bio-shot { flex: 0 0 200px; scroll-snap-align: start; }`,
    'bio-gal-brick': `.bio-gal-brick > .bio-shot { margin: 0 0 8px; break-inside: avoid; }\n.bio-gal-brick > .bio-shot:nth-child(3n + 1) { aspect-ratio: 3 / 4; }\n.bio-gal-brick > .bio-shot:nth-child(3n + 2) { aspect-ratio: 4 / 3; }\n.bio-gal-brick.bio-gallery { display: block; column-gap: 8px; }`,
    'bio-gal-first': `.bio-gal-first > .bio-shot:first-child { grid-column: span 2; grid-row: span 2; }`,
    'bio-ar-tall': '.bio-ar-tall > .bio-shot { aspect-ratio: 3 / 4; }', 'bio-ar-wide': '.bio-ar-wide > .bio-shot { aspect-ratio: 16 / 9; }', 'bio-ar-round': '.bio-ar-round > .bio-shot { border-radius: 50%; }',
    'bio-hov-grow': '.bio-hov-grow > .bio-shot:not([open]):hover img { transform: scale(1.08); }', 'bio-hov-gray': '.bio-hov-gray > .bio-shot:not([open]):not(:hover) img { filter: grayscale(1); }', 'bio-hov-dim': '.bio-hov-dim:hover > .bio-shot:not([open]):not(:hover) img { opacity: .35; }',
    'bio-zoom-banner': '.bio-banner { position: relative; }\n.bio-zoom-banner { position: static; }',
    'bio-zoom-page': '.bio-zoom-page > .bio-shot[open] > summary { position: fixed; z-index: 3100; padding: 4vmin; border-radius: 0; }',
    /* вкладки */
    'bio-tabs-bottom': '.bio-tabs-bottom { align-items: flex-end; }\n.bio-tabs-bottom > .bio-tab > .bio-tab-body { inset: 0 0 44px 0; }',
    'bio-tabs-left': '.bio-tabs-left { flex-direction: column; }\n.bio-tabs-left > .bio-tab { flex: none; width: 30%; }\n.bio-tabs-left > .bio-tab > .bio-tab-body { inset: 0 0 0 calc(30% + 6px); }',
    'bio-tabs-right': '.bio-tabs-right { flex-direction: column; align-items: flex-end; }\n.bio-tabs-right > .bio-tab { flex: none; width: 30%; }\n.bio-tabs-right > .bio-tab > .bio-tab-body { inset: 0 calc(30% + 6px) 0 0; }',
    /* вкладки по бокам картинки: текст открывается поверх неё */
    'bio-tabs-ring': `.bio-tabs-ring { --bio-side: max(44px, 13%); display: grid; grid-template-columns: var(--bio-side) minmax(0, 1fr) var(--bio-side); grid-auto-rows: minmax(76px, 1fr); gap: 6px; height: auto; padding: 8px; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }
.bio-tabs-ring > .bio-tab { grid-column: 1; }
.bio-tabs-ring > .bio-tab:nth-of-type(even) { grid-column: 3; }
.bio-tabs-ring > .bio-tab > summary { display: flex; align-items: center; justify-content: center; height: 100%; min-height: 76px; padding: 4px; line-height: 1.2; white-space: normal; font-size: 20px; background: var(--bio-bg); border: ${LINE}; }
.bio-tabs-ring > .bio-tab[open] > summary { background: var(--bio-accent); pointer-events: auto; }
.bio-tabs-ring > .bio-tab > .bio-tab-body { inset: 20px calc(var(--bio-side) + 28px); height: fit-content; max-height: calc(100% - 40px); margin: auto 0; text-align: center; background: var(--bio-bg); scrollbar-width: thin; scrollbar-color: var(--bio-line) transparent; }`,
    'bio-ring-pic': `.bio-ring-pic { display: none; }
.bio-tabs-ring > .bio-ring-pic { position: absolute; display: block; grid-column: 2 / 3; inset: 8px 0; overflow: hidden; border-radius: ${B}; }
.bio-ring-pic > img { display: block; width: 100%; height: 100%; object-fit: cover; }`,
    /* бегущая строка */
    'bio-run-right': '.bio-run-right > .bio-marquee-track { animation-direction: reverse; }',
    'bio-run-up': '.bio-run-up { flex-direction: column; height: 120px; }\n.bio-run-up > .bio-marquee-track { flex-direction: column; min-width: 0; min-height: 100%; gap: 10px; white-space: normal; text-align: center; animation-name: bio-run-y; }\n@keyframes bio-run-y { to { transform: translateY(-100%); } }',
    'bio-run-down': '.bio-run-down > .bio-marquee-track { animation-direction: reverse; }',
    'bio-run-hold': '.bio-run-hold:hover > .bio-marquee-track { animation-play-state: paused; }',
    'bio-run-fade': '.bio-run-fade { -webkit-mask: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); mask: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }',
    /* оборот */
    'bio-flip-x': '.bio-flip-x:hover > .bio-flip-in { transform: rotateX(180deg); }\n.bio-flip-x > .bio-flip-in > .bio-flip-back { transform: rotateX(180deg); }',
    'bio-flip-fade': '.bio-flip-fade:hover > .bio-flip-in { transform: none; }\n.bio-flip-fade > .bio-flip-in > .bio-flip-back { transform: none; opacity: 0; transition: opacity .4s; }\n.bio-flip-fade:hover > .bio-flip-in > .bio-flip-back { opacity: 1; }',
    'bio-flip-slide': '.bio-flip-slide { overflow: hidden; }\n.bio-flip-slide:hover > .bio-flip-in { transform: none; }\n.bio-flip-slide > .bio-flip-in > .bio-flip-back { transform: translateY(101%); transition: transform .4s; }\n.bio-flip-slide:hover > .bio-flip-in > .bio-flip-back { transform: none; }'
  };
  const has = (html, c) => new RegExp(`["\\s]${c}["\\s]`).test(html), nums = (html, re) => [...new Set([...html.matchAll(re)].map(m => +m[1]))].sort((a, b) => a - b);
  const css = html => {
    const out = [...nums(html, /\bbio-cols-(\d+)/g).map(n => `.bio-cols-${n} { grid-template-columns: repeat(${n}, minmax(0, 1fr)); columns: ${n}; }`), ...nums(html, /\bbio-w-(\d+)/g).map(n => `.bio-w-${n} > b { background-size: ${n}% 100%; }`), ...Object.entries(MOD).filter(([c]) => c.includes(' ') ? [...html.matchAll(/class="([^"]*)"/g)].some(m => c.split(' ').every(x => m[1].split(' ').includes(x))) : has(html, c)).map(([, s]) => s)];
    /* две одинаковые анимации не нужны */
    return out.length ? '\n\n/* Настройки блоков */\n' + out.join('\n') : '';
  };

  /* ---------- порядок в HTML: копия бегущей строки и имена вкладок ---------- */
  function sync(root) {
    root.querySelectorAll('.bio-marquee').forEach(m => { const [a, ...rest] = [...m.children].filter(e => e.classList.contains('bio-marquee-track')); if (!a) return; a.removeAttribute('aria-hidden'); const c = a.cloneNode(true); c.setAttribute('aria-hidden', 'true'); if (rest.length === 1 && rest[0].outerHTML === c.outerHTML) return; rest.forEach(x => x.remove()); a.after(c); });
    const used = new Set(); root.querySelectorAll('.bio-tabs, .bio-marks, .bio-rooms, .bio-skins').forEach(t => {
      const L = t.matches('.bio-rooms') ? [...t.querySelectorAll('.bio-room')].filter(e => e.closest('.bio-rooms') === t) : [...t.children].filter(e => e.matches('.bio-tab, .bio-mark, .bio-skin')); if (!L.length) return; let n = L[0].getAttribute('name') || 'bio-tabs-1', i = 1; while (used.has(n)) n = 'bio-tabs-' + ++i; used.add(n);
      const open = L.find(e => e.hasAttribute('open')) || L[0]; L.forEach(e => { e.setAttribute('name', n); e.toggleAttribute('open', e === open); });
    });
  }

  /* ---------- настройки в инспекторе ---------- */
  /* [подпись, [[класс, название]…]] — выбор одного класса; [подпись, класс] — галочка */
  const TO = ['Куда открывается', [['', 'Вниз, сдвигая соседей'], ['bio-to-over', 'Вниз, поверх соседей'], ['bio-to-up', 'Вверх'], ['bio-to-right', 'Вправо'], ['bio-to-left', 'Влево']]];
  const LOOK = ['Вид окна', [['', 'Карточка'], ['bio-look-os', 'Старый компьютер'], ['bio-look-mac', 'Три кружка'], ['bio-look-term', 'Терминал'], ['bio-look-paper', 'Бумага']]];
  const SET = {
    'bio-spoiler': [TO],
    'bio-drop': [['Куда открывается', [['', 'Вниз, поверх соседей'], ['bio-to-push', 'Вниз, сдвигая соседей'], ['bio-to-up', 'Вверх'], ['bio-to-right', 'Вправо'], ['bio-to-left', 'Влево']]]],
    'bio-window': [['Где появляется', [['', 'Под кнопкой'], ['bio-to-push', 'Под кнопкой, сдвигая соседей'], ['bio-to-up', 'Над кнопкой'], ['bio-to-right', 'Справа от кнопки'], ['bio-to-left', 'Слева от кнопки'], ['bio-at-banner', 'В центре блока Bio'], ['bio-at-page', 'Поверх всей страницы']]]],
    'bio-win': [LOOK],
    'bio-gallery': [['Раскладка', [['', 'Сетка'], ['bio-gal-strip', 'Лента вбок'], ['bio-gal-brick', 'Кладка'], ['bio-gal-first', 'Первая крупная']]], ['Форма', [['', 'Квадрат'], ['bio-ar-tall', 'Высокая'], ['bio-ar-wide', 'Широкая'], ['bio-ar-round', 'Круг']]], ['При наведении', [['', 'Ничего'], ['bio-hov-grow', 'Увеличить'], ['bio-hov-gray', 'Вернуть цвет'], ['bio-hov-dim', 'Приглушить остальные']]]],
    'bio-tabs': [['Где кнопки', [['', 'Сверху'], ['bio-tabs-bottom', 'Снизу'], ['bio-tabs-left', 'Слева'], ['bio-tabs-right', 'Справа'], ['bio-tabs-ring', 'Вокруг картинки']]]],
    'bio-marks': [['Вид', [['', 'Лист'], ['bio-marks-book', 'Разворот книги']]]],
    'bio-marquee': [['Куда бежит', [['', 'Влево'], ['bio-run-right', 'Вправо'], ['bio-run-up', 'Вверх'], ['bio-run-up bio-run-down', 'Вниз']]], ['Стоит, пока на ней курсор', 'bio-run-hold'], ['Растворять края', 'bio-run-fade']],
    'bio-flip': [['Как открывается оборот', [['', 'Поворот вбок'], ['bio-flip-x', 'Поворот вверх'], ['bio-flip-fade', 'Растворение'], ['bio-flip-slide', 'Выезжает снизу']]]],
    'bio-bar': [], 'bio-msg': [['Своё сообщение', 'bio-msg-me']]
  };
  const MORE = {}, rootsOf = el => { const L = [], KEYS = Object.keys(SET); for (let e = el; e && e.dataset && e.dataset.jps !== undefined; e = e.parentElement) { const k = KEYS.find(c => e.classList.contains(c)); if (k && !L.some(x => x[0] === k)) L.push([k, e]); } const w = el.querySelector(':scope > .bio-win'); if (w) L.push(['bio-win', w]); return L; };
  function settings(el, only) {
    const { h, field, opts, cssApi } = JP.ui, out = [], L = rootsOf(el).filter(x => !only || x[1] === el); if (!L.length) return out;
    const edit = (n, fn, key) => { JP.change(() => JP.editHtml((all, root) => fn(all[n], root)), key); JP.emit('redraw'); };
    const css1 = (e, sub, f) => { const d = { bio: +e.dataset.jps }, key = () => (JP.peekBase0(d) || '\0') + sub, a = cssApi(() => JP.ownSel(d) + sub, () => { const x = JP.elOf(d); return sub ? x.querySelector(sub.replace(/^ > /, ':scope > ')) : x; }, key); return field(f, a); };
    L.forEach(([k, e]) => {
      const n = +e.dataset.jps, cls = c => c.split(' ').every(x => e.classList.contains(x));
      SET[k].forEach(([l, list], i) => {
        if (k === 'bio-tabs' && cls('bio-tabs-ring') && /^(Вид кнопок|Что переключают)$/.test(l)) return;
        if (typeof list === 'string') { const c = h('input', { type: 'checkbox', checked: cls(list) }); c.onchange = () => edit(n, x => x.classList.toggle(list, c.checked)); out.push(h('label', { class: 'check', style: 'padding-left:0' }, c, l)); return; }
        const all = [...new Set(list.flatMap(o => o[0].split(' ')).filter(Boolean))], now = list.filter(o => o[0] && cls(o[0])).sort((a, b) => b[0].length - a[0].length)[0], id = `set${k}${i}`, s = h('select', { id }, opts(list, now ? now[0] : ''));
        s.onchange = () => { const kid = k === 'bio-drop' && e.querySelector(':scope > .bio-drop-list'), own = kid && JP.peekBase0({ bio: +kid.dataset.jps }); JP.snap(); if (l === 'Где стоят') JP.settleBio(n); else if (/^Где/.test(l)) JP.settleKids(e); if (own) JP.put(own, { position: '', 'margin-top': '', 'box-shadow': '' }); JP.editHtml(q => { q[n].classList.remove(...all); if (s.value) q[n].classList.add(...s.value.split(' ')); if (s.value === 'bio-tb-page') JPSkins.lead(q[n]); if (s.value === 'bio-tabs-ring') { [...q[n].classList].filter(c => /^bio-(tb-|tabs-tall)/.test(c)).forEach(c => q[n].classList.remove(c)); if (!q[n].querySelector(':scope > .bio-ring-pic')) q[n].prepend(JP.tpl(ringPic()).content); } }); JP.refresh(); JP.emit('redraw'); };
        out.push(h('div', { class: 'field' }, h('label', { for: id }, l), s));
      });
      if (/^bio-(spoiler|drop)$/.test(k) && /bio-to-(up|left|right|over)/.test(e.className) || k === 'bio-drop') out.push(css1(e, k === 'bio-drop' ? ' > .bio-drop-list' : ' > .bio-spoiler-body', { l: 'Ширина списка', t: 'range', min: 80, max: 600, p: 'width', also: { right: 'auto' } }));
      if (/bio-to-(left|right)/.test(e.className)) out.push(h('p', { class: 'hint' }, 'На телефоне сбоку нет места, там откроется вниз.'));
      if (k === 'bio-window') { out.push(css1(e, ' > .bio-win', { l: 'Ширина окна', t: 'range', min: 160, max: 900, p: 'width' }), css1(e, ' > .bio-win', { l: 'Не выше', t: 'range', min: 80, max: 900, p: 'max-height' })); if (/bio-at-/.test(e.className)) out.push(h('p', { class: 'hint' }, 'Закрывается щелчком по затемнению или по заголовку окна.')); }
      if (k === 'bio-gallery') {
        const n0 = +(/bio-cols-(\d+)/.exec(e.className) || [0, 3])[1], strip = cls('bio-gal-strip');
        out.push(strip ? css1(e, ' > .bio-shot', { l: 'Ширина картинки', t: 'range', min: 60, max: 600, p: 'flex-basis' }) : h('div', { class: 'field' }, h('label', {}, 'Колонок'), h('div', { class: 'stepper' }, [['−', -1, 'меньше'], ['+', 1, 'больше']].flatMap(([t, d, w], i) => [i ? h('output', {}, n0) : '', h('button', { disabled: n0 + d < 1 || n0 + d > 8, 'aria-label': 'Колонок: ' + w, onclick: () => edit(n, x => { x.classList.remove('bio-cols-' + n0); x.classList.add('bio-cols-' + (n0 + d)); }) }, t)]))),
          css1(e, '', { l: 'Промежуток', t: 'range', min: 0, max: 40, p: 'gap' }));
        const zoom = !e.querySelector(':scope > details') ? 'none' : cls('bio-zoom-banner') ? 'bio-zoom-banner' : cls('bio-zoom-page') ? 'bio-zoom-page' : '', z = h('select', { id: 'galz' }, opts([['none', 'не увеличивать'], ['', 'на всю галерею'], ['bio-zoom-banner', 'на весь блок Bio'], ['bio-zoom-page', 'на весь экран']], zoom));
        z.onchange = () => edit(n, x => { x.classList.remove('bio-zoom-banner', 'bio-zoom-page'); if (z.value && z.value !== 'none') x.classList.add(z.value); const flat = z.value === 'none'; [...x.children].forEach(s => { if (!s.classList.contains('bio-shot') || (s.localName === 'details') !== flat) return; const t = x.ownerDocument.createElement(flat ? 'div' : 'details'); t.className = s.className; if (flat) t.append(...(s.querySelector('summary') || s).childNodes); else { const m = x.ownerDocument.createElement('summary'); m.append(...s.childNodes); t.append(m); } s.replaceWith(t); }); });
        out.push(h('div', { class: 'field' }, h('label', { for: 'galz' }, 'По щелчку'), z));
        const urls = h('textarea', { id: 'galu', rows: 3, placeholder: 'https://…', spellcheck: 'false' });
        const add = () => { const U = urls.value.split(/\s+/).filter(u => /^https?:\/\/\S+$/i.test(u)); if (!U.length) return JP.toast('Вставьте ссылки, которые начинаются с https://'); edit(n, x => { const free = [...x.querySelectorAll('.bio-shot img')].filter(i => (i.getAttribute('src') || '').startsWith('data:')); U.forEach(u => { const f = free.shift(); if (f) { f.setAttribute('src', u); return; } const last = x.querySelector(':scope > .bio-shot:last-child'), c = last ? last.cloneNode(true) : JP.tpl(shot(1)).content.firstChild; c.removeAttribute('open'); c.querySelector('img').setAttribute('src', u); x.append(c); }); }); JP.toast(`Картинок добавлено: ${U.length}`); };
        out.push(h('div', { class: 'field tall' }, h('label', { for: 'galu' }, 'Ссылки на картинки, каждая с новой строки'), urls), h('button', { class: 'btn full', onclick: add }, 'Добавить картинки'));
      }
      if (MORE[k]) out.push(...MORE[k]({ e, n, cls, css1 }).filter(Boolean));
      if (k === 'bio-marks') out.push(css1(e, ' > .bio-mark > .bio-mark-body', { l: 'Лист не ниже', t: 'range', min: 0, max: 900, p: 'min-height' }));
      if (k === 'bio-tabs' && cls('bio-tabs-ring')) out.push(h('p', { class: 'hint' }, 'Кнопки встают парами: слева и справа. Щелчок по открытой кнопке прячет текст, и видна вся картинка.'));
      if (k === 'bio-tabs' && !cls('bio-tb-page')) out.push(css1(e, '', { l: 'Высота', t: 'range', min: 80, max: 800, p: 'height' }));
      if (k === 'bio-flip') { const back = e.querySelector('.bio-flip-back'), front = e.querySelector('.bio-flip-front'); out.push(css1(e, '', { l: 'Высота', t: 'range', min: 60, max: 600, p: 'height' }), h('div', { class: 'palette' }, front && h('button', { class: 'btn small', onclick: () => JP.select({ bio: +front.dataset.jps }) }, 'Лицо'), back && h('button', { class: 'btn small', onclick: () => JP.select({ bio: +back.dataset.jps }) }, 'Оборот')), h('p', { class: 'hint' }, 'На телефоне оборот открывается касанием.')); }
      if (k === 'bio-marquee') { out.push(css1(e, ' > .bio-marquee-track', { l: 'Круг за, с', t: 'range', min: 2, max: 80, u: 's', p: 'animation-duration' })); if (cls('bio-run-up')) out.push(css1(e, '', { l: 'Высота', t: 'range', min: 40, max: 500, p: 'height' })); out.push(h('p', { class: 'hint' }, 'В «Правке» строка стоит. Движение видно в «Просмотре» и на вкладке «Движение».')); }
      if (k === 'bio-bar') { const w = +(/bio-w-(\d+)/.exec(e.className) || [0, 50])[1]; out.push(field({ l: 'Заполнено, %', t: 'range', min: 0, max: 100, u: '', p: 'w' }, { get: () => w, isSet: () => false, reset() {}, set: (f, v) => JP.change(() => JP.editHtml(all => { const x = all[n]; [...x.classList].filter(c => /^bio-w-/.test(c)).forEach(c => x.classList.remove(c)); x.classList.add('bio-w-' + Math.max(0, Math.min(100, Math.round(+v || 0)))); }), 'bar' + n) })); }
    });
    return out;
  }
  const NAMES = { 'bio-shot': 'Картинка галереи', 'bio-win-bar': 'Заголовок окна', 'bio-win-body': 'Текст окна', 'bio-tab': 'Вкладка', 'bio-ring-pic': 'Картинка между вкладками', 'bio-tab-body': 'Содержимое вкладки', 'bio-marquee-track': 'Полоса строки', 'bio-flip-in': 'Обе стороны', 'bio-flip-front': 'Лицо', 'bio-flip-back': 'Оборот', 'bio-bar': 'Шкала', 'bio-step': 'Событие', 'bio-msg': 'Сообщение' };
  window.JPBlocks = { MOD, SET, MORE, css, sync, settings, NAMES, LISTS: '.bio-gallery,.bio-tabs,.bio-skins,.bio-marquee-track,.bio-bars,.bio-steps,.bio-chat' };
})();
