/* «Шаблоны и пресеты»: шесть разделов по смыслу. Внутри раздела — складные группы, как и в остальных панелях, без вложенных вкладок.
   Точка у раздела значит, что там уже выбрано что-то своё, а не вид сайта. */
(function () {
  const { UI } = JP, $ = q => document.querySelector(q), pane = $('#pane-ready'), rail = $('#rail'), work = $('#work'), X = JPExtras;
  const note = t => JP.ui.h('p', { class: 'hint' }, t), more = (t, go) => JP.ui.h('button', { class: 'btn full', type: 'button', onclick: go }, t), look = k => !!JP.looks.now(k), page = () => JP.S.visual.base['.profile-page-flex'] || {};
  const part = (t, own, body) => ({ t, own, body });
  const own2 = window.JPBioReady, P = own2 ? own2.P : {
    page: part('Раскладка страницы', () => !!page()['flex-direction'], () => [JP.pageSides(), more('Размеры и фон', () => JP.tab('page'))]),
    bar: part('Шапка сайта', () => !!JP.S.head, () => JP.headBox()),
    cursor: part('Курсор', X.cursorOn, X.cursor),
    nick: part('Аватар и ник', () => look('head'), () => [JP.looks.tiles('head')]),
    btn: part('Кнопки Follow и Options', () => look('btn'), () => [JP.looks.tiles('btn')]),
    list: part('Расположение карточек', () => !!(JP.S.visual.base['.pp-cc-list-container'] || {})['--jp-list'], () => [JP.listTiles(), more('Размеры и прокрутка', () => JP.bots('list'))]),
    card: part('Вид карточек', () => !!JP.cardGrid.now(), () => [JP.cardGrid.tiles(), more('Сетка и части карточки', () => JP.bots('card'))]),
    tags: part('Теги', () => look('tags'), () => [JP.ui.h('h4', {}, 'Когда навели на карточку'), JP.looks.tiles('tags'), JP.tagSpeed(), note(JP.looks.now('tags') === 'ticker' ? 'Строка едет и на телефоне. Под курсором она останавливается.' : 'Движение видно в «Просмотре». На телефоне теги видны всегда.'), ...JP.tagExamples(JP.doc.querySelectorAll('.pp-cc-wrapper')[Math.max(0, JP.UI.card - 1)]), more('Вид самих тегов', () => JP.tab('tags'))]),
    find: part('Поиск и сортировка', () => look('find'), () => [JP.looks.tiles('find'), note('Поле поиска, воронка и «популярное» собираются в одну строку.')]),
    notif: part('Уведомления', () => look('notif'), () => [JP.looks.tiles('notif'), more('Части окна', () => { JP.tab('win'); JP.openWin('notif'); })]),
    filter: part('Фильтры', () => look('filter'), () => [JP.looks.tiles('filter'), more('Части окна', () => { JP.tab('win'); JP.openWin('filter'); })]),
    ...Object.fromEntries(Object.entries(X.UTIL).map(([k, u]) => [k, part(u.t, () => !!X.inBio(u.q), u.body)]))
  };
  const HOME = own2 ? own2.HOME : { whole: ['Профиль целиком', []], site: ['Страница', ['page', 'bar', 'cursor']], me: ['Блок профиля', ['nick', 'btn']], bots: ['Боты', ['list', 'card', 'tags', 'find']], wins: ['Окна', ['notif', 'filter']], util: ['Утилиты', Object.keys(X.UTIL)] };
  const home = k => HOME[k] ? k : Object.keys(HOME).find(x => HOME[x][1].includes(k)) || 'whole', cur = () => home(UI.part), mine = () => UI.left && UI.tab === 'ready', own = k => !!(JP.doc && P[k].own());
  /* Раскрытые группы. Окно сайта на холсте видно одно: то, чью группу раскрыли или чей вид нажали последним */
  const OPEN = new Set(own2 ? own2.OPEN : ['page', 'bar', 'nick', 'btn', 'list', 'card', 'notif', 'skins', 'pages']), flip = (k, on) => { OPEN[on ? 'add' : 'delete'](k); if (cur() !== 'wins') return; if (on) JP.openWin(k); else if (JP.pop === k) { const x = HOME.wins[1].find(q => OPEN.has(q)); if (x) JP.openWin(x); else JP.select(null); } };
  let box = null, sub = null, looks = null; const BOTS = [['card', 'Карточка бота'], ['list', 'Сетка ботов']];
  /* Список разделов живёт в самом меню и виден, пока «Шаблоны и пресеты» открыты */
  function side() {
    const { h } = JP.ui, on = mine(), bots = UI.left && UI.tab === 'card', style = own2 && UI.left && UI.tab === 'style'; work.classList.toggle('treed', on || bots || style);
    if (own2 && !looks) { looks = h('div', { class: 'tree-in', role: 'group', 'aria-label': 'Стиль' }, h('button', { type: 'button', 'aria-pressed': 'true', onclick: () => { $('#pane-style').scrollTop = 0; } }, h('span', {}, JPBioFantasy.NAME))); rail.querySelector('[data-tab=style]').after(looks); } if (looks) { looks.hidden = !style; looks.firstChild.setAttribute('aria-pressed', 'true'); }
    if (!sub) { sub = h('div', { class: 'tree-in', role: 'group', 'aria-label': 'Боты' }, BOTS.map(([k, t]) => h('button', { type: 'button', 'data-bots': k, onclick: () => JP.bots(k) }, h('span', {}, t)))); rail.querySelector('[data-tab=card]').after(sub); }
    sub.hidden = !bots; if (bots) { const k = UI.bots === 'list' ? 'list' : 'card'; sub.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bots === k))); $('#leftTitle').textContent = BOTS.find(x => x[0] === k)[1]; }
    if (!box) { box = h('div', { class: 'tree-in', role: 'group', 'aria-label': 'Шаблоны и пресеты' }, Object.entries(HOME).map(([k, [t]]) => h('button', { type: 'button', 'data-part': k, onclick: () => show(k) }, h('span', {}, t), h('i', { 'aria-hidden': 'true' })))); rail.querySelector('[data-tab=ready]').after(box); }
    box.hidden = !on; if (!on) return; $('#leftTitle').textContent = HOME[cur()][0];
    box.querySelectorAll('[data-part]').forEach(b => { const k = b.dataset.part; b.setAttribute('aria-pressed', String(k === cur())); b.classList.toggle('own', HOME[k][1].some(own)); });
  }
  function draw() {
    const { h } = JP.ui, k = cur(); if (!pane.firstChild) pane.append(h('div', { id: 'readyBox' }), h('div', { id: 'partsBox' })); side();
    const A = $('#readyBox'), B = $('#partsBox'); A.hidden = k !== 'whole'; B.hidden = k === 'whole'; B.textContent = ''; if (k === 'whole') return JPShelf.drawReady(A);
    JPShelf.rest(A); if (!JP.doc) return;
    if (own2) { HOME[k][1].forEach(g => B.append(h('section', { class: 'cutgrp', 'data-g': g }, HOME[k][1].length > 1 && h('h4', {}, P[g].t), P[g].body().filter(Boolean)))); return; }
    HOME[k][1].forEach(g => { const on = OPEN.has(g), s = h('summary', {}, P[g].t); s.onclick = e => { e.preventDefault(); flip(g, !OPEN.has(g)); JP.drawPane('ready'); const n = B.querySelector(`[data-g=${g}] > summary`); if (n) n.focus({ preventScroll: true }); }; B.append(h('details', { class: 'grp', 'data-g': g, open: on }, s, on && h('div', { class: 'grp-in' }, P[g].body().filter(Boolean)))); });
    if (k === 'wins') B.querySelectorAll('[data-g] > .grp-in').forEach(x => x.addEventListener('click', e => { const g = x.parentElement.dataset.g; if (JP.pop !== g && e.target.closest('.tpl')) JP.openWin(g); }, true));
  }
  /* k — раздел или группа внутри него */
  const show = k => {
    const was = cur(), g = P[k] ? k : home(k) === 'wins' ? [...OPEN].find(x => HOME.wins[1].includes(x)) || 'notif' : ''; UI.part = home(k); if (g) OPEN.add(g);
    if (mine()) { JP.drawPane('ready'); pane.scrollTop = 0; JP.save(); } else JP.tab('ready');
    if (cur() === 'wins') JP.openWin(g); else if (was === 'wins' && HOME.wins[1].includes(JP.pop)) JP.select(null);
    if (P[k]) { const e = $(`#partsBox [data-g=${k}]`); if (e) e.scrollIntoView({ block: own2 ? 'start' : 'nearest', behavior: 'instant' }); }
  };
  window.JPPresets = { draw, show, side, P, home, isOpen: k => OPEN.has(k) };
})();
