/* Вкладка «Стиль» Bio бота: общая часть для всех наборов. Набор описан в своём файле и отдаёт сюда состав, группы и цвета. */
(function () {
  if (window.JPArea !== 'bio') return;
  const PACKS = { fantasy: JPBioFantasy, silk: JPBioSilk, edo: JPBioEdo, codex: JPBioCodex, cryo: JPBioCryo, redline: JPBioRedline, noct: JPBioGothic, ...JPTrends.PACKS }, F2 = () => JPBioFrames, WAS = /(?:^|\s)bio-(ink|lac|rim)-([0-9a-f]{6})/g, KEYS = ['ink', 'lac', 'rim'];
  /* Ключ группы: у первого набора просто имя группы, у остальных «набор:группа» */
  const split = v => { const [a, b] = String(v || '').includes(':') ? v.split(':') : ['fantasy', v], p = PACKS[a] ? a : 'fantasy'; return [p, PACKS[p].GROUPS[b] ? b : Object.keys(PACKS[p].GROUPS)[0]]; }, join = (p, g) => p === 'fantasy' ? g : `${p}:${g}`;
  const now = () => split(JP.UI.fan), group = () => join(...now()), title = () => { const [p, g] = now(); return PACKS[p].GROUPS[g][0]; };
  /* Элемент набора помнит свои краски в классах, по ним его потом перекрашивают */
  const nameOf = set => Object.keys(PACKS).find(k => { const b = PACKS[k].set; return b.ink === set.ink && (!b.rim || [b.lac, b.rim].includes(set.lac)); }) || 'fantasy', wrap = (go, set, css) => { const x = document.createElement('div'); x.innerHTML = go(set.ink, set); const w = document.createElement('div'); w.className = ['bio-keep', 'bio-fan', 'bio-k-' + nameOf(set), ...KEYS.filter(k => set[k]).map(k => `bio-${k}-${set[k].slice(1)}`)].join(' '); if (css) w.setAttribute('style', css); w.append(...x.childNodes); return JPBio.mini(w.outerHTML); };
  const colorsOf = f => { const c = {}; [...f.className.matchAll(WAS)].forEach(m => { c[m[1]] = '#' + m[2]; }); return c.ink ? c : null; }, EX = /(?:^|\s)bio-ex-([0-9a-f]{6}(?:-[0-9a-f]{6})*)/;
  /* Чей это элемент: у нового набор записан в классе, у вставленных раньше виден по числу красок */
  const packOf = f => { const m = /(?:^|\s)bio-k-([a-z]+)/.exec(f.className); return m && PACKS[m[1]] ? m[1] : /bio-rim-/.test(f.className) ? 'silk' : 'fantasy'; };
  const own = pk => { const q = F2().picked(), f = q && q.e.closest('.bio-fan'); return f && packOf(f) === pk ? colorsOf(f) : null; };
  /* Замена красок в одном теге. Краска стоит в рисунках, стилях и заглушках картинок одинаково, поэтому хватает одного прохода */
  const swap = (L, M) => { const keys = Object.keys(M); if (!keys.length) return; const re = new RegExp(`(#|%23|-|/)(${keys.join('|')})`, 'gi'); L.forEach(e => ['style', 'class', 'src', 'data-bio-own'].forEach(a => { const s = e.getAttribute(a); if (s && (a !== 'src' || /placehold\.co/.test(s))) { const v = s.replace(re, (m, x, y) => x + M[y.toLowerCase()]); if (v !== s) e.setAttribute(a, v); } })); };
  const map = (a, b, M = {}) => { ['ink', 'lac', 'rim'].forEach(k => { if (a[k] && b[k] && a[k] !== b[k]) M[a[k].slice(1)] = b[k].slice(1); }); (a.ex || []).forEach((x, i) => { const y = b.ex && b.ex[i]; if (y && x !== y) M[x.slice(1)] = y.slice(1); }); return M; };
  /* Обычный текст: на тёмном светлый, на светлом тёмный. На бумажных листах он всегда тёмный */
  const flip = (P, L, top, ground) => { if (!P.flipText || !ground) return; const [dark, light, pale] = P.flipText, want = pale(ground) ? dark : light, sheet = e => { for (let x = e; x && x !== top.parentElement; x = x.parentElement) if (JPBio.getCss(x, 'background').includes(light.slice(1))) return true; return false; }; L.forEach(e => { const v = JPBio.getCss(e, 'color'); if ((v === dark || v === light) && v !== want && !sheet(e)) JPBio.setCss(e, 'color', want); }); };
  /* Один элемент: выделенный */
  const paint = (P, to, key) => F2().change(R => { const q = F2().picked(R), f = q && q.e.closest('.bio-fan'), c = f && colorsOf(f); if (!c) return q && q.e; const L = [f, ...f.querySelectorAll('*')]; swap(L, map(c, to)); if (c.lac && to.lac) flip(P, L, f, to.lac); return q.e; }, key);
  /* Весь стиль на странице: дизайн, вставленные элементы и рамки этого набора на картинках */
  const first = P => ({ lac: P.duos[0][2], ...P.set, ex: P.duos[0][4] }), pageOf = (R, pk) => JPBioSkin.of(R) === pk ? R.querySelector('[class*="bio-d-"]') : null, fansOf = (R, pk) => [...R.querySelectorAll('.bio-fan')].filter(f => packOf(f) === pk && colorsOf(f));
  const framesOf = (R, P) => { const mine = new Set([...Object.values(P.FK), ...(P.KIT.find(x => x[0] === 'rings') || [0, 0, []])[2].map(x => P.ringKey(x[0]))]); return [...R.querySelectorAll('div')].filter(e => !e.closest('.bio-fan') && F2().isFrame(e) && mine.has((/jpf-([a-z]+)-/.exec(JPBio.getCss(e.children[1], 'background')) || [])[1])); };
  /* Гамма, которая сейчас на странице: записана у дизайна, а без дизайна берётся самая частая у элементов */
  const live = (R, pk) => { const P = PACKS[pk], page = pageOf(R, pk), base = first(P), n = {}; if (page) { const c = colorsOf(page), m = EX.exec(page.className); if (c) return { ...base, ...c, ex: m ? m[1].split('-').map(x => '#' + x) : base.ex }; return base; } let best = null; fansOf(R, pk).forEach(f => { const c = colorsOf(f), k = [c.ink, c.lac, c.rim].join(); n[k] = (n[k] || 0) + 1; if (!best || n[k] > n[best.k]) best = { k, c }; }); return best ? { ...base, ...best.c } : framesOf(R, P).length ? base : null; };
  const whole = (pk, to, key) => F2().change(R => {
    const P = PACKS[pk], was = live(R, pk), q = F2().picked(R); if (!was) return q && q.e; const next = { ...was, ...to }, page = pageOf(R, pk), M = map(was, next), inFr = new Set(); if (next.ex && !to.ex) next.ex = was.ex;
    fansOf(R, pk).forEach(f => { const c = colorsOf(f), turned = c.rim && c.lac === was.rim && c.rim === was.lac, t = turned ? { ink: next.ink, lac: to.rim || c.lac, rim: to.lac || c.rim } : { ink: to.ink, lac: to.lac, rim: to.rim }, L = [f, ...f.querySelectorAll('*')]; if (!c.lac && t.lac) { c.lac = was.lac; f.classList.add('bio-lac-' + was.lac.slice(1)); } swap(L, map({ ...c, ex: was.ex }, { ...t, ex: next.ex })); if (t.lac) flip(P, L, f, t.lac); });
    framesOf(R, P).forEach(e => { const L = [e, ...e.querySelectorAll('*')]; L.forEach(x => inFr.add(x)); swap(L, map(first(P), next, map(was, next))); });
    if (page) {
      const L = [page, ...page.querySelectorAll('*')].filter(e => !e.closest('.bio-fan,.bio-keep') && !inFr.has(e)); if (P.old) { const st = page.getAttribute('style') || ''; Object.entries(P.old).forEach(([x, i]) => { if (st.includes(x.slice(1)) && next.ex) M[x.slice(1)] = next.ex[i].slice(1); }); }
      if (JPBioHook.plateOf(R) === pk) { const one = [...R.children].find(e => e.localName !== 'span' && e.classList.contains('bio-hook')); one && swap([one], M); }
      swap(L, M); if (next.ex) flip(P, L, page, next.ex[0]);
      [...page.classList].forEach(c => /^bio-(ink|lac|rim|ex)-/.test(c) && page.classList.remove(c)); page.classList.add(...KEYS.filter(k => next[k]).map(k => `bio-${k}-${next[k].slice(1)}`), 'bio-ex-' + next.ex.map(x => x.slice(1)).join('-'));
    }
    return q && q.e;
  }, key);
  const HINT = { icons: 'Каждая встаёт в строку: добавьте несколько подряд, и они лягут рядом.', banners: 'Выделите картинку в Bio, и рамка баннера наденется на неё. Без выделения добавится баннер с заглушкой.', cards: 'Выделите картинку в Bio, и рамка карты наденется на неё. Без выделения добавится карта целиком.', corners: 'Выделите блок в Bio, и уголки встанут по его углам. Без выделения добавится новый блок.', pics: 'Выделите картинку в Bio, и рамка наденется на неё. Без выделения добавится новая картинка в рамке.', rings: 'Выделите картинку в Bio, и круг наденется на неё. Без выделения добавится новый портрет.' };
  /* Уголки надеваются на выделенный блок. Внутри других элементов набора они не ставятся: там свой рисунок */
  const target = (R = JP.tpl(JP.S.html).content) => { const q = F2().picked(R), e = q && q.e; if (!e || !/^(div|section|details|blockquote|p|h[1-6]|ul|ol|table)$/.test(e.localName) || e.closest('.bio-hook,.bio-deco') || q.fr) return null; const f = e.closest('.bio-fan'); if (!f) return e; return [f, ...f.querySelectorAll('div')].find(x => /jpc-/.test(JPBio.getCss(x, 'background'))) || null; };
  const wearCorners = (P, k) => { if (!target()) return false; F2().change(R => { const at = F2().picked(R).e, e = target(R), had = JPBio.getCss(e, 'background') || JPBio.getCss(e, 'background-color'); JPBio.setCss(e, 'background', [P.cornerBg(P.set.ink, k), ...JPPen.layers(had).filter(x => !/jpc-/.test(x))].join(',')); return at; }); return true; };
  const open = v => { JP.UI.fan = v; if (JP.UI.left && JP.UI.tab === 'style') { JP.drawPane('style'); document.querySelector('#pane-style').scrollTop = 0; JP.save(); } else JP.tab('style'); };
  const tree = h => h('div', { class: 'tree-in', role: 'group', 'aria-label': 'Стиль' }, twigs(h));
  /* Большие стили идут первыми, новые стоят ниже своей группой за чертой */
  const twigs = h => { const one = p => twig(h, p, PACKS[p]), fresh = JPTrends.PACKS; return [...Object.keys(PACKS).filter(p => !fresh[p]).map(one), ...JPTrends.SETS.flatMap(([t, L]) => [h('div', { class: 'tree-cut' }, t), ...L.map(one)])]; };
  const twig = (h, p, P) => h('div', { class: 'twig', 'data-pack': p }, h('button', { type: 'button', class: 'twig-t', onclick: () => open(join(p, Object.keys(P.GROUPS)[0])) }, h('span', {}, P.NAME)), Object.entries(P.GROUPS).map(([k, [t]]) => h('button', { type: 'button', 'data-fan': join(p, k), onclick: () => open(join(p, k)) }, h('span', {}, t))));
  const sync = box => { const g = group(), p = now()[0]; box.querySelectorAll('.twig').forEach(t => { const on = t.dataset.pack === p; t.classList.toggle('shut', !on); t.firstChild.setAttribute('aria-expanded', String(on)); }); box.querySelectorAll('[data-fan]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fan === g))); };
  const INROW = 'display:inline-block;margin:0 8px 12px;vertical-align:middle;';
  let seen = '';
  const draw = () => {
    const { h, field } = JP.ui, p = document.querySelector('#pane-style'); if (!p || !JP.doc) return; if (!p.firstChild) p.append(h('div', {}), h('div', { class: 'fan' })); window.JPPresets && JPPresets.side();
    const [A, Z] = p.children, [pk, g0] = now(), P = PACKS[pk], st = P.set, sel = own(pk);
    const list = () => { const key = [JPLang.lang, pk, g0, ...Object.values(st)].join(); if (seen === key) return; seen = key;
      Z.replaceChildren(...P.GROUPS[g0][1].split(' ').map(x => P.KIT.find(q => q[0] === x)).map(([g, name, L, tall, z]) => h('section', { class: 'cutgrp', 'data-g': g }, h('h4', {}, name), HINT[g] && h('p', { class: 'hint' }, HINT[g]), h('div', { class: 'biotiles two2', style: `--tall:${tall}px` }, L.map(([k, n, go]) => {
        const html = wrap(go, { ...st }, /^(icons|corps|gangs)$/.test(g) ? INROW : ''), fk = g === 'rings' ? P.ringKey(k) : P.FK[k], put = () => { const q = fk && /^(rings|pics|banners|cards)$/.test(g) && F2().picked(); if (q && (q.fr || q.img)) F2().put({ k: fk, c: st.ink }); else if (g !== 'corners' || !wearCorners(P, k)) JP.area.add(html); };
        return JP.pull(JPBioReady.tile(n, html, put, undefined, false, P.face, z), () => html); }))))); };
    /* Плитки всегда в исходных красках: гамма меняет только то, что уже стоит в Bio */
    const set = (o, key) => { if (own(pk)) return paint(P, o, key); if (!live(JP.tpl(JP.S.html).content, pk)) return JP.toast('В Bio пока нет ничего из этого стиля. Добавьте элемент или наденьте дизайн, потом выберите гамму'); whole(pk, o, key); };
    if (!A.contains(document.activeElement) || !A.firstChild || A.dataset.pack !== pk || document.activeElement.closest('.duos')) {
      A.dataset.pack = pk; const now = live(JP.tpl(JP.S.html).content, pk), c = sel || now || first(P), same = d => c.ink === d[1] && (!c.lac || c.lac === d[2]) && (!d[3] || c.rim === d[3]);
      const duos = h('div', { class: 'duos', role: 'group', 'aria-label': 'Цветовая гамма' }, P.duos.map((d, i) => h('button', { type: 'button', class: 'duo', 'data-duo': i, 'aria-pressed': String(!!(sel || now) && same(d)), onclick: () => { set({ ink: d[1], lac: d[2], ...(d[3] ? { rim: d[3] } : {}), ex: d[4] }); draw(); const b = A.querySelector(`[data-duo="${i}"]`); b && b.focus(); } }, h('i', { style: `background:linear-gradient(90deg,${d[3] || d[4][1]} 0 22%,${d[1]} 22% ${d[3] ? 30 : 44}%,${d[2]} ${d[3] ? 30 : 44}%)` }), h('span', {}, d[0]))));
      A.replaceChildren(h('p', { class: 'hint' }, 'Щёлкните по элементу или перетащите его в Bio. Чтобы вся страница и обычные блоки были в этом стиле, наденьте дизайн с тем же названием.'), h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show('skin') }, 'Открыть дизайн страницы'), h('h4', {}, 'Цветовая гамма'), duos,
        h('p', { class: 'hint' }, sel ? 'Сейчас меняется только выделенный элемент. Снимите выделение, чтобы менять весь стиль.' : 'Меняется всё, что уже стоит в Bio в этом стиле, вместе с дизайном. Новые элементы появляются в исходных цветах.'),
        ...P.colors.map(([k, l, l2]) => field({ l: sel && sel[k] ? l2 : l, t: 'color', p: k, solid: 1 }, { get: () => c[k] || st[k], isSet: () => false, reset() {}, set: (x, v) => { if (/^#[0-9a-f]{6}$/i.test(v)) set({ [k]: v.toLowerCase() }, 'fanink'); } })));
    }
    list();
  };
  /* Рамки для картинок: из стиля страницы, а без него из открытого набора */
  const pics = () => { const k = JPBioSkin.of(JP.tpl(JP.S.html).content); open(join(PACKS[k] ? k : now()[0], 'pic')); };
  /* Новая часть страницы приходит уже в той гамме, которая сейчас на странице */
  const tint = (e, pk, R) => { const P = PACKS[pk], c = live(R, pk), M = c ? map(first(P), c) : {}; if (!Object.keys(M).length) return; swap([e, ...e.querySelectorAll('*')], M); [...e.querySelectorAll('.bio-fan')].forEach(f => { const q = colorsOf(f), ground = q && q.lac || c.ex && c.ex[0]; if (ground) flip(P, [f, ...f.querySelectorAll('*')], f, ground); }); };
  window.JPBioStyle = { PACKS, packOf, tint, pics, wrap, group, title, tree, sync, draw, now };
})();
