/* Вкладка «Стиль» Bio бота: общая часть для всех наборов. Набор описан в своём файле и отдаёт сюда состав, группы и цвета. */
(function () {
  if (window.JPArea !== 'bio') return;
  const PACKS = { fantasy: JPBioFantasy, silk: JPBioSilk, edo: JPBioEdo, codex: JPBioCodex, cryo: JPBioCryo, redline: JPBioRedline, noct: JPBioGothic, ...JPTrends.PACKS }, F2 = () => JPBioFrames, WAS = /(?:^|\s)bio-(ink|lac|rim)-([0-9a-f]{6})/g, KEYS = ['ink', 'lac', 'rim'];
  /* Ключ группы: у первого набора просто имя группы, у остальных «набор:группа» */
  const split = v => { const [a, b] = String(v || '').includes(':') ? v.split(':') : ['fantasy', v], p = PACKS[a] ? a : 'fantasy'; return [p, PACKS[p].GROUPS[b] ? b : Object.keys(PACKS[p].GROUPS)[0]]; }, join = (p, g) => p === 'fantasy' ? g : `${p}:${g}`;
  const now = () => split(JP.UI.fan), group = () => join(...now()), title = () => { const [p, g] = now(); return PACKS[p].GROUPS[g][0]; };
  /* Элемент набора помнит свои краски в классах, по ним его потом перекрашивают */
  const nameOf = set => Object.keys(PACKS).find(k => { const b = PACKS[k].set; return b.ink === set.ink && (!b.rim || [b.lac, b.rim].includes(set.lac)); }) || 'fantasy', wrap = (go, set, css, pk) => { const x = document.createElement('div'); x.innerHTML = go(set.ink, set); const w = document.createElement('div'); w.className = ['bio-keep', 'bio-fan', 'bio-k-' + (pk || nameOf(set)), ...KEYS.filter(k => set[k]).map(k => `bio-${k}-${set[k].slice(1)}`)].join(' '); if (css) w.setAttribute('style', css); w.append(...x.childNodes); return JPBio.mini(w.outerHTML); };
  const colorsOf = f => { const c = {}; [...f.className.matchAll(WAS)].forEach(m => { c[m[1]] = '#' + m[2]; }); return c.ink ? c : null; }, EX = /(?:^|\s)bio-ex-([0-9a-f]{6}(?:-[0-9a-f]{6})*)/;
  const exOf = f => { const m = EX.exec(f.className); return m && m[1].split('-').map(x => '#' + x); }, label = (e, c) => { [...e.classList].forEach(x => /^bio-(ink|lac|rim|ex)-/.test(x) && e.classList.remove(x)); e.classList.add(...KEYS.filter(k => c[k]).map(k => `bio-${k}-${c[k].slice(1)}`), 'bio-ex-' + c.ex.map(x => x.slice(1)).join('-')); };
  /* Чей это элемент: у нового набор записан в классе, у вставленных раньше виден по числу красок */
  const packOf = f => { const m = /(?:^|\s)bio-k-([a-z]+)/.exec(f.className); return m && PACKS[m[1]] ? m[1] : /bio-rim-/.test(f.className) ? 'silk' : 'fantasy'; };
  /* Замена красок в одном теге. Краска стоит в рисунках, стилях и заглушках картинок одинаково, поэтому хватает одного прохода */
  const sub = M => { const keys = Object.keys(M), re = keys.length && new RegExp(`(#|%23|-|/)(?!ffffff[0-9a-f]{2})(${keys.join('|')})`, 'gi'); /* полупрозрачный белый — это блик, он белый в любой гамме */ return s => re ? s.replace(re, (m, x, y) => x + M[y.toLowerCase()]) : s; };
  const swap = (L, M) => { if (!Object.keys(M).length) return; const go = sub(M); L.forEach(e => ['style', 'class', 'src', 'data-bio-own'].forEach(a => { const s = e.getAttribute(a); if (s && (a !== 'src' || /placehold\.co/.test(s))) { const v = go(s); if (v !== s) e.setAttribute(a, v); } })); };
  /* Краска, которая остаётся прежней, стирает замену, записанную для неё раньше */
  const map = (a, b, M = {}) => { const one = (x, y) => { if (!x || !y) return; if (x === y) delete M[x.slice(1)]; else M[x.slice(1)] = y.slice(1); }; (a.ex || []).forEach((x, i) => one(x, b.ex && b.ex[i])); KEYS.forEach(k => one(a[k], b[k])); return M; };
  /* Что лежит под текстом: сплошной нижний слой ближайшего блока внутри элемента. Рисунок и узор с просветами не в счёт */
  const HEX = /#[0-9a-f]{6}(?![0-9a-f])/gi, lum = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255).map(v => v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const under = (e, top, light) => { for (let x = e; x && x !== top.parentElement; x = x.parentElement) { const bg = JPBio.getCss(x, 'background') || JPBio.getCss(x, 'background-color'); if (!bg) continue; const low = JPPen.layers(bg).pop().trim(), L = low.match(HEX); if (L && !/url\(|#0000\b|transparent|rgba|#[0-9a-f]{8}\b/i.test(low)) return L[L.length - 1]; if (bg.includes('%23' + light.slice(1))) return 'sheet'; } return ''; };
  /* Текст должен читаться и после смены гаммы: на тёмном светлый, на светлом тёмный. ground — лист, на котором стоит весь элемент */
  const flip = (P, L, top, ground) => {
    const [dark, light, pale] = P.flipText || ['#1d1a1c', '#f6f0e4'], own = P.flipText ? [dark, light, '#ffffff', '#191919'] : [];
    L.forEach(e => { const v = JPBio.getCss(e, 'color'); if (!/^#[0-9a-f]{6}$/i.test(v)) return; const bg = under(e, top, light) || pale && (v === dark || v === light) && ground; if (!bg || bg === 'sheet') return; if (own.includes(v) ? pale(v) === pale(bg) : ratio(v, bg) < 2.6) JPBio.setCss(e, 'color', ratio(dark, bg) > ratio(light, bg) ? dark : light); });
  };
  /* Весь стиль на странице: дизайн, вставленные элементы и рамки этого набора на картинках */
  const first = P => ({ lac: P.duos[0][2], ...P.set, ex: P.duos[0][4] }), pageOf = (R, pk) => JPBioSkin.of(R) === pk ? R.querySelector('[class*="bio-d-"]') : null, /* В старых сохранениях первый элемент стал обёрткой для следующих: его собственное там только первый ребёнок */
  fanOf = e => { const f = e.closest('.bio-fan'); return f && e !== f && !f.parentElement && [...f.children].some(c => c.classList.contains('bio-fan')) && !f.firstElementChild.contains(e) ? null : f; }, fansOf = (R, pk) => [...R.querySelectorAll('.bio-fan')].filter(f => packOf(f) === pk && colorsOf(f));
  const framesOf = (R, P) => { const mine = new Set([...Object.values(P.FK), ...(P.KIT.find(x => x[0] === 'rings') || [0, 0, []])[2].map(x => P.ringKey(x[0]))]); return [...R.querySelectorAll('div')].filter(e => !fanOf(e) && F2().isFrame(e) && mine.has((/jpf-([a-z]+)-/.exec(JPBio.getCss(e.children[1], 'background')) || [])[1])); };
  /* Гамма, которая сейчас на странице: записана у дизайна, а без дизайна берётся самая частая у элементов */
  const live = (R, pk) => { const P = PACKS[pk], page = pageOf(R, pk), base = first(P), n = {}; if (page) return { ...base, ...colorsOf(page), ex: exOf(page) || base.ex }; let best = null; fansOf(R, pk).forEach(f => { const c = { ...colorsOf(f), ex: exOf(f) || base.ex }, k = [c.ink, c.lac, c.rim].join(); n[k] = (n[k] || 0) + 1; if (!best || n[k] > n[best.k]) best = { k, c }; }); return best ? { ...base, ...best.c } : framesOf(R, P).length ? base : null; };
  /* Перекраска. Краски у стилей стоят по ролям (линии, лист, акцент, фон страницы…), поэтому гамма одного стиля подходит и к элементам другого.
     L — выделенные элементы, без них красится всё Bio. Что перекрашено отдельно, помнит свои краски в классах и потом красится вместе со всеми. */
  const dye = (R, pk, to, L) => {
    const names = Object.keys(PACKS), was = Object.fromEntries(names.map(k => [k, live(R, k) || first(PACKS[k])])), pp = JPBioSkin.of(R), page = PACKS[pp] ? pageOf(R, pp) : null, hit = e => !L || L.some(x => x === e || !x.classList.contains('bio-fan') && x.contains(e) || (e.classList.contains('bio-fan') ? fanOf(x) === e : e.contains(x))), all = !L || L.includes(page), done = new Set(), flat = [...R.querySelectorAll('*')];
    const goal = (k, c) => ({ ...to, ex: k === pk ? to.ex : c.ex.map((x, i) => i < 4 && to.ex[i] || x) }), tree = e => [e, ...e.querySelectorAll('*')]; let n = 0;
    names.forEach(k => {
      const P = PACKS[k], base = first(P);
      fansOf(R, k).filter(f => all || hit(f)).forEach(f => {
        const c = { ...colorsOf(f), ex: exOf(f) || was[k].ex }, g = goal(k, c), T = tree(f).filter(e => fanOf(e) === f); if (!c.lac) c.lac = was[k].lac; if (c.rim && c.lac === was[k].rim && c.rim === was[k].lac) [g.lac, g.rim] = [to.rim || c.lac, to.lac];
        swap(T, map(c, g, map({ ex: base.ex }, g))); label(f, { ink: g.ink, lac: g.lac, rim: c.rim && (g.rim || c.rim), ex: g.ex }); flip(P, T, f, g.lac); n++;
      });
      framesOf(R, P).forEach(e => { const T = tree(e); T.forEach(x => done.add(x)); if (!all && !hit(e)) return; const c = { ...was[k], ...colorsOf(e), ex: exOf(e) || was[k].ex }, g = goal(k, c); swap(T, map(c, g, map(base, g))); label(e, { ...c, ...g }); n++; });
    });
    if (page) {
      const P = PACKS[pp], c = was[pp], g = goal(pp, c), free = e => { const k = e.closest('.bio-keep'); return (e === page || !k || k.classList.contains('bio-fan') && !fanOf(e)) && !done.has(e); }, plain = (T, c) => { const M = map(c, g); if (P.old) { const st = page.getAttribute('style') || ''; Object.entries(P.old).forEach(([x, i]) => { if (st.includes(x.slice(1))) M[x.slice(1)] = g.ex[i].slice(1); }); } swap(T, M); flip(P, T, page, g.ex[0]); };
      /* Обычные блоки дизайна, перекрашенные раньше по одному */
      const apart = tree(page).filter(e => e !== page && free(e) && colorsOf(e)), T = tree(page).filter(e => free(e) && !apart.some(a => a.contains(e)));
      if (all) {
        apart.forEach(a => { plain(tree(a).filter(free), { ...c, ...colorsOf(a), ex: exOf(a) || c.ex }); label(a, { ...c, ...g }); });
        if (JPBioHook.plateOf(R) === pp) { const one = [...R.children].find(e => e.localName !== 'span' && e.classList.contains('bio-hook')); one && swap([one], map(c, g)); }
        plain(T, c); label(page, { ...c, ...g }); n++;
      } else L.filter(e => page.contains(e) && free(e) && !L.some(x => x !== e && x.contains(e))).forEach(e => { const own = colorsOf(e) ? { ...c, ...colorsOf(e), ex: exOf(e) || c.ex } : c; plain(tree(e).filter(free), own); label(e, { ...c, ...g }); n++; });
    }
    return n;
  };
  /* Гамма, в которой ставятся новые элементы: выбранная здесь, а без выбора та, что уже стоит в Bio */
  const toneOf = pk => { const t = (JP.UI.tone || {})[pk], P = PACKS[pk]; return t ? { ...first(P), ...t } : live(JP.tpl(JP.S.html).content, pk) || first(P); };
  const marked = () => { const all = [...JP.tpl(JP.S.html).content.querySelectorAll('*')]; return JP.sel.map(d => all[d.bio]).filter(Boolean); };
  const colour = (pk, some, key) => { const c = toneOf(pk); let n = 0; JP.change(S => { const t = JP.tpl(S.html), all = [...t.content.querySelectorAll('*')], L = some ? JP.sel.map(d => all[d.bio]).filter(Boolean) : null, r = JPBioReady.rootOf(t.content), u = (!L || L.includes(r)) && JPBioUnder.read(r); n = dye(t.content, pk, c, L); if (u && JPBioReady.UNDER[u.k][2]) { JPBioUnder.wear(r, u.k, JPBioUnder.tone(u.k, c)); n = n || 1; } S.html = t.innerHTML; }, key); JP.emit('state'); return n; };
  /* Готовый элемент сразу в выбранной гамме */
  const dyed = (go, pk, css) => {
    const P = PACKS[pk], c = toneOf(pk), base = first(P), set = Object.fromEntries(Object.keys(P.set).map(k => [k, c[k] || P.set[k]])), same = KEYS.every(k => !P.set[k] || c[k] === P.set[k]) && c.ex.join() === base.ex.join(), cross = KEYS.some(a => KEYS.some(b => a !== b && c[a] && P.set[b] && P.set[a] && c[a] === P.set[b])), html = wrap(go, cross ? { ...P.set } : set, css, pk); if (same) return html; /* гамма из тех же красок на других местах рисуется исходной и меняется разом */
    const x = document.createElement('div'); x.innerHTML = html; const f = x.firstElementChild, T = [f, ...f.querySelectorAll('*')]; if (cross) { swap(T, map({ ...P.set, ex: base.ex }, { ...set, ex: c.ex })); label(f, { ...set, ex: c.ex }); flip(P, T, f, c.lac || c.ex[0]); return JPBio.mini(x.innerHTML); }
    /* Элемент уже нарисован в новых красках. Доводим фон страницы и рамки картинок: в рисунках они стоят исходными */
    swap(T, map({ ex: base.ex }, { ex: c.ex })); const art = map(P.set, set), keys = Object.keys(art); if (keys.length) { const re = new RegExp(`(%23|placehold\\.co/[^"')]*?)(${keys.join('|')})`, 'gi'), go = s => s.replace(re, (m, a, b) => a + art[b.toLowerCase()]); T.forEach(e => ['style', 'src'].forEach(a => { const s = e.getAttribute(a); if (s) { const v = go(go(s)); if (v !== s) e.setAttribute(a, v); } })); }
    label(f, { ...set, ex: c.ex }); flip(P, T, f); return JPBio.mini(x.innerHTML);
  };
  /* Дизайн страницы надевается в той же гамме, что выбрана для блоков */
  const follow = (R, pk) => { const t = PACKS[pk] && (JP.UI.tone || {})[pk]; if (t) dye(R, pk, { ...first(PACKS[pk]), ...t }); };
  const HINT = { icons: 'Каждая встаёт в строку: добавьте несколько подряд, и они лягут рядом.', banners: 'Выделите картинку в Bio, и рамка баннера наденется на неё. Без выделения добавится баннер с заглушкой.', cards: 'Выделите картинку в Bio, и рамка карты наденется на неё. Без выделения добавится карта целиком.', corners: 'Выделите блок в Bio, и уголки встанут по его углам. Без выделения добавится новый блок.', pics: 'Выделите картинку в Bio, и рамка наденется на неё. Без выделения добавится новая картинка в рамке.', rings: 'Выделите картинку в Bio, и круг наденется на неё. Без выделения добавится новый портрет.' };
  /* Уголки надеваются на выделенный блок. Внутри других элементов набора они не ставятся: там свой рисунок */
  const target = (R = JP.tpl(JP.S.html).content) => { const q = F2().picked(R), e = q && q.e; if (!e || !/^(div|section|details|blockquote|p|h[1-6]|ul|ol|table)$/.test(e.localName) || e.closest('.bio-hook,.bio-deco') || q.fr) return null; const f = e.closest('.bio-fan'); if (!f) return e; return [f, ...f.querySelectorAll('div')].find(x => /jpc-/.test(JPBio.getCss(x, 'background'))) || null; };
  const wearCorners = (P, k) => { if (!target()) return false; F2().change(R => { const at = F2().picked(R).e, e = target(R), had = JPBio.getCss(e, 'background') || JPBio.getCss(e, 'background-color'); const c = toneOf(now()[0]), base = first(P); JPBio.setCss(e, 'background', [sub(map(base, { ...base, ...c }))(P.cornerBg(P.set.ink, k)), ...JPPen.layers(had).filter(x => !/jpc-/.test(x))].join(',')); return at; }); return true; };
  const open = v => { JP.UI.fan = v; if (JP.UI.left && JP.UI.tab === 'style') { JP.drawPane('style'); document.querySelector('#pane-style').scrollTop = 0; JP.save(); } else JP.tab('style'); };
  const tree = h => h('div', { class: 'tree-in', role: 'group', 'aria-label': 'Стиль' }, twigs(h));
  /* Порядок групп общий для всего редактора: js/bio-trends.js */
  const twigs = h => JPTrends.grouped(Object.keys(PACKS)).flatMap(([t, L]) => [h('div', { class: 'tree-cut' }, t), ...L.map(p => twig(h, p, PACKS[p]))]);
  const twig = (h, p, P) => h('div', { class: 'twig', 'data-pack': p }, h('button', { type: 'button', class: 'twig-t', onclick: () => open(join(p, Object.keys(P.GROUPS)[0])) }, h('span', {}, P.NAME)), Object.entries(P.GROUPS).map(([k, [t]]) => h('button', { type: 'button', 'data-fan': join(p, k), onclick: () => open(join(p, k)) }, h('span', {}, t))));
  const sync = box => { const g = group(), p = now()[0]; box.querySelectorAll('.twig').forEach(t => { const on = t.dataset.pack === p; t.classList.toggle('shut', !on); t.firstChild.setAttribute('aria-expanded', String(on)); }); box.querySelectorAll('[data-fan]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fan === g))); };
  const INROW = 'display:inline-block;margin:0 8px 12px;vertical-align:middle;';
  let seen = '', slow;
  const draw = () => {
    const { h, field } = JP.ui, p = document.querySelector('#pane-style'); if (!p || !JP.doc) return; if (!p.firstChild) p.append(h('div', { class: 'toneintro' }), h('div', { class: 'tonebar' }), h('div', { class: 'fan' })); window.JPPresets && JPPresets.side();
    const [I, A, Z] = p.children, [pk, g0] = now(), P = PACKS[pk], c = toneOf(pk);
    if (!I.firstChild) I.append(h('p', { class: 'hint' }, 'Щёлкните по элементу или перетащите его в Bio. Чтобы вся страница и обычные блоки были в этом стиле, наденьте дизайн с тем же названием.'), h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show('skin') }, 'Открыть дизайн страницы')); if (I.dataset.l !== JPLang.lang) I.dataset.l = JPLang.lang;
    const list = () => { const key = [JPLang.lang, pk, g0, c.ink, c.lac, c.rim, c.ex].join(); if (seen === key) return; seen = key;
      Z.replaceChildren(...P.GROUPS[g0][1].split(' ').map(x => P.KIT.find(q => q[0] === x)).map(([g, name, L, tall, z]) => h('section', { class: 'cutgrp', 'data-g': g }, h('h4', {}, name), HINT[g] && h('p', { class: 'hint' }, HINT[g]), h('div', { class: 'biotiles two2', style: `--tall:${tall}px` }, L.map(([k, n, go]) => {
        const html = dyed(go, pk, /^(icons|corps|gangs)$/.test(g) ? INROW : ''), fk = g === 'rings' ? P.ringKey(k) : P.FK[k];
        const put = () => { const q = fk && /^(rings|pics|banners|cards)$/.test(g) && F2().picked(); if (q && (q.fr || q.img)) { const step = 'frame' + Date.now(); F2().put({ k: fk, c: P.set.ink }, step); colour(pk, 1, step); } else if (g !== 'corners' || !wearCorners(P, k)) JP.area.add(html); };
        return JP.pull(JPBioReady.tile(n, html, put, undefined, false, c.ex[0], z), () => html); }))))); };
    /* Полоса гаммы не уезжает при прокрутке: сменить цвет можно рядом с любым блоком */
    const busy = document.activeElement; if (!A.contains(busy) || !A.firstChild || A.dataset.pack !== pk || busy.localName === 'button' || busy.localName === 'summary') {
      const mine = JP.UI.tone && JP.UI.tone[pk], at = busy && A.contains(busy) ? busy.dataset.k : '', set = o => { JP.UI.tone = { ...JP.UI.tone, [pk]: { ink: c.ink, lac: c.lac, rim: c.rim, ex: c.ex, ...o } }; JP.save(); draw(); }, i = P.duos.findIndex(d => c.ink === d[1] && c.lac === d[2] && (!d[3] || c.rim === d[3]));
      const picked = marked(), R = JP.tpl(JP.S.html).content, any = !!R.querySelector('.bio-fan') || !!PACKS[JPBioSkin.of(R)] || Object.values(PACKS).some(q => framesOf(R, q).length) || !!JPBioUnder.read(JPBioReady.rootOf(R)), some = any && picked.length;
      A.dataset.pack = pk; const wasOpen = !!A.querySelector('details[open]');
      A.replaceChildren(h('div', { class: 'tonehead' }, h('b', {}, 'Цвет новых блоков'), h('span', {}, i < 0 ? 'Свои цвета' : P.duos[i][0])),
        h('div', { class: 'duos', role: 'group', 'aria-label': 'Цветовая гамма' }, P.duos.map((d, n) => h('button', { type: 'button', class: 'duo', 'data-duo': n, 'data-k': 'd' + n, title: d[0], 'aria-label': d[0], 'aria-pressed': String(n === i), onclick: () => set({ ink: d[1], lac: d[2], rim: d[3], ex: d[4] }) }, h('i', { style: `background:linear-gradient(90deg,${d[2]} 0 40%,${d[1]} 40% 72%,${d[3] || d[4][1]} 72%)` })))),
        h('div', { class: 'tonego' }, h('button', { type: 'button', class: 'btn small', 'data-k': 'some', disabled: !some, title: 'Shift и щелчок выделяют несколько блоков', onclick: () => { const n = colour(pk, 1); JP.toast(n ? `Перекрашено блоков: ${n}` : 'У выделенного нет красок стиля'); } }, some ? `Покрасить выделенное: ${picked.length}` : 'Покрасить выделенное'),
          h('button', { type: 'button', class: 'btn small', 'data-k': 'all', disabled: !any, onclick: () => { colour(pk); JP.toast('Всё Bio перекрашено. Вернуть: Ctrl+Z'); } }, 'Перекрасить всё Bio')),
        h('details', { class: 'toneown', open: wasOpen }, h('summary', { 'data-k': 'own' }, 'Свои цвета'), ...P.colors.map(([k, l]) => field({ l, t: 'color', p: k, solid: 1 }, { get: () => toneOf(pk)[k] || P.set[k], isSet: () => false, reset() {}, set: (x, v) => { if (/^#[0-9a-f]{6}$/i.test(v)) { const q = toneOf(pk); JP.UI.tone = { ...JP.UI.tone, [pk]: { ink: q.ink, lac: q.lac, rim: q.rim, ex: q.ex, [k]: v.toLowerCase() } }; JP.save(); clearTimeout(slow); slow = setTimeout(draw, 250); } } })), mine && h('button', { type: 'button', class: 'btn full small', 'data-k': 'back', onclick: () => { const { [pk]: x, ...rest } = JP.UI.tone; JP.UI.tone = rest; JP.save(); draw(); } }, 'Взять цвета из Bio')));
      const back = at && A.querySelector(`[data-k="${at}"]`); if (back && !back.disabled) back.focus({ preventScroll: true });
    }
    list();
  };
  /* Рамки для картинок: из стиля страницы, а без него из открытого набора */
  const pics = () => { const k = JPBioSkin.of(JP.tpl(JP.S.html).content); open(join(PACKS[k] ? k : now()[0], 'pic')); };
  /* Новая часть страницы приходит уже в той гамме, которая сейчас на странице */
  const tint = (e, pk, R) => { const P = PACKS[pk], c = live(R, pk), M = c ? map(first(P), c) : {}; if (!Object.keys(M).length) return; swap([e, ...e.querySelectorAll('*')], M); [...e.querySelectorAll('.bio-fan')].forEach(f => { const q = colorsOf(f), ground = q && q.lac || c.ex && c.ex[0]; if (q) label(f, { ...q, ex: c.ex }); if (ground) flip(P, [f, ...f.querySelectorAll('*')], f, ground); }); };
  window.JPBioStyle = { PACKS, packOf, dye, dyed, toneOf, follow, tint, pics, wrap, group, title, tree, sync, draw, now };
})();
