/* Бейджи и логотип JanitorAI как элементы Bio. В код профиля идёт адрес картинки на самом сайте, для плиток в редакторе лежат копии в img/site. */
(function () {
  const E = 'https://ella.janitorai.com/events/', C = 'https://frontend-production-assets.b-cdn.net/';
  /* [файл в img/site, адрес на сайте, имя, как у сайта] */
  const BADGES = [
    ['beginingBA2.webp', E + 'icons/beginingBA2.webp', 'The Beginning Creator'], ['beginingRE.webp', E + 'icons/beginingRE.webp', 'The Beginning Reader'],
    ['cd-botmaker.webp', E + 'icons/cd-botmaker.webp', 'Music Mania Creator'], ['cdbadge-reader.webp', E + 'icons/cdbadge-reader.webp', 'Music Mania Reader'],
    ['musicmania2.webp', E + 'icons/musicmania2.webp', 'Music Mania 2 Creator'], ['valentinesday25.webp', E + 'icons/valentinesday25.webp', 'Valentine’s Day 2025 Creator'],
    ['valentines2026.webp', E + 'icons/valentines2026.webp', 'Valentine’s Day 2026 Creator'], ['winter2025.webp', E + 'icons/winter2025.webp', 'Winter 2025 Creator'],
    ['pumpkin.webp', E + 'pumpkin.png', 'Halloween 2025'], ['spring-fever-badge.webp', E + 'icons/spring-fever-badge.png', 'Spring Fever 2026'],
    ['app-beta-badge.webp', E + 'icons/app-beta-badge.webp', 'App Beta'], ['appmop.webp', E + 'icons/appmop.webp', 'App Mop']
  ];
  const LOGO = ['logo.svg', C + 'logo-spiral-pride-D1zEJc1b.svg', 'JanitorAI'];
  const img = b => `<img src="${b[1]}" alt="${b[2]}">`, one = b => `<div class="bio-badge">${img(b)}</div>`, logo = b => `<div class="bio-logo">${img(b)}</div>`;
  Object.assign(JPBanner.BLOCKS, {
    badge: ['Бейдж', one(BADGES[8]), `.bio-badge { width: 56px; height: 56px; }\n.bio-badge img { display: block; width: 100%; height: 100%; object-fit: contain; }`],
    badges: ['Ряд бейджей', `<div class="bio-badges">${BADGES.slice(8).map(img).join('')}</div>`, `.bio-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }\n.bio-badges img { display: block; width: 40px; height: 40px; object-fit: contain; }`],
    logo: ['Логотип Janitor', logo(LOGO), `.bio-logo { width: 72px; height: 72px; }\n.bio-logo img { display: block; width: 100%; height: 100%; object-fit: contain; }`]
  });
  const KEYS = ['badge', 'badges', 'logo'];
  /* Бейджи и логотип на странице уже есть, поэтому в Bio их не предлагаем: блоки остались только ради CSS в уже собранных профилях */
  const GONE = ['badge', 'badges', 'logo'];
  /* Для примерки бейджи можно надеть на заглушку: в код профиля они не попадают */
  const FIRST = ['beginingRE.webp', 'musicmania2.webp', 'winter2025.webp'], worn = () => Array.isArray(JP.UI.stub) ? JP.UI.stub : FIRST, wear = () => JPSite.setBadges(worn().map(f => BADGES.find(b => b[0] === f)).filter(Boolean).map(b => ['img/site/' + b[0], b[2]]));
  const stub = () => { const { h } = JP.ui, on = worn(); return [h('h4', { class: 'stubh' }, 'Бейджи заглушки'), h('div', { class: 'arts' }, BADGES.map(b => h('button', { class: 'arttile pickb', type: 'button', title: b[2], 'aria-label': b[2], 'aria-pressed': on.includes(b[0]), onclick: () => { JP.UI.stub = on.includes(b[0]) ? on.filter(f => f !== b[0]) : [...on, b[0]]; wear(); JP.save(); JP.reload(); JP.emit('redraw'); } }, h('img', { src: 'img/site/' + b[0], alt: '', draggable: false })))), h('p', { class: 'hint' }, 'Только для примерки: видно, как бейджи смотрятся в дизайне. В готовый код они не попадают, на JanitorAI сайт показывает ваши настоящие.')]; };
  window.JPArt = { KEYS, BADGES, GONE, stub, wear };
})();
