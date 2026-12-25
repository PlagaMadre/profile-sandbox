/* Вкладка «Стиль» Bio бота: общая часть для всех наборов. Набор описан в своём файле и отдаёт сюда состав, группы и цвета. */
(function () {
  if (window.JPArea !== 'bio') return;
  const PACKS = { fantasy: JPBioFantasy, silk: JPBioSilk }, F2 = () => JPBioFrames, WAS = /(?:^|\s)bio-(ink|lac|rim)-([0-9a-f]{6})/g, KEYS = ['ink', 'lac', 'rim'];
  /* Ключ группы: у первого набора просто имя группы, у остальных «набор:группа» */
  const split = v => { const [a, b] = String(v || '').includes(':') ? v.split(':') : ['fantasy', v], p = PACKS[a] ? a : 'fantasy'; return [p, PACKS[p].GROUPS[b] ? b : Object.keys(PACKS[p].GROUPS)[0]]; }, join = (p, g) => p === 'fantasy' ? g : `${p}:${g}`;
  const now = () => split(JP.UI.fan), group = () => join(...now()), title = () => { const [p, g] = now(); return PACKS[p].GROUPS[g][0]; };
  /* Элемент набора помнит свои краски в классах, по ним его потом перекрашивают */
  const wrap = (go, set, css) => { const x = document.createElement('div'); x.innerHTML = go(set.ink, set); const w = document.createElement('div'); w.className = ['bio-keep', 'bio-fan', ...KEYS.filter(k => set[k]).map(k => `bio-${k}-${set[k].slice(1)}`)].join(' '); if (css) w.setAttribute('style', css); w.append(...x.childNodes); return JPBio.mini(w.outerHTML); };
  const colorsOf = f => { const c = {}; [...f.className.matchAll(WAS)].forEach(m => { c[m[1]] = '#' + m[2]; }); return c.ink ? c : null; }, own = () => { const q = F2().picked(), f = q && q.e.closest('.bio-fan'); return f ? colorsOf(f) : null; };
  /* Перекрасить вставленный элемент: краска стоит в рисунках и в тексте одинаково */
  const paint = to => F2().change(R => {
    const q = F2().picked(R), f = q && q.e.closest('.bio-fan'), c = f && colorsOf(f); if (!c) return q && q.e; const M = {}; Object.entries(to).forEach(([k, v]) => { if (c[k] && c[k] !== v) M[c[k].slice(1)] = v.slice(1); }); const keys = Object.keys(M); if (!keys.length) return q.e;
    const re = new RegExp(`(#|%23|-)(${keys.join('|')})`, 'gi'), all = [...f.querySelectorAll('*')]; [f, ...all].forEach(e => ['style', 'class'].forEach(a => { const s = e.getAttribute(a); if (s) e.setAttribute(a, s.replace(re, (m, x, y) => x + M[y.toLowerCase()])); }));
    /* Обычный текст на лаке: на тёмном светлый, на светлом тёмный. На бумажных листах он всегда тёмный */
    if (c.lac && to.lac) { const [dark, light, pale] = JPBioSilk.flipText, want = pale(to.lac) ? dark : light, sheet = e => { for (let x = e; x && x !== f; x = x.parentElement) if (JPBio.getCss(x, 'background').includes(light)) return true; return false; }; all.forEach(e => { const v = JPBio.getCss(e, 'color'); if ((v === dark || v === light) && v !== want && !sheet(e)) JPBio.setCss(e, 'color', want); }); }
    return q.e;
  }, 'fanink');
  const HINT = { icons: 'Каждая встаёт в строку: добавьте несколько подряд, и они лягут рядом.', banners: 'Выделите картинку в Bio, и рамка баннера наденется на неё. Без выделения добавится баннер с заглушкой.', cards: 'Выделите картинку в Bio, и рамка карты наденется на неё. Без выделения добавится карта целиком.', corners: 'Выделите блок в Bio, и уголки встанут по его углам. Без выделения добавится новый блок.', pics: 'Выделите картинку в Bio, и рамка наденется на неё. Без выделения добавится новая картинка в рамке.', rings: 'Выделите картинку в Bio, и круг наденется на неё. Без выделения добавится новый портрет.' };
  /* Уголки надеваются на выделенный блок. Внутри других элементов набора они не ставятся: там свой рисунок */
  const target = (R = JP.tpl(JP.S.html).content) => { const q = F2().picked(R), e = q && q.e; if (!e || !/^(div|section|details|blockquote|p|h[1-6]|ul|ol|table)$/.test(e.localName) || e.closest('.bio-hook,.bio-deco') || q.fr) return null; const f = e.closest('.bio-fan'); if (!f) return e; return [f, ...f.querySelectorAll('div')].find(x => /jpc-/.test(JPBio.getCss(x, 'background'))) || null; };
  const wearCorners = (P, k) => { if (!target()) return false; F2().change(R => { const at = F2().picked(R).e, e = target(R), had = JPBio.getCss(e, 'background') || JPBio.getCss(e, 'background-color'); JPBio.setCss(e, 'background', [P.cornerBg(P.set.ink, k), ...JPPen.layers(had).filter(x => !/jpc-/.test(x))].join(',')); return at; }); return true; };
  const open = v => { JP.UI.fan = v; if (JP.UI.left && JP.UI.tab === 'style') { JP.drawPane('style'); document.querySelector('#pane-style').scrollTop = 0; JP.save(); } else JP.tab('style'); };
  const tree = h => h('div', { class: 'tree-in', role: 'group', 'aria-label': 'Стиль' }, Object.entries(PACKS).map(([p, P]) => h('div', { class: 'twig', 'data-pack': p }, h('button', { type: 'button', class: 'twig-t', onclick: () => open(join(p, Object.keys(P.GROUPS)[0])) }, h('span', {}, P.NAME)), Object.entries(P.GROUPS).map(([k, [t]]) => h('button', { type: 'button', 'data-fan': join(p, k), onclick: () => open(join(p, k)) }, h('span', {}, t))))));
  const sync = box => { const g = group(), p = now()[0]; box.querySelectorAll('.twig').forEach(t => { const on = t.dataset.pack === p; t.classList.toggle('shut', !on); t.firstChild.setAttribute('aria-expanded', String(on)); }); box.querySelectorAll('[data-fan]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fan === g))); };
  const INROW = 'display:inline-block;margin:0 8px 12px;vertical-align:middle;';
  let seen = '', later;
  const draw = () => {
    const { h, field } = JP.ui, p = document.querySelector('#pane-style'); if (!p || !JP.doc) return; if (!p.firstChild) p.append(h('div', {}), h('div', { class: 'fan' })); window.JPPresets && JPPresets.side();
    const [A, Z] = p.children, [pk, g0] = now(), P = PACKS[pk], st = P.set, sel = own();
    const list = () => { const key = [JPLang.lang, pk, g0, ...Object.values(st)].join(); if (seen === key) return; seen = key;
      Z.replaceChildren(...P.GROUPS[g0][1].split(' ').map(x => P.KIT.find(q => q[0] === x)).map(([g, name, L, tall, z]) => h('section', { class: 'cutgrp', 'data-g': g }, h('h4', {}, name), HINT[g] && h('p', { class: 'hint' }, HINT[g]), h('div', { class: 'biotiles two2', style: `--tall:${tall}px` }, L.map(([k, n, go]) => {
        const html = wrap(go, { ...st }, g === 'icons' ? INROW : ''), fk = g === 'rings' ? P.ringKey(k) : P.FK[k], put = () => { const q = fk && /^(rings|pics|banners|cards)$/.test(g) && F2().picked(); if (q && (q.fr || q.img)) F2().put({ k: fk, c: st.ink }); else if (g !== 'corners' || !wearCorners(P, k)) JP.area.add(html); };
        return JP.pull(JPBioReady.tile(n, html, put, undefined, false, P.face, z), () => html); }))))); };
    const set = o => { Object.assign(st, o); if (own()) paint(o); clearTimeout(later); later = setTimeout(list, 200); };
    if (!A.contains(document.activeElement) || !A.firstChild || A.dataset.pack !== pk || document.activeElement.closest('.duos')) {
      A.dataset.pack = pk; const c = sel && (!P.duos || sel.lac) ? sel : st;
      const duos = P.duos && h('div', { class: 'duos', role: 'group', 'aria-label': 'Готовые сочетания' }, P.duos.map(([n, ink, lac, rim], i) => h('button', { type: 'button', class: 'duo', 'data-duo': i, 'aria-pressed': String(c.ink === ink && c.lac === lac && c.rim === rim), onclick: () => { set({ ink, lac, rim }); draw(); const b = A.querySelector(`[data-duo="${i}"]`); b && b.focus(); } }, h('i', { style: `background:linear-gradient(90deg,${rim} 0 22%,${ink} 22% 30%,${lac} 30%)` }), h('span', {}, n))));
      A.replaceChildren(...[h('p', { class: 'hint' }, 'Щёлкните по элементу или перетащите его в Bio. Чтобы вся страница и обычные блоки были в этом стиле, наденьте дизайн с тем же названием.'), h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show('skin') }, 'Открыть дизайн страницы'), duos,
        ...P.colors.map(([k, l, l2]) => field({ l: sel && sel[k] ? l2 : l, t: 'color', p: k, solid: 1 }, { get: () => c[k] || st[k], isSet: () => false, reset() {}, set: (x, v) => { if (/^#[0-9a-f]{6}$/i.test(v)) set({ [k]: v.toLowerCase() }); } }))].filter(Boolean));
    }
    list();
  };
  window.JPBioStyle = { PACKS, wrap, group, title, tree, sync, draw, now };
})();
