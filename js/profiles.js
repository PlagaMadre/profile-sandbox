/* Готовые профили: «Janitor 2.0» и «Окно». Законченный дизайн вместе со своим CSS.
   Каркасы всей страницы лежат в frames.js. JanitorAI вырезает из CSS любые url(), поэтому рисунки собраны из градиентов и вырезов clip-path */
(function () {
  const num = n => +n.toFixed(2), quad = (a, b, c) => Array.from({ length: 7 }, (_, i) => { const t = i / 6, u = 1 - t; return [0, 1].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]); });
  /* Линия толщиной w по точкам: обходит её с двух сторон */
  const line = (pts, w) => { const side = k => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] - y / l * w / 2 * k, p[1] + x / l * w / 2 * k]; }); return side(1).concat(side(-1).reverse()); };
  /* Несколько фигур одним вырезом: между ними переходы нулевой ширины */
  const cutout = (W, H, shapes) => { const o = shapes[0][0]; return `polygon(${shapes.flatMap((q, i) => i ? [...q, q[0], o] : [...q, o]).map(([x, y]) => `${num(x / W * 100)}% ${num(y / H * 100)}%`).join(', ')})`; };
  const polar = (r, a, c = 200) => [c + r * Math.sin(a * Math.PI / 180), c - r * Math.cos(a * Math.PI / 180)], around = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n));
  const theme = (bg, panel, text, accent, line, font, radius, more) => Object.assign({ bg, panel, text, accent, line, font, radius, pad: 0, gap: 0, width: 1400, image: '', cards: false, cols: 12, rowh: 0, full: true }, more);
  const { skin, poster, phone, pager } = JPSkin;
  const f2 = n => +n.toFixed(2), rad = d => d * Math.PI / 180;
  const arc = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = rad(a + (b - a) * i / n); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
  const poly = (L, W, H) => `polygon(${L.map(([x, y]) => `${f2(x / W * 100)}% ${f2(y / H * 100)}%`).join(', ')})`;

  /* Перемычка между двумя круглыми кнопками: r — радиус кнопки, g — просвет, h — половина толщины посередине */
  const neck = (r, g, h) => {
    const d = g + 2 * r, m = d / 2, f = (m * m + h * h - r * r) / (2 * (r - h)), k = f + h, a = Math.atan2(k, m) * 180 / Math.PI;
    const up = arc(0, r, r, -90, -a, 9).concat(arc(m, r - k, f, 180 - a, a, 12).slice(1), arc(d, r, r, 180 + a, 270, 9).slice(1));
    return poly(up.concat(up.slice().reverse().map(([x, y]) => [x, 2 * r - y])), d, 2 * r);
  };
  /* Изометрическая сетка: полка поднимается на a градусов, карточки наклонены на c; q — шаг по вертикали.
     Ширина подобрана так, чтобы все три семейства линий сходились в одних точках */
  const iso = (a, c, q, n) => { const A = Math.tan(rad(a)), B = Math.tan(rad(c)) - A, b = Math.atan(B) * 180 / Math.PI, p = q / (A + B), L = (g, s) => `repeating-linear-gradient(${f2(g)}deg, #00000017 0 1px, transparent 1.6px ${(s - .6).toFixed(3)}px, #00000017 ${s.toFixed(3)}px)`; return `width: ${f2(q * n / B)}px; background: ${L(180 - a, q * Math.cos(rad(a)))}, ${L(180 + b, q * Math.cos(rad(b)))}, ${L(90, p)};`; };
  /* Лепесток диаграммы: восьмая часть круга со скруглёнными углами, смотрит вверх */
  const petal = (() => {
    const C = 400, r1 = 398, r0 = 50, p = 30, H = 22.2, a = Math.asin(p / (r1 - p)) * 180 / Math.PI, b = Math.asin(p / (r0 + p)) * 180 / Math.PI;
    const at = (r, t) => [C + r * Math.cos(rad(t)), C + r * Math.sin(rad(t))], half = [...arc(C, C, r1, 0, H - a, 6), ...arc(...at(r1 - p, H - a), p, H - a, H + 90, 7), ...arc(...at(r0 + p, H - b), p, H + 90, H - b + 180, 7)];
    const all = half.concat(half.slice().reverse().map(([x, y]) => [x, 2 * C - y])); return poly(all.map(([x, y]) => [C + (y - C), C - (x - C)]), 800, 800);
  })();

  /* ================= 1. Окно ================= */
  const say = (t, n, body) => `<div class="pf-msg"><img src="img/avatar.webp" alt="Avatar"><div><p><b>${n}</b><small>${t}</small></p>${body}</div></div>`;
  /* Название ветки лежит рядом с её каналами, а не вокруг них: ветку можно свернуть, а открытое окно останется */
  const branch = (n, on, k) => `<details class="pf-folder pf-f${k}"${on ? ' open' : ''}><summary>${n}</summary></details>`;
  const room = (n, on, count, top, feed) => `<details class="pf-tab" name="pf-room"${on ? ' open' : ''}><summary>${n}${count ? `<em>${count}</em>` : ''}</summary><div class="pf-panel"><div class="pf-top"><b>${n}</b><span>${top}</span></div><div class="pf-feed">${feed}</div></div></details>`;
  const win = {
    name: 'Окно', theme: theme('#faf3e7', '#fffaf0', '#30302b', '#79cf6f', '#30302b', 'Lexend', 0),
    html: `<div class="bio-banner">
  <div class="pf-tabs pf-rooms">
    ${branch('Channels', 1, 1)}
    <div class="pf-list">
    ${room('# about-me', 1, 4, '128 online', say('12:00', 'Your name', '<p>Hi! Tell people about yourself and the bots you write. This feed scrolls, so there is room for a long story.</p>') + say('12:04', 'Your name', '<div class="pf-photo"><img src="img/scene.webp" alt="Picture"></div>') + say('12:09', 'Your name', '<p>I write: noir, slow burn, comedy.<br>I don’t write: sequels to other people’s bots.</p>'))}
    ${room('# news', 0, 2, 'What’s new', say('Monday', 'Your name', '<p>A new bot is live. She already knows your name, so be polite.</p>') + say('Friday', 'Your name', '<p>Next week: a story with two endings. You choose which one hurts less.</p>'))}
    ${room('# rules', 0, 0, 'Please read', say('Pinned', 'Your name', '<ul><li>Ask before you translate my bots.</li><li>Do not repost them as your own.</li><li>Fan art is always welcome.</li></ul>'))}
    ${room('# requests', 0, 1, 'Open', say('Today', 'Your name', '<p>Requests are open. Send me three things: who, where and what went wrong.</p>'))}
    </div>
    ${branch('Direct messages', 0, 2)}
    <div class="pf-list">
    ${room('Best friend', 0, 1, 'Online', say('18:20', 'Best friend', '<p>I finished your last bot at three in the morning. Who gave you the right?</p>') + say('18:24', 'Your name', '<p>The next one has two endings. Sleep while you can.</p>'))}
    ${room('Secret admirer', 0, 0, 'Was here today', say('21:07', 'Secret admirer', '<p>I read every bot of yours. I never leave a comment, so here it is: thank you.</p>'))}
    </div>
    <div class="pf-send"><span>Your message</span><a href="https://discord.com">Send</a></div>
  </div>
  <div class="pf-info">
    <h4>Details</h4>
    <details class="pf-pick"><summary>My links</summary><div><a href="https://discord.com">Discord</a><a href="https://ko-fi.com">Ko-fi</a><a href="https://x.com">X</a></div></details>
    <ul class="pf-facts"><li><b>56</b> bots</li><li><b>2</b> new this month</li><li><b>1–2</b> weeks per bot</li></ul>
    <details class="pf-pop"><summary class="pf-key">Open the FAQ</summary><div class="pf-dialog"><h4>FAQ.txt</h4><p><b>Which model do you test on?</b><br>Write your answer here.</p><p><b>Can I use your bot in a story?</b><br>Yes, if you name the author.</p><p><b>Where do I report a mistake?</b><br>In Discord, in the #mistakes channel.</p><small>Click outside the window to close it</small></div></details>
  </div>
</div>`,
    css: skin({ page: 'radial-gradient(#30302b38 1.5px, transparent 2px) 0 0 / 18px 18px, #79cf6f', font: 'Lexend, sans-serif', bg: '#faf3e7', ink: '#30302b', line: '#30302b', mark: '#30302b', markInk: '#faf3e7', edge: '3px solid #30302b', r: '9px', shade: '7px 7px 0 #30302b', dim: '#30302b99', cols: 4, gap: '52px' }) + `

/* Профиль: окно приложения */
.profile-uc-background-flex { padding: 0 !important; background: var(--bio-bg) !important; border: 4px solid var(--bio-line) !important; border-radius: 16px !important; box-shadow: 14px 14px 0 var(--bio-line) !important; }
.profile-info-stack { display: grid !important; grid-template-columns: 252px minmax(0, 1fr); grid-template-rows: auto auto 1fr; gap: 0 !important; }
.profile-info-stack::before, .profile-page-container-flex-box::before { content: "My profile"; grid-column: 1 / -1; display: block; padding: 12px; text-align: center; font: 700 18px/24px Lexend, sans-serif; color: var(--bio-text); border-bottom: 4px solid var(--bio-line); background: radial-gradient(circle at 26px 50%, var(--bio-line) 8px, transparent 9px), radial-gradient(circle at 52px 50%, transparent 5px, var(--bio-line) 6px 8px, transparent 9px), radial-gradient(circle at 78px 50%, transparent 5px, var(--bio-line) 6px 8px, transparent 9px); }
.profile-info-hstack { flex-direction: column !important; align-items: stretch !important; gap: 14px !important; padding: 18px 18px 0; }
.pp-uc-avatar { width: 100% !important; height: auto !important; aspect-ratio: 1; border: 4px solid var(--bio-line) !important; border-radius: 12px !important; box-shadow: 6px 6px 0 var(--bio-line) !important; }
.profile-info-stack-inner { flex: none !important; }
.profile-info-stack-inner-flex { margin: 0 !important; }
.pp-uc-title { font-size: 25px !important; font-weight: 800 !important; }
.profile-info-stack > div:last-child { grid-column: 1; padding: 0 18px 20px; }
.profile-info-stack > div:last-child > div { margin-top: 14px !important; gap: 10px !important; }
.pp-uc-follow-button, .pp-uc-options-menu { color: var(--bio-text) !important; background: var(--bio-accent) !important; border: 3px solid var(--bio-line) !important; border-radius: 9px !important; box-shadow: 4px 4px 0 var(--bio-line) !important; font-weight: 700 !important; }
.pp-uc-options-menu { background: var(--bio-panel) !important; }
.pp-uc-follow-button:hover, .pp-uc-options-menu:hover, .pf-key:hover { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--bio-line) !important; }
.profile-about-me { grid-column: 2; grid-row: 2 / span 2; border-left: 4px solid var(--bio-line); }

/* Переписка: вкладки-каналы */
.bio-banner { height: 100%; font-weight: 500; font-size: 15px; line-height: 1.5; overflow: visible; }
.bio-banner > .pf-rooms { grid-column: span 9; min-height: 580px; padding: 18px 0; }
.pf-folder { width: 210px; }
.pf-folder:not(:first-child) { margin-top: 14px; }
.pf-folder summary { display: flex; align-items: center; gap: 10px; padding: 4px 16px; font-weight: 700; }
.pf-folder summary::before { content: "+"; flex: none; width: 20px; height: 20px; line-height: 18px; text-align: center; color: var(--bio-bg); background: var(--bio-line); border-radius: 5px; }
.pf-folder[open] summary::before { content: "–"; }
.pf-folder:not([open]) + .pf-list summary { height: 0; padding-block: 0; opacity: 0; visibility: hidden; }
.pf-list summary { position: relative; height: 38px; overflow: hidden; transition: height .3s, padding .3s, opacity .3s, visibility .3s; display: flex; justify-content: space-between; align-items: center; width: 184px; margin-left: 25px; padding: 8px 12px 8px 24px; box-sizing: border-box; border-left: 3px solid var(--bio-line); }
.pf-list summary::before { content: ""; position: absolute; left: 0; top: 50%; width: 16px; height: 3px; background: var(--bio-line); }
.pf-list summary:hover, .pf-folder summary:hover { text-decoration: underline; text-decoration-thickness: 3px; }
.pf-rooms .pf-tab[open] > summary { font-weight: 800; background: linear-gradient(var(--bio-accent), var(--bio-accent)) 18px 50% / calc(100% - 18px) 30px no-repeat; }
.pf-rooms em { min-width: 24px; font-style: normal; font-size: 12px; line-height: 20px; text-align: center; color: var(--bio-bg); background: var(--bio-line); border-radius: 10px; }
.pf-rooms .pf-panel { inset: 0 0 66px 224px; display: flex; flex-direction: column; background: var(--bio-panel); border-left: 4px solid var(--bio-line); }
.pf-top { display: flex; justify-content: space-between; padding: 14px 18px; border-bottom: 4px solid var(--bio-line); }
.pf-feed { flex: 1; overflow: auto; padding: 20px 18px; scrollbar-width: thin; scrollbar-color: var(--bio-line) transparent; }
.pf-msg { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 12px; margin-bottom: 20px; }
.pf-msg > img { width: 40px; height: 40px; object-fit: cover; border: 3px solid var(--bio-line); border-radius: 9px; box-sizing: border-box; }
.pf-msg small { margin-left: 9px; font-size: 12px; opacity: .7; }
.pf-msg li { padding: 7px 0 7px 26px; background: linear-gradient(var(--bio-line), var(--bio-line)) 0 14px / 12px 12px no-repeat; }
.pf-photo { position: relative; max-width: 460px; margin: 8px 8px 8px 0; overflow: hidden; border: 4px solid var(--bio-line); border-radius: 12px; box-shadow: 7px 7px 0 var(--bio-line); }
.pf-photo img { display: block; width: 100%; height: 232px; object-fit: cover; object-position: 50% 15%; filter: grayscale(1) contrast(1.15) brightness(1.5); transition: filter .25s; }
.pf-photo::after { content: ""; position: absolute; inset: 0; background: radial-gradient(#0009 .7px, transparent 1.1px) 0 0 / 4px 4px, #e8f3dc; mix-blend-mode: multiply; transition: opacity .25s; pointer-events: none; }
.pf-photo:hover img { filter: none; }
.pf-photo:hover::after { opacity: 0; }
.pf-send { position: absolute; left: 224px; right: 0; bottom: 0; height: 66px; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; padding: 0 18px; border-top: 4px solid var(--bio-line); border-left: 4px solid var(--bio-line); }
.pf-send span { opacity: .65; }
.pf-key, .profile-about-me .pf-send a { padding: 8px 22px; font-weight: 700; text-align: center; color: var(--bio-text); text-decoration: none; background: var(--bio-accent); border: 3px solid var(--bio-line); border-radius: 9px; box-shadow: 4px 4px 0 var(--bio-line); }

/* Правая колонка: список и окно */
.bio-banner > .pf-info { grid-column: span 3; padding: 18px; border-left: 4px solid var(--bio-line); }
.pf-info h4 { margin-bottom: 14px !important; font-size: 18px; }
.pf-pick summary { display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bio-panel); border: 3px solid var(--bio-line); border-radius: 9px; box-shadow: 4px 4px 0 var(--bio-line); font-weight: 700; }
.pf-pick summary::after { content: "▾"; }
.pf-pick[open] summary::after { content: "▴"; }
.pf-pick > div { background: var(--bio-panel); border: 3px solid var(--bio-line); border-radius: 9px; box-shadow: 4px 4px 0 var(--bio-line); overflow: hidden; }
.profile-about-me .pf-pick > div a { padding: 9px 12px; color: var(--bio-text); }
.profile-about-me .pf-pick > div a:hover { background: var(--bio-accent); }
.profile-about-me .pf-info .pf-facts { margin: 26px 0; }
.pf-facts li { padding: 10px 0; border-bottom: 3px dotted var(--bio-line); }
.pf-facts b { font-size: 26px; font-weight: 800; line-height: 1; }
.pf-dialog { padding: 0 22px 18px; background: var(--bio-bg); border: 4px solid var(--bio-line); border-radius: 14px; box-shadow: 12px 12px 0 var(--bio-line); }
.profile-about-me .pf-dialog h4 { margin: 0 -22px 18px !important; padding: 12px; text-align: center; border-bottom: 4px solid var(--bio-line); }
.profile-about-me .pf-dialog p { margin-bottom: 14px !important; }

/* Второе окно: боты */
.profile-page-container-flex-box { padding-bottom: 28px; background: var(--bio-bg) !important; border: 4px solid var(--bio-line); border-radius: 16px; box-shadow: 14px 14px 0 var(--bio-line); }
.profile-page-container-flex-box::before { content: "My bots"; }
.profile-tabs-chakra-tabs { padding: 20px 24px 0; }
.pp-tabs-wrapper { width: auto !important; height: 46px !important; gap: 8px; border-bottom: 4px solid var(--bio-line) !important; }
.pp-tabs-button { flex: none !important; height: 42px !important; padding: 0 26px !important; font-weight: 700 !important; letter-spacing: 0 !important; text-transform: none !important; border: 4px solid var(--bio-line) !important; border-bottom: 0 !important; border-radius: 12px 12px 0 0 !important; }
.pp-tabs-button[aria-selected=true] { background: var(--bio-accent) !important; }
.pp-tabs-indicator { display: none !important; }
${pager(44, 8)}.pp-pg-page-button, .pp-pg-dots, .pp-pg-prev-button, .pp-pg-next-button { font-weight: 700 !important; color: var(--bio-text) !important; background: var(--bio-bg) !important; border: 4px solid var(--bio-line) !important; border-radius: 12px !important; box-shadow: 4px 4px 0 var(--bio-line) !important; transition: transform .12s, box-shadow .12s !important; }
.pp-pg-page-button.pp-pg-page-button-active { background: var(--bio-accent) !important; }
.pp-pg-prev-button, .pp-pg-next-button { width: 56px !important; }
@media (hover: hover) { .pp-pg-page-button:hover, .pp-pg-dots:hover, .pp-pg-prev-button:hover, .pp-pg-next-button:hover { transform: translate(4px, 4px); box-shadow: 0 0 0 var(--bio-line) !important; } }
.pp-cc-list-container { gap: 30px 26px !important; padding-right: 8px; }
.pp-cc-wrapper { --c: #b9e6ae; --film: #b9e6ae; background: var(--bio-panel) !important; border: 4px solid var(--bio-line) !important; border-radius: 14px !important; box-shadow: 7px 7px 0 var(--bio-line) !important; min-width: 0 !important; transition: transform .15s, box-shadow .15s; }
.pp-cc-wrapper:nth-child(4n+2) { --c: #ffd37a; --film: #ffd37a; }
.pp-cc-wrapper:nth-child(4n+3) { --c: #f5b3d1; --film: #f5b3d1; }
.pp-cc-wrapper:nth-child(4n) { --c: #a9cdf5; --film: #a9cdf5; }
.pp-cc-wrapper:hover { transform: translate(4px, 4px); box-shadow: 3px 3px 0 var(--bio-line) !important; }
.profile-character-card-stack-link-component-box { padding: 9px 12px 9px 58px !important; border-bottom: 4px solid var(--bio-line); border-radius: 9px 9px 0 0; background: radial-gradient(circle at 16px 50%, var(--bio-line) 5px, transparent 6px), radial-gradient(circle at 32px 50%, transparent 3px, var(--bio-line) 4px 5px, transparent 6px), radial-gradient(circle at 48px 50%, transparent 3px, var(--bio-line) 4px 5px, transparent 6px), var(--c); }
.pp-cc-name { color: var(--bio-text) !important; font-size: 14px !important; font-weight: 700 !important; }
.profile-character-card-avatar-aspect-ratio { border-bottom: 4px solid var(--bio-line); }
.pp-cc-avatar { border-radius: 0 !important; object-position: 50% 10%; filter: grayscale(1) contrast(1.15) brightness(1.45); transition: filter .2s; }
.profile-character-card-avatar-aspect-ratio::after { content: ""; position: absolute; inset: 0; background: radial-gradient(#0009 .7px, transparent 1.1px) 0 0 / 4px 4px, var(--film); mix-blend-mode: multiply; transition: opacity .2s; }
.pp-cc-wrapper:hover .pp-cc-avatar { filter: none; }
.pp-cc-wrapper:hover .profile-character-card-avatar-aspect-ratio::after { opacity: 0; }
.pp-cc-ribbon { right: -14px !important; filter: none !important; overflow: visible !important; }
.pp-cc-ribbon-wrap { padding: 2px 9px !important; color: var(--bio-bg) !important; background: var(--bio-line) !important; border-radius: 9px !important; clip-path: none !important; }
.pp-cc-creator-name, .pp-cc-description, .pp-cc-tokens-count { color: var(--bio-text) !important; }
.pp-cc-description { font-size: 12.5px !important; line-height: 1.5 !important; }
.pp-cc-tags-item { color: var(--bio-text) !important; border: 2px solid var(--bio-line) !important; font-weight: 600 !important; }

/* Скрипты: маленькие окна программ */
/* Колокольчик: кнопка окна с твёрдой тенью, цифра на углу и не закрывает значок */
.pp-top-bar-notifications-button { box-sizing: border-box; width: 40px !important; height: 36px !important; padding: 0 !important; background: #ffd37a !important; border: 3px solid var(--bio-line) !important; border-radius: 10px !important; box-shadow: 3px 3px 0 var(--bio-line) !important; transition: transform .15s, box-shadow .15s; }
.pp-top-bar-notifications-button:hover { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--bio-line) !important; }
.pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -10px !important; right: -11px !important; min-width: 20px !important; height: 20px !important; line-height: 20px !important; border-radius: 10px !important; }
/* Шапка телефона ниже: кнопка целиком внутри неё */
.pp-top-header .pp-top-bar-notifications-button { width: 34px !important; min-width: 0 !important; height: 28px !important; min-height: 0 !important; margin: 7px 8px 5px 0 !important; border-width: 2px !important; border-radius: 8px !important; box-shadow: 2px 2px 0 var(--bio-line) !important; }
.pp-top-header .pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -6px !important; right: -8px !important; min-width: 16px !important; height: 16px !important; padding: 0 4px !important; font-size: 10px !important; line-height: 16px !important; }
.profile-script-card { --c: #ffd37a; padding: 54px 18px 18px !important; background: linear-gradient(var(--c) 36px, var(--bio-line) 36px 40px, var(--bio-panel) 40px) !important; border: 4px solid var(--bio-line) !important; border-radius: 14px !important; box-shadow: 7px 7px 0 var(--bio-line) !important; transition: transform .15s, box-shadow .15s; }
.profile-script-card:nth-child(3n+2) { --c: #a9cdf5; }
.profile-script-card:nth-child(3n) { --c: #f5b3d1; }
.profile-script-card:hover { transform: translate(4px, 4px); box-shadow: 3px 3px 0 var(--bio-line) !important; }
.profile-script-card::before { content: ""; position: absolute; left: 0; top: 0; width: 80px; height: 36px; background: radial-gradient(circle at 18px 50%, var(--bio-line) 5px, transparent 6px), radial-gradient(circle at 36px 50%, transparent 3px, var(--bio-line) 4px 5px, transparent 6px), radial-gradient(circle at 54px 50%, transparent 3px, var(--bio-line) 4px 5px, transparent 6px); }
.profile-script-card > span { position: absolute; right: 12px; top: 6px; padding: 2px 10px !important; font-weight: 700 !important; }
.profile-script-card h3 { margin-top: 4px !important; font-size: 19px !important; font-weight: 700 !important; }
.profile-script-card img { border-radius: 9px !important; }
@media (max-width: 1024px) {
  .bio-banner > .pf-rooms, .bio-banner > .pf-info { grid-column: 1 / -1; }
  .bio-banner > .pf-info { border-left: 0; border-top: 4px solid var(--bio-line); }
}` + phone(`  .profile-info-stack { display: block !important; }
  .profile-info-hstack { flex-direction: row !important; align-items: center !important; padding: 16px; }
  .pp-uc-avatar { width: 112px !important; }
  .profile-about-me { border: 0; border-block: 4px solid var(--bio-line); }
  .profile-info-stack > div:last-child { padding: 4px 16px 18px; }
  .bio-banner > .pf-rooms { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 0; min-height: 600px; padding: 0; }
  /* Ветки стоят рядом, их каналы под ними; окно начинается там, где кончаются открытые ветки */
  .pf-rooms { --pf-a: 0px; --pf-b: 0px; }
  .pf-rooms:has(> .pf-f1[open]) { --pf-a: 82px; }
  .pf-rooms:has(> .pf-f2[open]) { --pf-b: 41px; }
  .pf-folder, .pf-folder:not(:first-child) { width: 50%; margin: 0; }
  .pf-folder summary { height: 42px; padding: 0 12px; box-sizing: border-box; font-size: 14px; }
  .pf-list, .pf-rooms .pf-tab { display: contents; }
  .pf-list summary { order: 1; width: 50%; height: 41px; margin: 0; padding: 9px 12px; border: 0; }
  .pf-list summary::before { display: none; }
  .pf-rooms .pf-tab[open] > summary { background: var(--bio-accent); }
  .pf-rooms .pf-panel { inset: calc(42px + var(--pf-a) + var(--pf-b)) 0 66px; transition: top .3s; border-left: 0; border-top: 4px solid var(--bio-line); }
  .pf-send { left: 0; border-left: 0; }
  .profile-uc-background-flex, .profile-page-container-flex-box { box-shadow: 6px 6px 0 var(--bio-line) !important; width: calc(100% - 6px) !important; }
  .profile-tabs-chakra-tabs { padding: 16px 12px 0; }
  .pp-cc-list-container { gap: 18px 14px !important; }
  .pp-cc-wrapper { box-shadow: 4px 4px 0 var(--bio-line) !important; }
  .pp-cc-ribbon { right: -6px !important; }`)
  };

  /* ================= Janitor 2.0 ================= */
  const pink = 'var(--colour-pink-500, #f786f4)', fold = (t, p, o) => `<details class="j2-more"${o ? ' open' : ''}><summary>${t}</summary><p>${p}</p></details>`;
  const jan = {
    name: 'Janitor 2.0', theme: theme('#2b2d31', '#ffffff0d', '#ececf1', '#f786f4', '#ffffff1f', 'Inter', 12),
    html: `<div class="bio-banner">
  <p class="j2-lead">Hi! I write slow stories with sharp edges. Tell visitors in two lines who you are and what your bots are about.</p>
  <div class="j2-set"><h4>I love writing</h4><div class="j2-tags"><span>🥀 Angst</span><span>☁️ Fluff</span><span>🐢 Slow burn</span><span>🧛 Vampire</span><span>📜 Historical</span></div></div>
  <div class="j2-set j2-no"><h4>Not for me</h4><div class="j2-tags"><span>Reposts</span><span>Real people</span><span>Sequels to other bots</span></div></div>
  <div class="j2-list">${fold('What’s new', 'A new bot is live. Next week: a story with two endings.', 1)}${fold('Rules', 'Ask before you translate. Do not repost my bots as your own. Fan art is always welcome.')}${fold('Requests', 'Open. Send me three things: who, where and what went wrong.')}</div>
  <div class="j2-links"><a href="https://discord.com">Discord</a><a href="https://ko-fi.com">Ko-fi</a><a href="https://x.com">X</a></div>
</div>`,
    css: `/* Фон: круглые цветные пятна плывут навстречу друг другу. Размер в px и vw, поэтому на телефоне они тоже круглые */
.pp-page-background { overflow: hidden; background: #26272c !important; }
.pp-page-background::before, .pp-page-background::after { content: ""; position: absolute; inset: -20%; pointer-events: none; background-repeat: no-repeat; }
.pp-page-background::before { background-image: radial-gradient(circle max(32vw, 250px) at 28% 30%, rgba(247, 134, 244, .32), transparent), radial-gradient(circle max(30vw, 240px) at 74% 70%, rgba(142, 108, 230, .38), transparent); animation: j2-drift 24s ease-in-out infinite alternate; }
.pp-page-background::after { background-image: radial-gradient(circle max(26vw, 220px) at 68% 26%, rgba(120, 124, 190, .4), transparent), radial-gradient(circle max(26vw, 220px) at 32% 78%, rgba(214, 92, 168, .28), transparent); animation: j2-back 31s ease-in-out infinite alternate; }
@keyframes j2-drift { 0% { transform: translate(-10%, -8%) scale(1); } 35% { transform: translate(12%, 4%) scale(1.16); } 70% { transform: translate(4%, 14%) scale(.94); } 100% { transform: translate(-12%, 8%) scale(1.1); } }
@keyframes j2-back { 0% { transform: translate(12%, 8%) scale(1.08); } 35% { transform: translate(-8%, 12%) scale(.94); } 70% { transform: translate(-13%, -8%) scale(1.14); } 100% { transform: translate(9%, -12%) scale(1); } }
@media (prefers-reduced-motion: reduce) { .pp-page-background::before, .pp-page-background::after { animation: none; } }

/* Полосы прокрутки: тонкие и без дорожки */
::-webkit-scrollbar { width: 4px !important; height: 4px !important; }
::-webkit-scrollbar-track { background: transparent !important; }
::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, .2) !important; border: 0 !important; border-radius: 4px; box-shadow: none !important; }
::-webkit-scrollbar-thumb:hover { background: rgba(247, 134, 244, .55) !important; }

/* Шапка сайта: матовое стекло, кнопки одной высоты */
.pp-top-bar { background: rgba(38, 39, 44, .66) !important; backdrop-filter: blur(18px) saturate(1.3); border-bottom: 1px solid rgba(255, 255, 255, .08); box-shadow: none !important; }
.pp-top-bar-tabs { background: transparent !important; border: 0 !important; box-shadow: none !important; }
.pp-top-bar-search { background: rgba(255, 255, 255, .06) !important; border: 1px solid rgba(255, 255, 255, .1) !important; border-radius: 10px !important; box-shadow: none !important; }
.pp-top-bar-create-char { height: 34px !important; padding: 0 14px !important; background: rgba(247, 134, 244, .12) !important; border: 1px solid rgba(247, 134, 244, .4) !important; border-radius: 10px !important; box-shadow: none !important; transition: background .2s; }
.pp-top-bar-create-char, .pp-top-bar-create-char * { font-size: 14px !important; font-weight: 600 !important; letter-spacing: 0 !important; color: #ffd9fd !important; text-shadow: none !important; }
.pp-top-bar-create-char:hover { background: rgba(247, 134, 244, .24) !important; }

/* Панель профиля: приклеена к левому краю */
.profile-uc-background-flex { background: rgba(46, 48, 54, .55) !important; border: 1px solid rgba(255, 255, 255, .09) !important; backdrop-filter: blur(26px) saturate(1.25); box-shadow: 0 24px 60px rgba(0, 0, 0, .28) !important; }
.profile-background-box-1, .profile-background-box-2, .profile-background-box-3 { display: none !important; }
.profile-info-stack { gap: 18px !important; }
.profile-info-hstack { flex-direction: column !important; align-items: stretch !important; gap: 0 !important; }
.pp-uc-avatar-container { width: auto !important; margin: -20px -20px 0 !important; }
.pp-uc-avatar { width: 100% !important; max-width: none !important; height: auto !important; aspect-ratio: 1 / 1.02; object-fit: cover; object-position: 50% 15%; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; mask-image: linear-gradient(#000 52%, transparent 98%); -webkit-mask-image: linear-gradient(#000 52%, transparent 98%); }
.profile-info-stack-inner { position: relative; z-index: 1; display: grid !important; grid-template-columns: 1fr auto; align-items: center !important; gap: 8px 12px !important; margin-top: -58px !important; }
.profile-info-stack-inner-flex { grid-column: 1 / -1; margin: 0 !important; }
.pp-uc-title { font-size: 30px !important; font-weight: 700 !important; line-height: 1.12 !important; letter-spacing: -.02em !important; overflow-wrap: anywhere; white-space: normal !important; color: #fff !important; text-shadow: 0 2px 16px rgba(20, 20, 26, .9) !important; }
.pp-uc-followers-count { font-size: 14px !important; font-weight: 500 !important; color: #c4c5cf !important; }
.pp-uc-followers-count span:first-child { color: ${pink} !important; font-weight: 700; }
.pp-uc-member-since { justify-self: end; font-size: 13px !important; font-weight: 400 !important; color: #a3a5b1 !important; }
.profile-badges { grid-column: 1 / -1; grid-row: 3; flex-wrap: wrap; }

/* Follow и Options */
.profile-info-stack > div:last-child { order: 1; }
.profile-info-stack > div:last-child > div { margin-top: 0 !important; gap: 10px !important; }
.pp-uc-follow-flex, .pp-uc-follow-button { flex: 1 !important; }
.pp-uc-follow-button, .pp-uc-options-menu { box-sizing: border-box; height: 42px !important; font-size: 15px !important; font-weight: 600 !important; letter-spacing: 0 !important; text-transform: none !important; text-shadow: none !important; border-radius: 11px !important; transition: filter .2s, background .2s; }
.pp-uc-follow-button { width: 100%; color: #2a1230 !important; background: linear-gradient(100deg, #f9a1f3, #c79bff) !important; border: 0 !important; box-shadow: 0 8px 22px rgba(214, 120, 240, .28) !important; }
.pp-uc-follow-button::before, .pp-uc-follow-button::after { display: none !important; }
.pp-uc-follow-button * { z-index: 1; color: inherit !important; }
.pp-uc-follow-button:hover { filter: brightness(1.08); }
.pp-uc-options-menu { color: #ececf1 !important; background: rgba(255, 255, 255, .07) !important; border: 1px solid rgba(255, 255, 255, .13) !important; box-shadow: none !important; }
.pp-uc-options-menu:hover { background: rgba(255, 255, 255, .14) !important; }
.pp-uc-options-menu-list, .pp-top-bar-app-menu-list, .react-select__menu { background: #2f3137 !important; border: 1px solid rgba(255, 255, 255, .13) !important; border-radius: 12px !important; box-shadow: 0 18px 44px rgba(0, 0, 0, .45) !important; overflow: hidden; }

/* Выпадающие меню */
.pp-uc-options-menu-list, .react-select__menu, .pp-top-bar-app-menu-list { box-sizing: border-box; padding: 6px !important; }
.react-select__menu-list { padding: 0 !important; }
.pp-uc-options-menu-item, .pp-top-bar-app-menu-list-item, .react-select__option { box-sizing: border-box; width: 100%; padding: 9px 12px !important; font-family: inherit !important; font-size: 14px !important; font-weight: 500 !important; line-height: 1.4 !important; text-align: left !important; color: #ececf1 !important; background: transparent !important; border-radius: 8px !important; transition: background .15s; }
.react-select__menu { left: auto !important; right: 0 !important; width: max-content !important; min-width: 100% !important; }
.react-select__option { white-space: nowrap; }
.pp-uc-options-menu-item:hover, .pp-top-bar-app-menu-list-item:hover, .react-select__option:hover, .react-select__option--is-selected { color: #ffd9fd !important; background: rgba(247, 134, 244, .16) !important; }

/* Bio */
.profile-about-me { order: 2; margin: 0 !important; }
.bio-banner { display: flex; flex-direction: column; gap: 20px; font-size: 14px; line-height: 1.55; overflow: visible; background: none; border: 0; border-radius: 0; box-shadow: none; backdrop-filter: none; }
.profile-about-me .bio-banner :is(h4, p) { margin: 0; font-family: inherit; font-weight: 400; }
.profile-about-me .j2-lead { font-size: 15px; color: #dcdde4; }
.profile-about-me .j2-set h4 { margin-bottom: 9px; font-size: 13px; font-weight: 500; color: #a3a5b1; }
.j2-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.j2-tags span { padding: 4px 11px; font-size: 13px; font-weight: 500; line-height: 18px; color: #ffe3fd; background: rgba(247, 134, 244, .13); border: 1px solid rgba(247, 134, 244, .34); border-radius: 8px; transition: background .2s; }
.j2-tags span:hover { background: rgba(247, 134, 244, .28); }
.j2-no .j2-tags span { color: #b9bac5; background: var(--bio-panel); border-color: var(--bio-line); }
.j2-list { overflow: hidden; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: var(--bio-radius); }
.j2-more + .j2-more { border-top: 1px solid var(--bio-line); }
.j2-more summary { display: flex; justify-content: space-between; align-items: center; padding: 11px 14px; font-weight: 600; list-style: none; cursor: pointer; transition: background .2s; }
.j2-more summary:hover { background: rgba(255, 255, 255, .06); }
.j2-more summary::-webkit-details-marker { display: none; }
.j2-more summary::after { content: ""; flex: none; width: 7px; height: 7px; margin: 0 3px 4px 10px; border: solid var(--bio-accent); border-width: 0 2px 2px 0; transform: rotate(45deg); transition: transform .2s; }
.j2-more[open] summary::after { transform: translateY(4px) rotate(225deg); }
.profile-about-me .j2-more p { padding: 0 14px 13px; color: #c4c5cf; }
.j2-links { display: flex; flex-wrap: wrap; gap: 8px; }
.profile-about-me .j2-links a { flex: 1; padding: 9px 10px; text-align: center; font-weight: 600; color: var(--bio-text); text-decoration: none; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: 11px; transition: background .2s, border-color .2s; }
.profile-about-me .j2-links a:hover { background: rgba(247, 134, 244, .14); border-color: rgba(247, 134, 244, .5); }

/* Вкладки, поиск и фильтры */
.pp-tabs-wrapper { width: 100% !important; height: 44px !important; gap: 26px; background: transparent !important; border: 0 !important; border-bottom: 1px solid rgba(255, 255, 255, .12) !important; border-radius: 0 !important; box-shadow: none !important; }
.pp-tabs-button { flex: none !important; width: auto !important; height: 44px !important; padding: 0 2px !important; font-size: 17px !important; font-weight: 600 !important; letter-spacing: 0 !important; text-transform: none !important; color: #a3a5b1 !important; background: transparent !important; border-bottom: 2px solid transparent !important; }
.pp-tabs-button[aria-selected=true] { color: #fff !important; border-bottom-color: ${pink} !important; }
.pp-tabs-button:hover { color: #fff !important; }
.pp-tabs-indicator { display: none !important; }
.pp-pg-total { padding-left: 0 !important; font-size: 14px !important; color: #c4c5cf !important; background: transparent !important; border: 0 !important; box-shadow: none !important; }
.pp-fl-search-input, .pp-fl-filter-button, .react-select__control { box-sizing: border-box; height: 40px !important; min-height: 40px !important; font-size: 14px !important; background: rgba(255, 255, 255, .06) !important; border: 1px solid rgba(255, 255, 255, .12) !important; border-radius: 11px !important; box-shadow: none !important; }
.pp-fl-filter-button:hover, .react-select__control:hover { border-color: rgba(247, 134, 244, .5) !important; }
${pager(40, 6)}.pp-pg-page-button, .pp-pg-dots, .pp-pg-prev-button, .pp-pg-next-button { font-family: inherit !important; font-size: 15px !important; font-weight: 600 !important; color: #dcdde4 !important; background: rgba(255, 255, 255, .06) !important; border: 1px solid rgba(255, 255, 255, .12) !important; border-radius: 11px !important; }
.pp-pg-page-button.pp-pg-page-button-active { color: #26272c !important; background: ${pink} !important; border-color: ${pink} !important; }
@media (hover: hover) { .pp-pg-page-button:hover, .pp-pg-dots:hover, .pp-pg-prev-button:hover, .pp-pg-next-button:hover { border-color: ${pink} !important; } }

/* Окно фильтров */
.chakra-modal__content { color: #ececf1 !important; background: #2f3137 !important; border: 1px solid rgba(255, 255, 255, .13) !important; border-radius: 16px !important; box-shadow: 0 24px 60px rgba(0, 0, 0, .5) !important; }
.chakra-modal__header, .pp-fl-tags-heading { color: #fff !important; }
.pp-fl-tags-heading { font-size: 14px !important; font-weight: 500 !important; color: #a3a5b1 !important; }
.chakra-modal__close-btn { color: #c4c5cf !important; border-radius: 9px !important; }
.chakra-modal__close-btn:hover { color: #fff !important; background: rgba(255, 255, 255, .1) !important; }
.chakra-modal__content [class*="_tag_"] { height: 30px !important; min-height: 30px !important; padding: 0 11px !important; font-family: inherit !important; font-size: 14px !important; font-weight: 500 !important; color: #dcdde4 !important; background: rgba(255, 255, 255, .06) !important; border: 1px solid rgba(255, 255, 255, .12) !important; border-radius: 8px !important; box-shadow: none !important; text-shadow: none !important; }
.chakra-modal__content [class*="_tag_"]:hover { color: #ffd9fd !important; border-color: rgba(247, 134, 244, .5) !important; }
.chakra-modal__content [class*="_tagSelected_"] { color: #ffe3fd !important; background: rgba(247, 134, 244, .26) !important; border-color: ${pink} !important; }
.chakra-modal__content [class*="_divider_"] { color: rgba(255, 255, 255, .25) !important; }
.pp-fl-tags-container [class*="_gradient"] { display: none !important; }
.pp-fl-tags-container [class*="_navigationButton_"], .pp-fl-tags-expand { color: #ececf1 !important; background: #3d3f46 !important; border: 1px solid rgba(255, 255, 255, .13) !important; border-radius: 9px !important; }
.pp-fl-tags-container [class*="_navigationButton_"]:hover, .pp-fl-tags-expand:hover { color: #ffd9fd !important; background: #55465a !important; }

/* Карточки ботов: картинка уходит в стекло, имя стоит на переходе */
.pp-cc-gradient-1, .pp-cc-gradient-3, .pp-cc-star-line { display: none !important; }
.pp-cc-gradient-2 { background: rgba(44, 45, 52, .72) !important; border: 1px solid rgba(255, 255, 255, .1) !important; border-radius: 16px !important; box-sizing: border-box; backdrop-filter: blur(20px); transition: border-color .25s; }
.pp-cc-wrapper { border-radius: 16px !important; transition: transform .25s, box-shadow .25s; }
.pp-cc-wrapper:hover { transform: translateY(-4px); box-shadow: 0 18px 38px rgba(0, 0, 0, .36); }
.pp-cc-wrapper:hover .pp-cc-gradient-2 { border-color: rgba(247, 134, 244, .7) !important; }
.profile-character-card-stack { min-height: 100%; gap: 8px !important; }
.profile-character-card-stack > * { flex: none; }
.profile-character-card-stack-link-component { display: flex !important; flex-direction: column; }
.profile-character-card-avatar-aspect-ratio { order: 0; margin: 1px 1px 0; overflow: hidden; border-radius: 15px 15px 0 0; }
.pp-cc-avatar { border-radius: 0 !important; mask-image: linear-gradient(#000 62%, transparent); -webkit-mask-image: linear-gradient(#000 62%, transparent); }
.profile-character-card-stack-link-component-box { position: relative; z-index: 1; order: 1; margin-top: -34px; padding: 0 14px !important; }
.pp-cc-name { white-space: normal !important; font-size: 16px !important; font-weight: 700 !important; line-height: 1.25 !important; text-align: left !important; overflow-wrap: anywhere; color: #fff !important; text-shadow: 0 1px 10px rgba(20, 20, 26, .95); display: -webkit-box !important; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.pp-cc-wrapper:hover .pp-cc-name { color: #ffc4fb !important; }
.profile-character-card-creator-name-link { margin-top: -5px !important; padding: 0 14px !important; }
.pp-cc-creator-name { font-size: 12.5px !important; font-weight: 500 !important; color: #c0a8ff !important; }
.profile-character-card-description-box { padding: 0 14px !important; }
.pp-cc-description { margin: 0 !important; }
.pp-cc-description, .pp-cc-description * { font-size: 13px !important; line-height: 1.45 !important; text-align: left !important; }
.pp-cc-tags { height: auto !important; max-height: none !important; margin: 2px 0 6px !important; padding: 0 14px !important; }
.pp-cc-tags ul { height: auto !important; max-height: none !important; justify-content: flex-start !important; align-items: center !important; gap: 5px !important; }
.pp-cc-tags-wrap { height: auto !important; margin: 0 !important; }
.pp-cc-tags-item { height: 24px !important; min-height: 0 !important; padding: 0 9px !important; font-size: 12px !important; font-weight: 500 !important; line-height: 22px !important; color: #dcdde4 !important; background: rgba(255, 255, 255, .06) !important; border: 1px solid rgba(255, 255, 255, .12) !important; border-radius: 7px !important; box-sizing: border-box; }
.pp-cc-tags-item.pp-tag-limitless { color: #f1e6ff !important; background: rgba(142, 108, 230, .4) !important; border-color: rgba(170, 140, 255, .55) !important; }
.pp-cc-tags-custom { color: #ffb8f9 !important; }
.profile-character-card-box { position: static !important; justify-content: flex-start !important; margin: auto 14px 0 !important; padding: 9px 0 11px !important; border-top: 1px solid rgba(255, 255, 255, .09); }
.pp-cc-tokens-count { font-family: inherit !important; font-size: 12px !important; color: #a3a5b1 !important; }
.profile-character-card-stats-box { z-index: 2; top: 10px !important; right: 10px !important; }
.pp-cc-ribbon { position: static !important; filter: none !important; }
.pp-cc-ribbon-wrap { padding: 4px 9px !important; font-size: 12px !important; color: #fff !important; background: rgba(30, 30, 36, .74) !important; border-radius: 9px !important; clip-path: none !important; backdrop-filter: blur(8px); }
/* Колокольчик: стеклянная кнопка, цифра на углу и не закрывает значок */
.pp-top-bar-notifications-button { box-sizing: border-box; width: 40px !important; height: 40px !important; padding: 0 !important; background: rgba(142, 108, 230, .2) !important; border: 1px solid rgba(170, 140, 255, .4) !important; border-radius: 12px !important; transition: border-color .2s, background .2s; }
.pp-top-bar-notifications-button:hover { background: rgba(247, 134, 244, .2) !important; border-color: rgba(247, 134, 244, .7) !important; }
.pp-top-bar-notifications-button .pp-top-bar-notifications-icon { color: #f1e6ff !important; }
.pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -7px !important; right: -7px !important; min-width: 20px !important; height: 20px !important; color: #2a1030 !important; background: linear-gradient(140deg, #ffb8f9, #f786f4) !important; border-radius: 10px !important; box-shadow: 0 0 0 2px #2c2d34 !important; }
/* Шапка телефона ниже: кнопка целиком внутри неё */
.pp-top-header .pp-top-bar-notifications-button { width: 32px !important; min-width: 0 !important; height: 32px !important; min-height: 0 !important; margin: 5px 4px 3px !important; border-radius: 10px !important; }
.pp-top-header .pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -3px !important; right: -4px !important; min-width: 16px !important; height: 16px !important; padding: 0 4px !important; font-size: 10px !important; line-height: 16px !important; }
/* Скрипты: то же матовое стекло, что у карточек ботов. Значок слева, метка справа, внизу чьи это боты */
.profile-script-card { display: flex !important; flex-direction: column; min-height: 206px; padding: 78px 18px 14px !important; overflow: hidden; background: radial-gradient(90% 80% at 0 0, rgba(142, 108, 230, .3), transparent), rgba(44, 45, 52, .72) !important; border: 1px solid rgba(255, 255, 255, .1) !important; border-radius: 16px !important; box-shadow: none !important; transition: border-color .2s, transform .2s; }
.profile-script-card::before { content: "{ }"; position: absolute; left: 18px; top: 18px; width: 46px; height: 46px; font: 700 19px/44px "Share Tech Mono", monospace; text-align: center; color: #fff; background: linear-gradient(140deg, #f786f4, #8e6ce6); border-radius: 13px; box-shadow: 0 8px 20px rgba(142, 108, 230, .35); }
.profile-script-card:nth-child(3n + 2) { background: radial-gradient(90% 80% at 0 0, rgba(247, 134, 244, .2), transparent), rgba(44, 45, 52, .72) !important; }
.profile-script-card:nth-child(3n + 2)::before { background: linear-gradient(140deg, #ffb8f9, #d45fd0); box-shadow: 0 8px 20px rgba(247, 134, 244, .28); }
.profile-script-card:nth-child(3n) { background: radial-gradient(90% 80% at 0 0, rgba(110, 140, 255, .24), transparent), rgba(44, 45, 52, .72) !important; }
.profile-script-card:nth-child(3n)::before { background: linear-gradient(140deg, #a9b8ff, #6a5be0); box-shadow: 0 8px 20px rgba(110, 120, 255, .32); }
.profile-script-card > span { position: absolute; right: 14px; top: 14px; padding: 0 10px !important; font-size: 12px !important; font-weight: 500 !important; line-height: 24px !important; color: #f1e6ff !important; background: rgba(142, 108, 230, .4) !important; border: 1px solid rgba(170, 140, 255, .55) !important; border-radius: 7px !important; }
.profile-script-card h3 { margin: 0 0 4px !important; font-size: 17px !important; font-weight: 700 !important; line-height: 1.25 !important; color: #fff !important; overflow-wrap: anywhere; }
.profile-script-card p { margin: 0 0 14px !important; font-size: 12.5px !important; line-height: 1.4 !important; color: #a3a5b1 !important; opacity: 1; }
.profile-script-card > div:last-child { margin: auto -18px 0; padding: 12px 18px 0; border-top: 1px solid rgba(255, 255, 255, .09); }
.profile-script-card img, .profile-script-card img ~ span { box-sizing: border-box; width: 34px !important; height: 34px !important; margin: 0 -8px 0 0 !important; border: 2px solid #35363f !important; border-radius: 50% !important; }
.profile-script-card img { object-fit: cover; object-position: 50% 10%; }
.profile-script-card img ~ span { font-size: 12px !important; font-weight: 600 !important; line-height: 30px !important; text-align: center; color: #f1e6ff !important; background: #6a4fb8 !important; }
@media (hover: hover) { .profile-script-card:hover { border-color: rgba(247, 134, 244, .7) !important; transform: translateY(-2px); } .profile-script-card:hover h3 { color: #ffc4fb !important; } }

/* Уведомления: широкая картинка слева, розовая полоса у новых */
.pp-top-bar-notifications-popover { width: min(420px, calc(100vw - 16px)) !important; background: #2d2f34 !important; border: 1px solid rgba(255, 255, 255, .14) !important; border-radius: 14px !important; box-shadow: 0 18px 44px rgba(0, 0, 0, .45) !important; overflow: hidden; }
.pp-top-bar-notifications-popover-header, .pp-top-bar-notifications-view-all { background: rgba(255, 255, 255, .05) !important; }
.pp-top-bar-notifications-item { box-sizing: border-box; min-height: 108px; align-items: center !important; overflow: hidden; border-bottom: 1px solid rgba(255, 255, 255, .07) !important; }
.pp-top-bar-notifications-item-avatar-section { position: absolute !important; inset: 0 auto 0 0; width: 56%; min-width: 0 !important; padding: 0 !important; }
.pp-top-bar-notifications-item-avatar { width: 100% !important; height: 100% !important; border-radius: 0 !important; }
.pp-top-bar-notifications-item-avatar img { width: 100% !important; max-width: none !important; height: 100% !important; object-fit: cover; object-position: 50% 16%; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; transform: none !important; }
.pp-top-bar-notifications-item-avatar-section::after { content: ""; position: absolute; inset: 0 -1px 0 0; background: linear-gradient(90deg, rgba(45, 47, 52, .05), rgba(45, 47, 52, .55) 45%, #2d2f34 96%); }
.pp-top-bar-notifications-item-content-wrapper { position: relative; z-index: 1; padding: 12px 46px 12px 148px !important; background: transparent !important; text-shadow: 0 1px 4px rgba(0, 0, 0, .8); }
.pp-top-bar-notifications-item > [class*="_unreadIndicator_"] { z-index: 2; inset: auto 20px 16px auto !important; width: 10px !important; height: 10px !important; background: linear-gradient(135deg, #ff7be6, #8b5cf6) !important; border-radius: 50% !important; box-shadow: 0 0 0 4px rgba(247, 134, 244, .22), 0 0 14px rgba(247, 134, 244, .8) !important; }
.pp-top-bar-notifications-item[data-read="false"] { background: linear-gradient(90deg, transparent 45%, rgba(247, 134, 244, .16)) !important; }
.pp-top-bar-notifications-item-archive-section { z-index: 2; }

/* Подвал сайта: тихая строка поверх фона, ссылки светлеют только под курсором */
.pp-footer { position: relative; z-index: 1; font-size: 12px !important; font-weight: 400 !important; color: #92949f !important; background: transparent !important; border-top: 1px solid rgba(255, 255, 255, .07) !important; }
.pp-footer * { font-family: inherit !important; font-size: inherit !important; font-weight: 400 !important; color: inherit !important; text-decoration: none !important; }
.pp-footer strong { font-weight: 600 !important; }
.pp-footer svg { width: 12px; height: 12px; }
.pp-footer > div > div > span { opacity: .4; }
.pp-footer a:hover, .pp-footer button:hover { color: #ececf1 !important; }

@media (min-width: 768px) {
  .pp-footer > div { flex-flow: row nowrap !important; gap: 16px !important; max-width: none !important; height: 100%; }
  .pp-footer > div > * { flex: none !important; flex-wrap: nowrap !important; margin: 0 !important; white-space: nowrap; }
  .pp-footer > div > p { margin-right: auto !important; }
}

/* Компьютер: панель во всю высоту, боты справа */
@media (min-width: 1025px) {
  main:has(> .profile-page-container) { padding-top: 0 !important; padding-left: 0 !important; }
  .profile-page-container { margin-left: 0 !important; padding-top: 0 !important; padding-left: 0 !important; max-width: none !important; }
  .profile-page-flex { flex-direction: row !important; align-items: flex-start !important; gap: 36px !important; margin-top: 0 !important; padding-top: 0 !important; }
  .profile-uc-background-flex { position: sticky !important; top: 56px !important; flex: none !important; box-sizing: border-box; width: 372px !important; min-width: 0 !important; height: calc(100vh - 56px); padding: 20px 20px 28px !important; overflow: hidden auto; border-width: 0 1px 0 0 !important; border-radius: 0 !important; }
  .profile-info-wrapper-box { width: 100% !important; }
  .profile-page-container-flex-box { flex: 1 1 0 !important; width: auto !important; min-width: 0 !important; max-width: none !important; padding-top: 20px; padding-bottom: 84px !important; }
  /* Подвал сайта стоит под ботами, а панель идёт до самого низа страницы */
  .pp-footer { position: absolute !important; right: 48px; bottom: 0; left: 408px; box-sizing: border-box; height: 48px; min-height: 0 !important; padding: 0 !important; }
  .pp-cc-list-container { grid-template-columns: repeat(auto-fill, minmax(228px, 1fr)) !important; gap: 20px !important; }
}
/* Планшет и узкий компьютер: в подвале остаётся имя сайта без девиза */
@media (min-width: 768px) and (max-width: 1300px) {
  .pp-footer > div { gap: 10px !important; }
  .pp-footer > div > p { font-size: 0 !important; }
  .pp-footer > div > p > * { font-size: 12px !important; }
  .pp-footer > div > p > span { margin-left: 10px; }
  .pp-footer > div > div { gap: 3px !important; }
}
@media (min-width: 1025px) and (max-width: 1130px) {
  .pp-footer { right: 20px; }
  .pp-footer > div > p > span { display: none; }
}
@media (max-width: 1024px) {
  .profile-uc-background-flex { padding: 20px !important; overflow: hidden !important; border-radius: 18px !important; }
  .profile-info-wrapper-box { width: 100% !important; }
  .pp-uc-avatar { aspect-ratio: 5 / 4; }
}
@media (max-width: 640px) {
  .pp-uc-title { font-size: 26px !important; }
  .pp-cc-name { font-size: 14px !important; }
  .profile-character-card-stack-link-component-box, .profile-character-card-creator-name-link, .profile-character-card-description-box, .pp-cc-tags { padding: 0 10px !important; }
  .profile-character-card-box { margin: auto 10px 0 !important; }
  .pp-top-bar-notifications-item-content-wrapper { padding-left: 116px !important; }
  .pp-footer { padding: 20px 16px 84px !important; }
}`
  };

  /* Светлые уведомления: без тёмной подложки, текст не заходит под корзину */

  /* ---------- миниатюры ---------- */
  const R = (x, y, w, h, f, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};${e || ''}"/>`, Q = (d, f, e) => `<path d="${d}" style="fill:${f};${e || ''}"/>`, N = (d, c, w, e) => `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w || 1};${e || ''}"/>`;
  const who = (x, y, s, skin, hair, wear) => Q(`M${x - 5 * s} ${y + 3 * s}q-1-${9 * s} ${5 * s}-${9 * s}t${5 * s} ${9 * s}v${4 * s}h-${10 * s}z`, hair) + Q(`M${x - 7 * s} ${y + 13 * s}q0-${7 * s} ${7 * s}-${7 * s}t${7 * s} ${7 * s}z`, wear) + `<circle cx="${x}" cy="${y}" r="${3.6 * s}" style="fill:${skin}"/>` + Q(`M${x - 3.8 * s} ${y - 1.2 * s}q0-${3.2 * s} ${3.8 * s}-${3.2 * s}t${3.8 * s} ${3.2 * s}q-${3.8 * s}-${2 * s}-${7.6 * s} 0z`, hair);
  const shot = body => `<svg viewBox="0 0 160 116" aria-hidden="true">${body}</svg>`;
  const top = (bg, line, ink, dot) => R(0, 0, 160, 7, bg) + N('M0 7h160', line, 1) + `<circle cx="9" cy="3.500" r="1.800" style="fill:${dot}"/>` + N('M15 3.500h6M24 3.500h6', ink, 1.2) + R(54, 1.700, 46, 3.600, 'none', `stroke:${ink};stroke-width:.6`) + N('M124 3.500h16', ink, 1.6) + `<circle cx="150" cy="3.500" r="1.800" style="fill:${ink}"/>`;
  const blob = (x, y, r, c, o) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${c};opacity:${o}"/>`, pill = (x, y, w, h, f, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" style="fill:${f};${e || ''}"/>`;
  const THUMB = {
    jan: (() => { const p = '#f786f4', g = '#3a3c43'; return shot(R(0, 0, 160, 116, '#26272c') + blob(70, 40, 34, p, .13) + blob(130, 90, 40, '#8e6ce6', .2) + blob(120, 20, 22, '#787ca0', .25) + top('#2b2d31', '#44464d', '#c9c9d2', p) + R(0, 7.5, 44, 109, '#3a3640') + R(5, 12, 34, 34, '#57445c') + who(22, 27, 1.35, '#f0d9e6', '#1d1a22', p) + N('M5 52h24', '#fff', 3) + N('M5 57.500h15', p, 1.4) + R(5, 62, 22, 6, p) + R(29, 62, 10, 6, g) + N('M5 73h33M5 76.500h27', '#c9c9d2', 1) + [[5, 11], [18, 9], [29, 10], [5, 14], [21, 12]].map(([x, w], i) => R(x, i < 3 ? 81 : 88, w, 5, '#5d3f62', `stroke:${p};stroke-width:.5`)).join('') + R(5, 97, 34, 6, g) + R(5, 105, 34, 6, g) + N('M52 15h16', p, 1.6) + N('M72 15h12', '#c9c9d2', 1.4) + R(128, 12, 25, 5, g) + [0, 1, 2, 3, 4, 5].map(i => { const x = 52 + i % 3 * 35, y = 23 + (i > 2 ? 48 : 0); return R(x, y, 31, 44, '#313338', 'stroke:#8e6ce6;stroke-width:.7') + R(x + 2, y + 2, 27, 25, '#4a4256') + who(x + 15.5, y + 13, .95, '#f0d9e6', '#17151c', i % 2 ? '#8e6ce6' : p) + N(`M${x + 3} ${y + 31}h18`, '#fff', 1.4) + N(`M${x + 3} ${y + 36}h8M${x + 13} ${y + 36}h10`, p, 2.2, 'opacity:.6') + N(`M${x + 3} ${y + 40.5}h14`, '#c9c9d2', .8); }).join('')); })(),
    win: (() => {
      const k = '#30302b', p = '#faf3e7', g = '#79cf6f', box = (x, y, w, h, f) => R(x + 2, y + 2, w, h, k) + R(x, y, w, h, f, `stroke:${k};stroke-width:1.200`), dots = (x, y) => `<circle cx="${x}" cy="${y}" r="1.100" style="fill:${k}"/>` + [4, 8].map(d => `<circle cx="${x + d}" cy="${y}" r="1.100" style="fill:none;stroke:${k};stroke-width:.7"/>`).join('');
      return shot(R(0, 0, 160, 116, g) + top(p, k, k, '#8b7be0') + box(7, 12, 145, 60, p) + dots(11, 15.500) + N('M71 15.500h17', k, 1.6) + N('M7 19h145M39 19v53M67 19v53M125 19v53', k, 1.1)
        + box(11, 22.500, 23, 22, '#d9cdb8') + who(22.500, 32, .92, p, k, g) + N('M11 50.500h22', k, 2.6) + N('M11 55h15', k, 1.2) + box(11, 59, 17, 6, g)
        + N('M43 24h14', k, 1.6) + R(44, 28, 20, 5, g) + N('M46 30.500h10M46 36.500h12M46 41.500h9M46 46.500h13M43 53h17', k, 1.3)
        + `<circle cx="73" cy="26" r="2.600" style="fill:${k}"/><circle cx="73" cy="40" r="2.600" style="fill:${k}"/>` + N('M78 24.500h14', k, 1.5) + N('M78 28.500h41M78 32h32', k, 1, 'opacity:.65') + N('M78 38.500h14', k, 1.5) + box(78, 42, 32, 18, k) + Q('M78 60l10-11 7 7 5-5 10 9z', p) + box(110, 63.500, 11, 5, g) + N('M71 66h24', k, 1, 'opacity:.6')
        + box(129, 24, 19, 5, p) + N('M129 36h8M129 43h6M129 50h8', k, 2.2) + N('M129 39h19M129 46h19M129 53h19', k, .7, 'stroke-dasharray:1 1') + box(129, 57, 19, 6, g)
        + box(7, 80, 145, 40, p) + dots(11, 83.500) + N('M71 83.500h17M7 87h145', k, 1.3) + R(11, 90.500, 18, 5, g, `stroke:${k}`) + R(30, 90.500, 18, 5, p, `stroke:${k}`)
        + ['#a9e0a2', '#f8d06b', '#f2a9cf', '#9cc4f2'].map((c, i) => box(11 + i * 34.500, 99.500, 30, 22, c) + R(11 + i * 34.500, 103.500, 30, 14, k) + who(26 + i * 34.500, 111, .8, c, p, c)).join(''));
    })()
  };

  /* Стили профиля лежат в «своём CSS» между метками, по ним их узнаёт JPProfiles.strip */
  const DONE = { jan, win, cute: JPCute, punk: JPPunk }, EN = { jan: 'Janitor 2.0', win: 'Window', cute: 'Hypercute', punk: 'Anime-punk' }, frame = JPProfiles.make;
  const make = k => { const x = DONE[k]; return x ? Object.assign(JP.blank(), { html: x.html, css: `/* Ready-made profile: ${EN[k]} */\n${JPLang.comments(x.css)}\n/* End of ready-made profile */`, theme: { ...x.theme }, head: x.head ? { ...x.head } : null }) : frame(k); };
  const FRAMES = Object.keys(JPProfiles.LIST);
  Object.assign(JPProfiles, {
    make, LIST: { ...DONE, ...JPProfiles.LIST }, THUMB: { ...THUMB, cute: JPCute.thumb, punk: JPPunk.thumb, ...JPProfiles.THUMB }, EN: { ...EN, ...JPProfiles.EN },
    ABOUT: { jan: 'Привычный Janitor с матовым стеклом и Bio у левого края', win: 'Окно чата с каналами и лентой', cute: JPCute.about, punk: JPPunk.about, ...JPProfiles.ABOUT },
    GROUPS: [['Готовые профили', Object.keys(DONE)], ['Шаблон всей страницы', FRAMES]]
  });
})();
