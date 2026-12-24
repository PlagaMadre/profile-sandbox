/* Сетка для любого блока: части сайта встают в ячейки так же, как блоки Bio и части карточки. */
(function () {
  const { UI } = JP, G = JP.grid, cs = e => JP.doc.defaultView.getComputedStyle(e), W = '.pp-cc-wrapper';
  const SG = JP.siteGrid = {}, num = v => parseFloat(v) || 0, map = () => JP.S.visual[UI.scope], has = (s, p) => Object.values(JP.S.visual).some(v => v[s] && v[s][p] !== undefined);
  const hit = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w && a.r < b.r + b.h && b.r < a.r + a.h;
  const flat = e => [...e.children].flatMap(x => /^(br|style|script)$/.test(x.localName) ? [] : cs(x).display === 'contents' ? flat(x) : [x]);
  const flow = e => e.localName === 'svg' || e.closest('svg') ? [] : flat(e).filter(x => { const c = cs(x); return c.display !== 'none' && !/absolute|fixed/.test(c.position); });
  SG.flow = flow;

  /* ---------- селекторы ---------- */
  const own = e => { const c = JP.partClass(e); if (c && e.matches('.' + c)) return '.' + c; const m = [...e.classList].map(x => /^(_[a-zA-Z]+_)[a-z0-9]{5}_\d+$/.exec(x)).find(Boolean); return m ? `[class*="${m[1]}"]` : ''; };
  const repeats = e => !!e.closest(W + ',.profile-script-card');
  /* Точный селектор: класс, а если он встречается ещё где-то, то вместе с родителем */
  const sel = e => {
    const s = own(e), p = e.parentElement, n = `:nth-child(${[...p.children].indexOf(e) + 1})`; if (!s) return `${sel(p)} > ${n}`;
    if (e.matches(W)) return W; const same = [...p.children].filter(x => x.matches(s)).length; if (same > 1) return `${sel(p)} > ${n}`;
    return !repeats(e) && JP.doc.querySelectorAll(s).length > 1 && p.localName !== 'body' ? `${sel(p)} > ${s}` : s;
  };
  const S = e => { const s = sel(e); return e.closest(W) ? JP.cardSel(s) : s; };
  SG.title = el => {
    if (!el) return ''; const c = own(el).slice(1); if (JPSite.NAMES[c]) return JPSite.NAMES[c];
    const inside = [...el.querySelectorAll('*')].map(x => JPSite.NAMES[own(x).slice(1)]).find(Boolean); if (inside) return inside; const t = el.textContent.trim().replace(/\s+/g, ' ').slice(0, 18); return t || (el.querySelector('img') ? 'Картинка' : 'Часть блока');
  };
  const descOf = e => { const c = own(e); if (/^\.(pp|profile|character)-/.test(c)) return { site: c, i: [...JP.doc.querySelectorAll(c)].indexOf(e) }; const s = sel(e); return { site: s, i: Math.max(0, [...JP.doc.querySelectorAll(s)].indexOf(e)) }; };

  /* ---------- какой блок переводить ---------- */
  const marked = e => Object.values(JP.S.visual).some(v => Object.keys(v).some(k => { try { return v[k]['--jp-grid'] && e.matches(k); } catch (x) { return false; } }));
  SG.is = e => !!e && !e.closest('[data-jps]') && marked(e) && /grid/.test(cs(e).display);
  /* Сетка, в которой лежит элемент, или он сам */
  SG.host = el => { for (let e = el; e && e.localName !== 'body'; e = e.parentElement) if (SG.is(e)) return e; return null; };
  /* Обёртки с единственным ребёнком пропускаем: сеткой станет то, где лежат несколько частей */
  SG.find = el => {
    if (!el || el.closest('[data-jps]') || el.id === 'jp-bio') return null; if (el.matches(W + ',.profile-character-card-stack')) return 'card';
    let e = el, k = flow(e); while (k.length === 1 && k[0].children.length && k[0].localName !== 'svg' && !k[0].closest('#jp-bio')) { e = k[0]; k = flow(e); }
    if (k.length < 2 || k.length > 24 || e.matches('.pp-cc-list-container,.profile-public-scripts-grid,.chakra-wrap__list') || e.closest('#jp-bio') || k.some(x => cs(x).display === 'inline') || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return null; return e;
  };

  /* ---------- раскладка по тому, как части стоят сейчас ---------- */
  const layout = (els, box, N0) => {
    const R = els.map(e => { const r = e.getBoundingClientRect(); return { e, l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }), rows = [];
    R.slice().sort((a, b) => a.t - b.t || a.l - b.l).forEach(x => { const q = rows.find(L => L.some(y => Math.min(x.b, y.b) - Math.max(x.t, y.t) > Math.min(x.h, y.h) * .5 && (x.r <= y.l + 2 || y.r <= x.l + 2))); q ? q.push(x) : rows.push([x]); });
    const most = Math.max(...rows.map(L => L.length)), N = N0 || (most > 1 ? 12 : 2), out = [];
    rows.forEach((L, i) => {
      L.sort((a, b) => a.l - b.l); let at = 1;
      if (L.length === 1 && (most === 1 || L[0].w > box.w * .5)) { out.push({ e: L[0].e, c: 1, r: i + 1, w: N, h: 1, box: L[0] }); return; }
      if (L.length > N) { L.forEach((x, n) => out.push({ e: x.e, c: n % N + 1, r: i + 1 + Math.floor(n / N), w: 1, h: 1, box: x })); return; }
      L.forEach((x, n) => { const left = L.length - n - 1, c = Math.min(N - left, Math.max(at, Math.floor((x.l - box.l) / box.w * N + .15) + 1)), end = Math.min(N - left, Math.max(c, Math.ceil((x.r - box.l) / box.w * N - .1))); out.push({ e: x.e, c, r: i + 1, w: end - c + 1, h: 1, box: x }); at = end + 1; });
      /* соседи делят свободное место, чтобы текст не сжимался */
      const mine = out.slice(-L.length); mine.forEach((q, n) => { const lim = n < mine.length - 1 ? mine[n + 1].c - 1 : N; if (n < mine.length - 1 || q.c + q.w - 1 < N && !(q.box.r > box.l + box.w * .9)) q.w = lim - q.c + 1; });
    });
    return { N, items: out };
  };
  const inner = e => { const r = e.getBoundingClientRect(), c = cs(e); return { l: r.left + num(c.paddingLeft) + num(c.borderLeftWidth), w: Math.max(1, r.width - num(c.paddingLeft) - num(c.paddingRight) - num(c.borderLeftWidth) - num(c.borderRightWidth)), r: r.right }; };
  const done = () => { JP.refresh(); JP.emit('redraw'); };
  const write = L => L.forEach(i => JP.put(i.k, { 'grid-column': `${i.c} / span ${i.w}`, 'grid-row': `${i.r} / span ${i.h}` }));
  /* На телефоне остаётся раскладка сайта */
  const phone = (s, d, more) => { if (UI.scope === 'base') { const m = JP.S.visual.mobile; m[s] = { ...(m[s] || {}), display: d, ...more }; } };

  SG.make = el => {
    const e = SG.find(el); if (!e || e === 'card') return; const c = cs(e), k = flow(e), box = inner(e), { N, items } = layout(k, box), s = S(e), col = /column/.test(c.flexDirection) || !/flex/.test(c.display), was = c.display;
    items.forEach(i => { i.k = S(i.e); const cw = box.w * i.w / N, free = cw - i.box.w; i.js = free > cw * .25 && !/^(input)$/.test(i.e.localName) ? (i.box.r > box.l + box.w * (i.c - 1 + i.w) / N - 6 && i.c > 1 ? 'end' : Math.abs((i.box.l + i.box.r) / 2 - (box.l + box.w * (i.c - 1 + i.w / 2) / N)) < 6 ? 'center' : 'start') : ''; });
    const al = c.alignItems; JP.snap(); JP.put(s, { '--jp-grid': String(N), display: 'grid', 'grid-template-columns': `repeat(${N}, minmax(0, 1fr))`, 'grid-auto-rows': 'auto', ...(col ? { 'align-items': 'start' } : {}) }); phone(s, was, col ? { 'align-items': al } : {});
    write(items); items.forEach(i => JP.put(i.k, { 'min-width': '0', 'justify-self': i.js })); JP.sel = [descOf(e)]; JP.target = null; JP.refresh(); JP.emit('select');
  };
  const gone = e => Object.keys(JP.S.visual.base).concat(Object.keys(map())).some(k => { try { return e.matches(k) && ((JP.S.visual.base[k] || {}).display === 'none' || (map()[k] || {}).display === 'none'); } catch (x) { return false; } });
  SG.items = box => {
    const L = G.lines(box); if (!L) return []; const N = L.cols.length, near = (T, key, v) => T.reduce((b, t, i) => Math.abs(t[key] - v) < Math.abs(T[b][key] - v) ? i : b, 0) + 1;
    return flat(box).filter(e => !/absolute|fixed/.test(cs(e).position)).map(e => {
      const c = cs(e), off = c.display === 'none', sp = v => +(/span (\d+)/.exec(v) || [])[1] || 1, r = e.getBoundingClientRect(); if (off && !gone(e)) return null;
      const C = +c.gridColumnStart || (off ? 1 : near(L.cols, 'a', r.left)), Rw = +c.gridRowStart || (off || !L.rows.length ? 1 : near(L.rows, 'a', r.top));
      return { e, k: S(e), name: SG.title(e), c: Math.min(N, C), r: Rw, w: Math.min(N - Math.min(N, C) + 1, sp(c.gridColumnEnd)), h: sp(c.gridRowEnd), off, sub: !off && !!parts(e) };
    }).filter(Boolean);
  };
  SG.itemOf = (box, el) => SG.items(box).find(i => i.e.contains(el));
  SG.place = (box, k, m, key) => {
    const N = G.lines(box).cols.length, L = SG.items(box).filter(i => !i.off), me = L.find(i => i.k === k); if (!me) return; const was = { ...me }; JP.snap(key);
    Object.assign(me, m); me.w = Math.max(1, Math.min(N, me.w)); me.h = Math.max(1, me.h); me.c = Math.max(1, Math.min(N - me.w + 1, me.c)); me.r = Math.max(1, me.r);
    const o = L.filter(i => i !== me && hit(i, me)); if (o.length === 1 && o[0].w === was.w && o[0].h === was.h && me.w === was.w && me.h === was.h) { o[0].c = was.c; o[0].r = was.r; }
    write(G.resolve(L, me)); done();
  };
  SG.setCols = (box, N) => {
    const L = SG.items(box), old = G.lines(box).cols.length, s = S(box); JP.snap('sgcols'); JP.put(s, { '--jp-grid': String(N), 'grid-template-columns': `repeat(${N}, minmax(0, 1fr))` });
    L.forEach(i => { const a = Math.round((i.c - 1) * N / old), z = Math.round((i.c - 1 + i.w) * N / old); i.c = Math.min(N, a + 1); i.w = Math.max(1, Math.min(N - i.c + 1, z - a)); }); write(G.resolve(L)); done();
  };

  /* ---------- вложенный блок на части и обратно ---------- */
  const parts = e => { if (/^(a|button|input|img|svg|select|label)$/.test(e.localName) || e.closest('#jp-bio') || e.querySelector('#jp-bio') || e.matches('.pp-cc-list-container')) return null; const chain = [e]; let k = flow(e); while (k.length === 1 && k[0].children.length && !/^(a|button|svg)$/.test(k[0].localName)) { chain.push(k[0]); k = flow(k[0]); } return k.length > 1 && k.length < 13 && !chain.some(x => [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) && !k.some(x => cs(x).display === 'inline') ? { chain, kids: k } : null; };
  SG.split = (box, k) => {
    const L = SG.items(box).filter(i => !i.off), me = L.find(i => i.k === k), p = me && parts(me.e); if (!p) return; const w = me.e.getBoundingClientRect(), N = G.lines(box).cols.length;
    /* Части стоят рядом, а колонок мало: делим сетку мельче, чтобы ширина не поплыла */
    const fine = N < 12 && 12 % N === 0 && new Set(p.kids.map(x => Math.round(x.getBoundingClientRect().left / 8))).size > 1 && layout(p.kids, { l: w.left, w: w.width }).N === 12; if (fine) L.forEach(i => { i.c = (i.c - 1) * 12 / N + 1; i.w *= 12 / N; });
    const { items } = layout(p.kids, { l: w.left, w: w.width }, me.w), H = Math.max(...items.map(i => i.r)), fresh = items.map(i => ({ k: S(i.e), c: me.c + i.c - 1, r: me.r + i.r - 1, w: i.w, h: 1, narrow: i.box.w < w.width * i.w / me.w * .7 }));
    const shown = p.chain.map(e => [S(e), cs(e).display]), bs = S(box); JP.snap(); if (fine) JP.put(bs, { '--jp-grid': '12', 'grid-template-columns': 'repeat(12, minmax(0, 1fr))' });
    L.forEach(i => { if (i === me) return; if (i.r >= me.r + me.h) i.r += H - me.h; else if (i.r <= me.r && i.r + i.h >= me.r + me.h) i.h += Math.max(0, H - me.h); });
    shown.forEach(([s, d], n) => { JP.put(s, { '--jp-part': n ? '2' : '1', display: 'contents', ...(n ? {} : { 'grid-column': '', 'grid-row': '', 'justify-self': '', 'min-width': '' }) }); phone(s, d); });
    write(G.resolve(L.filter(i => i !== me).concat(fresh))); fresh.forEach(i => JP.put(i.k, { 'min-width': '0', 'justify-self': i.narrow ? 'start' : '' })); JP.sel = [descOf(box)]; JP.target = null; JP.refresh(); JP.emit('select');
  };
  const opened = box => { const out = [], go = e => [...e.children].forEach(x => { if (cs(x).display !== 'contents') return; if ((map()[S(x)] || {})['--jp-part'] === '1') out.push(x); go(x); }); go(box); return out; };
  const wipe = (s, L) => { const ms = UI.scope === 'base' ? ['base', 'pc', 'mobile'] : [UI.scope]; ms.forEach(m => { const r = JP.S.visual[m][s]; if (!r) return; if (m === UI.scope) return JP.put(s, Object.fromEntries(L.map(p => [p, '']))); L.forEach(p => delete r[p]); if (!Object.keys(r).length) delete JP.S.visual[m][s]; }); }, CELL = ['grid-column', 'grid-row', 'justify-self', 'min-width'];
  const join = (box, e) => { const mine = flat(e).map(S), L = SG.items(box).filter(i => mine.includes(i.k) && !i.off), a = Math.min(...L.map(i => i.c)), b = Math.max(...L.map(i => i.c + i.w)), r = Math.min(...L.map(i => i.r)), z = Math.max(...L.map(i => i.r + i.h)); mine.forEach(s => wipe(s, CELL)); const all = [e, ...e.querySelectorAll('*')].filter(x => (map()[S(x)] || {})['--jp-part']).map(S), top = S(e); all.forEach(s => wipe(s, ['--jp-part', 'display'])); return { k: top, c: a, r, w: b - a, h: z - r }; };
  SG.join = (box, e) => { const s = S(e); JP.snap(); const it = join(box, e); JP.put(s, { 'min-width': '0' }); JP.render(); const B = JP.doc.querySelector(S(box)) || box, L = SG.items(B).filter(i => !i.off); L.forEach(i => { if (i.k === s) Object.assign(i, it, { h: 1 }); }); const me = L.find(i => i.k === s); write(G.resolve(L, me)); done(); };
  SG.clear = box => { JP.snap(); opened(box).forEach(e => join(box, e)); JP.render(); flat(box).forEach(e => wipe(S(e), CELL)); wipe(S(box), ['--jp-grid', 'display', 'grid-template-columns', 'grid-auto-rows', 'align-items']); JP.refresh(); JP.emit('select'); };

  /* ---------- Bio: любой блок с содержимым ---------- */
  SG.bioCan = el => el && el.closest('[data-jps]') && !G.is(el) && !/^(details|summary|ul|ol|a|button|table)$/.test(el.localName) && !el.matches('.bio-marquee,.bio-marquee-track,.bio-tabs,.pf-tabs') && flow(el).length > 1 && !flow(el).some(x => cs(x).display === 'inline') && ![...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  SG.bioMake = n => { const el = JP.elOf({ bio: n }), { N, items } = layout(flow(el), inner(el)), L = items.map(i => ({ n: +i.e.dataset.jps, c: i.c, r: i.r, w: i.w, h: 1 })); JP.snap(); const s = JP.ownSel({ bio: n }), c = cs(JP.elOf({ bio: n })); JP.put(s, { display: 'grid', 'grid-template-columns': `repeat(${N}, minmax(0, 1fr))`, ...(/column/.test(c.flexDirection) && /flex/.test(c.display) ? { 'align-items': 'start' } : {}) }); JP.render(); G.write(n, L); JP.refresh(); G.enter(n); JP.tab('banner'); };

  /* ---------- панель ---------- */
  SG.panel = el => {
    const { h } = JP.ui, box = SG.host(el);
    if (!box) {
      if (SG.bioCan(el)) return [h('button', { class: 'btn full', onclick: () => SG.bioMake(+el.dataset.jps) }, 'Перевести в сетку'), h('p', { class: 'hint' }, 'Содержимое встанет в ячейки, и его можно будет расставить на вкладке Bio.')];
      const q = SG.find(el); if (!q) return []; if (q === 'card') return JP.cardGrid.on(el.closest(W)) ? [] : [h('button', { class: 'btn full', onclick: () => JPPresets.show('card') }, 'Перевести в сетку'), h('p', { class: 'hint' }, 'Сетку карточке даёт любая раскладка из «Шаблонов и пресетов».')];
      return [h('button', { class: 'btn full', onclick: () => SG.make(el) }, 'Перевести в сетку'), h('p', { class: 'hint' }, `Части (${flow(q).length}) встанут в ячейки примерно там же, где стоят сейчас. Потом их можно двигать и растягивать.`)];
    }
    const N = G.lines(box).cols.length, L = SG.items(box), one = L.find(i => i.e.contains(el) && el !== box), open = opened(box);
    L.filter(i => i.off).forEach(i => { if (L.some(q => q !== i && !q.off && hit(q, i))) i.r = Math.max(...L.filter(q => q !== i).map(q => q.r + q.h)); });
    const step = h('div', { class: 'field' }, h('label', {}, 'Колонок'), h('div', { class: 'stepper' }, h('button', { disabled: N <= 1, 'aria-label': 'Колонок: меньше', onclick: () => SG.setCols(box, N - 1) }, '−'), h('output', {}, N), h('button', { disabled: N >= 12, 'aria-label': 'Колонок: больше', onclick: () => SG.setCols(box, N + 1) }, '+')));
    return [h('h4', { style: 'margin-top:0' }, 'Сетка: ' + SG.title(box)), step, G.map(h, { N, items: L, sel: i => i === one, eye: i => JP.act.eye(descOf(i.e)), place: (i, m) => SG.place(box, i.k, m), pick: (i, quiet) => { const d = descOf(i.e); if (quiet) JP.sel = [d]; else JP.select(d); }, del: i => JP.act.eye(descOf(i.e)), cell: (c, r) => h('i', { class: 'cellf', style: `grid-area:${r}/${c}` }) }),
      h('p', { class: 'hint' }, 'Тащите часть по ячейкам, уголок растягивает. На телефоне останется раскладка сайта.'),
      one && one.sub && h('button', { class: 'btn full', style: 'margin-bottom:8px;height:auto;min-height:32px;white-space:normal;overflow-wrap:anywhere', onclick: () => SG.split(box, one.k) }, 'Разобрать на части: ' + one.name),
      open.map(e => h('button', { class: 'btn full', style: 'margin-bottom:8px;height:auto;min-height:32px;white-space:normal;overflow-wrap:anywhere', onclick: () => SG.join(box, e) }, 'Собрать обратно: ' + SG.title(e))),
      h('button', { class: 'btn full', style: 'margin-bottom:12px', onclick: () => SG.clear(box) }, 'Убрать сетку')];
  };
})();
