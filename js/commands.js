/* Поиск по командам (Ctrl + K). Действия перечислены здесь, а настройки и шаблоны собираются из самих вкладок, поэтому список не отстаёт от панелей. */
(function () {
  const { $, UI } = JP, { h } = JP.ui, dlg = $('#cmdDlg'), inp = $('#cmdInput'), out = $('#cmdList'), T = s => JPLang.t(s);
  const click = s => () => { const e = $(s); if (e) e.click(); };
  const PANES = [['ready', 'Шаблоны и пресеты'], ['banner', 'Bio'], ['pics', 'Картинки'], ['card', 'Боты'], ['tags', 'Теги'], ['words', 'Подписи'], ['colors', 'Цвета'], ['motion', 'Движение'], ['page', 'Страница'], ['win', 'Окна'], ['layers', 'Слои'], ['demo', 'Заглушка'], ['learn', 'Уроки']];
  /* [подпись, раздел, действие, другие слова для поиска, сочетание] */
  const acts = () => [
    ['Отменить', '', JP.undo, 'назад шаг ctrl z back', 'Ctrl + Z'], ['Очистить холст', '', () => JPShelf.canvas(), 'пустая сетка чистый лист css стереть clear canvas empty'], ['Сохранить шаблон', 'Мои шаблоны', () => JPShelf.save(), 'save', 'Ctrl + S'], ['Новый шаблон', 'Мои шаблоны', () => JPShelf.begin(), 'создать пустой холст new template', 'Ctrl + Alt + N'], ['Вернуть', '', JP.redo, 'вперёд повторить шаг forward', 'Ctrl + Shift + Z'], ['История шагов', '', () => JP.showHistory(true), 'журнал отмена log undo'],
    ['Скопировать готовый код', '', click('#copyAll'), 'экспорт export'], ['Скопировать только HTML', '', click('#copyHtml'), 'код'], ['Скопировать только CSS', '', click('#copyCss'), 'код'], ['Сохранить файлом .html', '', click('#saveFile'), 'скачать download'],
    ['Найти в коде', '', () => { if (!/^(html|css|all|el)$/.test(UI.dock) || UI.dock === 'el' && !$('#elcode')) click('#dockTabs [data-dock=all]')(); JPFind.open(); }, 'поиск текст искать ctrl f find search code', 'Ctrl + F'],
    ['Сохранить этот шаблон файлом', 'Мои шаблоны', () => JPGuard.one(), 'один текущий открытый скачать поделиться экспорт export share'], ['Сохранить всё файлом', 'Мои шаблоны', () => JPGuard.save(), 'копия резервная бэкап backup экспорт'], ['Загрузить из файла', 'Мои шаблоны', () => JPGuard.pick(), 'копия восстановить импорт restore'], ['Мои профили', '', click('#openMe'), 'загрузить импорт import janitor'], ['Мои шаблоны', '', click('#openShelf'), 'сохранить профиль дизайн design'],
    ['Направление', 'Текст', () => { if (!JP.els().length) return JP.toast('Щёлкните по заголовку или тексту в превью, потом откройте «Текст» справа'); const g = [...document.querySelectorAll('#inspector .grp')].find(x => x.querySelector('.flowi')); if (!g) return JP.toast('Направление меняется только у текста. Выберите заголовок или строку'); g.open = true; g.scrollIntoView({ block: 'center' }); }, 'вертикальный столбиком набок боком заголовок vertical text stacked sideways'],
    ['Тексты', 'Вкладка', () => JP.tab('texts'), 'все надписи слова поменять текст words edit text list'],
    ['Маска картинки', 'Картинка', () => JP.editMask(), 'обрезать вырезать фигура силуэт буквы окно фон обтравочная clipping mask crop cut out shape text background'],
    ['Просмотр', 'Режим', click('#modes [data-mode=view]'), 'предпросмотр'], ['Правка', 'Режим', click('#modes [data-mode=edit]'), 'редактировать'], ['По сетке', 'Как двигать', click('#drags [data-drag=flow]'), 'grid'], ['Свободно', 'Как двигать', click('#drags [data-drag=free]'), 'направляющие'],
    ['Показывать отступы и стыки', '', click('#marksBtn'), 'поля margin padding'], ['Строгая фильтрация', '', click('#strict'), 'проверка очистка сайта'], ['Обновить', 'Превью', click('#reload'), 'перезагрузить анимации'],
    ['Скрыть интерфейс', 'Холст', () => JP.view.bare(true), 'на весь экран посмотреть чистый вид fullscreen hide', 'Ctrl + \\'], ['Все клавиши', '', () => JP.view.keys(), 'горячие сочетания shortcuts hotkeys', 'Ctrl + /'], ['Уместить профиль', 'Холст', () => JP.view.zoom('fit'), 'масштаб zoom fit', 'Shift + 1'], ['Все экраны', '', click('#openCompare'), 'телефон планшет сравнить'], ...[...document.querySelectorAll('#devices button')].map(b => [b.dataset.w === 'auto' ? 'По окну' : ({ 1440: 'Компьютер', 1920: 'Большой', 2560: 'Широкий', 820: 'Планшет', 390: 'Телефон' })[b.dataset.w], 'Экран', () => b.click(), 'размер ' + (b.dataset.w || '')]), ['Повернуть экран', 'Экран', click('#rotate'), ''],
    ['Сменить тему: светлая или тёмная', '', click('#theme'), 'dark light'], ['Сменить язык интерфейса', '', click('#lang'), 'english русский language'], ['Сбросить всё', '', click('#resetAll'), 'очистить удалить'],
    ['Профиль целиком', 'Шаблоны и пресеты', () => JPPresets.show('whole'), 'готовый шаблон template'], ...Object.entries(JPPresets.P).map(([k, p]) => [p.t, 'Шаблоны и пресеты', () => JPPresets.show(k), 'пресет готовый вид preset']),
    ...Object.entries(JP.LESSONS).map(([k, L]) => [L.t, 'Урок', () => JP.openLesson(k), 'как сделать обучение помощь help learn lesson']),
    ...PANES.filter(([k]) => !JP.area || !JP.area.HIDE.includes(k)).map(([k, l]) => [l, 'Вкладка', () => JP.tab(k), '']), ...[['el', 'Код текущего элемента'], ['html', 'HTML'], ['css', 'CSS'], ['all', 'All Code'], ['check', 'Проверка']].map(([k, l]) => [l, 'Код', () => { const b = $(`#dockTabs [data-dock=${k}]`); if (b.getAttribute('aria-selected') !== 'true') b.click(); }, '']),
    ...JP.WINDOWS.filter(([k]) => JP.doc && JP.doc.querySelector(`[data-jp-pop="${k}"]`)).map(([k, l]) => [l, 'Окно сайта', () => { JP.tab('win'); JP.openWin(k); }, 'открыть']),
    ...Object.entries(JP.looks.SETS.notif[0]).map(([k, x]) => [x.t, 'Вид уведомлений', () => { JP.tab('win'); JP.openWin('notif'); JP.looks.use('notif', k); }, 'шаблон колокольчик'])
  ];
  /* Части страницы: выделяет первую такую на холсте */
  const parts = () => JPSite.PARTS.flatMap(g => g[1].map(p => [p[1], 'Выделить на странице', () => { const s = '.' + p[0], e = JP.doc.querySelector(s); JP.select({ site: s, i: 0 }); if (e) e.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }, p[0]])).filter(x => JP.doc.querySelector('.' + x[3]) && JP.doc.querySelector('.' + x[3]).getClientRects().length);

  /* Настройки: подписи полей, разделы и плитки прямо из панелей */
  const ru = e => { const t = document.createTreeWalker(e, 4), L = []; for (let n; (n = t.nextNode());) if (!n.parentElement.closest('svg,output,select,.dot,.tagdemo,small')) L.push(JPLang.source(n)); return L.join('').replace(/\s+/g, ' ').trim(); };
  const PICK = 'summary, h4, .field > label, .check, .tpl, .add, .preset, .pal, .side';
  let bank = null, bankKey = '';
  function harvest() {
    const key = [JP.S.html.length, JP.S.css.length, UI.card, JPLang.lang].join(); if (bank && key === bankKey) return bank; bankKey = key; bank = [];
    PANES.forEach(([k, l]) => { if (JP.area && JP.area.HIDE.includes(k)) return; if (k === 'layers' || k === 'learn') return; const p = $('#pane-' + k); if (!(UI.left && UI.tab === k)) JP.drawPane(k);
      const seen = new Set(); p.querySelectorAll(PICK).forEach(e => { if (e.closest('.lsl, .tlist, .clist, .mypal, .shelf')) return; const t = ru(e); if (!t || t.length > 70) return; const tile = !e.matches('summary, h4, .field > label, .check'), g = e.closest('.grp'), sec = tile || !e.matches('summary') ? g && g.querySelector('summary') : null, id = t + (sec ? ru(sec) : '') + tile; if (seen.has(id)) return; seen.add(id); const same = [...p.querySelectorAll(PICK)].filter(x => ru(x) === t).indexOf(e); bank.push([t, l + (sec && ru(sec) !== t ? ' › ' + ru(sec) : ''), () => reach(k, t, same, tile), tile ? 'шаблон применить добавить template' : 'настройка']); }); });
    return bank;
  }
  function reach(k, t, n, tile) {
    JP.tab(k); const L = [...$('#pane-' + k).querySelectorAll(PICK)].filter(x => ru(x) === t), e = L[n] || L[0]; if (!e) return; for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; if (e.matches('summary')) e.parentElement.open = true;
    if (tile) e.click(); setTimeout(() => { const L2 = [...$('#pane-' + k).querySelectorAll(PICK)].filter(x => ru(x) === t), q = L2[n] || L2[0]; if (!q) return; q.scrollIntoView({ block: 'center', behavior: 'instant' }); const f = q.matches('.field > label') ? q.parentElement : q; f.classList.add('found'); setTimeout(() => f.classList.remove('found'), 1600); const i = !tile && f.querySelector('input,select,textarea,button:not(.dot)'); if (i && !q.matches('summary, h4')) i.focus({ preventScroll: true }); }, 60);
  }

  /* ---------- поиск ---------- */
  const norm = s => s.toLowerCase().replace(/ё/g, 'е');
  const score = (x, q) => { const a = norm(x[0]), b = norm(x[5]), all = x[6]; let s = 0; for (const w of q) { const hit = a.startsWith(w) || b.startsWith(w) ? 5 : a.includes(' ' + w) || b.includes(' ' + w) ? 4 : a.includes(w) || b.includes(w) ? 2 : all.includes(w) ? 1 : 0; if (!hit) return 0; s += hit; } const full = q.join(' '); return s + (a === full || b === full ? 6 : 0) + (x[7] || 0) - Math.min(a.length, 60) / 100; };
  let all = [], shown = [], at = 0;
  const fresh = () => { const L = [...acts().map(x => [x[0], x[1], x[2], x[3], x[4], '', '', .6]), ...harvest().map(x => [...x, '', '', '', 0]), ...parts().map(x => [...x, '', '', '', -.5])]; L.forEach(x => { x[5] = JPLang.en(x[0]); x[6] = norm([x[0], x[5], x[1], JPLang.en(x[1]), x[3]].join(' ')); }); return L; };
  let last = []; 
  function draw() {
    const q = norm(inp.value).trim().split(/\s+/).filter(Boolean); shown = q.length ? all.map(x => [score(x, q), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]) : [...last.map(k => all.find(x => x[0] + x[1] === k)).filter(Boolean), ...all.slice(0, 14)].filter((x, i, L) => L.indexOf(x) === i).slice(0, 14); at = 0;
    out.textContent = ''; if (!shown.length) out.append(h('p', { class: 'empty' }, 'Ничего не нашлось. Попробуйте другое слово: «тень», «телефон», «уведомления».'));
    shown.forEach((x, i) => out.append(h('button', { role: 'option', id: 'cmd' + i, tabindex: -1, 'aria-selected': !i, onclick: () => run(i), onpointermove: () => at !== i && mark(i) }, h('span', {}, x[0]), h('small', {}, x[1]), x[4] && h('kbd', {}, x[4])))); inp.setAttribute('aria-activedescendant', shown.length ? 'cmd0' : ''); out.scrollTop = 0;
  }
  const mark = i => { const L = out.querySelectorAll('[role=option]'); if (!L.length) return; at = (i + L.length) % L.length; L.forEach((b, n) => b.setAttribute('aria-selected', n === at)); inp.setAttribute('aria-activedescendant', 'cmd' + at); };
  const run = i => { const x = shown[i]; if (!x) return; last = [x[0] + x[1], ...last.filter(k => k !== x[0] + x[1])].slice(0, 4); dlg.close(); x[2](); };
  const open = () => { if (dlg.open) return dlg.close(); if (document.querySelector('dialog[open]')) return; all = fresh(); inp.value = ''; dlg.showModal(); draw(); inp.focus(); };
  inp.oninput = draw; inp.onkeydown = e => { const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); mark(at + s); const b = out.querySelector('[aria-selected=true]'); if (b) b.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') { e.preventDefault(); run(at); } };
  dlg.addEventListener('pointerdown', e => { if (e.target !== dlg) return; const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
  JP.cmdKey = e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyK') { e.preventDefault(); e.stopPropagation(); open(); } };
  document.addEventListener('keydown', JP.cmdKey, true); $('#cmdBtn').onclick = open; JP.commands = { open, all: fresh };
})();
