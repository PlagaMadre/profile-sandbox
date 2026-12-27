/* Холст: выделение, перетаскивание, размеры, направляющие, выравнивание. */
(function () {
  const { $, UI } = JP, frame = $('#frame'), dev = $('#device'), stage = $('#stage'), ov = $('#overlay');
  let k = 1, tall = ['', 0];

  /* ---------- экран ---------- */
  /* Масштаб с колёсика не входит в готовый список: для него есть своя строка */
  JP.zoomSel = () => { const s = $('#zoom'), v = String(UI.zoom); let o = s.querySelector('[data-own]'); if ([...s.options].some(x => x.value === v && x !== o)) { if (o) o.remove(); } else { if (!o) { o = document.createElement('option'); o.dataset.own = ''; s.append(o); } o.value = v; o.textContent = Math.round(v * 100) + '%'; } s.value = v; };
  JP.fit = () => {
    if (JP.bare) { k = 1; const w = innerWidth, h = innerHeight; frame.style.cssText = `width:${w}px;height:${h}px;transform:none`; dev.style.width = w + 'px'; dev.style.height = h + 'px'; return; }
    const W = stage.clientWidth - 36, H = stage.clientHeight - 36, seen = JP.area ? JP.area.crop(UI.w) : UI.w;
    /* Пока холст приближен, размер страницы не пересчитывается: иначе она дышит от полос прокрутки */
    if (UI.auto && UI.zoom === 'fit') { const w = Math.min(2560, Math.max(1280, Math.round(W))), hh = Math.min(2000, Math.max(400, Math.round(H / Math.min(1, W / w))));
      if (W > 0 && H > 0 && (w !== UI.w || hh !== UI.h)) { UI.w = w; UI.h = hh; JP.emit('size'); } }
    /* Мельче, чем «По размеру», холст не бывает: дальше только пустое место */
    const least = JP.fitK = Math.max(.15, Math.min(1, W / seen, UI.w < 700 && !JP.area ? H / UI.h : 9)); if (UI.zoom !== 'fit' && W > 0 && H > 0 && !(+UI.zoom > least + .005)) { UI.zoom = 'fit'; JP.zoomSel(); }
    k = UI.zoom === 'fit' ? least : +UI.zoom;
    const key = [UI.w, UI.h, UI.auto].join(); if (UI.zoom === 'fit' || tall[0] !== key) tall = [key, JP.area ? Math.max(400, H / k) : !UI.auto && UI.w >= 700 ? Math.max(UI.h, Math.min(H / least, UI.h * 1.6)) : UI.h]; const h = tall[1];
    frame.style.width = UI.w + 'px'; frame.style.height = h + 'px'; frame.style.transform = `scale(${k})`;
    dev.style.width = seen * k + 'px'; dev.style.height = h * k + 'px'; if (JP.area) JP.area.sized();
  };
  new ResizeObserver(JP.fit).observe(stage);

  /* ---------- выделение ----------
     описание: {bio:n} — элемент Bio №n; {site:'.класс', i} — часть сайта */
  JP.elOf = d => d && JP.doc && (d.bio !== undefined ? JP.doc.querySelector(`[data-jps="${d.bio}"]`) : JP.doc.querySelectorAll(d.site)[d.i]) || null;
  JP.els = () => JP.sel.map(JP.elOf).filter(Boolean);
  const TAGROW = '.pp-cc-tags > ul';
  const SPEC = Object.keys(JPSite.NAMES).filter(k => / > | \[/.test(k)).map(k => '.' + k).sort((a, b) => /Selected/.test(b) - /Selected/.test(a));
  const partClass = el => { const spec = SPEC.find(q => el.matches(q)); if (spec) return spec.slice(1); const own = [...el.classList]; return own.find(c => /--is-|-selected$/.test(c) && JPSite.NAMES[c]) || own.find(c => JPSite.NAMES[c]) || own.find(c => /^(pp|profile|character)-/.test(c)); };
  JP.partClass = partClass;
  JP.descOf = el => {
    const b = el.closest('[data-jps]'); if (b) return { bio: +b.dataset.jps }; if (JP.area) return null; /* страницу бота менять нельзя, только Bio */
    let e = el.nodeType === 1 ? el : el.parentElement; while (e && !partClass(e)) e = e.parentElement;
    if (!e) return null; const s = '.' + partClass(e); return { site: s, i: [...JP.doc.querySelectorAll(s)].indexOf(e) };
  };
  JP.nameOf = d => { const el = JP.elOf(d); if (!el) return ''; return d.site ? JPSite.NAMES[d.site.slice(1)] || (/^\.[\w-]+$/.test(d.site) ? d.site : JP.siteGrid.title(el)) : JP.blockName(el); };
  const same = (a, b) => a && b && a.bio === b.bio && a.site === b.site && a.i === b.i;
  JP.select = (d, add) => {
    if (!d) JP.sel = []; else if (add) { const i = JP.sel.findIndex(x => same(x, d)); i < 0 ? JP.sel.push(d) : JP.sel.splice(i, 1); } else JP.sel = [d];
    JP.target = null; JP.pseudo = JP.state = '';
    const el = JP.sel.length === 1 && JP.elOf(JP.sel[0]), c = UI.card && el && el.closest('.pp-cc-wrapper'); if (c && JP.sel[0].site && [...c.parentElement.children].indexOf(c) + 1 === UI.card) JP.target = JP.cardSel(JP.sel[0].site);
    /* окно сайта открыто, пока выбрано оно само, что-то внутри него или его кнопка */
    const in1 = JP.elOf(JP.sel[JP.sel.length - 1]), inPop = JP.popOf(in1); if (inPop) JP.pop = inPop; else if (!in1 || JP.opens(in1) !== JP.pop) JP.pop = '';
    if (in1 && in1.closest('[data-jp-panel][hidden]')) JP.siteTab(JP.doc.querySelector(`[data-jp-tab="${in1.closest('[data-jp-panel]').dataset.jpPanel}"]`));
    JP.grid.cell = JP.grid.open = null; JP.mark(); JP.emit('select');
  };
  /* Сразу несколько: рамка на карте сетки */
  JP.selectMany = L => { JP.sel = L; JP.target = null; JP.pseudo = JP.state = ''; JP.grid.cell = JP.grid.open = null; JP.mark(); JP.emit('select'); };
  JP.selectParent = () => { const e = JP.els()[0], p = e && e.parentElement; if (p) JP.select(JP.descOf(p)); };
  JP.on('change', () => { const n = JP.sel.length; JP.sel = JP.sel.filter(JP.elOf); if (n !== JP.sel.length) JP.emit('select'); });

  /* ---------- запись стилей ---------- */
  /* Селектор для правки. У элемента Bio при первой правке появляется класс jp-N. */
  JP.ownSel = d => {
    if (d.site) return d.site;
    const el = JP.elOf(d), has = el && [...el.classList].find(c => /^jp-\d+$/.test(c)); if (has) return '.' + has;
    const n = 1 + Math.max(0, ...[...JP.S.html.matchAll(/\bjp-(\d+)\b/g)].map(m => +m[1]), ...Object.values(JP.S.visual).flatMap(v => Object.keys(v)).map(s => +(/^\.jp-(\d+)/.exec(s) || [0, 0])[1]));
    JP.editHtml(all => all[d.bio].classList.add('jp-' + n)); JP.render(); return '.jp-' + n;
  };
  /* Селектор карточки с учётом выбора «все карточки / только № N» */
  JP.cardSel = s => !UI.card ? s : `.pp-cc-list-container > .pp-cc-wrapper:nth-child(${UI.card})` + (s.startsWith('.pp-cc-wrapper') ? s.slice(14) : ' ' + s);
  /* Добавляет к селектору состояние и псевдоэлемент: .x -> .pp-cc-wrapper:hover .x::before */
  const NTH = /^(\.pp-cc-list-container > \.pp-cc-wrapper:nth-child\(\d+\))(.*)$/;
  JP.compose = (s, state, pseudo) => { if (state === 'card') { const m = NTH.exec(s); s = m ? m[1] + ':hover' + m[2] : '.pp-cc-wrapper:hover ' + s; } else if (state) s += ':' + state; return s + (pseudo || ''); };
  JP.baseSel = d => (JP.target && JP.sel.length === 1 ? JP.target : JP.ownSel(d));
  JP.peekBase = d => { if (JP.target) return JP.target; if (d.site) return d.site; const el = JP.elOf(d), c = el && [...el.classList].find(x => /^jp-\d+$/.test(x)); return c ? '.' + c : ''; };
  JP.peekBase0 = d => { const t = JP.target; JP.target = null; try { return JP.peekBase(d); } finally { JP.target = t; } };
  JP.targetSel = d => JP.compose(JP.baseSel(d), JP.state, JP.pseudo);
  /* Все правила, которые относятся к элементу: [ключ, короткая запись через &] */
  JP.derived = (map, base) => !base ? [] : Object.keys(map).map(k => {
    const hov = JP.compose(base, 'card'); if (k !== base && k.startsWith(hov) && !/^[\w-]/.test(k.slice(hov.length))) return [k, '.pp-cc-wrapper:hover &' + k.slice(hov.length)];
    const i = k.indexOf(base); if (i < 0) return null; const pre = k.slice(0, i), rest = k.slice(i + base.length);
    if (/^[\w-]/.test(rest) || (pre && pre !== '.bio-shot[open] ' && !/^\.pp-cc-wrapper:nth-child\(\d+\) $/.test(pre)) || /\.(pp|profile)-/.test(rest)) return null; return [k, pre + '&' + rest];
  }).filter(Boolean);
  JP.put = (sel, o) => { const m = JP.S.visual[UI.scope], r = m[sel] = m[sel] || {}; Object.entries(o).forEach(([p, v]) => v === '' || v == null ? delete r[p] : r[p] = v); if (!Object.keys(r).length) delete m[sel]; if (UI.scope === 'base') yieldPc(sel, o); if (UI.scope === 'base') guard(sel, m[sel] || {}); };
  /* Правка «для всех экранов» новее прежней «только для компьютера»: иначе на компьютере её не было бы видно */
  const yieldPc = (sel, o) => { const m = JP.S.visual.pc, r = m[sel]; if (!r) return; Object.entries(o).forEach(([p, v]) => { if (v === '' || v == null) return; delete r[p]; if (/^(padding|margin)$/.test(p)) ['top', 'right', 'bottom', 'left'].forEach(k => delete r[`${p}-${k}`]); if (p === 'border-radius') ['top-left', 'top-right', 'bottom-right', 'bottom-left'].forEach(k => delete r[`border-${k}-radius`]); }); if (!Object.keys(r).length) delete m[sel]; };
  /* Колонки страницы на планшете и телефоне сайт ставит друг под друга. Правка для всех экранов это ломает, поэтому рядом пишется правило, которое возвращает столбик. Свои правки для планшета не трогаются. */
  const STACK = { width: '100%', 'min-width': '0', 'max-width': '100%' };
  const guard = (sel, r) => {
    const flex = sel === '.profile-page-flex', col = sel === '.profile-uc-background-flex' || sel === '.profile-page-container-flex-box'; if (!flex && !col) return;
    const G = flex ? { 'flex-direction': 'column', 'align-items': 'stretch' } : STACK, need = flex ? /^row/.test(r['flex-direction'] || '') || /grid|block/.test(r.display || '') : 'width' in r || 'min-width' in r, T = JP.S.visual.tablet, t = { ...T[sel] };
    Object.entries(G).forEach(([p, v]) => { if (need) { if (!(p in t)) t[p] = v; } else if (t[p] === v) delete t[p]; });
    if (flex) { if (need && /grid|block/.test(r.display || '')) t.display = t.display || 'flex'; else if (!need && t.display === 'flex') delete t.display; }
    if (Object.keys(t).length) T[sel] = t; else delete T[sel];
  };
  /* ---------- скругления ---------- */
  const CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'], RSTOP = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64];
  /* r — сколько скруглено у каждого угла, x и y — то же по ширине и высоте: у вытянутого угла они разные. max — половина меньшей стороны */
  JP.corners = el => {
    const c = JP.doc.defaultView.getComputedStyle(el, JP.pseudo || null), w = JP.pseudo ? parseFloat(c.width) || 0 : el.offsetWidth || el.getBoundingClientRect().width, h = JP.pseudo ? parseFloat(c.height) || 0 : el.offsetHeight || el.getBoundingClientRect().height, max = Math.round(Math.min(w, h) / 2);
    const px = (v, n) => v.endsWith('%') ? parseFloat(v) / 100 * n : parseFloat(v) || 0, P = CORNERS.map(k => { const v = c.getPropertyValue(`border-${k}-radius`).split(' '); return [px(v[0], w), px(v[1] || v[0], h)]; }), fit = (n, a, b) => a + b > n ? n / (a + b) : 1;
    const f = Math.min(fit(w, P[0][0], P[1][0]), fit(w, P[3][0], P[2][0]), fit(h, P[0][1], P[3][1]), fit(h, P[1][1], P[2][1])), x = P.map(p => Math.round(p[0] * f)), y = P.map(p => Math.round(p[1] * f)), r = x.map((v, i) => Math.max(v, y[i])); return { max, w, h, x, y, r: r.every(v => v === r[0]) ? r.map(v => Math.min(max, v)) : r };
  };
  /* Один угол тянется дальше половины: сначала до четверти круга, потом вдоль длинной стороны, пока не станет остриём. Сосед уступает ему место, но не больше половины стороны */
  const SIDE = [1, 0, 3, 2], UPDN = [3, 2, 1, 0];
  JP.radRoom = (q, i) => [Math.max(q.w - q.x[SIDE[i]], q.w / 2), Math.max(q.h - q.y[UPDN[i]], q.h / 2)];
  JP.radOne = (q, i, v) => { const [X, Y] = JP.radRoom(q, i), P = q.x.map((x, n) => [x, q.y[n]]), a = Math.round(Math.min(v, X)), b = Math.round(Math.min(v, Y)); P[i] = [a, b]; const s = P[SIDE[i]], u = P[UPDN[i]]; s[0] = Math.min(s[0], Math.round(q.w) - a); u[1] = Math.min(u[1], Math.round(q.h) - b); return P; };
  /* Куда пришёл угол i, если его протянули на d. За половиной меньшей стороны длинный блок скругляется быстрее, чтобы хватило одного движения */
  JP.radGo = (q, i, d, free, z = 1) => {
    const lim = Math.round(Math.max(...JP.radRoom(q, i))), m = Math.min(q.w, q.h), f = Math.max(1, Math.min(5, (lim - m) / Math.max(1, m))), v0 = q.r[i], raw = (v0 > m ? m + (v0 - m) / f : v0) + d, v = JP.radStop(raw > m ? m + (raw - m) * f : raw, lim, free, [q.max, Math.round(m)], z); return { v, lim };
  };
  /* Числа, которые встанут в поля: одно на угол */
  JP.radNum = P => P.map(p => Array.isArray(p) ? Math.max(...p) : p);
  /* Углы скруглены до упора, ручки сошлись у середины: дальше некуда, поэтому угол выбирает направление, а не то, какая ручка попалась */
  JP.radPick = (i, dx, dy, r, max, all) => { if (r.some(v => v < max * .92)) return i; const X = Math.abs(dx), Y = Math.abs(dy), left = X > Y * .4 ? dx < 0 : i === 0 || i === 3, top = Y > X * .4 ? dy < 0 : i < 2, n = top ? (left ? 0 : 1) : left ? 3 : 2; return all || r[n] >= max * .92 ? n : i; };
  JP.radStop = (v, max, free, more = [], z = 1) => { v = Math.max(0, Math.min(max, v)); if (free) return Math.round(v); const n = [...RSTOP.concat(more).filter(x => x < max), max].reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a, 0); return Math.abs(n - v) <= Math.max(1.5, 4 / k * z) ? n : Math.round(v); };
  /* У карточки и блока профиля фон лежит отдельными слоями, их углы идут следом */
  const LAYERS = { '.pp-cc-wrapper': ['.pp-cc-gradient-1', '.pp-cc-gradient-2', '.pp-cc-gradient-3', '.profile-character-card-stack'], '.pp-uc-background': ['.profile-background-box-1', '.profile-background-box-2', '.profile-background-box-3'] };
  JP.LAYERS = LAYERS;
  /* Сколько подержать угол, чтобы он повёл за собой остальные */
  JP.RADHOLD = 320;
  JP.putRadius = (d, r) => {
    /* r — число на угол или пара [по ширине, по высоте]. Вытянутые углы пишутся в процентах, чтобы форма жила при любом размере блока */
    const s = JP.targetSel(d), el = JP.elOf(d), T = typeof r === 'string', q = !T && r && r.some(Array.isArray) && JP.corners(el), P = !T && r && r.map(x => Array.isArray(x) ? x[0] === x[1] ? [x[0] + 'px', x[0] + 'px'] : x.map((n, i) => n ? +(n / (i ? q.h : q.w) * 100).toFixed(2) + '%' : '0px') : [x + 'px', x + 'px']), line = i => P.every(p => p[i] === P[0][i]) ? P[0][i] : P.map(p => p[i]).join(' '), v = !r ? '' : T ? r : P.every(p => p[0] === p[1] && !/%/.test(p[0])) ? line(0) : line(0) + ' / ' + line(1);
    JP.put(s, { 'border-radius': v, ...Object.fromEntries(CORNERS.map(c => [`border-${c}-radius`, ''])) });
    const own = !JP.pseudo && !JP.state && Object.keys(LAYERS).find(c => el.matches(c)); if (own) LAYERS[own].forEach(c => JP.put(JP.target ? JP.target + ' ' + c : c, { 'border-radius': r ? 'inherit' : '' }));
  };
  const live = () => { JP.doc.getElementById('jp-live').textContent = JP.area ? JP.buildCss() : JP.visualCss(); };

  /* ---------- геометрия ---------- */
  /* Приближенная картинка (группа «Кадр») больше своей рамки, но видна только рамка: по ней и меряем */
  const cropped = (e, r) => { if (e.localName !== 'img') return r; const c = JP.doc.defaultView.getComputedStyle(e), z = parseFloat(c.getPropertyValue('--jp-zoom')) || c.clipPath !== 'none' && +(/^matrix\(([\d.]+), 0, 0, \1, 0, 0\)$/.exec(c.transform) || [])[1] || 1; if (z <= 1 || !/^matrix\(/.test(c.transform) || c.rotate !== 'none') return r; const o = c.transformOrigin.split(' ').map(parseFloat), w = r.width / z, h = r.height / z, s = w / (e.offsetWidth || w), l = r.left + o[0] * s * (z - 1), t = r.top + o[1] * s * (z - 1); return { left: l, top: t, right: l + w, bottom: t + h, width: w, height: h }; };
  const rect = e => { const r = cropped(e, e.getBoundingClientRect()); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const move = e => { const v = JP.doc.defaultView.getComputedStyle(e, JP.pseudo || null).translate, r = e.getBoundingClientRect(); if (!v || v === 'none') return [0, 0]; const p = v.split(' '); return [0, 1].map(i => !p[i] ? 0 : p[i].endsWith('%') ? parseFloat(p[i]) / 100 * (i ? e.offsetHeight || r.height : e.offsetWidth || r.width) : parseFloat(p[i])); };
  JP.moveOf = move;
  /* ---------- поворот ---------- */
  const spin = (x, y, a) => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [x * c - y * s, x * s + y * c]; };
  const norm = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return a === -180 ? 180 : a; };
  const ownTurn = e => { const m = /^(-?[\d.]+(?:e-?\d+)?)deg$/.exec(JP.doc.defaultView.getComputedStyle(e).rotate); return m ? +m[1] : 0; };
  const turnOf = e => { const m = /^matrix\(([^)]+)\)/.exec(JP.doc.defaultView.getComputedStyle(e).transform), p = m && m[1].split(',').map(Number); return ownTurn(e) + (p ? (p[0] * p[3] - p[1] * p[2] < 0 && p[0] < 0 ? Math.atan2(-p[1], -p[0]) : Math.atan2(p[1], p[0])) * 180 / Math.PI : 0); };
  /* Блок может лежать в повёрнутом или отражённом: сколько это в его собственных осях */
  const linear = e => { const c = JP.doc.defaultView.getComputedStyle(e), a = ownTurn(e) * Math.PI / 180, s = c.scale && c.scale !== 'none' ? c.scale.split(' ').map(Number) : [1], m = /^matrix\(([^)]+)\)/.exec(c.transform), t = m ? m[1].split(',').map(Number) : [1, 0, 0, 1], X = s[0], Y = s[1] === undefined ? s[0] : s[1], A = [Math.cos(a) * X, Math.sin(a) * X, -Math.sin(a) * Y, Math.cos(a) * Y]; return times(A, t); };
  const times = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3]];
  const outer2 = e => { let M = [1, 0, 0, 1]; for (let p = e.parentElement; p && p !== JP.doc.body; p = p.parentElement) M = times(linear(p), M); const D = M[0] * M[3] - M[1] * M[2]; return Math.abs(D) < 1e-6 ? (x, y) => [x, y] : (x, y) => [(M[3] * x - M[2] * y) / D, (M[0] * y - M[1] * x) / D]; };
  const outer = e => { let a = 0; for (let p = e.parentElement; p && p !== JP.doc.body; p = p.parentElement) a += turnOf(p); return norm(a); };
  /* Рамка, повёрнутая вместе с элементом: место без поворота (l, t, w, h) и угол a */
  const frameOf = e => {
    const r = rect(e), a = norm(outer(e) + turnOf(e)), W = e.offsetWidth, H = e.offsetHeight; if (Math.abs(a) < .05 || !W || !H) return { ...r, a: 0 };
    const c = Math.abs(Math.cos(a * Math.PI / 180)), s = Math.abs(Math.sin(a * Math.PI / 180)), z = (r.w + r.h) / ((W + H) * (c + s)), w = W * z, h = H * z, x = (r.l + r.r) / 2, y = (r.t + r.b) / 2;
    return { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2, w, h, a };
  };
  JP.turn = ownTurn; JP.frameOf = frameOf;
  JP.putTurn = (d, a) => { const s = JP.targetSel(d); JP.put(s, { ...inline(JP.elOf(d)), rotate: '' }); a = norm(Math.round(a * 10) / 10); JP.render(); if (a || ownTurn(JP.elOf(d))) JP.put(s, { rotate: a + 'deg' }); };
  const DIRS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'], curs = (h, a) => DIRS[(DIRS.indexOf(h) + Math.round(a / 45) + 16) % 8] + '-resize';
  const CURVE = "<path d='M5 15A9.500 9.500 0 0 1 19 15M5 9.500V15h5.500M19 9.500V15h-5.500' fill='none' stroke-linecap='round' stroke-linejoin='round'";
  const curl = a => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><g transform='rotate(${Math.round(a)} 12 12)'>${CURVE} stroke='#fff' stroke-width='4.500'/>${CURVE} stroke='#000' stroke-width='2'/></g></svg>`)}") 12 12, grab`;
  const tr = (x, y, el) => (Math.round(x) || Math.round(y) ? `${JP.area && el ? JP.area.shiftX(el, x) : Math.round(x) + 'px'} ${Math.round(y)}px` : '');
  const inline = e => JP.doc.defaultView.getComputedStyle(e).display === 'inline' ? { display: 'inline-block' } : {};
  const inner = e => { const r = rect(e), c = JP.doc.defaultView.getComputedStyle(e), f = p => parseFloat(c[p]) || 0; return { l: r.l + f('paddingLeft') + f('borderLeftWidth'), r: r.r - f('paddingRight') - f('borderRightWidth'), t: r.t + f('paddingTop') + f('borderTopWidth'), b: r.b - f('paddingBottom') - f('borderBottomWidth') }; };
  JP.nudge = (dx, dy) => { const L = JP.sel.map(d => [d, move(JP.elOf(d))]); if (!L.length) return; JP.snap('nudge'); L.forEach(([d, m]) => { const s = JP.targetSel(d); JP.put(s, { ...inline(JP.elOf(d)), translate: tr(...(q => [m[0] + q[0], m[1] + q[1]])(outer2(JP.elOf(d))(dx, dy)), JP.elOf(d)) }); }); JP.refresh(); JP.emit('geom'); if (window.JPBioFlow) JPBioFlow.later(); };

  JP.align = how => {
    const els = JP.els(); if (!els.length) return;
    const R = els.map(rect); let box;
    if (els.length > 1) box = { l: Math.min(...R.map(r => r.l)), r: Math.max(...R.map(r => r.r)), t: Math.min(...R.map(r => r.t)), b: Math.max(...R.map(r => r.b)) }; else box = inner(els[0].parentElement);
    /* Блок во всю ширину двигать некуда — ровняем его содержимое */
    if (els.length === 1 && 'lcr'.includes(how) && R[0].w >= box.r - box.l - 1) {
      const d = JP.sel[0], flex = /flex/.test(JP.doc.defaultView.getComputedStyle(els[0]).display); JP.snap(); const s = JP.targetSel(d), i = 'lcr'.indexOf(how);
      JP.put(s, flex ? { 'justify-content': ['flex-start', 'center', 'flex-end'][i] } : { 'text-align': ['left', 'center', 'right'][i] }); JP.refresh(); JP.emit('select'); return;
    }
    const D = R.map(() => [0, 0]);
    if (how === 'dx' || how === 'dy') {
      const x = how === 'dx', a = x ? 'l' : 't', w = x ? 'w' : 'h', o = R.map((r, i) => i).sort((p, q) => R[p][a] - R[q][a]);
      const gap = ((x ? box.r - box.l : box.b - box.t) - R.reduce((s, r) => s + r[w], 0)) / (R.length - 1); let at = x ? box.l : box.t;
      o.forEach(i => { D[i][x ? 0 : 1] = at - R[i][a]; at += R[i][w] + gap; });
    } else R.forEach((r, i) => { D[i] = { l: [box.l - r.l, 0], c: [(box.l + box.r - r.l - r.r) / 2, 0], r: [box.r - r.r, 0], t: [0, box.t - r.t], m: [0, (box.t + box.b - r.t - r.b) / 2], b: [0, box.b - r.b] }[how]; });
    const M = els.map(move); JP.snap(); const ds = JP.sel.slice();
    ds.forEach((d, i) => { const s = JP.targetSel(d); JP.put(s, { ...inline(JP.elOf(d)), translate: tr(...(q => [M[i][0] + q[0], M[i][1] + q[1]])(outer2(JP.elOf(d))(...D[i])), JP.elOf(d)) }); });
    JP.refresh(); JP.emit('geom');
  };

  /* ---------- отрисовка рамок ---------- */
  let hover = null, guides = [];
  const mk = (c, r) => { const b = document.createElement('div'); b.className = 'box ' + c; b.style.cssText = `left:${r.l * k}px;top:${r.t * k}px;width:${r.w * k}px;height:${r.h * k}px`; return b; };
  let last = '';
  function paint() {
    requestAnimationFrame(paint); if (UI.mode !== 'edit' || !JP.doc || !JP.doc.defaultView) return;
    const els = JP.els(), R = els.map(els.length === 1 && !JP.pseudo ? frameOf : rect), hv = hover && JP.elOf(hover), gl = gridView(els).concat(gapView(els)), gh = gapHandles(), sig = JSON.stringify([gh, R, hv && rect(hv), guides, k, JP.sel, JP.pop, gl, JP.more, els.length === 1 && els[0].className, els.length === 1 && els[0].closest('details') && els[0].closest('details').open, els.length === 1 && window.JPBioSound && (JPBioSound.of(els[0]) || {}).paused, JP.S.html.length, els.length === 1 && [JP.corners(els[0]).x, JP.corners(els[0]).y], drag && drag.kind, drag && drag.i, drag && drag.c, drag && drag.all]);
    if (sig === last) return; last = sig;
    ov.querySelectorAll('.box,.guide').forEach(e => e.remove());
    gl.forEach(g => put(g));
    if (hv && !els.includes(hv)) { const r = rect(hv), b = mk('hov', r), n = document.createElement('span'); n.className = 'hovname'; n.textContent = JP.nameOf(hover); if (r.t * k < 20) b.classList.add('in'); b.append(n); ov.append(b); }
    R.forEach((r, i) => {
      if (!r.w && !r.h) return; const b = mk('sel', r), n = document.createElement('span'); if (r.a) b.style.transform = `rotate(${r.a}deg)`; n.className = 'tagname'; n.textContent = `${JP.nameOf(JP.sel[i])}${JP.pseudo} · ${Math.round(r.w)}×${Math.round(r.h)}`; const flat = r.a ? mk('tagbox', rect(els[i])) : b, u = r.a ? rect(els[i]) : r; if (R.length < 2) flat.append(n); else if (!i) { /* у группы одна подпись, иначе они закрывают друг друга и ручки */ const g = { l: Math.min(...R.map(q => q.l)), t: Math.min(...R.map(q => q.t)) }, w = Math.max(...R.map(q => q.r)) - g.l, m = mk('tagbox', { ...g, w, h: Math.max(...R.map(q => q.b)) - g.t }); n.textContent = 'Выделено: ' + R.length; if (g.t * k < 22) m.classList.add('in'); m.append(n); ov.append(m); } if (u.t * k < 22) flat.classList.add('in'); if (u.l * k > ov.clientWidth - 260 && u.r * k > 260) { n.style.left = 'auto'; n.style.right = '-2px'; }
      const op = R.length === 1 && !JP.popOf(els[0]) && JP.opens(els[0]), tab = R.length === 1 && els[0].closest('[data-jp-tab][aria-selected=false]');
      const more = R.length === 1 && els[0].closest('[data-jp-more]'); if (more) { const c = document.createElement('button'); c.className = 'chip'; c.textContent = JP.more ? 'Свернуть теги' : 'Показать все'; c.onpointerdown = e => { e.stopPropagation(); JP.allTags(!JP.more); last = ''; }; n.append(c); }
      const chip = (t, title, go) => { const c = document.createElement('button'); c.className = 'chip'; c.textContent = t; c.title = title; c.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); go(c); last = ''; }; n.append(c); };
      if (R.length === 1 && !drag && JP.sel[0].bio !== undefined) {
        if (els[0].parentElement && els[0].parentElement.closest('[data-jps]')) { const c = document.createElement('button'); c.className = 'chip up'; c.textContent = '↑'; c.title = 'Выделить блок, в котором он лежит'; c.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); JP.selectParent(); last = ''; }; n.prepend(c); }
        const fold = JP.area && (els[0].localName === 'details' ? els[0] : els[0].closest('summary') && els[0].closest('summary').parentElement); if (fold && fold.localName === 'details') chip(fold.open ? 'Свернуть' : 'Раскрыть', 'Только здесь, в коде ничего не меняется', () => { fold.open = !fold.open; delete fold.dataset.jpTmp; });
      }
      if (R.length === 1 && !drag && window.JPBioSound) { const a = JPBioSound.of(els[0]); if (a) chip(JPBioSound.empty(a) ? 'Вставить ссылку' : a.paused ? '▶ Слушать' : '❚❚ Пауза', '', () => JPBioSound.flip(a)); }
      const plus = R.length === 1 && !JP.pseudo && !drag && JP.sel[0].bio !== undefined && JPInside.chip(els[0]); if (plus) { const c = document.createElement('button'); c.className = 'chip'; c.textContent = plus[0]; c.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); plus[1](c); }; n.append(c); }
      if (op || tab) { const c = document.createElement('button'); c.className = 'chip'; c.textContent = tab ? 'Показать вкладку' : JP.pop === op ? 'Закрыть окно' : 'Открыть окно'; c.onpointerdown = e => { e.stopPropagation(); if (tab) { JP.siteTab(tab); JP.emit('select'); } else if (JP.pop === op) { JP.pop = ''; JP.mark(); last = ''; } else JP.openWin(op); }; n.append(c); }
      if (R.length === 1 && !JP.pseudo) {
        ['nw', 'ne', 'se', 'sw'].forEach((c, q) => { const x = document.createElement('i'); x.className = 'turnz tz-' + c; x.dataset.turn = c; x.style.cursor = curl(r.a + q * 90 - 45); b.append(x); });
        const x = document.createElement('i'); x.className = 'turnh'; x.dataset.turn = 's'; x.title = 'Повернуть. Shift — шаг 15°, двойной щелчок вернёт прямо'; x.style.cursor = curl(r.a + 180); b.append(x);
      }
      if (R.length === 1 && !JP.pseudo) ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(h => { const x = document.createElement('i'); x.className = 'handle'; x.dataset.h = h; x.style.cssText = `left:${h.includes('w') ? 0 : h.includes('e') ? 100 : 50}%;top:${h.includes('n') ? 0 : h.includes('s') ? 100 : 50}%;cursor:${curs(h, r.a || 0)}`; b.append(x); });
      if (R.length === 1 && !JP.pseudo && Math.min(r.w, r.h) * k >= 46 && JP.doc.defaultView.getComputedStyle(els[0]).display !== 'inline') { const q = JP.corners(els[0]); ['nw', 'ne', 'se', 'sw'].forEach((c, n) => { const x = document.createElement('i'), at = (v, side) => Math.min(Math.max(v * k, 15), side * k / 2 - 12); x.className = 'rh' + (drag && drag.kind === 'rad' && (drag.all || drag.c === n) ? ' on' : ''); x.dataset.r = n; x.title = 'Тяните сразу — скругляется только этот угол. Подержите немного, пока не загорятся все четыре, и тяните — скругляются все. С Alt все углы без ожидания'; x.style.cssText = `${c.includes('w') ? 'left' : 'right'}:${at(q.x[n], r.w)}px;${c.includes('n') ? 'top' : 'bottom'}:${at(q.y[n], r.h)}px`; b.append(x); }); }
      ov.append(b); if (flat !== b) ov.append(flat);
    });
    guides.forEach(put); gh.forEach(g => { const e = document.createElement('div'); e.className = `guide gaph ${g.ax}${g.on ? ' on' : ''}${g.band ? ' band' : ''}`; e.dataset.gap = g.ax; e.dataset.i = g.i; e.title = 'Расстояние между элементами: потяните. С Alt — без шага'; e.style.cssText = `left:${g.l}px;top:${g.t}px;width:${g.w}px;height:${g.h}px`; const s = document.createElement('span'); s.textContent = g.v; e.append(s); ov.append(e); });
  }
  /* Ручки расстояний: у группы — вся полоса между соседями, у ряда или столбика — короткая ручка посередине */
  function gapHandles() {
    if (drag && drag.kind !== 'gap' && drag.on) return []; const S = JP.space(); if (!S) return []; const out = [];
    ['x', 'y'].forEach(ax => { const A = S[ax]; A && A.pairs.slice(0, S.many ? 40 : 3).forEach((p, i) => {
      const x = ax === 'x', L = (x ? p.h : p.w) * k, W = (x ? p.w : p.h) * k; if (L < 8) return; const len = S.many ? L : Math.min(L, 30), wide = S.many ? Math.max(W, 14) : 14, c = [(p.l + p.w / 2) * k, (p.t + p.h / 2) * k];
      out.push({ ax, i, v: Math.round(A.v), band: S.many && W >= 14, on: !!drag && drag.kind === 'gap' && drag.ax === ax && drag.i === i, l: c[0] - (x ? wide : len) / 2, t: c[1] - (x ? len : wide) / 2, w: x ? wide : len, h: x ? len : wide });
    }); }); return out;
  }
  const put = g => { const e = document.createElement('div'); e.className = 'guide ' + g.c; e.style.cssText = Object.entries(g).filter(x => x[0] !== 'c' && x[0] !== 'text').map(([p, v]) => `${p}:${v * k}px`).join(';'); if (g.text) { const t = document.createElement('span'); t.textContent = g.text; e.append(t); } ov.append(e); };
  /* Ячейки сетки Bio вокруг выбранного */
  const cells = (L, extra) => { const rows = L.rows.slice(); if (extra) { const b = rows.length ? rows[rows.length - 1].b + L.rg : L.cols[0] ? L.rect.top + 8 : 0; rows.push({ a: b, b: b + 40 }); } return rows.flatMap(r => L.cols.map(c => ({ c: 'cell', left: c.a, top: r.a, width: c.b - c.a, height: r.b - r.a }))); };
  function gridView(els) {
    if (els.length !== 1 && !(drag && drag.cell)) return []; const e = els[0], sg = e && !e.closest('[data-jps]') && JP.siteGrid.host(e), box = drag && drag.cell ? drag.sg || JP.elOf({ bio: drag.cell.box }) : sg ? sg : JP.grid.is(e) ? e : e && JP.grid.is(e.parentElement) ? e.parentElement : null; if (!box) return [];
    const L = JP.grid.lines(box); return L && L.cols.length * L.rows.length < 200 ? cells(L, drag && drag.cell) : [];
  }
  /* Отступы и стыки: зелёное — поля внутри, оранжевое — снаружи, розовое — расстояние между соседями */
  const styles = e => JP.doc.defaultView.getComputedStyle(e), sides = (c, p) => ['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(c[p + s]) || 0);
  const inFlow = e => { const L = JP.siteGrid.flow(e); return L.some(x => styles(x).display === 'inline') ? [] : L.filter(x => x.getClientRects().length).slice(0, 40); };
  const band = (c, l, t, w, h2, v) => (w > .4 && h2 > .4 ? [{ c, left: l, top: t, width: w, height: h2, ...(v ? { text: String(v) } : {}) }] : []);
  function gapView(els) {
    if (!UI.marks || els.length !== 1 || JP.pseudo || drag && drag.on && !/move/.test(drag.kind)) return []; const e = els[0], moving = drag && drag.on, out = [], seen = new Set(), say = (ax, v) => { const q = ax + v; if (!v || seen.has(q)) return ''; seen.add(q); return v; };
    let kids = moving ? [] : inFlow(e), box = kids.length > 1 ? e : null; if (!box) for (box = drag && drag.sg || e.parentElement; box && box.localName !== 'body'; box = box.parentElement) { kids = inFlow(box); if (kids.length > 1) break; }
    if (!box || box.localName === 'body') return []; const mine = box === e, r = rect(e), c = styles(e);
    if (!mine) { const b = rect(box), d = JP.descOf(box); out.push({ c: 'host', left: b.l, top: b.t, width: b.w, height: b.h, text: moving && d ? 'Внутри: ' + JP.nameOf(d) : '' }); }
    if (!turnOf(e) && !moving) {
      const p = sides(c, 'padding'), bw = ['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(c[`border${s}Width`]) || 0), L = r.l + bw[3], T = r.t + bw[0], R = r.r - bw[1], B = r.b - bw[2], n = v => say('p', Math.round(v));
      out.push(...band('pad', L, T, R - L, p[0], n(p[0])), ...band('pad', L, B - p[2], R - L, p[2], n(p[2])), ...band('pad', L, T + p[0], p[3], B - T - p[0] - p[2], n(p[3])), ...band('pad', R - p[1], T + p[0], p[1], B - T - p[0] - p[2], n(p[1])));
      const m = sides(c, 'margin'), q = v => say('m', Math.round(v)); if (c.display !== 'inline') out.push(...band('mar', r.l, r.t - m[0], r.w, m[0], q(m[0])), ...band('mar', r.l, r.b, r.w, m[2], q(m[2])), ...band('mar', r.l - m[3], r.t, m[3], r.h, q(m[3])), ...band('mar', r.r, r.t, m[1], r.h, q(m[1])));
    }
    const K = kids.map(rect); K.forEach((a, i) => {
      out.push({ c: 'kid', left: a.l, top: a.t, width: a.w, height: a.h });
      let R = null, D = null; K.forEach((b, j) => { if (i === j) return; const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t), ox = Math.min(a.r, b.r) - Math.max(a.l, b.l); if (oy > 1 && b.l >= a.r - .5 && (!R || b.l < R.l)) R = b; if (ox > 1 && b.t >= a.b - .5 && (!D || b.t < D.t)) D = b; });
      if (R) { const t = Math.max(a.t, R.t), v = R.l - a.r; out.push(...band('gap', a.r, t, v, Math.min(a.b, R.b) - t, say('x', Math.round(v)))); } if (D) { const l = Math.max(a.l, D.l), v = D.t - a.b; out.push(...band('gap', l, a.b, Math.min(a.r, D.r) - l, v, say('y', Math.round(v)))); }
    });
    return out;
  }
  requestAnimationFrame(paint);

  /* ---------- мышь ---------- */
  let drag = null, tapped = 0;
  /* Кнопку продержали ради копирования класса: отпускание уже ничего не выделяет */
  JP.heldOn = () => { if (drag && !drag.on) drag.was = null; };
  const pt = e => { const r = ov.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  /* Тонкая линия в пару точек: попасть в неё мышью трудно, поэтому хватает щелчка рядом */
  const slim = (e, x, y) => { let best = null; for (const c of e.children) { if (c.dataset.jps === undefined) continue; const r = c.getBoundingClientRect(), lo = Math.min(r.width, r.height); if (lo > 8 || Math.max(r.width, r.height) < 12) continue; const q = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (q < 6 / k && (!best || q < best.q)) best = { q, c }; } return best && best.c; };
  const hit = (x, y) => { let e = JP.doc.elementFromPoint(x, y); if (e && JP.area) e = slim(e, x, y) || e; if (e && JP.lift) e = JP.lift(e); return e && e.localName !== 'html' && e.localName !== 'body' ? JP.descOf(e) : null; };

  /* Bio бота: классов нет, поэтому уровни считаем по дереву. Подложка целиком берётся щелчком по её краю,
     обёртки вокруг одного блока пропускаются: на вид это тот же блок */
  const alone = e => { const c = e.children.length === 1 && e.firstElementChild; if (!c || /^(details|summary|a)$/.test(e.localName) || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return false; const a = e.getBoundingClientRect(), b = c.getBoundingClientRect(); return Math.abs(a.width - b.width) < 3 && Math.abs(a.height - b.height) < 3; };
  function levels(el) {
    const top = JP.doc.getElementById('jp-bio'), one = top.children.length === 1 && top.firstElementChild, base = one && one.children.length > 1 ? one : top, L = []; if (el === base) return [el];
    for (let e = el; e && e !== base && e !== top; e = e.parentElement) if (e.dataset.jps !== undefined && (e === el || !alone(e))) L.unshift(e); return L;
  }
  const pick = (d, deep) => {
    if (JP.area && d && d.bio !== undefined && !deep) {
      const L = levels(JP.elOf(d)), desc = e => ({ bio: +e.dataset.jps }), cur = JP.sel.length === 1 && JP.els()[0], i = L.indexOf(cur); if (i >= 0) return { d: desc(L[i]), next: L[i + 1] && desc(L[i + 1]) };
      const in1 = cur && L.find(e => cur !== e && cur.contains(e)); if (in1) return { d: desc(in1) };
      return { d: desc(cur && L.find(e => e.parentElement === cur.parentElement) || L[0]) };
    }
    const el = JP.elOf(d), ban = d && d.bio !== undefined && el.closest('.bio-banner'); if (!ban || deep || el === ban) return { d };
    const ch = []; for (let e = el; e && e !== ban; e = e.parentElement) if (e.dataset.jps) ch.unshift(e); const desc = e => ({ bio: +e.dataset.jps }), cur = JP.els()[0], i = ch.indexOf(cur);
    if (i >= 0) return { d: desc(ch[i]), next: ch[i + 1] && desc(ch[i + 1]) };
    return { d: desc(ch.find(e => cur && cur !== ban && e.parentElement === cur.parentElement) || ch[0]) };
  };

  /* Что выделит щелчок: это же обводится, пока мышь просто едет */
  const aim = (raw, e) => { if (!raw || !JP.elOf(raw)) return raw; const { d, next } = pick(raw, e.ctrlKey || e.metaKey), cur = JP.sel.length === 1 && JP.sel[0]; return cur && same(cur, d) && next || d; };
  /* Что под указателем: для меню по правой кнопке */
  JP.at = e => { const [x, y] = pt(e), raw = hit(x, y); return { x, y, raw, d: raw && pick(raw, e.ctrlKey || e.metaKey).d }; }; JP.peek = d => { hover = d; };

  function snapLines(els) {
    const p = els[0].parentElement, c = inner(p), V = [c.l, (c.l + c.r) / 2, c.r], H = [c.t, (c.t + c.b) / 2, c.b];
    [...p.children].slice(0, 60).forEach(s => { if (els.includes(s) || !s.offsetWidth) return; const r = rect(s); V.push(r.l, (r.l + r.r) / 2, r.r); H.push(r.t, (r.t + r.b) / 2, r.b); });
    return { V, H };
  }
  const near = (pos, lines) => { let best = null; pos.forEach(p => lines.forEach(l => { const d = l - p; if (Math.abs(d) < 6 / k && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, l }; })); return best; };

  ov.addEventListener('pointerdown', e => {
    if (e.button || !JP.doc) return; if (window.JPBioFlow) JPBioFlow.flush(); ov.focus({ preventScroll: true }); const [x, y] = pt(e), h = e.target.dataset && e.target.dataset.h;
    const rh = e.target.dataset && e.target.dataset.r;
    const gp = e.target.closest && e.target.closest('.gaph'); if (gp) { const S = JP.space(), A = S && S[gp.dataset.gap]; if (!A) return; drag = { kind: 'gap', ax: gp.dataset.gap, i: +gp.dataset.i, x, y, A, v0: A.v, v: Math.round(A.v) }; ov.setPointerCapture(e.pointerId); return; }
    if (e.target.dataset && e.target.dataset.turn) { const el = JP.els()[0], f = rect(el), cx = (f.l + f.r) / 2, cy = (f.t + f.b) / 2; drag = { kind: 'rot', x, y, cx, cy, a0: ownTurn(el), from: Math.atan2(y - cy, x - cx) }; }
    else if (rh) { const q = JP.corners(JP.els()[0]); const me = drag = { kind: 'rad', c: +rh, x, y, max: q.max, q, r0: q.r, all: e.altKey }; setTimeout(() => { if (drag === me && !me.on) { me.all = me.hold = true; const b = rect(JP.els()[0]); guides = [{ c: 'rnote', left: b.l + b.w / 2, top: b.t + b.h / 2, text: 'Все углы' }]; } }, JP.RADHOLD); }
    else if (h) { drag = { kind: 'size', h, x, y, r: frameOf(JP.els()[0]) }; }
    else {
      const raw = hit(x, y); if (!raw) { JP.select(null); return; } let { d, next } = pick(raw, e.ctrlKey || e.metaKey);
      /* Выделенный блок Bio тянется целиком, за что бы его ни взяли. Щелчок без движения выделит то, что внутри */
      const cur = JP.sel.length === 1 && JP.sel[0], ce = cur && cur.bio !== undefined && !e.shiftKey && JP.elOf(cur), de = JP.elOf(d); if (ce && de && ce !== de && ce.contains(de)) { next = d; d = cur; }
      const on = JP.sel.some(s => same(s, d)); if (e.shiftKey) { JP.select(d, true); return; }
      if (!on) JP.select(d); drag = { kind: 'move', x, y, was: on && JP.sel.length > 1 ? d : on && next || null }; if (!e.altKey && !e.ctrlKey && !e.metaKey) JP.emit('press', e);
    }
    ov.setPointerCapture(e.pointerId);
  });
  /* Стоперы размера: доли родителя, размеры соседей, размер по содержимому */
  const FR = [[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [1, 1]];
  function stopsFor(el) {
    const p = el.parentElement, c = JP.doc.defaultView.getComputedStyle(p), box = inner(p), H = box.b - box.t, g = /flex/.test(c.display) && !/column/.test(c.flexDirection) ? parseFloat(c.columnGap) || 0 : 0, r = frameOf(el), X = [], Y = [];
    const add = (L, v, text, css) => { if (v > 7 && !L.some(q => Math.abs(q.v - v) < 1.5)) L.push({ v, text, css }); };
    const auto = (p1, o) => { const was = el.getAttribute('style'); Object.entries({ rotate: 'none', ...o }).forEach(([n, v]) => el.style.setProperty(n, v, 'important')); const v = el.getBoundingClientRect()[p1]; was === null ? el.removeAttribute('style') : el.setAttribute('style', was); return v; };
    const W = auto('width', { width: '100%', 'max-width': 'none', 'min-width': '0', 'flex-shrink': '0', 'box-sizing': 'border-box' }); /* от чего браузер считает проценты: родитель или ячейка сетки */
    FR.forEach(([a, b]) => { const off = g * (b - a) / b; add(X, W * a / b - off, a === b ? 'вся ширина' : `${a}/${b}`, a === b ? '100%' : off ? `calc(${+(100 * a / b).toFixed(3)}% - ${+off.toFixed(2)}px)` : +(100 * a / b).toFixed(3) + '%'); });
    add(X, Math.min(auto('width', { width: 'max-content', 'max-width': 'none', 'min-width': '0' }), W), 'по содержимому', 'fit-content'); add(Y, auto('height', { height: 'auto', 'max-height': 'none' }), 'по содержимому', 'auto');
    [...p.children].slice(0, 40).forEach(s => { if (s === el || !s.offsetWidth) return; const q = rect(s); add(X, q.w, 'как у соседа'); add(Y, q.h, 'как у соседа'); });
    if (el.localName === 'img' || el.matches('.bio-cover,.bio-image,.pp-uc-avatar-container')) [[1, 1], [4, 3], [16, 9], [3, 4]].forEach(([a, b]) => Y.push({ v: r.w * b / a, ratio: b / a, text: `${a}:${b}` })); if (H > r.h + 4 && !/auto/.test(p.style.height)) add(Y, H, 'вся высота');
    return { X, Y };
  }
  const toStop = (v, L, e) => { if (e.altKey) return { v }; let best = null; L.forEach(s => { const d = Math.abs(s.v - v); if (d < 12 / k && (!best || d < Math.abs(best.v - v))) best = s; }); return best || { v: Math.round(v / 8) * 8 }; };
  /* Куда попадёт блок в сетке */
  function cellOver(x, y, r) {
    if (drag.sg) { const L = JP.grid.lines(drag.sg), it = drag.item, N = L.cols.length, w = Math.min(it.w, N); let c = 1, bd = 1e9; L.cols.forEach((t, i) => { if (i + w <= N && Math.abs(t.a - r.l) < bd) { bd = Math.abs(t.a - r.l); c = i + 1; } }); return { home: true, c, r: L.rows.findIndex(t => y <= t.b + L.rg / 2) + 1 || L.rows.length + 1, w, h: it.h, L }; }
    const me = JP.els()[0]; let box = null; for (let e = JP.doc.elementFromPoint(x, y); e; e = e.parentElement) if (!me.contains(e) && JP.grid.is(e)) { box = e; break; }
    const home = me.parentElement; if (!box || box.contains(home) && box !== home && !drag.left) { const h = rect(home); if (JP.grid.is(home) && x > h.l - 20 && x < h.r + 20 && y > h.t - 20 && y < h.b + 60) box = home; } if (!box) box = JP.grid.is(home) ? home : null; if (!box) return null;
    const L = JP.grid.lines(box); if (!L) return null; const it = box === home ? drag.item : { w: 1, h: 1 }, N = L.cols.length, w = Math.min(it.w, N); let c = 1, bd = 1e9;
    const left = box === home ? r.l : x - (L.cols[0].b - L.cols[0].a) / 2; L.cols.forEach((t, i) => { if (i + w <= N && Math.abs(t.a - left) < bd) { bd = Math.abs(t.a - left); c = i + 1; } });
    let row = L.rows.findIndex(t => y <= t.b + L.rg / 2) + 1; if (!row) row = L.rows.length + 1; return { box: +box.dataset.jps, home: box === home, c, r: row, w, h: it.h, L };
  }
  const span = (t, L) => { const R = L.rows, last = R.length ? R[R.length - 1].b + L.rg : L.rect.top + 8, a = L.cols[t.c - 1].a, b = L.cols[Math.min(L.cols.length, t.c + t.w - 1) - 1].b, top = R[t.r - 1] ? R[t.r - 1].a : last, e = R[t.r + t.h - 2], bot = e ? e.b : Math.max(last, top) + 40; return { left: a, top, width: b - a, height: bot - top }; };

  /* Блок Bio, который стоит поверх страницы: места в сетке у него нет, поэтому он двигается свободно */
  const afloat = e => !!e.closest('[data-jps]') && JP.doc.defaultView.getComputedStyle(e).position === 'absolute';
  function begin() {
    const one = JP.sel.length === 1 && JP.els()[0]; drag.on = true; if (drag.kind === 'rot') { JP.snap(); drag.t = [JP.targetSel(JP.sel[0])]; drag.disp = inline(one); drag.sum = 0; drag.last = drag.from; return; } if (drag.kind === 'rad') { JP.snap(); drag.t = [JP.targetSel(JP.sel[0])]; drag.a = frameOf(one).a; return; }
    if (one && UI.drag === 'flow' && !JP.pseudo && !JP.state && one.closest('[data-jps]') && JP.grid.is(one.parentElement) && (!JP.area || (JP.grid.lines(one.parentElement) || { cols: [] }).cols.length > 1)) { drag.item = JP.grid.items(one.parentElement).find(i => i.n === JP.sel[0].bio); if (drag.item) { drag.cells = true; drag.r = drag.kind === 'size' ? frameOf(one) : rect(one); return; } }
    const sg = one && UI.drag === 'flow' && !JP.pseudo && !JP.state && !one.closest('[data-jps]') && JP.siteGrid.host(one.parentElement); if (sg) { const it = JP.siteGrid.itemOf(sg, one); if (it && (drag.kind === 'move' || it.e === one)) { drag.sg = sg; drag.item = it; drag.cells = true; drag.r = rect(it.e); return; } }
    JP.snap(); drag.undo = true; let start = null;
    if (drag.kind === 'move' && UI.drag === 'flow' && (JP.sel.length > 1 || !one || afloat(one) || !one.closest('[data-jps]') && !JP.siteFlow(one))) drag.loose = true;
    if (drag.kind === 'move' && UI.drag === 'flow' && !drag.loose) { drag.flow = JP.sel.length === 1 && JP.sel[0].bio !== undefined; if (!drag.flow) { drag.site = JP.sel.length === 1 && JP.siteFlow(JP.els()[0]); } return; }
    if (drag.alt && drag.kind === 'move' && !JP.pseudo && !JP.state && JP.sel.every(d => d.bio !== undefined)) { JP.target = null; start = JP.els().map(rect); JP.act.twins(); drag.copy = true; if (JP.sel.length !== start.length) start = null; }
    drag.t = JP.sel.map(d => JP.targetSel(d)); const els = JP.els();
    drag.out = els.map(outer2); drag.m = els.map(move); drag.disp = els.map(inline); drag.r0 = els.map(rect); if (start) { /* копия начинает там же, где оригинал */ drag.m = drag.m.map((m, i) => { const q = drag.out[i](start[i].l - drag.r0[i].l, start[i].t - drag.r0[i].t); return [m[0] + q[0], m[1] + q[1]]; }); drag.r0 = start; } drag.snap = snapLines(els); if (drag.kind === 'size') drag.stops = stopsFor(els[0]);
    drag.many = drag.kind === 'size' && JP.doc.querySelectorAll(drag.t[0]).length > 1;
  }
  /* ---------- блок внутрь другого блока ----------
     Одни правила для страницы, «Слоёв» и панели блоков: куда можно положить, рядом с чем он встанет */
  const LOCK = /^(li|td|th|tr|tbody|thead|summary|dt|dd|br)$/;
  /* Можно ли унести блок из его места: пункт списка и слово внутри текста остаются у своих */
  JP.canNest = el => { if (!el || el.dataset.jps === undefined || LOCK.test(el.localName) || el.matches('.bio-banner') || JP.doc.defaultView.getComputedStyle(el).display === 'inline' && el.localName !== 'img') return false; const p = el.parentElement, H = p && p.dataset.jps !== undefined && JPInside.host(p); return !(H && H.def) && !(p && p.dataset.jps !== undefined && JP.isText(p) && !/flex|grid/.test(JP.doc.defaultView.getComputedStyle(p).display)); };
  /* Место внутри блока: сам блок или его тело, например содержимое раскрывашки */
  JP.roomIn = p => {
    if (!p || p.dataset.jps === undefined || p.closest('[aria-hidden=true]')) return null; const H = JPInside.host(p); if (H && H.def) return null; const e = H && H.free ? H.e : p.localName === 'details' && !/\bbio-/.test(p.className) ? p : null;
    return e && !(JP.isText(e) && !/flex|grid/.test(JP.doc.defaultView.getComputedStyle(e).display)) ? e : null;
  };
  /* Сетка с настоящими колонками. В Bio бота ячейки не прописываются: у него один код на все экраны */
  const celled = e => !JP.area && JP.grid.is(e) && !!JP.grid.lines(e);
  const kidsIn = (e, me) => [...e.children].filter(c => c.dataset.jps !== undefined && c !== me && !/^(br|summary)$/.test(c.localName) && !afloat(c));
  const besideOf = (L, box, x, y, a) => {
    const n = near1(L, x, y); if (!n) return { box, line: { c: 'target', left: a.l, top: a.t, width: a.w, height: a.h, text: box === null ? 'В Bio' : 'Внутрь' } };
    const s = L.find(e => e !== n.e && Math.abs(rect(e).t - n.r.t) < 4 && Math.abs(rect(e).l - n.r.l) > 4), after = s ? x > (n.r.l + n.r.r) / 2 : y > (n.r.t + n.r.b) / 2;
    return { to: +n.e.dataset.jps, after, box, line: s ? { c: 'drop', left: (after ? n.r.r : n.r.l) - 2, top: n.r.t, height: n.r.h } : { c: 'drop', left: n.r.l, top: (after ? n.r.b : n.r.t) - 2, width: n.r.w } };
  };
  /* mid — блок тянут по сетке: внутрь соседа он попадает только с середины, по краям остаётся обычная перестановка */
  function nestAt(x, y, me, mid) {
    const bio = JP.doc.getElementById('jp-bio'), home = me.parentElement; let p = JP.doc.elementFromPoint(x, y); if (!p || !bio.contains(p) || me.contains(p)) return null; const S = JP.arrange && JP.arrange.side(x, y, me, k, bio); if (S) return S;
    for (; p && p !== bio; p = p.parentElement) {
      const e = JP.roomIn(p); if (!e || me.contains(e)) continue; const r = rect(p), m = mid && !p.contains(me), q = m ? r.h / 4 : Math.min(6 / k, r.h / 5);
      if (Math.min(y - r.t, r.b - y) < q || m && Math.min(x - r.l, r.r - x) < r.w / 6) continue;
      const box = +e.dataset.jps, shown = rect(e).h > 1; if (mid && e === home) return null;
      if (mid && e.contains(home)) { const h = rect(home); if (x > h.l - 20 && x < h.r + 20 && y > h.t - 20 && y < h.b + 20) return null; }
      if (celled(e)) { if (mid) return null; const L = JP.grid.lines(e), i = L.cols.findIndex(t => x <= t.b + L.cg / 2), c = (i < 0 ? L.cols.length - 1 : i) + 1, row = L.rows.findIndex(t => y <= t.b + L.rg / 2) + 1 || L.rows.length + 1, t = { c, r: row, w: 1, h: 1 }; return { box, cell: t, line: { c: 'target', ...span(t, L), text: `ряд ${row}, колонка ${c}` } }; }
      const L = shown ? kidsIn(e, me) : []; if (!L.length && e === home) return null; const t = besideOf(L, box, x, y, r); t.name = JP.nameOf({ bio: +p.dataset.jps }); t.frame = e === home ? null : r; return t;
    }
    if (mid && !JP.area) return null; const L = kidsIn(bio, me); return L.length ? besideOf(L, null, x, y, rect(bio)) : home === bio ? null : { box: null, line: { c: 'target', ...(r => ({ left: r.l, top: r.t, width: r.w, height: r.h }))(rect(bio)), text: 'В Bio' } };
  }
  JP.nestAt = nestAt;
  const nestGuides = (t, x, y, me, copy) => {
    const q = rect(me), into = t.side ? `${JPLang.t('В одну линию')}: ${JPLang.t(t.name)}` : t.frame ? `${JPLang.t('Внутрь')}: ${JPLang.t(t.name)}` : '';
    guides = [t.frame && t.line.c === 'drop' && { c: 'nest', left: t.frame.l, top: t.frame.t, width: t.frame.w, height: t.frame.h }, t.line, { c: 'ghost lift', left: q.l + x - drag.x, top: q.t + y - drag.y, width: q.w, height: Math.min(q.h, 160), text: [copy ? JPLang.t('Копия') : '', into].filter(Boolean).join('. ') || JP.nameOf(JP.sel[0]) }].filter(Boolean);
  };
  /* Прежнее место в сетке и сдвиг на новом месте не нужны */
  const unplace = d => {
    const s = JP.peekBase(d), P = ['grid-column', 'grid-row', 'grid-area', 'translate']; if (s) Object.values(JP.S.visual).forEach(v => { if (!v[s]) return; P.forEach(p => delete v[s][p]); if (!Object.keys(v[s]).length) delete v[s]; });
    if (window.JPBio) JP.editHtml(all => { const e = all[d.bio]; if (/grid-/.test(e.getAttribute('style') || '')) P.slice(0, 3).forEach(p => JPBio.setCss(e, p, '')); });
  };
  /* t: { to, after } — рядом с блоком, { box } — в конец блока (null — всё Bio), { box, cell } — в ячейку */
  JP.dropAt = (n, t, copy) => { if (!JP.area || t.cell) return dropAt(n, t, copy); JP.snap(); JP.hold(() => { dropAt(n, t, copy); JP.arrange.settle(t); }); JP.refresh(); JP.emit('select'); };
  const dropAt = (n, t, copy) => {
    if (copy) { JP.act.copy(n, t.cell ? { cell: { ...t.cell, box: t.box } } : { drop: t }); if (!t.cell && t.frame !== null) { JP.hold(() => unplace(JP.sel[0])); JP.refresh(); JP.emit('select'); } return; }
    if (t.cell) return JP.grid.moveInto(n, t.box, { c: t.cell.c, r: t.cell.r });
    JP.snap(); let moved = false;
    JP.editHtml((all, root) => {
      const e = all[n], ref = t.to === undefined ? null : all[t.to], dest = ref ? ref.parentNode : t.box === null ? root : all[t.box]; if (e.contains(dest) || e === ref) return; moved = dest !== e.parentNode;
      const w = e.previousSibling, ws = w && w.nodeType === 3 && !w.data.trim() ? w.data : ''; if (ws) w.remove(); ref ? t.after ? ref.after(ws, e) : ref.before(e, ws) : dest.append(ws, e); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(e) }];
    });
    JP.target = null; if (moved) { JP.render(); unplace(JP.sel[0]); } JP.refresh(); JP.emit('select');
  };

  let lastMove = null, altUsed = false;
  const setAlt = on => { if (drag.alt === on) return; drag.alt = on; if (on) altUsed = true; ov.classList.toggle('copying', on && !!JP.sel.length && JP.sel.every(d => d.bio !== undefined) && drag.kind === 'move'); };
  /* Alt нажали или отпустили, не двигая мышь. Меню браузера от него не открывается */
  const alt = e => { if (e.key !== 'Alt' || !drag && !altUsed) return; e.preventDefault(); if (e.type === 'keyup') altUsed = false; if (drag && drag.on && lastMove) onMove({ clientX: lastMove.clientX, clientY: lastMove.clientY, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.type === 'keydown' }); };
  window.addEventListener('keydown', alt); window.addEventListener('keyup', alt);
  const onMove = e => {
    if (!JP.doc) return; const [x, y] = pt(e);
    if (!drag) { hover = UI.mode === 'edit' ? aim(hit(x, y), e) : null; return; } lastMove = e; setAlt(!!e.altKey);
    if (drag.kind === 'gap') { const q = drag.ax === 'x' ? x - drag.x : y - drag.y; if (!drag.on) { if (Math.abs(q) * k < 3) return; hover = null; drag.on = true; JP.snap(); } const v = JP.spaceStop(drag.v0 + q, e.altKey, k); if (v !== drag.v) { drag.v = v; drag.A.set(v); JP.refresh(); JP.emit('space', drag); } return; }
    let dx = x - drag.x, dy = y - drag.y; if (!drag.on) { if (Math.hypot(dx, dy) * k < 4) return; hover = null; begin(); }
    guides = [];
    if (drag.kind === 'rot') {
      const now = Math.atan2(y - drag.cy, x - drag.cx), step = Math.atan2(Math.sin(now - drag.last), Math.cos(now - drag.last)); drag.sum += step * 180 / Math.PI; drag.last = now;
      let a = norm(drag.a0 + drag.sum); if (e.shiftKey) a = norm(Math.round(a / 15) * 15); else if (!e.altKey) { const q = Math.round(a / 45) * 45; a = Math.abs(a - q) < 3 ? norm(q) : Math.round(a); } else a = Math.round(a * 10) / 10;
      JP.put(drag.t[0], { ...drag.disp, rotate: a + 'deg' }); live(); guides.push({ c: 'rnote', left: drag.cx, top: drag.cy, text: a + '°' }); JP.emit('geom'); return;
    }
    const lean = drag.kind === 'size' ? drag.r.a : drag.kind === 'rad' ? drag.a : 0; if (lean) [dx, dy] = spin(dx, dy, -lean);
    if (drag.kind === 'rad') {
      if (!drag.picked) { drag.picked = true; drag.held = drag.c; drag.c = JP.radPick(drag.c, dx, dy, drag.r0, drag.max, drag.hold || e.altKey); }
      /* все углы вместе: встают по тому, который держат, и меняются от него */ const i = drag.c, all = drag.all = !!(drag.hold || e.altKey), d = ((i === 0 || i === 3 ? dx : -dx) + (i < 2 ? dy : -dy)) / 2, o = !all && JP.radGo(drag.q, i, d, e.ctrlKey), v = all ? JP.radStop(Math.min(drag.max, drag.r0[drag.held]) + d, drag.max, e.ctrlKey) : o.v; JP.putRadius(JP.sel[0], all ? Array(4).fill(v) : JP.radOne(drag.q, i, v)); live();
      const b = rect(JP.els()[0]); guides.push({ c: 'rnote', left: b.l + b.w / 2, top: b.t + b.h / 2, text: all && v === drag.max && v ? `${v} px, круг` : o && v === o.lim && v ? `${v} px, до упора` : v + ' px' }); JP.emit('radius'); return;
    }
    if (drag.cells && drag.kind === 'move' && !drag.sg && JP.sel.length === 1) { if (drag.can === undefined) drag.can = JP.canNest(JP.els()[0]); drag.nest = drag.can ? nestAt(x, y, JP.els()[0], true) : null; if (drag.nest) { drag.cell = null; return nestGuides(drag.nest, x, y, JP.els()[0], drag.alt); } }
    if (drag.cells) return cellDrag(x, y, dx, dy);
    if (drag.kind === 'move' && UI.drag === 'flow' && !drag.loose) { if (drag.flow) flowOver(x, y); else if (drag.site) siteOver(x, y); return; }
    if (drag.kind === 'move') {
      if (e.shiftKey) Math.abs(dx) > Math.abs(dy) ? dy = 0 : dx = 0;
      if (!e.altKey || drag.copy) {
        const R = drag.r0, b = { l: Math.min(...R.map(r => r.l)) + dx, r: Math.max(...R.map(r => r.r)) + dx, t: Math.min(...R.map(r => r.t)) + dy, b: Math.max(...R.map(r => r.b)) + dy };
        const v = near([b.l, (b.l + b.r) / 2, b.r], drag.snap.V), h = near([b.t, (b.t + b.b) / 2, b.b], drag.snap.H);
        if (v && !(e.shiftKey && !dx)) { dx += v.d; guides.push({ c: 'v', left: v.l }); } if (h && !(e.shiftKey && !dy)) { dy += h.d; guides.push({ c: 'h', top: h.l }); }
      }
      drag.t.forEach((s, i) => { if (drag.t.indexOf(s) === i) JP.put(s, { ...drag.disp[i], translate: tr(...(([a, b]) => [drag.m[i][0] + a, drag.m[i][1] + b])(drag.out[i](dx, dy)), JP.els()[i]) }); }); live(); if (window.JPBioFlow && JP.sel.length === 1 && !e.ctrlKey && !e.metaKey) { const q = JPBioFlow.line(JP.els()[0]); if (q) guides.push(q); } return;
    }
    const o = drag.r, h = drag.h, s = drag.t[0], q = {}; drag.unit = drag.unit || { ...(JP.S.visual[UI.scope][s] || {}) }; let L = o.l, Rr = o.r, T = o.t, B = o.b;
    if (h.includes('e')) Rr += dx; if (h.includes('w')) L += dx; if (h.includes('s')) B += dy; if (h.includes('n')) T += dy;
    const west = h.includes('w'), north = h.includes('n');
    /* В Bio край останавливается у рамки: дальше сайт его обрежет */
    if (JP.area && !o.a && !drag.many && !e.ctrlKey) { const s = rect(JP.doc.getElementById('jp-bio')); if (h.includes('e') && o.r <= s.r + 1) Rr = Math.min(Rr, s.r); if (west && o.l >= s.l - 1) L = Math.max(L, s.l); }
    if (/[ew]/.test(h)) {
      const z = toStop(Math.max(8, Rr - L), drag.stops.X, e); west ? L = Rr - z.v : Rr = L + z.v; q.width = z.css || (JP.area ? JP.area.fluidW(JP.els()[0], z.v, drag.unit.width) : JPUnits.keep(JP.els()[0], 'width', z.v, drag.unit.width)); q['max-width'] = 'none'; q['min-width'] = '0'; drag.note = z.text || Math.round(z.v) + ' px';
      drag.stops.X.forEach(t => { const on = t === z; guides.push({ c: 'stop v' + (on ? ' on' : ''), left: west ? o.r - t.v : o.l + t.v, top: o.t - 12 / k, height: on ? Math.max(o.h, B - T) + 24 / k : 8 / k, ...(on ? { text: t.text } : {}) }); });
    }
    if (/[ns]/.test(h)) {
      const SY = drag.stops.Y.map(t => t.ratio ? { ...t, v: (Rr - L) * t.ratio } : t); let z = toStop(Math.max(8, B - T), SY, e); if (/[ew]/.test(h) && e.shiftKey) z = { v: (Rr - L) * o.h / o.w }; north ? T = B - z.v : B = T + z.v; q.height = z.css || JPUnits.keep(JP.els()[0], 'height', z.v, drag.unit.height); q['max-height'] = 'none';
      SY.forEach(t => { const on = t === z; guides.push({ c: 'stop h' + (on ? ' on' : ''), top: north ? o.b - t.v : o.t + t.v, left: o.l - 12 / k, width: on ? Math.max(o.w, Rr - L) + 24 / k : 8 / k, ...(on ? { text: t.text } : {}) }); });
    }
    JP.put(s, { ...drag.disp[0], ...q, 'box-sizing': 'border-box' }); live();
    if (o.a) {
      /* У повёрнутого стоперы рисуем подписью: их линии стояли бы не вдоль рамки */
      guides = guides.filter(g => g.c.endsWith(' on') && g.text).map(g => g.text).slice(0, 1).map(text => ({ c: 'rnote', left: (o.l + o.r) / 2, top: (o.t + o.b) / 2, text }));
      if (!drag.many) { const el = JP.els()[0], f = frameOf(el), m = move(el), ax = h.includes('e') ? -.5 : west ? .5 : 0, ay = h.includes('s') ? -.5 : north ? .5 : 0, at = q => { const p = spin(ax * q.w, ay * q.h, o.a); return [(q.l + q.r) / 2 + p[0], (q.t + q.b) / 2 + p[1]]; }, A = at(o), B2 = at(f), D = drag.out[0](A[0] - B2[0], A[1] - B2[1]); if (Math.hypot(...D) > .6) { JP.put(s, { translate: tr(m[0] + D[0], m[1] + D[1], el) }); live(); } }
    } else if (!drag.many) { /* держим противоположный край на месте */
      const el = JP.els()[0], r = rect(el), m = move(el), fx = /[ew]/.test(h) ? (h.includes('w') ? o.r - r.r : o.l - r.l) : 0, fy = /[ns]/.test(h) ? (h.includes('n') ? o.b - r.b : o.t - r.t) : 0;
      if (JP.area && JP.area.soleRoot(el)) { JP.put(s, { translate: '', 'margin-left': 'auto', 'margin-right': 'auto' }); live(); }
      else if (Math.abs(fx) > .6 || Math.abs(fy) > .6) { const q = drag.out[0](fx, fy); JP.put(s, { translate: tr(m[0] + q[0], m[1] + q[1], el) }); live(); }
    }
  };
  ov.addEventListener('pointermove', onMove);
  /* Перенос и растяжка по ячейкам сетки */
  function cellDrag(x, y, dx, dy) {
    const r = drag.r;
    if (drag.kind === 'size') {
      const box = drag.sg || JP.els()[0].parentElement, L = JP.grid.lines(box), h = drag.h, i = drag.item, t = { c: i.c, r: i.r, w: i.w, h: i.h }, N = L.cols.length;
      const col = v => L.cols.reduce((b, c, n) => Math.abs((c.a + c.b) / 2 - v) < Math.abs((L.cols[b].a + L.cols[b].b) / 2 - v) ? n : b, 0) + 1, line = (T, key, v) => T.reduce((b, c, n) => Math.abs(c[key] - v) < Math.abs(T[b][key] - v) ? n : b, 0) + 1; void col;
      if (h.includes('e')) t.w = Math.max(1, line(L.cols, 'b', r.r + dx) - t.c + 1); if (h.includes('w')) { const c = Math.min(i.c + i.w - 1, line(L.cols, 'a', r.l + dx)); t.w = i.c + i.w - c; t.c = c; }
      if (h.includes('s')) { t.h = Math.max(1, line(L.rows, 'b', r.b + dy) - t.r + 1); if (r.b + dy > L.rows[L.rows.length - 1].b + 24) t.h = Math.max(t.h, L.rows.length + 2 - t.r); } if (h.includes('n')) { const q = Math.min(i.r + i.h - 1, line(L.rows, 'a', r.t + dy)); t.h = i.r + i.h - q; t.r = q; }
      drag.cell = { box: +box.dataset.jps || 0, home: true, ...t }; guides.push({ c: 'target', ...span(t, L), text: `${t.w} из ${N}` + (t.h > 1 ? `, рядов ${t.h}` : '') }); return;
    }
    const g = { l: r.l + dx, t: r.t + dy }; const t = cellOver(x, y, g); drag.cell = t; if (t) guides.push({ c: 'target', ...span(t, t.L), text: (drag.alt && !drag.sg ? 'Копия: ' : '') + `ряд ${t.r}, колонка ${t.c}` }); guides.push({ c: 'ghost', left: g.l, top: g.t, width: r.w, height: r.h });
  }
  function flowOver(x, y) {
    drag.drop = null; const me = JP.els()[0]; if (!me) return; if (drag.can === undefined) drag.can = JP.canNest(me);
    if (drag.can) { const q = nestAt(x, y, me); if (q) { drag.drop = q; nestGuides(q, x, y, me, drag.alt); } return; }
    let t = JP.doc.elementFromPoint(x, y); t = t && t.closest('[data-jps]'); if (!t || !me) return;
    while (t && t.parentElement !== me.parentElement && !t.parentElement.contains(me) && t.parentElement.closest('[data-jps]')) t = t.parentElement;
    if (!t || t === me || me.contains(t) || t.contains(me)) return;
    const r = rect(t), sib = t.nextElementSibling || t.previousElementSibling, sr = sib && rect(sib), row = sr && Math.abs(sr.t - r.t) < Math.min(sr.h, r.h) / 2 && Math.abs(sr.l - r.l) > 4;
    const after = row ? x > (r.l + r.r) / 2 : y > (r.t + r.b) / 2; drag.drop = { to: +t.dataset.jps, after };
    if (drag.alt) { const q = rect(me); return void (guides = [{ c: 'ghost lift', left: q.l + x - drag.x, top: q.t + y - drag.y, width: q.w, height: Math.min(q.h, 160), text: 'Копия' }, row ? { c: 'drop', left: (after ? r.r : r.l) - 2, top: r.t, height: r.h } : { c: 'drop', left: r.l, top: (after ? r.b : r.t) - 2, width: r.w }]); }
    guides = [row ? { c: 'drop', left: (after ? r.r : r.l) - 2, top: r.t, height: r.h } : { c: 'drop', left: r.l, top: (after ? r.b : r.t) - 2, width: r.w }];
  }
  /* Перестановка частей сайта: рядом с чем отпустили */
  const mark = (r, row, after) => { guides = [row ? { c: 'drop', left: (after ? r.r : r.l) - 2, top: r.t, height: r.h } : { c: 'drop', left: r.l, top: (after ? r.b : r.t) - 2, width: r.w }]; };
  function siteOver(x, y) {
    const f = drag.site; drag.drop = null; let best = null;
    f.items.forEach((it, i) => { if (i === f.at) return; const r = rect(it.el); if (!r.w) return; const dx = Math.max(r.l - x, 0, x - r.r), dy = Math.max(r.t - y, 0, y - r.b), q = Math.hypot(dx, dy); if (!best || q < best.q) best = { q, i, r }; });
    if (!best) return; const o = f.items.find((it, i) => i !== best.i && i !== f.at) || f.items[f.at], or = rect(o.el), row = Math.abs(or.t - best.r.t) < 4 && Math.abs(or.l - best.r.l) > 4, after = row ? x > (best.r.l + best.r.r) / 2 : y > (best.r.t + best.r.b) / 2;
    drag.drop = { to: best.i, after }; mark(best.r, row, after); const me = rect(f.items[f.at].el), nm = JP.pieceName && f.items[best.i].k ? JP.pieceName[f.items[best.i].k] : '';
    f.items.forEach((it, i) => { if (i === f.at) return; const r = rect(it.el); if (r.w) guides.unshift({ c: 'cell', left: r.l, top: r.t, width: r.w, height: r.h }); });
    guides.push({ c: 'ghost lift', left: me.l + x - drag.x, top: me.t + y - drag.y, width: me.w, height: Math.min(me.h, 160), text: nm ? `${after ? 'После' : 'Перед'}: ${nm}` : JP.nameOf(JP.sel[0]) });
  }
  /* Операции над HTML возвращают новое выделение */
  JP.moveNode = (from, to, after) => { JP.editHtml((all, root) => { const n = all[from], t = all[to], w = n.previousSibling, ws = w && w.nodeType === 3 && !w.data.trim() ? w.data : ''; if (ws) w.remove(); after ? t.after(ws, n) : t.before(n, ws); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(n) }]; }); };
  function end(e) {
    if (!drag) return; const d = drag; drag = null; guides = []; lastMove = null; ov.classList.remove('copying'); if (d.kind === 'gap') { if (d.on) { JP.refresh(); JP.emit('select'); } else if (JP.sel.length === 1) { /* просто щелчок: ручка не мешает выбрать то, что под ней */ const u = hit(d.x, d.y); if (u) JP.select(u); } return; } const dupe = d.on && d.kind === 'move' && !d.copy && e.type === 'pointerup' && e.altKey;
    /* двойной щелчок по ручке: указатель захвачен холстом, поэтому считаем щелчки сами */
    if (!d.on && d.kind === 'rot') { const now = Date.now(), two = now - tapped < 450; tapped = now; if (two && ownTurn(JP.els()[0])) { JP.snap(); JP.putTurn(JP.sel[0], 0); JP.refresh(); JP.emit('select'); } return; }
    if (!d.on) { if (d.was) JP.select(d.was); return; }
    if (d.cells && d.nest) { if (e.type === 'pointerup') JP.dropAt(JP.sel[0].bio, d.nest, dupe); return; }
    if (d.cells) { const t = d.cell, n = JP.sel[0].bio, i = d.item; if (!t) return; if (d.sg) { if (['c', 'r', 'w', 'h'].some(p => t[p] !== i[p])) JP.siteGrid.place(d.sg, i.k, { c: t.c, r: t.r, w: t.w, h: t.h }); return; } if (dupe) { JP.act.copy(n, { cell: t }); return; } if (!t.home) JP.grid.moveInto(n, t.box, { c: t.c, r: t.r }); else if (['c', 'r', 'w', 'h'].some(p => t[p] !== i[p])) JP.grid.place(n, { c: t.c, r: t.r, w: t.w, h: t.h }); return; }
    /* Несколько блоков одной сетки с Alt: копии встают в ячейки, а не висят поверх оригиналов */
    if (d.loose && d.on && e.altKey && e.type === 'pointerup' && d.r0 && !JP.pseudo && !JP.state) {
      const p = JP.els()[0].parentElement; if (JP.sel.length > 1 && JP.sel.every(s => s.bio !== undefined) && JP.grid.is(p) && JP.els().every(x => x.parentElement === p)) {
        const [x, y] = pt(e), dx = x - d.x, dy = y - d.y, r = d.r0[0]; JP.undo(); const L = JP.grid.lines(JP.els()[0].parentElement), me = JP.grid.items(JP.els()[0].parentElement).find(i => i.n === JP.sel[0].bio), last = L.rows[L.rows.length - 1], near = (T, v) => T.reduce((b, t, i) => (Math.abs(t.a - v) < Math.abs(T[b].a - v) ? i : b), 0) + 1;
        const dc = near(L.cols, r.l + dx) - me.c, dr = (last && r.t + dy > (last.a + last.b) / 2 ? L.rows.length + 1 : near(L.rows, r.t + dy)) - me.r; JP.grid.copies(JP.sel.map(s => s.bio), dc || dr ? { dc, dr } : {}); return;
      }
    }
    if (d.kind === 'rot') { const s = JP.sel[0]; JP.putTurn(s, parseFloat((JP.S.visual[UI.scope][d.t[0]] || {}).rotate) || 0); }
    if (d.kind === 'move' && d.t && !d.site && !d.flow && window.JPBioFlow && e.type === 'pointerup') e.ctrlKey || e.metaKey ? JPBioFlow.mark(true) : JPBioFlow.land();
    if (d.site && d.drop) d.site.move(d.site.at, d.drop.to, d.drop.after);
    if (d.flow && d.can && d.drop) { if (e.type !== 'pointerup') { JP.dropSnap(); return; } JP.dropSnap(); JP.dropAt(JP.sel[0].bio, d.drop, dupe); return; }
    if (d.flow && dupe) { JP.dropSnap(); JP.act.copy(JP.sel[0].bio, { drop: d.drop }); return; }
    if (d.flow && d.drop) JP.moveNode(JP.sel[0].bio, d.drop.to, d.drop.after);
    JP.refresh(); JP.emit('select');
  }
  ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', end); ov.addEventListener('pointerleave', () => { if (!drag) hover = null; });

  /* ---------- плашку из панели можно вытянуть прямо на экран ----------
     Над Bio блок встаёт в ячейку или между соседями. В режиме «Свободно», с Ctrl или вне Bio он встаёт точно под указатель. */
  const HOLDS = '.bio-row,.bio-col,.bio-grid,.bio-spoiler-body,.bio-tab-body,.bio-mark-body,.bio-win-body,.bio-room-body,.bio-reveal-in', FREEW = 280;
  const near1 = (L, x, y) => { let b = null; L.forEach(e => { const r = rect(e); if (!r.w && !r.h) return; const q = Math.hypot(Math.max(r.l - x, 0, x - r.r), Math.max(r.t - y, 0, y - r.b)); if (!b || q < b.q) b = { q, e, r }; }); return b; };
  function pullTo(x, y, free) {
    const bio = JP.doc.getElementById('jp-bio'), area = bio.closest('.pp-uc-about-me') || bio, a = rect(area), pad = 12 / k; if (JP.area ? false : free || x < a.l - pad || x > a.r + pad || y < a.t - pad || y > a.b + pad) return { free: true, x, y };
    const S = JP.area && JP.arrange.side(x, y, null, k, bio); if (S) return { ...S, line: { ...S.line, text: `${JPLang.t('В одну линию')}: ${JPLang.t(S.name)}` } };
    const beside = (L, box) => besideOf(L, box, x, y, a), own = e => kidsIn(e);
    let p = JP.doc.elementFromPoint(x, y); if (!p || !bio.contains(p)) { const n = near1([...bio.children].filter(c => JP.grid.is(c) || c.matches('.bio-banner')), x, y); all = near1(own(bio), x, y); /* ближе всего баннер — блок встаёт в него, а не под ним */ p = n && (n.q < 40 / k || all && all.e === n.e) ? n.e : bio; }
    for (; p && p !== bio; p = p.parentElement) {
      if (p.dataset.jps === undefined || p.matches('ul,ol')) continue; const room = JP.roomIn(p); if (!room && (JP.area || !(JPFlex.any(p) || p.matches(HOLDS)))) continue; const r = rect(p);
      /* у самого края вложенного контейнера блок встаёт рядом с ним, а не внутрь */
      if (p.parentElement !== bio && Math.min(y - r.t, r.b - y) < Math.min(8 / k, r.h / 5) && p.parentElement.dataset.jps !== undefined) continue;
      if (JP.area || !JP.grid.is(p)) { const e = room || p, q = beside(rect(e).h > 1 ? own(e) : [], +e.dataset.jps); if (q.to === undefined) q.line = { c: 'target', left: r.l, top: r.t, width: r.w, height: r.h, text: 'Внутрь' }; return q; }
      const L = JP.grid.lines(p); if (!L) return beside([p], null); const N = L.cols.length, w = N > 4 ? Math.ceil(N / 3) : 1, i = L.cols.findIndex(t => x <= t.b + L.cg / 2), c = Math.min(N - w + 1, (i < 0 ? N - 1 : i) + 1), row = L.rows.findIndex(t => y <= t.b + L.rg / 2) + 1 || L.rows.length + 1, t = { box: +p.dataset.jps, c, r: row, w, h: 1 };
      return { cell: t, box: t.box, line: { c: 'target', ...span(t, L), text: `ряд ${row}, колонка ${c}` } };
    }
    return beside(own(bio), null);
  }
  const outdoors = (x, y) => { const f = rect(JP.doc.getElementById('jp-bio').closest('.pp-uc-about-me') || JP.doc.getElementById('jp-bio')); return x < f.l || x > f.r || y < f.t || y > f.b; };
  function pullDrop(make, t) {
    const away = t.free && outdoors(t.x, t.y); JP.snap(); const html = JP.area ? JP.area.fit(make()) : make(); JP.hold(() => {
      if (!JP.S.theme) { JP.S.theme = JP.emptyTheme(); } JP.grid.cell = null; JP.grid.open = null; let n;
      JP.editHtml((all, root) => {
        const v = JP.tpl(html).content.firstElementChild, ban = t.free && [...root.children].find(e => e.matches('.bio-banner')); v.classList.remove('bio-half'); if (!v.classList.length) v.removeAttribute('class');
        if (t.to !== undefined && !t.free) t.after ? all[t.to].after('\n  ', v) : all[t.to].before(v, '\n  '); else if (t.box !== null && t.box !== undefined) all[t.box].append('  ', v, '\n'); else if (ban) ban.append('  ', v, '\n'); else root.append(root.childNodes.length ? '\n' : '', v);
        n = [...root.querySelectorAll('*')].indexOf(v);
      });
      JP.sel = [{ bio: n }]; JP.target = null; JP.pseudo = JP.state = ''; JP.render();
      if (t.cell) JP.grid.place(n, { c: t.cell.c, r: t.cell.r, w: t.cell.w, h: 1 }, 'add');
      else if (t.free) {
        const s = JP.ownSel({ bio: n }), slim = /^(sticker|tag)/.test((JP.elOf({ bio: n }).className || '').replace('bio-', '')); JP.put(s, { position: 'absolute', left: '0px', top: '0px', 'z-index': '3', margin: '0', ...(slim ? {} : { width: FREEW + 'px', 'max-width': 'none' }) }); JP.render();
        const r = rect(JP.elOf({ bio: n })); JP.put(s, { left: Math.round(t.x - r.l) + 'px', top: Math.round(t.y - r.t) + 'px' });
        /* На узком экране точное место потерялось бы, поэтому там блок встаёт в общий поток */
        if (UI.scope === 'base') (away ? ['tablet', 'mobile'] : ['mobile']).forEach(m => { const V = JP.S.visual[m]; V[s] = { ...V[s], position: 'static', translate: 'none', width: 'auto', 'max-width': '100%', 'grid-column': '1 / -1' }; });
      } else { const b = t.box !== null && t.box !== undefined && JP.elOf({ bio: n }).parentElement; if (JP.area) JP.arrange.settle(t); else if (b && b.dataset.jps !== undefined) JPFlex.fresh(b, n); }
      JP.refresh();
    });
    JP.emit('select'); JP.emit('redraw');
  }
  /* word: плашка с тегом, она умеет вставать внутрь текста */
  JP.pull = (btn, html, word) => {
    btn.addEventListener('dragstart', e => e.preventDefault());
    btn.addEventListener('pointerdown', e => {
      if (e.button || !JP.doc) return; let fl = null, to = null, last = e, raf = 0, map = null;
      /* Карта сетки в панели тоже принимает блок: она сама говорит, куда он встанет, и подсвечивает место */
      const over = v => { const x = document.elementFromPoint(v.clientX, v.clientY); let b = x && x.closest('#pane-banner .board, #pane-banner .fxboard, #pane-banner .fxempty'); if (b && !b._pull) b = null; if (map && map !== b) map._pull(null); map = b; return b ? b._pull(v) : null; };
      const look = v => {
        const s = stage.getBoundingClientRect(), o = ov.getBoundingClientRect(), on = v.clientX >= Math.max(s.left, o.left) && v.clientX <= Math.min(s.right, o.right) && v.clientY >= Math.max(s.top, o.top) && v.clientY <= Math.min(s.bottom, o.bottom), [x, y] = pt(v); guides = []; to = over(v); if (to || !on) return;
        const low = Math.min(s.bottom, o.bottom) - v.clientY, up = v.clientY - Math.max(s.top, o.top); if (low < 36 || up < 36) JP.doc.defaultView.scrollBy({ top: (low < 36 ? 36 - low : up - 36) / 2, behavior: 'instant' });
        const chip = word && JP.chips.at(x, y); if (chip) { to = { chip }; return void guides.push(chip.line); }
        to = pullTo(x, y, UI.drag !== 'flow' || v.ctrlKey || v.metaKey); guides.push(to.free ? { c: 'ghost', left: x, top: y, width: FREEW, height: 90 } : to.line);
      };
      const tick = () => { raf = requestAnimationFrame(tick); if (fl) look(last); };
      const mv = v => { last = v; if (!fl) { if (Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 6) return; if (UI.mode !== 'edit') document.querySelector('#modes [data-mode=edit]').click(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ } fl = JP.grid.float(btn, e); document.body.classList.add('pulling'); hover = null; tick(); } fl.move(v); };
      const stop = go => {
        ['pointermove', 'pointerup', 'pointercancel'].forEach(n => document.removeEventListener(n, n === 'pointermove' ? mv : up)); document.removeEventListener('keydown', esc, true); cancelAnimationFrame(raf); if (!fl) return; if (go) look(last); fl.end(); document.body.classList.remove('pulling'); if (map) map._pull(null); guides = [];
        /* после протяжки браузер пришлёт щелчок по плашке: он не должен добавить второй блок */
        const no = c => { c.preventDefault(); c.stopImmediatePropagation(); }; btn.addEventListener('click', no, true); setTimeout(() => btn.removeEventListener('click', no, true), 0);
        if (go && to) to.chip ? JP.chips.drop(word, to.chip) : pullDrop(html, to);
      };
      const up = v => { if (v.type === 'pointerup') last = v; stop(v.type === 'pointerup'); }, esc = v => { if (v.key === 'Escape') { v.preventDefault(); v.stopPropagation(); stop(false); } };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); document.addEventListener('keydown', esc, true);
    });
    btn.classList.add('pull'); btn.title = btn.title || 'Щёлкните, чтобы добавить, или перетащите в сетку или на экран'; return btn;
  };

  ov.addEventListener('wheel', e => {
    if (!JP.doc || e.ctrlKey) return; e.preventDefault(); const [x, y] = pt(e), q = (e.deltaMode ? 30 : 1) / k, dx = (e.shiftKey ? e.deltaY || e.deltaX : e.deltaX) * q, dy = e.shiftKey ? 0 : e.deltaY * q; let n = JP.doc.elementFromPoint(x, y); const w = JP.doc.defaultView;
    while (n && n !== JP.doc.body && n !== JP.doc.documentElement) { if (dx && n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(w.getComputedStyle(n).overflowX)) { const b = n.scrollLeft; n.scrollBy({ left: dx, behavior: 'instant' }); if (n.scrollLeft !== b) return; } if (dy && n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(w.getComputedStyle(n).overflowY)) { const b = n.scrollTop; n.scrollTop += dy; if (n.scrollTop !== b) return; } n = n.parentElement; }
    w.scrollBy({ top: dy, left: dx, behavior: 'instant' });
  }, { passive: false });

  /* ---------- правка текста двойным щелчком ---------- */
  JP.isText = el => el && el.closest('[data-jps]') && el.textContent.trim() && [...el.children].every(c => /^(b|i|u|s|em|strong|span|br|small|mark|a|font|code|sup|sub)$/.test(c.localName));
  JP.editText = d => {
    if (window.JPBioFlow) JPBioFlow.flush();
    const el = JP.elOf(d); if (!el) return;
    const X = JP.fxText, fx = X && X.has(el) && X.read(el); JP.select(d); if (fx) X.strip(el); el.contentEditable = 'true'; ov.classList.add('off'); frame.focus(); el.focus();
    const g = JP.doc.getSelection(); g.selectAllChildren(el); if (JP.wrap.has(el)) g.collapseToEnd(); let done = false;
    const fin = keep => { if (done) return; done = true; ov.classList.toggle('off', UI.mode !== 'edit'); el.removeEventListener('blur', ok); el.removeEventListener('keydown', key); el.removeAttribute('contenteditable');
      const c = el.cloneNode(true); c.querySelectorAll('[data-jps]').forEach(n => n.removeAttribute('data-jps')); if (JP.tidy) JP.tidy(c); if (fx && c.textContent.trim()) X.put(c, fx); const h = c.innerHTML;
      if (keep) JP.change(() => JP.editHtml(all => { all[d.bio].innerHTML = h; })); else { JP.doc.getElementById('jp-bio').innerHTML = JP.bioHtml(); } JP.emit('select'); };
    const ok = () => fin(true), key = v => { if (v.key === 'Escape') { v.preventDefault(); fin(false); ov.focus(); } if (v.key === 'Enter' && !v.shiftKey) { v.preventDefault(); fin(true); ov.focus(); } };
    el.addEventListener('blur', ok); el.addEventListener('keydown', key);
  };
  ov.addEventListener('dblclick', e => {
    if (Date.now() - tapped < 700) return;
    const [x, y] = pt(e), d = hit(x, y), el = JP.elOf(d); if (!el) return;
    if (d.site && JP.opens(el) && !JP.popOf(el)) { JP.openWin(JP.opens(el)); return; } if (!JP.isText(el)) { if (JP.area) JP.select(d); if (d.site) JP.toast('Этот текст подставляет сайт, его можно только оформить'); return; }
    JP.editText(d);
  });

  /* ---------- действия ---------- */
  JP.isOff = el => !!el && !el.hidden && !JP.popOf(el) && JP.doc.defaultView.getComputedStyle(el).display === 'none';
  /* Прежний вид (ряд, сетка…) запоминается, чтобы вернуть элемент таким же */
  const putAway = d => { const s = d.site ? (JP.sel.length === 1 && JP.sel[0].site === d.site && JP.sel[0].i === d.i && JP.target) || JP.cardSel(d.site) : JP.ownSel(d), was = (JP.S.visual[UI.scope][s] || {}).display || ''; if (was !== 'none') JP.put(s, { display: 'none', '--jp-was': was }); };
  const hiddenBy = el => [...new Set(Object.values(JP.S.visual).flatMap(m => Object.keys(m).filter(k => { try { return m[k].display === 'none' && !/::/.test(k) && el.matches(k); } catch (e) { return false; } })))];
  /* Готовый вид ставит части на свои места: сдвиги, сделанные мышкой, снимаются. root — где искать (блок Bio внутри не трогаем), more — что снять кроме сдвига */
  const SHIFTED = s => !/::|:(hover|active|focus|target)/.test(s);
  const scopesNow = () => UI.scope === 'base' ? ['base', 'pc', 'tablet', 'mobile'] : [UI.scope];
  const unshift = (test, more = []) => scopesNow().forEach(k => { const m = JP.S.visual[k]; Object.keys(m).forEach(s => { const r = m[s]; if (!SHIFTED(s) || !['translate', ...more].some(p => p in r) || !test(s)) return; ['translate', ...more].forEach(p => delete r[p]); if (!Object.keys(r).length) delete m[s]; }); });
  JP.settle = root => { const d = JP.doc; if (!d) return; const bio = d.getElementById('jp-bio'); unshift(s => { let L = []; try { L = [...d.querySelectorAll(s)]; } catch (e) { return false; } return L.some(e => e.closest(root) && !(bio && bio !== e && bio.contains(e))); }); };
  JP.settleKids = e => { const L = [...e.children].map(x => x.dataset.jps !== undefined && JP.peekBase0({ bio: +x.dataset.jps })).filter(Boolean); JP.settleOnly(L); };
  JP.settleBio = n => { const own = JP.peekBase0({ bio: n }); if (own) unshift(s => s === own, ['position', 'left', 'top', 'right', 'bottom', 'inset', 'width', 'height', 'min-width', 'max-width', 'min-height', 'max-height', 'box-sizing']); };
  /* Раскладка одной карточки не должна сдвигать остальные: у выбранной карточки свои правила */
  JP.settleOnly = L => unshift(s => L.includes(s));
  JP.settleCards = () => { if (!UI.card) return JP.settle('.pp-cc-wrapper'); const own = JP.cardSel('.pp-cc-wrapper'); unshift(s => s.startsWith(own + ' ')); };
  JP.unhide = k => Object.values(JP.S.visual).forEach(m => { const r = m[k]; if (!r || r.display !== 'none') return; if (r['--jp-was']) r.display = r['--jp-was']; else delete r.display; delete r['--jp-was']; if (!Object.keys(r).length) delete m[k]; });
  /* Страница и панели остаются там же, где были */
  /* Раскрытый раздел «Скрыто» над слоями меняет высоту: прокрутка сдвигается на столько же */
  JP.paneY = p => { const y = p.scrollTop, q = () => { const g = p.querySelector('.hidgrp'); return g ? g.offsetHeight : 0; }, was = q(), inside = !!p.querySelector('.hidgrp :focus'); return () => y + (was && !inside ? q() - was : 0); };
  JP.keepScroll = () => { const L = [JP.doc.scrollingElement, document.querySelector('#pane-' + UI.tab), document.querySelector('#inspector')].filter(Boolean).map(e => [e, JP.paneY(e)]); return () => L.forEach(([e, y]) => { e.scrollTop = y(); }); };
  /* Копия узла: у правок мышкой свой номер, у меток id и групп переключателей свои имена, классы остаются */
  function twin(src, root) {
    const c = src.cloneNode(true), own = [c, ...c.querySelectorAll('*')], S = JP.S, nums = [...S.html.matchAll(/\bjp-(\d+)\b/g)].map(m => +m[1]).concat([...root.querySelectorAll('[class*="jp-"]')].flatMap(e => [...e.classList]).map(x => +(/^jp-(\d+)$/.exec(x) || [0, 0])[1]), Object.values(S.visual).flatMap(v => Object.keys(v)).flatMap(s => [...s.matchAll(/\.jp-(\d+)/g)].map(m => +m[1])));
    let max = Math.max(0, ...nums); const cls = new Map(), ids = new Map(), names = new Map();
    own.forEach(e => [...e.classList].forEach(x => { if (!/^jp-\d+$/.test(x)) return; if (!cls.has(x)) cls.set(x, 'jp-' + ++max); e.classList.replace(x, cls.get(x)); }));
    if (cls.size) Object.values(S.visual).forEach(v => Object.keys(v).forEach(k => { const q = k.replace(/\.(jp-\d+)(?![\w-])/g, (m, x) => (cls.has(x) ? '.' + cls.get(x) : m)); if (q !== k) v[q] = { ...v[k] }; }));
    const free = (v, busy) => { let i = 2; const b = v.replace(/-\d+$/, ''); while (busy(`${b}-${i}`)) i++; return `${b}-${i}`; }, has = (a, v) => [...root.querySelectorAll(`[${a}]`)].some(e => e.getAttribute(a) === v);
    own.forEach(e => { if (e.id) { ids.set(e.id, free(e.id, v => has('id', v) || [...ids.values()].includes(v))); e.id = ids.get(e.id); } });
    own.forEach(e => { const n = e.getAttribute('name'); if (!n || !/^(input|details)$/.test(e.localName)) return; if (!names.has(n)) { const all = [...root.querySelectorAll(`[name]`)].filter(x => x.getAttribute('name') === n); names.set(n, all.every(x => src.contains(x)) && all.length > 1 ? free(n, v => has('name', v)) : n); } e.setAttribute('name', names.get(n)); });
    if (ids.size) {
      own.forEach(e => { ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'popovertarget'].forEach(a => { const v = e.getAttribute(a); if (ids.has(v)) e.setAttribute(a, ids.get(v)); }); const l = e.getAttribute('href') || ''; if (l[0] === '#' && ids.has(l.slice(1))) e.setAttribute('href', '#' + ids.get(l.slice(1))); });
      /* правила по #id копируются под новое имя */
      const add = JPCss.parse(S.css).rules.map(r => { const s = r.selector.replace(/#([\w-]+)/g, (m, x) => (ids.has(x) ? '#' + ids.get(x) : m)); if (s === r.selector || !r.decls.length || /keyframes/.test(r.media || '')) return ''; const w = (r.media || '').split(' / ').filter(Boolean), b = `${s} { ${r.decls.map(d => `${d.prop}: ${d.value};`).join(' ')} }`; return w.reduceRight((t, m) => `${m} { ${t} }`, b); }).filter(Boolean); if (add.length) S.css += '\n' + add.join('\n');
    }
    return c;
  }
  JP.twin = twin;
  let autoSel = null;
  JP.act = {
    /* Копия блока Bio со всем оформлением. o.cell — ячейка, o.drop — рядом с чем поставить, o.html — новый блок вместо копии; без них встаёт ниже */
    copy(n, o = {}) {
      const el = JP.elOf({ bio: n }), box = el.parentElement, grid = JP.grid.is(box), L = grid ? JP.grid.items(box) : [], me = L.find(i => i.n === n), into = o.cell && !o.cell.home, hold = [...new Set(L.map(i => i.n))]; let m, at = +box.dataset.jps, kids = L; JP.snap();
      JP.editHtml((all, root) => {
        const c = o.html ? JP.tpl(o.html).content.firstElementChild : twin(all[n], root); c.classList.remove('bio-half'); if (!c.classList.length) c.removeAttribute('class'); const home = all[at], refs = hold.map(i => all[i]);
        if (into) all[o.cell.box].append('  ', c, '\n'); else if (o.drop && o.drop.to === undefined) (o.drop.box === null ? root : all[o.drop.box]).append('\n  ', c); else if (o.drop) o.drop.after ? all[o.drop.to].after('\n  ', c) : all[o.drop.to].before(c, '\n  '); else all[n].after('\n  ', c);
        const now = [...root.querySelectorAll('*')]; m = now.indexOf(c); at = now.indexOf(home); kids = L.map(i => ({ ...i, n: now.indexOf(refs[hold.indexOf(i.n)]) }));
      });
      JP.sel = [{ bio: m }]; JP.target = null; JP.pseudo = JP.state = ''; JP.render(); const own = JP.peekBase({ bio: m });
      if (own) Object.entries(JP.S.visual).forEach(([k, v]) => { const r = v[own]; if (!r || !into && k === UI.scope || !into && r['grid-row'] === 'auto') return; ['grid-column', 'grid-row', ...(into ? ['translate', 'width', 'max-width', 'min-width'] : [])].forEach(p => delete r[p]); if (!Object.keys(r).length) delete v[own]; });
      if (into) { JP.render(); if (JP.grid.is(JP.elOf({ bio: m }).parentElement)) return JP.grid.place(m, { w: 1, h: 1, c: o.cell.c, r: o.cell.r }, false); }
      else if (me && !o.drop) { const p = o.cell && !(o.cell.c === me.c && o.cell.r === me.r) ? o.cell : { c: me.c, r: me.r + me.h, w: me.w, h: o.html ? 1 : me.h }, q = { ...me, n: m, c: p.c, r: p.r, w: p.w, h: p.h }; JP.grid.write(at, JP.grid.resolve(kids.concat(q), q), m); }
      JP.refresh(); JP.emit('select');
    },
    /* Копии поверх оригиналов: их и тянут дальше в режиме «Свободно» */
    twins() { const ns = JP.sel.map(d => d.bio); JP.editHtml((all, root) => { const src = ns.map(n => all[n]).filter((e, i, A) => !A.some(x => x !== e && x.contains(e))), cs = src.map(e => { const c = twin(e, root); e.after('\n  ', c); return c; }), now = [...root.querySelectorAll('*')]; JP.sel = cs.map(c => ({ bio: now.indexOf(c) })); }); JP.render(); },
    dup() {
      if (JP.sel.length < 2) return JP.act.copy(JP.sel[0].bio); const els = JP.els().filter((e, i, A) => !A.some(x => x !== e && x.contains(e))), ns = els.map(e => +e.dataset.jps), p = els[0].parentElement; if (JP.grid.is(p) && els.every(e => e.parentElement === p)) JP.grid.copies(ns); else JPFlex.copies(ns);
    },
    /* Bio удаляется совсем, части сайта удалить нельзя: они скрываются */
    /* byKey: контейнер, который выбрался сам после удаления, повторный Delete не трогает */
    del(list, byKey) {
      if (byKey && autoSel && JP.sel === autoSel) return JP.toast('Выбран весь контейнер. Чтобы удалить его, сначала щёлкните по нему');
      const ds = (list || JP.sel).slice(), nums = [...new Set(ds.filter(d => d.bio !== undefined).map(d => JP.wrap.whole(d.bio)))], site = ds.filter(d => d.site); if (!ds.length) return;
      if (!nums.length) return JP.act.hide(site);
      const back = JP.keepScroll(), names = nums.map(n => JP.nameOf({ bio: n })), boxes = [...new Set(nums.map(n => JP.elOf({ bio: n }).parentElement))].filter(e => JP.grid.is(e) && !nums.some(n => JP.elOf({ bio: n }).contains(e)) && JP.grid.fixed(e)).map(e => +e.dataset.jps);
      JP.snap(); site.forEach(putAway); let left = [], stay = [], open = null, selfSet = false;
      /* Остаёмся в том же контейнере: выбранное не трогаем, а если удалили его само, выбираем родителя */
      const was = JP.sel.filter(d => d.bio !== undefined).map(d => d.bio), into = JP.grid.open;
      JP.editHtml((all, root) => {
        const hold = boxes.map(n => all[n]), gone = nums.map(n => all[n]), lives = e => e && !gone.some(g => g.contains(e)), kept = was.map(n => all[n]).filter(lives), dad = gone.map(e => e.parentElement).find(lives), near = gone.length === 1 && JP.area && (gone[0].nextElementSibling || gone[0].previousElementSibling), keep = kept.length ? kept : dad && dad.dataset && all.includes(dad) && !dad.matches('.bio-banner') ? [dad] : near ? [near] : [], inside = into !== null && lives(all[into]) ? all[into] : null, own = gone.flatMap(e => [e, ...e.querySelectorAll('[class*="jp-"]')]).flatMap(e => [...e.classList]).filter(c => /^jp-\d+$/.test(c));
        gone.forEach(e => e.remove()); const now = [...root.querySelectorAll('*')]; left = hold.map(e => now.indexOf(e)).filter(n => n >= 0); stay = keep.map(e => now.indexOf(e)).filter(n => n >= 0); selfSet = !kept.length && stay.length > 0; open = kept.length ? (inside ? now.indexOf(inside) : null) : stay[0] ?? null;
        /* вместе с блоком уходят и его правки */
        own.filter(c => !root.querySelector('.' + c)).forEach(c => Object.values(JP.S.visual).forEach(m => Object.keys(m).forEach(k => { if (new RegExp(`\\.${c}(?![\\w-])`).test(k)) delete m[k]; })));
      });
      JP.sel = stay.map(bio => ({ bio })); JP.grid.open = open; JP.grid.cell = null; JP.pseudo = JP.state = ''; JP.target = null; JP.render(); left.forEach(n => { const e = JP.elOf({ bio: n }); if (e && JP.grid.is(e)) { const L = JP.grid.items(e); if (L.length) { const i = JP.sel.findIndex(d => d.bio === JP.grid.open); JP.grid.write(n, JP.grid.resolve(L), JP.sel.length ? JP.sel.map(d => d.bio) : undefined); if (i >= 0) JP.grid.open = JP.sel[i].bio; JP.render(); } } });
      JP.refresh(); JP.emit('select'); back(); autoSel = selfSet ? JP.sel : null; JP.toast(names.length > 1 ? `Удалено блоков: ${names.length}. Вернуть: Ctrl+Z` : `Удалено: ${JPLang.t(names[0])}. Вернуть: Ctrl+Z`);
    },
    /* Скрытое остаётся выбранным и видно в списках с закрытым глазом */
    hide(list) { const ds = (list || JP.sel).slice(); if (!ds.length) return; const back = JP.keepScroll(); JP.snap(); JP.pseudo = JP.state = ''; ds.forEach(putAway); JP.refresh(); JP.emit('redraw'); back(); JP.toast('Скрыто. Вернуть: значок закрытого глаза'); },
    show(list) {
      const ds = (list || JP.sel).slice(); if (!ds.length) return; const back = JP.keepScroll(); JP.snap('show');
      /* порядок блоков по ходу дела меняется, поэтому у каждого запоминаем его класс */
      const many = ds.length > 1 && ds.every(d => d.bio !== undefined), own = many && ds.map(d => JP.ownSel(d)), num = s => ({ bio: +JP.doc.querySelector(s).dataset.jps });
      ds.forEach((d, at) => {
        if (many) d = num(own[at]);
        const keys = hiddenBy(JP.elOf(d)); keys.forEach(k => JP.unhide(k)); JP.render(); const e = JP.elOf(d);
        if (JP.isOff(e)) { JP.put(d.site ? JP.cardSel(d.site) : JP.ownSel(d), { display: /tags > ul|tags-item|chats/.test(d.site || '') ? 'flex' : 'block' }); JP.render(); }
        /* место могли занять: соседи сдвигаются вниз */
        const s = d.bio !== undefined && JP.peekBase0(d); if (s && (JP.S.visual[UI.scope][s] || {})['grid-row'] && JP.grid.is(JP.elOf(d).parentElement)) { const keep = JP.sel; JP.grid.place(d.bio, {}, 'show'); if (keep.length !== 1 || keep[0].bio !== d.bio) JP.sel = []; }
      });
      if (many) JP.sel = own.map(num);
      JP.refresh(); JP.emit('redraw'); back();
    },
    eye(d) { JP.isOff(JP.elOf(d)) ? JP.act.show([d]) : JP.act.hide([d]); },
    shift(dir) { const e = JP.els()[0]; if (JP.grid.is(e.parentElement)) return JP.grid.step(JP.sel[0].bio, dir); const d = JP.sel[0], t = JP.tpl(JP.S.html), all = [...t.content.querySelectorAll('*')], n = all[d.bio], s = dir < 0 ? n.previousElementSibling : n.nextElementSibling; if (!s) return; JP.change(() => JP.moveNode(d.bio, all.indexOf(s), dir > 0)); JP.emit('select'); },
    reset() { const own = JP.peekBase(JP.sel[0]); JP.change(S => Object.values(S.visual).forEach(v => JP.derived(v, own).forEach(([k]) => { const g = {}; ['grid-column', 'grid-row'].forEach(p => { if (own === k && JP.sel[0].bio !== undefined && v[k][p]) g[p] = v[k][p]; }); /* место в сетке остаётся */ if (Object.keys(g).length) v[k] = g; else delete v[k]; }))); JP.emit('select'); }
  };
  ov.addEventListener('keydown', e => {
    const st = e.shiftKey ? 10 : 1, a = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (a) { e.preventDefault(); const el = JP.sel.length === 1 && JP.els()[0]; if (UI.drag === 'flow' && el && el.closest('[data-jps]') && JP.grid.is(el.parentElement)) { const i = JP.grid.items(el.parentElement).find(q => q.n === JP.sel[0].bio); if (i) JP.grid.place(i.n, { c: i.c + Math.sign(a[0]), r: i.r + Math.sign(a[1]) }); } else JP.nudge(...a); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); JP.act.del(null, true); } else if (e.key === 'Escape') JP.selectParent();
    else if (e.ctrlKey && e.code === 'KeyD' && JP.sel.length && JP.sel.every(d => d.bio !== undefined)) { e.preventDefault(); JP.act.dup(); } else if (e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && /^Key[HV]$/.test(e.code) && JP.sel.length && !JP.pseudo) { e.preventDefault(); JP.arrange.flip(e.code === 'KeyH' ? 'x' : 'y'); }
  });
})();
