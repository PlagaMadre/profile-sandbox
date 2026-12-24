/* Каркасы: раскладки больших профилей без оформления. Внутри обычные блоки Bio, расставленные по сетке.
   Ячейки записаны обычными правками, поэтому их видно в карте сетки и можно двигать мышкой.
   Каркас собран из секций; каждая секция добавляется и отдельно, во вкладке Bio. */
(function () {
  const R = k => JPBanner.html(k), raw = k => JPBanner.BLOCKS[k][1], pic = (w, h, t) => JPBanner.stub(w, h, t), OUT = 'https://discord.com', KO = 'https://ko-fi.com';
  const add = (html, c) => html.replace(/class="([^"]*)"/, (m, x) => `class="${x} ${c}"`).replace(/ bio-half(?=[ "])/, '');
  const title = t => `<div class="bio-title">${t}</div>`, text = t => `<div class="bio-text">${t}</div>`, col = (...L) => `<div class="bio-col">${L.join('')}</div>`, panel = (t, s) => `<div class="bio-panel"><div class="bio-panel-title">${t}</div><div class="bio-panel-body">${s}</div></div>`;
  const links = L => `<div class="bio-links">${L.map(([t, u]) => `<a class="bio-link" href="${u}">${t}</a>`).join('')}</div>`, WHERE = [['Link 1', OUT], ['Link 2', KO]];
  const image = (w, h, t) => `<div class="bio-image"><img src="${pic(w, h, t)}" alt=""></div>`, win = (t, s) => `<div class="bio-win"><div class="bio-win-bar">${t}</div><div class="bio-win-body">${s}</div></div>`, fold = (t, s, on) => `<details class="bio-spoiler"${on ? ' open' : ''}><summary>${t}</summary><div class="bio-spoiler-body">${s}</div></details>`;
  const shots = (n, c, t) => `<div class="bio-gallery bio-cols-${n}${c ? ' ' + c : ''}">${Array.from({ length: n }, (_, i) => `<details class="bio-shot"><summary><img src="${pic(300, 300, t + ' ' + (i + 1))}" alt=""></summary></details>`).join('')}</div>`;
  const facts = L => `<div class="bio-steps">${L.map(([a, b]) => `<div class="bio-step"><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;

  /* Подписи в каркасах нейтральные: место под текст, а не готовая фраза. fill меняет тексты обычного блока по порядку */
  const fill = (html, ...T) => { let i = 0; return html.replace(/>([^<>]*[^<>\s][^<>]*)</g, () => `>${T[i++ % T.length]}<`); }, YT = 'Your text', nth = (t, n) => Array.from({ length: n }, (_, i) => t + ' ' + (i + 1));
  const TAGS = () => fill(raw('tags'), ...nth('Tag', 4)), folds = n => nth('Title', n).map((t, i) => fold(t, YT, !i));

  /* ---------- сборщик секции ----------
     items: [HTML, колонка, ширина, ряд, высота]; правки ячеек и своих размеров складываются рядом с HTML */
  function build(make) {
    let n = 0; const base = {}, mobile = {}, mark = (html, css, phone) => { const s = 'jp-' + ++n; if (css) base['.' + s] = css; if (phone) mobile['.' + s] = phone; return add(html, s); };
    const grid = (N, items, css, phone) => {
      const one = phone && phone.cols || 1;
      return mark(`<div class="bio-grid">${items.map(([html, c, w, r = 1, h = 1]) => { const at = { 'grid-column': `${c} / span ${w}`, 'grid-row': `${r} / span ${h}` }, m = /^<[^>]*class="[^"]*\b(jp-\d+)/.exec(html), small = { 'grid-column': one > 1 ? 'auto' : '1 / -1', 'grid-row': 'auto' }; if (!m) return mark(html, at, small); base['.' + m[1]] = { ...base['.' + m[1]], ...at }; mobile['.' + m[1]] = { ...mobile['.' + m[1]], ...small }; return html; }).join('')}</div>`,
        { 'grid-template-columns': `repeat(${N}, minmax(0, 1fr))`, ...css }, { 'grid-template-columns': `repeat(${one}, minmax(0, 1fr))` });
    };
    const html = make({ mark, grid }); return { html, visual: { base, pc: {}, tablet: {}, mobile } };
  }
  /* Плитка: сама кнопка показывает название, щелчок раскрывает окно поверх всей группы */
  const tile = (mark, t, sub) => `<details class="bio-window bio-at-banner" name="bio-tiles-1">${mark(`<summary class="bio-tile">${t}</summary>`, { display: 'flex', 'align-items': 'flex-end', 'justify-content': 'flex-start', 'box-sizing': 'border-box', height: '118px', 'text-align': 'left', color: 'var(--bio-text)', 'background-color': 'var(--bio-panel)', border: '1px solid var(--bio-line)' }, { height: '84px' })}${win(t, sub)}</details>`;

  /* Событийные бейджи JanitorAI, те же, что стоят под ником: картинки с самого сайта. Лишние удаляются по одному */
  const earned = () => `<div class="bio-badges">${JPArt.BADGES.map(b => `<img src="${b[1]}" alt="${b[2]}">`).join('')}</div>`;

  /* [название, что делает, из каких ячеек рисуется значок, сборка] */
  const SEC = {
    cover: ['Широкая обложка', () => [[0, 0, 12, 6]], ({ mark }) => `<div class="bio-cover">${mark(`<img class="bio-cover-img" src="${pic(1360, 360, 'Your cover, 1360 × 360')}" alt="">`, { height: '360px' }, { height: '220px' })}</div>`],
    ticker: ['Бегущая строка', () => [[0, 2.500, 12, 1.500]], () => fill(R('marquee'), ...nth('Text', 4))],
    hero: ['Картинка в центре', () => [[3.500, 0, 5, 8], [0, 0, 3, 2], [0, 3, 3, 2], [0, 6, 3, 2], [9, 0, 3, 2], [9, 3, 3, 2], [9, 6, 3, 2]], ({ mark }) => add(fill(raw('around'), 'First line', 'Second line', ...nth('Title', 6).flatMap(t => [t, YT])).replace('<div class="bio-around-pic">', () => mark('<div class="bio-around-pic">', { 'min-height': '560px' }, { 'min-height': '340px' })), 'bio-around-ring')],
    tiles: ['Текст и плитки', () => [[0, 0, 4.500, 8], [5, 0, 2, 3.700], [7.500, 0, 2, 3.700], [10, 0, 2, 3.700], [5, 4.300, 2, 3.700], [7.500, 4.300, 2, 3.700], [10, 4.300, 2, 3.700]], ({ mark, grid }) => grid(12, [
      [col(title('Title'), text(YT), text(YT), TAGS()), 1, 5],
      [grid(3, nth('Tile', 6).map((t, i) => [tile(mark, t, YT), i % 3 + 1, 1, i / 3 + 1 | 0]), { position: 'relative' }, { cols: 2 }), 6, 7]])],
    windows: ['Окна в две колонки', () => [[0, 0, 7.500, 3.700], [0, 4.300, 7.500, 1.600], [0, 6.400, 7.500, 1.600], [8, 0, 4, 5], [8, 5.600, 4, 2.400]], ({ grid }) => grid(12, [
      [col(win('Window 1', '<div class="bio-col">' + text(YT) + links(WHERE) + '</div>'), win('Window 2', folds(3).join('')), win('Window 3', '<div class="bio-row">' + text(YT) + text(YT) + '</div>')), 1, 8],
      [col(win('Window 4', image(400, 300, 'Picture') + text(YT)), win('Gallery', shots(6, '', '').replace('bio-cols-6', 'bio-cols-3'))), 9, 4]], { 'align-items': 'start' })],
    spread: ['Портрет и карточки', () => [[0, 0, 3.400, 8], [4, 0, 4.800, 4.700], [4, 5.300, 4.800, 2.700], [9.400, 0, 2.600, 5.300], [9.400, 5.900, 2.600, 2.100]], ({ mark, grid }) => grid(12, [
      [mark(image(600, 860, 'Portrait'), { 'min-height': '480px' }, { 'min-height': '0' }), 1, 3, 1, 2],
      [col(fill(raw('head'), 'Your name', 'Subtitle'), fill(raw('quote'), 'Quote'), TAGS()), 4, 6], [add(raw('slides'), 'bio-sl-strip'), 4, 6, 2],
      [panel('Title', facts(nth('Line', 4).map(t => [t, YT]))), 10, 3], [panel('Links', links(WHERE)), 10, 3, 2]])],
    faq: ['Раскрывающиеся блоки', () => [[0, 0, 5.700, 2], [6.300, 0, 5.700, 2], [0, 3, 5.700, 2], [6.300, 3, 5.700, 2]], ({ grid }) => grid(2, nth('Title', 4).map((t, i) => [fold(t, YT), i % 2 + 1, 1, i / 2 + 1 | 0]), { 'align-items': 'start' })],
    people: ['Боты и друзья', () => [[0, 0, 2, 6], [2.500, 0, 2, 6], [5, 0, 2, 6], [7.800, .5, 1.200, 2.200], [9.300, .5, 1.200, 2.200], [10.800, .5, 1.200, 2.200], [7.800, 3.500, 1.200, 2.200], [9.300, 3.500, 1.200, 2.200], [10.800, 3.500, 1.200, 2.200]], ({ grid }) => grid(12, [[col(title('Bots'), JPBots.shelf(3, 'bio-bot-over', ['pic', 'name', 'go'])), 1, 7], [col(title('Friends'), shots(8, 'bio-ar-round', '').replace('bio-cols-8', 'bio-cols-4')), 8, 5]])],
    news: ['Две карточки', () => [[0, 0, 5.700, 5], [6.300, 0, 5.700, 5]], ({ grid }) => grid(2, [[panel('Title 1', YT), 1, 1], [panel('Title 2', facts(nth('Line', 2).map(t => [t, YT]))), 2, 1]])],
    linktags: ['Ссылки и теги', () => [[0, 0, 5, 3], [6, 0, 1.800, 1.200], [8.200, 0, 1.800, 1.200], [10.200, 0, 1.800, 1.200], [6, 1.800, 1.800, 1.200], [8.200, 1.800, 1.800, 1.200]], ({ grid }) => grid(12, [[col(title('Links'), links(WHERE)), 1, 5], [col(title('Tags'), TAGS()), 6, 7]])],
    column: ['Узкая колонка', () => [[3, 0, 6, 1.600], [3, 2.200, 6, 2.700], [3, 5.500, 6, 1], [3, 7, 6, 1]], ({ mark }) => col(raw('stats'), fill(raw('tabs'), 'Tab 1', YT, 'Tab 2', YT, 'Tab 3', YT), panel('Badges', mark(earned(), { display: 'grid', 'grid-template-columns': 'repeat(auto-fill, minmax(48px, 1fr))', 'justify-items': 'center' })), fold('Title 1', YT), fold('Title 2', YT), links(WHERE))],
    app: ['Каналы и колонка', () => [[0, 0, 2.700, 8], [3, 0, 5.700, 8], [9.300, 0, 2.700, 3.700], [9.300, 4.300, 2.700, 3.700]], ({ grid }) => grid(12, [[fill(raw('rooms'), 'Group 1', 'Channel 1', YT, 'Channel 2', YT, 'Channel 3', YT, 'Group 2', 'Channel 4', YT, 'Channel 5', YT), 1, 9], [col(image(500, 300, 'Picture'), panel('Title', YT), panel('Links', links(WHERE)), fill(raw('bars'), ...nth('Scale', 3))), 10, 3]])]
  };

  const WIDE = { '.profile-page-flex': { 'flex-direction': 'column', 'align-items': 'stretch' }, '.profile-uc-background-flex': { width: '100%', 'max-width': 'none' } };
  /* [название, что внутри, секции, страница: {область: правки}] */
  const MAP = {
    tiles: ['Обложка и плитки', 'Аватар и ник стоят на обложке. Плитки открывают окна.', ['cover', 'ticker', 'tiles', 'linktags', 'news'], { base: WIDE, pc: { '.profile-info-hstack': { position: 'relative', 'z-index': '3', 'margin-top': '206px', 'padding-left': '28px' }, '.profile-about-me': { 'margin-top': '-364px' } } }],
    stage: ['Картинка в центре', 'Вокруг картинки стоят блоки. При наведении на ней появляется текст.', ['hero', 'faq', 'people'], { base: WIDE }],
    desk: ['Окна в две колонки', 'Широкая и узкая колонка из окон: тексты, раскрывающиеся блоки, галерея.', ['cover', 'windows', 'people'], { base: WIDE }],
    spread: ['Журнальный разворот', 'Высокая картинка, слайд-шоу и узкая колонка с карточками.', ['spread', 'faq', 'people'], { base: { ...WIDE, '.pp-uc-avatar-container': { display: 'none' }, '.pp-uc-title': { display: 'none' } } }],
    side: ['Профиль сбоку', 'Профиль стоит на месте, пока листают ботов. Внутри есть ряд бейджей.', ['column'], { pc: { '.profile-uc-background-flex': { position: 'sticky', top: '72px' } } }],
    app: ['Чат с каналами', 'Список каналов, лента и колонка справа, как в мессенджере.', ['app', 'people'], { base: WIDE }]
  };
  const EN = { tiles: 'Cover and tiles', stage: 'Picture in the centre', desk: 'Two columns of windows', spread: 'Magazine spread', side: 'Side profile', app: 'Chat with channels' };
  const THEME = () => ({ ...JPBanner.PRESETS.signal.theme, bg: '#1c1c1e', panel: '#2a2a2e', text: '#ededf0', accent: '#c4c4cc', line: '#4a4a52', radius: 6, pad: 20, gap: 16, width: 1400, cols: 1 });

  /* Номера классов в каждой секции свои, поэтому при сборке они сдвигаются */
  const shift = (x, from) => { const re = s => s.replace(/\bjp-(\d+)\b/g, (m, n) => 'jp-' + (+n + from)).replace(/\bbio-tiles-\d+/g, 'bio-tiles-' + (from + 1)); return JSON.parse(re(JSON.stringify(x))); };
  const top = s => Math.max(0, ...[...s.matchAll(/\bjp-(\d+)\b/g)].map(m => +m[1]));
  const merge = (to, v) => Object.entries(v || {}).forEach(([k, m]) => Object.entries(m).forEach(([s, o]) => { to[k][s] = { ...to[k][s], ...o }; }));
  function make(k) {
    const [, , secs, page] = MAP[k], S = JP.blank(); let html = '', n = 0;
    secs.forEach(id => { const x = shift(build(SEC[id][2]), n); n = Math.max(n, top(JSON.stringify(x))); html += '  ' + x.html + '\n'; merge(S.visual, x.visual); });
    merge(S.visual, JSON.parse(JSON.stringify(page))); return Object.assign(S, { html: `<div class="bio-banner">\n${html}</div>`, theme: THEME() });
  }
  /* Секция для вставки в чужой Bio: правки ложатся в работу, HTML возвращается вызвавшему */
  function take(id) { const S = JP.S, x = shift(build(SEC[id][2]), top(S.html + JSON.stringify(S.visual) + S.css)); merge(S.visual, x.visual); return x.html; }

  /* ---------- рисунки ---------- */
  const boxes = (L, x0, y0, u, v) => L.map(([x, y, w, h]) => `<rect x="${+(x0 + x * u).toFixed(1)}" y="${+(y0 + y * v).toFixed(1)}" width="${+(w * u).toFixed(1)}" height="${+(h * v).toFixed(1)}" rx="1.2"/>`).join('');
  const icon = id => `<svg viewBox="0 0 64 50" aria-hidden="true"><g fill="currentColor" opacity=".55">${boxes(SEC[id][1](), 5, 7, 4.5, 4.5)}</g></svg>`;
  const thumb = k => { let y = 14; return `<svg viewBox="0 0 160 116" aria-hidden="true"><rect width="160" height="116" fill="#26262a"/><g fill="#85858f">${MAP[k][2].map(id => { const L = SEC[id][1](), H = Math.max(...L.map(b => b[1] + b[3])), s = boxes(L, 14, y, 11, 4.4); y += H * 4.4 + 6; return s; }).join('')}</g></svg>`; };

  /* Код шаблонов прошлых версий узнаётся по меткам и вырезается, если Bio начинают заново */
  const A = '/* Ready-made profile:', Z = '/* End of ready-made profile */', strip = css => { const a = css.indexOf(A), z = css.indexOf(Z); return a < 0 || z < a ? css : (css.slice(0, a).trimEnd() + '\n\n' + css.slice(z + Z.length).trimStart()).trim(); };
  /* Подписи частей этих шаблонов остаются для работ, которые на них сделаны */
  const NAMES = { 'pf-relic': 'Бутылка', 'pf-tabs': 'Блок вкладок', 'pf-tab': 'Вкладка', 'pf-panel': 'Содержимое вкладки', 'pf-pick': 'Выпадающий список', 'pf-pop': 'Всплывающее окно', 'pf-key': 'Кнопка окна', 'pf-rooms': 'Каналы с перепиской', 'pf-folder': 'Название ветки', 'pf-list': 'Пункты ветки', 'pf-top': 'Шапка переписки', 'pf-feed': 'Лента', 'pf-msg': 'Сообщение', 'pf-photo': 'Картинка с точками', 'pf-send': 'Строка с кнопкой', 'pf-info': 'Правая колонка', 'pf-facts': 'Цифры', 'pf-dialog': 'Окно с ответами', 'pf-index': 'Папка дела', 'pf-lines': 'Строки бланка', 'pf-seal': 'Печать', 'pf-letter': 'Письмо', 'pf-book': 'Книга', 'pf-spread': 'Разворот', 'pf-page': 'Страница книги', 'pf-snap': 'Фотография', 'pf-item': 'Экспонат', 'pf-voice': 'Отзыв', 'pf-cats': 'Разделы', 'pf-cat': 'Раздел', 'pf-plate': 'Большая картинка', 'pf-right': 'Правая половина', 'pf-vols': 'Том с вкладками', 'pf-script': 'Рукописный заголовок', 'pf-mid': 'Текст по центру', 'pf-rose': 'Украшение', 'pf-doors': 'Список и окно', 'pf-moon': 'Луна', 'pf-sigil': 'Магический круг', 'pf-candle': 'Свеча', 'pf-arch': 'Арка с портретом', 'pf-rite': 'Расклад карт', 'pf-draw': 'Три карты', 'pf-card': 'Карта', 'pf-back': 'Рубашка карты', 'pf-face': 'Лицо карты', 'pf-coven': 'Ковен', 'pf-ovals': 'Портреты друзей', 'pf-spells': 'Заклинания', 'pf-spell': 'Заклинание', 'pf-cap': 'Текст с буквицей', 'pf-stars': 'Оценки звёздами', 'pf-stamp': 'Штамп', 'pf-ink': 'Зачёркнутый секрет', 'pf-note': 'Пометка от руки', 'pf-paper': 'Газета', 'pf-people': 'Знакомые', 'pf-pass': 'Пропуск', 'hc-stage': 'Портрет с блобами', 'hc-fact': 'Лепесток и факт', 'hc-petal': 'Лепесток', 'hc-ask': 'Надпись на лепестке', 'hc-kao': 'Каомодзи', 'hc-say': 'Облачко с фактом', 'hc-tags': 'Теги', 'hc-info': 'Блоб с текстом', 'hc-face': 'Портрет', 'hc-name': 'Плашка с именем', 'hc-row': 'Ряд блобов', 'hc-more': 'Блоб, который открывает текст', 'hc-bubble': 'Текст под блобами', 'hc-links': 'Ссылки', 'j2-lead': 'Коротко о себе', 'j2-set': 'Предпочтения', 'j2-tags': 'Теги', 'j2-more': 'Раскрывающийся блок', 'j2-list': 'Раскрывающийся список', 'j2-links': 'Ссылки', 'bs-tabs': 'Блок вкладок', 'bs-bar': 'Слипшиеся кнопки', 'bs-big': 'Крупный текст', 'bs-small': 'Мелкий текст', 'bs-wheel': 'Диаграмма жанров', 'bs-petal': 'Лепесток', 'bs-list': 'Список правил', 'bs-row': 'Правило', 'bs-links': 'Ссылки', 'gh-tabs': 'Блок вкладок', 'gh-read': 'Файл README', 'gh-path': 'Путь к файлу', 'gh-art': 'Цветная обложка', 'gh-badges': 'Ссылки', 'gh-code': 'Блок кода', 'gh-count': 'Подпись графика', 'gh-box': 'Рамка', 'gh-graph': 'График активности', 'gh-issues': 'Список правил', 'gh-table': 'Таблица планов', 'gh-stars': 'Список любимого' };
  const obj = f => Object.fromEntries(Object.keys(MAP).map(k => [k, f(k)]));
  window.JPProfiles = { LIST: obj(k => ({ name: MAP[k][0] })), ABOUT: obj(k => MAP[k][1]), THUMB: obj(thumb), EN, NAMES, strip, make, build, theme: THEME, wide: WIDE, SEC: Object.keys(SEC), secName: id => SEC[id][0], icon, take };
})();
