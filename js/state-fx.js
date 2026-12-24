/* Эффекты элемента: в обычном виде, при наведении, нажатии и в других состояниях. Их можно включить сколько угодно сразу.
   Каждый эффект добавляет свою часть в transform, filter или box-shadow и не стирает чужие: ни соседние эффекты, ни то, что задано в обычном виде.
   Включённые эффекты, их сила и цвет записаны в пометке --jp-hover: «lift 6, glow 22 #ff8800».
   Любой эффект можно оживить: тогда он уходит в @keyframes jpx-…, а настройки лежат в --jp-fxa: «loop 1.5 0 ease-in-out|lift:0:20:80» (повтор, секунды, задержка, характер | эффект: сила в начале: начало и конец в процентах круга). */
(function () {
  const { UI } = JP, F = JPFx, n = v => String(+(+v).toFixed(3));
  /* ключ: [название, свойство, что меняет ползунок, от, до, обычное, (v, цвет) => часть значения, объём?, цвет по умолчанию] */
  const FX = {
    lift: ['Приподняться', 'transform', 'Вверх, px', 1, 60, 6, v => `translateY(${n(-v)}px)`],
    side: ['Сдвинуться вбок', 'transform', 'Вбок, px', -80, 80, 8, v => `translateX(${n(v)}px)`],
    grow: ['Увеличиться', 'transform', 'Больше на, %', 1, 80, 5, v => `scale(${n(1 + v / 100)})`],
    shrink: ['Сжаться', 'transform', 'Меньше на, %', 1, 60, 4, v => `scale(${n(1 - v / 100)})`],
    tilt: ['Наклониться', 'transform', 'Наклон, °', -45, 45, -2, v => `rotate(${n(v)}deg)`],
    turn: ['Повернуться в объёме', 'transform', 'Поворот, °', -80, 80, 10, v => `rotateY(${n(v)}deg)`, 1],
    nod: ['Откинуться назад', 'transform', 'Откинуть, °', -80, 80, 12, v => `rotateX(${n(v)}deg)`, 1],
    skew: ['Скоситься', 'transform', 'Скос, °', -40, 40, -6, v => `skewX(${n(v)}deg)`],
    light: ['Стать ярче', 'filter', 'Ярче на, %', 5, 150, 25, v => `brightness(${n(1 + v / 100)})`],
    dim: ['Потемнеть', 'filter', 'Темнее на, %', 5, 95, 30, v => `brightness(${n(1 - v / 100)})`],
    sat: ['Стать сочнее', 'filter', 'Сочнее на, %', 10, 200, 60, v => `saturate(${n(1 + v / 100)})`],
    gray: ['Обесцветиться', 'filter', 'Без цвета, %', 5, 100, 100, v => `grayscale(${n(v / 100)})`],
    sepia: ['Пожелтеть', 'filter', 'Желтизна, %', 5, 100, 60, v => `sepia(${n(v / 100)})`],
    hue: ['Сменить оттенок', 'filter', 'Оттенок, °', -180, 180, 60, v => `hue-rotate(${n(v)}deg)`],
    blur: ['Размыться', 'filter', 'Размытие, px', 1, 30, 4, v => `blur(${n(v)}px)`],
    aura: ['Ореол по контуру', 'filter', 'Ореол, px', 2, 60, 12, (v, c) => `drop-shadow(0px 0px ${n(v)}px ${c || 'currentColor'})`, 0, 'currentColor'],
    shade: ['Отбросить тень', 'box-shadow', 'Тень, px', 4, 90, 30, (v, c) => `0 ${Math.round(v * .47)}px ${n(v)}px -${Math.round(v / 3)}px ${c || 'rgba(0, 0, 0, 0.7)'}`, 0, '#000000b3'],
    glow: ['Засветиться', 'box-shadow', 'Свет, px', 2, 100, 22, (v, c) => `0 0 ${n(v)}px ${c || 'currentColor'}`, 0, 'currentColor'],
    inner: ['Тень внутрь', 'box-shadow', 'Внутрь, px', 2, 80, 10, (v, c) => `inset 0 ${Math.round(v * .3)}px ${n(v)}px ${c || 'rgba(0, 0, 0, 0.55)'}`, 0, '#0000008c']
  };
  const GROUPS = [['Движение', 'transform'], ['Цвет', 'filter'], ['Свет и тень', 'box-shadow']], PROPS = GROUPS.map(g => g[1]), DEPTH = 'perspective(800px)';
  /* Раньше на состояние был один готовый вид: такие пометки читаются как набор эффектов */
  const OLD = { lift: [['lift', 6], ['shade', 30]], tilt: [['tilt', -2], ['grow', 2]] };
  const read = s => (s || '').split(',').map(x => x.trim()).filter(Boolean).flatMap(x => { const [k, v, c] = x.split(/\s+/); return v === undefined && OLD[k] ? OLD[k] : FX[k] ? [[k, v === undefined ? FX[k][5] : +v, ...(c ? [c] : [])]] : []; });
  const pack = L => L.map(([k, v, c]) => `${k} ${n(v)}${c ? ' ' + c : ''}`).join(', ');

  /* ---------- значение как список частей ---------- */
  const cut = (p, v) => {
    if (!v || v === 'none') return []; if (p === 'box-shadow') return JPCss.splitSel(v).filter(Boolean);
    const out = []; let d = 0, b = 0; for (let i = 0; i < v.length; i++) { if (v[i] === '(') d++; else if (v[i] === ')' && !--d) { out.push(v.slice(b, i + 1).trim()); b = i + 1; } } return out;
  };
  const glue = (p, L) => L.join(p === 'box-shadow' ? ', ' : ' ') || 'none';
  const norm = (p, t) => {
    if (p === 'box-shadow') { const bare = t.replace(/[a-z-]+\([^)]*\)|#[\da-f]+/gi, ' '); return (/inset/.test(t) ? 'i' : '') + [...(bare.match(/-?[\d.]+/g) || []).map(Number), 0, 0].slice(0, 4); }
    return t.replace(/\s+/g, '').replace(/(^|[^\d])\.(\d)/g, '$10.$2');
  };
  const same = (p, a, b) => a.length === b.length && a.every((t, i) => norm(p, t) === norm(p, b[i]));
  const partsOf = (p, L) => { const M = L.filter(([k]) => FX[k][1] === p); return [...(M.some(([k]) => FX[k][7]) ? [DEPTH] : []), ...M.map(([k, v, c]) => FX[k][6](v, c))]; };
  const less = (p, list, gone) => {
    const r = list.slice(); gone.forEach(t => {
      let i = r.map(x => norm(p, x)).lastIndexOf(norm(p, t));
      /* силу поменяли в другом разделе панели: ищем ту же функцию */
      if (i < 0 && p === 'filter') i = r.map(x => x.split('(')[0]).lastIndexOf(t.split('(')[0]); if (i >= 0) r.splice(i, 1);
    }); return r;
  };


  /* ---------- оживлённые эффекты ---------- */
  const MODES = [['loop', 'туда-обратно, без конца'], ['round', 'сначала, без конца'], ['once', 'несколько раз']], CALM = () => ({ mode: 'loop', dur: 1.5, delay: 0, ease: 'ease-in-out', times: 1, from: {}, win: {} });
  const winOf = (a, k) => a.win[k] || [0, 100], whole = w => !w[0] && w[1] === 100;
  const readA = s => { const a = CALM(); if (!s) return a; const [t, f = ''] = s.split('|'), [m, d, w, ...e] = t.trim().split(/\s+/); Object.assign(a, { mode: m.split(':')[0], times: +m.split(':')[1] || 1, dur: +d || 1.5, delay: +w || 0, ease: e.join(' ') || 'ease-in-out' }); f.split(',').forEach(x => { const [k, v, b, z] = x.trim().split(':'); if (!FX[k]) return; a.from[k] = +v || 0; if (z !== undefined) a.win[k] = [+b || 0, +z || 100]; }); return a; };
  const packA = a => `${a.mode}${a.mode === 'once' && a.times > 1 ? ':' + a.times : ''} ${n(a.dur)} ${n(a.delay)} ${a.ease}|${Object.entries(a.from).map(([k, v]) => `${k}:${n(v)}${whole(winOf(a, k)) ? '' : ':' + winOf(a, k).map(n).join(':')}`).join(',')}`;
  const nameOf = (sc, key) => { let x = 5381; for (const q of sc + key) x = (x * 33 ^ q.charCodeAt(0)) >>> 0; return 'jpx-' + x.toString(36); };
  const plain = F.plainAnim, lively = v => JPCss.splitSel(v || '').find(x => /^jpx-/.test(x)) || '';
  const frameOf = (r, part) => { const m = /^(jpx-\w+)/.exec(lively(r && r.animation)), b = m && JP.S.keyframes[m[1]], t = b && new RegExp(`${part}\\s*\\{([^}]*)\\}`).exec(b), o = {}; if (t) t[1].split(';').forEach(x => { const k = x.indexOf(':'); if (k > 0) o[x.slice(0, k).trim()] = x.slice(k + 1).trim(); }); return o; };
  const ruleAt = (sc, key) => JP.S.visual[sc][key] || {};
  /* Значение свойства вместе с эффектами, даже если оно живёт в кадрах */
  const valOf = (sc, key, p) => { const r = ruleAt(sc, key); return r[p] !== undefined ? r[p] : frameOf(r, 'to')[p]; };
  const bodyOf = L => '\n' + L.map(([k, o]) => `  ${k} { ${Object.entries(o).map(([p, v]) => `${p}: ${v};`).join(' ')} }\n`).join('');
  const framesOf = r => { const b = JP.S.keyframes[(/^jpx-\w+/.exec(lively(r.animation)) || [''])[0]] || ''; return [...b.matchAll(/([\w.%]+)\s*\{([^}]*)\}/g)].map(m => [m[1], Object.fromEntries(m[2].split(';').map(x => { const i = x.indexOf(':'); return i > 0 && [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }).filter(Boolean))]); };
  /* Характер движения числом: доля времени → доля пути */
  const CURVE = { linear: [0, 0, 1, 1], 'ease-in-out': [.42, 0, .58, 1], 'ease-out': [0, 0, .58, 1], 'ease-in': [.42, 0, 1, 1], ease: [.25, .1, .25, 1] };
  const curveOf = e => { if (CURVE[e]) return CURVE[e]; const m = /^cubic-bezier\(([^)]*)\)/.exec(e), v = m && m[1].split(',').map(Number); return v && v.length === 4 && !v.some(isNaN) ? v : null; }, stepsOf = e => +(/^steps\((\d+)/.exec(e) || [])[1] || 0;
  const along = (e, t) => { const s = stepsOf(e); if (s) return Math.floor(t * s + 1e-6) / s; const c = curveOf(e) || CURVE.linear, q = (a, b, u) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u; let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (q(c[0], c[2], m) < t) lo = m; else hi = m; } return q(c[1], c[3], (lo + hi) / 2); };
  /* Кадры. Пока у эффектов одного свойства общее время, хватает крайних точек.
     Если время разное, промежуточные значения считаются здесь: CSS не умеет двигать части одного свойства по отдельности. */
  function framesFor(rests, now, a, A, B) {
    const live = p => now.filter(([k]) => k in a.from && FX[k][1] === p), P = Object.keys(A), mixed = P.some(p => new Set(live(p).map(([k]) => winOf(a, k).join())).size > 1), M = new Map(), put = (t, p, v) => { t = +t.toFixed(2); if (t <= 0 || t >= 100) return; if (!M.has(t)) M.set(t, {}); M.get(t)[p] = v; };
    const st = stepsOf(a.ease), cuts = st || (a.ease === 'linear' ? 1 : 10);
    P.forEach(p => {
      if (!mixed) { const [s, e] = winOf(a, live(p)[0][0]); put(s, p, A[p]); put(e, p, B[p]); return; }
      const T = new Set(); live(p).forEach(([k]) => { const [s, e] = winOf(a, k); for (let i = 0; i <= cuts; i++) T.add(s + (e - s) * i / cuts); });
      T.forEach(t => put(t, p, glue(p, [...rests[p], ...partsOf(p, now.map(([k, v, c]) => { if (!(k in a.from)) return [k, v, c]; const [s, e] = winOf(a, k), x = t >= e - 1e-6 ? 1 : t <= s ? 0 : along(a.ease, (t - s) / (e - s)), y = a.from[k] + (v - a.from[k]) * x; return [k, p === 'transform' || k === 'hue' ? y : Math.max(0, y), c]; }))])));
    });
    return { ease: !mixed ? a.ease : st ? 'step-end' : 'linear', list: [['from', A], ...[...M].sort((x, y) => x[0] - y[0]).map(([t, o]) => [t + '%', o]), ['to', B]] };
  }

  /* Что было бы у элемента без эффектов: своё значение обычного вида или то, что задано кодом */
  function ground(d, key, p) {
    const m = JP.S.visual, r = m[UI.scope][key], had = r && r[p], base = JP.compose(JP.peekBase(d), '', JP.pseudo), own = (key === base ? undefined : valOf(UI.scope, base, p)) ?? (key === base && UI.scope === 'base' ? undefined : valOf('base', base, p)); if (own !== undefined) return cut(p, own);
    if (had !== undefined) { delete r[p]; JP.render(); }
    const el = JP.elOf(d), st = el.getAttribute('style'); ['animation', 'transition'].forEach(x => el.style.setProperty(x, 'none', 'important'));
    const v = JP.doc.defaultView.getComputedStyle(el, JP.pseudo || null).getPropertyValue(p); if (st === null) el.removeAttribute('style'); else el.setAttribute('style', st);
    if (had !== undefined) r[p] = had; return cut(p, v);
  }
  /* rests: что стоит в свойстве помимо эффектов; '' в still — вернуть как было */
  function commit(key, rests, still, now, a) {
    const o = {}, A = {}, B = {}, r = ruleAt(UI.scope, key), name = nameOf(UI.scope, key), start = now.map(([k, v, c]) => [k, k in a.from ? a.from[k] : v, c]);
    Object.keys(a.from).forEach(k => { if (!now.some(x => x[0] === k)) delete a.from[k]; }); Object.keys(a.win).forEach(k => { if (!(k in a.from)) delete a.win[k]; });
    Object.entries(rests).forEach(([p, rest]) => { const to = glue(p, [...rest, ...partsOf(p, now)]); if (now.some(([k]) => k in a.from && FX[k][1] === p)) { A[p] = glue(p, [...rest, ...partsOf(p, start)]); B[p] = to; o[p] = ''; } else o[p] = still[p] ? '' : to; });
    const go = Object.keys(B).length > 0, K = go && framesFor(rests, now, a, A, B); if (go) JP.S.keyframes[name] = bodyOf(K.list); else delete JP.S.keyframes[name];
    const live = go ? `${name} ${n(a.dur)}s ${K.ease} ${n(a.delay)}s ${a.mode === 'once' ? a.times : 'infinite'} ${a.mode === 'loop' ? 'alternate' : 'normal'} both` : '';
    own = true; try { JP.put(key, { ...o, '--jp-hover': pack(now), '--jp-fxa': go ? packA(a) : '', animation: [plain(r.animation), live].filter(Boolean).join(', ') }); } finally { own = false; }
  }
  let own = false;
  function write(d, was, now, a) {
    const key = JP.targetSel(d), rests = {}, still = {}; JP.render();
    PROPS.forEach(p => {
      const x = partsOf(p, was), b = partsOf(p, now); if (!x.length && !b.length) return; const cur = valOf(UI.scope, key, p);
      let G = null; const g = () => G || (G = ground(d, key, p)); let rest = cur === undefined ? g() : less(p, cut(p, cur), x); if (cur !== undefined && !rest.length && x.length && !(b.length && x.length === b.length)) rest = g();
      rests[p] = rest; still[p] = !b.length && same(p, rest, g());
    });
    commit(key, rests, still, now, a);
  }
  /* После вставки стилей: свои кадры вместо чужих, а без кадров — обычные неподвижные эффекты */
  JP.fxAdopt = key => {
    const r = ruleAt(UI.scope, key), now = read(r['--jp-hover']); if (!r['--jp-hover'] && !r['--jp-fxa'] && !lively(r.animation)) return;
    const a = readA(r['--jp-fxa']), T = frameOf(r, 'to'), rests = {}; if (!now.length || !lively(r.animation)) a.from = {};
    PROPS.forEach(p => { const b = partsOf(p, now); if (b.length) rests[p] = less(p, cut(p, r[p] !== undefined ? r[p] : T[p]), b); }); commit(key, rests, {}, now, a);
  };
  /* Убрать движение, а сами эффекты оставить */
  JP.fxStill = (sc, key) => { const was = UI.scope; UI.scope = sc; const r = ruleAt(sc, key), now = read(r['--jp-hover']), rests = {}; PROPS.forEach(p => { const b = partsOf(p, now); if (b.length) rests[p] = less(p, cut(p, valOf(sc, key, p)), b); }); commit(key, rests, {}, now, CALM()); UI.scope = was; };

  /* Анимация сильнее обычного значения, только если у того нет !important. Здесь — у каких свойств его снять */
  const BARE = /^(?:\.pp-cc-wrapper:hover )/, STRIP = /:(hover|active|focus-visible|focus-within|focus|target)(?![\w-])/g;
  JP.fxLoose = () => { const L = new Set(); Object.entries(JP.S.visual).forEach(([, m]) => Object.entries(m).forEach(([k, r]) => { if (!r['--jp-fxa']) return; const P = Object.keys(frameOf(r, 'to')); [k, k.replace(BARE, '').replace(STRIP, '')].forEach(q => P.forEach(p => L.add(q + '|' + p))); })); return L; };

  /* Поменяли обычный вид — его часть меняется и внутри состояний */
  const put0 = JP.put, STATES = ['hover', 'card', 'active', 'focus', 'focus-visible', 'focus-within', 'target'];
  JP.put = (sel, o) => {
    const sc = UI.scope, m = JP.S.visual[sc], r0 = m[sel] || {}, P = PROPS.filter(p => p in o), was = Object.fromEntries(P.map(p => [p, valOf(sc, sel, p)]));
    if (!own && r0['--jp-fxa'] && 'animation' in o && !lively(o.animation)) o = { ...o, animation: [o.animation, lively(r0.animation)].filter(Boolean).join(', ') };
    put0(sel, o); if (!P.length) return; const r1 = m[sel] || {};
    /* оживлённое свойство поправили в другом разделе: новое значение уходит в кадры */
    if (!own && r1['--jp-fxa'] && P.some(p => o[p] && p in frameOf(r1, 'to'))) { const now = read(r1['--jp-hover']), rests = {}; PROPS.forEach(p => { const b = partsOf(p, now); if (b.length) rests[p] = less(p, cut(p, valOf(sc, sel, p)), b); }); commit(sel, rests, {}, now, readA(r1['--jp-fxa'])); }
    const q = /^(.*?)(::before|::after)?$/.exec(sel);
    STATES.forEach(s => { const key = JP.compose(q[1], s, q[2]), r = m[key]; if (!r || !r['--jp-hover']) return; P.forEach(p => {
      const next = valOf(sc, sel, p), cur = valOf(sc, key, p); if (cur === undefined || was[p] === next) return; const old = cut(p, was[p]), nu = cut(p, next), fx = partsOf(p, read(r['--jp-hover'])); if (!fx.length) return;
      const L = cut(p, cur); if (!(old.length ? same(p, L.slice(0, old.length), old) : !less(p, L, fx).length)) return; const swap = v => glue(p, [...nu, ...cut(p, v).slice(old.length)]);
      if (r[p] !== undefined) r[p] = swap(r[p]); else { const K = framesOf(r); K.forEach(([, o]) => { if (o[p] !== undefined) o[p] = swap(o[p]); }); JP.S.keyframes[/^jpx-\w+/.exec(lively(r.animation))[0]] = bodyOf(K); }
    }); });
  };

  /* ---------- раздел панели ---------- */
  let picked = '';
  JP.groups.stateFx = (c, done) => {
    const { h, field, d, peek, opts } = c, rule = () => ruleAt(UI.scope, peek()), now = read(rule()['--jp-hover']), a = readA(rule()['--jp-fxa']), on = k => now.find(x => x[0] === k), moving = () => Object.keys(a.from).length > 0;
    const save = (was, snap) => { JP.snap(snap); write(d, was, now, a); JP.refresh(); done(); }, copy = () => now.map(x => x.slice()), show = () => { if (!moving()) return; const secs = a.mode === 'once' ? a.dur * a.times + a.delay + .4 : Math.max(6, a.dur * 2 + a.delay); JP.play('anim', secs);
      const H = document.querySelector('.tlhead'); if (H) { H.getAnimations().forEach(x => x.cancel()); H.animate([{ left: 0, opacity: 1 }, { left: '100%', opacity: 1 }], { duration: a.dur * 1000, delay: a.delay * 1000, iterations: a.mode === 'once' ? a.times : Math.max(1, Math.floor((secs - a.delay) / a.dur)), direction: a.mode === 'loop' ? 'alternate' : 'normal' }); } };
    const add = k => { const was = copy(); now.push([k, FX[k][5]]); save(was); JP.emit('redraw'); }, drop = L => { const was = copy(); L.forEach(k => { now.splice(now.findIndex(x => x[0] === k), 1); delete a.from[k]; }); save(was); JP.emit('redraw'); };
    const more = e => { const r = e.currentTarget.getBoundingClientRect(); JP.menuAt(r.left, r.bottom + 4, GROUPS.map(([t, p]) => [t, null, { sub: () => Object.keys(FX).filter(k => FX[k][1] === p).map(k => [FX[k][0], () => add(k), { off: !!on(k), key: on(k) ? '✓' : '' }]) }])); };
    const flip = k => { if (k in a.from) delete a.from[k]; else a.from[k] = 0; save(copy()); JP.emit('redraw'); show(); };
    const row = ([k]) => {
      const x = on(k), [name, , l, min, max] = FX[k], live = k in a.from, dye = FX[k][8];
      return h('div', { class: 'sfxr' }, h('div', { class: 'sfxh' }, h('span', {}, name), h('button', { class: 'mini sfxgo', 'aria-pressed': live, title: live ? 'Остановить: эффект останется неподвижным' : 'Оживить этот эффект', 'aria-label': 'Оживить: ' + name, onclick: () => flip(k) }, live ? '❚❚' : '▶'), h('button', { class: 'mini', title: 'Убрать эффект', 'aria-label': 'Убрать эффект', onclick: () => drop([k]) }, '×')),
        live && field({ l: 'В начале', title: l, t: 'range', min: Math.min(0, min), max, u: '', p: 'fxa' + k }, { get: () => a.from[k], isSet: () => false, reset() {}, set: (q, v) => { a.from[k] = Math.max(Math.min(0, min), Math.min(max, +v || 0)); save(copy(), 'fxa' + k); } }),
        field({ l: live ? 'В конце' : l, title: l, t: 'range', min, max, u: '', p: 'fx' + k }, { get: () => x[1], isSet: () => false, reset() {}, set: (q, v) => { const was = copy(); x[1] = Math.max(min, Math.min(max, +v || 0)); save(was, 'fx' + k); } }),
        dye && field({ l: 'Цвет', t: 'color', p: 'fxc' + k }, { get: () => x[2] || (dye === 'currentColor' ? JP.doc.defaultView.getComputedStyle(JP.elOf(d), JP.pseudo || null).color : dye), isSet: () => !!x[2], reset() { const was = copy(); x.length = 2; save(was); }, set: (q, v) => { const c = JPFlat.read(v); if (!c) return; const was = copy(); x[2] = JPFlat.hexOf(c) + (c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, '0') : ''); save(was, 'fxc' + k); } }),
        live && h('button', { class: 'btn small sfxwhen', onclick: () => { picked = k; JP.emit('redraw'); const t = document.querySelector('.sfxt'); if (t) t.scrollIntoView({ block: 'nearest' }); } }, 'Настроить тайминг'));
    };
    const again = () => { JP.emit('redraw'); show(); };
    const T = { get: f => a[f.p], isSet: () => false, reset() {}, set: (f, v) => { a[f.p] = f.t === 'range' ? Math.max(f.min, parseFloat(v) || 0) : v; save(copy(), 'fxt' + f.p); if (f.t === 'select') again(); else { document.querySelectorAll('.tlrule span').forEach((s, i) => { s.textContent = n(a.dur * i / 2); }); show(); } } };

    /* Окно тайминга: полоска показывает, в какой части круга действует эффект */
    const timing = () => {
      const L = now.filter(([k]) => k in a.from).map(x => x[0]), bars = {}; if (!L.includes(picked)) picked = L[0];
      const lay = k => { const [s, e] = winOf(a, k), b = bars[k]; b.style.left = s + '%'; b.style.width = e - s + '%'; b.title = `${n(a.dur * s / 100)} – ${n(a.dur * e / 100)}`; };
      const setWin = (k, s, e, snap) => { s = Math.round(Math.max(0, Math.min(95, s))); e = Math.round(Math.max(s + 5, Math.min(100, e))); const w = winOf(a, k); if (w[0] === s && w[1] === e) return false; if (!s && e === 100) delete a.win[k]; else a.win[k] = [s, e]; lay(k); save(copy(), snap); return true; };
      const lane = k => {
        const bar = bars[k] = h('button', { type: 'button', class: 'tlbar', 'aria-pressed': k === picked, 'aria-label': FX[k][0] }, h('i'), h('i')), box = h('div', { class: 'tllane' }, bar, h('span', {}, FX[k][0])); lay(k);
        bar.onkeydown = e => { const s = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!s) return; e.preventDefault(); e.stopPropagation(); const [x, y] = winOf(a, k); if (e.shiftKey) setWin(k, x, y + s, 'fxw' + k); else if (x + s >= 0 && y + s <= 100) setWin(k, x + s, y + s, 'fxw' + k); };
        bar.onpointerdown = e => {
          if (e.button) return; e.preventDefault(); const r = box.getBoundingClientRect(), [s, z] = winOf(a, k), side = e.target.localName === 'i' ? [...bar.querySelectorAll('i')].indexOf(e.target) : 2, key = 'fxw' + k + Date.now(); try { bar.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ }
          let hit = false; bar.onpointermove = m => { const q = (m.clientX - e.clientX) / r.width * 100, v = side === 0 ? [Math.min(z - 5, s + q), z] : side === 1 ? [s, z + q] : (g => [s + g, z + g])(Math.max(-s, Math.min(100 - z, q))); if (setWin(k, v[0], v[1], key)) hit = true; };
          bar.onpointerup = bar.onpointercancel = () => { bar.onpointermove = bar.onpointerup = bar.onpointercancel = null; picked = k; JP.emit('redraw'); if (hit) show(); };
        };
        return box;
      };
      const W = i => ({ get: () => winOf(a, picked)[i], isSet: () => false, reset() {}, set: (f, v) => { const w = winOf(a, picked).slice(); w[i] = i ? Math.max(w[0] + 5, +v || 0) : Math.min(w[1] - 5, +v || 0); if (setWin(picked, w[0], w[1], 'fxw' + picked + i)) show(); } });
      const st = stepsOf(a.ease), known = F.EASE.some(e => e[0] === a.ease), easy = F.EASE.map(([v, t]) => [st && stepsOf(v) ? a.ease : v, t]); if (!known && !st) easy.push([a.ease, 'своя кривая']);
      return h('div', { class: 'sfxt' }, h('h4', {}, 'Тайминг анимации'),
        h('div', { class: 'tl' }, h('div', { class: 'tlrule' }, [0, 1, 2].map(i => h('span', {}, n(a.dur * i / 2)))), h('div', { class: 'tlrows' }, L.map(lane), h('div', { class: 'tltrack' }, h('b', { class: 'tlhead' })))),
        h('p', { class: 'hint' }, 'Шкала показывает секунды. Тащите полоску, чтобы эффект начался раньше или позже, а её края, чтобы он длился дольше или меньше.'),
        L.length > 1 && h('div', { class: 'tlname' }, FX[picked][0]), field({ l: 'Начало, %', t: 'range', min: 0, max: 95, u: '', p: 'w0' }, W(0)), field({ l: 'Конец, %', t: 'range', min: 5, max: 100, u: '', p: 'w1' }, W(1)),
        h('h4', {}, L.length > 1 ? 'Общее для всех эффектов' : 'Скорость и повторы'), field({ l: 'Длится, с', t: 'range', min: .1, max: 12, step: .1, u: '', p: 'dur' }, T), field({ l: 'Ждёт, с', t: 'range', min: 0, max: 5, step: .1, u: '', p: 'delay' }, T), field({ l: 'Повторять', t: 'select', p: 'mode', o: MODES }, T), a.mode === 'once' && field({ l: 'Сколько раз', t: 'range', min: 1, max: 20, u: '', p: 'times' }, { ...T, set: (f, v) => T.set(f, Math.round(+v || 1)) }),
        field({ l: 'Характер', t: 'select', p: 'ease', o: easy }, T), st ? field({ l: 'Рывков', t: 'range', min: 1, max: 30, u: '', p: 'steps' }, { ...T, get: () => st, set: (f, v) => { a.ease = `steps(${Math.max(1, Math.round(+v || 1))})`; save(copy(), 'fxts'); show(); } }) : curve(),
        h('button', { class: 'btn full', onclick: show }, '▶ Проиграть'));
    };
    /* Кривая: по горизонтали время, по вертикали путь. Выше верхней линии эффект проскакивает дальше и возвращается */
    const curve = () => {
      const c = (curveOf(a.ease) || CURVE.linear).slice(), X = v => 10 + v * 180, Y = v => 100 - v * 70, box = h('div', { class: 'tlcurve' }); box.innerHTML = '<svg viewBox="0 0 200 130"><path class="g" d="M10 100H190M10 30H190"/><path class="a"/><path class="c"/><circle r="6" tabindex="0" role="slider"/><circle r="6" tabindex="0" role="slider"/></svg>';
      const svg = box.firstChild, dots = [...svg.querySelectorAll('circle')], draw = () => { svg.querySelector('.a').setAttribute('d', `M10 100L${X(c[0])} ${Y(c[1])}M190 30L${X(c[2])} ${Y(c[3])}`); svg.querySelector('.c').setAttribute('d', `M10 100C${X(c[0])} ${Y(c[1])} ${X(c[2])} ${Y(c[3])} 190 30`); dots.forEach((o, i) => { o.setAttribute('cx', X(c[i * 2])); o.setAttribute('cy', Y(c[i * 2 + 1])); o.setAttribute('aria-valuetext', `${c[i * 2]}, ${c[i * 2 + 1]}`); }); };
      const put = (i, x, y, key) => { const r = v => Math.round(v * 100) / 100; c[i * 2] = r(Math.max(0, Math.min(1, x))); c[i * 2 + 1] = r(Math.max(-.35, Math.min(1.35, y))); draw(); a.ease = `cubic-bezier(${c.join(',')})`; save(copy(), key); };
      dots.forEach((o, i) => {
        o.setAttribute('aria-label', JPLang.t(i ? 'Как эффект заканчивается' : 'Как эффект начинается'));
        o.onpointerdown = e => { e.preventDefault(); const r = svg.getBoundingClientRect(), k = 200 / r.width, key = 'fxq' + Date.now(); try { o.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ } let hit = false; o.onpointermove = m => { hit = true; put(i, ((m.clientX - r.left) * k - 10) / 180, (100 - (m.clientY - r.top) * k) / 70, key); }; o.onpointerup = o.onpointercancel = () => { o.onpointermove = o.onpointerup = o.onpointercancel = null; if (hit) again(); }; };
        o.onkeydown = e => { const q = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key]; if (!q) return; e.preventDefault(); e.stopPropagation(); put(i, c[i * 2] + q[0], c[i * 2 + 1] + q[1], 'fxqk'); };
      });
      draw(); return h('div', {}, box, h('p', { class: 'hint' }, 'Кружки меняют кривую: круче линия – быстрее движение. Выше верхней черты эффект проскочит дальше и вернётся.'));
    };
    const mine = plain(rule().animation), clash = mine && now.some(([k]) => new RegExp(`(^|[\\s;{])${FX[k][1]}\\s*:`).test(F.keyframes(mine, JP.S.keyframes)));
    return h('div', { class: 'sfx' }, now.length ? now.map(row) : h('p', { class: 'hint' }, 'Эффектов пока нет. Их можно добавить несколько, они сложатся. Кнопка ▶ у эффекта оживит его.'),
      h('div', { class: now.length > 1 ? 'two' : '' }, h('button', { class: 'btn small sfxadd', 'aria-haspopup': 'menu', onclick: more }, '+ Добавить эффект'), now.length > 1 && h('button', { class: 'btn small', onclick: () => drop(now.map(x => x[0])) }, 'Убрать все')),
      moving() && timing(),
      clash && h('p', { class: 'hint warn' }, 'Готовое движение ниже меняет то же свойство, что и эффекты, поэтому вместе они не сработают. Оставьте что-то одно: любой эффект можно оживить кнопкой ▶.'));
  };
  F.STATE_FX = { FX, read, pack };
})();
