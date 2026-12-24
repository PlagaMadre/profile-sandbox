/* История шагов, как в Photoshop: список справа внизу. Подписи выводятся сами: соседние состояния профиля сравниваются между собой. */
(function () {
  const { $, UI } = JP, { h } = JP.ui, box = $('#hist'), list = $('#histList'), head = $('#histHead'), grip = $('#histGrip');
  const PROP = [[/^--jp-lay$|^--jp-look$|^--jp-form$/, 'шаблон'], [/^--jp-list$/, 'вид списка'], [/^cursor$/, 'курсор'], [/^--jp-turn|^rotate$/, 'поворот'], [/^(translate|left|top|right|bottom|inset|position)$/, 'место'], [/^(width|height|min-|max-|aspect)/, 'размер'], [/^background/, 'заливка'], [/radius/, 'скругление'], [/^border|^outline/, 'рамка'], [/shadow/, 'тень'], [/^filter|^backdrop|^--jp-hover|^opacity|blend/, 'эффекты'], [/^animation|^--jp-fx|^transition/, 'анимация'], [/^font|^line-height|^letter|^text|^white-space/, 'шрифт'], [/^color$/, 'цвет текста'], [/^(padding|margin|gap|row-gap|column-gap)/, 'отступы'], [/^display$/, 'видимость'], [/^(order|grid|flex|align|justify)/, 'расположение'], [/^clip|^mask/, 'форма']];
  const word = p => (PROP.find(x => x[0].test(p)) || [0, 'вид'])[1], T = s => JPLang.t(s);
  const NAME = s => { if (s === '*') return 'Весь профиль'; if (/^:is\(a, a \*/.test(s)) return 'Кнопки и ссылки'; const m = /\.((?:pp|profile|react-select|chakra)[\w-]*)(?!.*\.(?:pp|profile|react-select|chakra)[\w-]*)/.exec(s); return m && (JPSite.NAMES[m[1]] || '.' + m[1]) || (/\.(?!jp-)([\w-]+)[^.]*$/.exec(s) || [])[0] || s.slice(0, 26); };
  const flat = S => { const o = {}; Object.entries(S.visual).forEach(([k, m]) => Object.entries(m).forEach(([s, d]) => Object.entries(d).forEach(([p, v]) => { o[k + '\u0001' + s + '\u0001' + p] = v; }))); return o; };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), count = t => (t.match(/<[a-z]/gi) || []).length, words = t => t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

  /* Название выбранного шаблона */
  const kind = s => /filters-flex/.test(s) ? 'find' : /follow-button/.test(s) ? 'btn' : /notif/.test(s) ? 'notif' : /pp-cc-tags/.test(s) ? 'tags' : /modal/.test(s) ? 'filter' : 'head';
  const title = (k, v) => { const L = JP.cardGrid.LAY[v], F = k[2] === '--jp-list' && JPFx.LIST[(/mode=(\w+)/.exec(v) || [])[1]], S = /^--jp-(look|form)$/.test(k[2]) && JP.looks.SETS[kind(k[1])][0][k[2] === '--jp-form' ? (/%22id%22%3A%22(\w+)/.exec(v) || [])[1] : v]; return k[2] === '--jp-lay' && L ? L.t : F ? F[0] : S ? S.t : 'Как на сайте'; };
  /* Что поменялось между двумя состояниями: [действие, над чем]. null — ничего видимого */
  function diff(x, y) {
    if (x === y) return null; const a = JSON.parse(x), b = JSON.parse(y), empty = S => !S.html && !S.css && !S.theme && !S.pal && !Object.values(S.visual).some(m => Object.keys(m).length);
    if (a.html !== b.html && /^<div class="bio-banner">\s*<\/div>$/.test(b.html) && !b.css && !Object.keys(b.visual.base).length) return ['Новый холст'];
    if (!empty(a) && empty(b)) return ['Сброс профиля'];
    const css = a.css !== b.css, html = a.html !== b.html, pal = !same(a.pal, b.pal);
    if (pal) return b.pal ? ['Палитра', b.pal.k && JPPal.LIST[b.pal.k] ? T(JPPal.LIST[b.pal.k].name) : (JP.swatch && JP.swatch.name(b.pal.k)) || T('своя')] : ['Исходные цвета'];
    if (html && css && !same(a.theme, b.theme)) return ['Готовый шаблон'];
    if (html) { const n = count(b.html) - count(a.html); return n > 0 ? ['Добавлен блок'] : n < 0 ? ['Удалён блок'] : words(a.html) !== words(b.html) ? (words(a.html).length === words(b.html).length && [...words(a.html)].sort().join('') === [...words(b.html)].sort().join('') ? ['Блок переставлен'] : ['Правка текста']) : ['Правка блока']; }
    if (css) return ['Правка CSS']; if (!same(a.head, b.head)) return ['Место шапки сайта']; if (!same(a.theme, b.theme)) return ['Цвета и форма баннера']; if (!same(a.fix, b.fix)) return ['Правка собранного кода'];
    const A = flat(a), B = flat(b), K = [...new Set([...Object.keys(A), ...Object.keys(B)])].filter(k => A[k] !== B[k]).map(k => k.split('\u0001')); if (!K.length) return same(a.keyframes, b.keyframes) ? null : ['Анимация'];
    const txt = K.find(k => k[2] === '--jp-text'); if (txt) { const o = JPScenes.parse(B[txt.join('\u0001')]); return ['Эффект текста', T(o ? JPScenes.TEXT[o.id].t : 'снят') + ' · ' + T(NAME(txt[1]))]; }
    if (K.some(k => k[2] === '--jp-scene')) return ['Крупный эффект', [...K.map(k => B[k.join('\u0001')] || '').join(' ').matchAll(/(\w+):(\w+)/g)].map(m => T(((JPScenes.SCENES[m[1]] || [])[1] || {})[m[2]]?.t || '')).join(', ') || T('снят')];
    const lay = K.find(k => k[2] === '--jp-lay') || K.find(k => k[2] === '--jp-look' || k[2] === '--jp-form' || k[2] === '--jp-list'); if (lay) return [lay[2] === '--jp-lay' ? 'Раскладка карточки' : lay[2] === '--jp-list' ? 'Вид списка ботов' : ({ notif: 'Вид уведомлений', tags: 'Теги при наведении', filter: 'Вид окна фильтров', find: 'Вид строки поиска', btn: 'Вид кнопок' })[kind(lay[1])] || 'Раскладка профиля', T(title(lay, (B[lay.join('\u0001')] || '').replace(/"/g, '')))];
    const sel = [...new Set(K.map(k => k[1]))], w = [...new Set(K.filter(k => !/^--jp-(was|tag)/.test(k[2])).map(k => word(k[2])))];
    const hid = K.filter(k => k[2] === 'display'); if (hid.length && sel.length === 1) { const v = B[hid[0].join('\u0001')]; if (v === 'none') return ['Скрыто', T(NAME(sel[0]))]; if (A[hid[0].join('\u0001')] === 'none') return ['Показано', T(NAME(sel[0]))]; }
    const s = T(w.length > 2 || !w.length ? 'вид' : w[0]); return [s[0].toUpperCase() + s.slice(1), T(NAME(sel[0])) + (sel.length > 1 ? ' +' + (sel.length - 1) : '')];
  }
  const memo = new Map();
  const label = (prev, cur) => { const m = memo.get(cur); if (m && m[0] === prev && m[2] === JPLang.lang) return m[1]; const v = diff(prev, cur); if (memo.size > 300) memo.clear(); memo.set(cur, [prev, v, JPLang.lang]); return v; };

  let late;
  /* В Bio бота шаг может поменять только страницу вокруг: имя, аватар, теги */
  const about = (a, b) => { if (!a || !b || a === b) return null; const x = JSON.parse(a), y = JSON.parse(b), K = ['name', 'author', 'pic', 'tags'].filter(k => x[k] !== y[k]); return K.length === 1 ? [({ name: 'Имя бота', author: 'Автор бота', pic: 'Аватар бота', tags: 'Теги бота' })[K[0]], K[0] === 'pic' ? '' : y[K[0]].slice(0, 40)] : ['Другой бот', y.name.slice(0, 40)]; };
  function draw() {
    const H = JP.history(), first = H.list.length && !H.cut ? 'Начало' : 'Самый ранний шаг'; box.classList.toggle('open', !!UI.hist); head.setAttribute('aria-expanded', !!UI.hist); if (!UI.hist) return;
    const y = list.scrollTop, low = list.scrollHeight - list.clientHeight - y < 30; list.textContent = ''; let on = null; const face = i => (i && H.bots ? about(H.bots[i - 1], H.bots[i]) : null);
    H.list.forEach((s, i) => { let t = i ? label(H.list[i - 1], s) : [first]; if (!t) t = face(i); if (!t && i !== H.at) return; const b = h('button', { class: i > H.at ? 'next' : '', 'aria-current': i === H.at ? 'step' : null, onclick: () => { JP.jumpTo(i); const c = list.querySelector('[aria-current]'); if (c) c.focus({ preventScroll: true }); } }, h('span', {}, (t || ['Без видимых изменений'])[0]), t && t[1] && h('small', { translate: 'no' }, t[1])); if (i === H.at) on = b; list.append(b); });
    list.scrollTop = low ? list.scrollHeight : y; if (on) { const r = on.offsetTop - list.offsetTop; if (r < list.scrollTop) list.scrollTop = r; else if (r + on.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = r + on.offsetHeight - list.clientHeight; }
  }
  const soon = () => { clearTimeout(late); late = setTimeout(draw, 120); };
  const size = v => { const max = Math.max(120, box.parentElement.clientHeight - 160); UI.histH = Math.round(Math.max(90, Math.min(max, v))); box.style.setProperty('--hh', UI.histH + 'px'); };
  const toggle = v => { UI.hist = v === undefined ? !UI.hist : v; if (UI.hist) size(UI.histH || 230); draw(); JP.save(); };
  JP.showHistory = toggle; head.onclick = () => toggle();
  grip.onpointerdown = e => {
    if (e.button) return; e.preventDefault(); const y = e.clientY, was = UI.hist ? list.offsetHeight : 0; let moved = false; try { grip.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ }
    grip.onpointermove = m => { const v = was + y - m.clientY; if (Math.abs(m.clientY - y) < 4 && !moved) return; moved = true; if (v < 50) { if (UI.hist) toggle(false); return; } if (!UI.hist) { UI.hist = true; draw(); } size(v); };
    grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = grip.onpointerup = grip.onpointercancel = null; if (!moved) toggle(); JP.save(); };
  };
  grip.onkeydown = e => { const k = { ArrowUp: 30, ArrowDown: -30 }[e.key]; if (!k) return; e.preventDefault(); if (!UI.hist) { if (k > 0) toggle(true); return; } if (k < 0 && UI.histH <= 90) return toggle(false); size(UI.histH + k); JP.save(); };
  list.onkeydown = e => { const k = { ArrowUp: 'previousElementSibling', ArrowDown: 'nextElementSibling' }[e.key], n = k && document.activeElement[k]; if (n) { e.preventDefault(); n.focus(); } };
  JP.on('change', soon); JP.on('state', soon); JP.on('steps', soon); JP.on('lang', soon); size(UI.histH || 230); draw();
})();
