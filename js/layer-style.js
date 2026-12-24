/* Стили слоя, как в Фотошопе: обводка, тени, свечение и градиент. Каждый эффект включается галочкой, набор копируется на другие элементы.
   Настройки лежат в пометках --jp-style (блок) и --jp-style-t (буквы), на страницу попадают обычные box-shadow, text-shadow и градиент. */
(function () {
  const F = JPFx, C = JPFlat, { UI } = JP, rule = s => (s && JP.S.visual[UI.scope][s]) || {};
  const cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  /* вид: [название, начальные значения, ползунки [ключ, подпись, от, до]] */
  const BOX = {
    stroke: ['Обводка', { w: 2, at: 'out', c: '#ffffff', a: 1 }, [['w', 'Толщина', 1, 40]]],
    drop: ['Тень', { x: 0, y: 8, b: 24, s: 0, c: '#000000', a: .5 }, [['x', 'Вбок', -60, 60], ['y', 'Вниз', -60, 60], ['b', 'Мягкость', 0, 100], ['s', 'Разрастание', -30, 60]]],
    inner: ['Внутренняя тень', { x: 0, y: 4, b: 14, s: 0, c: '#000000', a: .6 }, [['x', 'Вбок', -60, 60], ['y', 'Вниз', -60, 60], ['b', 'Мягкость', 0, 100], ['s', 'Стягивание', -30, 60]]],
    glow: ['Свечение', { b: 24, s: 2, c: '#ff8a5c', a: .8 }, [['b', 'Размер', 1, 120], ['s', 'Плотность', 0, 40]]],
    iglow: ['Внутреннее свечение', { b: 24, s: 0, c: '#ffd9a0', a: .6 }, [['b', 'Размер', 1, 120], ['s', 'Плотность', 0, 40]]],
    grad: ['Наложение градиента', { g: { type: 'linear', angle: 140, stops: [{ hex: '#ff59d3', a: 1, pos: 0 }, { hex: '#2b0f6b', a: 1, pos: 100 }] }, a: .7, m: 'normal' }, []]
  };
  const TXT = {
    stroke: ['Обводка', { w: 1, c: '#000000', a: 1 }, [['w', 'Толщина', 1, 12]]],
    drop: ['Тень', { x: 2, y: 2, b: 4, c: '#000000', a: .7 }, [['x', 'Вбок', -30, 30], ['y', 'Вниз', -30, 30], ['b', 'Мягкость', 0, 40]]],
    glow: ['Свечение', { b: 12, c: '#ff8a5c', a: .9 }, [['b', 'Размер', 1, 60]]],
    grad: ['Наложение градиента', { g: { type: 'linear', angle: 90, stops: [{ hex: '#ffd36b', a: 1, pos: 0 }, { hex: '#ff5e9c', a: 1, pos: 100 }] }, a: 1 }, []]
  };
  const BLEND = [['normal', 'обычное'], ['multiply', 'умножение'], ['screen', 'осветление'], ['overlay', 'перекрытие'], ['soft-light', 'мягкий свет'], ['hard-light', 'жёсткий свет'], ['color-dodge', 'осветление основы'], ['color-burn', 'затемнение основы'], ['difference', 'разница'], ['hue', 'цветовой тон'], ['color', 'цветность'], ['luminosity', 'яркость']];
  const KEY = { b: '--jp-style', t: '--jp-style-t' }, clone = o => JSON.parse(JSON.stringify(o)), num = v => +(+v).toFixed(2);

  /* ---------- запись и чтение пометки ---------- */
  const pack = L => `"${L.map(e => [e.k, e.on ? 1 : 0, ...Object.entries(e.v).map(([k, v]) => `${k}=${k === 'g' ? [v.type, v.angle, ...v.stops.map(s => `${s.hex}~${s.a}~${s.pos}`)].join('/') : v}`)].join(',')).join('|')}"`;
  const unpack = (s, T) => (s || '').replace(/^"|"$/g, '').split('|').filter(Boolean).map(t => {
    const [k, on, ...r] = t.split(','); if (!T[k]) return null; const v = clone(T[k][1]);
    r.forEach(p => { const i = p.indexOf('='), n = p.slice(0, i), x = p.slice(i + 1); if (n === 'g') { const [type, angle, ...st] = x.split('/'); v.g = { type, angle: +angle, stops: st.map(q => { const [hex, a, pos] = q.split('~'); return { hex, a: +a, pos: +pos }; }) }; } else if (n === 'base') v.base = +x; else if (n in v) v[n] = typeof v[n] === 'number' ? +x : x; }); return { k, on: on === '1', v };
  }).filter(Boolean);

  /* ---------- сборка CSS ---------- */
  const col = v => { const c = C.read(v.c) || { r: 0, g: 0, b: 0 }; return `rgba(${c.r}, ${c.g}, ${c.b}, ${num(v.a)})`; };
  const ORDER = ['stroke', 'iglow', 'inner', 'drop', 'glow'], live = (L, k) => L.filter(e => e.on && e.k === k);
  const box = L => ORDER.flatMap(k => live(L, k).flatMap(({ v }) => {
    const c = col(v); if (k === 'stroke') { const half = num(v.w / 2); return v.at === 'in' ? [`inset 0 0 0 ${v.w}px ${c}`] : v.at === 'mid' ? [`0 0 0 ${half}px ${c}`, `inset 0 0 0 ${half}px ${c}`] : [`0 0 0 ${v.w}px ${c}`]; }
    return k === 'drop' ? [`${v.x}px ${v.y}px ${v.b}px ${v.s}px ${c}`] : k === 'inner' ? [`inset ${v.x}px ${v.y}px ${v.b}px ${v.s}px ${c}`] : k === 'glow' ? [`0 0 ${v.b}px ${v.s}px ${c}`] : [`inset 0 0 ${v.b}px ${v.s}px ${c}`];
  })).join(', ');
  const grad = v => F.makeGrad({ ...v.g, stops: v.g.stops.map(s => ({ ...s, a: num(s.a * v.a) })) });
  const same = (a, b) => (a || '').replace(/\s+/g, '') === (b || '').replace(/\s+/g, '');

  /* Готовая тень превращается обратно в эффекты: так видно и тени сайта, и вписанные кодом */
  const fromBox = s => !s || s === 'none' ? [] : JPCss.splitSel(s).map(t => {
    const m = /(rgba?\([^)]*\)|#[0-9a-f]{3,8}|color\([^)]*\))/i.exec(t), q = m && C.read(m[0]), n = t.replace(m ? m[0] : '', '').match(/-?[\d.]+(?=px|\s|$)/g); if (!q || !n || !q.a) return null;
    const [x, y, b = 0, sp = 0] = n.map(Number), ins = /inset/.test(t), z = { c: C.hexOf(q), a: num(q.a) };
    if (!x && !y && !b && sp > 0) return { k: 'stroke', on: true, v: { w: sp, at: ins ? 'in' : 'out', ...z } }; if (!x && !y && b) return { k: ins ? 'iglow' : 'glow', on: true, v: { b, s: sp, ...z } };
    return { k: ins ? 'inner' : 'drop', on: true, v: { x, y, b, s: sp, ...z } };
  }).filter(Boolean);
  const fromText = s => fromBox(s).map(e => { const k = e.k === 'glow' ? 'glow' : 'drop', v = { ...clone(TXT[k][1]), c: e.v.c, a: e.v.a, b: e.v.b || 0 }; if (k === 'drop') { v.x = e.v.x || 0; v.y = e.v.y || 0; } return { k, on: true, v }; });

  /* Градиент стоит первым слоем в background-image, всё остальное под ним */
  const layers = s => !s || s === 'none' ? [] : JPCss.splitSel(s).map(x => x.trim());
  const freshGrad = (e, r) => { const top = layers(r['background-image'])[0]; if (!top) return false; if (same(top, grad(e.v))) return true; const g = F.readGrad(top); if (!g || g.type !== e.v.g.type || g.stops.length !== e.v.g.stops.length) return false; g.many = undefined; e.v.g = { type: g.type, angle: g.angle, stops: g.stops.map((s, i) => ({ hex: s.hex, a: e.v.a ? Math.min(1, num(s.a / e.v.a)) : e.v.g.stops[i].a, pos: s.pos })) }; return true; };

  function read(key, el, pse, w) {
    const r = rule(key), T = w === 't' ? TXT : BOX, own = r[KEY[w]] !== undefined, L = own ? unpack(r[KEY[w]], T) : []; const P = w === 't' ? 'text-shadow' : 'box-shadow', back = w === 't' ? fromText : fromBox, make = w === 't' ? txt : box;
    if (!own) L.push(...back(cs(el, pse).getPropertyValue(P))); else if (!same(make(L), (r[P] || '').replace(/^none$/, ''))) { const now = back(r[P] === undefined ? '' : cs(el, pse).getPropertyValue(P)); L.filter(e => e.on && e.k !== 'grad' && !(w === 't' && e.k === 'stroke')).forEach(e => L.splice(L.indexOf(e), 1)); L.push(...now); }
    L.forEach(e => { if (e.k === 'grad' && e.on && !freshGrad(e, r)) e.on = false; }); return L;
  }
  const txt = L => ['drop', 'glow'].flatMap(k => live(L, k).map(({ v }) => k === 'drop' ? `${v.x}px ${v.y}px ${v.b}px ${col(v)}` : `0 0 ${v.b}px ${col(v)}`)).join(', ');

  /* Пишет набор в правило. was — что стояло до правки: по нему снимается прежний градиент */
  function write(key, el, pse, w, L, was) {
    const r = rule(key), o = { [KEY[w]]: L.length ? pack(L) : '' }, g = live(L, 'grad')[0], old = live(was, 'grad')[0], P = w === 't' ? 'text-shadow' : 'box-shadow', v = g && w === 't' ? '' : (w === 't' ? txt : box)(L);
    o[P] = v; let base = r['background-image'];
    const rest = () => layers(r['background-image']).slice(1).filter(x => x !== 'none').join(', '); if (old) base = old.v.base ? '' : rest();
    let under = ''; if (g) { under = base; if (!under || under === 'none') { const now = old && old.v.base ? rest() : old ? '' : cs(el, pse).backgroundImage; under = now === 'none' ? '' : now; if (under) g.v.base = 1; else delete g.v.base; } else delete g.v.base; o['background-image'] = grad(g.v) + (under ? ', ' + under : w === 't' ? ', none' : ''); o[KEY[w]] = pack(L); }
    else if (old) o['background-image'] = base || '';
    if (w === 'b') { if (g || old) o['background-blend-mode'] = g && g.v.m !== 'normal' ? g.v.m + ', normal' : ''; }
    else {
      const s = live(L, 'stroke')[0], q = s && !g; if (s || live(was, 'stroke')[0] || r['-webkit-text-stroke']) { o['-webkit-text-stroke'] = q ? `${s.v.w * 2}px ${col(s.v)}` : ''; o['paint-order'] = q ? 'stroke fill' : ''; }
      if (g || old) { /* нижний слой держит фон блока, верхний виден только в буквах */ const cl = g ? 'text' + ', border-box'.repeat(Math.max(1, layers(under).length)) : ''; o['-webkit-background-clip'] = cl; o['background-clip'] = cl; o['-webkit-text-fill-color'] = g ? 'transparent' : ''; }
    }
    JP.put(key, o);
    /* Тень сайта выключили галочкой: пустое значение вернуло бы её */
    if (!v) { JP.render(); if (cs(el, pse).getPropertyValue(P) !== 'none') JP.put(key, { [P]: 'none' }); }
  }
  /* Один градиент на элемент: у блока и у букв общий background-image */
  const dropGrad = (key, el, pse, w) => { const L = read(key, el, pse, w); if (!live(L, 'grad').length) return; const was = clone(L); L.forEach(e => { if (e.k === 'grad') e.on = false; }); write(key, el, pse, w, L, was); JP.render(); };

  /* ---------- размытия ----------
     Пишутся прямо в filter и backdrop-filter. Остальное, что там стоит (яркость, насыщенность), остаётся на месте */
  const BLUR = { filter: ['Размытие', 6, 40], 'backdrop-filter': ['Размытие фона', 12, 60] }, RB = /blur\(\s*([\d.]+)[a-z]*\s*\)/;
  const rawOf = (key, el, pse, p) => { const v = rule(key)[p]; return v !== undefined ? v : cs(el, pse).getPropertyValue(p); }, blurOf = v => +(RB.exec(v || '') || [])[1] || 0;
  const setBlur = (key, el, pse, p, n) => {
    const rest = rawOf(key, el, pse, p).replace(RB, '').replace(/^\s*none\s*$/, '').trim(), v = [rest, n && `blur(${n}px)`].filter(Boolean).join(' '); JP.put(key, { [p]: v });
    /* Размытие самого шаблона выключили: пустое значение вернуло бы его */
    if (!v) { JP.render(); if (blurOf(cs(el, pse).getPropertyValue(p))) JP.put(key, { [p]: 'none' }); }
  };

  /* ---------- раздел справа ---------- */
  let what = 'b', opened = '', gwhat = '', gsel = '';
  const letters = el => !!el.textContent.trim() && !/^(img|svg|input|video|iframe)$/.test(el.localName);
  JP.groups.style = c => kit(c);
  /* Градиент живёт в «Заливке»: для фона и для букв. Он считается тем же набором, поэтому копируется вместе со стилем */
  JP.groups.fill = c => {
    const id = JSON.stringify(c.d); if (gsel !== id) { gsel = id; gwhat = ''; }
    const can = !JP.pseudo && letters(c.el), inText = can && c.peek() && live(read(c.peek(), c.el, '', 't'), 'grad').length; return kit(c, can && (gwhat || (inText ? 't' : 'b')) || 'b');
  };
  function kit(c, fill) {
    const { h, field, el, peek, d } = c, pse = JP.pseudo, can = !pse && letters(el), w = fill || (can ? what : 'b'), T = w === 't' ? TXT : BOX, L = read(peek(), el, pse, w), redraw = () => JP.emit('redraw'), comp = cs(el, pse), pic = /^(img|video|iframe)$/.test(el.localName) && w === 'b';
    const save = (fn, snap) => { const was = clone(L); JP.snap(snap); fn(); const key = JP.targetSel(d); if (live(L, 'grad').length && can) dropGrad(key, JP.elOf(d), pse, w === 'b' ? 't' : 'b'); write(key, JP.elOf(d), pse, w, L, was); JP.refresh(); };
    const api = (e, k, id) => ({ get: () => k === 'a' ? Math.round(e.v.a * 100) : k === 'c' ? C.write({ ...C.read(e.v.c), a: e.v.a }) : e.v[k], isSet: () => false, reset() {}, set: (f, v) => save(() => { if (k === 'c') { const q = C.read(v); if (!q) return; e.v.c = C.hexOf(q); e.v.a = q.a; } else if (k === 'a') e.v.a = Math.max(0, Math.min(1, (+v || 0) / 100)); else e.v[k] = typeof e.v[k] === 'number' ? +v || 0 : v; paint(); }, 'ls' + id + k) });
    let paint = () => {}; const letterGrad = w === 't' && live(L, 'grad').length > 0;
    const more = (e, id) => {
      const R = (k, l, min, max) => field({ l, t: 'range', min, max, u: '', p: 'ls' + k }, api(e, k, id)), out = T[e.k][2].map(q => R(...q));
      if (e.k === 'stroke' && w === 'b') out.push(field({ l: 'Где', t: 'seg', o: [['out', 'Снаружи'], ['mid', 'По краю'], ['in', 'Внутри']] }, api(e, 'at', id)));
      if (e.v.c) out.push(field({ l: 'Цвет', t: 'color', p: 'lsc' }, api(e, 'c', id)));
      if (fill) {
        const g = e.v.g, bar = h('div', { class: 'gbar', style: `--g:${F.makeGrad({ ...g, type: 'linear', angle: 90 })}` }), upd = k => { bar.style.setProperty('--g', F.makeGrad({ ...g, type: 'linear', angle: 90 })); save(paint, 'ls' + id + k); };
        
        if (g.type !== 'radial') out.push(field({ l: 'Угол', t: 'range', min: 0, max: 360, u: '', p: 'ang' }, { get: () => g.angle, isSet: () => false, reset() {}, set: (f, v) => { save(() => { g.angle = +v || 0; paint(); }, 'ls' + id + 'g'); } }));
        out.push(bar, ...g.stops.map((s, i) => { const q = h('input', { type: 'color', value: s.hex, 'aria-label': `Цвет ${i + 1}` }), a = h('input', { type: 'range', min: 0, max: 1, step: .01, value: s.a, title: 'Непрозрачность', 'aria-label': `Непрозрачность цвета ${i + 1}` }), p = h('input', { type: 'number', min: 0, max: 100, value: s.pos, title: 'Место, %', 'aria-label': `Место цвета ${i + 1}, %` }), on = (x, k, f) => { x.oninput = () => { save(() => { f(); paint(); }, 'ls' + id + k + i); bar.style.setProperty('--g', F.makeGrad({ ...e.v.g, type: 'linear', angle: 90 })); }; }; q.jpA = s.a; on(q, 'c', () => { cur(i).hex = q.value; cur(i).a = a.value = q.jpA; }); on(a, 'a', () => { cur(i).a = q.jpA = +a.value; }); on(p, 'p', () => { cur(i).pos = Math.max(0, Math.min(100, +p.value || 0)); }); return h('div', { class: 'gstop' }, q, a, p, h('button', { class: 'mini', disabled: g.stops.length < 3, title: 'Убрать цвет', 'aria-label': 'Убрать цвет', onclick: () => { save(() => cur().splice(i, 1)); redraw(); } }, '×')); }),
          h('div', { class: 'palette' }, h('button', { class: 'btn small', onclick: () => { save(() => { const S = cur(), a = S[S.length - 2], b = S[S.length - 1]; S.splice(S.length - 1, 0, { ...b, pos: Math.round((a.pos + b.pos) / 2) }); }); redraw(); } }, '+ цвет'), h('button', { class: 'btn small', onclick: () => { save(() => { e.v.g.stops = cur().map(s => ({ ...s, pos: 100 - s.pos })).reverse(); }); redraw(); } }, 'Развернуть')));
        if (w === 'b') out.push(field({ l: 'Смешать', title: 'Как градиент смешивается с фоном под ним', t: 'select', p: 'lsm', o: BLEND }, api(e, 'm', id)));
      }
      out.push(R('a', fill ? 'Сила, %' : 'Видимость, %', 0, 100)); out.slice(-2).forEach(r => { if (e.v.c && r.addEventListener) r.addEventListener('change', () => setTimeout(redraw)); }); return fill ? out : h('div', { class: 'lsf' }, out);
      function cur(i) { const S = e.v.g.stops; return i === undefined ? S : S[i]; }
    };
    if (fill) {
      const to = can && h('div', { class: 'field' }, h('label', {}, 'Градиент на'), h('div', { class: 'segm', role: 'group', 'aria-label': 'Градиент на' }, [['b', 'Фоне'], ['t', 'Буквах']].map(([v, t]) => h('button', { 'aria-pressed': v === w, onclick: () => { gwhat = v; redraw(); } }, t))));
      const e = live(L, 'grad')[0]; if (!e && w === 'b' && F.readGrad(comp.backgroundImage) && !(can && live(read(peek(), el, pse, 't'), 'grad').length)) return [to, JP.groups.gradient(c)];
      if (pic) return [h('p', { class: 'hint' }, 'Поверх самой картинки градиент не виден. Включите его у блока вокруг неё.')];
      const pick = v => { save(() => { const x = L.find(q => q.k === 'grad') || (L.push({ k: 'grad', on: false, v: clone(T.grad[1]) }), L[L.length - 1]); if (!x.on && w === 'b') x.v.a = 1; x.on = !!v; if (v) x.v.g.type = v; }); redraw(); };
      return [to, h('div', { class: 'field' }, h('label', {}, 'Градиент'), h('div', { class: 'segm', role: 'group', 'aria-label': 'Градиент' }, [['', 'Нет'], ['linear', 'Линия'], ['radial', 'Центр'], ['conic', 'Круг']].map(([v, t]) => h('button', { 'aria-pressed': v === (e ? e.v.g.type : ''), onclick: () => pick(v) }, t)))), e && more(e, w + 'grad')];
    }
    const swatch = e => `linear-gradient(${col(e.v)} 0 0)`;
    const rows = Object.keys(T).filter(k => k !== 'grad').flatMap(k => {
      const mine = L.filter(e => e.k === k), ghost = !mine.length; if (ghost) mine.push({ k, on: false, v: clone(T[k][1]) });
      return mine.map((e, i) => {
        const id = w + k + i, no = pic && /^(inner|iglow)$/.test(k) || letterGrad, name = T[k][0] + (mine.length > 1 ? ' ' + (i + 1) : ''), on = e.on && !no, sw = h('i', { class: 'lsw', style: `--g:${swatch(e)}` }), open = on && opened === id;
        const add = () => { if (!L.includes(e)) L.push(e); };
        const ch = h('input', { type: 'checkbox', checked: on, disabled: no, 'aria-label': 'Включить: ' + name }); ch.onchange = () => { save(() => { add(); e.on = ch.checked; }); opened = ch.checked ? id : opened === id ? '' : opened; redraw(); };
        const row = h('div', { class: 'lsr' + (on ? ' on' : '') + (no ? ' no' : '') }, ch, h('button', { class: 'lsn', 'aria-expanded': open, disabled: no, onclick: () => { if (!e.on) { save(() => { add(); e.on = true; }); opened = id; } else opened = open ? '' : id; redraw(); } }, h('span', {}, name), on && sw),
          on && !(w === 't' && k === 'stroke') && h('button', { class: 'mini', title: 'Ещё такой же', 'aria-label': 'Ещё такой же: ' + name, onclick: () => { save(() => { L.splice(L.indexOf(e) + 1, 0, clone(e)); }); opened = w + k + (i + 1); redraw(); } }, '+'), !ghost && mine.length > 1 && h('button', { class: 'mini', title: 'Убрать', 'aria-label': 'Убрать: ' + name, onclick: () => { save(() => { L.splice(L.indexOf(e), 1); }); opened = ''; redraw(); } }, '×'));
        if (open) { const prev = paint; paint = () => { prev(); sw.style.setProperty('--g', swatch(e)); }; } return [row, open && more(e, id)];
      });
    });
    /* «Размыться» под курсором настраивается в «Движении» своей строкой, вторая ручка к тому же значению только путала бы */
    const soft = w !== 'b' ? [] : Object.keys(BLUR).filter(p => p === 'filter' ? !/\bblur /.test(rule(peek())['--jp-hover'] || '') : !pic), blurs = {};
    soft.forEach(p => {
      const [name, def, max] = BLUR[p], n = blurs[p] = blurOf(rawOf(peek(), el, pse, p)), on = n > 0, open = on && opened === p, val = h('span', { class: 'lsv' }, n + ' px');
      const put = (v, snap) => { JP.snap(snap); const key = JP.targetSel(d); setBlur(key, JP.elOf(d), pse, p, v); JP.refresh(); };
      const ch = h('input', { type: 'checkbox', checked: on, 'aria-label': 'Включить: ' + name }); ch.onchange = () => { put(ch.checked ? def : 0); opened = ch.checked ? p : opened === p ? '' : opened; redraw(); };
      rows.push([h('div', { class: 'lsr' + (on ? ' on' : '') }, ch, h('button', { class: 'lsn', 'aria-expanded': open, onclick: () => { if (!on) { put(def); opened = p; } else opened = open ? '' : p; redraw(); } }, h('span', {}, name), on && val)),
        open && h('div', { class: 'lsf' }, field({ l: 'Сила, px', t: 'range', min: 0, max, u: '', p: 'lsb' + p }, { get: () => blurOf(rawOf(peek(), JP.elOf(d), pse, p)), isSet: () => false, reset() {}, set: (f, v) => { const x = Math.max(0, +v || 0); put(x, 'lsb' + p); val.textContent = x + ' px'; } }))]);
    });
    const deaf = blurs['backdrop-filter'] > 0 && (() => { const L = !pse && Object.entries(JP.LAYERS).find(([q]) => el.matches(q)), E = [el, ...(L ? L[1].slice(0, 3).map(q => el.querySelector(q)) : [])].filter(e => e && cs(e).display !== 'none' && +cs(e).opacity > .98); return E.some(e => { const q = C.read(cs(e, e === el ? pse : null).backgroundColor); return q && q.a > .98; }); })();
    const cut = w === 'b' && (comp.clipPath !== 'none' || comp.maskImage && comp.maskImage !== 'none') && ['stroke', 'drop', 'glow'].some(k => live(L, k).length), any = L.some(e => e.on && e.k !== 'grad') || Object.values(blurs).some(Boolean);
    return [can && h('div', { class: 'segm lsw2', role: 'group', 'aria-label': 'К чему применить' }, [['b', 'Блок'], ['t', 'Сами буквы']].map(([v, t]) => h('button', { 'aria-pressed': v === w, onclick: () => { what = v; opened = ''; redraw(); } }, t))), h('div', { class: 'lsl' }, rows),
      pic && h('p', { class: 'hint' }, 'Внутренние эффекты браузер не рисует поверх самой картинки. Их можно включить у блока вокруг неё.'), letterGrad && h('p', { class: 'hint' }, 'На буквах включён градиент (раздел «Заливка»). Вместе с ним эти эффекты не работают: тень браузер нарисовал бы поверх него.'), deaf && h('p', { class: 'hint' }, 'Цвет фона здесь непрозрачный, поэтому размытия за ним не видно. Сделайте его полупрозрачным в «Заливке».'), cut && h('p', { class: 'hint' }, 'Форма обрезает всё, что снаружи: тень и свечение видны только внутри выреза.'),
      any && h('div', { class: 'palette lsb' }, h('button', { class: 'btn small', onclick: () => { save(() => { L.forEach(e => { if (e.k !== 'grad') e.on = false; }); const key = JP.targetSel(d); Object.keys(blurs).forEach(p => { if (blurs[p]) setBlur(key, JP.elOf(d), pse, p, 0); }); }); opened = ''; redraw(); } }, 'Выключить всё'))];
  };
  /* Заменили картинку фона: включённый градиент остаётся поверх */
  JP.keepGrad = (c, fn) => { const k = c.peek(), L = k ? read(k, c.el, JP.pseudo, 'b') : [], e = live(L, 'grad')[0]; fn(); if (!e) return; const off = clone(L); off.forEach(x => { x.on = x.k !== 'grad' && x.on; }); delete e.v.base; write(JP.targetSel(c.d), JP.elOf(c.d), JP.pseudo, 'b', L, off); JP.refresh(); };
  JP.hasGrad = (key, el) => !!key && ['b', 't'].some(w => rule(key)[KEY[w]] && live(read(key, el, JP.pseudo, w), 'grad').length);

  /* ---------- копирование вида ----------
     Вид — всё, что навертели на элемент: фон, градиент, рамка, углы, тени, прозрачность, форма, цвет и шрифт букв. Размер, место и текст не трогаются */
  const SHAPE = ['clip-path', '-webkit-mask', 'mask', '--jp-shape', '--jp-path'], SIDES = ['top', 'right', 'bottom', 'left'], RAD = ['top-left', 'top-right', 'bottom-right', 'bottom-left'], isPic = el => /^(img|video|iframe)$/.test(el.localName);
  const list = v => JPCss.splitSel(v || '').map(x => x.trim()), one = L => L.every(x => x === L[0]) ? L[0] : L.join(' ');
  const clear = v => { const q = C.read(v); return !q || !q.a; };
  /* Слои фона одного элемента: картинка и её размер, место, повтор. skip — сколько верхних принадлежит градиенту из набора */
  const bgOf = (el, pse, skip) => { const c = cs(el, pse), im = list(c.backgroundImage), at = (p, i) => { const L = list(c[p]); return L[i % L.length]; }; return { color: c.backgroundColor, L: im.map((x, i) => ({ image: x, size: at('backgroundSize', i), position: at('backgroundPosition', i), repeat: at('backgroundRepeat', i) })).slice(skip || 0).filter(x => x.image !== 'none') }; };
  const bgCss = b => ({ 'background-color': b.color, 'background-image': b.L.map(x => x.image).join(', ') || 'none', ...Object.fromEntries(['size', 'position', 'repeat'].map(p => ['background-' + p, b.L.map(x => x[p]).join(', ')])) });
  /* У карточки и блока профиля видимый фон лежит отдельными слоями внутри: второй — подложка, третий — плёнка поверх */
  const layered = el => { const k = !JP.pseudo && Object.keys(JP.LAYERS).find(q => el.matches(q)); return k ? JP.LAYERS[k] : null; };
  const seen = e => e && cs(e).display !== 'none' && +cs(e).opacity > 0;
  function look(el, pse, L, T) {
    const c = cs(el, pse), r = {}, pic = isPic(el) && !pse, own = live(L, 'grad').length || live(T, 'grad').length ? 1 : 0, lay = layered(el);
    let bg = pic ? null : bgOf(el, pse, own); if (lay) { const [, two, film] = lay.map(q => el.querySelector(q)); [two, film].forEach(e => { if (!seen(e)) return; const b = bgOf(e); bg = { color: clear(b.color) ? bg.color : b.color, L: b.L.concat(bg.L) }; }); }
    const w = SIDES.map(q => c.getPropertyValue(`border-${q}-width`)), st = SIDES.map(q => c.getPropertyValue(`border-${q}-style`)), co = SIDES.map(q => c.getPropertyValue(`border-${q}-color`));
    Object.assign(r, { 'border-width': one(w), 'border-style': one(st), 'border-color': one(co), opacity: c.opacity, filter: c.filter, 'backdrop-filter': c.backdropFilter || 'none' });
    const src = rule(JP.state || pse ? JP.compose(JP.peekBase(JP.sel[0]), JP.state, pse) : JP.peekBase(JP.sel[0])), shape = Object.fromEntries(SHAPE.filter(p => src[p]).map(p => [p, src[p]]));
    return { bg, box: r, rad: RAD.map(q => c.getPropertyValue(`border-${q}-radius`)), shape, text: letters(el) && !pse ? { color: c.color, 'font-family': c.fontFamily } : null };
  }
  /* Кладёт фон, рамку, углы и буквы. Возвращает true, если градиент уже вошёл в фон слоя */
  function wear(d, key, el, clip, L) {
    const pse = JP.pseudo, pic = isPic(el) && !pse, c = cs(el, pse), k = clip.look, lay = layered(el), o = {}; let inBg = false;
    Object.entries(k.box).forEach(([p, v]) => { if (p === 'opacity' || p === 'filter' || p === 'backdrop-filter' ? c.getPropertyValue(p) !== v : true) o[p] = v; });
    if (k.text && !pse && letters(el)) Object.entries(k.text).forEach(([p, v]) => { if (c.getPropertyValue(p) !== v) o[p] = v; });
    const mine = rule(key); if (Object.keys(k.shape).length || mine['--jp-shape'] || mine['--jp-path']) SHAPE.forEach(p => { o[p] = k.shape[p] || ''; });
    if (k.bg && !pic) {
      if (lay) { const at = q => JP.target ? `${JP.target} ${q}` : q, g = live(L, 'grad')[0], b = g ? { color: k.bg.color, L: [{ image: grad(g.v), size: 'auto', position: '0% 0%', repeat: 'repeat' }, ...k.bg.L] } : k.bg; inBg = !!g; JP.put(at(lay[1]), bgCss(b)); JP.put(at(lay[2]), { 'background-color': 'transparent', 'background-image': 'none' }); Object.assign(o, { 'background-color': 'transparent', 'background-image': 'none' }); }
      else Object.assign(o, bgCss(k.bg));
    }
    JP.put(key, o);
    if (k.rad.some(x => /[% ]/.test(x))) { const P = k.rad.map(x => x.split(' ')); JP.putRadius(d, [0, 0, 0, 0]); JP.put(key, { 'border-radius': `${one(P.map(x => x[0]))} / ${one(P.map(x => x[1] || x[0]))}` }); } else JP.putRadius(d, k.rad.map(x => Math.round(parseFloat(x)) || 0));
    JP.render(); return inBg;
  }
  JP.look = {
    copy(d) {
      const el = JP.elOf(d), k = JP.peekBase(d), b = clone(read(k, el, '', 'b')), t = letters(el) ? clone(read(k, el, '', 't')) : []; return { b, t, look: look(el, '', b, t) };
    },
    paste(d, clip) {
        const key = JP.targetSel(d), p = JP.pseudo;
        ['b', 't'].forEach(w => { if (w === 'b' || !p && letters(JP.elOf(d))) dropGrad(key, JP.elOf(d), w === 'b' ? p : '', w); });
        const flat = wear(d, key, JP.elOf(d), clip, clip.b);
        ['b', 't'].forEach(w => { const q = w === 'b' ? p : '', now = JP.elOf(d); if (w === 't' && (p || !letters(now))) return; const was = read(key, now, q, w), L = clone(clip[w]); L.forEach(e => { delete e.v.base; if (w === 'b' && (flat && e.k === 'grad' || isPic(now) && /^(inner|iglow|grad)$/.test(e.k))) e.on = false; }); if (L.length || was.some(e => e.on)) write(key, now, q, w, L, was); JP.render(); });
    }
  };
  document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || !e.altKey || e.code !== 'KeyC' && e.code !== 'KeyV' || UI.mode !== 'edit' || !JP.sel.length || document.querySelector('dialog[open]')) return; const t = e.target; if (t.isContentEditable || t.matches && t.matches('textarea,input[type=text],input[type=number]')) return; e.preventDefault(); if (e.code === 'KeyC') { JP.act.copyStyle(); JP.emit('redraw'); } else JP.act.pasteStyle(); });
})();
