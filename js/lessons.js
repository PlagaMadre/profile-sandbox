/* Вкладка «Уроки»: человек сам собирает объект, а помощник ведёт его и ждёт.
   Путь «В редакторе»: карточка у холста, подсветка места { t, p, why, at, ok }. at — что подсветить сейчас, ok — сделано ли (was — что было, когда шаг начался).
   Путь «Кодом»: { t, p, html, rows } или { t, p, css, tip }. css: [[селектор, [[свойство, значение, зачем]…], условие @media]…].
   У каждого свойства своя галочка: видно, что уже написано и чего не хватает. Ничего не вставляется само. */
(function () {
  const { $, UI } = JP, { h } = JP.ui, CARD = '.pp-cc-wrapper', DESC = '.profile-character-card-description-box', N = '.pp-top-bar-notifications-';

  /* ---------- где что лежит ---------- */
  const src = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => JPLang.source(n)).join('').trim();
  const named = (root, q, t) => [...document.querySelectorAll(`${root} ${q}`)].find(e => src(e) === t || [...e.children].some(c => /^(SPAN|B)$/.test(c.tagName) && src(c) === t));
  const unfold = e => { for (let d = e && e.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) if (!d.open) d.open = true; return e; };
  const tab = (k, go) => () => UI.left && UI.tab === k ? go() : $(`#rail [data-tab=${k}]`);
  const add = name => tab('banner', () => unfold(named('#pane-banner', 'button.add', name))), own = go => tab('banner', go);
  const preset = (k, go) => tab('ready', () => JPPresets.home(UI.part) !== JPPresets.home(k) ? $(`#rail [data-part=${JPPresets.home(k)}]`) : !JPPresets.isOpen(k) ? $(`#partsBox [data-g=${k}] > summary`) : typeof go === 'string' ? named('#pane-ready', 'button.tpl', go) : go());
  const inBio = q => JP.doc.querySelector('#jp-bio ' + q), one = q => JP.doc.querySelector(q);
  const picked = q => { const e = JP.els()[0]; return e && e.closest(q); };
  const field = t => { const l = named('#inspector', 'label', t); return l && unfold(l).closest('.field'); };
  const prop = (g, t) => { const s = named('#inspector', 'summary', g), d = s && s.parentElement; if (!d) return null; unfold(s); const l = [...d.querySelectorAll('label,.lbl')].find(e => src(e) === t); return l && (l.closest('.field') || l.parentElement) || s; };
  const seg = m => $(`#modes [data-mode=${m}]`), edit = go => () => UI.mode === 'edit' ? go() : seg('edit');
  const sel = (q, go, find) => edit(() => picked(q) ? go() : (find || one)(q));
  const state = () => [...document.querySelectorAll('#inspector select')].find(s => s.id === 'stt');
  const win = (k, go) => edit(() => JP.pop === k ? go() : tab('win', () => named('#pane-win', '.wins button', { notif: 'Уведомления', filter: 'Фильтр по тегам' }[k]))());
  const dom = () => JP.tpl(JP.S.html).content, count = q => dom().querySelectorAll(q).length, words = q => [...dom().querySelectorAll(q)].map(e => e.textContent.trim()).join('|');
  /* Снимок в начале шага: по нему видно, что человек что-то поменял */
  const look = () => { const o = {}; Object.values(JP.S.visual).forEach(m => Object.entries(m).forEach(([s, d]) => Object.entries(d).forEach(([p, v]) => { o[s + '|' + p] = v; }))); return { v: o, html: JP.S.html, theme: JSON.stringify(JP.S.theme) }; };
  const fresh = (was, prop, q) => { const v = look().v; return Object.keys(v).some(k => { const [s, p] = k.split('|'); return prop.test(p) && (!q || q.test(s)) && v[k] !== was.v[k]; }); };
  const FILL = /^background/, ROUND = /radius/, text = q => w => { const t = JP.tpl(w.html).content; return [...t.querySelectorAll(q)].map(e => e.textContent.trim()).join('|') !== words(q); };
  const hues = w => { const f = x => (x.match(/bio-hue-[\w-]+/g) || []).join(); return f(w.html) !== f(JP.S.html); };
  const VIEW = (t, p, ok) => ({ t, p, at: () => UI.mode === 'view' ? null : seg('view'), ok: w => UI.mode === 'view' && ok(w) });

  /* ---------- уроки ---------- */
  const LESSONS = {
    pages: { t: 'Вкладки, которые переключают весь профиль', about: 'Как на больших профилях: «Bots», «About», «Rules» — и вместо списка ботов открывается другая страница.',
      ui: [
        { t: 'Поставьте вкладки', p: 'В меню слева откройте «Bio» и в разделе «Добавить блоки» нажмите «Вкладки».', why: 'Скриптов сайт не пропускает, поэтому вкладки сделаны из тега details: он сам умеет открываться по щелчку. Общее имя следит, чтобы открыта была одна.', at: add('Вкладки'), ok: () => count('.bio-tabs') > 0 },
        { t: 'Пусть они управляют всем профилем', p: 'Выберите вкладки. Справа найдите строку «Что переключают» и поставьте «Весь профиль».', why: 'Вот в чём приём. Страница смотрит, какая вкладка открыта. Открыта первая — видны боты. Открыта любая другая — список ботов прячется, а его место занимает содержимое вкладки.', at: sel('.bio-tabs', () => field('Что переключают'), inBio), ok: () => count('.bio-tb-page') > 0 },
        { t: 'Дайте страницам всю ширину', p: 'Чуть ниже нажмите «Поставить профиль сверху».', why: 'Пока профиль стоит узкой колонкой слева, читать длинный текст тесно. Сверху он похож на шапку сайта с меню.', at: sel('.bio-tabs', () => named('#inspector', 'button', 'Поставить профиль сверху'), inBio), ok: () => !!JP.S.css.trim() || /^column/.test(JP.doc.defaultView.getComputedStyle(one('.profile-page-flex')).flexDirection) },
        { t: 'Назовите вкладки', p: 'Щёлкните по второй вкладке, потом по её названию два раза, и напишите своё.', why: 'Первую оставьте для ботов. Дальше обычно идут About, Rules, Contacts. Короткие слова поместятся и на телефоне.', at: edit(() => inBio('.bio-tab:nth-child(2) > summary')), ok: text('.bio-tab > summary') },
        { t: 'Наполните страницу', p: 'Вкладка открыта. Щёлкните два раза по тексту внутри и напишите о себе.', why: 'Внутри лежит обычная сетка. В неё можно поставить любой блок: картинку, правила, полку ботов.', at: edit(() => inBio('.bio-tab[open]:nth-child(n+2) .bio-text') || inBio('.bio-tab[open]:nth-child(n+2) .bio-tab-body') || inBio('.bio-tab:nth-child(2) > summary')), ok: text('.bio-tab-body') },
        { t: 'Придайте вкладкам характер', p: 'Выберите вкладки и поменяйте «Вид кнопок», а потом попробуйте «Содержимое меняется».', why: 'Плашка или линия одна на все вкладки, поэтому она не перескакивает, а едет к открытой.', at: sel('.bio-tabs', () => field('Вид кнопок'), inBio), ok: () => count('.bio-tb-plate, .bio-tb-dots, .bio-tabs[class*="bio-in-"]') > 0 },
        VIEW('Походите по профилю', 'Нажмите «Просмотр» и откройте вторую вкладку: боты уйдут. Вернитесь на первую — они снова на месте.', () => !!inBio('.bio-tb-page > .bio-tab:nth-child(n+2)[open]'))
      ],
      code: [
        { t: 'Вкладки без скриптов', p: 'Тег details открывается и закрывается сам. Первая вкладка пустая: под ней будут видны боты.', html: `<div class="my-pages">
  <details class="my-page my-bots" name="my-pages" open>
    <summary>Bots</summary>
  </details>
  <details class="my-page my-about" name="my-pages">
    <summary>About</summary>
    <div class="my-text">Tell people who you are.</div>
  </details>
  <details class="my-page my-rules" name="my-pages">
    <summary>Rules</summary>
    <div class="my-text">Write your rules here.</div>
  </details>
</div>`, rows: [['div.my-pages', '<div class="my-pages">', 'Общая коробка: из неё получится меню.'], ['.my-pages > .my-page[name]', 'name="my-pages"', 'Одинаковое имя связывает вкладки: открылась одна, закрылась другая.'], ['.my-bots[open]', 'open', 'Эта вкладка открыта сразу. Слово open браузер переставляет сам, и за ним будет следить CSS.'], ['.my-page > summary', '<summary>', 'Название вкладки. Видно всегда, по нему и нажимают.'], ['.my-about > .my-text', '<div class="my-text">', 'Страница. Всё, что стоит после summary, прячется вместе с закрытой вкладкой.']] },
        { t: 'Главное: спрятать ботов', p: 'Здесь весь приём. Псевдокласс :has() спрашивает: есть ли внутри страницы открытая вкладка About или Rules? Если есть, правило срабатывает.', css: [
          ['body:has(.my-about[open], .my-rules[open]) .profile-page-container-flex-box', [['display', 'none !important', 'profile-page-container-flex-box — колонка сайта с ботами. Мы её не удаляем, а убираем, пока открыта другая страница.']]],
          ['body:has(.my-about[open], .my-rules[open]) .profile-uc-background-flex', [['width', '100% !important', 'Колонка с ботами ушла, и профиль занимает освободившееся место.'], ['max-width', 'none !important', 'Снимает ограничение сайта по ширине.']], '(min-width: 769px)']], tip: 'Для новой вкладки допишите её класс через запятую внутри :has(). Вкладку с ботами не пишите: при ней список и должен быть виден.' },
        { t: 'Меню в одну строку', p: 'Сейчас вкладки стоят друг под другом. Нужно, чтобы названия встали в ряд, а страница — под ними на всю ширину.', css: [
          ['.my-pages', [['display', 'flex', 'Дети встают в ряд.'], ['flex-wrap', 'wrap', 'Кому не хватило места, уходит на следующую строку. Так страница окажется под меню.'], ['gap', '6px', 'Промежуток между вкладками.']]],
          ['.my-page', [['display', 'contents', 'Сама вкладка перестаёт быть коробкой, и её название с текстом встают прямо в общий ряд.']]],
          ['.my-page::details-content', [['display', 'contents', 'Браузер кладёт текст ещё в одну невидимую коробку. Убираем и её.']]],
          ['.my-page > .my-text', [['order', '1', 'Текст идёт после всех названий.'], ['flex', '0 0 100%', 'Занимает строку целиком.'], ['display', 'none', 'Закрытая страница не видна.']]],
          ['.my-page[open] > .my-text', [['display', 'block', 'Открытая видна.']]]] },
        { t: 'Вид меню', p: 'Осталось сделать названия похожими на кнопки и показать, где мы сейчас.', css: [
          ['.my-page > summary', [['flex', '1', 'Кнопки делят ширину поровну.'], ['padding', '12px', 'Место, чтобы попасть пальцем.'], ['text-align', 'center', 'Название посередине.'], ['list-style', 'none', 'Убирает треугольник браузера.'], ['cursor', 'pointer', 'Рука вместо стрелки.'], ['border-bottom', '2px solid #ffffff33', 'Тонкая линия под всеми вкладками.']]],
          ['.my-page[open] > summary', [['border-bottom-color', '#ff9a5c', 'У открытой вкладки линия яркая.'], ['color', '#ff9a5c', 'И название того же цвета.']]]] }
      ] },

    skins: { t: 'Кнопки, которые перекрашивают весь профиль', about: 'Гость нажимает на цветной кружок, и меняются фон, карточки, шапка и окна сразу.',
      ui: [
        { t: 'Поставьте переключатель', p: 'В «Шаблонах и пресетах» откройте «Утилиты», там «Смена цвета», и нажмите плитку «Кружки».', why: 'Каждый кружок — такой же details, как у вкладок: один открыт, остальные закрыты. Только внутри него не текст, а набор цветов.', at: preset('skins', () => named('#partsBox', 'button.tpl', 'Кружки')), ok: () => count('.bio-skins') > 0 },
        { t: 'Возьмитесь за вторую кнопку', p: 'В списке «Цвета» нажмите на второй. Профиль на холсте сразу его наденет.', why: 'Первая кнопка — это профиль как есть. С ней его видят все, кто только зашёл.', at: sel('.bio-skins', () => $('#inspector .huerow:nth-child(2) .huepick'), inBio), ok: () => !!inBio('.bio-skin:nth-child(n+2)[open]') },
        { t: 'Подберите ей палитру', p: 'Строкой ниже — «Готовые цвета». Выберите настроение, которое не похоже на первое.', why: 'Разница должна быть видна с одного взгляда: тёмная и светлая, холодная и тёплая. Почти одинаковые цвета гость примет за ошибку.', at: sel('.bio-skins', () => field('Готовые цвета'), inBio), ok: w => hues(w) },
        { t: 'Поправьте один цвет под себя', p: 'Под палитрой шесть цветов. Поменяйте «Главный акцент».', why: 'Каждый цвет отвечает за свою роль, а не за одно место. Акцент — это ник, кнопка Follow, имена ботов и отметки. Меняете роль, и всё остаётся согласованным.', at: sel('.bio-skins', () => { const l = [...document.querySelectorAll('#inspector .palrow label')].find(e => src(e.querySelector('span')) === 'Главный акцент'); return l && unfold(l); }, inBio), ok: w => hues(w) },
        { t: 'Добавьте ещё один образ', p: 'Выберите весь переключатель и нажмите «+ Цвет» у рамки на холсте.', why: 'Трёх-четырёх хватает. На шаблонах каждая кнопка заметно удлиняет код: для неё переписываются все цвета.', at: sel('.bio-skins', () => $('#overlay .chip'), inBio), ok: w => count('.bio-skin') > JP.tpl(w.html).content.querySelectorAll('.bio-skin').length },
        { t: 'Решите, где он стоит', p: 'В строке «Где стоят» поставьте «В углу экрана» или «У края экрана».', why: 'Так цвет можно сменить с любого места страницы, а не только наверху.', at: sel('.bio-skins', () => field('Где стоят'), inBio), ok: () => count('.bio-skins-corner, .bio-skins-side') > 0 },
        VIEW('Переоденьте профиль', 'Нажмите «Просмотр» и щёлкните по кружку, который сейчас не выбран.', w => { const L = [...JP.doc.querySelectorAll('.bio-skin')], n = L.findIndex(e => e.open), s = [...dom().querySelectorAll('.bio-skin')].findIndex(e => e.hasAttribute('open')); return n >= 0 && n !== s; })
      ],
      code: [
        { t: 'Кнопки', p: 'Кнопка должна что-то запоминать, а скриптов нет. Запоминать умеет details: он либо открыт, либо закрыт.', html: `<div class="my-colors">
  <details class="my-color my-dark" name="my-colors" open><summary></summary></details>
  <details class="my-color my-red" name="my-colors"><summary></summary></details>
  <details class="my-color my-mint" name="my-colors"><summary></summary></details>
</div>`, rows: [['.my-colors > .my-color[name]', 'name="my-colors"', 'Общее имя: включили один цвет — прежний выключился.'], ['.my-dark[open]', 'open', 'С этим цветом профиль открывается.'], ['.my-red', 'my-red', 'Своё имя у каждого цвета. По нему CSS поймёт, что включено.'], ['.my-color > summary', '<summary></summary>', 'Сам кружок. Текста в нём нет, всё нарисует CSS.']] },
        { t: 'Нарисуйте кружки', p: 'У всех общая форма, у каждого свой цвет.', css: [
          ['.my-colors', [['display', 'flex', 'Кружки в ряд.'], ['gap', '10px', 'Расстояние между ними.']]],
          ['.my-color > summary', [['width', '32px', 'Одинаковые ширина и высота.'], ['height', '32px', 'Меньше 30 пикселей трудно попасть пальцем.'], ['border-radius', '50%', 'Квадрат становится кругом.'], ['list-style', 'none', 'Убирает треугольник браузера.'], ['cursor', 'pointer', 'Рука вместо стрелки.'], ['background', '#ae99ff', 'Цвет первого кружка.']]],
          ['.my-red > summary', [['background', '#e0526e', 'Второй.']]], ['.my-mint > summary', [['background', '#5fd6ad', 'Третий.']]],
          ['.my-color[open] > summary', [['box-shadow', '0 0 0 3px #111, 0 0 0 5px #fff', 'Две тени без размытия — кольцо вокруг включённого.']]]] },
        { t: 'Главное: цвет всей страницы', p: 'Правило начинается с вопроса: открыт ли внутри body красный кружок? Если да, дальше обычный CSS для любой части сайта.', css: [
          ['body:has(.my-red[open]) .profile-page-background', [['background', '#1d0b10 !important', 'Фон страницы. Сайт рисует его отдельным слоем.']]],
          ['body:has(.my-red[open]) .profile-background-box-3', [['background', '#2a1218 !important', 'Блок профиля. У него три слоя фона, красим верхний.']]],
          ['body:has(.my-red[open]) .pp-cc-gradient-3', [['background', '#2a1218 !important', 'Карточки ботов. Тоже верхний слой из трёх.']]],
          ['body:has(.my-red[open]) .pp-uc-title', [['color', '#ff7d95 !important', 'Ник.']]],
          ['body:has(.my-red[open]) .pp-cc-name', [['color', '#ff7d95 !important', 'Имена ботов.']]]], tip: 'Без !important цвета сайта победят: его правила весят больше.' },
        { t: 'Второй образ', p: 'Тот же список частей, другие цвета. Так и устроены большие профили: один набор правил повторяется для каждой кнопки.', css: [
          ['body:has(.my-mint[open]) .profile-page-background', [['background', '#071d18 !important', 'Фон страницы.']]],
          ['body:has(.my-mint[open]) .profile-background-box-3', [['background', '#0f2b24 !important', 'Блок профиля чуть светлее фона, чтобы не сливался.']]],
          ['body:has(.my-mint[open]) .pp-cc-gradient-3', [['background', '#0f2b24 !important', 'Карточки.']]],
          ['body:has(.my-mint[open]) .pp-uc-title', [['color', '#5fd6ad !important', 'Ник.']]],
          ['body:has(.my-mint[open]) .pp-cc-name', [['color', '#5fd6ad !important', 'Имена ботов.']]]], tip: 'Для светлого образа перекрасьте ещё и текст, иначе белые буквы пропадут на белом.' }
      ] },

    ticker: { t: 'Бегущая строка из тегов', about: 'Теги едут одной строкой по карточке и не занимают пол-экрана, сколько бы их ни было.',
      ui: [
        { t: 'Освободите место под картинку', p: 'В меню слева откройте «Шаблоны и пресеты», нажмите «Боты», и в разделе «Вид карточек» выберите «Текст на картинке».', why: 'Строка тегов низкая, и лучше всего она смотрится на обложке. С другими раскладками приём тоже работает.', at: preset('card', 'Текст на картинке'), ok: () => !!JP.cardGrid.now() },
        { t: 'Пустите теги строкой', p: 'Там же раскройте «Теги» и нажмите «Бегущая строка».', why: 'Обычно теги переносятся на новые строки и съедают карточку. Здесь переносы запрещены: лента длиннее карточки, а лишнее спрятано за краем.', at: preset('tags', 'Бегущая строка'), ok: () => (JPForms.read('base', 'tags') || {}).id === 'ticker' },
        { t: 'Подберите скорость', p: 'Под видами есть «Туда и обратно за, с». Поставьте число побольше.', why: 'Гость должен успеть прочитать. Быстрая строка раздражает: на странице таких карточек десятки, и едут они все сразу.', at: preset('tags', () => { const l = named('#pane-ready', 'label', 'Туда и обратно за, с'); return l && l.closest('.field'); }), ok: () => !!(JPForms.read('base', 'tags') || {}).sec },
        { t: 'Оформите сами теги', p: 'Откройте в меню слева отдельный раздел «Теги», он ниже раздела «Боты», и выберите что-нибудь под словами «Готовый вид».', why: 'Движение и вид не связаны: можно менять цвет, форму и буквы, строка поедет так же.', at: tab('tags', () => { const t = named('#pane-tags', 'h4', 'Готовый вид'); return t && t.nextElementSibling; }), ok: w => fresh(w, /background|color|border|radius|shadow/, /tags/) },
        VIEW('Поймайте строку', 'Нажмите «Просмотр» и наведите курсор на теги: строка остановится, чтобы их можно было прочитать.', () => !!one('.pp-cc-tags:hover'))
      ],
      code: [
        { t: 'Окошко', p: 'Блок тегов рисует сайт, его класс — pp-cc-tags. Сделаем из него узкую щель, в которую видна часть ленты.', css: [
          ['.pp-cc-tags', [['overflow', 'hidden !important', 'Всё, что не поместилось, не видно и не раздвигает карточку.'], ['max-height', '34px !important', 'Высота одного ряда.'], ['mask-image', 'linear-gradient(90deg, transparent, #000 14px, #000 calc(100% - 14px), transparent)', 'Края растворяются. Чёрное в маске значит «видно», прозрачное — «не видно».']]]] },
        { t: 'Лента', p: 'Внутри лежит список ul. Обычно он переносит теги вниз, а нам нужна одна длинная строка.', css: [
          ['.pp-cc-tags > ul', [['display', 'flex !important', 'Теги в ряд.'], ['flex-wrap', 'nowrap !important', 'Переносить нельзя. Без этого ехать будет нечему.'], ['width', 'max-content !important', 'Ширина ровно по содержимому, пусть и больше карточки.'], ['min-width', '100% !important', 'Если тегов мало, лента не короче окошка и просто стоит.'], ['gap', '6px !important', 'Промежуток между тегами.']]]] },
        { t: 'Главное: доехать ровно до края', p: 'У каждой карточки своя длина ленты, и числом путь не задать. Помогают проценты: у left они считаются от окошка, у translateX — от самой ленты. Вместе получается ровно весь путь.', css: [
          ['@keyframes my-run', 'from { left: 0; transform: translateX(0); } to { left: 100%; transform: translateX(-100%); }', 'Начало: видно левый край ленты. Конец: видно правый.'],
          ['.pp-cc-tags > ul', [['position', 'relative !important', 'Без этого left не подействует.'], ['animation', 'my-run 12s ease-in-out infinite alternate', 'infinite — без конца, alternate — туда и обратно, поэтому нет рывка в начало.']]]] },
        { t: 'Дайте прочитать', p: 'Движение, которое нельзя остановить, мешает.', css: [
          ['.pp-cc-tags:hover > ul', [['animation-play-state', 'paused', 'Навели курсор — лента замерла на месте.']]],
          ['.pp-cc-tags > ul', [['animation', 'none', 'Кто попросил систему не показывать движение, увидит обычный ряд.']], '(prefers-reduced-motion: reduce)']] }
      ] },

    chat: { t: 'Чат-список с ветками', about: 'Ветка раскрывается, а щелчок по пункту меняет большое окно справа.',
      ui: [
        { t: 'Добавьте чат-список', p: 'В меню слева откройте «Bio» и в разделе «Добавить блоки» нажмите «Чат-список».', why: 'Слева лежат ветки с пунктами, справа — одно большое окно. На самом деле окон столько же, сколько пунктов: они стоят друг на друге, а видно одно.', at: add('Чат-список'), ok: () => count('.bio-rooms') > 0 },
        { t: 'Добавьте пункт', p: 'Выберите ветку на холсте и нажмите «+ Пункт» у рамки.', why: 'Новый пункт приходит вместе со своим окном.', at: sel('.bio-room-group', () => $('#overlay .chip'), inBio), ok: w => count('.bio-room') > JP.tpl(w.html).content.querySelectorAll('.bio-room').length },
        { t: 'Переименуйте пункт', p: 'Щёлкните по названию пункта два раза и напишите своё.', why: 'Решётка перед именем — просто символ. Можно поставить эмодзи.', at: edit(() => inBio('.bio-room > summary')), ok: text('.bio-room > summary') },
        { t: 'Наполните окно', p: 'Щёлкните два раза по тексту в большом окне и напишите сообщение.', why: 'Внутрь окна можно положить любой блок с вкладки «Bio»: картинку, список, бота.', at: edit(() => inBio('.bio-room[open] .bio-room-body')), ok: text('.bio-room-body') },
        { t: 'Выберите эффект смены', p: 'Справа, в разделе «Содержимое», выберите что-нибудь в строке «Содержимое меняется».', why: 'Эффект проигрывается каждый раз, когда открывается новое окно.', at: sel('.bio-rooms', () => field('Содержимое меняется'), inBio), ok: () => count('.bio-rooms[class*="bio-in-"]') > 0 },
        VIEW('Проверьте', 'Нажмите «Просмотр», сверните ветку и откройте другой пункт.', () => [...JP.doc.querySelectorAll('#jp-bio .bio-room')].findIndex(e => e.open) > 0)
      ],
      code: [
        { t: 'Ветки и пункты', p: 'Если положить пункты внутрь ветки, то с закрытой веткой пропадёт и окно. Поэтому они лежат рядом.', html: `<div class="my-chat">
  <details class="my-folder" open><summary>Channels</summary></details>
  <div class="my-list">
    <details class="my-room" name="my-room" open><summary># about-me</summary><div class="my-window">Hi! Tell people who you are.</div></details>
    <details class="my-room" name="my-room"><summary># news</summary><div class="my-window">A new bot is live.</div></details>
  </div>
  <details class="my-folder"><summary>Direct messages</summary></details>
  <div class="my-list">
    <details class="my-room" name="my-room"><summary>Best friend</summary><div class="my-window">Are your requests open?</div></details>
  </div>
</div>`, rows: [['.my-chat > details.my-folder', '<details class="my-folder">', 'Название ветки. Внутри только summary: сама ветка ничего не прячет, она лишь помнит, открыта или нет.'], ['.my-folder + .my-list', '<div class="my-list">', 'Пункты стоят сразу после ветки. По этому соседству CSS их и найдёт.'], ['.my-list > details.my-room[name]', '<details class="my-room" name="my-room">', 'Имя одно на все ветки, поэтому открыт всегда один пункт.'], ['.my-room > .my-window', '<div class="my-window">', 'Окно этого пункта.']] },
        { t: 'Колонка слева', p: 'Список получает точную ширину, остальное место оставляем под окно.', css: [
          ['.my-chat', [['position', 'relative', 'Окна будут отсчитывать место от этой коробки.'], ['min-height', '300px', 'Окна вынуты из потока и высоты не дают, поэтому задаём её сами.'], ['padding', '12px', 'Отступ от края.'], ['background', '#1f2126', 'Фон чата.'], ['border-radius', '14px', 'Углы.']]],
          ['.my-list', [['width', '180px', 'Ширина списка.']]],
          ['.my-room summary', [['overflow', 'hidden', 'Обрежет строку, когда мы сожмём её до нуля.'], ['height', '34px', 'Высота нужна числом: от числа к нулю можно ехать плавно, а от auto нельзя.'], ['line-height', '34px', 'Текст посередине строки.'], ['padding', '0 12px', 'Только по бокам.'], ['list-style', 'none', 'Без треугольника.'], ['cursor', 'pointer', 'Рука.'], ['color', '#a9abb6', 'Приглушённый цвет для закрытых пунктов.']]]] },
        { t: 'Большое окно справа', p: 'Все окна встают на одно место. Видно только то, чей пункт открыт: остальные прячет сам details.', css: [
          ['.my-window', [['position', 'absolute', 'Вынимает окно из списка и ставит по координатам.'], ['left', '204px', 'Ширина списка 180 и два отступа по 12.'], ['top', '12px', 'От верха чата.'], ['right', '12px', 'Когда заданы и left, и right, ширина получается сама.'], ['bottom', '12px', 'То же с высотой.'], ['overflow', 'auto', 'Длинный текст будет прокручиваться внутри окна.'], ['padding', '16px', 'Воздух внутри.'], ['color', '#ececf1', 'Текст.'], ['background', '#2b2d34', 'Фон окна.']]],
          ['.my-room[open] summary', [['color', '#ffffff', 'Открытый пункт ярче.'], ['background', '#3b3e48', 'И с подложкой.']]]] },
        { t: 'Ветка сворачивается', p: 'Главный приём урока: плюс между селекторами значит «сразу следующий сосед».', css: [
          ['.my-folder:not([open]) + .my-list summary', [['height', '0', 'Ветка закрыта — пункты рядом с ней сжались.'], ['opacity', '0', 'И стали прозрачными.'], ['visibility', 'hidden', 'Чтобы на них нельзя было попасть клавишей Tab.']]],
          ['.my-room summary', [['transition', 'height .3s, opacity .3s, visibility .3s', 'Три свойства едут вместе.']]]], tip: 'not([open]) — всё наоборот: те, у кого слова open нет.' },
        { t: 'Телефон', p: 'На узком экране двум колонкам тесно. @media включает правила только при своей ширине.', css: [
          ['.my-list', [['width', 'auto', 'Список во всю ширину.']], '(max-width: 640px)'],
          ['.my-window', [['position', 'static', 'Окно возвращается в поток и встаёт под свой пункт.']], '(max-width: 640px)']], tip: 'Выберите «Телефон» над холстом и проверьте.' }
      ] },

    tags: { t: 'Теги прячутся за обложкой бота', about: 'Навели на карточку — теги выехали, описание проявилось.',
      ui: [
        { t: 'Спрячьте теги', p: 'В «Шаблонах и пресетах» откройте «Боты», раскройте «Теги» и выберите вид в «Когда навели на карточку».', why: 'Теги никуда не деваются: они лежат под обложкой или прозрачны, а наведение ставит их на место.', at: preset('tags', () => $('#partsBox [data-g=tags] .tpls')), ok: () => !!JPForms.read('base', 'tags') },
        { t: 'Выберите описание', p: 'Щёлкайте по описанию бота на холсте, пока рамка не встанет ровно на него.', why: 'Карточки одинаковые, поэтому правка одной сразу видна на всех.', at: edit(() => one(DESC)), ok: () => !!picked(DESC) },
        { t: 'Спрячьте и его', p: 'Справа, в разделе «Открытие и закрытие», найдите строку «Прячется и» и выберите, как ему появляться.', why: 'Так можно спрятать любую часть карточки: имя, счётчик, картинку.', at: sel(DESC, () => field('Прячется и')), ok: () => Object.values(JP.S.visual.base).some(o => o['--jp-open']) },
        { t: 'Добавьте эффект карточке', free: true, p: 'На вкладке «Движение» выберите что-нибудь в ряду «Карточка под курсором».', why: 'Этот эффект лежит отдельным слоем, поэтому не спорит с тегами.', at: tab('motion', () => document.querySelector('.scs')), ok: () => !!JPScenes.read().on.card },
        VIEW('Проверьте', 'Нажмите «Просмотр» и наведите курсор на любого бота.', () => !!one(CARD + ':hover'))
      ],
      code: [
        { t: 'Найдите, что прятать', p: 'HTML карточек пишет сайт, менять его нельзя. Зато у каждой части есть класс, и CSS до неё достаёт. Начнём с точки отсчёта.', css: [
          [CARD, [['position', 'relative', 'pp-cc-wrapper — одна карточка целиком. Теги будут считать место от неё.']]],
          ['.pp-cc-tags', [['transition', 'opacity .4s ease, transform .4s ease', 'pp-cc-tags — блок с тегами. Сразу говорим, что меняться он будет плавно.']]]], tip: 'Имя любого класса можно узнать так: зажмите кнопку мыши на элементе, и класс скопируется.' },
        { t: 'Уберите теги за обложку', p: 'Прячем не через display: none, потому что с ним плавности не бывает: элемент либо есть, либо нет.', css: [
          ['.pp-cc-tags', [['position', 'absolute !important', 'Теги больше не занимают место, и карточка становится ниже. !important нужен, чтобы ваше правило победило правило сайта.'], ['left', '0', 'От левого края карточки.'], ['right', '0', 'И до правого.'], ['bottom', '0', 'Прижаты к низу.'], ['z-index', '3', 'Выше обложки и текста.'], ['padding', '12px !important', 'Воздух вокруг тегов.'], ['background', '#17131fee', 'Подложка. ee в конце — почти непрозрачная.'], ['opacity', '0', 'Прозрачны, но на месте.'], ['transform', 'translateY(16px)', 'И чуть сдвинуты вниз, чтобы было откуда выезжать.']], '(min-width: 769px)']], tip: '@media здесь потому, что на телефоне нет курсора. Там теги останутся видны всегда.' },
        { t: 'Верните их по наведению', p: 'Условие стоит на карточке, а меняется то, что внутри неё. Пробел между селекторами значит «где-то внутри».', css: [
          [CARD + ':hover .pp-cc-tags', [['opacity', '1', 'Стали видны.'], ['transform', 'none', 'Вернулись на своё место.']], '(min-width: 769px)']] },
        { t: 'Оживите обложку', p: 'Тот же приём работает для любой части. Пусть картинка приближается, а остальные карточки гаснут.', css: [
          ['.profile-character-card-avatar-aspect-ratio img', [['transition', 'transform .6s ease', 'Плавность в обычном виде.']]],
          [CARD + ':hover .profile-character-card-avatar-aspect-ratio img', [['transform', 'scale(1.08)', '1.08 — это плюс восемь процентов. Рамка обложки обрежет лишнее.']]],
          ['.pp-cc-list-container:has(' + CARD + ':hover) ' + CARD + ':not(:hover)', [['filter', 'grayscale(1) brightness(.5)', 'Если в списке есть карточка под курсором, все остальные без цвета и вдвое темнее.']]]] }
      ] },

    notif: { pop: 'notif', t: 'Окно Notifications', about: 'Меняем окно под колокольчиком: фон, строки и отметку о новом.',
      ui: [
        { t: 'Откройте окно', p: 'На вкладке «Окна» нажмите «Уведомления».', why: 'На сайте окно открывается колокольчиком. Здесь оно останется открытым, пока вы его правите.', at: win('notif', () => one(N + 'popover')), ok: () => JP.pop === 'notif' },
        { t: 'Выберите общий вид', p: 'Ниже есть «Готовый вид». Нажмите тот, что ближе к вашей идее.', why: 'Это основа. Дальше вы поменяете её под себя.', at: win('notif', tab('win', () => $('#pane-win .tpls'))), ok: () => !!JPForms.read('base', 'notif') },
        { t: 'Задайте цвет нового', p: 'Под видами стоит «Цвет непрочитанных». Поменяйте его.', why: 'Первое уведомление в окне непрочитанное, а остальные уже открывали. Разница должна быть видна сразу.', at: win('notif', tab('win', () => { const l = named('#pane-win', 'label', 'Цвет непрочитанных'); return l && l.closest('.field'); })), ok: w => { const k = Object.keys(look().v).find(x => /popover\|--jp-form/.test(x)); return !!k && look().v[k] !== w.v[k]; } },
        { t: 'Перекрасьте окно', p: 'Щёлкните по самому окну на холсте и смените «Цвет» в разделе «Заливка».', why: 'Окно — обычный блок, как и всё остальное: выбрали, поменяли справа.', at: win('notif', sel(N + 'popover', () => prop('Заливка', 'Цвет'))), ok: w => fresh(w, FILL, /notifications/) }
      ],
      code: [
        { t: 'Само окно', p: 'Окно рисует сайт. У каждой его части класс начинается с pp-top-bar-notifications, меняется только хвост.', css: [
          [N + 'popover', [['background', '#241f2b !important', 'Фон. !important спорит с правилами сайта и выигрывает.'], ['border', '1px solid #ffd37a !important', 'Толщина, вид линии, цвет.'], ['border-radius', '18px !important', 'Углы окна.'], ['overflow', 'hidden', 'Иначе квадратные углы строк вылезут за круглые углы окна.']]]] },
        { t: 'Строки', p: 'Каждое уведомление — отдельный item. Правило пишете одно, а меняются все.', css: [
          [N + 'item', [['border-bottom', '1px solid #ffffff1f !important', 'Тонкая линия между строками. Белый с прозрачностью подходит к любому фону.'], ['transition', 'background .2s', 'Мягкая подсветка.']]],
          [N + 'item:hover', [['background', '#ffffff14 !important', 'Строка под курсором светлее: видно, куда нажмёте.']]]] },
        { t: 'Картинки и текст', p: 'Дальше идём вглубь: внутри строки есть картинка, заголовок и время.', css: [
          [N + 'item-avatar img', [['width', '48px !important', 'Одинаковые ширина и высота.'], ['height', '48px !important', 'Без этого круг станет овалом.'], ['object-fit', 'cover', 'Картинка заполняет квадрат и не сплющивается, лишнее обрезается.'], ['border-radius', '50% !important', 'Половина стороны — получился круг.']]],
          [N + 'item-subject', [['color', '#ffffff !important', 'Главное — самое яркое.']]],
          [N + 'item-timestamp', [['color', '#ffd37a !important', 'Время — второстепенное, ему хватит цвета.'], ['font-size', '12px !important', 'И меньшего размера.']]]] },
        { t: 'Непрочитанные', p: 'Новую строку сайт отмечает атрибутом data-read. Значит, её можно найти отдельно от прочитанных.', css: [
          [N + 'item[data-read="false"]', [['background', 'linear-gradient(90deg, #ffd37a2e, transparent) !important', 'Свет слева уходит в прозрачность, поэтому картинка и текст остаются чистыми.']]],
          [N + 'item > span', [['background', '#ffd37a !important', 'Это штатная полоска непрочитанного. Перекрашиваем её под окно.']]]] }
      ] },

    filter: { pop: 'filter', t: 'Окно Filters', about: 'Меняем окно с тегами, которое открывает воронка над списком ботов.',
      ui: [
        { t: 'Откройте окно', p: 'На вкладке «Окна» нажмите «Фильтр по тегам».', why: 'Окно лежит поверх страницы, а под ним — затемнение. Это два разных блока.', at: win('filter', () => one('.chakra-modal__content')), ok: () => JP.pop === 'filter' },
        { t: 'Решите, где оно стоит', p: 'В меню слева откройте «Шаблоны и пресеты», нажмите «Окна», раскройте «Фильтры» и выберите вёрстку, например «Панель справа».', why: 'Окно фильтров — коробка с заголовком и тегами. Прижали её к краю отступом, растянули по высоте — и вышла панель. Цвета при этом остаются от профиля.', at: preset('filter', 'Панель справа'), ok: w => fresh(w, /margin|width|display/, /pp-fl|modal/) },
        { t: 'Перекрасьте окно', p: 'Щёлкните по окну на холсте и поменяйте «Цвет» в разделе «Заливка».', why: 'Начинайте с большого: фон решает, какими будут теги и буквы.', at: win('filter', sel('.chakra-modal__content', () => prop('Заливка', 'Цвет'))), ok: w => fresh(w, FILL) },
        { t: 'Выберите тег', p: 'Щёлкайте по любому тегу в окне, пока рамка не встанет на него.', why: 'Справа есть «Что менять»: один элемент или все такие же.', at: win('filter', () => one('.pp-fl-tag-button')), ok: () => !!picked('.pp-fl-tag-button') },
        { t: 'Смените форму тегов', p: 'В разделе «Рамка и углы» потяните «Углы».', why: 'Маленький радиус даёт плитки, большой — пилюли.', at: win('filter', sel('.pp-fl-tag-button', () => unfold(named('#inspector', 'label', 'Углы'))?.closest('.field'))), ok: w => fresh(w, ROUND) },
        { t: 'Покрасьте выбранный тег', p: 'Один тег на холсте уже отмечен. Щёлкните по нему и поменяйте «Цвет» в разделе «Заливка».', why: 'Отмеченный тег должен быть заметнее остальных, иначе непонятно, что включено.', at: win('filter', sel('.pp-fl-tag-selected', () => prop('Заливка', 'Цвет'))), ok: w => fresh(w, FILL) }
      ],
      code: [
        { t: 'Окно и затемнение', p: 'chakra-modal__content — само окно, pp-fl-modal-overlay — слой за ним.', css: [
          ['.chakra-modal__content', [['color', '#f4f0fa !important', 'Цвет текста внутри окна.'], ['background', '#241f2b !important', 'Фон.'], ['border-radius', '22px !important', 'Углы.']]],
          ['.pp-fl-modal-overlay', [['background', '#120e18cc !important', 'cc в конце — прозрачность 80%. Страница просвечивает.']]]], tip: 'Такой же класс может быть и у других окон сайта. После сохранения проверьте их.' },
        { t: 'Теги', p: 'Все теги меняются одним правилом.', css: [
          ['.pp-fl-tag-button', [['color', '#f4f0fa !important', 'Текст.'], ['background', '#372f42 !important', 'Чуть светлее окна, чтобы тег читался как кнопка.'], ['border', '1px solid transparent !important', 'Прозрачная рамка держит место. Без неё теги дёрнутся, когда рамка появится.'], ['border-radius', '16px !important', 'Пилюля.']]],
          ['.pp-fl-tag-button:hover', [['border-color', '#ffd37a !important', 'Рамка проявляется под курсором.']]]] },
        { t: 'Выбранный тег', p: 'Когда на тег нажали, сайт добавляет ему второй класс. Два класса подряд без пробела значат «у кого есть оба».', css: [
          ['.pp-fl-tag-button.pp-fl-tag-selected', [['color', '#2b1c10 !important', 'Тёмный текст на светлом.'], ['background', '#ffd37a !important', 'Яркая заливка.']]]] }
      ] },

    words: { t: 'Свои слова на кнопках сайта', about: 'Follow, поиск и счётчик подписчиков заговорят голосом вашего профиля.',
      ui: [
        { t: 'Переименуйте Follow', p: 'В меню слева откройте «Подписи» и заполните поле «Кнопка Follow».', why: 'Сама кнопка остаётся прежней и подписывает как раньше. Меняется только надпись на ней.', at: tab('words', () => $('#wrd-follow').closest('.field')), ok: () => !!JPExtras.word('follow') },
        { t: 'Встретьте подписчика', p: 'Заполните «Когда уже подписан». Эту надпись увидят те, кто нажал кнопку.', why: 'Сайт сам помечает нажатую кнопку, а стиль лишь смотрит на эту пометку.', at: tab('words', () => $('#wrd-following').closest('.field')), ok: () => !!JPExtras.word('following') },
        { t: 'Подскажите, что искать', p: 'Заполните «Подсказка в поиске». Лучше вопросом: он приглашает ответить.', why: 'Подсказка пропадает, как только гость щёлкнет в поле, и не мешает печатать.', at: tab('words', () => $('#wrd-search').closest('.field')), ok: () => !!JPExtras.word('search') },
        VIEW('Подпишитесь сами', 'Нажмите «Просмотр», а потом свою кнопку Follow. Надпись сменится. Подписка здесь ненастоящая.', () => !!one('.pp-uc-follow-button[data-following="true"]'))
      ],
      code: [
        { t: 'Уберите слово сайта', p: 'Текст кнопки пишет сайт, поменять его в HTML нельзя. Зато буквы можно сжать до нуля.', css: [['.pp-uc-follow-text', [['font-size', '0 !important', 'Буквы на месте, но места не занимают. Кнопка работает как прежде.']]]], tip: 'display: none здесь не подойдёт: вместе со словом пропало бы и то, что мы сейчас добавим.' },
        { t: 'Напишите своё', p: '::after — это дополнительный кусочек внутри элемента. В HTML его нет, его рисует CSS.', css: [['.pp-uc-follow-text::after', [['content', '"Follow the night"', 'Ваше слово, обязательно в кавычках.'], ['font-size', '15px', 'Кусочек унаследовал нулевой размер. Возвращаем обычный.']]]] },
        { t: 'Другое слово для подписанных', p: 'В квадратных скобках — пометка, которую сайт ставит на нажатую кнопку.', css: [['.pp-uc-follow-button[data-following="true"] .pp-uc-follow-text::after', [['content', '"You stay close"', 'Правило длиннее, поэтому сильнее предыдущего.']]]] },
        { t: 'Заодно смените курсор', p: 'Звёздочка значит «любой элемент внутри».', css: [['body *', [['cursor', 'crosshair !important', 'Есть и другие слова: cell, help, grab, zoom-in. Свою картинку сайт вырезает.']]]] }
      ] },

    center: { t: 'Последний ряд ботов по центру', about: 'Осталось два бота в ряду — они встанут посередине, а не прижмутся к краю.',
      ui: [
        { t: 'Соберите ряды', p: 'В «Шаблонах и пресетах» откройте «Боты» и в разделе «Расположение карточек» нажмите «Последний ряд по центру».', why: 'Обычная сетка держит колонки, и пустое место остаётся справа. Здесь карточки ложатся строками, как слова в тексте с выравниванием по центру.', at: preset('list', 'Последний ряд по центру'), ok: () => /mode=center/.test((JP.S.visual[UI.scope]['.pp-cc-list-container'] || JP.S.visual.base['.pp-cc-list-container'] || {})['--jp-list'] || '') },
        { t: 'Настройте ширину ряда', p: 'Нажмите «Размеры и прокрутка» и поменяйте «Колонок».', why: 'Две колонки дают крупные обложки, четыре показывают больше ботов сразу.', at: () => UI.left && UI.tab === 'card' ? UI.bots !== 'list' ? $('#rail [data-bots=list]') : unfold(named('#pane-card', 'label', 'Колонок')).closest('.field') : preset('list', () => named('#partsBox', 'button', 'Размеры и прокрутка'))(), ok: w => fresh(w, /--jp-list/) },
        { t: 'Уберите переносы в именах', p: 'В меню слева, под «Ботами», нажмите «Карточка бота», раскройте «Вид карточки» и включите «Длинные имена едут строкой».', why: 'Имя в две строки сдвигает всю карточку, и ряд становится неровным. Бегущее имя всегда занимает одну строку.', at: tab('card', () => UI.bots === 'list' ? $('#rail [data-bots=card]') : unfold(named('#pane-card', 'label', 'Длинные имена едут строкой'))), ok: () => !!JPExtras.nameSec() },
        VIEW('Проверьте', 'Нажмите «Просмотр» и посмотрите на последний ряд.', () => true)
      ],
      code: [
        { t: 'Карточки строками', p: 'flex ставит карточки друг за другом, а когда ряд кончился — переносит на новый.', css: [['.pp-cc-list-container', [['display', 'flex !important', 'Вместо сетки сайта.'], ['flex-wrap', 'wrap !important', 'Разрешает перенос. Без него все карточки сожмутся в один ряд.'], ['justify-content', 'center !important', 'Вот и центр. Полных рядов это не касается: в них нет свободного места.'], ['gap', '16px !important', 'Расстояние между карточками.']]]] },
        { t: 'Три в ряд', p: 'Ширину карточки посчитает calc: он умеет вычитать пиксели из процентов.', css: [['.pp-cc-wrapper', [['width', 'calc((100% - 34px) / 3) !important', 'В ряду из трёх карточек два промежутка по 16. Ещё 2 пикселя запаса, чтобы третья не упала на новый ряд.']]]] },
        { t: 'Две на телефоне', p: 'На узком экране три карточки станут полосками.', css: [['.pp-cc-list-container .pp-cc-wrapper', [['width', 'calc((100% - 18px) / 2) !important', 'Та же мысль: один промежуток, две карточки.']], '(max-width: 768px)']] }
      ] },

    day: { t: 'Светлая и тёмная тема', about: 'Выключатель с луной и солнцем. Щелчок — и весь профиль становится светлым.',
      ui: [
        { t: 'Поставьте выключатель', p: 'В «Шаблонах и пресетах» откройте «Утилиты», там «Смена цвета», и нажмите плитку «Светлая и тёмная».', why: 'Внутри лежат два набора цветов. Второй уже подобран: тот же акцент, но на светлом фоне.', at: preset('skins', () => named('#partsBox', 'button.tpl', 'Светлая и тёмная')), ok: () => count('.bio-skins-flip') > 0 },
        { t: 'Откройте вторую тему', p: 'В списке «Темы» нажмите на вторую. Холст сразу её покажет.', why: 'Всё, что вы поправите дальше, достанется только ей.', at: preset('skins', () => $('#partsBox .huerow:nth-child(2) .huepick')), ok: () => { const L = [...dom().querySelectorAll('.bio-skin')]; return !!L[1] && L[1].hasAttribute('open'); } },
        { t: 'Поправьте цвета', p: 'Смените «Фон страницы» или другой из шести цветов.', why: 'Чисто белый фон режет глаза после тёмного. Мягче смотрится тот же белый с каплей вашего акцента.', at: preset('skins', () => $('#partsBox .palrow label')), ok: hues },
        { t: 'Вынесите его в угол', p: 'Там же, под словами «Где стоят», нажмите «В углу экрана».', why: 'Так тему можно сменить, даже когда гость уже листает ботов.', at: preset('skins', () => named('#partsBox', 'button.tpl', 'В углу экрана')), ok: () => count('.bio-skins-corner, .bio-skins-side') > 0 },
        VIEW('Щёлкните выключателем', 'Нажмите «Просмотр» и смените тему.', () => { const n = [...JP.doc.querySelectorAll('.bio-skin')].findIndex(e => e.open), s = [...dom().querySelectorAll('.bio-skin')].findIndex(e => e.hasAttribute('open')); return n >= 0 && n !== s; })
      ],
      code: [
        { t: 'То, что умеет помнить', p: 'Скрипты сайт вырезает, но тег details сам запоминает, открыт он или закрыт. Этого хватит на две темы.', html: `<details class="my-theme">
  <summary>Theme</summary>
</details>`, rows: [['details.my-theme', '<details class="my-theme">', 'Закрыт — тёмная тема, открыт — светлая.'], ['.my-theme > summary', '<summary>', 'По нему щёлкают. Слово прочтёт экранный диктор, а на экране мы его спрячем.']] },
        { t: 'Нарисуйте выключатель', p: 'Коробка — это сам summary, а кружок внутри рисует ::before.', css: [
          ['.my-theme > summary', [['width', '72px', 'Вдвое шире, чем выше.'], ['height', '34px', 'Удобно попасть пальцем.'], ['background', '#2b2b33', 'Цвет дорожки.'], ['border-radius', '999px', 'Число с запасом: края станут полукругами.'], ['list-style', 'none', 'Убирает треугольник браузера.'], ['font-size', '0', 'Прячет слово Theme.'], ['cursor', 'pointer', 'Показывает, что сюда нажимают.']]],
          ['.my-theme > summary::before', [['content', '"☾"', 'Луна. Без content кусочек не появится.'], ['display', 'block', 'Чтобы работали ширина и сдвиг.'], ['width', '28px', 'Кружок.'], ['font-size', '18px', 'Возвращает размер, который мы обнулили.'], ['line-height', '28px', 'Высота строки равна ширине: получается ровный круг.'], ['text-align', 'center', 'Луна посередине.'], ['background', '#ffffff', 'Цвет кружка.'], ['border-radius', '50%', 'Квадрат становится кругом.'], ['transform', 'translate(3px, 3px)', 'Отступ от края дорожки.'], ['transition', 'transform .3s', 'Кружок поедет, а не прыгнет.']]]] },
        { t: 'Второе положение', p: 'Слово open появляется у тега само, когда его открыли.', css: [['.my-theme[open] > summary::before', [['content', '"☀"', 'Солнце.'], ['transform', 'translate(41px, 3px)', 'Ширина 72, минус кружок 28, минус отступ 3.']]]] },
        { t: 'Главное: перекрасьте страницу', p: ':has() спрашивает у страницы: есть ли внутри открытый выключатель? Если да, работают светлые цвета.', css: [
          ['body:has(.my-theme[open]) .profile-page-background', [['background', '#f1edf8 !important', 'Фон страницы.']]],
          ['body:has(.my-theme[open]) .profile-background-box-3', [['background', '#ffffff !important', 'Блок профиля.']]],
          ['body:has(.my-theme[open]) .pp-cc-gradient-3', [['background', '#ffffff !important', 'Карточки ботов.']]],
          ['body:has(.my-theme[open]) .profile-page-flex *', [['color', '#2a2436 !important', 'Все надписи разом. Белые буквы на белом пропали бы.']]]], tip: 'Обычные правила профиля остаются тёмной темой. Второй раз их писать не нужно.' }
      ] },

    slides: { t: 'Слайд-шоу, которое идёт само', about: 'Картинки сменяют друг друга без скриптов, на одном повторяющемся движении.',
      ui: [
        { t: 'Поставьте слайд-шоу', p: 'В меню слева откройте «Bio» и в разделе «Добавить блоки» нажмите «Слайд-шоу».', why: 'Все картинки лежат друг на друге, а видна одна.', at: add('Слайд-шоу'), ok: () => count('.bio-slides') > 0 },
        { t: 'Добавьте картинку', p: 'Выберите слайд-шоу и нажмите «+ Картинка» у рамки. Свои картинки вставляют справа, ссылками.', why: 'Время пересчитается само: каждая картинка покажется столько же, сколько остальные.', at: sel('.bio-slides', () => $('#overlay .chip'), inBio), ok: w => count('.bio-slides > img') > JP.tpl(w.html).content.querySelectorAll('.bio-slides > img').length },
        { t: 'Выберите смену', p: 'Справа поменяйте «Как меняются».', why: 'Растворение спокойнее, сдвиг заметнее. Приближение оживляет даже один портрет.', at: sel('.bio-slides', () => field('Как меняются'), inBio), ok: () => count('.bio-sl-side, .bio-sl-zoom') > 0 },
        { t: 'Задайте темп', p: 'Подвиньте «Одна картинка, с».', why: 'Четырёх секунд хватает, чтобы рассмотреть лицо. Если на картинке текст, дайте семь.', at: sel('.bio-slides', () => field('Одна картинка, с'), inBio), ok: w => { const f = x => (x.match(/bio-sec-\d+/g) || []).join(); return f(w.html) !== f(JP.S.html); } },
        VIEW('Посмотрите', 'Нажмите «Просмотр» и подождите одну смену. Под курсором показ замирает.', () => true)
      ],
      code: [
        { t: 'Три кадра', p: 'Пока вместо картинок цветные коробки, так виднее. Потом замените их на <img src="https://…">.', html: `<div class="my-show">
  <div class="my-slide my-one">One</div>
  <div class="my-slide my-two">Two</div>
  <div class="my-slide my-three">Three</div>
</div>`, rows: [['div.my-show', '<div class="my-show">', 'Рамка, в которой идёт показ.'], ['.my-show > .my-one', 'my-one', 'Общий класс даёт одинаковый вид, свой — номер в очереди.'], ['.my-show > .my-three', 'my-three', 'Третий кадр.']] },
        { t: 'Положите их стопкой', p: 'Сейчас кадры стоят друг под другом. Нужно, чтобы все заняли одно место.', css: [
          ['.my-show', [['position', 'relative', 'Кадры будут отсчитывать место от этой рамки.'], ['height', '240px', 'Вынутые из потока кадры высоты не дают, задаём сами.'], ['overflow', 'hidden', 'Лишнее обрезаем.']]],
          ['.my-slide', [['position', 'absolute', 'Вынимает кадр из потока.'], ['inset', '0', 'Прижимает ко всем четырём краям рамки.'], ['opacity', '0', 'Сначала не виден никто.']]],
          ['.my-one', [['background', '#7a3b57', 'Первый.']]], ['.my-two', [['background', '#2f5d6b', 'Второй.']]], ['.my-three', [['background', '#6b5a2f', 'Третий.']]]] },
        { t: 'Опишите одно появление', p: '@keyframes — сценарий. Проценты — это доля круга, а круг у нас 12 секунд.', css: [['@keyframes my-fade', '0% { opacity: 0; } 4%, 33% { opacity: 1; } 38%, 100% { opacity: 0; }', 'Полсекунды появляется, до трети круга виден, остальное время ждёт.'], ['.my-slide', [['animation', 'my-fade 12s infinite', 'Имя сценария, длина круга, без конца.']]]] },
        { t: 'Главное: очередь', p: 'Сценарий у всех один. Разница только в том, когда каждый начал.', css: [['.my-two', [['animation-delay', '4s', 'Вступает, когда первый уходит.']]], ['.my-three', [['animation-delay', '8s', 'Ещё через четыре секунды.']]], ['.my-show:hover .my-slide', [['animation-play-state', 'paused', 'Под курсором всё замирает.']]]], tip: 'Для четырёх кадров возьмите круг 16 секунд, задержки 0, 4, 8, 12, а вместо 33% поставьте 25%.' }
      ] },

    around: { t: 'Сцена: картинка в центре, блоки вокруг', about: 'Навели на блок — он раскрылся, а картинка ушла в тень.',
      ui: [
        { t: 'Поставьте сцену', p: 'В меню слева откройте «Bio» и в разделе «Добавить блоки» нажмите «Картинка в центре».', why: 'Это сетка из трёх колонок. Картинка занимает среднюю на всю высоту, а блоки сами расходятся по краям.', at: add('Картинка в центре'), ok: () => count('.bio-around') > 0 },
        { t: 'Расставьте блоки', p: 'Справа поменяйте «Где стоят блоки».', why: '«Поверх картинки» сближает всё в одну сцену, «Дугой» огибает фигуру.', at: sel('.bio-around', () => field('Где стоят блоки'), inBio), ok: () => count('.bio-around-ring, .bio-around-over') > 0 },
        { t: 'Оживите блоки', p: 'В строке «Навели на блок» выберите, что произойдёт.', why: '«Открыть текст» оставляет на виду одни заголовки: сцена чище, а подробности ждут под курсором.', at: sel('.bio-around', () => field('Навели на блок'), inBio), ok: () => count('.bio-near-open, .bio-near-up, .bio-near-dim') > 0 },
        { t: 'Оживите картинку', p: 'Теперь «Навели на картинку»: выберите другой ответ.', why: 'Реплики появляются по очереди, будто персонаж заговорил. Их текст правится двойным щелчком.', at: sel('.bio-around', () => field('Навели на картинку'), inBio), ok: w => { const f = x => (x.match(/bio-(says-on|pic-zoom|pic-color)/g) || []).join(); return f(w.html) !== f(JP.S.html); } },
        VIEW('Проведите курсором', 'Нажмите «Просмотр» и наведите курсор на блоки по очереди.', () => !!inBio('.bio-near:hover'))
      ],
      code: [
        { t: 'Главный и окружение', p: 'Одна большая коробка, в ней картинка и четыре заметки.', html: `<div class="my-scene">
  <div class="my-hero">Your picture</div>
  <div class="my-note"><b>About</b><p>Who you are.</p></div>
  <div class="my-note"><b>Rules</b><p>What is fine here.</p></div>
  <div class="my-note"><b>Status</b><p>What you write now.</p></div>
  <div class="my-note"><b>Links</b><p>Where to find you.</p></div>
</div>`, rows: [['div.my-scene', '<div class="my-scene">', 'Сцена. Она и расставит всех по местам.'], ['.my-scene > .my-hero', 'my-hero', 'Центр. Сюда потом встанет <img>.'], ['.my-note > b', '<b>', 'Заголовок виден всегда.'], ['.my-note > p', '<p>', 'Подробности. Покажем их под курсором.']] },
        { t: 'Главное: сетка с занятой серединой', p: 'Место мы назначаем только картинке. Заметки сами займут свободные клетки: слева, справа, снова слева.', css: [
          ['.my-scene', [['display', 'grid', 'Включает сетку.'], ['grid-template-columns', '1fr 1.4fr 1fr', 'Три колонки, средняя шире.'], ['gap', '14px', 'Воздух между клетками.'], ['align-items', 'center', 'Заметки по середине своих рядов.']]],
          ['.my-hero', [['grid-column', '2', 'Вторая колонка.'], ['grid-row', '1 / span 2', 'С первого ряда, высотой в два.'], ['height', '320px', 'Высота картинки.'], ['background', 'linear-gradient(#5a4a7a, #221c33)', 'Вместо картинки, пока её нет.'], ['transition', 'filter .3s', 'В тень она уйдёт плавно.']]]] },
        { t: 'Заметки раскрываются', p: 'Текст всё время на месте, просто сжат. От auto к числу плавно не поехать, поэтому работаем с max-height.', css: [
          ['.my-note', [['padding', '12px', 'Воздух внутри.'], ['background', '#2a2436', 'Заливка.'], ['border-radius', '12px', 'Углы.'], ['transition', 'transform .3s', 'Плавный подъём.']]],
          ['.my-note p', [['max-height', '0', 'Сжат в ноль.'], ['margin', '0', 'Отступы абзаца тоже занимали бы место.'], ['overflow', 'hidden', 'Прячет то, что не влезло.'], ['opacity', '0', 'И прозрачен.'], ['transition', 'max-height .3s, opacity .3s', 'Два свойства едут вместе.']]],
          ['.my-note:hover', [['transform', 'translateY(-6px)', 'Заметка приподнялась.']]],
          ['.my-note:hover p', [['max-height', '120px', 'Число с запасом: больше текста, чем поместится, не будет.'], ['opacity', '1', 'И проявился.']]]] },
        { t: 'Картинка уходит в тень', p: 'Курсор на заметке, а меняется картинка. Вверх по дереву CSS смотреть не умел, пока не появился :has().', css: [['.my-scene:has(.my-note:hover) .my-hero', [['filter', 'blur(3px) brightness(.6)', 'Размытие и темнота. Взгляд остаётся на заметке.']]]] },
        { t: 'Телефон', p: 'Трём колонкам тесно, а курсора нет вовсе.', css: [
          ['.my-scene > div', [['grid-column', '1 / -1', 'От первой линии до последней: каждый на всю ширину.'], ['grid-row', 'auto', 'Ряд любой, по порядку.']], '(max-width: 600px)'],
          ['.my-scene .my-note p', [['max-height', 'none', 'Текст виден сразу.'], ['opacity', '1', 'Без наведения.']], '(max-width: 600px)']] }
      ] },

    card: { t: 'Первый объект: карточка, которая оживает', about: 'Начните с этого, если раньше ничего не делали. Соберёте карточку, которая меняется под курсором.',
      ui: [
        { t: 'Добавьте плашку', p: 'В меню слева откройте «Bio» и в разделе «Добавить блоки» нажмите «Плашка».', why: 'Всё в профиле сделано из прямоугольных блоков. Плашка — это блок с фоном, а внутри него лежат ещё два: заголовок и текст.', at: add('Плашка'), ok: w => count('.bio-panel') > JP.tpl(w.html).content.querySelectorAll('.bio-panel').length },
        { t: 'Напишите своё', p: 'Щёлкните по тексту плашки два раза и напишите что-нибудь о себе.', why: 'Один щелчок выбирает блок, второй ведёт внутрь него. Так можно дойти до любой мелочи.', at: edit(() => inBio('.bio-panel')), ok: text('.bio-panel') },
        { t: 'Смените цвет', p: 'Выберите всю плашку одним щелчком. Справа, в разделе «Заливка», поставьте другой «Цвет».', why: 'Правая панель всегда показывает свойства того, что выбрано. Выбрали другое — изменились и настройки.', at: sel('.bio-panel', () => prop('Заливка', 'Цвет'), inBio), ok: w => fresh(w, FILL) },
        { t: 'Скруглите углы', p: 'Ниже, в разделе «Рамка и углы», потяните «Углы». Можно тянуть и кружки в углах прямо на холсте.', why: 'Скругление — это радиус круга, который вписан в угол. Чем больше число, тем мягче форма.', at: sel('.bio-panel', () => unfold(named('#inspector', 'label', 'Углы'))?.closest('.field'), inBio), ok: w => fresh(w, ROUND) },
        { t: 'Перейдите в «Наведение»', p: 'Вверху справа рядом с названием блока стоит «Обычный». Выберите там «Наведение».', why: 'У блока есть несколько состояний. Всё, что вы поменяете сейчас, будет видно только под курсором, а обычный вид останется прежним.', at: sel('.bio-panel', state, inBio), ok: () => JP.state === 'hover' },
        { t: 'Придумайте вид под курсором', p: 'Поменяйте цвет ещё раз. Можно добавить рамку, тень или повернуть карточку.', why: 'Это и есть эффект: два разных вида одного блока.', at: sel('.bio-panel', () => JP.state === 'hover' ? prop('Заливка', 'Цвет') : state(), inBio), ok: w => { const v = look().v; return Object.keys(v).some(k => /:hover/.test(k) && v[k] !== w.v[k]); } },
        VIEW('Проверьте', 'Нажмите «Просмотр» и наведите курсор на карточку.', () => { const e = inBio('.bio-panel:hover'); return !!e; })
      ],
      code: [
        { t: 'Коробка с текстом', p: 'HTML отвечает за то, что есть на странице. Каждый элемент записан тегом: открыли, положили содержимое, закрыли.', html: `<div class="my-card">
  <b>Hi, I'm new here</b>
  <p>I write slow stories.</p>
</div>`, rows: [['div.my-card', '<div class="my-card">', 'div — пустая коробка без своего вида. class — имя, по которому CSS её найдёт. Имя придумываете вы.'], ['.my-card b', '<b>', 'Жирный текст. Стоит внутри коробки, поэтому переедет вместе с ней.'], ['.my-card p', '<p>', 'Абзац. Сам начинается с новой строки.']] },
        { t: 'Вид коробки', p: 'CSS отвечает за то, как всё выглядит. Правило читается так: кого меняем, а в фигурных скобках — что именно.', css: [['.my-card', [['padding', '20px', 'Воздух внутри, между краем и текстом. Без него буквы прилипнут к рамке.'], ['color', '#f6efe4', 'Цвет текста. Его получат и b, и p: цвет передаётся всем, кто внутри.'], ['background', '#2a2233', 'Заливка коробки, вместе с внутренним воздухом.'], ['border-radius', '16px', 'Радиус углов.']]]], tip: 'Точка перед my-card значит «ищи по классу». Без точки CSS искал бы тег с таким именем.' },
        { t: 'Вид под курсором', p: 'Двоеточие добавляет условие. Правило сработает, только пока курсор над карточкой.', css: [['.my-card:hover', [['background', 'linear-gradient(120deg, #ff59d3, #5b3bff)', 'Градиент — это картинка, которую рисует браузер. 120deg — куда он наклонён.'], ['transform', 'translateY(-6px) rotate(-1deg)', 'Сдвигает и поворачивает уже нарисованный блок. Соседи при этом стоят на месте.'], ['box-shadow', '0 16px 40px #ff59d366', 'Сдвиг вбок, сдвиг вниз, размытие, цвет. Последние две цифры цвета — прозрачность.']]]] },
        { t: 'Плавность', p: 'Сейчас карточка прыгает. Нужно сказать, что между двумя видами есть время.', css: [['.my-card', [['transition', 'transform .4s ease, box-shadow .4s ease', 'Что менять плавно, сколько секунд и с каким разгоном.']]]], tip: 'Пишите transition в обычном виде, а не в :hover. Иначе туда карточка поедет плавно, а обратно прыгнет.' }
      ] }
  };

  /* Порядок по тому, насколько трудно написать это кодом. Третьим — что в коде новое */
  const LEVELS = [
    ['', '', [['card', ':hover, transition']]],
    ['Простые', 'В коде — несколько правил, которые меняют то, что уже есть на сайте.', [['words', '::after, content'], ['center', 'flex, calc'], ['filter', 'классы сайта, !important'], ['notif', 'классы сайта, :hover']]],
    ['Средние', 'Появляется своё движение или запоминание. Правил больше, но приём один.', [['ticker', '@keyframes'], ['slides', '@keyframes, animation-delay'], ['day', 'details, :has()']]],
    ['Сложные', 'Несколько приёмов держатся друг за друга: сломается один — не заработает всё.', [['around', 'grid, :has(), @media'], ['chat', 'details, соседи через +'], ['pages', ':has() на всю страницу, display: contents'], ['skins', ':has() для каждого слоя сайта'], ['tags', 'слои, :not(), порядок появления']]]
  ];
  const ORDER = LEVELS.flatMap(x => x[2].map(y => y[0]));

  /* ---------- проверка кода ---------- */
  const tidy = s => s.replace(/\s*([>+~,])\s*/g, '$1').replace(/\s+/g, ' ').replace(/'/g, '"').trim();
  let memo = [null, null]; const rules = () => { if (memo[0] !== JP.S.css) memo = [JP.S.css, JPCss.parse(JP.S.css)]; return memo[1]; };
  const wrote = (sel, prop) => rules().rules.some(r => JPCss.splitSel(r.selector).some(s => tidy(s) === tidy(sel)) && r.decls.some(d => d.prop === prop && d.value));
  const frames = s => rules().ats.some(a => tidy(a.prelude) === s && a.body.trim());
  const parts = s => s.html ? s.rows.map(([q]) => !!dom().querySelector(q)) : s.css.flatMap(([q, L]) => typeof L === 'string' ? [frames(q)] : L.map(([p]) => wrote(q, p)));
  const ready = s => parts(s).every(Boolean);

  /* ---------- код шага с объяснением ---------- */
  const paint = (t, lang) => { const f = document.createDocumentFragment(); let at = 0; JPPaint.tokens(t, lang).forEach(([a, z, k]) => { if (a < at) return; f.append(t.slice(at, a), h('i', { class: 'x-' + k }, t.slice(a, z))); at = z; }); f.append(t.slice(at)); return f; };
  const line = (t, cls = '') => h('code', { class: 'lcl ' + cls, translate: 'no' }, paint(t, 'css'));
  function sheet(s) {
    if (s.html) return [h('div', { class: 'lscode paint', translate: 'no', tabindex: '0' }, h('pre', {}, paint(s.html, 'html'))), h('ul', { class: 'lsrows' }, s.rows.map(([, c, why]) => h('li', {}, h('code', { translate: 'no' }, c), h('span', {}, why))))];
    const out = []; let media = '';
    s.css.forEach(([q, L, third]) => {
      const m = typeof L === 'string' ? '' : third; /* у кадров третьим стоит пояснение, у правил — ширина экрана */
      if (media && media !== m) { out.push(line('}')); media = ''; } if (m && media !== m) { media = m; out.push(line(`@media ${m} {`)); }
      if (typeof L === 'string') { out.push(h('ul', { class: 'lsrows' }, h('li', {}, line(`${q} { ${L} }`), h('span', {}, third)))); return; }
      out.push(line(q + ' {'), h('ul', { class: 'lsrows in' }, L.map(([p, v, why]) => h('li', {}, line(`${p}: ${v};`), h('span', {}, why)))), line('}'));
    }); if (media) out.push(line('}')); return [h('div', { class: 'lssheet paint' }, out)];
  }
  const caret = s => { const k = s.html ? 'html' : 'css', t = JP.S[k].replace(/\s+$/, ''); JP.goto(k, t ? t.split('\n').length : 1); const c = $('#code'); c.selectionStart = c.selectionEnd; };

  /* ---------- ход урока ---------- */
  let was = null, timer = 0, ring = null, card = null, shown = null, wait = 0, moved = null;
  const cur = () => LESSONS[UI.lesson], way = () => UI.lessonWay === 'code' ? 'code' : 'ui', steps = () => cur()[way()], at = () => Math.min(UI.lessonAt || 0, steps().length), live = () => !!(cur() && UI.lessonOn);
  const step = n => { UI.lessonAt = Math.max(0, Math.min(n, steps().length)); if (UI.lessonAt === steps().length && live()) UI.lessonDone = { ...UI.lessonDone, [UI.lesson]: 1 }; { const s = live() && way() === 'ui' && steps()[UI.lessonAt]; if (s && s.free && JP.sel.length) JP.select(null); /* готовые эффекты видны, когда ничего не выбрано */ } was = look(); wait = 0; shown = null; JP.save(); if (live() && way() === 'code' && cur().pop && JP.pop !== cur().pop) { JP.openWin(cur().pop); JP.sel = []; JP.emit('select'); } /* окно видно, пока его пишут */ paintAll(); };
  const start = clean => { if (clean) { JPShelf.begin(); JP.tab('banner'); } JP.sel = []; JP.emit('select'); UI.lessonOn = true; if (UI.mode !== 'edit') seg('edit').click(); if (way() === 'code') { JP.tab('learn'); } step(0); if (way() === 'code') caret(steps()[0]); };
  const stop = () => { UI.lessonOn = false; JP.save(); paintAll(); };
  const paintAll = () => { drawCard(); if (UI.tab === 'learn') JP.drawPane('learn'); if (live() && !timer) timer = setInterval(tick, 300); };

  const frame = () => { const f = $('#frame'), r = f.getBoundingClientRect(); return { r, k: r.width / (f.offsetWidth || 1) }; };
  function place() {
    if (!ring) document.body.append(ring = h('div', { class: 'lsring', 'aria-hidden': 'true' })); let e = null;
    if (live() && way() === 'ui' && at() < steps().length && !wait && !document.querySelector('dialog[open]')) try { e = steps()[at()].at(); } catch (x) { e = null; }
    if (!e || !e.isConnected) { ring.hidden = true; return; }
    const inside = e.ownerDocument !== document; if (e !== shown) { shown = e; const b = e.getBoundingClientRect(), H = inside ? JP.doc.defaultView.innerHeight : innerHeight; if (b.top < 40 || b.bottom > H - 20) e.scrollIntoView({ block: inside || b.height < H * .6 ? 'center' : 'start', behavior: 'instant' }); }
    let b = e.getBoundingClientRect(); if (inside) { const { r, k } = frame(); b = { left: r.left + b.left * k, top: Math.max(r.top, r.top + b.top * k), right: r.left + b.right * k, bottom: Math.min(r.bottom, r.top + b.bottom * k) }; }
    const x = Math.max(4, b.left - 5), y = Math.max(4, b.top - 5), X = Math.min(innerWidth - 4, b.right + 5), Y = Math.min(innerHeight - 4, b.bottom + 5); ring.hidden = X - x < 8 || Y - y < 8;
    Object.assign(ring.style, { left: x + 'px', top: y + 'px', width: X - x + 'px', height: Y - y + 'px' });
  }
  function tick() {
    if (!live()) { clearInterval(timer); timer = 0; place(); return; } if (!JP.doc) return; was = was || look(); const n = at(), S = steps(); if (n >= S.length) return place();
    if (way() === 'code') { marks(); if (ready(S[n])) { if (!wait) { wait = Date.now(); const b = $('#lsnext'); if (b) b.classList.add('main'); } } else wait = 0; return; }
    if (!wait) { let ok = false; try { ok = S[n].ok(was); } catch (x) { ok = false; } if (ok) { wait = Date.now(); card.classList.add('ok'); } }
    else if (Date.now() - wait > 1100) step(n + 1); place();
  }
  /* Галочки у свойств: обновляются, пока человек печатает */
  const marks = () => { const s = steps()[at()], P = s && parts(s), L = [...document.querySelectorAll('#pane-learn .lssteps li.now .lsrows > li')]; if (!P || P.length !== L.length) return; L.forEach((e, i) => e.classList.toggle('done', P[i])); const n = P.filter(Boolean).length, c = $('#lscount'); if (c) c.textContent = `${n} / ${P.length}`; };

  function drawCard() {
    const on = live() && way() === 'ui'; if (!on) { if (card) card.remove(); card = null; if (ring) ring.hidden = true; return; }
    if (!card) { document.body.append(card = h('section', { class: 'lscard', role: 'region', 'aria-label': 'Урок' })); if (moved) Object.assign(card.style, moved); }
    const L = cur(), S = steps(), n = at(), s = S[n], end = n >= S.length; card.className = 'lscard'; card.textContent = '';
    const head = h('div', { class: 'lshead' }, h('b', {}, L.t), !end && h('span', { translate: 'no' }, `${n + 1} / ${S.length}`), h('button', { type: 'button', class: 'mini', title: 'Закончить урок', 'aria-label': 'Закончить урок', onclick: stop }, '×'));
    head.onpointerdown = e => { if (e.target.closest('button')) return; const b = card.getBoundingClientRect(), dx = e.clientX - b.left, dy = e.clientY - b.top; head.setPointerCapture(e.pointerId); head.onpointermove = q => { moved = { left: Math.max(4, Math.min(innerWidth - b.width - 4, q.clientX - dx)) + 'px', top: Math.max(4, Math.min(innerHeight - 60, q.clientY - dy)) + 'px', bottom: 'auto' }; Object.assign(card.style, moved); }; head.onpointerup = () => { head.onpointermove = null; }; };
    card.append(head, h('div', { class: 'lsbar', 'aria-hidden': 'true' }, h('i', { style: `width:${n / S.length * 100}%` })));
    if (end) card.append(h('h3', {}, 'Готово, вы это собрали'), h('p', {}, 'Объект остался в профиле. Меняйте его дальше или посмотрите, как такой же пишется кодом.'), h('div', { class: 'lsrow' }, h('button', { type: 'button', class: 'btn small main', onclick: stop }, 'Закончить'), h('button', { type: 'button', class: 'btn small', onclick: () => { UI.lessonWay = 'code'; UI.lessonOn = false; UI.lessonAt = 0; JP.tab('learn'); paintAll(); } }, 'Как это в коде')));
    else card.append(h('div', { 'aria-live': 'polite' }, h('h3', {}, s.t), h('p', {}, s.p), s.why && h('p', { class: 'lswhy' }, s.why)), h('div', { class: 'lsrow' }, n > 0 && h('button', { type: 'button', class: 'btn small', onclick: () => step(n - 1) }, 'Назад'), h('button', { type: 'button', class: 'btn small', onclick: () => step(n + 1) }, 'Пропустить'), h('span', { class: 'lsok' }, 'Получилось')));
  }

  JP.drawLessons = () => {
    const p = $('#pane-learn'), L = cur(), go = id => { if (id !== UI.lesson) { UI.lessonOn = false; UI.lessonAt = 0; } UI.lesson = id; JP.save(); drawCard(); JP.drawPane('learn'); p.scrollTop = 0; }; p.textContent = '';
    if (!L) {
      const item = ([id, tech]) => h('button', { type: 'button', class: 'lsitem' + (id === 'card' ? ' first' : ''), onclick: () => go(id) }, id === 'card' && h('small', { class: 'lsfrom' }, 'Начните отсюда'), h('b', {}, LESSONS[id].t), h('small', {}, LESSONS[id].about), h('small', { class: 'lstech' }, 'В коде: ', h('span', {}, tech)), (UI.lessonDone || {})[id] && h('span', { class: 'lsdone', title: 'Пройден', 'aria-label': 'Пройден' }));
      p.append(...LEVELS.flatMap(([t, about, K]) => [t && h('h4', { class: 'lslevel' }, t), about && h('p', { class: 'hint' }, about), h('div', { class: 'lslist' }, K.map(item)), !t && h('p', { class: 'hint' }, 'Каждый шаг вы делаете сами, а урок показывает место и объясняет, зачем это нужно. Любой урок можно пройти щелчками или написать кодом.')]).filter(Boolean)); return;
    }
    const W = way(), S = steps(), on = live(), n = on ? at() : -1, set = w => () => { UI.lessonWay = w; UI.lessonOn = false; UI.lessonAt = 0; JP.save(); drawCard(); JP.drawPane('learn'); };
    p.append(h('button', { type: 'button', class: 'btn small', onclick: () => go('') }, '← Все уроки'), h('h3', { class: 'lsh' }, L.t), h('p', { class: 'lead' }, L.about),
      h('div', { class: 'segm lsway', role: 'group', 'aria-label': 'Как делать' }, [['ui', 'В редакторе'], ['code', 'Кодом']].map(([w, t]) => h('button', { type: 'button', 'aria-pressed': W === w, onclick: set(w) }, t))));
    if (!on) p.append(h('p', { class: 'hint' }, W === 'ui' ? 'Рядом с холстом появится карточка с шагом, а нужное место обведёт рамка. Урок ждёт, пока вы сделаете шаг.' : 'Вы пишете HTML и CSS сами, внизу экрана. У каждого свойства сказано, зачем оно, и появляется галочка, когда вы его написали.'),
      h('div', { class: 'lsgo' }, h('button', { type: 'button', class: 'btn main full', onclick: () => start(true) }, 'Начать на чистом холсте'), h('button', { type: 'button', class: 'btn full', onclick: () => start(false) }, 'Начать в этом профиле')), h('p', { class: 'hint' }, 'Нынешний дизайн не пропадёт: он ляжет в «Мои шаблоны».'), h('h4', {}, 'Что будем делать'));
    p.append(h('ol', { class: 'lssteps' }, S.map((s, i) => {
      const now = i === n, li = h('li', { class: now ? 'now' : on && i < n ? 'done' : '' }, on && !now ? h('button', { type: 'button', class: 'lsjump', onclick: () => step(i) }, s.t) : h('b', {}, s.t));
      if (now && W === 'code') li.append(h('p', {}, s.p), h('div', { class: 'lsrow' }, h('button', { type: 'button', class: 'btn small', onclick: () => caret(s) }, s.html ? 'Писать в HTML' : 'Писать в CSS'), h('span', { class: 'lsn' }, 'Написано ', h('span', { id: 'lscount', translate: 'no' }))), ...sheet(s), s.tip ? h('p', { class: 'lswhy' }, s.tip) : '', h('div', { class: 'lsrow' }, h('button', { type: 'button', id: 'lsnext', class: 'btn small', onclick: () => { step(i + 1); const x = steps()[i + 1]; if (x) caret(x); } }, i + 1 < S.length ? 'Дальше' : 'Закончить'), i > 0 && h('button', { type: 'button', class: 'btn small', onclick: () => step(i - 1) }, 'Назад')));
      return li;
    })));
    if (on && n >= S.length) p.append(h('p', {}, 'Готово. Всё это теперь в вашем коде: меняйте числа и смотрите, что будет.'));
    if (on) p.append(h('div', { class: 'lsrow' }, n >= S.length && h('button', { type: 'button', class: 'btn small', onclick: () => seg('view').click() }, 'Посмотреть'), h('button', { type: 'button', class: 'btn small', onclick: stop }, 'Закончить урок'))); if (on && W === 'code') marks();
  };
  JP.LESSONS = Object.fromEntries(ORDER.map(k => [k, LESSONS[k]])); JP.openLesson = id => { if (id !== UI.lesson) { UI.lessonOn = false; UI.lessonAt = 0; } UI.lesson = id; JP.tab('learn'); drawCard(); };
  JP.lessonDebug = { ready, steps, tick, step };
  if (live()) setTimeout(paintAll, 600);
})();
