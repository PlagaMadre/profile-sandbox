/* Разделы инспектора: состояния и псевдоэлементы, градиент, форма, анимация, раскрытие, прокрутка, код элемента. */
(function () {
  const { UI } = JP, F = JPFx, cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  const map = () => JP.S.visual[UI.scope], rule = s => (s && map()[s]) || {};
  const redraw = () => JP.emit('redraw');
  const drop = props => Object.fromEntries(props.map(p => [p, '']));
  const NOPSEUDO = /^(img|input|br|hr|video|iframe|svg|textarea)$/;

  /* ---------- проигрывание эффектов в режиме «Правка» ---------- */
  let playT = [];
  JP.play = (kind, secs) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) JP.toast('В вашей системе выключены анимации, поэтому показ может не сработать');
    playT.forEach(clearTimeout); playT = []; const d = JP.sel[0], me = JP.elOf(d); if (!me) return; const base = JP.peekBase(d);
    let els = [me]; try { if (base) els = [...JP.doc.querySelectorAll(base)]; } catch (e) { /* только выбранный */ }
    const all = c => JP.doc.querySelectorAll('.' + c).forEach(e => e.classList.remove(c)); all('jp-play');
    const later = (f, t) => playT.push(setTimeout(f, t)), hov = v => { const t = kind === 'card' ? me.closest('.pp-cc-wrapper') : me; t && t.classList.toggle('jp-' + (kind === 'card' ? 'hover' : kind), v); };
    if (kind === 'anim') { els.forEach(e => e.classList.add('jp-stop')); void me.offsetWidth; els.forEach(e => { e.classList.remove('jp-stop'); e.classList.add('jp-play'); }); later(() => { all('jp-play'); }, (secs || 5) * 1000); return; }
    hov(false); void me.offsetWidth; els.forEach(e => e.classList.add('jp-play')); later(() => hov(true), 450); later(() => hov(false), 1900); later(() => { all('jp-play'); JP.mark(); }, 2800);
  };

  /* ---------- разделы ---------- */
  /* c: {d, el, h, field, opts, api, peek} */
  const G = JP.groups = {};
  const live = (c, fn, key) => { JP.snap(key); fn(JP.baseSel(c.d)); JP.refresh(); };

  G.pseudo = c => {
    if (!JP.pseudo) return null; const { h, field, el, api } = c, comp = cs(el, JP.pseudo), on = comp.content !== 'none' && comp.content !== 'normal', key = c.peek(), own = !!rule(key).content || !!(JP.S.visual.base[key] || {}).content;
    const site = on && !own, holds = site && el.matches('.profile-character-card-avatar-aspect-ratio') && JP.pseudo === '::before';
    const put = k => { live(c, s => { const t = JP.compose(s, JP.state, JP.pseudo); delete map()[t]; JP.put(t, F.PSEUDO[k][1]); if (F.PSEUDO[k][1].position && cs(el).position === 'static') JP.put(s, { position: 'relative' }); }); redraw(); if (F.PSEUDO[k][1].animation) JP.play('anim'); };
    const text = { get: () => { const v = comp.content; const m = /^"([\s\S]*)"$/.exec(v); return m ? m[1].replace(/\\(["\\])/g, '$1') : v; }, isSet: () => own, reset: () => { live(c, () => delete map()[key]); }, set: (f, v) => { live(c, () => JP.put(JP.targetSel(c.d), { content: `"${v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"` }), 'cnt'); } };
    return [h('h3', {}, 'Псевдоэлемент ' + JP.pseudo),
      holds ? h('p', { class: 'hint' }, 'Этот ::before держит высоту картинки. Для украшений возьмите ::after.') : [h('p', { class: 'hint' }, site ? 'Здесь уже есть псевдоэлемент сайта или вашего CSS. Заготовка его заменит.' : on ? 'Сменить заготовку:' : 'Это дополнительный слой внутри элемента. Выберите, что в нём будет:'), h('div', { class: 'palette' }, Object.entries(F.PSEUDO).map(([k, x]) => h('button', { class: 'btn small', onclick: () => put(k) }, x[0])))],
      on && !holds && [field({ l: 'Текст', t: 'text', p: 'content', ph: 'можно пусто или эмодзи' }, text), field({ l: 'Где стоит', t: 'select', p: 'position', o: [['static', 'в строке, рядом с текстом'], ['absolute', 'поверх элемента'], ['relative', 'в строке, со сдвигом']] }, api),
        comp.position !== 'static' && ['top', 'right', 'bottom', 'left'].map((p, i) => field({ l: ['Сверху', 'Справа', 'Снизу', 'Слева'][i], t: 'range', min: -60, max: 300, p }, api)), field({ l: 'Ширина', t: 'range', min: 0, max: 600, p: 'width' }, api), field({ l: 'Высота', t: 'range', min: 0, max: 600, p: 'height' }, api),
        h('button', { class: 'btn full', onclick: () => { live(c, () => { if (own) Object.values(JP.S.visual).forEach(v => delete v[key]); else JP.put(JP.targetSel(c.d), { content: 'none', display: 'none' }); }); redraw(); } }, 'Убрать ' + JP.pseudo)]];
  };

  G.gradient = c => {
    const { h, opts, el, peek } = c, img = cs(el, JP.pseudo).backgroundImage, g = F.readGrad(img), out = [];
    const set = (v, key) => live(c, () => JP.put(JP.targetSel(c.d), { 'background-image': v }), key), save = key => set(F.makeGrad(g), 'gr' + key);
    const T = h('div', { class: 'segm', role: 'group', 'aria-label': 'Градиент' }, [['', 'Нет'], ['linear', 'Линия'], ['radial', 'Центр'], ['conic', 'Круг']].map(([v, t]) => h('button', { 'aria-pressed': v === (g ? g.type : ''), onclick: () => { if (!v) set('none'); else set(F.makeGrad({ ...(g || { angle: 140, stops: [{ hex: '#ff59d3', a: 1, pos: 0 }, { hex: '#2b0f6b', a: 1, pos: 100 }] }), type: v })); redraw(); } }, t)));
    out.push(h('div', { class: 'field' }, h('label', {}, 'Градиент'), T));
    if (!g) return out; const bar = h('div', { class: 'gbar', style: `--g:${F.makeGrad({ ...g, type: 'linear', angle: 90 })}` }), upd = k => { bar.style.setProperty('--g', F.makeGrad({ ...g, type: 'linear', angle: 90 })); save(k); };
    if (g.many) out.push(h('p', { class: 'hint' }, 'Здесь несколько градиентов. Ползунки покажут первый, а при правке останется только он. Все слои сразу меняются на вкладке «Код текущего элемента».'));
    if (g.type !== 'radial') out.push(c.field({ l: 'Угол', t: 'range', min: 0, max: 360, u: '', p: 'a' }, { get: () => g.angle, isSet: () => rule(peek())['background-image'] !== undefined, reset() { live(c, () => JP.put(peek(), { 'background-image': '' })); }, set: (f, v) => { g.angle = +v || 0; upd('ang'); } }));
    out.push(bar, ...g.stops.map((s, i) => { const col = h('input', { type: 'color', value: s.hex, 'aria-label': `Цвет ${i + 1}` }), a = h('input', { type: 'range', min: 0, max: 1, step: .01, value: s.a, title: 'Непрозрачность', 'aria-label': `Непрозрачность цвета ${i + 1}` }), p = h('input', { type: 'number', min: 0, max: 100, value: s.pos, title: 'Место, %', 'aria-label': `Место цвета ${i + 1}, %` }); col.jpA = s.a; col.oninput = () => { s.hex = col.value; s.a = a.value = col.jpA; upd('c' + i); }; a.oninput = () => { s.a = col.jpA = +a.value; upd('a' + i); }; p.oninput = () => { s.pos = +p.value || 0; upd('p' + i); }; return h('div', { class: 'gstop' }, col, a, p, h('button', { class: 'mini', disabled: g.stops.length < 3, title: 'Убрать цвет', 'aria-label': 'Убрать цвет', onclick: () => { g.stops.splice(i, 1); save(); redraw(); } }, '×')); }));
    out.push(h('div', { class: 'palette' }, h('button', { class: 'btn small', onclick: () => { const L = g.stops, a = L[L.length - 2], b = L[L.length - 1]; L.splice(L.length - 1, 0, { ...b, pos: Math.round((a.pos + b.pos) / 2) }); save(); redraw(); } }, '+ цвет'), h('button', { class: 'btn small', onclick: () => { const L = g.stops.map(s => ({ ...s, pos: 100 - s.pos })).reverse(); g.stops = L; save(); redraw(); } }, 'Развернуть')));
    return out;
  };

  G.shape = c => {
    const { h, field, api, peek, el } = c, cur = (rule(peek())['--jp-shape'] || '').split(' '), k = cur[0], size = +cur[1] || 16, own = 1;
    const set = (key, s, snap) => live(c, () => JP.put(JP.targetSel(c.d), { ...(key === 'arch' || key === 'leaf' || k === 'arch' || k === 'leaf' ? { 'border-radius': '' } : {}), ...F.shape(key, s) }), snap);
    const tile = (key, n) => { const i = h('i'); if (key) Object.entries(F.SHAPES[key][1](8)).forEach(([p, v]) => i.style.setProperty(p, v)); return h('button', { class: 'shape', title: n, 'aria-label': n, 'aria-pressed': key === (k || '') && !(rule(peek())['--jp-path']), onclick: () => { set(key, size); redraw(); } }, i); };
    const Z = JP.shapes, my = Z.mine(), path = rule(peek())['--jp-path'], drawn = path && rule(peek())['clip-path'];
    return [h('button', { class: 'btn full', style: 'margin-bottom:10px', onclick: () => JP.editShape(c) }, drawn || cs(el, JP.pseudo).clipPath !== 'none' ? 'Править форму по точкам' : 'Нарисовать свою форму'), my.length > 0 && [h('h4', {}, 'Мои формы'), h('div', { class: 'shapes' }, my.map((s, n) => { const i = h('i'), P = Z.unpack(s); i.style.clipPath = Z.polygon(P); return h('button', { class: 'shape', title: `Моя форма ${n + 1}`, 'aria-label': `Моя форма ${n + 1}`, 'aria-pressed': path === s, onclick: () => Z.put(c.d, P) }, i); })), h('h4', {}, 'Готовые')],
      h('div', { class: 'shapes' }, tile('', 'Без выреза'), Object.entries(F.SHAPES).map(([key, x]) => tile(key, x[0]))),
      k && F.SHAPES[k] && F.SHAPES[k][1].length > 0 && field({ l: 'Размер выреза', t: 'range', min: 2, max: 120, u: '', p: 's' }, { get: () => size, isSet: () => false, reset() {}, set: (f, v) => set(k, Math.max(1, +v || 1), 'shp') }), k && F.SHAPES[k] && h('p', { class: 'hint' }, F.SHAPES[k][0] + '. Вырез обрезает и то, что выступает за край: тень, ленту с чатами.'),
      field({ l: 'Свой clip-path', t: 'text', tall: 1, p: 'clip-path', ph: 'polygon(0 0, 100% 0, 50% 100%)' }, { ...api, set: (f, v) => { if (v && !CSS.supports('clip-path', v)) return JP.toast('Браузер не понимает такой clip-path'); api.set(f, v); } })];
  };

  /* Быстрый выбор прямо у анимации: слой и состояние отдельно, поэтому складываются (::before при наведении). Точка — там уже есть правки */
  G.when = c => {
    const { h, d, el } = c, base = JP.peekBase(d), bad = NOPSEUDO.test(el.localName);
    const ST = [['', 'Обычно'], ...G.statesOf(el).map(x => [x[0], x[1]])], PS = [['', 'Элемент', 'Сам элемент'], ['::before', '::before', 'Дополнительный слой перед содержимым'], ['::after', '::after', 'Дополнительный слой после содержимого']];
    const has = (s, p) => !!(s || p) && !!base && Object.keys(rule(JP.compose(base, s, p))).length > 0;
    const go = (s, p) => steady('.when', () => { JP.state = s; JP.pseudo = p; JP.mark(); redraw(); });
    const row = (l, L, cur, on, pick) => h('div', { class: 'field' }, h('label', {}, l), h('div', { class: 'segm', role: 'group', 'aria-label': l }, L.map(([v, t, tip]) => h('button', { 'aria-pressed': v === cur, class: on(v) ? 'has' : '', title: tip || t, onclick: () => v !== cur && pick(v) }, t))));
    const when = h('select', { id: 'whn' }, ST.map(([v, t]) => h('option', { value: v }, JPLang.t(t) + (v && has(v, JP.pseudo) ? ' •' : '')))); when.value = JP.state; when.onchange = () => go(when.value, JP.pseudo);
    return h('div', { class: 'when' }, !bad && row('Слой', PS, JP.pseudo, p => p && ST.some(s => has(s[0], p)), p => go(JP.state, p)), h('div', { class: 'field' }, h('label', { for: 'whn' }, 'Когда'), when));
  };

  G.anim = c => {
    const { h, field, opts, peek, el } = c, key = peek(), raw = F.plainAnim(rule(key).animation), a = F.readAnim(raw), k = a && F.keyOf(a.name), own = Object.keys(JP.S.keyframes).filter(n => !/^jpx-/.test(n));
    const write = (v, snap) => live(c, () => { const s = JP.targetSel(c.d), old = k && F.ANIM[k] && F.ANIM[k][3], n = v && F.ANIM[F.keyOf(v.name)]; JP.put(s, { ...(old ? drop(Object.keys(old)) : {}), animation: v ? F.makeAnim(v) : '', ...(n && n[3] || {}) }); }, snap);
    const S = h('select', { id: 'anm' }, h('option', { value: '' }, 'нет'), ...['Один раз при загрузке', 'Постоянно'].map((g, i) => h('optgroup', { label: g }, opts(Object.entries(F.ANIM).filter(x => !!x[1][1] === !!i && (JP.pseudo || x[0] === k || !/^(run|sweep|fall|ring|caret|noise|drift|round)$/.test(x[0]))).map(([n, x]) => ['jpa-' + n, x[0]]), a ? k ? 'jpa-' + k : a.name : ''))), own.length && h('optgroup', { label: 'Мои @keyframes' }, opts(own.map(n => [n, n]), a ? a.name : '')));
    if (!a) S.value = ''; const len = v => v && v.count !== 'infinite' ? v.dur * v.count + v.delay + .3 : 6;
    S.onchange = () => { const n = S.value, v = !n ? null : F.ANIM[n.slice(4)] && n.startsWith('jpa-') ? F.newAnim(n.slice(4)) : { name: n, dur: 2, ease: 'ease-in-out', delay: 0, count: 'infinite', dir: 'normal' }; write(v); redraw(); if (v) JP.play('anim', len(v)); };
    const out = [h('div', { class: 'field' }, h('label', { for: 'anm' }, 'Движение'), S)];
    if (raw && !a) out.push(h('p', { class: 'hint' }, 'Анимация задана кодом: ' + raw));
    if (a) {
      const A = { get: f => a[f.p], isSet: () => false, reset() {}, set: (f, v) => { a[f.p] = f.t === 'range' ? Math.max(f.min, parseFloat(v) || 0) : v; write(a, 'an' + f.p); JP.play('anim', len(a)); } };
      out.push(field({ l: 'Длится, с', t: 'range', min: .1, max: 12, step: .1, u: '', p: 'dur' }, A), field({ l: 'Ждёт, с', t: 'range', min: 0, max: 5, step: .1, u: '', p: 'delay' }, A), field({ l: 'Повторы', t: 'select', p: 'count', o: [['1', 'один раз'], ['2', '2'], ['3', '3'], ['infinite', 'без конца']] }, A), field({ l: 'Туда-обратно', t: 'select', p: 'dir', o: [['normal', 'нет'], ['alternate', 'да'], ['reverse', 'наоборот']] }, A), field({ l: 'Характер', t: 'select', p: 'ease', o: F.EASE }, A));
      if (F.VAR[k]) { const [l, min, max] = F.VAR[k]; out.push(field({ l, t: 'range', min, max, u: '', p: 'pw' }, { get: () => F.power(a.name), isSet: () => false, reset() {}, set: (f, v) => { a.name = F.named(k, v); write(a, 'anpw'); JP.play('anim', len(a)); } })); }
      const card = el.closest('.pp-cc-wrapper');
      if (card && !JP.pseudo && !JP.state && !JP.target && !JP.sel[0].bio) { const nk = n => key === '.pp-cc-wrapper' ? `.pp-cc-wrapper:nth-child(${n})` : `.pp-cc-wrapper:nth-child(${n}) ${key}`, now = parseFloat(rule(nk(2))['animation-delay']) - a.delay || 0; out.push(field({ l: 'Каскад карточек, с', t: 'range', min: 0, max: .6, step: .02, u: '', p: 'st' }, { get: () => now, isSet: () => now > 0, reset: () => live(c, () => { for (let n = 2; n <= 12; n++) JP.put(nk(n), { 'animation-delay': '' }); }), set: (f, v) => { live(c, () => { for (let n = 2; n <= 12; n++) JP.put(nk(n), { 'animation-delay': +v ? Math.round((a.delay + v * (n - 1)) * 100) / 100 + 's' : '' }); }, 'stg'); JP.play('anim', 6); } })); }
      out.push(h('button', { class: 'btn full', onclick: () => JP.play('anim', len(a)) }, '▶ Проиграть'));
      if (F.ANIM[k] && /opacity/.test(F.ANIM[k][2]) && rule(key).opacity !== undefined) out.push(h('p', { class: 'hint' }, 'Непрозрачность задана вручную и перекрывает эту анимацию. Сбросьте её в «Цвет и фон».'));
    }
    return out;
  };

  /* Состояния: как элемент выглядит при наведении, нажатии, выборе. Отметка включает состояние прямо в превью, и вся панель правит его */
  const STATES = [['hover', 'Наведение', 'Пока над элементом курсор. На телефонах наведения нет.'], ['active', 'Нажатие', 'Пока элемент держат нажатым. Работает и на телефоне.'], ['focus', 'Выбран', 'Когда элемент выбран щелчком или клавишей Tab.'], ['focus-visible', 'Выбран с клавиатуры', 'Когда элемент выбран именно клавишей Tab.'], ['focus-within', 'Выбрано внутри', 'Когда выбрано что-нибудь внутри элемента.'], ['target', 'Пришли по ссылке', 'Когда на элемент перешли по ссылке с его id, например #news.']], CARD = ['card', 'Навели на карточку', 'Пока курсор над карточкой бота. На телефонах наведения нет.'];
  const CANFOCUS = 'a[href],button,input,select,textarea,summary,[tabindex]';
  G.statesOf = el => el.closest('.pp-cc-wrapper') && !JP.sel[0].bio ? [STATES[0], CARD, ...STATES.slice(1)] : STATES;
  G.stateName = s => ([...STATES, CARD].find(x => x[0] === s) || ['', ''])[1];
  /* Перерисовывает панель так, чтобы раздел остался на месте */
  const steady = (css, fn) => {
    const box = document.getElementById(css === '.when' ? 'pane-motion' : 'inspector'), at = () => { const e = box.querySelector(css); return e ? e.getBoundingClientRect().top : 0; }, was = at(); fn();
    const e = box.querySelector(css), sc = e && [e.closest('.insp-body'), box].find(x => x && x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY)); if (sc) { sc.scrollTop += at() - was; const left = at() - was; if (left > 1 && e.closest('.insp-body')) { e.closest('.insp-body').style.paddingBottom = left + 40 + 'px'; sc.scrollTop += left; } }
  };
  G.ease = ({ d }) => () => { const k = JP.compose(JP.baseSel(d), '', JP.pseudo); if (rule(k).transition === undefined) { JP.put(k, { transition: 'all .3s ease' }); JP.refresh(); } };
  G.state = c => {
    const { h, opts, d, el, field, api, peek } = c, base = JP.peekBase(d), key = s => base && JP.compose(base, s, JP.pseudo), own = s => !!base && Object.keys(rule(key(s))).length > 0, now = JP.state, tr = parseFloat(/([\d.]+)s/.exec(rule(key('')).transition || '')?.[1]);
    const go = s => steady('.states', () => { JP.state = s; JP.mark(); redraw(); });
    const out = [h('div', { class: 'states', role: 'group', 'aria-label': 'Состояния' }, G.statesOf(el).map(([s, t, tip]) => h('button', { 'aria-pressed': s === now, class: own(s) ? 'dot' : '', title: tip, onclick: () => go(s === now ? '' : s) }, h('i'), h('span', {}, t, h('code', {}, s === 'card' ? 'card:hover' : ':' + s)))))];
    if (!now) out.push(h('p', { class: 'hint' }, 'Отметьте состояние, чтобы задать для него свой вид. Точка — вид уже задан.'));
    else {
      const S0 = STATES.concat([CARD]).find(x => x[0] === now), warn = /^focus(-visible)?$/.test(now) && !el.matches(CANFOCUS) ? 'Этот элемент выбрать нельзя. Состояние работает у ссылок, кнопок, полей и заголовков спойлеров.' : now === 'focus-within' && !el.querySelector(CANFOCUS) ? 'Внутри нет ни ссылок, ни кнопок, ни полей, поэтому выбирать нечего.' : now === 'target' && !el.id ? 'У элемента пока нет id, поэтому перейти к нему по ссылке нельзя.' : '';
      out.push(h('p', { class: 'hint' }, S0[2]), warn && h('p', { class: 'hint warn' }, warn));
      /* Первая правка состояния сразу получает плавный переход */
      const ease = G.ease(c);
      const A = { ...api, set: (f, v) => { api.set(f, v); ease(); } }, raw = p => rule(peek())[p] || '', C = cs(el, JP.pseudo), grad = /gradient/.test(C.backgroundImage) || raw('background-image') === 'none';
      const words = !/^(img|svg|video|iframe|hr)$/.test(el.localName);
      out.push(h('button', { class: 'btn full', style: 'margin-bottom:12px', onclick: () => JP.tab('motion') }, 'Эффекты и анимация этого состояния'),
        field({ l: 'Заливка', t: 'color', p: 'background-color', also: () => grad ? { 'background-image': 'none' } : {} }, { ...A, reset: f => { api.reset(f); if (raw('background-image') === 'none') { JP.put(peek(), { 'background-image': '' }); JP.refresh(); } } }),
        words && [field({ l: 'Цвет текста', t: 'color', p: 'color' }, A), field({ l: 'Шрифт', t: 'font', p: 'font-family' }, A), field({ l: 'Жирность', t: 'select', p: 'font-weight', o: [['300', '300 тонкий'], ['400', '400 обычный'], ['500', '500 средний'], ['600', '600 полужирный'], ['700', '700 жирный'], ['900', '900 чёрный']] }, A), field({ l: 'Размер текста', t: 'range', min: 8, max: 72, p: 'font-size' }, A)],
        h('p', { class: 'hint' }, 'Свои тени и обводки добавляются выше, в «Стилях слоя».'),
        field({ l: 'Цвет рамки', t: 'color', p: 'border-color', also: () => cs(JP.elOf(d), JP.pseudo).borderTopStyle === 'none' ? { 'border-style': 'solid', 'border-width': '1px' } : {} }, A),
        field({ l: 'Скругление', t: 'range', min: 0, max: 60, p: 'border-radius' }, A), field({ l: 'Видимость', t: 'range', min: 0, max: 1, step: .05, u: '', p: 'opacity' }, A), raw('scale') && field({ l: 'Увеличить', t: 'range', min: .5, max: 1.5, step: .01, u: '', p: 'scale', stops: [1] }, { ...A, get: () => raw('scale') || 1 }),
        h('p', { class: 'hint' }, 'Остальные разделы панели сейчас тоже меняют это состояние.'),
        h('div', { class: 'two' }, h('button', { class: 'btn small', onclick: () => JP.play(now) }, '▶ Показать'), h('button', { class: 'btn small', disabled: !own(now), onclick: () => { JP.snap(); delete map()[key(now)]; JP.refresh(); redraw(); } }, 'Очистить')));
    }
    if (now || !isNaN(tr)) out.push(field({ l: 'Переход, с', t: 'range', min: 0, max: 2, step: .05, u: '', p: 'transition' }, { get: () => isNaN(tr) ? 0 : tr, isSet: () => rule(key('')).transition !== undefined, reset: () => live(c, b => JP.put(JP.compose(b, '', JP.pseudo), { transition: '' })), set: (f, v) => live(c, b => JP.put(JP.compose(b, '', JP.pseudo), { transition: `all ${v || 0}s ease` }), 'tr') }));
    return out;
  };

  G.reveal = c => {
    const { h, opts, d, el, field } = c, out = []; if (JP.pseudo || JP.state) return [h('p', { class: 'hint' }, 'Переключитесь на «Элемент» и «Обычно».')];
    const bio = d.bio !== undefined, det = bio && el.closest('details[data-jps]');
    if (det) {
      const n = +det.dataset.jps, dd = { bio: n }, own = () => { const k = [...JP.elOf(dd).classList].find(x => /^jp-\d+$/.test(x)); return k ? '.' + k : ''; }, sel = s => s + '[open] > :not(summary)', a = F.readAnim(rule(sel(own())).animation);
      const o = h('input', { type: 'checkbox', checked: det.hasAttribute('open') && !det.dataset.jpTmp }); o.onchange = () => { JP.change(() => JP.editHtml(all => all[n].toggleAttribute('open', o.checked))); redraw(); };
      const S = h('select', { id: 'dan' }, opts([['', 'сразу'], ...['fade', 'rise', 'drop', 'zoom', 'blur', 'unroll', 'left', 'iris', 'tv', 'flash', 'flip'].map(k => ['jpa-' + k, F.ANIM[k][0]])], a ? a.name : '')); S.onchange = () => { JP.snap(); JP.put(sel(JP.ownSel(dd)), { animation: S.value ? F.makeAnim(F.newAnim(S.value.slice(4))) : '' }); JP.refresh(); redraw(); };
      const mk = h('input', { type: 'checkbox', checked: rule(own() + ' > summary')['list-style'] === 'none' }); mk.onchange = () => { JP.snap(); JP.put(JP.ownSel(dd) + ' > summary', { 'list-style': mk.checked ? 'none' : '' }); JP.refresh(); };
      if (det.matches('.bio-reveal-key')) return [h('p', { class: 'hint' }, 'Блок лежит под кнопкой. Когда и как он открывается, выбирается выше, в «Содержимом».'), h('button', { class: 'btn full', style: 'margin-top:8px', onclick: () => JPOpen.unwrap(+det.parentElement.dataset.jps) }, 'Убрать кнопку, оставить содержимое')];
      const turn = det.matches('.bio-spoiler,.bio-drop,.bio-window');
      out.push(h('p', { class: 'hint' }, 'Открывается нажатием и работает на телефоне.'), turn && h('p', { class: 'hint' }, 'В какую сторону открывать, выбирается выше, в «Содержимом».'), h('label', { class: 'check', style: 'padding-left:0' }, o, 'Открыт сразу'), h('div', { class: 'field' }, h('label', { for: 'dan' }, 'Как открывается'), S), h('label', { class: 'check', style: 'padding-left:0' }, mk, 'Без стрелки у заголовка'), h('p', { class: 'hint' }, 'Нажать и посмотреть можно в «Просмотре».')); return out;
    }
    const base = JP.peekBase(d), m = (rule(base)['--jp-open'] || JP.S.visual.base[base]?.['--jp-open'] || '').split(' '), k = F.REVEAL[m[0]] ? m[0] : '', inCard = !!el.closest('.pp-cc-wrapper') && !el.matches('.pp-cc-wrapper'), o = { trig: m[1] || (inCard ? 'card' : 'hover'), h: +m[2] || 300, t: +m[3] || .4, phone: k ? !!(JP.S.visual.mobile[base] || {})['--jp-open'] : true };
    const list = Object.entries(F.REVEAL).filter(([x]) => inCard || x === 'peek').map(([x, y]) => [x, y[0]]);
    const write = (kk, snap) => live(c, b => { const V = JP.S.visual, scope = UI.scope; UI.scope = 'base'; ['hover', 'card'].forEach(t => JP.put(JP.compose(b, t), drop(F.REVEAL_PROPS))); JP.put(b, drop(F.REVEAL_PROPS)); if (kk) { const R = F.REVEAL[kk]; JP.put(b, { ...R[1](), transition: `all ${o.t}s ease`, '--jp-open': `${kk} ${o.trig} ${o.h} ${o.t}` }); JP.put(JP.compose(b, o.trig), R[2](o.h)); } UI.scope = 'mobile'; JP.put(b, drop(F.REVEAL_PROPS)); if (kk && o.phone) JP.put(b, { ...F.REVEAL[kk][2](2000), '--jp-open': 'phone' }); UI.scope = scope; }, snap);
    const S = h('select', { id: 'rvl' }, opts([['', 'всегда видно'], ...list], k)); S.onchange = () => { if (S.value && el.closest('.pp-cc-tags')) JP.looks.use('tags', ''); write(S.value); redraw(); if (S.value) JP.play(o.trig); };
    out.push(h('div', { class: 'field' }, h('label', { for: 'rvl' }, 'Прячется и'), S));
    if (k) {
      const A = { get: f => o[f.p], isSet: () => false, reset() {}, set: (f, v) => { o[f.p] = f.t === 'range' ? parseFloat(v) || f.min : v; write(k, 'rv' + f.p); } };
      if (inCard) out.push(field({ l: 'Открыть, когда', t: 'select', p: 'trig', o: [['card', 'навели на карточку'], ...(k === 'height' ? [] : [['hover', 'навели на сам элемент']])] }, A));
      if (/height|peek/.test(k)) out.push(field({ l: 'Высота до', t: 'range', min: 60, max: 1200, step: 10, u: '', p: 'h' }, A)); out.push(field({ l: 'Скорость, с', t: 'range', min: .1, max: 2, step: .05, u: '', p: 't' }, A));
      const ph = h('input', { type: 'checkbox', checked: o.phone }); ph.onchange = () => { o.phone = ph.checked; write(k); }; out.push(h('label', { class: 'check', style: 'padding-left:0' }, ph, 'На телефоне всегда открыто'), h('button', { class: 'btn full', onclick: () => JP.play(o.trig) }, '▶ Проиграть'), h('p', { class: 'hint' }, 'В «Правке» элемент показан открытым, чтобы его можно было настроить.'));
    }
    const rv = bio && el.closest('.bio-reveal[data-jps]');
    if (rv) out.push(h('p', { class: 'hint' }, 'Блок лежит под кнопкой. Когда и как он открывается, выбирается выше, в «Содержимом».'), h('button', { class: 'btn full', style: 'margin-top:8px', onclick: () => JPOpen.unwrap(+rv.dataset.jps) }, 'Убрать кнопку, оставить содержимое'));
    else if (bio && !/^(li|td|tr|summary|tbody)$/.test(el.localName) && !el.matches('.bio-banner')) out.push(h('h4', {}, 'Спрятать блок под кнопку'), h('div', { class: 'two' }, h('button', { class: 'btn small', onclick: () => JPOpen.wrap(d.bio) }, 'По щелчку'), h('button', { class: 'btn small', onclick: () => JPOpen.wrap(d.bio, 'bio-rv-hover') }, 'При наведении')));
    if (!bio) out.push(h('p', { class: 'hint' }, 'Открытие по нажатию возможно только в Bio: у частей сайта нельзя менять HTML.')); return out;
  };

  G.scroll = c => {
    const { h, field, opts, d, el } = c; if (JP.pseudo) return [h('p', { class: 'hint' }, 'У псевдоэлемента прокрутки нет.')];
    if (el.matches('.pp-cc-list-container')) return [h('p', { class: 'hint' }, 'У списка ботов свои режимы: лента, окно, сетка, кладка.'), h('button', { class: 'btn full', onclick: () => JP.bots('list') }, 'Настроить сетку ботов')];
    if (el.matches('.pp-cc-tags')) return [h('p', { class: 'hint' }, 'Теги лежат во вложенном ряду, листать нужно его.'), h('button', { class: 'btn full', onclick: () => JP.select({ site: '.pp-cc-tags > ul', i: d.i }) }, 'Выбрать «Ряд тегов»')];
    const base = c.peek(), o = { dir: '', h: Math.max(80, Math.round(el.getBoundingClientRect().height * .6)), snap: 'none', bar: 'thin', color: '#8a7fb0', fade: 0, ...(F.meta(rule(base)['--jp-scroll']) || {}) }, kids = [...el.children].filter(x => x.localName !== 'br').length > 1, grid = cs(el).display === 'grid', col = cs(el).gridAutoFlow.includes('column');
    const write = snap => live(c, () => { const s = JP.targetSel(d), m = map(), had = F.meta((m[s] || {})['--jp-scroll']); JP.put(s, { ...drop(F.SCROLL_PROPS), ...(had && had.dir === 'x' ? { display: '', 'flex-direction': '', 'flex-wrap': '' } : {}) }); JP.put(s + ' > *', { 'flex-shrink': '', 'scroll-snap-align': '' }); JP.put(s + '::-webkit-scrollbar', { display: '' }); if (o.dir) Object.entries(F.scroll(o, kids, grid && col)).forEach(([x, v]) => JP.put(s + x, v)); }, snap);
    const A = { get: f => o[f.p], isSet: () => false, reset() {}, set: (f, v) => { o[f.p] = f.t === 'range' ? parseFloat(v) || f.min : v; write('sc' + f.p); if (f.p === 'dir') redraw(); } };
    return [field({ l: 'Прокрутка', t: 'select', p: 'dir', o: [['', 'нет'], ['y', 'вертикальная'], ['x', 'горизонтальная']] }, A), ...(o.dir ? [o.dir === 'y' && field({ l: 'Высота окна', t: 'range', min: 40, max: 1200, step: 5, u: '', p: 'h' }, A), kids && field({ l: 'Остановка', t: 'select', p: 'snap', o: [['none', 'свободная'], ['proximity', 'мягко липнет'], ['mandatory', 'всегда по элементу']] }, A), field({ l: 'Полоса', t: 'select', p: 'bar', o: [['auto', 'обычная'], ['thin', 'тонкая'], ['none', 'скрыта']] }, A), field({ l: 'Цвет полосы', t: 'color', p: 'color' }, A), field({ l: 'Края тают', t: 'select', p: 'fade', o: [['0', 'нет'], ['1', 'да']] }, A), h('p', { class: 'hint' }, 'Проверить здесь: колесо над элементом, вбок — Shift + колесо.')] : [])].filter(Boolean);
  };

  /* ---------- код элемента ---------- */
  const inner = (ps, pad) => Object.entries(ps).map(([p, v]) => `${pad}${p}: ${v};`).join('\n');
  JP.elementCode = d => {
    const base = JP.peekBase(d), m = map(), L = JP.derived(m, base), own = m[base] ? inner(m[base], '') : '', used = L.map(([k]) => Object.values(m[k]).join(' ')).join(' ');
    return [own, ...L.filter(([k]) => k !== base).map(([k, l]) => `${l} {\n${inner(m[k], '  ')}\n}`), ...Object.entries(JP.S.keyframes).filter(([n]) => new RegExp(`(^|[\\s,])${n}([\\s,]|$)`).test(used)).map(([n, b]) => `@keyframes ${n} {${b}}`)].filter(Boolean).join('\n\n');
  };
  /* Применяет код к элементу. Возвращает список замечаний. */
  JP.applyElementCode = (d, text) => {
    const src = `&{\n${text}\n}`, p = JPCss.parse(src), notes = JPRules.lintCss(src, null).filter(i => i.level !== 'info').map(i => ({ line: Math.max(1, i.line - 1), msg: i.msg, level: i.level }));
    p.ats.filter(a => a.container).forEach(a => notes.push({ line: a.line - 1, level: 'risk', msg: 'Условия @media здесь не сохраняются: выберите экран в списке «Правки для»' }));
    live({ d }, base => {
      const m = map(); JP.derived(m, base).forEach(([k]) => delete m[k]);
      p.ats.forEach(a => { const n = /^@keyframes\s+([\w-]+)/.exec(a.prelude); if (n && !F.keyOf(n[1])) JP.S.keyframes[n[1]] = a.body; });
      p.rules.filter(r => !r.media).forEach(r => JPCss.splitSel(r.selector).forEach(s => {
        const L = r.decls.filter(x => x.value && (x.prop.startsWith('--') || CSS.supports(x.prop, x.value))); if (!L.length) return;
        const k = s.replace(/^\.pp-cc-wrapper:hover\s+&/, () => JP.compose(base, 'card')).replace(/&/g, () => base); JP.put(k, Object.fromEntries(L.map(x => [x.prop, x.value])));
      }));
    }, 'code' + JP.peekBase(d)); return notes;
  };
  G.code = c => {
    const { h, d } = c, t = h('textarea', { id: 'elcode', class: 'elcode', spellcheck: 'false', wrap: 'off', 'aria-label': 'CSS этого элемента', placeholder: 'background: linear-gradient(140deg, #ff59d3, #2b0f6b);\nborder-radius: 20px;' + (JP.area ? '' : '\n\n&:hover {\n  filter: brightness(1.2);\n}') }), msg = h('div', { class: 'elmsg' });
    t.value = JP.elementCode(d); const last = { v: t.value };
    let told; const go = () => { if (t.value === last.v) return; last.v = t.value; const N = JP.applyElementCode(d, t.value); c.fold(); /* строка ещё пишется: замечания после паузы */ clearTimeout(told); told = setTimeout(() => { msg.textContent = ''; N.slice(0, 6).forEach(n => msg.append(h('p', { class: 'lv-' + n.level }, `Строка ${n.line}: ${n.msg}`))); if (!N.length) msg.append(h('p', { class: 'hint' }, 'Применено.')); }, 500); };
    let w = 0; t.oninput = () => { if (!w) w = setTimeout(() => { w = 0; go(); }, 30); }; t.onblur = () => { clearTimeout(w); w = 0; go(); };
    t.onkeydown = e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); if (!document.execCommand('insertText', false, '  ')) { t.setRangeText('  ', t.selectionStart, t.selectionEnd, 'end'); t.oninput(); } } if (e.key === 'Escape') document.querySelector('#overlay').focus(); };
    const ins = (l, s) => h('button', { class: 'btn small', onclick: () => { const v = t.value.trimEnd(), at = s.indexOf('|'), b = (v ? v + (s[0] === '&' || s[0] === '@' || s[0] === '.' ? '\n\n' : '\n') : ''); t.value = b + s.replace('|', ''); t.focus(); t.setSelectionRange(b.length + at, b.length + at); t.oninput(); } }, l);
    const inCard = !!JP.elOf(d).closest('.pp-cc-wrapper');
    return { t, msg, set: () => { const v = JP.elementCode(d); if (v !== t.value) t.value = last.v = v; }, side: JP.area ? [h('p', { class: 'hint' }, 'Здесь видны ваши правки этого блока. Можно дописать свои свойства, они попадут в его тег.'), msg, h('div', { class: 'palette' }, ins('градиент', 'background-image: linear-gradient(140deg, |#ff59d3, #2b0f6b);'))] : [h('p', { class: 'hint' }, 'Пишите свойства без селектора. ', h('b', {}, '&'), ' — это сам элемент. Ползунки и код меняют одно и то же, !important добавится сам.'), msg, h('div', { class: 'palette' }, ins('градиент', 'background-image: linear-gradient(140deg, |#ff59d3, #2b0f6b);'), ins('наведение', '&:hover {\n  |\n}'), inCard && ins('навели на карточку', '.pp-cc-wrapper:hover & {\n  |\n}'), ins('::before', '&::before {\n  content: "|";\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n}'), ins('::after', '&::after {\n  content: "|";\n}'), ins('анимация', '@keyframes my-move {\n  50% { transform: |translateY(-6px); }\n}\n& {\n  animation: my-move 2s infinite;\n}'), ins('вложенные', '& > * {\n  |\n}')), h('button', { class: 'btn full', style: 'margin-top:10px', onclick: () => { go(); JP.play(/:hover/.test(t.value) && !/animation/.test(t.value) ? (/pp-cc-wrapper:hover/.test(t.value) ? 'card' : 'hover') : 'anim', 6); } }, '▶ Проиграть анимацию или наведение')] };
  };
})();
