/* Палитры страницы: шесть цветов, которые в один щелчок перекрашивают профиль и части сайта без своих цветов. */
(function () {
  const P = (name, bg, panel, line, text, accent, accent2) => ({ name, c: { bg, panel, line, text, accent, accent2 } });
  const LIST = {
    rust: P('Ржавчина', '#17120f', '#241b16', '#4a372b', '#f0e4d8', '#d9824a', '#c9a36a'), wine: P('Вино', '#160d12', '#25141d', '#4c2a3a', '#f3e2e8', '#d65a7c', '#c79a6b'),
    night: P('Ночь', '#0d1220', '#172036', '#2f3f63', '#e3e9f7', '#7aa2ff', '#f0b866'), forest: P('Лес', '#0e1512', '#18231d', '#33473b', '#e2ede4', '#7fc08a', '#d9b36a'),
    neon: P('Неон', '#0c0a14', '#181328', '#3b2c63', '#ece6ff', '#ff5fc8', '#4de1e6'), violet: P('Фиалка', '#14111d', '#211b31', '#43375f', '#ebe4f7', '#b18cff', '#ff9fbf'),
    sea: P('Глубина', '#071618', '#0f2529', '#24494f', '#dff1f1', '#3fc7b8', '#f3a35f'), ash: P('Пепел', '#131314', '#1f1f21', '#3d3d41', '#ececee', '#c9ccd3', '#e0785a'),
    paper: P('Бумага', '#f3ece0', '#fbf7ef', '#cdbfa8', '#2e241b', '#9c4a24', '#6b6a2f'), rose: P('Роза', '#f9e9ec', '#fff7f8', '#e2b9c3', '#3b1f29', '#b8325c', '#7c4a9c'),
    mint: P('Мята', '#e6f1ea', '#f7fcf8', '#afcdbb', '#1b2c24', '#1f7a56', '#9a5a1c'), sky: P('Небо', '#e6edf7', '#f8fbff', '#b3c5de', '#17253a', '#2a5fb8', '#a8460f')
  };
  const ROLES = [['bg', 'Фон страницы'], ['panel', 'Блоки и окна'], ['line', 'Линии и рамки'], ['text', 'Текст'], ['accent', 'Главный акцент'], ['accent2', 'Второй акцент']];
  /* [части сайта, свойство, цвет или готовое значение с {ролями}] */
  const RULES = [
    ['.pp-page-background', 'background-color', '{bg}'],
    ['.pp-top-bar, .pp-footer, .pp-mnb-wrapper', 'background-color', '{panel}'],
    ['.pp-top-bar-tabs, .pp-tabs-wrapper', 'background-color', '{bg}'],
    ['.pp-top-bar-tabs a, .pp-top-bar-notifications-icon, .pp-mnb-item, .pp-footer, .pp-footer *', 'color', '{text}'],
    ['.pp-footer a', 'color', '{accent}'],
    ['.pp-top-bar-search, .pp-fl-search-input, .pp-fl-filter-button, .react-select__control, .pp-pg-total', 'background', '{bg}'],
    ['.pp-top-bar-search, .pp-fl-search-input, .pp-fl-filter-button, .react-select__control, .pp-pg-total', 'border-color', '{line}'],
    ['.pp-top-bar-search input, .pp-top-bar-search-icon, .pp-top-bar-search-icon *, .pp-top-bar-search-shortcut, .pp-fl-search-input, .pp-fl-filter-button, .pp-fl-filter-button *, .react-select__control *, .pp-pg-total *', 'color', '{text}'],
    ['.pp-top-bar-filter-button g', 'stroke', '{text}'],
    ['.pp-top-bar-create-char, .pp-top-bar-create-char *', 'color', '{accent}'],
    ['.pp-top-bar-create-char', 'background', '{bg}'], ['.pp-top-bar-create-char::before', 'background-image', 'linear-gradient(10deg, {line}, {accent}, {line})'],
    ['.pp-top-bar-notifications-badge', 'background', '{accent}'], ['.pp-top-bar-notifications-badge', 'color', '{bg}'],
    ['.profile-uc-background-flex, .profile-background-box-2, .pp-cc-wrapper, .pp-cc-gradient-2, .profile-script-card', 'background-color', '{panel}'],
    ['.profile-background-box-1', 'background-image', 'linear-gradient(140deg, {accent}, {line} 20%, {line} 90%, {accent2})'],
    ['.profile-background-box-3, .pp-cc-gradient-3', 'background-image', 'none'],
    ['.pp-uc-title', 'color', '{accent}'], ['.pp-uc-followers-count, .pp-uc-followers-count *, .pp-uc-member-since, .profile-about-me', 'color', '{text}'], ['.profile-about-me', 'border-color', '{line}'],
    ['.pp-uc-follow-button', 'background', '{accent}'], ['.pp-uc-follow-button::before', 'background', '{panel}'], ['.pp-uc-follow-button, .pp-uc-follow-button *', 'color', '{accent}'],
    ['.pp-uc-options-menu', 'background', '{line}'], ['.pp-uc-options-menu, .pp-uc-options-menu *', 'color', '{text}'],
    ['.pp-tabs-button', 'color', '{text}'], ['.pp-tabs-button[aria-selected="true"]', 'color', '{accent}'], ['.pp-tabs-indicator', 'background', '{accent}'],
    ['.pp-pg-page-button, .pp-pg-prev-button, .pp-pg-next-button', 'color', '{text}'], ['.pp-pg-page-button-active', 'background', '{accent}'], ['.pp-pg-page-button-active', 'color', '{bg}'],
    ['.pp-cc-gradient-1', 'background-image', 'linear-gradient(140deg, {accent}, {line} 40%, {line} 90%, {accent2})'],
    ['.pp-cc-name', 'color', '{accent}'], ['.pp-cc-creator-name', 'color', '{accent2}'], ['.pp-cc-description, .pp-cc-description *, .pp-cc-tokens-count', 'color', '{text}'],
    ['.pp-cc-tags-item', 'background', '{bg}'], ['.pp-cc-tags-item', 'color', '{text}'], ['.pp-cc-tags-item, .pp-cc-star-line', 'border-color', '{line}'],
    ['.pp-cc-ribbon-wrap', 'background', '{accent}'], ['.pp-cc-ribbon-wrap *', 'color', '{bg}'],
    ['.pp-top-bar-notifications-popover, .pp-top-bar-app-menu-list, .pp-uc-options-menu-list, .react-select__menu, .chakra-modal__content', 'background', '{panel}'],
    ['.pp-top-bar-notifications-popover *, .pp-top-bar-app-menu-list-item, .pp-uc-options-menu-item, .react-select__option, .react-select__single-value, .chakra-modal__header, .chakra-modal__close-btn, .pp-fl-tags-heading, .pp-fl-tags-scroll [class*="_tag_"]', 'color', '{text}'],
    ['.pp-top-bar-app-menu-list-item path[fill="white"]', 'fill', '{text}'],
    ['.pp-top-bar-app-menu-list-item:hover, .pp-uc-options-menu-item:hover, .react-select__option--is-focused', 'background', '{line}'], ['.react-select__option--is-selected', 'background', '{accent}'], ['.react-select__option--is-selected', 'color', '{bg}'],
    ['.profile-script-card, .profile-script-card h3, .profile-script-card p', 'color', '{text}'], ['.profile-script-card', 'border-color', '{line}']
  ];
  const fam = p => p.startsWith('background') ? 'background' : p.startsWith('border') ? 'border' : p, SEL = [...new Set(RULES.flatMap(r => r[0].split(', ')))];
  /* Что уже окрашено в своём CSS, палитра не трогает: там цвета заменены прямо в коде */
  let memo = ['', null];
  const taken = css => {
    if (memo[0] === css && memo[1]) return memo[1]; const S = new Set();
    JPCss.parse(css).rules.forEach(r => { const f = r.decls.map(d => fam(d.prop)); JPCss.splitSel(r.selector).forEach(s => { s = s.trim().replace(/^(#root|html body|body) /, ''); f.forEach(p => S.add(s + '|' + p)); }); });
    memo = [css, S]; return S;
  };
  const css = (pal, own) => {
    if (!pal) return ''; const T = taken(own || ''), has = SEL.filter(s => T.has(s + '|color') || T.has(s + '|background')).length; if (has > SEL.length * .4) return '';
    return RULES.map(([sel, p, v]) => { const L = sel.split(', ').filter(s => !T.has(s + '|' + fam(p))); return L.length ? `${L.join(', ')} { ${p}: ${v.replace(/\{(\w+)\}/g, (m, k) => pal.c[k])} !important; }` : ''; }).filter(Boolean).join('\n');
  };
  /* Картинка палитры: стартовый профиль в её цветах. Без палитры цвета берутся у самой песочницы */
  const pic = c => {
    c = c || { bg: 'var(--panel)', panel: 'var(--field)', line: 'var(--line)', text: 'var(--soft)', accent: 'var(--ic-line)', accent2: 'var(--soft)' };
    const R = (x, y, w, h, f, rx, st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx || 0}" style="fill:${f}${st ? `;stroke:${st}` : ''}"/>`;
    const face = (x, y, s, f) => `<circle cx="${x}" cy="${y}" r="${2.6 * s}" style="fill:${f}"/><path d="M${x - 5 * s} ${y + 8 * s}q0-${4.6 * s} ${5 * s}-${4.6 * s}t${5 * s} ${4.6 * s}z" style="fill:${f}"/>`;
    return `<svg viewBox="0 0 96 68" aria-hidden="true">${R(0, 0, 96, 68, c.bg)}${R(0, 0, 96, 6, c.panel)}${R(4, 2, 7, 2, c.accent, 1)}${R(36, 1.7, 24, 2.6, c.bg, 1)}${R(80, 2, 7, 2, c.text, 1)}<circle cx="91" cy="3" r="1.5" style="fill:${c.accent2}"/>`
      + R(5, 10.5, 41, 31, c.panel, 2, c.line) + R(7.5, 13, 12, 13, c.bg, 1) + face(13.5, 17.8, .95, c.accent2) + R(22, 14, 19, 3, c.accent, 1) + R(22, 19, 13, 1.6, c.text, .8) + R(22, 22.5, 16, 1.6, c.text, .8) + R(7.5, 29, 34, 1.4, c.text, .7) + R(7.5, 32, 27, 1.4, c.text, .7) + R(7.5, 35.8, 13, 3.6, c.accent, 1.2) + R(22.5, 35.8, 11, 3.6, c.line, 1.2)
      + R(50, 11.5, 12, 1.8, c.accent, .9) + R(65, 11.5, 9, 1.8, c.text, .9) + R(50, 14.8, 12, .9, c.accent) + R(50, 18, 11, 3, c.panel, 1.5, c.line) + R(75, 18, 16, 3, c.panel, 1, c.line)
      + [24.5, 60].map(y => [50, 64.5, 79].map((x, i) => R(x, y, 12.500, 32, c.panel, 1, c.line) + R(x + 1.5, y + 1.8, 9.5, 1.8, i === 1 ? c.accent2 : c.accent, .7) + R(x, y + 5, 12.500, 13, c.bg) + face(x + 6.25, y + 9.5, .9, i === 1 ? c.accent2 : c.accent) + R(x + 1.5, y + 20.5, 7, 1.3, c.accent2, .6) + R(x + 1.5, y + 23.5, 9.5, 1.2, c.text, .6) + R(x + 1.5, y + 26.5, 4, 2.4, c.bg, 1.2) + R(x + 6.500, y + 26.5, 4, 2.4, c.bg, 1.2)).join('')).join('') + '</svg>';
  };
  window.JPPal = { LIST, ROLES, css, pic };
})();
