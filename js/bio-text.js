/* Эффекты текста в Bio бота. Своих стилей там нет, поэтому буквы оборачиваются в span со стилем в теге.
   Два слоя, они сочетаются: «Буквы» (отдельные буквы крупнее, волной, цветом) и «Весь текст» (перелив, контур, свечение).
   Настройки хранятся в служебных классах bio-*, в готовый код они не попадают. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, INLINE = /^(b|i|u|s|em|strong|span|br|small|mark|a|font|code|sup|sub)$/, LET = /[\p{L}\p{N}]/u, MAX = 90, n2 = v => +v.toFixed(2);
  const cut = s => (Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s]);
  const TILT = [-7, 4, -3, 8, -5, 2, 6, -8], SIZE = [1.25, .95, 1.4, 1.05, 1.2, .9, 1.35, 1], WAVE = [0, .12, .2, .12, 0, -.12, -.2, -.12];
  /* Буквы: i номер буквы, n сколько всего, w номер в слове, o настройки. Пустой ответ: буква остаётся как есть */
  const big = o => `font-size:${n2(o.z / 100)}em;line-height:1;${o.f ? `font-family:'${o.f}',serif;` : ''}${o.c ? `color:${o.c};` : ''}`;
  const L = {
    first: { n: 'Большая первая буква', z: 200, max: 400, at: (i, n, w, o) => (i ? '' : big(o)) },
    words: { n: 'Большая у каждого слова', z: 150, max: 300, at: (i, n, w, o) => (w ? '' : big(o)) },
    drop: { n: 'Буквица в абзаце', z: 340, max: 600, long: 1, at: (i, n, w, o) => (i ? '' : `float:left;${big(o).replace('line-height:1', 'line-height:.8')}padding:.06em .1em 0 0;`) },
    bow: { n: 'Крупнее к краям', z: 170, max: 300, all: 1, at: (i, n, w, o) => { const q = n < 2 ? 1 : Math.abs(i / (n - 1) * 2 - 1); return big({ ...o, z: 100 + (o.z - 100) * q * q }); } },
    wave: { n: 'Волной', all: 1, at: (i, n, w, o) => `vertical-align:${WAVE[i % 8]}em;${o.c && i % 2 ? `color:${o.c};` : ''}` },
    cut: { n: 'Вырезки', all: 1, box: 1, at: (i, n, w, o) => `display:inline-block;transform:rotate(${TILT[i % 8]}deg);font-size:${SIZE[i % 8]}em;line-height:1.1;${i % 3 === 1 ? `padding:0 .14em;background:${o.c || '#d8ff2a'};color:#15151b;` : i % 3 === 2 ? 'padding:0 .14em;background:#f1eadb;color:#15151b;' : ''}` }
  };
  /* Весь текст: a и b два цвета */
  const clip = 'display:inline-block;max-width:100%;color:transparent;-webkit-background-clip:text;background-clip:text;text-shadow:none;';
  const W = {
    grad: ['Перелив', 1, (a, b) => `background:linear-gradient(100deg,${a},${b});${clip}`],
    flow: ['Живой перелив', 1, (a, b) => `background:linear-gradient(90deg,${a},${b},${a}) 0 0/300% 100%;animation:glowinglogo 12s linear infinite;${clip}`],
    line: ['Контур', 0, a => `color:transparent;-webkit-text-stroke:1.5px ${a};text-shadow:none;`],
    glow: ['Свечение', 0, a => `text-shadow:0 0 6px ${a},0 0 22px ${a};`],
    deep: ['Объём', 0, a => `text-shadow:${[1, 2, 3, 4].map(i => `${i}px ${i}px 0 ${a}`).join(',')};`],
    mark: ['Маркер', 0, a => `padding:0 .15em;background:linear-gradient(transparent 58%,${a} 58% 92%,transparent 92%);-webkit-box-decoration-break:clone;box-decoration-break:clone;`]
  };
  /* Стартовые цвета под дизайн: на светлых страницах светлый перелив не прочитать */
  const DUO = { win: ['#b8432f', '#2f7a4a'], cute: ['#c0479a', '#6a58c9'], punk: ['#d8ff2a', '#35f1ee'], jan: ['#e8a4ff', '#8fb4ff'], fantasy: ['#f3d9a4', '#b98c55'], silk: ['#ecc878', '#7fc4b4'], edo: ['#b9402f', '#22386b'], codex: ['#d9553a', '#c8963e'], cryo: ['#93e2b0', '#f0913a'], redline: ['#ff5a52', '#5fe3e8'], noct: ['#c9cdd8', '#e0566a'], ...JPTrends.DUO, '': ['#ff9db8', '#ffd98a'] }, SOFT = { win: '#ffd37a', cute: '#f8c7dd', punk: '#ff2bb0', fantasy: '#6b5434', silk: '#124f4b', edo: '#e8937a', codex: '#7c2f25', cryo: '#2f514a', redline: '#5e2328', noct: '#5a1c28', ...JPTrends.SOFT, '': '#7a4a8f' };
  const duo = (k, look) => (/^(mark|deep)$/.test(k) ? [SOFT[look] || SOFT[''], ''] : DUO[look] || DUO['']);
  const FONT = ['Cinzel Decorative', 'Berkshire Swash', 'Grenze Gotisch', 'Pirata One', 'Jim Nightshade', 'Abril Fatface', 'Fraunces', 'Monoton'], fk = f => f.replace(/ /g, '-').toLowerCase();

  /* ---------- снять и надеть ---------- */
  const open = e => { e.replaceWith(...e.childNodes); }, tag = (e, re) => { for (const c of e.classList) { const m = re.exec(c); if (m) return m[1]; } return ''; };
  /* Код, вставленный обратно, классов уже не помнит: одиночные буквы в span собираются обратно в слово по виду */
  const lone = e => e.localName === 'span' && !e.children.length && cut(e.textContent).length === 1 && LET.test(e.textContent) && /font-size|vertical-align|rotate/.test(e.getAttribute('style') || '');
  const read = e => { const l = e.querySelector('.bio-tl'), w = e.querySelector('.bio-tw'), o = {}; if (l) o.l = { k: tag(l, /^bio-tl-(\w+)$/), z: +tag(l, /^bio-z-(\d+)$/) || 0, c: tag(l, /^bio-ca-(\w+)$/) && '#' + tag(l, /^bio-ca-(\w+)$/), f: FONT.find(f => fk(f) === tag(l, /^bio-f-(.+)$/)) || '' }; if (w) o.w = { k: tag(w, /^bio-tw-(\w+)$/), a: '#' + tag(w, /^bio-ca-(\w+)$/), b: '#' + tag(w, /^bio-cb-(\w+)$/) }; return o; };
  const strip = e => { [...e.querySelectorAll('.bio-tw,.bio-tl,.bio-ch')].forEach(open); [...e.querySelectorAll('span')].filter(lone).forEach(open); e.normalize(); return e; };
  function put(e, o) {
    strip(e); const d = e.ownerDocument, span = (cls, css) => { const s = d.createElement('span'); s.className = cls; if (css) s.setAttribute('style', css); return s; };
    if (o.l && L[o.l.k]) {
      const k = L[o.l.k], box = span(`bio-tx bio-keep bio-tl bio-tl-${o.l.k}${o.l.z ? ' bio-z-' + Math.round(o.l.z) : ''}${o.l.c ? ' bio-ca-' + o.l.c.slice(1) : ''}${o.l.f ? ' bio-f-' + fk(o.l.f) : ''}`, o.l.k === 'drop' ? 'display:flow-root;' : ''); box.append(...e.childNodes); e.append(box);
      const T = [], walk = n => n.childNodes.forEach(c => (c.nodeType === 3 ? T.push(c) : c.nodeType === 1 && walk(c))); walk(box); const total = cut(box.textContent).filter(c => LET.test(c)).length; let i = 0, w = 0;
      T.forEach(t => {
        const out = d.createDocumentFragment(); let word = null, buf = ''; const to = () => word || out, flush = () => { if (buf) to().append(buf); buf = ''; };
        cut(t.data).forEach(c => { if (/\s/.test(c)) { flush(); word = null; w = 0; buf += c; return; } if (k.box && !word) { flush(); word = span('bio-ch', 'white-space:nowrap;'); out.append(word); } const css = LET.test(c) ? k.at(i++, total, w++, o.l) : ''; if (!css) { buf += c; return; } flush(); const s = span('bio-ch', css); s.append(c); to().append(s); }); flush(); t.replaceWith(out);
      });
    }
    if (o.w && W[o.w.k]) { const [, two, css] = W[o.w.k], box = span(`bio-tx bio-keep bio-tw bio-tw-${o.w.k} bio-ca-${o.w.a.slice(1)}${o.w.b ? ' bio-cb-' + o.w.b.slice(1) : ''}`, css(o.w.a, two ? o.w.b : '')); box.append(...e.childNodes); e.append(box); }
    return e;
  }

  /* Готовый код открыли заново: эффекты узнаются по стилям и снова правятся в панели */
  const hexes = s => (s.match(/#[0-9a-f]{6}\b/gi) || []).map(x => x.toLowerCase());
  const wholeOf = e => { const s = e.localName === 'span' && e.parentElement && e.parentElement.childNodes.length === 1 && e.getAttribute('style') || '', H = hexes(s); if (!H.length) return null; const k = /glowinglogo/.test(s) && /background-clip:\s*text/.test(s) ? 'flow' : /background-clip:\s*text/.test(s) ? 'grad' : /-text-stroke/.test(s) ? 'line' : /box-decoration-break/.test(s) ? 'mark' : /^text-shadow:0 0 6px/.test(s) ? 'glow' : /^text-shadow:1px 1px 0/.test(s) ? 'deep' : ''; return k && W[k][2](H[0], H[1] || H[0]) === s ? { k, a: H[0], b: H[1] || H[0] } : null; };
  const lettersOf = S => { const s0 = S[0].getAttribute('style'), css = S.map(e => e.getAttribute('style')), all = S[0].closest('h1,h2,h3,h4,h5,h6,p,div,summary,li,a') || S[0].parentElement, n = cut(all.textContent).filter(c => LET.test(c)).length, z = s => Math.round((parseFloat((/font-size:([\d.]+)em/.exec(s) || [])[1]) || 0) * 100);
    const k = css.some(s => /rotate/.test(s)) ? 'cut' : css.some(s => /vertical-align/.test(s)) ? 'wave' : /float/.test(s0) ? 'drop' : S.length >= n && n > 1 ? 'bow' : S.length > 1 ? 'words' : 'first'; const c = k === 'cut' ? (hexes(css[1] || '')[0] || '') : hexes(css.find(s => hexes(s).length) || '')[0] || ''; return { k, z: /cut|wave/.test(k) ? 0 : z(s0), c: k === 'cut' && c === '#d8ff2a' ? '' : c, f: FONT.find(f => s0.includes(f)) || '' }; };
  const adopt = raw => { const html = JPBioFont.strip(raw);
    if (!/<span/i.test(html)) return html; const t = document.createElement('template'); t.innerHTML = html; const H = new Map(), at = e => { let x = e; while (x.parentElement && INLINE.test(x.localName) && isText(x.parentElement)) x = x.parentElement; return x; }; let hit = 0;
    t.content.querySelectorAll('span').forEach(e => { if (e.closest('.bio-tx')) return; const w = wholeOf(e), l = !w && lone(e); if (!w && !l) return; const x = at(e), o = H.get(x) || { S: [] }; if (w) { o.w = w; o.we = e; } else o.S.push(e); H.set(x, o); });
    H.forEach((o, x) => { if (x === o.we || o.S.includes(x) || x.closest('.bio-hook')) return; const was = x.innerHTML, set = { w: o.w || null, l: o.S.length ? lettersOf(o.S) : null }, c = x.cloneNode(true), plain = s => s.replace(/ class="[^"]*"/g, '').replace(/<\/?span>/g, ''); if (o.we) { const i = [...x.querySelectorAll('*')].indexOf(o.we); open(c.querySelectorAll('*')[i]); } strip(c); c.querySelectorAll('span').forEach(q => { if (!q.attributes.length || /^(white-space:\s*nowrap|display:\s*flow-root);?$/.test(q.getAttribute('style'))) open(q); }); c.normalize(); put(c, set);
      /* Берём только то, что собирается обратно точь-в-точь: чужую разметку не трогаем */
      if (plain(c.innerHTML) === plain(was)) { x.innerHTML = c.innerHTML; hit = 1; } });
    return hit ? t.innerHTML : html;
  };

  /* ---------- что выделено ---------- */
  const isText = e => !!e && !!e.textContent.trim() && [...e.querySelectorAll('*')].every(c => INLINE.test(c.localName)) && !/^(img|audio|marquee)$/.test(e.localName);
  /* От буквы или жирного куска поднимаемся к целому заголовку или абзацу */
  const host = e => { let x = e; for (;;) { const p = x.parentElement; if (!p || !(x.matches('.bio-tx,.bio-ch') || lone(x) || x.localName === 'span' && !x.getAttribute('style') && isText(p) || /^(b|i|u|s|em|strong|small|sup|sub|font)$/.test(x.localName) && isText(p))) return x; x = p; } };
  /* В превью щелчок по отдельной букве выделяет весь текст */
  JP.lift = e => { const t = e.closest('.bio-tx'); return t ? host(e.closest('.bio-ch') || t) : lone(e) ? host(e) : e; };
  JP.fxText = { read, strip, put, has: e => !!e.querySelector('.bio-tx') };
  const picked = (R = JP.tpl(JP.S.html).content) => { const d = JP.sel.length === 1 ? JP.sel[0] : null, x = d && d.bio !== undefined ? R.querySelectorAll('*')[d.bio] : null; if (!x) return null; let e = host(x); if (!isText(e) || e.closest('.bio-deco')) return null; return e; };
  const hook = e => !!e.closest('.bio-hook') || JPBioHook.is(e), look = () => JPBioSkin.of(JP.tpl(JP.S.html).content);
  const wear = (f, key) => {
    const e = picked(); if (!e) return JP.toast('Сначала выделите заголовок или текст на странице'); if (hook(e)) return JP.toast('Это первая фраза: лишние теги съедят её место в карточке бота. Для неё есть «Плашка для фразы»');
    const o = f(read(e)), n = cut(e.textContent).filter(c => LET.test(c)).length; if (o.l && L[o.l.k] && L[o.l.k].all && n > MAX) return JP.toast('Здесь красится каждая буква, поэтому нужен короткий текст: до 90 букв');
    JP.change(S => { const t = JP.tpl(S.html), x = picked(t.content); put(x, o); JP.sel = [{ bio: [...t.content.querySelectorAll('*')].indexOf(x) }]; S.html = t.innerHTML; }, key); if (!key) JP.emit('state');
  };

  /* ---------- шрифт: выделенному тексту, заголовкам или всей странице ----------
     Пишется теми же правками, что и поле «Шрифт» справа, поэтому смена дизайна его не сбрасывает */
  const SCOPE = [['one', 'выделенный текст'], ['head', 'все заголовки'], ['all', 'весь текст']], HEAD = 'h1,h2,h3,h4,h5,h6,.bio-r-title,.bio-r-sub,.bio-r-foldt'; let scope = 'one', set = 0, sheet = false;
  const free = e => !e.closest('.bio-hook,.bio-deco,.bio-tx') && !JPBioHook.is(e) && !(e.closest('.bio-keep')), famOf = e => { const c = [...e.classList].find(x => /^jp-\d+$/.test(x)); return c && (JP.S.visual.base['.' + c] || {})['font-family'] || ''; };
  const aims = R => { if (scope === 'one') { const e = picked(R); return e && !hook(e) ? [e] : []; } const L = [...R.querySelectorAll(scope === 'head' ? HEAD : '*')].filter(free); return scope === 'head' ? L.filter(e => e.textContent.trim()) : L.filter(e => !e.parentElement || !free(e.parentElement) || /(^|;)\s*font(-family)?\s*:/.test(e.getAttribute('style') || '') || famOf(e) || /^h[1-6]$/.test(e.localName)); };
  const fontNow = () => { const L = aims(JP.tpl(JP.S.html).content).map(famOf); return L.length && L.every(x => x === L[0]) ? L[0] : ''; };
  const setFont = f => {
    if (!aims(JP.tpl(JP.S.html).content).length) return JP.toast(scope === 'one' ? 'Сначала выделите заголовок или текст на странице' : 'В Bio пока нет такого текста');
    JP.change(S => { const t = JP.tpl(S.html), V = S.visual; let n = Math.max(0, ...[...S.html.matchAll(/\bjp-(\d+)\b/g)].map(m => +m[1]), ...Object.values(V).flatMap(v => Object.keys(v)).map(s => +(/^\.jp-(\d+)/.exec(s) || [0, 0])[1]));
      aims(t.content).forEach(e => { let c = [...e.classList].find(x => /^jp-\d+$/.test(x)); if (!c) { if (!f) return; c = 'jp-' + ++n; e.classList.add(c); } const s = '.' + c, o = V.base[s] = V.base[s] || {}; if (f) o['font-family'] = f; else Object.values(V).forEach(v => v[s] && delete v[s]['font-family']); if (!Object.keys(o).length) delete V.base[s]; }); S.html = t.innerHTML; }); JP.emit('state');
  };
  const fonts = () => {
    const h = JP.ui.h, F = JP.ui.field, now = fontNow(), G = JPSite.FONT_SETS, again = () => JPPresets.draw(), pick2 = (get, go) => ({ get, isSet: () => false, reset() {}, set: (f, v) => { go(v); again(); } }), k = look(); if (!sheet) { sheet = true; JPSite.FONT_URLS.forEach(u => document.head.append(h('link', { rel: 'stylesheet', href: u }))); }
    return [h('p', { class: 'hint' }, 'Шрифты с меткой «у всех» видит каждый. Остальные видит тот, кто пришёл на бота из профиля автора. Кто пришёл из ленты или по ссылке, увидит похожий запасной: редактор допишет его сам.'), F({ l: 'Что меняем', t: 'select', p: 'scope', o: SCOPE }, pick2(() => scope, v => { scope = v; })), F({ l: 'Шрифты', t: 'select', p: 'set', o: G.map(([n], i) => [String(i), n]) }, pick2(() => String(set), v => { set = +v; })),
      h('div', { class: 'biotiles two2 fontset' }, G[set][1].map(f => { const v = JPBanner.fontStack(f), b = JPBioReady.tile(f, `<p style="margin:0;text-align:center;font:400 34px/1.2 ${v.replace(/"/g, "'")};color:${INK[k] || INK['']};">Your title</p>`, () => setFont(now === v ? '' : v), now === v, false, BACK[k] || BACK[''], .62); b.lastChild.setAttribute('translate', 'no'); if (JPSite.CYR_FONTS.has(f)) b.lastChild.append(h('small', { title: 'В шрифте есть русские буквы', translate: 'no' }, ' Яя')); if (JPBioFont.isOpen(f)) b.lastChild.append(h('small', { class: 'fall' }, 'у всех')); return b; })),
      now ? h('button', { class: 'btn full', type: 'button', onclick: () => setFont('') }, 'Вернуть прежний шрифт') : ''];
  };

  /* ---------- панель ---------- */
  const INK = { win: '#30302b', cute: '#8a3f77', punk: '#f1eadb', fantasy: '#efe3cc', silk: '#fbf1dc', edo: '#2b2a35', codex: '#e6d9bd', cryo: '#e2efe6', redline: '#f5e9e6', noct: '#e3e4ea', ...JPTrends.INK, '': '#ece8f2' }, BACK = { win: '#faf3e7', cute: '#fff0f3', punk: '#24252d', fantasy: '#17151b', silk: '#2a1113', edo: '#eadfc6', codex: '#1c1a1c', cryo: '#0f211f', redline: '#1a0b10', noct: '#111116', ...JPTrends.BACK, '': '#1b1724' };
  const demo = (o, text = 'Your title') => { const k = look(), d = document.createElement('p'); d.setAttribute('style', `margin:0;padding:0 6px;text-align:${o.l && o.l.k === 'drop' ? 'left' : 'center'};font:600 ${o.l && o.l.k === 'drop' ? 20 : 34}px/1.25 Fraunces,serif;color:${INK[k] || INK['']};`); d.textContent = text; put(d, o); return [d.outerHTML, BACK[k] || BACK['']]; };
  const tiles = (L2, now, go) => JP.ui.h('div', { class: 'biotiles two2 textfx' }, L2.map(([k, n, o, text]) => { const [html, bg] = demo(o, text); return JPBioReady.tile(n, html, () => go(k), now === k, false, bg, .62); }));
  const head = () => { const e = picked(); return JP.ui.h('p', { class: 'hint' }, !e ? 'Выделите заголовок или текст на странице, потом выберите эффект.' : hook(e) ? 'Выделена первая фраза. Эффекты заняли бы её место в карточке бота, для неё есть «Плашка для фразы».' : 'Эффект получит выделенный текст. Повторный щелчок по плитке его снимает.'); };
  const api = (get, set) => ({ get, isSet: () => false, reset() {}, set: (f, v) => set(v) }), HEX = /^#[0-9a-f]{6}$/i;
  const letters = () => {
    const h = JP.ui.h, F = JP.ui.field, e = picked(), o = e && !hook(e) ? read(e) : {}, l = o.l, k = l && L[l.k], upd = (x, key) => wear(q => ({ ...q, l: { ...q.l, ...x } }), key);
    return [head(), tiles(Object.entries(L).map(([q, x]) => [q, x.n, { l: { k: q, z: x.z || 0, c: q === 'cut' ? '' : '', f: '' } }, q === 'drop' ? 'The first letter takes two lines of the text.' : undefined]), l && l.k, q => wear(x => (x.l && x.l.k === q ? { ...x, l: null } : { ...x, l: { k: q, z: L[q].z || 0, c: x.l ? x.l.c : '', f: x.l ? x.l.f : '' } }))),
      k && k.z ? F({ l: 'Размер буквы, %', t: 'range', min: 100, max: k.max, u: '', p: 'z' }, api(() => String(l.z), v => +v && upd({ z: Math.max(50, Math.min(800, +v)) }, 'txz'))) : '', k && k.z ? F({ l: 'Шрифт буквы', t: 'select', p: 'f', o: [['', 'как у текста'], ...FONT.map(f => [f, f])] }, api(() => l.f, v => upd({ f: v }))) : '',
      k ? F({ l: 'Цвет буквы', t: 'color', p: 'c', solid: 1 }, api(() => l.c || (JP.elOf(JP.sel[0]) ? JP.doc.defaultView.getComputedStyle(JP.elOf(JP.sel[0])).color : '#ffffff'), v => HEX.test(v) && upd({ c: v.toLowerCase() }, 'txc'))) : '', l && l.c ? h('button', { class: 'btn full', type: 'button', onclick: () => upd({ c: '' }) }, 'Цвет как у текста') : ''];
  };
  const whole = () => {
    const F = JP.ui.field, e = picked(), w = (e && !hook(e) ? read(e) : {}).w, d = look(), upd = (x, key) => wear(q => ({ ...q, w: { ...q.w, ...x } }), key), mk = k => { const [a, b] = duo(k, d); return { k, a, b: b || a }; };
    return [tiles(Object.entries(W).map(([k, x]) => [k, x[0], { w: mk(k) }]), w && w.k, k => wear(x => (x.w && x.w.k === k ? { ...x, w: null } : { ...x, w: mk(k) }))),
      w ? F({ l: W[w.k][1] ? 'Первый цвет' : 'Цвет эффекта', t: 'color', p: 'a', solid: 1 }, api(() => w.a, v => HEX.test(v) && upd({ a: v.toLowerCase() }, 'txa'))) : '', w && W[w.k][1] ? F({ l: 'Второй цвет', t: 'color', p: 'b', solid: 1 }, api(() => w.b, v => HEX.test(v) && upd({ b: v.toLowerCase() }, 'txb'))) : ''];
  };
  window.JPBioText = { fonts, ownFont: () => [...JP.tpl(JP.S.html).content.querySelectorAll('[class*="jp-"]')].some(famOf), adopt, L, W, letters, whole, put, strip, read, host, isText, hasIn: q => { const e = picked(); return !!e && !!read(e)[q]; } };
})();
