/* Расстановка: два блока в одну линию, прижать к краю или к центру, отразить. */
(function () {
  const { UI } = JP, cs = e => JP.doc.defaultView.getComputedStyle(e), el = d => JP.elOf(d), num = v => parseFloat(v) || 0;
  const top = () => JP.sel.filter(d => { const e = el(d); return e && !JP.els().some(x => x !== e && x.contains(e)); });
  const wipe = (d, P) => { const s = JP.peekBase0(d); if (s) Object.values(JP.S.visual).forEach(v => { if (!v[s]) return; P.forEach(p => delete v[s][p]); if (!Object.keys(v[s]).length) delete v[s]; }); };
  const inner = e => { const c = cs(e); return e.clientWidth - num(c.paddingLeft) - num(c.paddingRight); };
  const framed = e => { const c = cs(e); return c.backgroundImage !== 'none' || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || ['Top', 'Right', 'Bottom', 'Left'].some(s => num(c[`border${s}Width`])) || c.boxShadow !== 'none'; };
  /* Какой ширины блок сам по себе, если его не растягивать */
  const natural = e => { const was = e.getAttribute('style'); Object.entries({ width: 'max-content', 'max-width': 'none', 'min-width': '0', flex: 'none' }).forEach(([k, v]) => e.style.setProperty(k, v, 'important')); const w = e.offsetWidth; was === null ? e.removeAttribute('style') : e.setAttribute('style', was); return w; };
  const tiny = e => { const w = e.offsetWidth, n = natural(e); return !/^(img|p|details|blockquote|ul|ol|table)$/.test(e.localName) && Math.min(n, w) < 150 && !(framed(e) && w > 150 && n < w - 2); };

  /* ---------- два блока в одной линии ----------
     Общая обёртка встаёт на место того блока, рядом с которым отпустили: ячейка сетки, отступы и ширина соседей остаются прежними */
  const PLACE = ['grid-column', 'grid-row', 'grid-area', 'justify-self', 'align-self', 'order', 'flex', 'flex-grow', 'flex-shrink', 'flex-basis'], MARG = ['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left'], SIZE = ['width', 'max-width', 'min-width', 'flex', 'flex-basis', 'translate'];
  const rowish = e => { const c = cs(e); return /flex/.test(c.display) && !/column/.test(c.flexDirection); }, slides = e => /auto|scroll/.test(cs(e).overflowX);
  const share = (box, n) => Math.max(96, Math.min(200, Math.floor((inner(box) - 12 * (n - 1)) / n) - 4));
  const dress = (e, B, small, base) => { MARG.forEach(p => B.setCss(e, p, '')); ['flex-grow', 'flex-shrink', 'flex-basis'].forEach(p => B.setCss(e, p, '')); B.setCss(e, 'margin', '0'); B.setCss(e, 'flex', small ? '0 1 auto' : `1 1 ${base}px`); B.setCss(e, 'min-width', '0'); if (!small) B.setCss(e, 'box-sizing', 'border-box'); };
  /* t: { pair, after } — куда отпустили. was — ряд, из которого блок ушёл */
  function settle(t) {
    const B = window.JPBio; if (!B || !JP.area || JP.sel.length !== 1 || JP.sel[0].bio === undefined) return; const me = el(JP.sel[0]); if (!me) return;
    const P = me.parentElement, mate = t.pair ? (t.after ? me.previousElementSibling : me.nextElementSibling) : null, n = +me.dataset.jps, out = {};
    if (mate) {
      const a = [mate, me], small = a.map(tiny), c = a.map(cs), s0 = JP.peekBase0({ bio: +mate.dataset.jps }), vis = s0 && JP.S.visual.base[s0] || {}, mt = Math.max(0, num(c[0].marginTop)), mb = Math.max(0, num(c[0].marginBottom), P === mate.parentElement ? 0 : num(c[1].marginBottom));
      Object.assign(out, { m: +mate.dataset.jps, small, base: share(P, 2), css: `display:flex;flex-wrap:wrap;gap:12px;align-items:${a.every(framed) ? 'stretch' : 'center'};${small.every(Boolean) ? 'justify-content:center;' : ''}margin:${mt}px 0 ${mb}px;min-width:0;`, place: PLACE.map(p => [p, vis[p] || (/^(grid|just|ali|ord|flex$)/.test(p) ? B.getCss(mate, p) : '')]).filter(x => x[1]) });
      a.forEach((e, i) => wipe({ bio: +e.dataset.jps }, [...PLACE, ...MARG, 'translate', ...(small[i] ? [] : SIZE)]));
    } else if (P.dataset.jps !== undefined && rowish(P) && !slides(P) && P.children.length > 1) {
      const kids = [...P.children], own = P.classList.contains('bio-pair'); out.join = own ? kids.map(e => [+e.dataset.jps, tiny(e)]) : B.getCss(me, 'flex') && !me.classList.contains('bio-paired') ? null : [[n, tiny(me)]]; out.base = share(P, Math.min(4, kids.length));
      if (out.join) wipe(JP.sel[0], [...MARG, ...(tiny(me) ? ['translate', 'flex-basis'] : SIZE)]);
    }
    JP.editHtml((all, root) => {
      const x = all[n], hold = e => { if (e.localName !== 'img') return e; const d = document.createElement('div'); d.setAttribute('style', 'display:grid;'); e.replaceWith(d); d.append(e); return d; };
      if (mate) {
        const y = all[out.m], row = document.createElement('div'); row.className = 'bio-pair'; row.setAttribute('style', out.css); out.place.forEach(([p, v]) => B.setCss(row, p, v)); PLACE.slice(0, 6).forEach(p => [x, y].forEach(e => B.setCss(e, p, ''))); y.before(row); t.after ? row.append(y, x) : row.append(x, y);
        [[y, out.small[0]], [x, out.small[1]]].forEach(([e, s]) => { const q = hold(e); dress(q, B, s, out.base); q.classList.add('bio-paired'); });
      } else if (out.join) out.join.forEach(([i, s]) => { const q = all[i].localName === 'img' && all[i] === x ? hold(x) : all[i]; dress(q, B, s, out.base); q.classList.add('bio-paired'); });
      else if (x.classList.contains('bio-paired')) { loose(x, B, '0 0 14px'); }
      /* В ряду остался один блок: ряд больше не нужен */
      root.querySelectorAll('.bio-pair').forEach(r => { const L = [...r.children]; if (L.length > 1) return; const m = B.getCss(r, 'margin'); if (L[0]) { loose(L[0], B, m); PLACE.slice(0, 5).forEach(p => { const v = B.getCss(r, p); if (v) B.setCss(L[0], p, v); }); r.replaceWith(L[0]); } else r.remove(); });
      root.querySelectorAll('[class=""]').forEach(e => e.removeAttribute('class')); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(x) }];
    }); JP.target = null; JP.render();
  }
  const loose = (e, B, m) => { e.classList.remove('bio-paired'); B.setCss(e, 'flex', ''); B.setCss(e, 'min-width', ''); B.setCss(e, 'margin', m || ''); };

  /* Боковой край блока: сюда отпускают, чтобы встать с ним в одну линию */
  function side(x, y, me, k, bio) {
    if (!JP.area) return null; let p = JP.doc.elementFromPoint(x, y), best = null; if (!p || !bio.contains(p)) return null;
    for (; p && p !== bio; p = p.parentElement) {
      if (p === me || me && me.contains(p)) return null; if (me && p.contains(me)) continue; if (p.classList.contains('bio-part') && !(me && me.classList.contains('bio-part'))) continue; if (!JP.canNest(p) || JPBioHook.is(p) || p.closest('.bio-hook') || p.parentElement === bio && [...bio.children].filter(e => !JPBioHook.is(e)).length === 1) continue;
      const r = p.getBoundingClientRect(), z = Math.min((JP.roomIn(p) ? 44 : 110) / k, r.width * (JP.roomIn(p) ? .18 : .3)), l = x - r.left < z, e = r.right - x < z; if (!l && !e || r.width < 60 || r.height > 24 / k && Math.min(y - r.top, r.bottom - y) < 5 / k) continue; best = { p, r, after: e && (!l || r.right - x < x - r.left) };
    }
    if (!best) return null; const { p: q, r, after } = best, P = q.parentElement, c = cs(P), mate = [...P.children].some(e => e !== q && e !== me && Math.abs(e.getBoundingClientRect().top - r.top) < 4 && Math.abs(e.getBoundingClientRect().left - r.left) > 4), line = rowish(P) || mate && !!me && me.parentElement === P;
    return { to: +q.dataset.jps, after, box: P.dataset.jps === undefined ? null : +P.dataset.jps, pair: !line, side: true, name: JP.nameOf({ bio: +q.dataset.jps }), frame: { l: r.left, t: r.top, w: r.width, h: r.height }, line: { c: 'drop', left: (after ? r.right : r.left) - 2, top: r.top, height: r.height }, col: c.display };
  }

  /* ---------- прижать к краю или к центру Bio ---------- */
  const prints = e => { const out = []; [e, ...e.querySelectorAll('*')].slice(0, 80).forEach(x => { const r = x.getBoundingClientRect(); out.push(Math.round(r.left), Math.round(r.right)); const t = [...x.childNodes].find(n => n.nodeType === 3 && n.data.trim()); if (t) { const g = JP.doc.createRange(); g.selectNode(t); out.push(Math.round(g.getBoundingClientRect().left)); } }); return out.join(); };
  function dock(to) {
    const L = top(); if (!L.length) return; const i = 'lcr'.indexOf(to), M = [['0', 'auto'], ['auto', 'auto'], ['auto', '0']][i], F = ['flex-start', 'center', 'flex-end'][i], T = ['left', 'center', 'right'][i]; JP.snap(); let moved = false;
    const put = (d, o) => { JP.put(JP.targetSel(d), o); JP.render(); }, mark = () => { const r = el(L[0]); return prints(r && r.parentElement || r); }, was = mark();
    const place = (d, e) => { const w = e.offsetWidth, inl = /^inline/.test(cs(e).display), ver = JP.moveOf(e)[1]; put(d, { translate: ver ? `0px ${Math.round(ver)}px` : '', 'margin-left': M[0], 'margin-right': M[1], ...(inl ? { display: 'block', width: 'fit-content' } : {}) }); const now = el(d); if (Math.abs(now.offsetWidth - w) > 2 && !inl) { const own = cs(now).maxWidth !== 'none'; put(d, { width: own ? '100%' : +(w / inner(now.parentElement) * 100).toFixed(1) + '%' }); } };
    const P = el(L[0]).parentElement, same = L.length > 1 && L.every(d => el(d).parentElement === P);
    if (same && rowish(P) && P.dataset.jps !== undefined && [...P.children].every(e => L.some(d => el(d) === e))) put({ bio: +P.dataset.jps }, { 'justify-content': F });
    else L.forEach(d => {
      const e = el(d), r = inner(e.parentElement) - e.offsetWidth > 3; if (JP.moveOf(e)[0] && !r) { const v = JP.moveOf(e)[1]; put(d, { translate: v ? `0px ${Math.round(v)}px` : '' }); }
      if (r) return place(d, e);
      /* Блок во всю ширину сам сдвинуться не может: к краю встаёт то, что в нём */
      const c = cs(e), flex = /flex/.test(c.display), col = /column/.test(c.flexDirection); put(d, flex && !col ? { 'justify-content': F } : flex ? { 'align-items': F, 'text-align': T } : /grid/.test(c.display) ? { 'justify-content': F } : { 'text-align': T });
      if (!flex && !/grid/.test(c.display)) [...el(d).children].map(x => +x.dataset.jps).filter(n => n >= 0).forEach(n => { const x = el({ bio: n }); if (!x || /^inline/.test(cs(x).display) || /absolute|fixed/.test(cs(x).position)) return; if (inner(x.parentElement) - x.offsetWidth > 3) { JP.put(JP.ownSel({ bio: n }), { 'margin-left': M[0], 'margin-right': M[1] }); JP.render(); } else if (rowish(x) && !slides(x)) { JP.put(JP.ownSel({ bio: n }), { 'justify-content': F }); JP.render(); } });
    });
    moved = mark() !== was; JP.refresh(); JP.emit('select'); if (!moved) JP.toast('Двигать некуда: блок и всё, что в нём, уже стоят так или занимают всю ширину');
  }

  /* ---------- отразить ----------
     Картинка и украшения разворачиваются, а надписи внутри остаются читаемыми: каждой возвращается её направление */
  const scaleOf = e => { const p = cs(e).scale; if (!p || p === 'none') return [1, 1]; const q = p.split(' ').map(Number); return [q[0], q[1] === undefined ? q[0] : q[1]]; };
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  /* На заглушке вместо картинки тоже написано слово: пока своей картинки нет, оно остаётся читаемым */
  const blank = (e, x) => e.localName === 'img' && (/placehold\.co/.test(e.getAttribute('src') || '') || scaleOf(e)[x ? 0 : 1] < 0), texts = (e, x) => own(e) ? [e] : [...e.children].filter(c => c.dataset.jps !== undefined || c.querySelector('[data-jps]')).flatMap(c => blank(c, x) ? [c] : texts(c, x));
  const uneven = e => { const c = cs(e); return c.backgroundImage !== 'none' || c.clipPath !== 'none' || c.borderImageSource !== 'none' || c.borderLeftWidth !== c.borderRightWidth || c.borderTopWidth !== c.borderBottomWidth; }, plain = e => !/flex|grid|inline$/.test(cs(e).display);
  function flip(ax) {
    const L = top(); if (!L.length) return; const x = ax === 'x'; JP.snap(); const own0 = L.map(d => JP.targetSel(d)); JP.render();
    /* Положение каждого блока читается заранее: запись стилей перерисовывает страницу, и старые элементы больше ничего не знают */
    const read = e => ({ q: scaleOf(e), inl: cs(e).display === 'inline' }), turn = (s, { q, inl }) => { q[x ? 0 : 1] *= -1; const flat = q[0] === 1 && q[1] === 1, now = JP.S.visual.base[s] || {}; JP.put(s, { scale: flat ? '' : q.join(' '), ...(inl ? { display: 'inline-block' } : flat && now.scale && now.display === 'inline-block' ? { display: '' } : {}) }); };
    const bio = L.filter(d => d.bio !== undefined), wrap = [], back = []; bio.forEach(d => { const e = el(d), hold = t => back.push([+t.dataset.jps, read(t)]); texts(e, x).forEach(t => { if (t.localName === 'img') return t !== e && hold(t); if (t !== e && t.classList.contains('bio-unflip')) return hold(t); if (uneven(t) && plain(t)) wrap.push(+t.dataset.jps); else if (t !== e) hold(t); }); });
    const tops = L.map(d => read(el(d))); L.forEach((d, i) => turn(own0[i], tops[i])); back.map(([n, r]) => [JP.ownSel({ bio: n }), r]).forEach(([s, r]) => turn(s, r));
    if (wrap.length) { const cls = JP.sel.map(d => d.bio); JP.editHtml((all, root) => { const S = cls.map(n => n === undefined ? null : all[n]); wrap.forEach(n => { const t = all[n], s = document.createElement('span'); s.className = 'bio-unflip'; s.setAttribute('style', `display:inline-block;transform:scale(${x ? '-1,1' : '1,-1'});`); s.append(...t.childNodes); t.append(s); }); const now = [...root.querySelectorAll('*')]; JP.sel = JP.sel.map((d, i) => S[i] ? { bio: now.indexOf(S[i]) } : d); }); }
    JP.refresh(); JP.render();
    /* Отразили обратно: лишние обёртки уходят */
    if (JP.doc.querySelector('#jp-bio .bio-unflip')) { const same = [...JP.doc.querySelectorAll('#jp-bio .bio-unflip')].filter(s => { const m = /^matrix\(([^)]+)\)/.exec(cs(s).transform), q = scaleOf(s), v = m ? m[1].split(',').map(Number) : [1, 0, 0, 1]; return v[0] * q[0] > 0 && v[3] * q[1] > 0; }).map(s => +s.dataset.jps); if (same.length) { const cls = JP.sel.map(d => d.bio); JP.editHtml((all, root) => { const S = cls.map(n => n === undefined ? null : all[n]); same.forEach(n => all[n].replaceWith(...all[n].childNodes)); const now = [...root.querySelectorAll('*')]; JP.sel = JP.sel.map((d, i) => S[i] ? { bio: now.indexOf(S[i]) } : d); }); JP.render(); } }
    JP.refresh(); JP.emit('select');
  }

  /* ---------- быстрые кнопки в шапке настроек ---------- */
  const ICON = { l: ['По левому краю Bio', 'M3 3v18M7 7h13v4H7zM7 14h8v4H7z'], c: ['По центру Bio', 'M12 3v4M12 11v3M12 18v3M4 7h16v4H4zM7 14h10v4H7z'], r: ['По правому краю Bio', 'M21 3v18M4 7h13v4H4zM9 14h8v4H9z'], x: ['Отразить по горизонтали (Shift+H)', 'M12 3v18M9 7v10H3zM15 7v10h6z'], y: ['Отразить по вертикали (Shift+V)', 'M3 12h18M7 9h10V3zM7 15h10v6z'] };
  const quick = () => {
    const { h } = JP.ui, P = { ...ICON, ...JP.wrap.SIGN }, b = (k, go) => { const e = h('button', { class: 'mini', type: 'button', title: P[k][0], 'aria-label': P[k][0], onclick: go }); e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k][1]}"/></svg>`; return e; };
    const txt = JP.sel.length === 1 && JP.sel[0].bio !== undefined && JP.wrap.host(JP.els()[0]); const bio = JP.area && JP.sel.every(d => d.bio !== undefined) && !JP.pseudo; if (JP.pseudo || JP.state) return '';
    return h('div', { class: 'quick' }, bio && h('div', { role: 'group', 'aria-label': 'Место в Bio' }, h('span', {}, 'Место'), ...['l', 'c', 'r'].map(k => b(k, () => dock(k)))), h('div', { role: 'group', 'aria-label': 'Отразить' }, h('span', {}, 'Отразить'), b('x', () => flip('x')), b('y', () => flip('y'))), txt && h('div', { role: 'group', 'aria-label': 'Картинка в текст' }, h('span', {}, 'Картинка'), b('left', () => JP.wrap.add(JP.sel[0], 'left')), b('right', () => JP.wrap.add(JP.sel[0], 'right'))));
  };
  JP.arrange = { settle, side, dock, flip, quick };
})();
