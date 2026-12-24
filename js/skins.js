/* Два приёма на весь профиль, оба без скриптов.
   «Смена цвета»: блок с кнопками, у каждой своя палитра. Открытая кнопка — это details[open], за ней следит body:has(), и цвета меняются во всём профиле.
   «Весь профиль» у вкладок: пока открыта первая вкладка, видны боты; любая другая встаёт на их место.
   Цвета записаны прямо в классе кнопки, поэтому переживают копирование, шаги назад и перенос кода. */
(function () {
  const KEYS = ['bg', 'panel', 'line', 'text', 'accent', 'accent2'], RE = /\bbio-hue((?:-[0-9a-f]{6}){6})\b/, hex = (v, under) => { let t = window.JPFlat && JPFlat.read(v || ''); const u = t && t.a < 1 && under && JPFlat.read(under); if (u) t = Object.fromEntries(['r', 'g', 'b'].map(k => [k, t[k] * t.a + u[k] * (1 - t.a)])); return t ? '#' + [t.r, t.g, t.b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('') : '#888888'; };
  const read = s => { const m = RE.exec(s || ''); return m && Object.fromEntries(m[1].slice(1).split('-').map((x, i) => [KEYS[i], '#' + x])); }, cls = c => 'bio-hue-' + KEYS.map(k => hex(c[k]).slice(1)).join('-');
  const OWN = 'bio-hue-own', isOwn = e => e.classList.contains(OWN), skin = (t, c, on) => `<details class="bio-skin ${c ? cls(c) : OWN}" name="bio-skins-1"${on ? ' open' : ''}><summary>${t}</summary></details>`;
  const { LIST } = JPPal, NAME = { wine: 'Wine', sea: 'Deep sea', paper: 'Paper', night: 'Night', rust: 'Rust', neon: 'Neon', forest: 'Forest', violet: 'Violet', rose: 'Rose', mint: 'Mint', sky: 'Sky', ash: 'Ash' };
  /* Первая кнопка — нынешние цвета профиля: сразу после добавления вид почти не меняется */
  const mine = () => { const S = window.JP && JP.S || {}, t = S.theme || JPBanner.PRESETS.signal.theme; return S.pal ? S.pal.c : { bg: t.bg, panel: t.panel, line: t.line, text: t.text, accent: t.accent, accent2: t.accent }; }, flatMine = () => { const m = mine(); return Object.fromEntries(KEYS.map(k => [k, hex(m[k], m.bg)])); };
  /* На чистом холсте есть и светлая. Готовому шаблону предлагаются палитры той же светлоты: надписи, нарисованные под тёмный фон, на светлом пропали бы */
  const start = () => { const own = ((window.JP && JP.S || {}).css || '').length > 2000, t = JPFlat.read(mine().bg); return !own ? ['wine', 'sea', 'paper'] : t && JPFlat.lab(t)[0] > .6 ? ['paper', 'mint', 'sky'] : ['wine', 'sea', 'forest']; };
  const block = ['Смена цвета', '', `.bio-skins { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.bio-skin > summary { box-sizing: border-box; width: 36px; height: 36px; overflow: hidden; list-style: none; cursor: pointer; font-size: 0; background: linear-gradient(135deg, var(--hue-a) 50%, var(--hue-b) 50.5%); border: 2px solid var(--hue-a); border-radius: 50%; transition: transform .2s; }
.bio-skin > summary::-webkit-details-marker { display: none; }
.bio-skin > summary:hover { transform: scale(1.12); }
.bio-skin[open] > summary { pointer-events: none; box-shadow: 0 0 0 3px var(--bio-bg), 0 0 0 5px var(--bio-accent); }`];
  Object.defineProperty(block, 1, { enumerable: true, configurable: true, get: () => `<div class="bio-skins">${skin('Now', null, 1)}${start().map(k => skin(NAME[k], LIST[k].c)).join('')}</div>` });
  JPBanner.BLOCKS.skins = block;

  const { MOD, SET, MORE, NAMES } = JPBlocks;
  Object.assign(MOD, {
    'bio-skins-names': '.bio-skins-names > .bio-skin > summary { width: auto; height: 36px; padding: 0 16px; font-size: 14px; font-weight: 700; line-height: 32px; color: var(--hue-t); background: var(--hue-b); border-radius: 18px; }',
    'bio-skins-flip': `.bio-skins-flip { position: relative; box-sizing: border-box; width: 76px; height: 36px; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: 999px; }
.bio-skins-flip > .bio-skin > summary { position: absolute; inset: 0; z-index: 1; width: auto; height: auto; background: none; border: 0; border-radius: 999px; transform: none; }
.bio-skins-flip > .bio-skin[open] > summary { z-index: 0; inset: 3px auto 3px 3px; width: 28px; background: var(--hue-a); box-shadow: none; }
.bio-skins-flip > .bio-skin:nth-child(2)[open] > summary { inset: 3px 3px 3px auto; }
.bio-skins-flip > .bio-skin[open] > summary::before { content: var(--hue-i); display: block; font-size: 16px; line-height: 28px; text-align: center; color: var(--hue-b); }
.bio-skins-flip > .bio-skin:nth-child(n + 3) { display: none; }`,
    'bio-skins-corner': '.bio-skins-corner { position: fixed; z-index: 3000; right: 18px; bottom: 18px; padding: 10px; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: 30px; }\n@media (max-width: 768px) {\n  .bio-skins-corner { right: 10px; bottom: 76px; }\n}',
    'bio-skins-side': '.bio-skins-side { position: fixed; z-index: 3000; right: 14px; top: 50%; flex-direction: column; padding: 10px; background: var(--bio-panel); border: 1px solid var(--bio-line); border-radius: 30px; transform: translateY(-50%); }\n@media (max-width: 768px) {\n  .bio-skins-side { right: 6px; padding: 6px; }\n}',
    'bio-skins-corner bio-skins-flip': '.bio-skins-flip.bio-skins-corner { padding: 0; }', 'bio-skins-side bio-skins-flip': '.bio-skins-flip.bio-skins-side { padding: 0; }',
    'bio-tb-page': `.bio-tabs.bio-tb-page { flex-flow: row wrap; align-items: stretch; height: auto !important; }
.bio-tb-page > .bio-tab { display: contents; }
.bio-tb-page > .bio-tab::details-content { display: contents; content-visibility: visible; }
.bio-tb-page > .bio-tab > summary { flex: 1; min-width: 0; }
.bio-tb-page > .bio-tab > .bio-tab-body { display: none; position: static; order: 1; flex: 0 0 100%; box-sizing: border-box; margin-top: 10px; }
.bio-tb-page > .bio-tab[open]:nth-child(n + 2) > .bio-tab-body { display: block; }
body:has(.bio-tb-page > .bio-tab:nth-child(n + 2)[open]) .profile-page-container-flex-box { display: none !important; }
@media (max-width: 480px) {
  .bio-tb-page > .bio-tab > summary { padding: 0 4px; font-size: 12px; }
}`
  });
  SET['bio-tabs'].unshift(['Что переключают', [['', 'Текст под кнопками'], ['bio-tb-page', 'Весь профиль']]]);
  SET['bio-skins'] = [['Вид кнопок', [['', 'Кружки'], ['bio-skins-names', 'С названиями'], ['bio-skins-flip', 'Светлая и тёмная']]], ['Где стоят', [['', 'В Bio'], ['bio-skins-corner', 'В углу экрана'], ['bio-skins-side', 'У края экрана']]]];
  Object.assign(NAMES, { 'bio-skin': 'Цвет', 'bio-skins': 'Смена цвета' });
  const top = () => { JP.put('.profile-page-flex', { 'flex-direction': 'column', 'align-items': 'stretch' }); JP.put('.profile-uc-background-flex', { width: '100%', 'max-width': 'none' }); if (JP.S.theme) JP.S.theme.width = 1400; };
  const tabs0 = MORE['bio-tabs']; MORE['bio-tabs'] = o => [o.cls('bio-tb-page') && JP.ui.h('p', { class: 'hint' }, 'Первая вкладка показывает ботов, поэтому её текст не виден. Остальные встают на место списка ботов.'), o.cls('bio-tb-page') && JP.doc && !JP.S.css.trim() && /^row/.test(JP.doc.defaultView.getComputedStyle(JP.doc.querySelector('.profile-page-flex')).flexDirection) && JP.ui.h('button', { class: 'btn full', style: 'margin-bottom:10px', onclick: () => { JP.change(top); JP.emit('redraw'); } }, 'Поставить профиль сверху'), ...tabs0(o)];
  MORE['bio-skins'] = ({ e, n }) => {
    const { h, opts } = JP.ui, L = [...e.querySelectorAll(':scope > .bio-skin')].slice(0, e.classList.contains('bio-skins-flip') ? 2 : 99), hot = JP.els()[0], own = hot && hot.closest('.bio-skin'), cur = own && L.includes(own) ? own : L.find(x => x.hasAttribute('open')) || L[0], i = L.indexOf(cur), own1 = cur && isOwn(cur), c = cur && (read(cur.className) || flatMine()); if (!c) return [];
    const set = (v, key, calm) => { JP.change(() => JP.editHtml(all => { const x = all[n].querySelectorAll(':scope > .bio-skin')[i]; [...x.classList].filter(k => RE.test(k) || k === OWN).forEach(k => x.classList.remove(k)); x.classList.add(v ? cls(v) : OWN); }), key); if (!calm) JP.emit('redraw'); };
    /* показать на холсте тот цвет, который настраивают */
    const pick = j => { JP.change(() => JP.editHtml(all => all[n].querySelectorAll(':scope > .bio-skin').forEach((x, q) => x.toggleAttribute('open', q === j)))); JP.select({ bio: +L[j].dataset.jps }); };
    const flip = e.classList.contains('bio-skins-flip'), name = x => x.textContent.trim() || '…', face = x => { const q = isOwn(x) ? flatMine() : read(x.className) || flatMine(); return `background:linear-gradient(135deg, ${q.accent} 50%, ${q.bg} 50.5%)`; };
    const drop = j => { JP.change(() => JP.editHtml(all => all[n].querySelectorAll(':scope > .bio-skin')[j].remove())); JP.select({ bio: n }); }, plus = () => { JP.change(() => JP.editHtml(all => all[n].append(JP.tpl(JPSkins.next(all[n])).content.firstChild))); JP.emit('redraw'); };
    const rows = h('div', { class: 'huelist', role: 'group', 'aria-label': 'Цвета' }, L.map((x, j) => h('div', { class: 'huerow' }, h('button', { type: 'button', class: 'huepick', 'aria-pressed': j === i, onclick: () => pick(j) }, h('i', { style: face(x), 'aria-hidden': 'true' }), h('span', { translate: 'no' }, name(x))), !flip && L.length > 1 && h('button', { type: 'button', class: 'mini', title: 'Удалить этот цвет', 'aria-label': 'Удалить этот цвет: ' + name(x), onclick: () => drop(j) }, '×'))));
    const title = h('input', { id: 'skn', type: 'text', maxlength: 30, value: name(cur), spellcheck: 'false' }); title.onchange = () => { const v = title.value.trim(); if (v) { JP.change(() => JP.editHtml(all => { all[n].querySelectorAll(':scope > .bio-skin')[i].querySelector('summary').textContent = v; })); JP.emit('redraw'); } };
    const ready = h('select', { id: 'skr' }, opts([['', own1 ? 'как сейчас в профиле' : 'свои'], ...(own1 ? [] : [['own', 'как сейчас в профиле']]), ...Object.entries(LIST).map(([k, x]) => [k, x.name])], Object.keys(LIST).find(k => !own1 && cls(LIST[k].c) === cls(c)) || '')); ready.onchange = () => ready.value && set(ready.value === 'own' ? null : LIST[ready.value].c);
    let now = { ...c };
    return [h('h4', {}, flip ? 'Темы' : 'Цвета'), rows, !flip && h('button', { type: 'button', class: 'btn full', onclick: plus }, 'Добавить цвет'), h('h4', {}, 'Выбранный в списке'), h('div', { class: 'field' }, h('label', { for: 'skn' }, 'Название'), title), h('div', { class: 'field' }, h('label', { for: 'skr' }, 'Готовые цвета'), ready),
      h('div', { class: 'palrow', style: 'margin-top:10px' }, JPPal.ROLES.map(([k, l]) => { const p = h('input', { type: 'color', value: c[k], 'aria-label': l }); p.oninput = () => { now = { ...now, [k]: p.value }; set(now, 'hue' + n + i + k, true); }; return h('label', { title: l }, p, h('span', {}, l)); })),
      h('p', { class: 'hint' }, 'Профиль открывается с цветами первой кнопки. Цвета, которые вы дали отдельным элементам вручную, на всех кнопках одинаковы.')];
  };

  /* ---------- правила ---------- */
  const has = html => /["\s]bio-skins["\s]/.test(html || '');
  /* Кнопки первого блока: [условие «эта кнопка открыта», цвета или ничего у «как в профиле»] */
  const list = html => { const t = document.createElement('template'); t.innerHTML = html; const b = t.content.querySelector('.bio-skins'); return b ? [...b.querySelectorAll(':scope > .bio-skin')].map((e, i) => [`.bio-skin:nth-child(${i + 1})[open]`, read(e.className), e.className]) : []; };
  const vars = c => KEYS.map(k => `--bio-${k}: ${c[k]};`).join(' ');
  /* Правило, которое действует, только пока открыта кнопка. :where не прибавляет веса, поэтому порядок правил шаблона не сбивается */
  const when = (on, sel) => JPCss.splitSel(sel).map(s => { s = s.trim(); if (/^(html\s+)?body(?![\w-])/.test(s)) return s.replace(/body/, `body:has(${on})`); if (/^(:root|html)(?![\w-])/.test(s)) return s.replace(/^(:root|html)/, `html:has(${on})`); return `:where(body:has(${on})) ${s}`; }).join(', ');
  /* Тот же перевод цветов, что у палитр на вкладке «Цвета»: свой CSS шаблона красится в копии, а сюда попадают только отличия */
  const FAM = /^(background|color$|border|outline|box-shadow|text-shadow|fill|stroke|filter|backdrop|caret|text-decoration|-webkit-text|--)/, memo = new Map();
  function paint(c) {
    const S = JP.S, key = JSON.stringify([S.css, S.theme, S.pal, c]); if (memo.has(key)) return memo.get(key);
    const B = JSON.parse(JSON.stringify({ html: '', css: S.css, theme: S.theme, pal: S.pal, visual: {}, keyframes: {} })); JP.repaint(B, 'skin', c);
    const th = { ...c, ...Object.fromEntries(['bg', 'panel', 'text', 'accent', 'line'].filter(k => B.theme && B.theme[k]).map(k => [k, B.theme[k]])) }, own = v => v.replace(/var\(\s*--bio-(bg|panel|text|accent2?|line)\s*\)/g, (m, k) => th[k]);
    const P = JPCss.parse(S.css).rules, Q = JPCss.parse(B.css).rules, out = [];
    P.forEach((r, i) => { if (!Q[i]) return; const D = r.decls.map((d, j) => { const n = Q[i].decls[j]; return !n || !FAM.test(d.prop) || n.value === d.value && (/^border.*radius/.test(d.prop) || !/^(background|border|color$)/.test(d.prop) && !/^(none|transparent|inherit|0)$|var\(/.test(d.value)) ? '' : [`${n.prop}: ${own(n.value)}${n.important ? ' !important' : ''};`, n.value !== d.value || own(d.value) !== d.value]; }).filter(Boolean); if (D.some(x => x[1]) || D.length && out.length) out.push([r.media, r.selector, D.map(x => x[0]).join(' ')]); });
    const v = { rules: out, theme: th }; if (memo.size > 40) memo.clear(); memo.set(key, v); return v;
  }
  /* Цвета кнопок и переменные блоков Bio */
  function css(html) {
    if (!has(html)) return ''; const L = list(html); if (!L.length) return ''; const m = mine();
    return ['\n\n/* Смена цвета: что на каждой кнопке */', ...L.map(([on, c, k]) => { const x = c || flatMine(); return `.${/bio-hue[\w-]*/.exec(k)[0]} { --hue-a: ${x.accent}; --hue-b: ${x.bg}; --hue-t: ${x.text}; --hue-i: "${JPFlat.lab(JPFlat.read(x.bg))[0] > .6 ? '☀' : '☾'}"; }`; }).filter((x, i, A) => A.indexOf(x) === i),
      `body { ${vars(m)} }`, ...L.filter(x => x[1]).map(([on, c]) => `body:has(${on}) { ${vars(paint(c).theme)} }`)].join('\n');
  }
  /* Всё остальное: части сайта и свой CSS шаблона */
  /* Профиль стоит сбоку от ботов: без них открытая вкладка занимает и их место. В шаблоне своя раскладка, её не трогаем */
  const pages = () => { if (!/["\s]bio-tb-page["\s]/.test(JP.S.html) || JP.S.css.trim()) return ''; const q = 'body:has(.bio-tb-page > .bio-tab:nth-child(n + 2)[open])'; return `@media (min-width: 769px) {\n${q} .profile-uc-background-flex { width: 100% !important; max-width: none !important; }\n${q} .bio-banner { max-width: none !important; }\n}`; };
  /* Первая вкладка показывает ботов: берём готовую «Bots» или добавляем новую */
  const lead = e => { const L = [...e.querySelectorAll(':scope > .bio-tab')], b = L.find(x => /^\s*(all |my )?(bots|characters)\s*$/i.test((x.querySelector('summary') || x).textContent)) || JP.tpl('<details class="bio-tab"><summary>Bots</summary><div class="bio-tab-body"></div></details>').content.firstChild; L.forEach(x => x.removeAttribute('open')); b.setAttribute('open', ''); e.prepend(b); };
  function build() {
    const S = JP.S, wide = pages(); if (!has(S.html) || !S.theme) return wide; const L = list(S.html).filter(x => x[1]); if (!L.length) return wide;
    const site = (on, c) => JPPal.css({ c }, S.css).split('\n').filter(Boolean).map(l => { const i = l.indexOf(' {'), q = l.slice(0, i); return (/,/.test(q) && !/::/.test(q) ? `:where(body:has(${on})) :is(${q})` : when(on, q)) + l.slice(i); });
    const all = L.map(([on, c]) => { let out = site(on, paint(c).theme).join('\n') + '\n', m = ''; const shut = () => { if (m) out += '}\n'.repeat(m.split(' / ').length); m = ''; }; paint(c).rules.forEach(([media, sel, d]) => { if ((media || '') !== m) { shut(); m = media || ''; if (m) out += m.split(' / ').map(x => x + ' {').join(' ') + '\n'; } out += `${when(on, sel)} { ${d} }\n`; }); shut(); return out.trim(); });
    return [wide, ...all].filter(Boolean).join('\n');
  }
  /* Цвета темы объявлены на самом баннере, а переключатель меняет их выше, у страницы */
  const css0 = JPBanner.css; JPBanner.css = (t, html) => { const s = css0(t, html); return has(html) ? s.replace(/^( *--bio-(?:bg|panel|text|accent|line): [^\n]*\n)+/m, '') + css(html) : s; };
  window.JPSkins = { lead, top, mine: flatMine, has, css, build, read, skin, next: e => { const used = [...e.querySelectorAll('.bio-skin')].map(x => x.className), k = Object.keys(LIST).find(q => !used.some(u => u.includes(cls(LIST[q].c)))) || 'night'; return skin(NAME[k], LIST[k].c); } };
})();
