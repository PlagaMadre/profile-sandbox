/* Приёмы с больших профилей, собранные без скриптов:
   «Слайд-шоу», «Картинка в центре», «Светлая и тёмная тема», свои подписи кнопок и курсор.
   Настройки блоков — это классы в HTML, подписи и курсор — обычные правки визуального редактора. */
(function () {
  const { MOD, SET, MORE, NAMES } = JPBlocks, B = 'var(--bio-radius)', LINE = '1px solid var(--bio-line)', pic = (w, h, t) => JPBanner.stub(w, h, t);
  const each = (html, c) => [...new Set([...(html || '').matchAll(/class="([^"]*)"/g)].map(m => m[1]).filter(s => new RegExp('(^|\\s)' + c + '(\\s|$)').test(s)))], num = (s, re, d) => +(re.exec(s) || [0, d])[1];

  /* ---------- слайд-шоу ---------- */
  const near = (t, s) => `<div class="bio-near"><div class="bio-near-name">${t}</div><div class="bio-near-more">${s}</div></div>`;
  Object.assign(JPBanner.BLOCKS, {
    slides: ['Слайд-шоу', `<div class="bio-slides bio-slides-3 bio-sec-4">${[1, 2, 3].map(n => `<img src="${pic(960, 540, 'Picture ' + n)}" alt="">`).join('')}</div>`,
      `.bio-slides { position: relative; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); overflow: hidden; aspect-ratio: 16 / 9; background: var(--bio-panel); border-radius: ${B}; }
.bio-slides > img { grid-area: 1 / 1; display: block; width: 100%; height: 100%; min-height: 0; object-fit: cover; }
.bio-slides:not(.bio-sl-side) > img:nth-child(n + 2) { opacity: 0; }
.bio-slides.bio-sl-side > img:nth-child(n + 2) { transform: translateX(100%); }
.bio-slides:hover > img { animation-play-state: paused; }`],
    around: ['Картинка в центре', `<div class="bio-around bio-around-6 bio-says-on"><div class="bio-around-pic"><img src="${pic(640, 800, 'Your picture')}" alt=""><div class="bio-says"><span>Hi there!</span><span>Pick a bot and stay a while.</span></div></div>${[['About me', 'Tell people who you are and what you write.'], ['Rules', 'What is fine in your chats and what is not.'], ['Status', 'What you are working on right now.'], ['Requests', 'Open or closed, and where to send them.'], ['Links', 'Your Discord, Ko-fi and other pages.'], ['Music', 'What is playing while you write.']].map(x => near(...x)).join('')}</div>`,
      `.bio-around { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr); grid-auto-flow: row dense; align-items: center; gap: 14px 18px; }
.bio-around-pic { position: relative; grid-column: 2; grid-row: 1 / -1; align-self: stretch; min-height: 340px; }
.bio-around-pic > img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; border-radius: ${B}; transition: transform .5s, filter .5s, opacity .3s; }
.bio-near { position: relative; z-index: 2; grid-column: 3; min-width: 0; box-sizing: border-box; padding: 12px 14px; color: var(--bio-text); background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; transition: transform .3s, opacity .3s, border-color .3s; }
.bio-near:nth-child(even) { grid-column: 1; }
.bio-near-name { font-size: 15px; font-weight: 700; color: var(--bio-accent); }
.bio-near-more { font-size: 14px; line-height: 1.5; }
.bio-near:hover { z-index: 5; border-color: var(--bio-accent); }
.bio-says { display: none; }
@media (max-width: 600px) {
  .bio-around { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bio-around > .bio-around-pic { grid-column: 1 / -1; grid-row: 1; width: 100%; min-height: 300px; margin: 0; }
  .bio-around > .bio-near, .bio-around > .bio-near:nth-child(even) { grid-column: auto; transform: none; }
}`]
  });

  Object.assign(MOD, {
    'bio-sl-tall': '.bio-sl-tall { aspect-ratio: 3 / 4; }', 'bio-sl-square': '.bio-sl-square { aspect-ratio: 1; }', 'bio-sl-round': '.bio-sl-round { aspect-ratio: 1; border-radius: 50%; }', 'bio-sl-strip': '.bio-sl-strip { aspect-ratio: 3 / 1; }',
    /* где стоят блоки вокруг картинки */
    'bio-around-ring': '@media (min-width: 601px) {\n  .bio-around-ring > .bio-near:nth-child(even):is(:nth-child(2), :nth-last-child(-n + 2)) { transform: translateX(26px); }\n  .bio-around-ring > .bio-near:nth-child(odd):is(:nth-child(3), :nth-last-child(-n + 2)) { transform: translateX(-26px); }\n}',
    'bio-around-over': '@media (min-width: 601px) {\n  .bio-around-over > .bio-around-pic { grid-column: 1 / -1; width: 62%; margin: 0 auto; }\n  .bio-around-over > .bio-near { background: color-mix(in srgb, var(--bio-panel) 82%, transparent); backdrop-filter: blur(8px); }\n}',
    /* картинка */
    'bio-pic-round': '.bio-pic-round > .bio-around-pic { align-self: center; min-height: 0; aspect-ratio: 1; }\n.bio-pic-round > .bio-around-pic > img { border-radius: 50%; }',
    'bio-pic-arch': '.bio-pic-arch > .bio-around-pic > img { border-radius: 999px 999px 0 0; }',
    'bio-pic-fade': '.bio-pic-fade > .bio-around-pic > img { border-radius: 0; -webkit-mask-image: linear-gradient(#000 60%, transparent); mask-image: linear-gradient(#000 60%, transparent); }',
    /* наведение на блок */
    'bio-near-open': `.bio-near-open > .bio-near > .bio-near-more { position: absolute; left: -1px; right: -1px; top: calc(100% - 6px); box-sizing: border-box; padding: 4px 14px 12px; background: inherit; border: 1px solid var(--bio-accent); border-top: 0; border-radius: 0 0 ${B} ${B}; opacity: 0; visibility: hidden; transform: translateY(-8px); transition: opacity .25s, transform .25s, visibility .25s; }\n.bio-near-open > .bio-near > .bio-near-name::after { content: " +"; opacity: .6; }\n.bio-near-open > .bio-near:nth-last-child(-n + 2) > .bio-near-more { top: auto; bottom: calc(100% - 6px); padding: 12px 14px 4px; border-top: 1px solid var(--bio-accent); border-bottom: 0; border-radius: ${B} ${B} 0 0; transform: translateY(8px); }\n.bio-near-open > .bio-near:hover > .bio-near-more { opacity: 1; visibility: visible; transform: none; }`,
    'bio-near-up': '.bio-near-up > .bio-near:hover { transform: translateY(-6px) scale(1.03); box-shadow: 0 14px 30px rgba(0, 0, 0, .4); }',
    'bio-near-dim': '.bio-near-dim:has(> .bio-near:hover) > .bio-near:not(:hover) { opacity: .3; }\n.bio-near-dim:has(> .bio-near:hover) > .bio-around-pic > img { filter: blur(3px) brightness(.6); }',
    /* наведение на картинку */
    'bio-says-on': `.bio-says-on > .bio-around-pic > .bio-says { position: absolute; z-index: 3; left: 8%; right: 8%; top: 8%; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }\n.bio-says > span { align-self: flex-start; max-width: 80%; padding: 8px 12px; font-size: 14px; line-height: 1.35; color: var(--bio-text); background: var(--bio-panel); border: ${LINE}; border-radius: 16px 16px 16px 4px; opacity: 0; transform: translateY(8px) scale(.96); transition: opacity .4s, transform .4s; }\n.bio-says > span:nth-child(even) { align-self: flex-end; color: var(--bio-bg); background: var(--bio-accent); border-radius: 16px 16px 4px 16px; transition-delay: .25s; }\n.bio-around-pic:hover > .bio-says > span { opacity: 1; transform: none; }`,
    'bio-pic-zoom': '.bio-pic-zoom > .bio-around-pic { overflow: hidden; }\n.bio-pic-zoom > .bio-around-pic:hover > img { transform: scale(1.07); }',
    'bio-pic-color': '.bio-pic-color > .bio-around-pic:not(:hover) > img { filter: grayscale(1); }'
  });

  SET['bio-slides'] = [['Как меняются', [['', 'Растворяются'], ['bio-sl-side', 'Едут вбок'], ['bio-sl-zoom', 'Растворяются с приближением']]], ['Форма', [['', 'Широкая'], ['bio-sl-strip', 'Узкая полоса'], ['bio-sl-square', 'Квадрат'], ['bio-sl-tall', 'Высокая'], ['bio-sl-round', 'Круг']]]];
  SET['bio-around'] = [['Где стоят блоки', [['', 'По бокам'], ['bio-around-ring', 'Дугой'], ['bio-around-over', 'Поверх картинки']]], ['Форма картинки', [['', 'Прямоугольник'], ['bio-pic-round', 'Круг'], ['bio-pic-arch', 'Арка'], ['bio-pic-fade', 'Растворяется снизу']]], ['Навели на блок', [['', 'Ничего'], ['bio-near-open', 'Открыть текст'], ['bio-near-up', 'Приподнять'], ['bio-near-dim', 'Приглушить остальное']]], ['Навели на картинку', [['', 'Ничего'], ['bio-says-on', 'Показать реплики'], ['bio-pic-zoom', 'Приблизить'], ['bio-pic-color', 'Вернуть цвет']]]];
  Object.assign(NAMES, { 'bio-slides': 'Слайд-шоу', 'bio-around': 'Картинка в центре', 'bio-around-pic': 'Картинка', 'bio-near': 'Блок у картинки', 'bio-near-name': 'Заголовок', 'bio-near-more': 'Текст', 'bio-says': 'Реплики' });
  JPBlocks.LISTS += ',.bio-slides';

  const edit = (n, fn, key) => { JP.change(() => JP.editHtml(all => fn(all[n])), key); JP.emit('redraw'); };
  /* Ссылки на свои картинки: сначала заменяют заглушки, потом добавляются в конец */
  const links = (n, id, one) => { const { h } = JP.ui, t = h(one ? 'input' : 'textarea', { id, rows: 3, type: one ? 'url' : null, placeholder: 'https://…', spellcheck: 'false' }), go = () => { const U = t.value.split(/\s+/).filter(u => /^https?:\/\/\S+$/i.test(u)); if (!U.length) return JP.toast('Вставьте ссылки, которые начинаются с https://'); edit(n, x => { if (one) return void x.querySelector('.bio-around-pic > img').setAttribute('src', U[0]); const free = [...x.querySelectorAll(':scope > img')].filter(i => /^data:/.test(i.getAttribute('src') || '')); U.forEach(u => { const f = free.shift(); if (f) return void f.setAttribute('src', u); const i = x.ownerDocument.createElement('img'); i.setAttribute('alt', ''); i.setAttribute('src', u); x.append(i); }); }); }; return [h('div', { class: 'field tall' }, h('label', { for: id }, one ? 'Ссылка на картинку' : 'Ссылки на картинки, каждая с новой строки'), t), h('button', { class: 'btn full', type: 'button', onclick: go }, one ? 'Поставить картинку' : 'Добавить картинки')]; };
  MORE['bio-slides'] = ({ e, n }) => [JP.ui.field({ l: 'Одна картинка, с', t: 'range', min: 2, max: 20, u: '', p: 'sec' }, { get: () => num(e.className, /bio-sec-(\d+)/, 4), isSet: () => false, reset() {}, set: (f, v) => JP.change(() => JP.editHtml(all => { const x = all[n]; [...x.classList].filter(c => /^bio-sec-/.test(c)).forEach(c => x.classList.remove(c)); x.classList.add('bio-sec-' + Math.max(2, Math.min(20, Math.round(+v || 4)))); }), 'sec' + n) }), ...links(n, 'sldu'), JP.ui.h('p', { class: 'hint' }, 'В «Правке» видна первая картинка. Смену смотрите в «Просмотре», под курсором она останавливается.')];
  MORE['bio-around'] = ({ e, n, cls, css1 }) => [css1(e, ' > .bio-around-pic', { l: 'Высота картинки', t: 'range', min: 120, max: 900, p: 'min-height' }), ...links(n, 'arnu', 1), cls('bio-near-open') && JP.ui.h('p', { class: 'hint' }, 'На телефоне текст открывается касанием.')];

  /* Число картинок и блоков записано классом: по нему строятся кадры и ряды */
  const sync0 = JPBlocks.sync, count = (e, name, n) => { [...e.classList].filter(c => new RegExp('^' + name + '-\\d+$').test(c)).forEach(c => e.classList.remove(c)); e.classList.add(`${name}-${n}`); };
  JPBlocks.sync = root => {
    sync0(root);
    root.querySelectorAll('.bio-slides').forEach(e => { count(e, 'bio-slides', e.querySelectorAll(':scope > img').length); if (!/bio-sec-\d/.test(e.className)) e.classList.add('bio-sec-4'); });
    root.querySelectorAll('.bio-around').forEach(e => { const p = e.querySelector(':scope > .bio-around-pic'); if (p && p !== e.firstElementChild) e.prepend(p); count(e, 'bio-around', e.querySelectorAll(':scope > .bio-near').length); });
  };
  const r2 = v => Math.round(v * 100) / 100;
  function shows(html) {
    const out = [], seen = new Set();
    each(html, 'bio-slides').forEach(s => {
      const N = num(s, /bio-slides-(\d+)/, 1), S = num(s, /bio-sec-(\d+)/, 4), k = /bio-sl-side/.test(s) ? 'side' : /bio-sl-zoom/.test(s) ? 'zoom' : '', id = `bio-slides-${N}-${S}${k && '-' + k}`; if (N < 2 || seen.has(id)) return; seen.add(id);
      const q = `.bio-slides-${N}.bio-sec-${S}${k ? '.bio-sl-' + k : ':not(.bio-sl-side):not(.bio-sl-zoom)'}`, f = Math.min(.9, S / 3) / (N * S) * 100, a = 100 / N, end = r2(a + f), back = r2(100 - f);
      out.push(`@keyframes ${id} { ${k === 'side' ? `0%, ${r2(a - f)}% { transform: none; } ${r2(a)}% { transform: translateX(-100%); } ${r2(a + .01)}%, ${back}% { transform: translateX(100%); } 100% { transform: none; }`
        : k === 'zoom' ? `0% { opacity: 1; transform: scale(1.02); } ${r2(a)}% { opacity: 1; } ${end}% { opacity: 0; transform: scale(1.14); } ${r2(end + .01)}%, ${back}% { opacity: 0; transform: scale(1); } 100% { opacity: 1; transform: scale(1.02); }`
          : `0%, ${r2(a)}% { opacity: 1; } ${end}%, ${back}% { opacity: 0; } 100% { opacity: 1; }`} }`, `${q} > img { animation: ${id} ${N * S}s linear infinite; }`);
      for (let i = 0; i < N; i++) out.push(`${q} > img:nth-child(${i + 1}) { animation-delay: ${(i - N) * S}s; }`);
    });
    if (out.length) out.push('@media (prefers-reduced-motion: reduce) {\n  .bio-slides > img { animation: none !important; }\n  .bio-slides > img:nth-child(n + 2) { display: none; }\n}');
    [...new Set(each(html, 'bio-around').map(s => num(s, /bio-around-(\d+)/, 6)))].forEach(n => out.push(`.bio-around-${n} { grid-template-rows: repeat(${Math.max(1, Math.ceil(n / 2))}, auto); }`));
    return out.length ? '\n\n/* Слайд-шоу и блоки вокруг картинки */\n' + out.join('\n') : '';
  }
  const css0 = JPBlocks.css; JPBlocks.css = html => css0(html) + shows(html);

  /* ---------- светлая и тёмная тема ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + rgb(a).map((x, i) => Math.round(x + (rgb(b)[i] - x) * t).toString(16).padStart(2, '0')).join(''), light = c => JPFlat.lab(JPFlat.read(c))[0];
  const until = (c, to, ok) => { for (let i = 0; i < 20 && !ok(light(c)); i++) c = mix(c, to, .1); return c; };
  /* Пара к нынешним цветам: тот же акцент, но на противоположном фоне */
  const pair = c => light(c.bg) < .6 ? { bg: mix(c.accent, '#ffffff', .84), panel: mix(c.accent, '#ffffff', .95), line: mix(c.accent, '#ffffff', .55), text: mix(c.accent, '#15131b', .85), accent: until(c.accent, '#000000', v => v < .5), accent2: until(c.accent2, '#000000', v => v < .5) }
    : { bg: mix(c.accent, '#0d0d12', .9), panel: mix(c.accent, '#191920', .86), line: mix(c.accent, '#2c2c36', .7), text: mix(c.accent, '#ffffff', .88), accent: until(c.accent, '#ffffff', v => v > .72), accent2: until(c.accent2, '#ffffff', v => v > .72) };
  const day = ['Светлая и тёмная тема', '', '']; Object.defineProperty(day, 1, { enumerable: true, configurable: true, get: () => { const c = JPSkins.mine(), dark = light(c.bg) < .6; return `<div class="bio-skins bio-skins-flip">${JPSkins.skin(dark ? 'Dark' : 'Light', null, 1)}${JPSkins.skin(dark ? 'Light' : 'Dark', pair(c))}</div>`; } });
  JPBanner.BLOCKS.day = day;

  /* ---------- свои подписи ---------- */
  const FT = '.pp-uc-follow-button .pp-uc-follow-text', SI = '.profile-character-search-input-group', TT = '.pp-uc-follow-tooltip', TOP = '.pp-top-bar-search';
  /* Надписи, у которых второе состояние: размер букв меряем по обычному */
  const TWIN = { following: FT, tip: TT, tipOn: TT };
  /* Поля поиска: где лежит поле ввода и отступы подсказки (в шапке слева лупа, справа Ctrl K) */
  const FIND = { search: ['.pp-fl-search-input', '17px', '12px'], top: [TOP + ' input', '40px', '56px'] };
  const WORDS = {
    follow: ['Кнопка Follow', FT, 'FOLLOW'], following: ['Когда уже подписан', '.pp-uc-follow-button[data-following="true"] .pp-uc-follow-text', 'FOLLOWING'],
    tip: ['Подсказка над Follow', TT + ':not([class*="_tooltipFollowing"])', 'Follow creator'], tipOn: ['Подсказка, когда подписан', TT + '[class*="_tooltipFollowing"]', 'Unfollow creator'], options: ['Кнопка Options', '.pp-uc-options-menu > span:first-child', 'Options'],
    fans: ['Слово followers', '.pp-uc-followers-count span:nth-of-type(2)', 'followers'], bots: ['Вкладка Characters', '.pp-tabs-button[data-tab="characters"]', 'Characters'], scripts: ['Вкладка Scripts', '.pp-tabs-button[data-tab="scripts"]', 'Scripts'],
    total: ['Слово у числа ботов', '.pp-pg-total-text', 'characters'], search: ['Подсказка в поиске', SI, 'Search for characters...'], top: ['Подсказка в поиске шапки', TOP, 'Search'], filter: ['Заголовок окна фильтров', '.pp-fl-modal-header', 'Filters']
  };
  const base = fn => { const was = JP.UI.scope; JP.UI.scope = 'base'; try { fn(); } finally { JP.UI.scope = was; } }, V = s => JP.S.visual.base[s] || {};
  const word = k => (V(WORDS[k][1] + '::after').content || '').replace(/^"|"$/g, '');
  const clean = v => v.replace(/[\\{}<>;]/g, '').replace(/"/g, '”').slice(0, 60);
  function say(k, v) {
    const s = WORDS[k][1]; v = clean(v); JP.snap('word' + k); base(() => {
      if (FIND[k]) { const [I, L, R] = FIND[k];
        JP.put(s + '::after', v ? { content: `"${v}"`, position: 'absolute', left: L, right: R, top: '50%', transform: 'translateY(-50%)', overflow: 'hidden', 'white-space': 'nowrap', 'text-overflow': 'ellipsis', 'font-size': '14px', opacity: '0.65', 'pointer-events': 'none' } : { content: '', position: '', left: '', right: '', top: '', transform: '', overflow: '', 'white-space': '', 'text-overflow': '', 'font-size': '', opacity: '', 'pointer-events': '' });
        JP.put(I + '::placeholder', { opacity: v ? '0' : '' }); [':focus-within', `:has(${k === 'top' ? 'input' : I}:not(:placeholder-shown))`].forEach(q => JP.put(s + q + '::after', { visibility: v ? 'hidden' : '' })); return;
      }
      /* сама надпись сжимается в ноль, а новая рисуется прежним размером */
      const e = JP.doc.querySelector(TWIN[k] || s), had = V(s + '::after')['font-size'] || Object.keys(TWIN).filter(q => TWIN[q] === TWIN[k] && TWIN[k]).concat(k === 'following' ? 'follow' : []).map(q => V(WORDS[q][1] + '::after')['font-size']).find(Boolean), size = had || e && JP.doc.defaultView.getComputedStyle(e).fontSize || '15px';
      JP.put(s + '::after', { content: v ? `"${v}"` : '', 'font-size': v ? size : '' }); JP.put(s, { 'font-size': v ? '0' : '' });
    }); JP.refresh();
  }
  /* Подсказка видна только под курсором, поэтому, пока её пишут, она открыта на холсте */
  let kept = '';
  const peek = k => { const f = JP.doc && JP.doc.querySelector('.pp-uc-follow-button'); if (!f) return; if (k) { kept = f.dataset.following || 'false'; f.dataset.following = String(k === 'tipOn'); JP.pop = 'tip'; } else { f.dataset.following = kept; if (JP.pop === 'tip') JP.pop = ''; } JP.mark(); };
  const words = () => { const { h } = JP.ui; return [h('p', { class: 'lead' }, 'Напишите своё слово, и кнопка сайта заговорит вашим голосом. Работать она будет как раньше.'), ...Object.entries(WORDS).map(([k, [t, , was]]) => { const i = h('input', { id: 'wrd-' + k, type: 'text', maxlength: 60, placeholder: was, value: word(k), spellcheck: 'false' }); i.oninput = () => say(k, i.value); if (TWIN[k] === TT) { i.onfocus = () => peek(k); i.onblur = () => peek(''); } return h('div', { class: 'field' }, h('label', { for: 'wrd-' + k }, t), i); }), h('p', { class: 'hint' }, 'Пустое поле вернёт надпись сайта. Пункты «Block» и «Report» переименовать нельзя: гость должен их узнать.')]; };

  /* ---------- курсор ---------- */
  const CUR = [['', 'Как на сайте'], ['crosshair', 'Прицел'], ['cell', 'Толстый плюс'], ['grab', 'Ладонь'], ['help', 'С вопросом'], ['zoom-in', 'Лупа'], ['copy', 'С плюсиком'], ['alias', 'С ярлыком'], ['context-menu', 'С меню'], ['progress', 'С ожиданием'], ['all-scroll', 'Во все стороны'], ['vertical-text', 'Для текста вбок'], ['not-allowed', 'Запрет']];
  const SIGN = { '': 'M5 3l13 8-6 1.500-3 6z', crosshair: 'M12 3v18M3 12h18', cell: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', grab: 'M7 12V6a1.500 1.500 0 0 1 3 0V4.500a1.500 1.500 0 0 1 3 0V6a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0v6c0 4-3 7-6 7s-5-2-8-7c-.8-1.500 1-2.500 2-2z', help: 'M4 3l9 6-4 1-2 4zM15 13a2.500 2.500 0 1 1 3.500 2.300c-.8.400-1 .9-1 1.700M17.500 20v.5', 'zoom-in': 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.500 14.500L20 20M10 7.500v5M7.500 10h5', copy: 'M4 3l9 6-4 1-2 4zM17 13v7M13.500 16.500h7', alias: 'M4 3l9 6-4 1-2 4zM13 20c0-4 2-5 6-5M16.500 12.500L19 15l-2.500 2.500', 'context-menu': 'M4 3l9 6-4 1-2 4zM13 13h7v8h-7zM15 16h3M15 18.500h3', progress: 'M4 3l9 6-4 1-2 4zM14 13h6M14 21h6M15 13c0 4 4 4 4 8M19 13c0 4-4 4-4 8', 'all-scroll': 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3', 'vertical-text': 'M4 12h16M4 9v6M20 9v6', 'not-allowed': 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM6.500 6.500l11 11' };
  const WHERE = { all: ['Везде', '*'], hot: ['На кнопках и ссылках', ':is(a, a *, button, button *, summary, summary *)'], bot: ['На карточках ботов', '.pp-cc-wrapper *'] }, curOf = k => V(WHERE[k][1]).cursor || '';
  let spot = 'all';
  const setCur = (k, v) => { JP.snap(); base(() => { JP.put(WHERE[k][1], { cursor: v }); /* карточка состоит из ссылок: её правило должно стоять после них */ if (k !== 'bot' && curOf('bot')) { const c = curOf('bot'); JP.put(WHERE.bot[1], { cursor: '' }); JP.put(WHERE.bot[1], { cursor: c }); } }); JP.refresh(); JP.emit('redraw'); };
  const cursor = () => { const { h, glyph } = JP.ui, now = curOf(spot); return [h('p', { class: 'lead' }, 'Наведите на плитку, и курсор покажет, каким станет.'), h('div', { class: 'segm', role: 'group', 'aria-label': 'Где менять курсор' }, Object.entries(WHERE).map(([k, [t]]) => h('button', { type: 'button', 'aria-pressed': k === spot, onclick: () => { spot = k; JP.emit('redraw'); } }, t))),
    h('div', { class: 'tpls' }, CUR.map(([v, t]) => h('button', { type: 'button', class: 'tpl cur', style: `cursor:${v || 'default'}`, 'aria-pressed': now === v, onclick: () => setCur(spot, v) }, glyph(SIGN[v]), t))), h('p', { class: 'hint' }, 'Свою картинку вместо курсора Janitor не пропускает: он вырезает ссылки из CSS. Работают только курсоры самой системы, на разных компьютерах они выглядят чуть по-разному.')]; };

  /* ---------- длинные имена ботов едут строкой ---------- */
  /* Имя не уже своей строки. left считается от ширины строки, translateX — от длины имени: короткое имя поэтому стоит на месте */
  const NB = '.pp-cc-wrapper .profile-character-card-stack-link-component-box', NM = NB + ' .pp-cc-name', NH = '.pp-cc-wrapper:hover .profile-character-card-stack-link-component-box .pp-cc-name', RUN = 'jl-name';
  const nameSec = () => +V(NM)['--jp-names'] || 0;
  function nameRun(sec, key) {
    JP.snap(key); base(() => { [NB, NM, NH].forEach(s => delete JP.S.visual.base[s]); delete JP.S.keyframes[RUN]; if (!sec) return;
      JP.put(NB, { overflow: 'hidden', 'min-width': '0', 'max-width': '100%' });
      JP.put(NM, { '--jp-names': String(sec), display: 'inline-block', position: 'relative', 'min-width': '100%', 'max-width': 'none', width: 'auto', 'box-sizing': 'border-box', overflow: 'visible', 'white-space': 'nowrap', animation: `${RUN} ${sec}s ease-in-out 0s infinite alternate both` });
      JP.put(NH, { 'animation-play-state': 'paused' }); JP.S.keyframes[RUN] = ' 0%, 12% { left: 0; transform: translateX(0); } 88%, 100% { left: 100%; transform: translateX(-100%); } '; }); JP.refresh();
  }
  /* Галочка в настройках карточки */
  const nameBox = () => { const { h, field } = JP.ui, sec = nameSec(), c = h('input', { type: 'checkbox', checked: !!sec }); c.onchange = () => { nameRun(c.checked ? 6 : 0); JP.emit('redraw'); };
    return [h('label', { class: 'check', style: 'padding-left:0' }, c, 'Длинные имена едут строкой'), sec && field({ l: 'В одну сторону за, с', t: 'range', min: 2, max: 20, u: '', p: 'sec' }, { get: nameSec, isSet: () => false, reset() {}, set: (f, v) => nameRun(Math.max(2, Math.min(20, Math.round(+v) || 6)), 'names') }), sec && h('p', { class: 'hint' }, 'Короткие имена стоят на месте. Движение видно в «Просмотре», под курсором имя останавливается.')]; };

  /* ---------- утилиты на весь профиль ---------- */
  /* Утилита — это плитки: щелчок ставит её в профиль или меняет ту, что уже стоит. Рисунок на плитке показывает, что произойдёт */
  const inBio = q => JP.doc && JP.doc.querySelector('#jp-bio ' + q), wear = (e, list, v) => { e.classList.remove(...new Set(list.flatMap(o => o[0].split(' ')).filter(Boolean))); if (v) e.classList.add(...v.split(' ')); };
  const put = (k, then, dress) => JP.putBlock(() => { const t = JP.tpl(JPBanner.html(k)); dress(t.content.firstElementChild); return t.innerHTML; }, then);
  const row = (q, list, pic, add, tune) => { const { h, icon } = JP.ui, e = inBio(q), now = e && (list.filter(o => o[0] && o[0].split(' ').every(c => e.classList.contains(c))).sort((a, b) => b[0].length - a[0].length)[0] || list[0])[0];
    return h('div', { class: 'tpls' }, list.map(([v, t]) => h('button', { type: 'button', class: 'tpl ux', 'aria-pressed': !!e && now === v, onclick: () => e ? edit(+e.dataset.jps, x => { JP.settleBio(+e.dataset.jps); wear(x, list, v); if (tune) tune(x, v); }) : add(x => wear(x, list, v), v) }, icon(JPIcon.util(pic, v)), t))); };
  const kill = (q, t) => { const { h } = JP.ui, e = inBio(q); return e && h('div', { class: 'ukill' }, h('button', { type: 'button', class: 'btn full', onclick: () => JP.act.del([{ bio: +e.dataset.jps }]) }, t)); };
  /* Выключателю нужна пара «светлая и тёмная». Если первые два цвета одной светлоты, второй подбирается заново */
  const twin = (x, v) => { if (v !== 'bio-skins-flip') return; const L = [...x.querySelectorAll(':scope > .bio-skin')], c = e => (e && JPSkins.read(e.className)) || JPSkins.mine(), dark = e => light(c(e).bg) < .6; if (L.length < 2 || dark(L[0]) === dark(L[1])) L[0].after(JP.tpl(JPSkins.skin(dark(L[0]) ? 'Light' : 'Dark', pair(c(L[0])))).content.firstChild); };
  const UTIL = {
    skins: { t: 'Смена цвета', q: '.bio-skins', body: () => { const { h } = JP.ui, [kind, spot] = SET['bio-skins'], e = inBio('.bio-skins'), add = (dress, v) => put(v === 'bio-skins-flip' ? 'day' : 'skins', JP.looks.live, dress), own = e ? MORE['bio-skins']({ e, n: +e.dataset.jps }).filter(Boolean) : [];
      own.forEach(x => { [x, ...x.querySelectorAll('[id],[for]')].forEach(y => { if (y.id) y.id = 'u-' + y.id; if (y.htmlFor) y.htmlFor = 'u-' + y.htmlFor; }); }); /* те же поля могут стоять и в правой панели */
      return [h('p', { class: 'hint' }, 'Гость нажимает, и весь профиль меняет цвета.'), row('.bio-skins', kind[1], 'skin', add, twin), h('h4', {}, spot[0]), row('.bio-skins', spot[1], 'spot', add), ...own, kill('.bio-skins', 'Удалить «Смену цвета»')]; } },
    pages: { t: 'Вкладки на весь профиль', q: '.bio-tb-page', body: () => { const { h } = JP.ui, S = SET['bio-tabs'], kind = S.find(x => x[0] === 'Вид кнопок')[1].filter(x => x[0] !== 'bio-tb-dots'), come = S.find(x => x[0] === 'Содержимое меняется')[1], add = dress => put('tabs', JPSkins.top, e => { e.classList.add('bio-tb-page'); JPSkins.lead(e); dress(e); });
      return [h('p', { class: 'hint' }, 'Первая вкладка показывает ботов, остальные встают на их место.'), row('.bio-tb-page', kind, 'tabs', add), h('h4', {}, 'Как меняется страница'), row('.bio-tb-page', come, 'come', add), kill('.bio-tb-page', 'Удалить вкладки')]; } }
  };
  const wordsOn = () => Object.keys(WORDS).some(word), cursorOn = () => Object.keys(WHERE).some(curOf);
  Object.assign(JPSite.NAMES, { 'profile-character-search-input-group': 'Поле поиска', 'pp-fl-modal-header': 'Заголовок окна фильтров', 'profile-filters-flex-inner': 'Строка поиска' });
  /* Чего нет в списках блоков: утилиты живут в «Шаблонах и пресетах», а «Закладки книги» — те же «Вкладки» с прямыми углами. Готовые профили с ними работают как раньше */
  JPBlocks.UTIL = ['skins', 'day', 'marks'];

  window.JPExtras = { UTIL, wordsOn, cursorOn, inBio, nameBox, nameRun, nameSec, near, words, word, say, WORDS, cursor, setCur, curOf, pair };
})();
