/* Расстояния между элементами: одни и те же числа у ручек в превью и у ползунков справа.
   Ряд, столбик и сетка меняют gap у контейнера, обычный поток — margin, свободно сдвинутые элементы — translate. */
(function () {
  const { UI } = JP, cs = e => JP.doc.defaultView.getComputedStyle(e), num = v => parseFloat(v) || 0, px = v => Math.round(v) + 'px';
  const rect = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const solid = e => e.getClientRects().length && !/absolute|fixed/.test(cs(e).position), spread = v => /^space-/.test(v);
  /* Соседи вдоль оси: у каждого ближайший справа или снизу */
  function pairs(R, x) {
    const [a, z, p, q] = x ? ['l', 'r', 't', 'b'] : ['t', 'b', 'l', 'r'], out = [];
    R.forEach((A, i) => { let n = -1; R.forEach((B, j) => { if (i !== j && Math.min(A[q], B[q]) - Math.max(A[p], B[p]) > 1 && B[a] >= A[z] - .5 && (n < 0 || B[a] < R[n][a])) n = j; }); if (n < 0) return; const B = R[n], lo = Math.max(A[p], B[p]), hi = Math.min(A[q], B[q]); out.push({ i, j: n, v: B[a] - A[z], ...(x ? { l: A.r, t: lo, w: B.l - A.r, h: hi - lo } : { l: lo, t: A.b, w: hi - lo, h: B.t - A.b }) }); });
    return out;
  }
  /* Что сейчас можно раздвигать. Одно выделение — содержимое ряда, столбика или сетки; несколько — сами выделенные */
  JP.space = () => {
    if (!JP.doc || JP.pseudo || JP.state || !JP.sel.length) return null; const els = JP.els(), many = els.length > 1; let host, list;
    if (many) { host = els[0].parentElement; list = els; if (els.some((e, i) => els.some((q, j) => i !== j && q.contains(e)))) return null; } else { host = els[0]; if (!host || !/flex|grid/.test(cs(host).display)) return null; list = [...host.children].filter(solid).slice(0, 60); if (list.length < 2) return null; }
    const c = cs(host), box = /flex|grid/.test(c.display), one = list.every(e => e.parentElement === host), moved = list.some(e => JP.moveOf(e).some(Boolean)), d = JP.descOf(host), known = d && JP.elOf(d) === host, R = list.map(rect), X = pairs(R, true), Y = pairs(R, false), out = { many, host };
    const axis = (k, P, o) => { if (P.length) out[k] = { pairs: P, ...o }; };
    if (box && one && known && (!many || !moved && list.every(solid))) {
      const main = /flex/.test(c.display) && (/column/.test(c.flexDirection) ? 'y' : 'x'), wide = spread(c.justifyContent), sel = () => many ? JP.ownSel(d) : JP.targetSel(d);
      const set = (k, v) => {
        const p = k === 'x' ? 'column-gap' : 'row-gap';
        JP.put(sel(), { [p]: px(v), ...(main === k && wide ? { 'justify-content': 'flex-start' } : {}) });
      };
      const val = (k, P) => main === k && spread(c.justifyContent) ? Math.min(...P.map(q => q.v)) : num(k === 'x' ? c.columnGap : c.rowGap);
      axis('x', X, { v: val('x', X), set: v => set('x', v) }); axis('y', Y, { v: val('y', Y), set: v => set('y', v) }); return out.x || out.y ? out : null;
    }
    if (!many) return null; const ds = JP.sel.slice(), T = ds.map(q => q.site || q.bio); if (new Set(T).size < T.length) return null;
    /* Подряд в обычном потоке */
    const next = e => { let n = e.nextElementSibling; while (n && !solid(n)) n = n.nextElementSibling; return n; }, col = Y.length === list.length - 1 && !X.length && one && !moved && !box && list.every(e => solid(e) && !/inline/.test(cs(e).display)) && Y.every(p => next(list[p.i]) === list[p.j]);
    if (col) { axis('y', Y, { v: Y[0].v, set: v => { Y.forEach(p => { JP.put(JP.ownSel(ds[p.i]), { 'margin-bottom': '0px' }); JP.put(JP.ownSel(ds[p.j]), { 'margin-top': px(v) }); }); } }); return out; }
    /* Свободные: первый стоит, остальные отъезжают */
    const M = list.map(JP.moveOf), shift = k => v => {
      const x = k === 'x', a = x ? 'l' : 't', w = x ? 'w' : 'h', o = R.map((r, i) => i).sort((p, q) => R[p][a] - R[q][a]); let at = R[o[0]][a];
      o.forEach(i => { const m = M[i].slice(); m[x ? 0 : 1] += at - R[i][a]; at += R[i][w] + v; const e = JP.elOf(ds[i]), t = m.map(Math.round); JP.put(JP.ownSel(ds[i]), { ...(cs(e).display === 'inline' ? { display: 'inline-block' } : {}), translate: t[0] || t[1] ? `${t[0]}px ${t[1]}px` : '' }); });
    };
    /* только если все стоят в одну линию, иначе непонятно, что двигать */
    if (X.length === list.length - 1 && !Y.length) axis('x', X, { v: X[0].v, set: shift('x') }); else if (Y.length === list.length - 1 && !X.length) axis('y', Y, { v: Y[0].v, set: shift('y') });
    return out.x || out.y ? out : null;
  };
  /* Прилипает к шагу 4 px, с Alt — точно */
  JP.spaceStop = (v, free, k) => { v = Math.max(0, v); const s = Math.round(v / 4) * 4; return !free && Math.abs(s - v) < Math.min(1.9, 3 / k) ? s : Math.round(v); };
})();
