/* Редактор формы по точкам: перо, кривые, симметрия, вставка path из Figma и Illustrator, «Мои формы».
   Точки хранятся в процентах от размера блока. На страницу уходит clip-path: polygon(…%), поэтому форма тянется вместе с блоком. */
(function () {
  const F = JPFx, { UI } = JP, KEY = 'jp-shapes-v1', rule = s => (s && JP.S.visual[UI.scope][s]) || {};
  const r2 = v => Math.round(v * 100) / 100, clone = o => JSON.parse(JSON.stringify(o)), lim = v => Math.max(0, Math.min(100, v));
  /* точка: {x, y, i: ручка слева, o: ручка справа, s: гладкая}; ручки — сдвиг от точки */
  const pack = P => `"${P.map(p => [r2(p.x), r2(p.y), ...(p.i || p.o ? [...(p.i || [0, 0]), ...(p.o || [0, 0])].map(r2) : []), ...(p.s ? ['s'] : [])].join(' ')).join(',')}"`;
  const unpack = s => (s || '').replace(/^"|"$/g, '').split(',').filter(Boolean).map(t => { const s1 = /s$/.test(t), n = t.replace(/ ?s$/, '').trim().split(' ').map(Number); return { x: n[0], y: n[1], i: n.length > 4 && (n[2] || n[3]) ? [n[2], n[3]] : null, o: n.length > 4 && (n[4] || n[5]) ? [n[4], n[5]] : null, s: s1 }; });

  /* ---------- кривые ---------- */
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const seg = (p, q) => [[p.x, p.y], p.o ? [p.x + p.o[0], p.y + p.o[1]] : [p.x, p.y], q.i ? [q.x + q.i[0], q.y + q.i[1]] : [q.x, q.y], [q.x, q.y]];
  const cut = ([a, b, c, d], t) => { const e = mix(a, b, t), f = mix(b, c, t), g = mix(c, d, t), h = mix(e, f, t), i = mix(f, g, t), j = mix(h, i, t); return [[a, e, h, j], [j, i, g, d]]; };
  function flat(P) {
    const out = []; const go = (B, n) => { const [a, b, c, d] = B, L = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1e-6, far = q => L < 1e-3 ? Math.hypot(q[0] - a[0], q[1] - a[1]) : Math.abs((d[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (d[1] - a[1])) / L; if (n > 5 || Math.max(far(b), far(c)) < .35) out.push(d); else cut(B, .5).forEach(x => go(x, n + 1)); };
    P.forEach((p, n) => { const q = P[(n + 1) % P.length]; if (!n) out.push([p.x, p.y]); if (p.o || q.i) go(seg(p, q), 0); else out.push([q.x, q.y]); }); out.pop(); return out;
  }
  const polygon = P => `polygon(${flat(P).map(([x, y]) => `${r2(lim(x))}% ${r2(lim(y))}%`).join(', ')})`;
  const path = (P, W, H, open) => { const f = ([x, y]) => `${r2(x * W / 100)} ${r2(y * H / 100)}`; return P.map((p, n) => { if (!n) return 'M' + f([p.x, p.y]); const [, b, c, d] = seg(P[n - 1], p); return `C${f(b)} ${f(c)} ${f(d)}`; }).join('') + (open || P.length < 2 ? '' : (() => { const [, b, c, d] = seg(P[P.length - 1], P[0]); return `C${f(b)} ${f(c)} ${f(d)}Z`; })()); };

  /* ---------- path из SVG ---------- */
  function fromPath(d) {
    const T = d.match(/[a-z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || [], subs = []; let k = 0, cmd = '', cur = null, x = 0, y = 0, sx = 0, sy = 0, last = null; const num = () => +T[k++], has = () => k < T.length && !/^[a-z]$/i.test(T[k]);
    const add = (nx, ny, c1, c2) => { const p = cur[cur.length - 1]; if (c1 && Math.hypot(c1[0] - x, c1[1] - y) > 1e-6) p.o = [c1[0] - x, c1[1] - y]; const q = { x: nx, y: ny, i: c2 && Math.hypot(c2[0] - nx, c2[1] - ny) > 1e-6 ? [c2[0] - nx, c2[1] - ny] : null, o: null, s: false }; cur.push(q); x = nx; y = ny; };
    const open = () => { if (!cur) { cur = [{ x, y, i: null, o: null, s: false }]; subs.push(cur); } };
    const arc = (rx, ry, rot, big, sw, ex, ey) => { /* дуга эллипса -> кривые */
      if (!rx || !ry) return add(ex, ey); rx = Math.abs(rx); ry = Math.abs(ry); const f = rot * Math.PI / 180, C = Math.cos(f), S = Math.sin(f), dx = (x - ex) / 2, dy = (y - ey) / 2, X = C * dx + S * dy, Y = -S * dx + C * dy, l = X * X / rx / rx + Y * Y / ry / ry; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
      const m = (big !== sw ? 1 : -1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * Y * Y - ry * ry * X * X) / (rx * rx * Y * Y + ry * ry * X * X || 1))), cx1 = m * rx * Y / ry, cy1 = -m * ry * X / rx, cx = C * cx1 - S * cy1 + (x + ex) / 2, cy = S * cx1 + C * cy1 + (y + ey) / 2; let a = Math.atan2((Y - cy1) / ry, (X - cx1) / rx), da = Math.atan2((-Y - cy1) / ry, (-X - cx1) / rx) - a; if (sw && da < 0) da += 2 * Math.PI; if (!sw && da > 0) da -= 2 * Math.PI;
      const N = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-6)), st = da / N, h = 4 / 3 * Math.tan(st / 4), P = (u, v) => [C * rx * u - S * ry * v + cx, S * rx * u + C * ry * v + cy]; for (let n = 0; n < N; n++) { const b = a + st, e = n === N - 1 ? [ex, ey] : P(Math.cos(b), Math.sin(b)); add(e[0], e[1], P(Math.cos(a) - h * Math.sin(a), Math.sin(a) + h * Math.cos(a)), P(Math.cos(b) + h * Math.sin(b), Math.sin(b) - h * Math.cos(b))); a = b; } };
    let guard = 0;
    while (k < T.length && guard++ < 20000) {
      if (/^[a-z]$/i.test(T[k])) cmd = T[k++]; else if (!cmd) return []; const u = cmd.toUpperCase(), R = cmd !== u, ox = R ? x : 0, oy = R ? y : 0; if (u === 'Z') { cur = null; x = sx; y = sy; last = null; cmd = ''; continue; } if (!has()) { cmd = ''; continue; }
      if (u === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; cur = null; open(); cmd = R ? 'l' : 'L'; last = null; continue; } open();
      if (u === 'L') { const a = num(), b = num(); add(ox + a, oy + b); last = null; } else if (u === 'H') { add(ox + num(), y); last = null; } else if (u === 'V') { add(x, oy + num()); last = null; }
      else if (u === 'C' || u === 'S') { const c1 = u === 'C' ? [ox + num(), oy + num()] : last && last[0] === 'c' ? [2 * x - last[1], 2 * y - last[2]] : [x, y], c2 = [ox + num(), oy + num()], e = [ox + num(), oy + num()]; add(...e, c1, c2); last = ['c', ...c2]; }
      else if (u === 'Q' || u === 'T') { const c = u === 'Q' ? [ox + num(), oy + num()] : last && last[0] === 'q' ? [2 * x - last[1], 2 * y - last[2]] : [x, y], e = [ox + num(), oy + num()], s = [x, y]; add(...e, mix(s, c, 2 / 3), mix(e, c, 2 / 3)); last = ['q', ...c]; }
      else if (u === 'A') { const a = [num(), num(), num()], big = num(), sw = num(), e = [ox + num(), oy + num()]; arc(...a, !!big, !!sw, ...e); last = null; } else return [];
    }
    return subs.filter(s => s.every(p => isFinite(p.x + p.y))).map(s => { const a = s[0], z = s[s.length - 1]; if (s.length > 2 && Math.hypot(a.x - z.x, a.y - z.y) < 1e-3 * (1 + Math.abs(a.x))) { a.i = z.i; s.pop(); } return s; }).filter(s => s.length > 2);
  }
  const ends = P => { const L = P.flatMap((p, n) => { const B = seg(p, P[(n + 1) % P.length]); return [0, .1, .2, .3, .4, .5, .6, .7, .8, .9].map(t => cut(B, t)[0][3]); }), X = L.map(q => q[0]), Y = L.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  /* Вписывает в рамку 0…100 */
  const frame = P => { const [a, b, c, d] = ends(P), w = c - a || 1, h = d - b || 1, m = v => v && [v[0] / w * 100, v[1] / h * 100]; return P.map(p => { const i = m(p.i), o = m(p.o), z = i && o && Math.abs(i[0] * o[1] - i[1] * o[0]) < .02 * Math.hypot(...i) * Math.hypot(...o) && i[0] * o[0] + i[1] * o[1] < 0; return { x: (p.x - a) / w * 100, y: (p.y - b) / h * 100, i, o, s: !!z }; }); };
  const area = P => Math.abs(flat(P).reduce((s, [x, y], n, L) => { const [u, v] = L[(n + 1) % L.length]; return s + x * v - u * y; }, 0));

  const START = {
    rect: ['Прямоугольник', 'M0 0H100V100H0Z'], oval: ['Овал', 'M50 0A50 50 0 0 1 100 50A50 50 0 0 1 50 100A50 50 0 0 1 0 50A50 50 0 0 1 50 0Z'],
    star: ['Звезда', 'M50 0L62 36L100 38L70 61L81 98L50 76L19 98L30 61L0 38L38 36Z'], heart: ['Сердце', 'M50 100C20 74 0 54 0 28C0 10 12 0 27 0C38 0 46 6 50 15C54 6 62 0 73 0C88 0 100 10 100 28C100 54 80 74 50 100Z'],
    drop: ['Капля', 'M50 0C64 26 88 42 88 66C88 86 71 100 50 100C29 100 12 86 12 66C12 42 36 26 50 0Z'], cloud: ['Облако', 'M22 90C8 90 0 80 0 68C0 56 8 47 19 46C19 26 33 10 52 10C67 10 79 20 83 34C94 35 100 46 100 62C100 78 91 90 78 90Z'],
    shield: ['Щит', 'M50 0C64 10 82 14 100 14C100 58 86 84 50 100C14 84 0 58 0 14C18 14 36 10 50 0Z'], bubble: ['Реплика', 'M10 0H90Q100 0 100 12V64Q100 76 90 76H42L22 100L24 76H10Q0 76 0 64V12Q0 0 10 0Z'],
    ribbon: ['Лента', 'M0 0H100L88 50L100 100H0L12 50Z'], label: ['Ярлык', 'M14 0H86Q90 12 100 16V84Q90 88 86 100H14Q10 88 0 84V16Q10 12 14 0Z'],
    blob: ['Клякса', 'M46 2C66 -3 90 8 96 30C102 52 92 62 88 78C84 94 62 102 44 98C24 94 6 88 2 66C-2 46 10 40 14 26C18 12 30 6 46 2Z'], wave: ['Волна', 'M0 14C17 -4 33 -4 50 14C67 32 83 32 100 14V86C83 104 67 104 50 86C33 68 17 68 0 86Z']
  };
  const starts = {}; const start = k => clone(starts[k] = starts[k] || frame(fromPath(START[k][1])[0]));

  /* ---------- мои формы ---------- */
  JP.SHAPES_KEY = KEY;
  const mine = () => { try { const L = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(L) ? L.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
  const keep = L => { try { localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch (e) { JP.toast('Браузер не смог сохранить форму'); return false; } };

  /* Готовый вырез сайта или песочницы превращается в точки */
  function fromClip(v, el) {
    const W = el.offsetWidth || el.getBoundingClientRect().width || 100, H = el.offsetHeight || el.getBoundingClientRect().height || 100;
    const len = (s, full) => { let t = 0; s.replace(/^calc\(|\)$/g, '').replace(/([-+]?)\s*(-?[\d.]+)(%|px)?/g, (m, sg, n, u) => { t += (sg === '-' ? -1 : 1) * (u === '%' ? +n : +n / full * 100); }); return t; };
    const m = /^polygon\((?:(?:nonzero|evenodd),\s*)?([\s\S]*)\)$/.exec(v || ''); if (m) return JPCss.splitSel(m[1]).map(t => { const q = t.trim().match(/calc\([^)]*\)|\S+/g); return { x: len(q[0], W), y: len(q[1], H), i: null, o: null, s: false }; });
    if (/^(circle|ellipse)/.test(v || '')) { const P = start('oval'), q = /^circle\(([\d.]+)%/.exec(v), R = q ? +q[1] / 100 * Math.hypot(W, H) / Math.SQRT2 : 0; if (!R) return P; const kx = R / W * 2, ky = R / H * 2, z = h => h && [h[0] * kx, h[1] * ky]; return P.map(p => ({ ...p, x: 50 + (p.x - 50) * kx, y: 50 + (p.y - 50) * ky, i: z(p.i), o: z(p.o) })); } return null;
  }
  const now = (key, el, pse) => { const r = rule(key), v = JP.doc.defaultView.getComputedStyle(el, pse || null).clipPath, P = unpack(r['--jp-path']); if (P.length > 2 && r['clip-path'] && polygon(P) === r['clip-path']) return P; const Q = fromClip(v, el); return Q && Q.length > 2 ? Q : null; };
  const put = (d, P) => { JP.snap(); const k = JP.targetSel(d), old = (rule(k)['--jp-shape'] || '').split(' ')[0]; JP.put(k, { ...(old === 'arch' || old === 'leaf' ? { 'border-radius': '' } : {}), ...F.shape('', 0), 'clip-path': polygon(P), '--jp-path': pack(P) }); JP.refresh(); JP.emit('redraw'); };

  /* ---------- окно ---------- */
  let dlg = null, whole = false;
  JP.editShape = c => {
    const { h, field, glyph } = JP.ui, { d, el, peek } = c, NS = 'http://www.w3.org/2000/svg', S = (t, a) => { const e = document.createElementNS(NS, t); Object.entries(a || {}).forEach(([k, v]) => v != null && e.setAttribute(k, v)); return e; };
    let P = now(peek(), el, JP.pseudo) || start('rect'), sel = new Set(), pen = false, sym = false, snap = true, W = 400, H = 300, drag = null, guides = [], undo = [], redo = [], ghost = null, last = '';
    const inner = el.getBoundingClientRect(), ratio = Math.max(.34, Math.min(3.2, (el.offsetWidth || inner.width || 4) / (el.offsetHeight || inner.height || 3)));
    const img = JP.pseudo ? null : el.localName === 'img' ? el : [...el.querySelectorAll('img')].sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0], bg = /url\(["']?([^"')]+)/.exec(JP.doc.defaultView.getComputedStyle(el, JP.pseudo || null).backgroundImage), src = bg ? bg[1] : img && img.currentSrc || img && img.src || '';
    const svg = S('svg', { class: 'sh-svg', tabindex: 0, role: 'application', 'aria-label': 'Поле формы' }), stage = h('div', { class: 'sh-stage' }), side = h('div', { class: 'sh-side' }), info = h('div', { class: 'sh-info' });
    const step = () => { undo.push(last); if (undo.length > 100) undo.shift(); redo = []; last = JSON.stringify(P); tools(); }, mark = () => { if (JSON.stringify(P) !== last) step(); };
    const jump = (a, b) => { if (!a.length) return; b.push(last); last = a.pop(); P = JSON.parse(last); sel.clear(); pen = false; all(); };
    last = JSON.stringify(P);
    const X = v => v * W / 100, Y = v => v * H / 100, at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left - 24) / W * 100, (e.clientY - r.top - 24) / H * 100]; };
    const near = (a, b) => Math.abs(a - b) < .7, mate = p => P.find(q => near(q.x, 100 - p.x) && near(q.y, p.y)) || null, flip = v => v && [-v[0], v[1]];

    function draw() {
      svg.setAttribute('width', W + 48); svg.setAttribute('height', H + 48); svg.textContent = ''; const g = S('g', { transform: 'translate(24 24)' }), open = pen, dd = P.length ? path(P, W, H, open) : 'M0 0', id = 'shclip'; svg.append(g);
      const cp = S('clipPath', { id }); cp.append(S('path', { d: dd })); g.append(cp); const pic = o => src ? S('image', { href: src, width: W, height: H, preserveAspectRatio: 'xMidYMid slice', ...o }) : S('rect', { width: W, height: H, class: 'sh-fill', ...o });
      g.append(pic({ opacity: .18 })); if (!open) g.append(pic({ 'clip-path': `url(#${id})` })); [25, 50, 75].forEach(v => g.append(S('path', { class: 'sh-grid', d: `M${X(v)} 0V${H}M0 ${Y(v)}H${W}` }))); g.append(S('rect', { width: W, height: H, class: 'sh-frame' }));
      if (sym) g.append(S('path', { class: 'sh-axis', d: `M${X(50)} -14V${H + 14}` })); g.append(S('path', { class: 'sh-line', d: dd }));
      P.forEach((p, n) => { if (open && n === P.length - 1) return; const B = seg(p, P[(n + 1) % P.length]).map(([x, y]) => `${X(x)} ${Y(y)}`); g.append(S('path', { class: 'sh-edge', 'data-e': n, d: `M${B[0]}C${B[1]} ${B[2]} ${B[3]}` })); });
      if (open && ghost && P.length) { const p = P[P.length - 1]; g.append(S('path', { class: 'sh-ghost', d: path([p, { x: ghost[0], y: ghost[1] }], W, H, true) })); }
      guides.forEach(([a, v]) => g.append(S('path', { class: 'sh-guide', d: a === 'x' ? `M${X(v)} -20V${H + 20}` : `M-20 ${Y(v)}H${W + 20}` })));
      P.forEach((p, n) => { if (!sel.has(n)) return; ['i', 'o'].forEach(k => { if (!p[k]) return; const a = X(p.x + p[k][0]), b = Y(p.y + p[k][1]); g.append(S('path', { class: 'sh-arm', d: `M${X(p.x)} ${Y(p.y)}L${a} ${b}` }), S('circle', { class: 'sh-h', cx: a, cy: b, r: 5, 'data-h': n + k })); }); });
      P.forEach((p, n) => g.append(p.s ? S('circle', { class: 'sh-p' + (sel.has(n) ? ' on' : '') + (open && !n ? ' first' : ''), cx: X(p.x), cy: Y(p.y), r: 6, 'data-p': n }) : S('rect', { class: 'sh-p' + (sel.has(n) ? ' on' : '') + (open && !n ? ' first' : ''), x: X(p.x) - 5.5, y: Y(p.y) - 5.5, width: 11, height: 11, 'data-p': n })));
    }
    const size = () => { const r = stage.getBoundingClientRect(), w = Math.max(120, r.width - 48 - 24), hh = Math.max(120, r.height - 48 - 24); W = Math.round(Math.min(w, hh * ratio)); H = Math.round(W / ratio); draw(); };

    /* Прилипание к краям, четвертям и другим точкам; Ctrl отключает */
    function stick(x, y, skip, e) {
      guides = []; if (!snap || e.ctrlKey) return [x, y]; const one = (v, a, k) => { const L = [0, 25, 50, 75, 100, ...P.filter((p, n) => !skip.has(n)).map(p => p[a])]; let b = null; L.forEach(q => { const f = Math.abs(q - v) * k; if (f < 7 && (b === null || f < Math.abs(b - v) * k)) b = q; }); if (b === null) return v; guides.push([a, b]); return b; }; return [one(x, 'x', W / 100), one(y, 'y', H / 100)];
    }
    const twinOf = p => { const m = sym && mate(p); return m && m !== p ? m : null; };
    function addAt(n, t) { const p = P[n], q = P[(n + 1) % P.length], curve = p.o || q.i, B = seg(p, q), [a, b] = cut(B, t), v = a[3], N = { x: v[0], y: v[1], i: null, o: null, s: false }; if (curve) { p.o = [a[1][0] - p.x, a[1][1] - p.y]; q.i = [b[2][0] - q.x, b[2][1] - q.y]; N.i = [a[2][0] - v[0], a[2][1] - v[1]]; N.o = [b[1][0] - v[0], b[1][1] - v[1]]; N.s = true; } P.splice(n + 1, 0, N); return N; }
    const nearest = (n, x, y) => { const B = seg(P[n], P[(n + 1) % P.length]); let b = .5, m = 1e9; for (let i = 1; i < 60; i++) { const q = cut(B, i / 60)[0][3], f = Math.hypot((q[0] - x) * W, (q[1] - y) * H); if (f < m) { m = f; b = i / 60; } } return b; };
    /* Гладкая точка: ручки смотрят вдоль соседей */
    function smooth(n) { const p = P[n], a = P[(n - 1 + P.length) % P.length], b = P[(n + 1) % P.length], v = [(b.x - a.x) / 6, (b.y - a.y) / 6]; p.s = true; p.i = [-v[0], -v[1]]; p.o = v; }
    const corner = n => { const p = P[n]; p.s = false; p.i = p.o = null; };
    const kind = (n, on) => { const m = twinOf(P[n]); on ? smooth(n) : corner(n); if (m) on ? smooth(P.indexOf(m)) : corner(P.indexOf(m)); };
    function del() { const D = new Set([...sel].flatMap(n => { const m = twinOf(P[n]); return m ? [P[n], m] : [P[n]]; })); if (!D.size) return; if (P.length - D.size < 3 && !pen) return JP.toast('Нужно хотя бы три точки'); P = P.filter(p => !D.has(p)); sel.clear(); mark(); all(); }
    const close = () => { if (P.length < 3) return JP.toast('Нужно хотя бы три точки'); pen = false; ghost = null; sel.clear(); mark(); all(); };

    svg.addEventListener('pointerdown', e => {
      if (e.button) return; e.preventDefault(); svg.focus({ preventScroll: true }); let [x, y] = at(e); const t = e.target.dataset;
      if (pen) { if (t.p === '0' && P.length > 2) return close(); [x, y] = stick(x, y, new Set(), e); P.push({ x: lim(x), y: lim(y), i: null, o: null, s: false }); sel = new Set([P.length - 1]); drag = { k: 'new', n: P.length - 1 }; }
      else if (t.h) { drag = { k: 'h', n: parseInt(t.h), side: t.h.slice(-1) }; const p = P[drag.n]; drag.m = twinOf(p); }
      else if (t.p !== undefined) { const n = +t.p; if (e.shiftKey) { sel.has(n) ? sel.delete(n) : sel.add(n); drawSide(); return draw(); } if (!sel.has(n)) sel = new Set([n]); drag = { k: 'p', n }; }
      else if (t.e !== undefined) { const n = +t.e, tt = nearest(n, x, y); let m = null; if (sym) { const a = P[n], b = P[(n + 1) % P.length], A = mate(a), B = mate(b), i = B && P.indexOf(B); if (A && B && B !== a && P[(i + 1) % P.length] === A) m = i; } let N; if (m !== null) { const M = P[m]; N = addAt(n, tt); addAt(P.indexOf(M), 1 - tt); } else N = addAt(n, tt); sel = new Set([P.indexOf(N)]); drag = { k: 'p', n: P.indexOf(N) }; }
      else { sel.clear(); drawSide(); draw(); return; }
      if (drag.k === 'p') { drag.from = [x, y]; drag.at = [...sel].map(n => ({ n, x: P[n].x, y: P[n].y, m: twinOf(P[n]) })); drag.head = drag.at.find(q => q.n === drag.n) || drag.at[0]; }
      try { svg.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ } drawSide(); draw();
    });
    svg.addEventListener('pointermove', e => {
      const [x, y] = at(e); if (!drag) { if (pen) { ghost = stick(x, y, new Set(), e); draw(); } return; } const D = drag;
      if (D.k === 'new') { const p = P[D.n], v = [x - p.x, y - p.y]; if (Math.hypot(v[0] * W, v[1] * H) > 500) { p.o = v; p.i = [-v[0], -v[1]]; p.s = true; } }
      else if (D.k === 'h') { const p = P[D.n], o = D.side === 'i' ? 'o' : 'i'; p[D.side] = [x - p.x, y - p.y]; if (e.altKey) p.s = false; if (p.s && p[o]) { const a = Math.hypot(p[o][0] * W, p[o][1] * H), v = p[D.side], b = Math.hypot(v[0] * W, v[1] * H) || 1; p[o] = [-v[0] * a / b, -v[1] * a / b]; } if (D.m) { D.m.i = flip(p.o); D.m.o = flip(p.i); D.m.s = p.s; } }
      else { let [nx, ny] = [D.head.x + x - D.from[0], D.head.y + y - D.from[1]]; if (e.shiftKey) Math.abs((x - D.from[0]) * W) > Math.abs((y - D.from[1]) * H) ? ny = D.head.y : nx = D.head.x; const skip = new Set([...D.at.map(q => q.n), ...D.at.map(q => q.m ? P.indexOf(q.m) : -1)]);[nx, ny] = stick(nx, ny, skip, e); const dx = nx - D.head.x, dy = ny - D.head.y; D.at.forEach(q => { const p = P[q.n], axis = sym && near(q.x, 50); p.x = axis ? 50 : lim(q.x + dx); p.y = lim(q.y + dy); if (q.m && !sel.has(P.indexOf(q.m))) { q.m.x = 100 - p.x; q.m.y = p.y; } }); }
      nums(); draw();
    });
    const up = () => { if (!drag) return; drag = null; guides = []; mark(); drawSide(); draw(); }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('dblclick', e => { const n = e.target.dataset.p; if (n === undefined || pen) return; kind(+n, !P[n].s); mark(); drawSide(); draw(); });
    const keys = e => {
      const typing = e.target.matches('input[type=text],input[type=number],textarea'), k = e.key;
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyZ' || e.code === 'KeyY') && !typing) { e.preventDefault(); e.stopPropagation(); e.code === 'KeyY' || e.shiftKey ? jump(redo, undo) : jump(undo, redo); return; } if (typing) return;
      if (e.target !== svg) return; const st = e.shiftKey ? 5 : .5, a = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[k];
      if (a && sel.size) { e.preventDefault(); sel.forEach(n => { const m = twinOf(P[n]); P[n].x = lim(P[n].x + a[0]); P[n].y = lim(P[n].y + a[1]); if (m && !sel.has(P.indexOf(m))) { m.x = 100 - P[n].x; m.y = P[n].y; } }); mark(); nums(); draw(); } else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); del(); } else if (k === 'Enter' && pen) { e.preventDefault(); close(); }
      else if (k === 'Tab' && P.length && !e.ctrlKey && sel.size === 1) { const n = [...sel][0] + (e.shiftKey ? -1 : 1); if (n >= 0 && n < P.length) { e.preventDefault(); sel = new Set([n]); drawSide(); draw(); } }
    };

    /* ---------- правая колонка ---------- */
    let nums = () => {}, bar = h('div', { class: 'sh-bar' });
    const ib = (t, p, go, o = {}) => h('button', { class: 'mini', type: 'button', title: t, 'aria-label': t, onclick: go, ...o }, glyph(p));
    function tools() {
      bar.textContent = ''; const flipAll = (fx, fy) => { P = P.map(p => ({ ...p, x: fx ? 100 - p.x : p.x, y: fy ? 100 - p.y : p.y, i: p.i && [fx ? -p.i[0] : p.i[0], fy ? -p.i[1] : p.i[1]], o: p.o && [fx ? -p.o[0] : p.o[0], fy ? -p.o[1] : p.o[1]] })); mark(); draw(); nums(); }, tog = (t, on, go) => h('button', { class: 'btn small', type: 'button', 'aria-pressed': on, onclick: go }, t);
      bar.append(tog('Перо: рисовать с нуля', pen, () => { if (pen) { P = JSON.parse(last); if (P.length < 3) P = start('rect'); pen = false; } else { P = []; pen = true; } ghost = null; sel.clear(); all(); svg.focus(); }), tog('Симметрия', sym, () => { sym = !sym; all(); }), tog('Прилипание', snap, () => { snap = !snap; tools(); }), h('span', { class: 'grow' }),
        ib('Отразить по горизонтали', 'M12 3v18M9 7l-6 10h6zM15 7l6 10h-6z', () => flipAll(1, 0)), ib('Отразить по вертикали', 'M3 12h18M7 9l10-6v6zM7 15l10 6v-6z', () => flipAll(0, 1)), ib('Вписать в край блока', 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', () => { if (P.length > 2) { P = frame(P); mark(); draw(); nums(); } }),
        ib('Отменить (Ctrl+Z)', 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', () => jump(undo, redo), { disabled: !undo.length }), ib('Вернуть (Ctrl+Y)', 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3', () => jump(redo, undo), { disabled: !redo.length }));
      info.textContent = JPLang.t(pen ? (P.length ? 'Щелчок ставит точку, с протяжкой — кривую. Щелчок по первой точке или Enter замкнёт форму.' : 'Щёлкните, чтобы поставить первую точку.') : 'Тяните точки. Щелчок по линии добавит новую. Двойной щелчок по точке сделает её гладкой или углом. Delete удалит.');
    }
    const tile = (Q, n, go) => { const s = S('svg', { viewBox: '-3 -3 106 106', 'aria-hidden': 'true' }); s.append(S('path', { d: path(Q, 100, 100) })); return h('button', { class: 'shape sh-t', type: 'button', title: n, 'aria-label': n, onclick: go }, s); };
    function drawSide() {
      const top = side.scrollTop; side.textContent = ''; const one = sel.size === 1 ? [...sel][0] : -1, L = [...sel]; nums = () => {};
      side.append(h('h4', {}, 'Точка')); if (!sel.size) side.append(h('p', { class: 'hint' }, 'Выберите точку на рисунке. С Shift можно выбрать несколько.'));
      else {
        const allS = L.every(n => P[n].s); side.append(h('div', { class: 'segm' }, h('button', { type: 'button', 'aria-pressed': !allS && L.every(n => !P[n].s), onclick: () => { L.forEach(n => kind(n, false)); mark(); drawSide(); draw(); } }, 'Острая'), h('button', { type: 'button', 'aria-pressed': allS, onclick: () => { L.forEach(n => kind(n, true)); mark(); drawSide(); draw(); } }, 'Гладкая')));
        if (one >= 0) { const f = a => { const t = h('input', { type: 'number', min: 0, max: 100, step: .5, value: r2(P[one][a]), 'aria-label': a === 'x' ? 'Место по ширине, %' : 'Место по высоте, %' }); t.oninput = () => { const m = twinOf(P[one]); P[one][a] = lim(+t.value || 0); if (m) { m.x = 100 - P[one].x; m.y = P[one].y; } mark(); draw(); }; return t; }, x = f('x'), y = f('y'); nums = () => { if (P[one]) { if (document.activeElement !== x) x.value = r2(P[one].x); if (document.activeElement !== y) y.value = r2(P[one].y); } }; side.append(h('div', { class: 'sh-xy' }, h('label', {}, 'X, %', x), h('label', {}, 'Y, %', y))); }
        side.append(h('button', { class: 'btn full small', type: 'button', onclick: del }, sel.size > 1 ? 'Удалить точки' : 'Удалить точку'));
      }
      const real = (el.offsetWidth || inner.width || 4) / (el.offsetHeight || inner.height || 3), use = (Q, asp) => { P = clone(Q); if (whole && asp) { const k = Math.min(1, asp / real), q = Math.min(1, real / asp), v = z => z && [z[0] * k, z[1] * q]; P = P.map(p => ({ ...p, x: 50 + (p.x - 50) * k, y: 50 + (p.y - 50) * q, i: v(p.i), o: v(p.o) })); } pen = false; ghost = null; sel.clear(); mark(); all(); }, my = mine();
      const keepC = h('input', { type: 'checkbox', checked: whole }); keepC.onchange = () => { whole = keepC.checked; };
      side.append(h('h4', {}, 'Начать с'), h('div', { class: 'shapes' }, Object.entries(START).map(([k, x]) => tile(start(k), x[0], () => use(start(k), 1)))), h('label', { class: 'check' }, keepC, 'Не растягивать под блок'));
      if (my.length) side.append(h('h4', {}, 'Мои формы'), h('div', { class: 'shapes' }, my.map((s, n) => h('div', { class: 'sh-my' }, tile(unpack(s), `Моя форма ${n + 1}`, () => use(unpack(s))), h('button', { class: 'sh-x', type: 'button', title: 'Убрать из моих форм', 'aria-label': `Убрать из моих форм: ${n + 1}`, onclick: () => { const Z = mine(); Z.splice(Z.indexOf(s), 1); keep(Z); drawSide(); } }, '×')))));
      const inp = h('textarea', { id: 'shPath', spellcheck: 'false', placeholder: '<path d="M0 0L100 …"/>', 'aria-label': 'Код path или SVG' }), go = () => { const v = inp.value.trim(); if (!v) return; const ds = /<path/i.test(v) ? [...v.matchAll(/\sd\s*=\s*(["'])([\s\S]*?)\1/gi)].map(m => m[2]) : [v.replace(/^path\(\s*["']?|["']?\s*\)$/g, '')], A = ds.flatMap(fromPath).sort((a, b) => area(b) - area(a)); if (!A.length) return JP.toast('Контур не найден. Вставьте SVG с тегом path или то, что стоит в d="…"'); if (A[0].length > 400) return JP.toast('В контуре слишком много точек. Упростите его в редакторе'); const E = ends(A[0]); use(frame(A[0]), (E[2] - E[0] || 1) / (E[3] - E[1] || 1)); if (A.length > 1) JP.toast(`Контуров было ${A.length}, взят самый большой`); };
      side.append(h('h4', {}, 'Вставить из Figma или Illustrator'), inp, h('button', { class: 'btn full small', type: 'button', onclick: go }, 'Взять этот контур')); side.scrollTop = top;
    }
    const all = () => { tools(); drawSide(); draw(); };
    const save = h('button', { class: 'btn', type: 'button', onclick: () => { if (pen || P.length < 3) return JP.toast('Сначала замкните форму'); const L = mine(), s = pack(P); if (L.includes(s)) return JP.toast('Такая форма уже есть'); L.unshift(s); if (keep(L.slice(0, 40))) { JP.toast('Форма сохранена в «Мои формы»'); drawSide(); } } }, 'В мои формы');
    const ok = h('button', { class: 'btn main', type: 'button', onclick: () => { if (pen) { if (P.length < 3) return JP.toast('Сначала замкните форму'); close(); } dlg.close(); put(d, P); } }, 'Готово');
    if (dlg) dlg.remove(); stage.append(svg); dlg = h('dialog', { class: 'wide sh', 'aria-label': 'Форма по точкам' }, h('div', { class: 'dlg-head' }, h('h2', {}, 'Форма по точкам'), h('span', { class: 'grow' }), save, h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Закрыть'), ok), bar, h('div', { class: 'sh-main' }, stage, side), info);
    dlg.unsaved = () => pen && P.length || undo.length ? 'Форма ещё не применена. Нажмите «Готово» или «Закрыть»' : ''; dlg.addEventListener('keydown', keys); dlg.addEventListener('cancel', e => { if (pen || sel.size) { e.preventDefault(); if (pen) { pen = false; P = JSON.parse(last); if (P.length < 3) P = start('rect'); } sel.clear(); all(); } }); const ro = new ResizeObserver(size); dlg.addEventListener('close', () => { ro.disconnect(); JP.$('#overlay').focus({ preventScroll: true }); });
    document.body.append(dlg); dlg.showModal(); all(); ro.observe(stage); size(); svg.focus({ preventScroll: true });
  };
  JP.shapes = { mine, unpack, pack, path, polygon, put, fromPath, frame, start, flat, fromClip, START };
})();
