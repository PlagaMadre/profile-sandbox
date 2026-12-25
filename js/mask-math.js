/* Счёт для рисованных масок: кривые по нарисованной линии, сложение и вычитание контуров, размытый край.
   Все контуры здесь в ровных единицах: по обеим осям одна мера, высота рамки равна 1. */
(function () {
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bez = (P, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]; };

  /* ---------- линия → кривые с немногими точками ---------- */
  function cubic(p, a, b, ta, tb, tol, out, deep = 0) {
    const n = b - a, A = p[a], B = p[b], d = dist(A, B); if (n < 2) return void out.push([A, add(A, ta, d / 3), add(B, tb, d / 3), B]);
    let u = [0]; for (let i = a + 1; i <= b; i++) u.push(u[i - a - 1] + dist(p[i], p[i - 1])); const all = u[n] || 1; u = u.map(v => v / all); let best = null, err = 0, at = 0;
    for (let k = 0; k < 5; k++) {
      let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0; for (let i = 0; i <= n; i++) { const t = u[i], v = 1 - t, b1 = 3 * v * v * t, b2 = 3 * v * t * t, a1 = [ta[0] * b1, ta[1] * b1], a2 = [tb[0] * b2, tb[1] * b2], m = sub(p[a + i], [A[0] * (v * v * v + b1) + B[0] * (b2 + t * t * t), A[1] * (v * v * v + b1) + B[1] * (b2 + t * t * t)]); c00 += dot(a1, a1); c01 += dot(a1, a2); c11 += dot(a2, a2); x0 += dot(a1, m); x1 += dot(a2, m); }
      const D = c00 * c11 - c01 * c01; let l = D ? (x0 * c11 - x1 * c01) / D : 0, r = D ? (c00 * x1 - c01 * x0) / D : 0; if (!(l > d * 1e-3) || !(r > d * 1e-3) || l > all * 2 || r > all * 2) l = r = d / 3;
      best = [A, add(A, ta, l), add(B, tb, r), B]; err = 0; for (let i = 1; i < n; i++) { const e = dist(bez(best, u[i]), p[a + i]); if (e > err) { err = e; at = a + i; } } if (err < tol || err > tol * 6) break;
      const q1 = [0, 1, 2].map(i => sub(best[i + 1], best[i]).map(v => v * 3)), q2 = [0, 1].map(i => sub(q1[i + 1], q1[i]).map(v => v * 2)); u = u.map((t, i) => { if (!i || i === n) return t; const s = 1 - t, f = sub(bez(best, t), p[a + i]), g = [0, 1].map(k2 => s * s * q1[0][k2] + 2 * s * t * q1[1][k2] + t * t * q1[2][k2]), h = [0, 1].map(k2 => s * q2[0][k2] + t * q2[1][k2]), q = dot(g, g) + dot(f, h); return q ? lim(t - dot(f, g) / q, 0, 1) : t; });
    }
    if (err < tol || deep > 12) return void out.push(best); const w = Math.min(4, at - a, b - at), c = unit(sub(p[at - w], p[at + w])); cubic(p, a, at, ta, c, tol, out, deep + 1); cubic(p, at, b, [-c[0], -c[1]], tb, tol, out, deep + 1);
  }
  /* Равный шаг по линии. Острые вершины остаются на местах */
  function even(r, step) { const out = []; r.forEach((p, i) => { const q = r[(i + 1) % r.length], n = Math.max(1, Math.round(dist(p, q) / step)); for (let k = 0; k < n; k++) out.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }); return out; }
  /* r: замкнутая линия. smooth: насколько гасить дрожь руки. Ответ: точки { x, y, i, o }, i и o это усики относительно точки */
  function fit(r, tol = .004, smooth = 0) {
    r = r.filter((p, i) => dist(p, r[(i + 1) % r.length]) > 1e-6); if (r.length < 3) return null; const L = r.reduce((s, p, i) => s + dist(p, r[(i + 1) % r.length]), 0), step = lim(L / 500, .0015, .012); let p = even(r, step), n = p.length; const W = Math.max(2, Math.round((.012 + smooth) / step)), I = i => (i % n + n) % n;
    /* углы ищем до сглаживания, иначе они округлятся */
    const turn = p.map((q, i) => { const a = unit(sub(q, p[I(i - W)])), b = unit(sub(p[I(i + W)], q)); return Math.acos(lim(dot(a, b), -1, 1)); }), edge = smooth ? 1.05 : .62; let C = []; turn.forEach((t, i) => { if (t < edge) return; for (let k = -W; k <= W; k++) if (k && (turn[I(i + k)] > t || turn[I(i + k)] === t && k < 0)) return; C.push(i); });
    if (smooth) { const m = Math.max(1, Math.round(smooth / step)), isC = new Set(C); for (let k = 0; k < 3; k++) p = p.map((q, i) => { if (isC.has(i)) return q; let a = m; for (let j = 1; j <= m; j++) if (isC.has(I(i - j)) || isC.has(I(i + j))) { a = j; break; } let x = 0, y = 0; for (let j = -a; j <= a; j++) { const z = p[I(i + j)]; x += z[0]; y += z[1]; } return [x / (2 * a + 1), y / (2 * a + 1)]; }); }
    const soft = !C.length; if (soft) C = [0]; const S = []; C.forEach((c, k) => { const e = k + 1 < C.length ? C[k + 1] : C[0] + n, q = []; for (let i = c; i <= e; i++) q.push(p[I(i)]); const w = Math.min(3, q.length - 1); let ta = unit(sub(q[w], q[0])), tb = unit(sub(q[q.length - 1 - w], q[q.length - 1])); if (soft) { ta = unit(sub(p[I(3)], p[I(-3)])); tb = [-ta[0], -ta[1]]; } cubic(q, 0, q.length - 1, ta, tb, tol, S); });
    return S.map((s, i) => { const b = S[(i + S.length - 1) % S.length], flat = z => { const v = sub(z[3], z[0]), l = len(v) || 1; return [z[1], z[2]].every(q => Math.abs(v[0] * (q[1] - z[0][1]) - v[1] * (q[0] - z[0][0])) / l < tol * .6); }; return { x: s[0][0], y: s[0][1], i: flat(b) ? null : sub(b[2], s[0]), o: flat(s) ? null : sub(s[1], s[0]) }; });
  }
  /* Обратно в ломаную: чем круче изгиб, тем чаще точки */
  const line = (P, tol = .0012, open) => P.flatMap((a, n) => { if (open && n === P.length - 1) return [[a.x, a.y]]; const b = P[(n + 1) % P.length]; if (!a.o && !b.i) return [[a.x, a.y]]; const A = [a.x, a.y], B = [b.x, b.y], Q = [A, a.o ? add(A, a.o) : A, b.i ? add(B, b.i) : B, B], d = Math.max(len(add(add(Q[0], Q[2]), Q[1], -2)), len(add(add(Q[1], Q[3]), Q[2], -2))), k = lim(Math.ceil(Math.sqrt(.75 * d / tol)), 1, 40); return Array.from({ length: k }, (_, i) => bez(Q, i / k)); });

  /* Точка на отрезке между двумя узлами и новый узел там же, форма при этом не меняется */
  const legs = (a, b) => { const A = [a.x, a.y], B = [b.x, b.y]; return [A, a.o ? add(A, a.o) : A, b.i ? add(B, b.i) : B, B]; }, at = (a, b, t) => (a.o || b.i ? bez(legs(a, b), t) : [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]);
  function split(P, n, t) { const a = { ...P[n] }, m = (n + 1) % P.length, b = { ...P[m] }, q = at(a, b, t), N = { x: q[0], y: q[1], i: null, o: null }; if (a.o || b.i) { const [A, C, D, B] = legs(a, b), mid = (u, v) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], e = mid(A, C), f = mid(C, D), g = mid(D, B), h = mid(e, f), i = mid(f, g); a.o = sub(e, A); b.i = sub(g, B); N.i = sub(h, q); N.o = sub(i, q); } const L = P.map((p, k) => (k === n ? a : k === m ? b : p)); L.splice(n + 1, 0, N); return L; }

  /* ---------- сложить и вырезать ---------- */
  const within = (R, [x, y]) => { let c = false; R.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; }); return c; };
  const hit = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const cross = (A, B) => { for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (hit(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true; return false; }, self = A => { const n = A.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if ((i || j < n - 1) && hit(A[i], A[i + 1], A[j], A[(j + 1) % n])) return true; return false; };
  /* V: контуры точками, N: новый, op: add | cut. Без пересечений кривые остаются как нарисованы, иначе край обводится заново */
  function mix(V, N, op) {
    const R = V.map(P => line(P)), B = line(N); if (B.length < 3) return V;
    if (!self(B) && !R.some(r => cross(r, B))) { const out = V.filter((_, n) => !within([B], R[n][0])), rest = R.filter(r => !within([B], r[0])), solid = within(rest, B[0]); return solid === (op === 'cut') ? [...out, N] : out; }
    const all = [...R, B].flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]), a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a, h = Math.max(...ys) - b, k = 1100 / Math.max(w, h, 1e-6), c = document.createElement('canvas'); c.width = Math.ceil(w * k) + 8; c.height = Math.ceil(h * k) + 8; const g = c.getContext('2d', { willReadFrequently: true }), put = L => { g.beginPath(); L.forEach(r => { r.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - a) * k + 4, (y - b) * k + 4)); g.closePath(); }); };
    put(R); g.fill('evenodd'); g.globalCompositeOperation = op === 'cut' ? 'destination-out' : 'source-over'; put([B]); g.fill('nonzero'); const D = g.getImageData(0, 0, c.width, c.height).data, F = new Float32Array(c.width * c.height); for (let i = 0; i < F.length; i++) F[i] = D[i * 4 + 3] / 255;
    return JPMask.outline(F, c.width, c.height, 9, .00004).map(r => fit(r.map(([x, y]) => [(x + .5 - 4) / k + a, (y + .5 - 4) / k + b]), .0022)).filter(P => P && P.length > 1);
  }

  /* ---------- размытый край ----------
     Сайт не пускает ни url(), ни mask-composite, поэтому край собран из мягких пятен: каждое вписано в контур и гаснет ровно у его края.
     R: контуры (evenodd) в ровных единицах, видно [0…br] × [0…1], f: ширина размытия, max: сколько пятен можно. Ответ: [{ x, y, r, s: [[доля радиуса, непрозрачность]] }] */
  const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  function depth(R, br, f, n = 190) {
    const pad = Math.min(f * 1.05, .6), h = Math.max(br + pad * 2, 1 + pad * 2) / n, w = Math.ceil((br + pad * 2) / h), q = Math.ceil((1 + pad * 2) / h), c = document.createElement('canvas'); c.width = w; c.height = q; const g = c.getContext('2d', { willReadFrequently: true }); g.beginPath(); R.forEach(r => { r.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x + pad) / h, (y + pad) / h)); g.closePath(); }); g.fill('evenodd'); const D = g.getImageData(0, 0, w, q).data, INF = 1e7, d = new Float64Array(w * q); for (let i = 0; i < d.length; i++) d[i] = D[i * 4 + 3] > 127 ? INF : 0;
    const pass = (n, get, set) => { const F = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); let k = 0; for (let i = 0; i < n; i++) F[i] = get(i); z[0] = -1e20; z[1] = 1e20; for (let i = 1; i < n; i++) { let s; while ((s = (F[i] + i * i - F[v[k]] - v[k] * v[k]) / (2 * i - 2 * v[k])) <= z[k]) k--; v[++k] = i; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let i = 0; i < n; i++) { while (z[k + 1] < i) k++; set(i, (i - v[k]) ** 2 + F[v[k]]); } };
    for (let x = 0; x < w; x++) pass(q, i => d[i * w + x], (i, v) => { d[i * w + x] = v; }); for (let y = 0; y < q; y++) pass(w, i => d[y * w + i], (i, v) => { d[y * w + i] = v; }); const far = 3 * (br + 1); for (let i = 0; i < d.length; i++) d[i] = Math.min(far, d[i] ? (Math.sqrt(d[i]) - .5) * h : 0); return { w, q, h, pad, d };
  }
  /* Быстрый показ для окна, пока фигуру двигают: тот же край картинкой. В код сайта не попадает */
  function ghost(R, br, f) { const { w, q, h, pad, d } = depth(R, br, f, 260), c = document.createElement('canvas'), W = Math.max(1, Math.round(br / h)), H = Math.max(1, Math.round(1 / h)), o = Math.round(pad / h); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) I.data[(y * W + x) * 4 + 3] = 255 * ease((d[Math.min(q - 1, y + o) * w + Math.min(w - 1, x + o)] || 0) / f); g.putImageData(I, 0, 0); return c.toDataURL(); }
  function blobs(R, br, f, max = 240) {
    const { w, q, h, pad, d } = depth(R, br, f);
    /* точки проверки: через одну, только в видимой части */
    const T = [], tx = [], ty = [], cell = new Int32Array(w * q).fill(-1); for (let y = 0; y < q; y += 2) for (let x = 0; x < w; x += 2) { const X = (x + .5) * h - pad, Y = (y + .5) * h - pad; if (X < 0 || Y < 0 || X > br || Y > 1) continue; cell[y * w + x] = T.length; T.push(ease(d[y * w + x] / f)); tx.push(X); ty.push(Y); }
    /* кандидаты: пятна, которые не лежат целиком внутри соседнего */
    const K = []; for (let y = 0; y < q; y += 1) for (let x = 0; x < w; x += 1) { const v = d[y * w + x]; if (v < h * 1.5) continue; let ok = true; for (let j = -2; j <= 2 && ok; j++) for (let i = -2; i <= 2; i++) { if (!i && !j) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= q) continue; if (d[Y * w + X] >= v + Math.hypot(i, j) * h * .9) { ok = false; break; } } if (ok) K.push([(x + .5) * h - pad, (y + .5) * h - pad, v]); }
    const C = new Float32Array(T.length), each = ([X, Y, r], go) => { const x0 = Math.max(0, Math.ceil((X - r + pad) / h / 2) * 2), x1 = Math.min(w - 1, (X + r + pad) / h), y0 = Math.max(0, Math.ceil((Y - r + pad) / h / 2) * 2), y1 = Math.min(q - 1, (Y + r + pad) / h); for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) { const i = cell[y * w + x]; if (i < 0) continue; const a = r - Math.hypot(tx[i] - X, ty[i] - Y); if (a > 0) go(i, a >= f ? 1 : ease(a / f)); } }, gain = k => { let s = 0; each(k, (i, a) => { if (a > C[i]) s += a - C[i]; }); return s; };
    if (K.length > 1400) { K.sort((a, b) => b[2] - a[2]); const st = K.length / 1400; for (let i = 0; i < 1400; i++) K[i] = K[Math.floor(i * st)]; K.length = 1400; }
    let H = K.map(k => ({ k, g: gain(k) })).sort((a, b) => b.g - a.g); const out = [], least = Math.max(.14, T.length * .00005);
    while (out.length < max && H.length) { let top = H[0]; for (;;) { const v = gain(top.k); top.g = v; if (H.length < 2 || v >= H[1].g) break; let i = 0; while (i + 1 < H.length && H[i + 1].g > v) { H[i] = H[i + 1]; i++; } H[i] = top; top = H[0]; } if (top.g < least) break; H.shift(); out.push(top.k); each(top.k, (i, a) => { if (a > C[i]) C[i] = a; }); }
    /* Пятна накладываются и вместе плотнее, чем порознь: подбираем каждому силу, чтобы сумма совпала с нужным краем */
    const ln = a => -Math.log(1 - .985 * a), want = T.map(ln), om = T.map(t => (t > .985 || t < .004 ? 0 : (1 - t) ** 2)), S = out.map(k => { const id = [], v = []; each(k, (i, a) => { if (om[i]) { id.push(i); v.push(ln(a)); } }); return { id, v, w: .6, up: id.reduce((s, i, n) => s + om[i] * v[n] * want[i], 0) }; }), P = new Float32Array(T.length);
    for (let k = 0; k < 36; k++) { P.fill(0); S.forEach(s => s.id.forEach((i, n) => { P[i] += s.w * s.v[n]; })); S.forEach(s => { let b = 0; s.id.forEach((i, n) => { b += om[i] * s.v[n] * P[i]; }); if (b > 1e-9) s.w = lim(s.w * s.up / b, .02, 1.5); }); }
    return out.map(([x, y, r], n) => { const top = Math.min(1, r / f), L = r >= f ? [[(r - f) / r, 1]] : [[0, 1 - Math.exp(-S[n].w * ln(ease(top)))]]; [.68, .36].forEach(t => { if (t < top - .08) L.push([1 - t * f / r, 1 - Math.exp(-S[n].w * ln(ease(t)))]); }); L.push([1, 0]); return { x, y, r, s: L }; });
  }
  window.JPMaskMath = { fit, line, mix, at, split, blobs, ghost, dist };
})();
