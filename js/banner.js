/* Конструктор баннера Bio: блоки, готовые заготовки и тема (цвета, шрифт, отступы). */
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E');
  const stub = (w, h, t) => `data:image/svg+xml,${esc(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><rect width='${w}' height='${h}' fill='#8886'/><text x='50%' y='50%' fill='#fff' font-family='Arial' font-size='${Math.round(h / 9)}' text-anchor='middle' dominant-baseline='middle'>${t}</text></svg>`)}`;

  /* key: [название, HTML, CSS] */
  const BLOCKS = {
    cover: ['Обложка', `<div class="bio-cover"><img class="bio-cover-img" src="${stub(800, 260, 'Your cover')}" alt=""></div>`,
      `.bio-cover { overflow: hidden; border-radius: var(--bio-radius); border: 1px solid var(--bio-line); }\n.bio-cover-img { display: block; width: 100%; height: 170px; object-fit: cover; }`],
    head: ['Аватар и имя', `<div class="bio-head"><img class="bio-avatar" src="${stub(120, 120, 'Avatar')}" alt=""><div class="bio-head-text"><div class="bio-name">Your name</div><div class="bio-sub">they / them, bot creator</div></div></div>`,
      `.bio-head { display: flex; align-items: center; gap: 14px; }\n.bio-avatar { width: 84px; height: 84px; flex: none; object-fit: cover; border-radius: var(--bio-radius); border: 2px solid var(--bio-accent); }\n.bio-head-text { min-width: 0; }\n.bio-name { font-size: 28px; line-height: 1.1; font-weight: 700; }\n.bio-sub { margin-top: 4px; font-size: 14px; color: var(--bio-accent); }`],
    title: ['Заголовок', '<div class="bio-title">About me</div>', `.bio-title { font-size: 18px; font-weight: 700; color: var(--bio-accent); border-bottom: 1px solid var(--bio-line); padding-bottom: 4px; }`],
    text: ['Текст', '<div class="bio-text">Hi! Tell people about yourself, your bots and what followers can expect.</div>', `.bio-text { font-size: 15px; line-height: 1.55; }`],
    panel: ['Плашка', '<div class="bio-panel bio-half"><div class="bio-panel-title">I like</div><div class="bio-panel-body">Historical plots, slow burn, noir.</div></div>',
      `.bio-panel { padding: 12px 14px; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: var(--bio-radius); }\n.bio-panel-title { font-weight: 700; color: var(--bio-accent); margin-bottom: 4px; }\n.bio-panel-body { font-size: 14px; line-height: 1.45; }`],
    tags: ['Теги', '<div class="bio-tags"><span class="bio-tag">ANY POV</span><span class="bio-tag">SCI-FI</span><span class="bio-tag">ANGST</span><span class="bio-tag">DEAD DOVE</span></div>',
      `.bio-tags { display: flex; flex-wrap: wrap; gap: 6px; }\n.bio-tag { padding: 3px 10px; font-size: 12px; font-weight: 700; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: var(--bio-radius); }`],
    links: ['Кнопки-ссылки', '<div class="bio-links"><a class="bio-link" href="https://discord.com">Discord</a><a class="bio-link" href="https://ko-fi.com">Ko-fi</a></div>',
      `.bio-links { display: flex; flex-wrap: wrap; gap: 8px; }\n.profile-about-me a.bio-link { flex: 1; padding: 9px 14px; text-align: center; font-weight: 700; text-decoration: none; color: var(--bio-bg); background: var(--bio-accent); border-radius: var(--bio-radius); }\n.profile-about-me a.bio-link:hover { filter: brightness(1.15); }`],
    quote: ['Цитата', '<div class="bio-quote">“Tell me if you find a mistake in a bot.”</div>', `.bio-quote { padding: 10px 14px; font-style: italic; background: var(--bio-panel); border-radius: var(--bio-radius); }`],
    rules: ['Список', '<ul class="bio-list"><li>Bot requests are open</li><li>Ask before you translate my bots</li><li>Send mistakes to me on Discord</li></ul>', `.bio-list { margin: 0; padding-left: 20px; list-style: square; font-size: 14px; line-height: 1.6; }\n.bio-list li::marker { color: var(--bio-accent); }`],
    spoiler: ['Спойлер', '<details class="bio-spoiler"><summary>Rules and warnings</summary><div class="bio-spoiler-body">This text opens on click.</div></details>',
      `.bio-spoiler { padding: 10px 14px; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: var(--bio-radius); }\n.bio-spoiler summary { cursor: pointer; font-weight: 700; }\n.bio-spoiler-body { margin-top: 8px; font-size: 14px; }`],
    stats: ['Цифры', '<div class="bio-stats"><div class="bio-stat"><b>56</b><span>bots</span></div><div class="bio-stat"><b>2,480</b><span>followers</span></div><div class="bio-stat"><b>2025</b><span>joined</span></div></div>',
      `.bio-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: center; }\n.bio-stat { padding: 10px 4px; background: var(--bio-panel); border-radius: var(--bio-radius); }\n.bio-stat b { display: block; font-size: 22px; line-height: 1.1; color: var(--bio-accent); }\n.bio-stat span { font-size: 12px; }`],
    image: ['Картинка', `<div class="bio-image bio-half"><img src="${stub(400, 300, 'Picture')}" alt=""></div>`, `.bio-image img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: var(--bio-radius); }`],
    line: ['Разделитель', '<div class="bio-line"></div>', `.bio-line { height: 1px; background: var(--bio-line); }`],
    grid: ['Сетка', '<div class="bio-grid"><div class="bio-panel"><div class="bio-panel-title">First</div><div class="bio-panel-body">Blocks inside sit in cells.</div></div><div class="bio-panel"><div class="bio-panel-title">Second</div><div class="bio-panel-body">Drag them or stretch them.</div></div></div>',
      `.bio-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }\n.bio-grid > * { min-width: 0; margin: 0; }\n.bio-wide { grid-column: 1 / -1; }\n@media (max-width: 480px) {\n  .bio-grid { grid-template-columns: minmax(0, 1fr); }\n}`],
    row: ['Ряд', '<div class="bio-row"><div class="bio-text">Left</div><div class="bio-text">Right</div></div>', `.bio-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }\n.bio-row > * { min-width: 0; margin: 0; }`],
    col: ['Столбик', '<div class="bio-col"><div class="bio-text">Top</div><div class="bio-text">Bottom</div></div>', `.bio-col { display: flex; flex-direction: column; gap: 10px; }\n.bio-col > * { min-width: 0; margin: 0; }`],
    drop: ['Выпадающий список', '<details class="bio-drop"><summary>Choose a section</summary><div class="bio-drop-list"><a href="https://discord.com">Discord</a><a href="https://ko-fi.com">Ko-fi</a><a href="https://janitorai.com">My bots</a></div></details>',
      `.bio-drop { position: relative; }\n.bio-drop > summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; list-style: none; cursor: pointer; font-weight: 700; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: var(--bio-radius); }\n.bio-drop > summary::-webkit-details-marker { display: none; }\n.bio-drop > summary::after { content: ""; flex: none; width: 8px; height: 8px; border: solid var(--bio-accent); border-width: 0 2px 2px 0; transform: translateY(-2px) rotate(45deg); }\n.bio-drop[open] > summary::after { transform: translateY(2px) rotate(-135deg); }\n.bio-drop-list { position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 5; max-height: 220px; overflow: auto; padding: 6px; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: var(--bio-radius); box-shadow: 0 12px 30px rgba(0, 0, 0, .45); }\n.profile-about-me .bio-drop-list > * { display: block; padding: 8px 10px; color: var(--bio-text); text-decoration: none; border-radius: var(--bio-radius); }\n.profile-about-me .bio-drop-list > *:hover { color: var(--bio-bg); background: var(--bio-accent); }\n.profile-about-me .bio-drop-list > .bio-grid { display: grid; }\n.profile-about-me .bio-drop-list > .bio-grid:hover { color: var(--bio-text); background: none; }\n.profile-about-me .bio-drop-list > .bio-pick { display: flex; align-items: center; gap: 12px; }\n.profile-about-me .bio-pick img { flex: none; width: 42px; height: 50px; max-width: none; margin: 0; object-fit: cover; object-position: 50% 15%; border-radius: var(--bio-radius); }\n.bio-pick span { min-width: 0; line-height: 1.3; }\n.bio-pick b, .bio-pick small { display: block; overflow-wrap: anywhere; }\n.bio-pick small { font-size: 12px; opacity: .75; }`],
    sticker: ['Стикер', '<div class="bio-sticker">NEW!</div>', `.bio-banner > .bio-sticker { justify-self: end; width: max-content; padding: 4px 12px; font-weight: 700; color: var(--bio-bg); background: var(--bio-accent); transform: rotate(6deg); }`]
  };

  const T = (bg, panel, text, accent, line, font, radius, extra) => Object.assign({ bg, panel, text, accent, line, font, radius, pad: 18, gap: 14, width: 480, image: '', cards: false, cols: 2, rowh: 0 }, extra);
  const PRESETS = {
    signal: { theme: T('#10201f', '#19312f', '#e4f1ec', '#ffb454', '#2f5450', 'Jura', 4) }
  };
  const FIELDS = [['bg', 'Фон', 'color'], ['panel', 'Фон карточек', 'color'], ['text', 'Текст', 'color'], ['accent', 'Акцент', 'color'], ['line', 'Рамки', 'color'], ['font', 'Шрифт', 'font'], ['radius', 'Скругление', 'range', 0, 40], ['pad', 'Отступ от края', 'range', 0, 60], ['width', 'Ширина баннера', 'range', 260, 1400], ['image', 'Фоновая картинка (https://…)', 'text']];

  const fontStack = f => { const g = /Georgia|Times|Garamond|Cardo|Cinzel|Crimson|Serif|Fraunces|Abril/.test(f) ? 'serif' : /Courier|VT323|Mono$|Elite/.test(f) ? 'monospace' : 'sans-serif'; return `${/\s|\d/.test(f) ? `'${f}'` : f}, ${g}`; };
  const url = u => u ? `url("${u.replace(/["\\\n]/g, '')}")` : '';

  function css(t, html) {
    const N = t.cols || 2;
    /* Блок рядом с баннером, а не внутри него, тоже должен знать цвета темы */
    const loose = () => { const x = document.createElement('template'); x.innerHTML = html; return [...x.content.querySelectorAll('[class*="bio-"]')].some(e => !e.closest('.bio-banner')); }, wide = t.full || !/bio-banner/.test(html) || loose();
    let s = `${wide ? '#root, ' : ''}.bio-banner {
  --bio-bg: ${t.bg};
  --bio-panel: ${t.panel};
  --bio-text: ${t.text};
  --bio-accent: ${t.accent};
  --bio-line: ${t.line};
  --bio-radius: ${t.radius}px;${wide ? '\n}\n.bio-banner {' : ''}
  display: grid;
  grid-template-columns: repeat(${N}, minmax(0, 1fr));${t.rowh ? `\n  grid-auto-rows: minmax(${t.rowh}px, auto);` : ''}
  gap: ${t.gap}px;
  box-sizing: border-box;
  width: 100%;
  max-width: ${t.width}px;
  margin: 0 auto;
  padding: ${t.pad}px;
  color: var(--bio-text);
  background: ${t.image ? `var(--bio-bg) ${url(t.image)} center / cover no-repeat` : 'var(--bio-bg)'};
  border: 1px solid var(--bio-line);
  border-radius: var(--bio-radius);
  font-family: ${fontStack(t.font)};
}
.bio-banner > * { grid-column: 1 / -1; min-width: 0; margin: 0; }
.bio-banner > .bio-half { grid-column: span ${Math.ceil(N / 2)}; }
@media (max-width: 480px) {
  .bio-banner > .bio-half { grid-column: 1 / -1; }
}`;
    Object.entries(BLOCKS).forEach(([k, b]) => { const cls = /class="(bio-[\w]+)/.exec(b[1])[1]; if (new RegExp(`["\\s]${cls}["\\s]`).test(html) && b[2]) s += `\n\n/* ${b[0]} */\n${b[2]}`; });
    if (window.JPBlocks) s += JPBlocks.css(html); if (window.JPStock) s += JPStock.css(html);
    return s;
  }
  const cardsCss = t => `.pp-cc-gradient-1 { display: none !important; }
.pp-cc-gradient-2, .pp-cc-gradient-3 { background: ${t.bg} !important; border-radius: ${t.radius}px !important; }
.pp-cc-wrapper { border: 1px solid ${t.line} !important; border-radius: ${t.radius}px !important; }
.pp-cc-name { color: ${t.accent} !important; font-family: ${fontStack(t.font)} !important; }
.pp-cc-description, .pp-cc-description * { color: ${t.text} !important; font-family: ${fontStack(t.font)} !important; }
.pp-cc-tags-item { color: ${t.text} !important; background: ${t.panel} !important; border-color: ${t.line} !important; border-radius: ${t.radius}px !important; }
.pp-cc-ribbon-wrap { color: ${t.bg} !important; background: ${t.accent} !important; border-radius: ${t.radius}px !important; }
.pp-cc-tokens-count, .pp-cc-creator-name { color: ${t.accent} !important; }
.profile-character-card-avatar-aspect-ratio { border-radius: ${t.radius}px !important; }`;

  /* Восстанавливает тему из ранее экспортированного кода */
  function readTheme(css) {
    const g = (re, d) => { const m = re.exec(css); return m ? m[1].trim() : d; }, t = { ...PRESETS.signal.theme };
    ['bg', 'panel', 'text', 'accent', 'line'].forEach(k => t[k] = g(new RegExp(`--bio-${k}:\\s*([^;]+)`), t[k]));
    t.radius = parseFloat(g(/--bio-radius:\s*([^;]+)/, t.radius)); t.gap = parseFloat(g(/\n\s*gap:\s*([^;]+)/, t.gap)); t.pad = parseFloat(g(/\n\s*padding:\s*([^;]+)/, t.pad));
    t.width = parseFloat(g(/max-width:\s*(\d+)px;/, t.width)); t.font = g(/font-family:\s*([^,;]+)/, t.font).replace(/'/g, ''); t.image = g(/url\("([^"]+)"\) center/, ''); t.cards = false; t.full = /#root, \.bio-banner/.test(css); t.cols = +g(/grid-template-columns:\s*repeat\((\d+)/, 2); t.rowh = +g(/grid-auto-rows:\s*minmax\((\d+)/, 0);
    return t;
  }
  window.JPBanner = { html: k => (k === 'bot' || k === 'bots' ? JPBots.html(k) : JPStock.html(k) || BLOCKS[k][1]), stub, BLOCKS, PRESETS, FIELDS, css, cardsCss, readTheme, fontStack };
})();
