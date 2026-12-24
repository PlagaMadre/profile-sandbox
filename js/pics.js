/* Картинки: цветокор и эффекты. Иконки: свой значок или картинка до и после любого элемента. */
(function () {
  const { UI } = JP, F = JPFx, cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  F.ANIM.hop = ['Прыгать', 2, '0%, 60%, 100% { transform: translateY(0); }\n  25% { transform: translateY(-14px); }\n  78% { transform: translateY(-5px); }'];
  F.VAR.hop = ['Высота, px', 2, 80, 14, v => `0%, 60%, 100% { transform: translateY(0); }\n  25% { transform: translateY(-${v}px); }\n  78% { transform: translateY(-${Math.round(v / 3)}px); }`];
  const NOP = /^(img|input|br|hr|video|iframe|svg|textarea|summary)$/, rule = s => (s && JP.S.visual[UI.scope][s]) || {}, quote = t => `"${t.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  const safeUrl = u => u.trim().replace(/["\\\n]/g, ''), css = u => `url("${safeUrl(u)}")`, urlOf = v => { const m = /url\((["']?)(.*?)\1\)/.exec(v || ''); return m && !m[2].startsWith('data:') ? m[2] : ''; };
  JP.pic = { css, urlOf };

  /* ---------- фильтры ---------- */
  /* [ключ, подпись, от, до, обычное, в CSS] */
  const TONE = [['brightness', 'Яркость, %', 0, 250, 100], ['contrast', 'Контраст, %', 0, 250, 100], ['saturate', 'Насыщенность, %', 0, 300, 100], ['sepia', 'Тёплый тон, %', 0, 100, 0], ['hue-rotate', 'Сдвиг цвета, °', -180, 180, 0], ['grayscale', 'Чёрно-белое, %', 0, 100, 0], ['invert', 'Негатив, %', 0, 100, 0], ['blur', 'Размытие, px', 0, 40, 0]];
  const read = v => {
    const o = { rest: [], glow: 0, glowc: '#ffffff' }; TONE.forEach(t => { o[t[0]] = t[4]; });
    for (const m of (v || '').matchAll(/([\w-]+)\(((?:[^()]|\([^()]*\))*)\)/g)) {
      const t = TONE.find(x => x[0] === m[1]), n = parseFloat(m[2]); if (t) o[m[1]] = m[1] === 'blur' ? n || 0 : m[1] === 'hue-rotate' ? (n > 180 ? n - 360 : n) : /%/.test(m[2]) ? n : Math.round((isNaN(n) ? 1 : n) * 100);
      else if (m[1] === 'drop-shadow') { const px = m[2].match(/-?[\d.]+px/g) || [], c = JPFlat.read(m[2].replace(/-?[\d.]+px|\b0\b(?![\d.,)])/g, '').trim()); if (!o.glow && c && !parseFloat(px[0]) && px.length > 2 ) { o.glow = parseFloat(px[2]) || 0; o.glowc = JPFlat.hexOf(c); } else o.rest.push(m[0]); } else o.rest.push(m[0]);
    }
    return o;
  };
  const make = o => [...TONE.filter(t => +o[t[0]] !== t[4]).map(t => `${t[0]}(${t[0] === 'blur' ? o.blur + 'px' : t[0] === 'hue-rotate' ? o[t[0]] + 'deg' : +(o[t[0]] / 100).toFixed(3)})`), ...(o.rest || []), o.glow ? `drop-shadow(0px 0px ${o.glow}px ${o.glowc})` : ''].filter(Boolean).join(' ');
  F.filter = { read, make };
  const PRE = { none: ['Как есть', {}], film: ['Плёнка', { contrast: 92, saturate: 82, sepia: 22, brightness: 106 }], noir: ['Нуар', { grayscale: 100, contrast: 145, brightness: 88 }], bw: ['Ч/Б', { grayscale: 100 }], old: ['Старое фото', { sepia: 75, contrast: 92, brightness: 102 }], sunset: ['Закат', { sepia: 40, saturate: 170, 'hue-rotate': -14 }], cold: ['Холод', { saturate: 80, 'hue-rotate': 14, brightness: 104, contrast: 106 }], neon: ['Неон', { saturate: 210, contrast: 122, brightness: 108 }], pale: ['Выцвело', { saturate: 48, contrast: 82, brightness: 114 }], dream: ['Сон', { brightness: 112, saturate: 125, contrast: 90, blur: 1 }], blood: ['Багровое', { grayscale: 100, sepia: 100, 'hue-rotate': -45, saturate: 260, brightness: 82 }], toxic: ['Кислота', { 'hue-rotate': 85, saturate: 170, contrast: 112 }] };
  /* Растворение краёв маской: сам файл картинки не меняется */
  const g = (d, n) => `linear-gradient(${d}, #000 ${100 - n}%, transparent)`, MASK = { '': ['нет', () => ''], down: ['низ', n => g('180deg', n)], up: ['верх', n => g('0deg', n)], left: ['левый край', n => g('270deg', n)], right: ['правый край', n => g('90deg', n)], sides: ['оба бока', n => `linear-gradient(90deg, transparent, #000 ${n / 2}%, #000 ${100 - n / 2}%, transparent)`], round: ['по кругу', n => `radial-gradient(ellipse closest-side, #000 ${100 - n}%, transparent)`], circle: ['вырезать круг', () => 'radial-gradient(circle closest-side, #000 98%, transparent)'], lines: ['полосками', n => `repeating-linear-gradient(0deg, #000 0px, #000 ${Math.max(1, Math.round((100 - n) / 10))}px, transparent ${Math.max(1, Math.round((100 - n) / 10))}px, transparent 11px)`] };

  const isPic = el => /^(img|video)$/.test(el.localName) || !!urlOf(cs(el).backgroundImage), G = JP.groups;
  JP.isPic = isPic;
  G.tone = c => {
    const { h, field, el, d, peek } = c; if (JP.pseudo) return null;
    if (!isPic(el)) { const q = el.matches('.pp-cc-list-container,.profile-page-flex,.profile-page-container,.pp-top-bar') ? null : el.querySelector('img'); return q && JP.descOf(q) ? [h('button', { class: 'btn full', onclick: () => JP.select(JP.descOf(q)) }, 'Настроить картинку внутри')] : null; }
    const o = read(cs(el).filter === 'none' ? '' : cs(el).filter), own = () => rule(peek()), src = el.currentSrc || el.src || urlOf(cs(el).backgroundImage), bg = !/^(img|video)$/.test(el.localName);
    const put = (p, key) => { JP.snap(key); const s = JP.targetSel(d); JP.put(s, p); if (JP.state && !cs(el).transitionProperty.match(/all|filter/)) JP.put(JP.baseSel(d), { transition: 'filter .3s' }); JP.refresh(); };
    const save = key => put({ filter: make(o) || (JP.state ? 'none' : '') }, key), sld = ([k, l, a, b, z]) => field({ l, t: 'range', min: a, max: b, u: '', p: 'filter' }, { get: () => o[k], isSet: () => +o[k] !== z, reset: () => { o[k] = z; save(); }, set: (f, v) => { o[k] = v === '' ? z : +v; save('tn' + k); } });
    const now = make(read(make(o)));
    const tiles = h('div', { class: 'tpls tones' }, Object.entries(PRE).map(([k, [n, p]]) => { const f = make({ ...read(''), ...p }), i = h('span', { class: 'tonepic' }); i.style.backgroundImage = css(src); i.style.filter = f; return h('button', { class: 'tpl', 'aria-pressed': now === f, onclick: () => { Object.assign(o, read(f), { rest: o.rest, glow: o.glow, glowc: o.glowc }); save(); JP.emit('redraw'); } }, i, h('span', {}, n)); }));
    const mk = (own()['--jp-mask'] || '').split(' '), mput = (k, n, key) => { const v = MASK[k][1](n); put({ '--jp-mask': k ? `${k} ${n}` : '', 'mask-image': v, '-webkit-mask-image': v }, key); };
    const M = [field({ l: 'Растворить', t: 'select', p: 'mask-image', o: Object.entries(MASK).map(([k, x]) => [k, x[0]]) }, { get: () => mk[0], isSet: () => !!mk[0], reset: () => { mput('', 0); }, set: (f, v) => { mput(v, +mk[1] || 40); JP.emit('redraw'); } }), mk[0] && mk[0] !== 'circle' && field({ l: 'Сколько, %', t: 'range', min: 5, max: 100, u: '', p: 'mask-image' }, { get: () => +mk[1] || 40, isSet: () => false, reset() {}, set: (f, v) => { mk[1] = Math.min(100, Math.max(1, +v || 40)); mput(mk[0], mk[1], 'mask'); } })];
    /* Кадр: какая часть картинки видна */
    const pp = bg ? 'background-position' : 'object-position', xy = () => { const v = cs(el)[bg ? 'backgroundPosition' : 'objectPosition'].split(' ').map(x => /%/.test(x) ? parseFloat(x) : 50); return [v[0] || 0, v[1] === undefined ? 50 : v[1]]; }, P0 = xy(), pos = (i, l) => field({ l, t: 'range', min: 0, max: 100, u: '', p: pp }, { get: () => P0[i], isSet: () => own()[pp] !== undefined, reset: () => { JP.snap(); JP.put(peek(), { [pp]: '' }); JP.refresh(); }, set: (f, v) => { P0[i] = +v || 0; put({ [pp]: `${P0[0]}% ${P0[1]}%`, ...(!bg && cs(el).objectFit === 'fill' ? { 'object-fit': 'cover' } : {}) }, 'pp'); } });
    return [bg && el.children.length ? h('p', { class: 'hint' }, 'Картинка здесь служит фоном, поэтому фильтр подействует и на то, что лежит внутри.') : null, JP.state ? null : h('p', { class: 'hint' }, 'Чтобы картинка менялась при наведении, выберите вверху «Наведение» и настройте второй вид.'), tiles, TONE.map(sld),
      h('h4', {}, 'Эффекты'), M, field({ l: 'Свечение', t: 'range', min: 0, max: 60, u: '', p: 'filter' }, { get: () => o.glow, isSet: () => !!o.glow, reset: () => { o.glow = 0; save(); }, set: (f, v) => { o.glow = +v || 0; save('tnglow'); } }), field({ l: 'Цвет свечения', t: 'color', solid: 1, p: 'x' }, { get: () => o.glowc, isSet: () => false, reset() {}, set: (f, v) => { const q = JPFlat.read(v); if (q) { o.glowc = JPFlat.hexOf(q); if (o.glow) save('tnglc'); } } }),
      field({ l: 'Наложение', t: 'select', p: 'mix-blend-mode', o: [['normal', 'обычное'], ['multiply', 'затемнение'], ['screen', 'осветление'], ['overlay', 'перекрытие'], ['luminosity', 'только светотень'], ['color', 'только цвет'], ['difference', 'разница']] }, c.api), field({ l: 'Пиксели без сглаживания', t: 'toggle', v: 'pixelated', p: 'image-rendering' }, c.api),
      bg && [h('h4', {}, 'Кадр'), pos(0, 'По ширине, %'), pos(1, 'По высоте, %')],
      h('button', { class: 'btn full', style: 'margin-top:8px', onclick: () => { JP.snap(); JP.put(peek(), Object.fromEntries(['filter', '--jp-mask', 'mask-image', '-webkit-mask-image', 'mix-blend-mode', 'image-rendering', ...(bg ? [pp] : [])].map(k => [k, '']))); JP.refresh(); JP.emit('redraw'); } }, 'Вернуть картинку как была')];
  };

  /* ---------- иконки ---------- */
  const SYM = '✦ ★ ♥ ☾ ☀ ✿ ❄ ⚔ ♛ ☠ ⚡ ♪ ✎ ➤ ∞ ☕'.split(' ');
  const WHERE = [['in', 'в строке с текстом'], ['tl', 'левый верхний угол'], ['tr', 'правый верхний угол'], ['bl', 'левый нижний угол'], ['br', 'правый нижний угол'], ['l', 'у левого края'], ['r', 'у правого края']];
  const MOVES = [['', 'нет'], ['float', 'парить'], ['hop', 'прыгать'], ['sway', 'качаться'], ['pulse', 'пульсировать'], ['spin', 'вращаться'], ['blink', 'мерцать'], ['shake', 'дрожать']];
  let side = '';
  G.icon = c => {
    if (JP.pseudo || JP.state) return null; const { h, field, el, d } = c, b = () => JP.peekBase(d);
    if (NOP.test(el.localName)) { let e = el.parentElement; while (e && NOP.test(e.localName)) e = e.parentElement; const x = e && JP.descOf(e); return [h('p', { class: 'hint' }, 'К самой картинке или полю значок не прикрепить. Его можно поставить на блок вокруг.'), x && h('button', { class: 'btn full', onclick: () => JP.select(x) }, 'Взять блок вокруг')]; }
    const hold = el.matches('.profile-character-card-avatar-aspect-ratio'), mine = q => rule(b() && b() + q)['--jp-icon'], on = q => { const v = cs(el, q).content; return v !== 'none' && v !== 'normal'; };
    const L = hold ? '::after' : side || (mine('::before') ? '::before' : mine('::after') ? '::after' : on('::before') && !on('::after') ? '::after' : '::before'), key = () => b() + L, r = b() ? rule(key()) : {}, m = r['--jp-icon'] ? r['--jp-icon'].split(' ') : null;
    const o = m ? { at: m[0], size: +m[1], gap: +m[2], x: +m[3], y: +m[4], turn: +m[5] || 0, mv: m[6] || '', url: urlOf(r['background-image']), sym: (/^"([\s\S]*)"$/.exec(r.content) || [])[1] || '', color: r.color || '' } : { at: el.matches('.pp-cc-wrapper,.pp-uc-background,.pp-uc-avatar-container,.pp-top-bar') || hold ? 'tr' : 'in', size: 18, gap: 6, x: 0, y: 0, turn: 0, mv: '', url: '', sym: '✦', color: '' }; if (!m && o.at === 'in') { const f = parseFloat(cs(el).fontSize) || 16; o.size = Math.round(f * 1.05); o.gap = Math.max(3, Math.round(f * .35)); }
    const say = q => mine(q) ? 'значок' : rule(b() && b() + q)['--jp-run'] ? 'строка' : rule(b() && b() + q)['--jp-fx'] ? 'эффект' : on(q) ? 'занят' : 'пусто';
    const save = sn => {
      JP.snap(sn); const s = JP.baseSel(d), t = s + L, host = JP.elOf(d), out = o.at !== 'in', A = { top: 'auto', right: 'auto', bottom: 'auto', left: 'auto' }, old = rule(t).animation, was = F.readAnim(old);
      if (/t/.test(o.at)) A.top = o.gap + 'px'; if (/b/.test(o.at)) A.bottom = o.gap + 'px'; if (/l/.test(o.at)) A.left = o.gap + 'px'; if (/r/.test(o.at)) A.right = o.gap + 'px'; if (/^[lr]$/.test(o.at)) A.top = `calc(50% - ${o.size / 2}px)`;
      if (!m) Object.values(JP.S.visual).forEach(v => { delete v[t]; });
      const an = !o.mv ? '' : was && F.keyOf(was.name) === o.mv ? old : F.makeAnim({ ...F.newAnim(o.mv), ...(o.mv === 'hop' ? { dur: 1.6, ease: 'ease-in-out' } : {}) });
      JP.put(t, { '--jp-icon': [o.at, o.size, o.gap, o.x, o.y, o.turn, o.mv].join(' ').trim(), content: o.url ? '""' : quote(o.sym || '✦'), display: 'inline-block', flex: 'none', position: out ? 'absolute' : 'static', ...(out ? A : { top: '', right: '', bottom: '', left: '' }), 'z-index': out ? '3' : '',
        width: o.url ? o.size + 'px' : 'auto', height: o.url ? o.size + 'px' : 'auto', 'background-color': 'transparent', 'background-image': o.url ? css(o.url) : 'none', 'background-size': o.url ? 'contain' : '', 'background-position': o.url ? 'center' : '', 'background-repeat': o.url ? 'no-repeat' : '',
        'font-size': o.url ? '' : o.size + 'px', 'line-height': o.url ? '' : '1', color: o.url ? '' : o.color, 'vertical-align': out ? '' : 'middle', margin: out ? '0' : L === '::before' ? `0 ${o.gap}px 0 0` : `0 0 0 ${o.gap}px`, translate: o.x || o.y ? `${o.x}px ${o.y}px` : '', rotate: o.turn ? o.turn + 'deg' : '', animation: an, 'pointer-events': 'none' });
      if (out && cs(host).position === 'static') JP.put(s, { position: 'relative' });
      JP.refresh(); if (!sn) JP.emit('redraw');
    };
    const FF = (f, k, fix = v => v, again) => field({ p: 'x', ...f }, { get: () => o[k], isSet: () => false, reset() {}, set: (_, v) => { o[k] = fix(v); if (m) { save('ic' + k); if (again) JP.emit('redraw'); } } }), N = v => Math.round(+v || 0);
    const out = [h('div', { class: 'segm wideseg', role: 'group', 'aria-label': 'Где слой иконки' }, [['::before', 'До'], ['::after', 'После']].map(([q, t]) => h('button', { 'aria-pressed': q === L, disabled: hold && q === '::before', onclick: () => { side = q; JP.emit('redraw'); } }, h('span', {}, t, ' ', h('small', {}, say(q))))))];
    if (!m && say(L) !== 'пусто') out.push(h('p', { class: 'hint' }, say(L) === 'занят' ? 'Этим слоем сайт или ваш CSS уже что-то рисует. Значок его заменит, поэтому лучше взять соседний.' : 'На этом слое уже стоит ваш эффект. Значок его заменит, поэтому лучше взять соседний.'));
    out.push(FF({ l: 'Картинка (https://…)', t: 'text', ph: 'https://…' }, 'url', v => safeUrl(v || ''), true));
    if (!o.url) out.push(h('p', { class: 'hint' }, 'Или символ:'), h('div', { class: 'syms' }, SYM.map(s => h('button', { class: 'sym', 'aria-pressed': !!m && s === o.sym, 'aria-label': 'Символ ' + s, onclick: () => { o.sym = s; save(); } }, s))), FF({ l: 'Свой символ', t: 'text' }, 'sym', v => v || '✦'));
    if (!m) { out.push(h('button', { class: 'btn full', onclick: () => save() }, 'Поставить значок')); return out.concat(nat()); }
    out.push(FF({ l: 'Где', t: 'select', o: WHERE }, 'at', v => v, true), FF({ l: 'Размер', t: 'range', min: 6, max: 200, u: '' }, 'size', v => Math.max(4, N(v))), FF({ l: o.at === 'in' ? 'До текста' : 'От края', t: 'range', min: -40, max: 80, u: '' }, 'gap', N), FF({ l: 'Сдвиг вбок', t: 'range', min: -100, max: 100, u: '' }, 'x', N), FF({ l: 'Сдвиг вниз', t: 'range', min: -100, max: 100, u: '' }, 'y', N), FF({ l: 'Поворот, °', t: 'range', min: -180, max: 180, u: '' }, 'turn', N),
      !o.url && field({ l: 'Цвет', t: 'color', p: 'x' }, { get: () => cs(el, L).color, isSet: () => !!o.color, reset: () => { o.color = ''; save(); }, set: (f, v) => { o.color = v; save('icc'); } }), FF({ l: 'Движение', t: 'select', o: MOVES }, 'mv', v => v, true),
      h('button', { class: 'btn full', style: 'margin-top:8px', onclick: () => { JP.snap(); Object.values(JP.S.visual).forEach(v => { delete v[key()]; }); JP.refresh(); JP.emit('redraw'); } }, 'Убрать значок'));
    return out.concat(nat());
    /* Значок самого сайта можно спрятать, чтобы свой встал вместо него */
    function nat() { if (d.bio !== undefined || !el.querySelector('svg') || el.querySelectorAll('svg').length > 2) return []; const s = () => JP.baseSel(d) + ' svg', q = h('input', { type: 'checkbox', checked: rule(s()).display === 'none' }); q.onchange = () => { JP.snap(); JP.put(s(), { display: q.checked ? 'none' : '' }); JP.refresh(); }; return [h('label', { class: 'check', style: 'padding-left:0' }, q, 'Спрятать значок сайта')]; }
  };
  JP.on('select', () => { side = ''; });
})();
