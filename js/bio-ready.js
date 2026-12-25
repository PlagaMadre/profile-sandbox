/* «Шаблоны и пресеты» для Bio бота: готовые шаблоны, пустые каркасы, дизайны, подложки и анимации.
   Всё записано стилями в тегах, наложение через grid, раскрывашки через details: это сайт сохраняет.
   Тексты нейтральные, картинки стоят заглушками по ссылке. */
(function () {
  if (window.JPArea !== 'bio') return;
  const h = (...a) => JP.ui.h(...a), B = JPBio, img = (w, ht, bg, fg, t = 'Picture') => `<img src="https://placehold.co/${w}x${ht}/${bg}/${fg}?text=${t}" style="display:block;width:100%;">`;
  const LINK = 'https://janitorai.com';

  /* ---------- раскладки и дизайн лежат в js/bio-skin.js ---------- */
  const M = JPBioMatch, V = JPBioMove, K = JPBioSkin, ALL = Object.fromEntries(Object.entries(K.LAY).map(([k, [n, about]]) => { let made; return [k, { 0: n, 1: about, get 2() { return made || (made = K.make(k)); } }]; }));
  /* Схема раскладки: t заголовок, p картинка, l строка, c карточка, b кнопка, o круг. Числа: x, y, ширина, высота на листе 40 на 52 */
  const PLAN = {
    column: 't10,4,20,3 p5,10,30,14 l5,28,30 l5,32,30 l5,36,20 b9,42,10,4 b21,42,10,4', cover: 'p2,2,36,19 t5,15,16,3 p5,25,12,16 l20,26,15 l20,30,15 l20,34,15 l20,38,15 l5,45,30', tabs: 't10,4,20,3 l5,11,30 c5,17,30,13 l8,21,24 l8,25,18 c5,32,30,5 c5,39,30,5', scenes: 't10,4,20,3 p5,10,14,9 p21,10,14,9 l5,21,14 l21,21,14 p5,26,14,9 p21,26,14,9 l5,37,14 l21,37,14 c5,43,30,5',
    file: 'p5,4,13,17 t21,5,12,3 l21,11,14 l21,15,14 l21,19,14 p5,25,9,9 p16,25,9,9 p27,25,8,9 c5,38,30,4 c5,44,30,4', bill: 't10,3,20,3 p10,9,20,18 p5,31,8,8 p16,31,8,8 p27,31,8,8 c5,42,30,3 c5,47,30,3', chat: 'o5,4,7,7 t14,6,14,3 c5,15,18,5 c5,22,22,5 b19,29,16,5 c5,36,16,5 b15,43,20,5', cards: 'o13,4,14,14 t10,21,20,3 p5,28,8,12 p16,28,8,12 p27,28,8,12 l5,43,8 l16,43,8 l27,43,8',
    tome: 'p2,2,36,18 t10,14,20,3 c5,24,22,11 c29,24,6,11 p5,39,14,9 p21,39,14,9', feed: 'p2,2,36,8 o5,7,8,8 l17,13,18 o5,19,5,5 o12,19,5,5 o19,19,5,5 o26,19,5,5 p5,27,30,10 p5,40,9,8 p15.5,40,9,8 p26,40,9,8', video: 'p2,2,36,18 l5,16,30 t5,24,20,3 o5,30,5,5 b25,30,10,4 p5,39,14,8 p21,39,14,8'
  }, FILL = { t: '#e4e6eb', p: '#6b7080', l: '#969aa6', c: '#4a4e59', b: '#c3c7d1', o: '#8a8f9d' };
  const plan = k => `<svg viewBox="0 0 40 52" aria-hidden="true"><rect width="40" height="52" rx="3" fill="#2b2e35"/>${PLAN[k].split(' ').map(q => { const c = q[0], [x, y, w, z = 1.6] = q.slice(1).split(',').map(Number); return `<rect x="${x}" y="${y}" width="${w}" height="${z}" rx="${c === 'o' ? w / 2 : Math.min(1.4, z / 2)}" fill="${FILL[c]}"/>`; }).join('')}</svg>`;
  /* Страницы под профили: готовый дизайн целиком */
  const G = JPBioPages, PG = Object.fromEntries(Object.entries(G.PAGES).map(([k, [n, about]]) => [k, { 0: n, 1: about, get 2() { return G.make(k); } }])), EVERY = { ...ALL, ...PG }, each = f => Object.fromEntries(Object.entries(EVERY).map(([k, x]) => [k, f(x, k)]));
  /* Полка шаблонов общая: она спрашивает список у JPProfiles */
  Object.assign(JPProfiles, { LIST: each(x => ({ name: x[0] })), ABOUT: each(x => x[1]), THUMB: each((x, k) => plan(PLAN[k] ? k : 'cover')), FLAT: k => !!PLAN[k], GROUPS: [['Страницы под профили', Object.keys(PG)], ['Раскладки', Object.keys(ALL)]], make: k => Object.assign(JP.blank(), { html: EVERY[k][2] }) });

  /* ---------- подложка: оформляет самый внешний блок ---------- */
  const NONE = ['background', 'background-color', 'border', 'outline', 'outline-offset', 'box-shadow', 'border-radius', 'padding', 'animation'], pad = 'clamp(16px,4.5vw,30px)';
  const UNDER = {
    ...M.UNDER,
    pic: ['Картинка с затемнением', { background: "linear-gradient(rgba(11,10,16,0.7),rgba(11,10,16,0.7)),url('https://placehold.co/900x1400/3a2f55/8d7bb5?text=Picture') center/cover no-repeat", 'border-radius': '14px', padding: pad }]
  };
  const css = o => Object.entries(o).map(([k, v]) => k + ':' + v).join(';').replace(/"/g, '&quot;');
  /* Самый внешний блок. Если Bio лежит россыпью, вокруг него ставится один общий */
  const rootOf = R => { const C = [...R.children].filter(e => !JPBioHook.is(e)); return C.length === 1 && C[0].localName === 'div' && ![...R.childNodes].some(n => n.nodeType === 3 && n.data.trim()) ? C[0] : null; };
  /* Картинка подложки: лежит в background вместе с затемнением, чтобы текст на ней читался */
  const FIT = { cover: ['Заполнить', 'center/cover no-repeat'], contain: ['Целиком', 'center/contain no-repeat'], wide: ['На всю ширину', 'top center/100% auto no-repeat'], tile: ['Плиткой', '0 0/auto repeat'] }, HOLE = 'https://placehold.co/900x1400/3a2f55/8d7bb5?text=Picture', num = s => +(s || 0), overlay = d => `rgba(11,10,16,${+(d / 100).toFixed(2)})`;
  const picOf = r => { const v = r ? B.getCss(r, 'background') : '', u = /url\((['"]?)([^'")]+)\1\)/.exec(v); if (!u || /^data:/.test(u[2])) return null; const o = /linear-gradient\(rgba\(11,\s*10,\s*16,\s*([\d.]+)\)/.exec(v); return { url: u[2], dim: o ? Math.round(num(o[1]) * 100) : 0, fit: Object.keys(FIT).find(k => v.includes(FIT[k][1])) || 'cover' }; };
  const picCss = p => `linear-gradient(${overlay(p.dim)},${overlay(p.dim)}),url('${p.url}') ${FIT[p.fit][1]}`;
  /* Прежние правки фона из правой панели перебили бы новую подложку */
  const BG = ['background', 'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat'], freeBg = (S, r) => { const c = [...r.classList].find(x => /^jp-\d+$/.test(x)); if (c) Object.values(S.visual).forEach(v => { const o = v['.' + c]; if (!o) return; BG.forEach(p => delete o[p]); if (!Object.keys(o).length) delete v['.' + c]; }); };
  const rootNow = () => rootOf(JP.tpl(JP.S.html).content), wrapRoot = R => { let r = rootOf(R); if (!r) { r = document.createElement('div'); r.append(...[...R.childNodes].filter(n => n.nodeType !== 1 || !JPBioHook.is(n))); R.append(r); JP.sel = JP.sel.map(d => (d.bio === undefined ? d : { bio: d.bio + 1 })); } return r; };
  const setPic = (o, key) => { JP.change(S => { const t = JP.tpl(S.html), r = wrapRoot(t.content), was = picOf(r) || { url: '', dim: 45, fit: 'cover' }, p = { ...was, ...o }; freeBg(S, r); BG.forEach(x => B.setCss(r, x, '')); if (p.url) { B.setCss(r, 'background', picCss(p)); if (!B.getCss(r, 'padding')) B.setCss(r, 'padding', pad); } else B.setCss(r, 'background', '#14121b'); S.html = t.innerHTML; }, key); JP.emit('state'); };
  const underNow = () => { const r = rootOf(JP.tpl(JP.S.html).content); if (!r) return ''; const pic = picOf(r), ok = (k, bg) => Object.entries(UNDER[k][1]).every(([p, v]) => bg && p === 'background' || B.getCss(r, p) === v); return pic ? ok('pic', 1) ? 'pic' : '' : Object.keys(UNDER).find(k => ok(k)) || ''; };
  const wearUnder = k => {
    if (!JP.S.html.trim()) return JP.toast('Сначала добавьте блок или откройте шаблон'); const o = k ? UNDER[k][1] : {};
    JP.change(S => { const t = JP.tpl(S.html), R = t.content; const r = wrapRoot(R), had = picOf(r); freeBg(S, r); NONE.forEach(p => B.setCss(r, p, '')); Object.entries(o).forEach(([p, v]) => B.setCss(r, p, v)); if (k === 'pic' && had) B.setCss(r, 'background', picCss({ ...had, dim: had.dim || 45 })); S.html = t.innerHTML; }); JP.emit('state'); JP.area.look();
  };

  /* ---------- плитки: вид собран отдельно от стилей песочницы ---------- */
  let fonts = null; const font = () => { if (!fonts) document.head.append(fonts = h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Caveat:wght@400;700&family=Cinzel:wght@600&family=Crimson+Text&family=DM+Sans:wght@400;500;700&family=Fraunces:ital,wght@0,400;1,400;1,600&family=Inter:wght@400;500;600;700&family=Jua&family=Roboto+Condensed:ital,wght@0,500;1,700;1,900&family=Jura:wght@500&family=Lexend:wght@400..800&family=Monoton&family=Montserrat:wght@400;700&family=Special+Elite&family=VT323&display=swap' })); };
  const mini = (html, bg, back = '#1b1724', z = .5) => { font(); const s = h('span', { class: 'biomini', 'aria-hidden': 'true' }); s.attachShadow({ mode: 'open' }).innerHTML = `<style>${V.KEYS}</style><div inert style="box-sizing:border-box;width:100%;zoom:${z};padding:${bg ? 0 : '14px 16px 0'};background:${back};line-height:1.5;color:#eee;">${html}</div>`; return s; };
  const tile = (n, html, go, on, bg, back, z) => h('button', { class: 'biotile', type: 'button', 'aria-pressed': on === undefined ? null : String(on), onclick: go }, mini(html, bg, back, z), h('span', {}, n));
  function picUi() {
    if (!JP.S.html.trim()) return []; const p = picOf(rootNow()), own = p && !/placehold\.co/.test(p.url), inp = h('input', { type: 'text', id: 'underPic', value: own ? p.url : '', placeholder: 'https://ella.janitorai.com/…', spellcheck: 'false', autocomplete: 'off' }), note = h('p', { class: 'hint', role: 'status' });
    const kind = u => { const m = u && JPRules.media(u); note.textContent = !u ? 'Нужна ссылка: файл с компьютера сайт в Bio не примет. Загрузите картинку в медиа Janitor и вставьте её адрес.' : /ok|site/.test(m) ? 'Из медиа Janitor' : 'Картинка не из медиа Janitor: на сайте её может быть не видно'; }; kind(own ? p.url : '');
    const take = () => { const m = /https:\/\/[^\s"'<>()[\]]+/i.exec(inp.value), u = m ? m[0] : ''; if (inp.value.trim() && !u) return JP.toast('Нужна ссылка, которая начинается с https://'); if (u === (own ? p.url : '')) return; const im = new Image(); im.onerror = () => JP.toast('Картинка не открылась. Проверьте ссылку'); if (u) im.src = u; setPic({ url: u }); JP.area.look(); };
    inp.onchange = take; inp.onpaste = () => setTimeout(take); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); take(); } }; const api = k => ({ get: () => String((picOf(rootNow()) || {})[k] || 0), isSet: () => false, reset() {}, set: (f, v) => setPic({ [k]: k === 'dim' ? Math.max(0, Math.min(100, num(v))) : v }, 'under' + k) });
    return [h('h4', {}, 'Картинка подложки'), h('div', { class: 'field tall' }, h('label', { for: 'underPic' }, 'Ссылка на картинку'), inp), note, ...(p ? [JP.ui.field({ l: 'Затемнение, %', t: 'range', min: 0, max: 100, u: '', p: 'dim' }, api('dim')), JP.ui.field({ l: 'Как лежит', t: 'select', o: Object.entries(FIT).map(([k, x]) => [k, x[0]]), p: 'fit' }, api('fit')), h('button', { class: 'btn full', type: 'button', onclick: () => setPic({ url: '' }) }, 'Убрать картинку')] : [])];
  }
  const under = () => { const now = underNow(); return [h('p', { class: 'hint' }, 'Меняет самый внешний блок Bio. Цвет текста остаётся прежним.'), h('div', { class: 'biotiles two2' }, Object.entries(UNDER).map(([k, [n, o]]) => tile(n, `<div style="height:104px;box-sizing:border-box;${css(o)}"></div>`, () => wearUnder(k), now === k, true))), h('button', { class: 'btn full', type: 'button', onclick: () => wearUnder('') }, 'Убрать подложку'), ...picUi()]; };
  /* ---------- дизайн: вся страница разом ---------- */
  const skinNow = () => K.of(JP.tpl(JP.S.html).content), sample = {};
  const wearSkin = k => { if (!JP.S.html.trim()) return JP.toast('Сначала выберите раскладку или добавьте блок'); if (skinNow() === k) return; JP.change(S => { const t = JP.tpl(S.html), r = wrapRoot(t.content); freeBg(S, r); JP.sel = []; K.wear(t.content, k); S.html = t.innerHTML; }); JP.emit('state'); JP.area.look(); };
  const demo = k => { if (sample[k]) return sample[k]; const x = document.createElement('div'); x.innerHTML = `<div style="box-sizing:border-box;min-height:262px;padding:18px 16px;"><h2 class="bio-r-title" style="margin:0 0 6px;text-align:center;">Title</h2><p class="bio-r-lead" style="margin:0 0 12px;text-align:center;">Subtitle</p><details class="bio-r-fold" open style="margin:0 0 12px;"><summary class="bio-r-foldt">Section</summary><div class="bio-r-foldb">Your text</div></details><div style="text-align:center;"><span class="bio-r-btn" style="display:inline-block;">Link</span></div></div>`; K.wear(x, k); return (sample[k] = x.innerHTML); };
  /* Страница под профиль уже оформлена целиком: чужие краски легли бы поверх её собственных кусками */
  const ownNow = () => !!JP.tpl(JP.S.html).content.querySelector('.bio-own');
  const pages = () => { const now = JPShelf.now(); return [h('p', { class: 'hint' }, 'Длинное Bio от обложки до ссылок в стиле профиля. Откроется как новая работа, нынешнюю вернёт Ctrl+Z.'), h('div', { class: 'biopages' }, Object.entries(PG).map(([k, x]) => { const b = tile(x[0], x[2], () => JPShelf.wear(k), now === k, true); b.lastChild.append(h('small', {}, x[1])); return b; }))]; };
  const skin = () => { if (ownNow()) return [h('p', { class: 'hint' }, 'У этой страницы уже есть свой дизайн. Чтобы выбрать другой, начните с серой раскладки.'), h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show('whole') }, 'Открыть раскладки')]; const now = skinNow(); return [h('p', { class: 'hint' }, 'Меняет цвета, шрифты и рамки всей страницы. Тексты, картинки и порядок блоков остаются.'), h('div', { class: 'biotiles two2' }, Object.entries(K.SKIN).map(([k, [n]]) => tile(n, demo(k), () => wearSkin(k), now === k, true)))]; };
  /* ---------- движение: надевается на выделенный блок ---------- */
  const picked = () => { const d = JP.sel.length === 1 ? JP.sel[0] : null; if (!d || d.bio === undefined) return null; const e = JP.tpl(JP.S.html).content.querySelectorAll('*')[d.bio]; return e ? { i: d.bio, e, now: B.getCss(e, 'animation') } : null; };
  const wearMove = v => { const p = picked(); if (!p) return JP.toast('Сначала выделите блок на странице'); JP.change(() => JP.editHtml(all => { const e = all[p.i]; B.setCss(e, 'animation', v); if (v && !B.BLOCK.has(e.localName) && e.localName !== 'img' && !B.getCss(e, 'display')) B.setCss(e, 'display', 'inline-block'); })); JP.emit('state'); JP.area.look(); };
  const wear = () => { const p = picked(), box = v => `<div style="height:92px;display:flex;align-items:center;justify-content:center;"><div style="width:52px;height:52px;border-radius:12px;background:linear-gradient(135deg,#ffb27a,#c65b6e);${v ? `animation:${v};` : ''}"></div></div>`; return [h('p', { class: 'hint' }, p ? 'Движение получит выделенный блок.' : 'Выделите блок на странице, потом выберите движение.'), h('div', { class: 'biotiles two2' }, Object.entries(V.WEAR).map(([v, n]) => tile(n, box(v), () => wearMove(v), !!p && p.now === v, true)))]; };
  const part = (t, own, body) => ({ t, own, body });
  window.JPBioReady = {
    ALL, UNDER, tile,
    P: { sound: part('Музыка', JPBioSound.has, JPBioSound.body), skin: part('Дизайн страницы', () => !!skinNow() && skinNow() !== 'none', skin), under: part('Фон и рамка', () => !!underNow(), under), wear: part('Для выделенного блока', () => false, wear), pages: part('Страницы под профили', () => !!ownNow(), pages), ...Object.fromEntries(Object.entries({ moving: ['Готовые анимации', V.READY] }).map(([k, [t, L, back]]) => [k, part(t, () => false, () => [h('div', { class: 'biotiles two2 moves' }, L.map(([n, html, z]) => JP.pull(tile(n, html, () => JP.area.add(html), undefined, false, back, z), () => B.mini(html))))])])) },
    HOME: { whole: ['Bio целиком', []], skin: ['Дизайн', ['skin']], under: ['Подложка', ['under']], move: ['Анимации', ['moving', 'wear']], sound: ['Музыка', ['sound']], match: ['К профилям', ['pages']] }, OPEN: ['skin', 'under', 'moving', 'wear', 'pages']
  };
})();
