/* Помощь тем, кто пишет код руками:
   1) навели на класс в коде — элемент подсвечен в превью;
   2) автодопись CSS и HTML;
   3) подержали кнопку мыши на элементе — его класс скопирован. */
(function () {
  const { $, UI } = JP, h = JP.ui.h, frame = $('#frame'), dev = $('#device'), dock = $('#dock'), isEd = t => !!t && (t.id === 'code' || t.id === 'elcode');
  const blankOut = (s, re) => s.replace(re, m => m.replace(/[^\n]/g, ' ')), COMM = /\/\*[\s\S]*?(\*\/|$)/g, STR = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g;
  let mk = '', mv = ''; const maskCss = s => { if (s !== mk) { mk = s; mv = blankOut(blankOut(s, COMM), STR); } return mv; };
  const nameOf = c => JPSite.NAMES[c] || JPBlocks.NAMES[c] || JPProfiles.NAMES[c] || '';

  /* Какой язык в этом месте текста: во вкладке All Code лежит и то и другое */
  const zone = (t, pos) => {
    if (t.id === 'elcode' || UI.dock === 'css') return { css: true, from: 0, to: t.value.length }; if (UI.dock === 'html') return { css: false };
    const a = t.value.lastIndexOf('<style', pos), b = a < 0 ? -1 : t.value.indexOf('>', a) + 1, z = a < 0 ? -1 : t.value.indexOf('</style', a); return a >= 0 && b <= pos && (z < 0 || pos <= z) ? { css: true, from: b, to: z < 0 ? t.value.length : z } : { css: false };
  };
  /* Селектор вокруг места в коде; null — это не селектор */
  const preludeAt = (m, pos, from, to) => { let a = pos, b = pos; while (a > from && !/[{};]/.test(m[a - 1])) a--; while (b < to && !/[{};]/.test(m[b])) b++; return m[b] === '{' && !/^\s*@/.test(m.slice(a, b)) ? [a, b] : null; };
  const baseSel = () => (JP.sel.length === 1 && JP.peekBase(JP.sel[0])) || '';

  /* Открывающий тег вокруг места в HTML */
  const TAG = /<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi, hush = s => blankOut(blankOut(s, /<!--[\s\S]*?(-->|$)/g), /<style[\s\S]*?(<\/style\s*>|$)/gi);
  function tagAt(html, pos) {
    const s = hush(html); let n = -1, m; TAG.lastIndex = 0;
    while ((m = TAG.exec(s)) && m.index <= pos) { if (!m[1]) n++; if (pos < m.index + m[0].length) return m[1] ? null : { n, tag: m[2].toLowerCase(), at: m.index, text: m[0] }; } return null;
  }
  /* Место внутри комментария: там просто слова, искать их не нужно */
  const inNote = (v, pos, from) => {
    if (from === undefined) { const a = v.lastIndexOf('<!--', pos), z = a < 0 ? -1 : v.indexOf('-->', a); return a >= 0 && (z < 0 || pos <= z + 2); }
    const re = /\/\*[\s\S]*?(\*\/|$)|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g; re.lastIndex = from; let m; while ((m = re.exec(v)) && m.index <= pos) if (m[0].startsWith('/*') && pos < m.index + m[0].length) return true; return false;
  };
  /* Что под этим местом кода: { a, b — границы слова, els, cls } */
  function find(t, pos) {
    const v = t.value, z = zone(t, pos), word = re => { let a = pos, b = pos; while (a > 0 && re.test(v[a - 1])) a--; while (b < v.length && re.test(v[b])) b++; return [a, b]; }, all = q => { try { return [...JP.doc.querySelectorAll(q)].filter(e => !/^(html|head|style|script|meta|title|base)$/.test(e.localName)); } catch (e) { return []; } };
    if (z.css) {
      if (inNote(v, pos, z.from)) return null; const m = maskCss(v), p = preludeAt(m, pos, z.from, z.to); if (!p) return null; let [a, b] = word(/[\w-]/); if (/[.#]/.test(v[a - 1] || '')) a--; else if (/[.#]/.test(v[pos] || '')) { a = pos; b = pos + 1; while (/[\w-]/.test(v[b] || '')) b++; }
      const w = v.slice(a, b), kind = w[0]; if (!w || /[:@(\[=]/.test(v[a - 1] || '') && !/^[.#]/.test(w) || a < p[0]) return null; if (!/^[.#]?[a-z_-]/i.test(w)) return null;
      /* часть селектора до этого слова включительно; внутри скобок — только само слово */
      const pre = v.slice(p[0], b).replace(COMM, ' '), part = JPCss.splitSel(pre).pop(), deep = (pre.match(/\(/g) || []).length > (pre.match(/\)/g) || []).length;
      let q = deep ? w : JPCss.bare(part.trim()); if (t.id === 'elcode') { const s = baseSel(); q = q.replace(/&/g, () => JPCss.bare(s || '*')); } const els = all(q);
      if (!/[.#]/.test(kind) && !els.length) return null; return { a, b, els, cls: w };
    }
    if (inNote(v, pos)) return null; const g = tagAt(v, pos); if (!g) return null; let [a, b] = word(/[\w-]/); if (a === b) return null; const own = v.slice(a, b), inCls = /class\s*=\s*("[^"]*|'[^']*)$/i.test(v.slice(g.at, a)); if (!inCls && a !== g.at + 1) return null;
    const bio = JP.doc.getElementById('jp-bio'), el = bio && bio.querySelector(`[data-jps="${g.n}"]`), fit = el && el.localName === g.tag && (!inCls || el.classList.contains(own));
    return { a, b, els: fit ? [el] : inCls && bio ? [...bio.querySelectorAll('.' + CSS.escape(own))] : [], cls: inCls ? '.' + own : g.tag };
  }

  /* ---------- место буквы на экране ---------- */
  const ctx = document.createElement('canvas').getContext('2d');
  function metric(t) { const c = getComputedStyle(t), f = p => parseFloat(c[p]) || 0; ctx.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return { lh: f('lineHeight'), pl: f('paddingLeft') + f('borderLeftWidth'), pt: f('paddingTop') + f('borderTopWidth'), tab: +c.tabSize || 4 }; }
  const wide = (s, tab) => { let o = '', n = 0; for (const ch of s) if (ch === '\t') { const k = tab - n % tab; o += ' '.repeat(k); n += k; } else { o += ch; n++; } return ctx.measureText(o).width; };
  function posAt(t, x, y) {
    const m = metric(t), r = t.getBoundingClientRect(), row = Math.floor((y - r.top - m.pt + t.scrollTop) / m.lh), X = x - r.left - m.pl + t.scrollLeft; if (row < 0 || X < 0 || x > r.left + t.clientWidth || y > r.top + t.clientHeight) return -1;
    let s = 0; for (let i = 0; i < row; i++) { s = t.value.indexOf('\n', s) + 1; if (!s) return -1; } let e = t.value.indexOf('\n', s); if (e < 0) e = t.value.length; const L = t.value.slice(s, e); if (X > wide(L, m.tab)) return -1;
    let a = 0, b = L.length; while (a < b) { const c = (a + b + 1) >> 1; wide(L.slice(0, c), m.tab) <= X ? a = c : b = c - 1; } return s + a;
  }
  function boxOf(t, a, b) { const m = metric(t), r = t.getBoundingClientRect(), s = t.value.lastIndexOf('\n', a - 1) + 1, row = t.value.slice(0, s).split('\n').length - 1, x = wide(t.value.slice(s, a), m.tab); return { l: r.left + m.pl + x - t.scrollLeft, t: r.top + m.pt + row * m.lh - t.scrollTop, w: wide(t.value.slice(s, b), m.tab) - x, h: m.lh, r }; }

  /* ---------- 1. подсветка в превью ---------- */
  const lay = dev.appendChild(h('div', { class: 'seek', 'aria-hidden': 'true' })), under = dock.appendChild(h('div', { class: 'seekw', hidden: true })), tip = dock.appendChild(h('div', { class: 'seekt', role: 'status', hidden: true }));
  let cur = null, raf = 0, moveT = 0;
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && JP.doc.defaultView.getComputedStyle(e).visibility !== 'hidden'; };
  function draw() {
    if (!cur) return; raf = requestAnimationFrame(draw); const k = frame.getBoundingClientRect().width / (frame.offsetWidth || 1);
    const sig = JSON.stringify([k, cur.vis.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })]); if (sig === cur.sig) return; cur.sig = sig; lay.textContent = '';
    cur.vis.forEach(e => { const r = e.getBoundingClientRect(); lay.append(h('div', { style: `left:${r.left * k}px;top:${r.top * k}px;width:${r.width * k}px;height:${r.height * k}px` })); });
  }
  function light(els, scroll) {
    if (!els) { cur = null; cancelAnimationFrame(raf); clearTimeout(moveT); lay.textContent = ''; return; }
    const vis = els.filter(seen).slice(0, 80); clearTimeout(moveT); cancelAnimationFrame(raf); cur = { vis, sig: '' }; draw(); if (!scroll || !vis.length) return;
    /* элемент за краем экрана: страница сама доезжает до него */
    moveT = setTimeout(() => { const H = JP.doc.defaultView.innerHeight; if (!vis.some(e => { const r = e.getBoundingClientRect(); return r.bottom > 20 && r.top < H - 20; })) vis[0].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }, 180);
  }
  let shown = '', hot = null;
  const off = () => { if (!shown) return; shown = ''; hot = null; under.hidden = tip.hidden = true; light(null); };
  function look(t, x, y) {
    const pos = JP.doc ? posAt(t, x, y) : -1, f = pos < 0 ? null : find(t, pos); if (!f) return off(); const id = f.a + ':' + f.b + ':' + t.scrollTop + ':' + t.scrollLeft; if (id === shown) return; shown = id; hot = { t };
    const b = boxOf(t, f.a, f.b), n = f.els.length, vis = f.els.filter(seen).length, nm = f.els[0] && JP.nameOf(JP.descOf(f.els[0]) || {}) || nameOf(f.cls.slice(1)), own = nameOf(f.cls.replace(/^[.#]/, '')) || nm;
    Object.assign(under.style, { left: Math.max(b.l, b.r.left) + 'px', top: b.t + 'px', width: b.w + 'px', height: b.h + 'px' }); under.hidden = false;
    tip.textContent = ''; if (own && own !== f.cls) tip.append(h('b', {}, own)); tip.append(h('span', {}, !n ? 'Сейчас на странице такого нет' : !vis ? 'Есть, но сейчас скрыт' : `На странице: ${vis}`)); tip.hidden = false;
    const w = tip.offsetWidth, up = b.t - tip.offsetHeight - 4; Object.assign(tip.style, { left: Math.max(8, Math.min(innerWidth - w - 8, b.l)) + 'px', top: (up > 8 ? up : b.t + b.h + 4) + 'px' }); light(f.els, true);
  }
  let lx = 0, ly = 0, wait = 0;
  document.addEventListener('pointermove', e => { if (!isEd(e.target) || e.buttons) { if (shown && !e.buttons) off(); return; } lx = e.clientX; ly = e.clientY; const t = e.target; if (!wait) wait = requestAnimationFrame(() => { wait = 0; look(t, lx, ly); }); });
  document.addEventListener('pointerleave', off); document.addEventListener('scroll', e => { if (isEd(e.target)) { off(); place(); } }, true); JP.on('state', off);

  /* ---------- 2. автодопись ---------- */
  const words = s => s.split(' ');
  const SHORT = words('all animation background border border-radius border-top border-right border-bottom border-left border-color border-style border-width border-image flex flex-flow font gap grid grid-area grid-column grid-row grid-template inset list-style margin outline overflow padding text-decoration transition columns');
  const TOP = words('color background background-color background-image border border-radius padding margin width height max-width min-height display position top left right bottom inset gap flex-direction align-items justify-content grid-template-columns font-size font-weight font-family line-height letter-spacing text-align text-transform text-shadow text-decoration opacity overflow box-shadow filter backdrop-filter transform transition animation cursor content z-index');
  const COMMON = { display: 'flex grid block inline-block inline-flex inline none contents', position: 'relative absolute sticky static', overflow: 'hidden auto visible clip scroll', 'flex-direction': 'row column row-reverse column-reverse', 'flex-wrap': 'wrap nowrap', 'align-items': 'center flex-start flex-end stretch baseline', 'justify-content': 'center flex-start flex-end space-between space-around space-evenly', 'text-align': 'left center right justify', 'text-transform': 'uppercase lowercase capitalize none', 'text-decoration': 'none underline line-through', 'font-style': 'italic normal', 'font-weight': '400 500 600 700 900 bold normal', cursor: 'pointer default help none crosshair grab', visibility: 'visible hidden', 'pointer-events': 'none auto', 'white-space': 'nowrap normal pre-wrap', 'object-fit': 'cover contain fill none', 'box-sizing': 'border-box content-box', 'border-style': 'solid dashed dotted double none', 'mix-blend-mode': 'normal multiply screen overlay soft-light color-dodge', 'background-size': 'cover contain auto', 'background-repeat': 'no-repeat repeat', 'background-position': 'center top bottom left right', 'background-clip': 'text border-box padding-box', 'user-select': 'none auto', 'text-overflow': 'ellipsis clip', width: '100% auto fit-content max-content', height: '100% auto fit-content', margin: '0 auto', 'z-index': '1 2 -1', opacity: '1 0' };
  COMMON['align-self'] = COMMON['align-items']; COMMON['justify-items'] = COMMON['align-items']; COMMON['overflow-x'] = COMMON['overflow-y'] = COMMON.overflow; COMMON['max-width'] = COMMON['min-width'] = COMMON.width; COMMON['max-height'] = COMMON['min-height'] = COMMON.height;
  const BLUEPRINT = { background: ['linear-gradient(140deg, |#ff59d3, #2b0f6b)', 'radial-gradient(circle, |#ff59d3, #2b0f6b)', 'none', 'transparent'], border: ['1px solid |#fff', 'none'], 'box-shadow': ['0 8px 24px |#0008', 'inset 0 0 12px |#0008', '0 0 18px |#ff59d3', 'none'], 'text-shadow': ['0 0 10px |#ff59d3', '0 2px 4px |#0008', 'none'], filter: ['brightness(|1.2)', 'blur(|4px)', 'grayscale(|1)', 'saturate(|1.4)', 'hue-rotate(|60deg)', 'drop-shadow(0 4px 8px |#0008)', 'none'], transform: ['translateY(|-6px)', 'translateX(|6px)', 'scale(|1.05)', 'rotate(|3deg)', 'skewX(|-4deg)', 'none'], transition: ['all |.3s ease', 'none'], animation: ['|name 2s ease-in-out infinite', 'none'], 'grid-template-columns': ['repeat(|2, minmax(0, 1fr))', '1fr 1fr', 'none'], content: ['"|"', 'none'], 'clip-path': ['inset(|0 round 12px)', 'circle(|50%)', 'polygon(|0 0, 100% 0, 100% 100%, 0 100%)', 'none'] };
  BLUEPRINT['background-image'] = BLUEPRINT.background.slice(0, 3); BLUEPRINT['backdrop-filter'] = ['blur(|8px)', 'none'];
  const PSEUDO = [':hover', '::before', '::after', ':first-child', ':last-child', ':nth-child(|2)', ':not(|)', ':is(|)', ':has(|)', ':focus-visible', ':active', '::placeholder', '::first-letter'];
  const AT = [['@media (max-width: 768px)', '@media (max-width: 768px) {\n  |\n}', 'планшет и телефон'], ['@media (max-width: 480px)', '@media (max-width: 480px) {\n  |\n}', 'только телефон'], ['@keyframes', '@keyframes |my-move {\n  from { transform: none; }\n  to { transform: translateY(-6px); }\n}', 'своя анимация'], ['@supports', '@supports (|display: grid) {\n  \n}', '']];
  const VOID = /^(br|hr|img|col|wbr|input|source)$/;
  const SNIP = { a: '<a href="|" target="_blank"></a>', img: '<img src="|" alt="">', details: '<details>\n  <summary>|</summary>\n  \n</details>', ul: '<ul>\n  <li>|</li>\n</ul>', ol: '<ol>\n  <li>|</li>\n</ol>', table: '<table>\n  <tr><td>|</td></tr>\n</table>', br: '<br>|', hr: '<hr>|', wbr: '<wbr>|', div: '<div class="|"></div>', section: '<section class="|"></section>', span: '<span class="|"></span>' };
  const TDESC = { a: 'ссылка', img: 'картинка', details: 'раскрывается по щелчку', ul: 'список', ol: 'список по номерам', table: 'таблица', br: 'перенос строки', hr: 'черта', div: 'блок', section: 'раздел', span: 'кусочек текста', p: 'абзац', b: 'жирный', i: 'курсив', h1: 'заголовок', h2: 'заголовок', h3: 'заголовок', summary: 'заголовок спойлера', li: 'пункт списка' };
  const ATTRS = ['class', 'style', 'id', 'title', 'href', 'target', 'src', 'alt', 'width', 'height', 'open', 'align', 'color', 'size', 'colspan', 'rowspan'], ONLY = { href: /^a$/, target: /^a$/, src: /^img$/, alt: /^img$/, open: /^details$/, color: /^font$/, size: /^(font|hr)$/, colspan: /^t[dh]$/, rowspan: /^t[dh]$/, width: /^(img|table|t[dh]|hr)$/, height: /^(img|table|t[dh])$/ };
  let PROPS = null; const props = () => PROPS || (PROPS = [...new Set([...TOP, ...SHORT, ...[...getComputedStyle(document.body)].filter(p => !/^-/.test(p)), '-webkit-text-stroke', '-webkit-text-fill-color', '-webkit-background-clip'])].filter(p => !/^(color-(interpolation|rendering)|flood|lighting|stop-|marker|vector-effect|text-anchor|dominant-baseline|shape-rendering|clip-rule|fill-|stroke-|buffered|speak|app-region|[cxyr]$|[cr][xy]$)/.test(p) && !JPRules.cssRisk.some(r => r.value.source === '.' && r.prop.test(p)) && CSS.supports(p, 'inherit')));
  let kw = {}; const keywords = p => { if (kw[p]) return kw[p]; const L = [...(BLUEPRINT[p] || []), ...(COMMON[p] ? words(COMMON[p]) : [])]; return kw[p] = L.length ? [...new Set(L)].filter(x => /\|/.test(x) || CSS.supports(p, x)) : words('auto none normal 0 100% center').filter(x => CSS.supports(p, x)); };
  const palette = () => [...new Set((JP.S.css + JSON.stringify(JP.S.visual)).match(/#[\da-f]{3,8}\b/gi) || [])].slice(0, 12), vars = () => [...new Set([...JP.buildCss({}).matchAll(/(--(?!jp-)[\w-]+)\s*:/g)].map(m => m[1]))].slice(0, 60), frames = () => [...new Set([...(JP.S.css + '\n' + JP.visualCss()).matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]))];
  /* Классы: свои и сайта, которые сейчас на странице, затем остальные известные */
  function classes(bioOnly) {
    const M = new Map(), add = (c, live) => { if (!M.has(c) && !/^(jp-hover|jp-plus)$/.test(c)) M.set(c, live); }, bio = JP.doc.getElementById('jp-bio');
    if (bio) bio.querySelectorAll('[class]').forEach(e => e.classList.forEach(c => add(c, true))); [...maskCss(JP.S.css).matchAll(/\.([a-z_][\w-]*)(?=[^{}]*\{)/gi)].forEach(m => { if (!bioOnly || !JPSite.NAMES[m[1]]) add(m[1], true); });
    if (!bioOnly) { JP.doc.querySelectorAll('[class]').forEach(e => e.classList.forEach(c => { if (JPSite.NAMES[c] || /^(pp|profile|character)-/.test(c)) add(c, true); })); Object.keys(JPSite.NAMES).filter(c => /^[\w-]+$/.test(c)).forEach(c => add(c, false)); } return [...M.keys()];
  }
  /* Сначала то, что начинается так же, потом совпавшее внутри слова или в русском названии */
  const rank = (L, q) => { q = q.toLowerCase(); if (!q) return L; const at = i => { const s = i.t.toLowerCase().replace(/^[.:@<]+/, ''), k = s.indexOf(q); return k === 0 ? 0 : k > 0 && /[-\s(]/.test(s[k - 1]) ? 1 : k > 0 ? 2 : i.d && q.length > 1 && (i.d + ' ' + JPLang.t(i.d)).toLowerCase().includes(q) ? 3 : 9; }; return L.map((i, n) => [at(i), n, i]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); };

  /* Варианты для места, где стоит курсор: { a — откуда заменять, L: [{t, d, ins, cls, next}] } */
  function options(t, forced) {
    const pos = t.selectionStart, v = t.value, z = zone(t, pos), pre = v.slice(0, pos);
    const decl = (s, a0) => { /* s — от начала строки свойства до курсора */
      const i = s.indexOf(':'); if (i < 0) { const w = /[\w-]*$/.exec(s)[0]; if (s.trim() !== w || !w && !forced) return null; const semi = /^\s*:/.test(v.slice(pos)); return { a: pos - w.length, q: w, L: props().map(p => ({ t: p, ins: semi ? p : p + ': |;', next: !semi })) }; }
      const p = s.slice(0, i).trim().toLowerCase(), val = s.slice(i + 1), w = /[^\s,()]*$/.exec(val)[0], first = !val.slice(0, val.length - w.length).trim(), col = /color|background|shadow|border|fill|stroke|outline/.test(p) || /gradient\([^)]*$/.test(val); if (!/^-*[a-z]/.test(p)) return null;
      const L = []; if (/var\($/.test(val.slice(0, val.length - w.length))) vars().forEach(x => L.push({ t: x })); else { if (/^!/.test(w)) L.push({ t: '!important' }); if (p === 'animation' || p === 'animation-name') frames().forEach(x => L.push({ t: x, ins: p === 'animation' && first ? x + ' 2s ease-in-out infinite' : x, d: 'своя анимация' })); if (first || !/\(/.test(val)) keywords(p).forEach(x => { if (first || !/[|\s]/.test(x)) L.push({ t: x.replace('|', ''), ins: x }); }); if (col) palette().forEach(c => L.push({ t: c, sw: c })); if (w && /^v/.test(w)) L.push({ t: 'var()', ins: 'var(--|)', next: true }); if (first && !L.length) L.push({ t: 'inherit' }); if (!first && !/!/.test(val)) L.push({ t: '!important' }); }
      return { a: pos - w.length, q: w, L };
    };
    if (z.css) {
      const m = maskCss(v); if (v[pos - 1] !== ' ' && m[pos - 1] === ' ') return null; let a = pos; while (a > z.from && !/[{};]/.test(m[a - 1])) a--; const s = m.slice(a, pos), cut = s.length - s.trimStart().length, body = s.trimStart(); let dep = t.id === 'elcode' ? 1 : 0, media = false, st = [];
      for (let i = z.from; i < a; i++) if (m[i] === '{') { let b = i; while (b > z.from && !/[{};]/.test(m[b - 1])) b--; st.push(/^\s*@(media|supports|container|layer)/.test(m.slice(b, i)) ? 'at' : /^\s*@keyframes/.test(m.slice(b, i)) ? 'kf' : 'rule'); } else if (m[i] === '}') st.pop(); media = st[st.length - 1] === 'at'; dep = st[st.length - 1] === 'rule' || !st.length && dep;
      if (/^@/.test(body)) return /\s/.test(body) ? null : { a: a + cut, q: body.slice(1), L: AT.map(([n, i, d]) => ({ t: n, ins: i, d })) }; if (st[st.length - 1] === 'kf') return { a: a + cut, q: body, L: ['from', 'to', '50%'].map(x => ({ t: x, ins: x + ' { | }' })) };
      const nest = /^[&.>+~#:*\[]/.test(body); if (dep && !nest) return decl(s.trimStart(), a);
      const c = /\.([\w-]*)$/.exec(body), ps = /(::?)([\w-]*)$/.exec(body); if (c) return { a: pos - c[0].length, q: c[1], L: classes().map(x => ({ t: '.' + x, d: nameOf(x), cls: '.' + x })) }; if (ps) return { a: pos - ps[0].length, q: ps[2], L: PSEUDO.map(x => ({ t: x.replace('|', ''), ins: x })) };
      const w = /[\w-]*$/.exec(body)[0]; if (w.length < 2 && !forced) return null; return { a: pos - w.length, q: w, L: classes().map(x => ({ t: '.' + x, d: nameOf(x), cls: '.' + x })) };
    }
    const lt = pre.lastIndexOf('<'), in1 = pre.slice(lt); if (lt < 0 || /^<!--/.test(in1)) return null; const q = in1.replace(STR, m => m.replace(/>/g, ' ')); if (/>/.test(q)) return null;
    const cl = /^<\/([\w-]*)$/.exec(in1); if (cl) { const o = opened(pre.slice(0, lt)); return o ? { a: lt, q: '', L: [{ t: `</${o}>`, d: 'закрыть тег' }] } : null; }
    const nm = /^<([\w-]*)$/.exec(in1); if (nm) return { a: lt, q: nm[1], L: [...new Set([...words('div span p b i a img h1 h2 h3 ul ol li details summary br hr section table'), ...JPRules.okTags])].filter(x => x !== 'style' || UI.dock === 'all').map(x => ({ t: x, d: TDESC[x] || '', ins: SNIP[x] || (VOID.test(x) ? `<${x}>|` : `<${x}>|</${x}>`), tag: true, next: /class="\|"/.test(SNIP[x] || '') })) };
    const at = /([\w-]+)\s*=\s*"([^"]*)$/.exec(in1), tag = /^<([\w-]+)/.exec(in1); if (!tag) return null;
    if (at) { const n = at[1].toLowerCase(), val = at[2]; if (n === 'class') { const w = /\S*$/.exec(val)[0], had = new Set(val.split(/\s+/)); return { a: pos - w.length, q: w, L: classes(true).filter(x => !had.has(x) && !/^jp-\d+$/.test(x) || x === w).map(x => ({ t: x, d: nameOf(x), cls: '.' + x })) }; } if (n === 'style') { const s = val.slice(val.lastIndexOf(';') + 1); return decl(s.trimStart(), 0); } if (n === 'target') return { a: pos - val.length, q: val, L: [{ t: '_blank', d: 'в новой вкладке' }] }; return null; }
    const w = /\s([\w-]*)$/.exec(in1); if (!w || /=\s*$/.test(in1) || !w[1] && !forced) return null; return { a: pos - w[1].length, q: w[1], L: ATTRS.filter(x => (!ONLY[x] || ONLY[x].test(tag[1])) && !new RegExp(`\\s${x}\\s*=`).test(in1)).map(x => ({ t: x, ins: x === 'open' ? x : x + '="|"', next: /^(class|style|target)$/.test(x) })) };
  }
  const opened = s => { const L = []; let m; const x = hush(s); TAG.lastIndex = 0; while ((m = TAG.exec(x))) { const n = m[2].toLowerCase(); if (VOID.test(n) || /\/$/.test(m[3])) continue; if (m[1]) { const i = L.lastIndexOf(n); if (i >= 0) L.length = i; } else L.push(n); } return L.pop() || ''; };

  const box = dock.appendChild(h('div', { class: 'cac', id: 'cac', role: 'listbox', 'aria-label': 'Варианты', hidden: true })); let pop = null, busy = false;
  const shut = () => { if (!pop) return; pop.t.removeAttribute('aria-activedescendant'); pop = null; box.hidden = true; light(null); };
  /* Вставка с родной отменой Ctrl+Z; | — куда встанет курсор */
  function insert(t, a, b, s) {
    const i = s.indexOf('|'), x = i < 0 ? s : s.slice(0, i) + s.slice(i + 1), y = t.scrollTop; busy = true; t.focus(); t.setSelectionRange(a, b); let ok = false; try { ok = document.execCommand('insertText', false, x); } catch (e) { /* старый браузер */ } if (!ok) { t.setRangeText(x, a, b, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); }
    if (i >= 0 && t.value.slice(a, a + x.length) === x) t.setSelectionRange(a + i, a + i); t.scrollTop = y; busy = false;
  }
  const pad = (t, a) => /^[ \t]*/.exec(t.value.slice(t.value.lastIndexOf('\n', a - 1) + 1, a))[0];
  function take(i) { const { t, a, L } = pop, o = L[i], end = t.selectionStart; let s = (o.ins || o.t).replace(/\n/g, '\n' + pad(t, a)); shut(); /* точка с запятой уже стоит */ if (/: \|;$/.test(s) && /^[ \t]*;/.test(t.value.slice(end))) s = s.slice(0, -1); insert(t, a, end, s); if (o.next) suggest(t, true); }
  function pickAt(i) { pop.i = i; [...box.children].forEach((b, n) => b.setAttribute('aria-selected', n === i)); const b = box.children[i]; b.scrollIntoView({ block: 'nearest' }); pop.t.setAttribute('aria-activedescendant', b.id); const c = pop.L[i].cls; if (c && JP.doc) light([...JP.doc.querySelectorAll(c.replace(/^\./, () => '.'))]); else light(null); }
  function suggest(t, forced) {
    if (!JP.doc || t.selectionStart !== t.selectionEnd) return shut(); const o = options(t, forced); if (!o) return shut(); const L = rank(o.L, o.q).slice(0, 40); if (!L.length || o.q && L[0].t.replace(/^[.:@]+/, '') === o.q && !L[0].tag && !L[0].next) return shut();
    off(); pop = { t, a: o.a, L, i: 0 }; box.textContent = ''; L.forEach((x, i) => box.append(h('div', { role: 'option', id: 'cac' + i, onpointerdown: e => { e.preventDefault(); take(i); } }, x.sw && h('i', { style: 'background:' + x.sw }), h('code', {}, x.t), x.d && h('span', {}, x.d)))); box.hidden = false; box.scrollTop = 0;
    pickAt(0); place();
  }
  /* Список стоит у курсора и едет вместе с прокруткой текста */
  function place() {
    if (!pop) return; const b = boxOf(pop.t, pop.a, pop.a), H = box.offsetHeight; if (b.t + b.h < b.r.top || b.t > b.r.bottom) return shut(); const dn = b.t + b.h + 4; Object.assign(box.style, { left: Math.max(8, Math.min(innerWidth - box.offsetWidth - 8, b.l)) + 'px', top: (dn + H < innerHeight - 8 ? dn : Math.max(8, b.t - H - 4)) + 'px' });
  }
  document.addEventListener('input', e => {
    const t = e.target; if (!isEd(t) || busy) return; const ty = e.inputType || ''; if (!/^(insertText|deleteContentBackward|insertCompositionText)$/.test(ty)) return shut(); if (/^delete/.test(ty) && !pop) return;
    const p = t.selectionStart, ch = e.data; /* закрывающий тег появляется сам */
    if (ch === '>' && !zone(t, p).css && UI.dock === 'html') { const g = tagAt(t.value, p - 1); if (g && g.at + g.text.length === p && !VOID.test(g.tag) && !/\/>$/.test(g.text) && JPRules.okTags.includes(g.tag)) { const rest = t.value.slice(p), n = r => (hush(rest).match(r) || []).length; if (n(new RegExp(`</${g.tag}\\s*>`, 'gi')) <= n(new RegExp(`<${g.tag}[\\s>]`, 'gi')) + opens(t.value.slice(0, g.at), g.tag)) insert(t, p, p, `|</${g.tag}>`); } return shut(); }
    suggest(t);
  });
  const opens = (s, tag) => { const x = hush(s), n = r => (x.match(r) || []).length; return Math.max(0, n(new RegExp(`<${tag}[\\s>]`, 'gi')) - n(new RegExp(`</${tag}\\s*>`, 'gi'))); };
  /* До того, как Tab, Enter и Escape достанутся самому редактору */
  document.addEventListener('keydown', e => {
    const t = e.target; if (!isEd(t) || e.isComposing) return; const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.code === 'Space' && (e.ctrlKey || e.metaKey)) { stop(); return suggest(t, true); }
    if (pop) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { stop(); return pickAt((pop.i + (e.key === 'ArrowDown' ? 1 : -1) + pop.L.length) % pop.L.length); }
      if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && !e.ctrlKey) { stop(); return take(pop.i); } if (e.key === 'Escape') { stop(); return shut(); } if (/^(ArrowLeft|ArrowRight|Home|End|PageUp|PageDown)$/.test(e.key)) shut();
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return; const p = t.selectionStart, one = p === t.selectionEnd, v = t.value, css = zone(t, p).css;
    if (one && (e.key === '}' || e.key === ')' || e.key === '"' || e.key === ';') && v[p] === e.key) { stop(); t.setSelectionRange(p + 1, p + 1); return shut(); }
    const ends = !v[p] || /[\s;})]/.test(v[p]);
    if (one && ends && css && (e.key === '{' || e.key === '(')) { stop(); shut(); return insert(t, p, p, e.key === '{' ? '{|}' : '(|)'); }
    if (one && !css && e.key === '"' && v[p - 1] === '=') { stop(); insert(t, p, p, '"|"'); return suggest(t); }
    if (one && e.key === 'Enter' && !e.shiftKey) { const s = pad(t, p), mid = css && v[p - 1] === '{' && v[p] === '}' || !css && /<[\w-][^<>]*>$/.test(v.slice(0, p)) && /^<\//.test(v.slice(p)); if (mid) { stop(); return insert(t, p, p, `\n${s}  |\n${s}`); } const more = css && v[p - 1] === '{' ? '  ' : ''; if (s || more) { stop(); insert(t, p, p, `\n${s}${more}`); } }
  }, true);
  document.addEventListener('focusout', e => { if (isEd(e.target)) shut(); }); document.addEventListener('pointerdown', e => { off(); if (pop && !box.contains(e.target)) shut(); }, true);

  /* ---------- 3. подержать — скопировать класс ---------- */
  const HOLD = 700, LAG = 180, ring = document.body.appendChild(h('div', { class: 'hold', 'aria-hidden': 'true', hidden: true })); ring.innerHTML = '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="13"/><circle class="go" cx="18" cy="18" r="13" pathLength="1"/></svg>'; let held = null;
  const write = async s => { try { await navigator.clipboard.writeText(s); return true; } catch (e) { const a = h('textarea', { style: 'position:fixed;opacity:0' }), f = document.activeElement; a.value = s; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* нельзя */ } a.remove(); if (f) f.focus({ preventScroll: true }); return ok; } };
  /* Для HTML — просто имя, для CSS — с точкой. Нет своего класса — ближайший класс выше и тег */
  JP.classOf = d => { const el = JP.elOf(d); if (!el) return ''; if (d.site) return d.site; const own = e => { const L = [...e.classList]; return L.find(c => !/^(jp-\d+|bio-half)$/.test(c)) || L[0]; }, c = own(el); if (c) return '.' + c; const up = el.parentElement.closest('#jp-bio [class]'); return (up ? `.${own(up)} ` : '') + el.localName; };
  const drop = () => { if (!held) return; clearTimeout(held.a); clearTimeout(held.b); held = null; ring.hidden = true; ring.classList.remove('run', 'done'); };
  /* Кружок удержания: job вызывается, когда он заполнился. Им же копируются тексты профиля (js/saved.js) */
  JP.copyText = write; JP.holdDown = (e, job) => {
    drop(); held = { x: e.clientX, y: e.clientY };
    held.a = setTimeout(() => { ring.style.left = held.x + 'px'; ring.style.top = held.y + 'px'; ring.style.setProperty('--t', HOLD - LAG + 'ms'); ring.hidden = false; void ring.offsetWidth; ring.classList.add('run'); }, LAG);
    held.b = setTimeout(async () => { ring.classList.add('done'); if (await job() === false) return drop(); setTimeout(drop, 350); }, HOLD);
  };
  JP.on('press', e => {
    drop(); if (JP.sel.length !== 1) return; const d = JP.sel[0];
    JP.holdDown(e, async () => { const s = JP.classOf(d), out = UI.dock === 'html' && /^\.[\w-]+$/.test(s) ? s.slice(1) : s; if (!s) return false; JP.heldOn(); const ok = await write(out); JP.toast(ok ? `Скопировано: ${out}` : 'Браузер не дал скопировать'); });
  });
  addEventListener('pointermove', e => { if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) >= 4) drop(); }, true); ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { if (held && !ring.classList.contains('done')) drop(); }, true));
})();
