/* Цвета и «плоский» код: читает любые цвета, переводит var() и color-mix() в готовые значения.
   JanitorAI плохо принимает переменные, поэтому в готовый код они не попадают. */
(function () {
  const NAMED = new Set('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' '));
  const h2 = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  const hexOf = c => '#' + h2(c.r) + h2(c.g) + h2(c.b);
  let ctx = null;
  const paint = s => { /* редкие записи (oklch, hwb, названия) переводит сам браузер */
    if (!window.CSS || !CSS.supports('color', s)) return null; ctx = ctx || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = s; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: Math.round(d[3] / 255 * 1000) / 1000 };
  };
  const memo = new Map();
  function read(s) {
    s = s.trim().toLowerCase(); if (memo.has(s)) { const q = memo.get(s); return q && { ...q }; } let c = null, m;
    if ((m = /^#([0-9a-f]{3,8})$/.exec(s)) && m[1].length !== 5 && m[1].length !== 7) { const x = m[1].length < 5 ? [...m[1]].map(q => q + q).join('') : m[1], n = i => parseInt(x.slice(i, i + 2), 16); c = { r: n(0), g: n(2), b: n(4), a: x.length > 6 ? Math.round(n(6) / 255 * 1000) / 1000 : 1 }; }
    else if ((m = /^rgba?\(([^()]+)\)$/.exec(s)) && !/%.*%|var|from|none/.test(m[1])) { const p = m[1].split(/[\s,/]+/).filter(Boolean), al = p[3] === undefined ? 1 : parseFloat(p[3]) / (/%$/.test(p[3]) ? 100 : 1); if (p.length >= 3 && p.slice(0, 3).every(x => /^-?[\d.]+$/.test(x))) c = { r: +p[0], g: +p[1], b: +p[2], a: al }; }
    else if (s === 'transparent') c = { r: 0, g: 0, b: 0, a: 0 };
    else if (NAMED.has(s) || /^(hsla?|hwb|oklch|oklab|lch|lab|color|rgba?)\(/.test(s) && !/var\(|currentcolor/.test(s)) c = paint(s);
    memo.set(s, c); return c && { ...c };
  }
  const num = v => +(+v).toFixed(3), write = c => c.a >= 1 ? hexOf(c) : `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${num(c.a)})`;

  /* OKLab: в нём одинаковый сдвиг выглядит одинаковым */
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - .055);
  const lab = c => { const r = lin(c.r), g = lin(c.g), b = lin(c.b), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
  const raw = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
  const unlab = p => { let [L, a, b] = p, q; L = Math.max(0, Math.min(1, L)); for (let i = 0; i < 24; i++) { q = raw([L, a, b]); if (q.every(x => x > -.0005 && x < 1.0005)) break; a *= .92; b *= .92; } return { r: gam(q[0]), g: gam(q[1]), b: gam(q[2]), a: 1 }; };

  /* Проходит по цветам в значении. fn(цвет) возвращает новый цвет или ничего */
  const PAINTS = /color|background|border|shadow|outline|fill|stroke|filter|decoration|caret|scrollbar|^--/;
  const TOKEN = /url\(\s*(["']?)(?!data:)[^)]*\)|(?<!url\()%23([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab)\([^()]*\)|(?<![\w.#%-])[a-z]{3,20}(?![\w(.-])/gi;
  const each = (text, prop, fn) => {
    if (/mask/.test(prop)) return text; const quoted = []; let q = null; for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '\\') i++; else if (c === q[1]) { q.push(i); quoted.push(q); q = null; } } else if (c === '"' || c === "'") q = [i, c]; }
    return text.replace(TOKEN, (t, _q, svg, _h, at) => {
      if (/^url/i.test(t)) return t; const word = /^[a-z]+$/i.test(t); if (word && (!NAMED.has(t.toLowerCase()) || !PAINTS.test(prop) || quoted.some(s => at > s[0] && at < s[2]))) return t;
      const c = read(svg ? '#' + svg : t), n = c && fn(c); if (!n) return t; const o = { ...n, a: n.a === undefined || n.a === 1 ? c.a : n.a };
      return svg ? '%23' + hexOf(o).slice(1) + (o.a < 1 ? h2(o.a * 255) : '') : t[0] === '#' && o.a < 1 ? hexOf(o) + h2(o.a * 255) : write(o);
    });
  };

  /* ---------- var() и color-mix() ---------- */
  /* Находит вызов name(...) со всеми вложенными скобками */
  const call = (s, name, fn) => { let i = 0, out = ''; for (;;) { const m = new RegExp(`(?<![\\w-])${name}\\(`, 'i').exec(s.slice(i)); if (!m) return out + s.slice(i); const a = i + m.index; let k = a + m[0].length, d = 1; while (k < s.length && d) { if (s[k] === '(') d++; else if (s[k] === ')') d--; k++; } const all = s.slice(a, k), r = fn(s.slice(a + m[0].length, k - 1)); out += s.slice(i, a) + (r == null ? all : r); i = k; } };
  const cut = s => { const L = JPCss.splitSel(s); return [L[0], L.length > 1 ? L.slice(1).join(', ') : null]; };
  const sub = (v, env, n = 0) => n > 9 ? v : call(v, 'var', x => { const [k, alt] = cut(x), r = env(k); return r != null && r !== '' ? sub(r, env, n + 1) : alt !== null ? sub(alt, env, n + 1) : null; });
  const mix = v => call(v, 'color-mix', x => {
    const p = JPCss.splitSel(x); if (p.length !== 3 || /currentcolor|var\(/i.test(x)) return null; const one = s => { const m = /(-?[\d.]+)%/.exec(s); return [read(s.replace(/-?[\d.]+%/, '').trim()), m && +m[1] / 100]; }; let [A, a] = one(p[1]), [B, b] = one(p[2]);
    if (!A || !B) return null; if (!/^in srgb$/.test(p[0].trim())) { const q = paint(`color-mix(${x})`); return q && write(q); }
    if (a === null && b === null) a = b = .5; else if (a === null) a = 1 - b; else if (b === null) b = 1 - a; const sum = a + b, k = Math.min(1, sum); if (!sum) return null; a /= sum; b /= sum;
    const al = A.a * a + B.a * b, ch = c => al ? (A[c] * A.a * a + B[c] * B.a * b) / al : 0; return write({ r: ch('r'), g: ch('g'), b: ch('b'), a: al * k });
  });
  let siteUse = null; const usedBySite = n => { siteUse = siteUse || new Set([...(window.JPReal || '').matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1])); return siteUse.has(n); };
  const PSE = /(::?(?:before|after|placeholder|marker|selection|first-letter|first-line)|::-(?:webkit|moz)-[\w-]+)((?::[\w-]+)*)$/;
  /* Соседние правила с одинаковым экраном и селектором собираются в одно: код короче, порядок тот же */
  const pack = t => { const L = [], at = new Map(); t.split('\n').forEach(s => { const m = /^((?:@[^{}]+\{ )*[^{}]+\{ )([\w-]+)(: [^{}]*;)((?: \})+)$/.exec(s); if (!m) { L.push(s); at.clear(); return; } const o = at.get(m[1]); if (o && !o.props.has(m[2])) { o.props.add(m[2]); o.body += ' ' + m[2] + m[3]; } else { const n = { props: new Set([m[2]]), head: m[1], body: m[2] + m[3], end: m[4] }; at.set(m[1], n); L.push(n); } }); return L.map(x => typeof x === 'string' ? x : x.head + x.body + x.end).join('\n'); };
  function css(src, doc) {
    const p = JPCss.parse(src), defs = {}, edits = [], tail = new Map();
    p.rules.forEach(r => r.decls.forEach(d => { if (d.prop.startsWith('--') && !d.prop.startsWith('--jp-')) (defs[d.prop] = defs[d.prop] || []).push({ sel: r.selector, media: r.media, value: d.value }); }));
    /* переменную, которую двигает анимация, заменить нельзя */
    const moving = new Set(p.ats.filter(a => a.body && /keyframes|@property/.test(a.name)).flatMap(a => [...(a.name === '@property' ? a.prelude : a.body).matchAll(/(--[\w-]+)\s*(?::|$)/g)].map(m => m[1])));
    const root = doc && doc.defaultView && doc.defaultView.getComputedStyle(doc.documentElement), site = k => usedBySite(k) || !defs[k] ? root ? root.getPropertyValue(k).trim() : '' : '';
    const first = k => { const L = defs[k]; return (L.find(d => !d.media) || L[0]).value; }, base = k => moving.has(k) ? null : defs[k] ? first(k) : site(k), kept = new Set();
    const names = (v, seen = new Set()) => { (v.match(/--[\w-]+/g) || []).forEach(k => { if (!seen.has(k)) { seen.add(k); (defs[k] || []).forEach(d => names(d.value, seen)); } }); return seen; };
    const outer = r => p.rules.reduce((b, x) => x.start < b.start && x.end >= b.end ? x : b, r);
    /* Переменные заданы в разных местах (размер у родителя, цвет у самого блока): смотрим на живых элементах, что с чем встречается, и пишем правило на каждое сочетание */
    const combos = (r, d, many, line) => {
      if (!doc || many.length < 2) return; const o = outer(r), seen = new Set(), hit = (e, s) => { try { return e.matches(s); } catch (x) { return false; } };
      ['', ...new Set(many.flatMap(k => defs[k]).map(x => x.media).filter(Boolean))].forEach(media => { if (r.media && media && media !== r.media) return; JPCss.splitSel(r.selector).forEach(u => {
        const m = PSE.exec(u), head = m ? u.slice(0, m.index) : u, ps = m ? m[0] : ''; let L = []; try { L = [...doc.querySelectorAll(head.replace(/:(?:hover|active|focus(?:-\w+)?)(?![\w-])/g, '') || '*')]; } catch (x) { return; }
        L.slice(0, 400).forEach(el => {
          const got = {}, from = []; many.forEach(k => { for (let e = el, own = true; e; e = e.parentElement, own = false) { const D = defs[k].filter(x => (!x.media || x.media === media) && JPCss.splitSel(x.sel).some(s => { const q = PSE.exec(s), b = q ? s.slice(0, q.index) : s; return (!q || own && q[1].replace('::', ':') === (m ? m[1] : '').replace('::', ':')) && hit(e, b || '*'); })); if (D.length) { const x = D.pop(); got[k] = x.value; from.push(x); break; } } });
          const P = [...new Set(from.map(x => x.sel))]; if (P.length < 2 || media && !from.some(x => x.media)) return; const id = media + '|' + u + '|' + P.join('|'); if (seen.has(id)) return; seen.add(id);
          const v = sub(d.value, k => k in got ? got[k] : base(k)), w = P.map(q => { const S = JPCss.splitSel(q).map(s => s.replace(PSE, '')); return `:where(${S.join(', ')}, ${S.map(s => s + ' *').join(', ')})`; }).join('');
          let t = `${head}${w}${ps} { ${line(v)} }`; if (o !== r && r.media !== o.media) t = `${r.media.split(' / ').pop()} { ${t} }`; if (media && media !== r.media) t = media.split(' / ').reduceRight((q, z) => `${z} { ${q} }`, t); tail.set(o.end, (tail.get(o.end) || '') + '\n' + t);
        }); }); });
    };
    p.rules.forEach(r => r.decls.forEach(d => {
      const own = d.prop.startsWith('--'); if (own && !d.prop.startsWith('--jp-') && (usedBySite(d.prop) || moving.has(d.prop))) kept.add(d.prop); else if (own) { edits.push([d.start, d.end, '']); return; }
      if (!/var\(|color-mix\(/i.test(d.value)) return; const line = v => `${d.prop}: ${mix(v)}${d.important ? ' !important' : ''};`, main = sub(d.value, base); edits.push([d.start, d.end, line(main)]);
      /* у переменной несколько значений: для каждого места своё правило сразу после исходного */
      const many = [...names(d.value)].filter(k => defs[k] && !moving.has(k) && new Set(defs[k].map(x => x.value)).size > 1); if (!many.length) return;
      const places = [...new Map(many.flatMap(k => defs[k]).map(x => [x.media + '|' + x.sel, x])).values()]; places.forEach(x => {
        const v = sub(d.value, k => { const h = many.includes(k) && defs[k].filter(y => y.sel === x.sel && y.media === x.media).pop(); return h ? h.value : base(k); }); if (v === main && x === places[0]) return;
        const S = JPCss.splitSel(x.sel), U = JPCss.splitSel(r.selector).flatMap(u => { const m = PSE.exec(u), head = m ? u.slice(0, m.index) : u, ps = m ? m[0] : ''; return S.map(s => { const q = PSE.exec(s), b = q ? s.slice(0, q.index) : s; if (q && q[1].replace('::', ':') !== (m ? m[1] : '').replace('::', ':')) return ''; if (q) return `${head}:where(${b})${ps}`; return `${head}:where(${b}, ${b} *)${ps}`; }).filter(Boolean); }); if (!U.length) return;
        const o = outer(r); let t = `${[...new Set(U)].join(', ')} { ${line(v)} }`; if (o !== r && r.media !== o.media) t = `${r.media.split(' / ').pop()} { ${t} }`; if (x.media && x.media !== r.media) t = x.media.split(' / ').reduceRight((q, m) => `${m} { ${q} }`, t); tail.set(o.end, (tail.get(o.end) || '') + '\n' + t);
      });
      combos(r, d, many, line);
    }));
    p.ats.forEach(a => { if (a.body && /var\(|color-mix\(/i.test(a.body)) edits.push([a.end - 1 - a.body.length, a.end - 1, mix(sub(a.body, base))]); });
    const all = edits.concat([...tail].map(([at, t]) => [at, at, pack(t)])).sort((a, b) => b[0] - a[0] || b[1] - a[1]); let out = src; all.forEach(([a, b, t]) => { if (!t) { while (a && /[ \t]/.test(out[a - 1])) a--; if (out[a - 1] === '\n' && /^[ \t]*\n/.test(out.slice(b))) a--; } out = out.slice(0, a) + t + out.slice(b); });
    /* правила, в которых были одни переменные, теперь пустые */
    JPCss.parse(out).rules.filter(r => !r.decls.length && /^[^{}]*\{\s*\}$/.test(out.slice(r.start, r.end))).sort((a, b) => b.start - a.start).forEach(r => { out = out.slice(0, r.start) + out.slice(r.end).replace(/^[ \t]*\n/, ''); });
    return out;
  }
  /* style="…" в HTML: значение берём у самого элемента на странице */
  function html(root, doc) {
    [...root.querySelectorAll('*')].forEach((e, i) => { const s = e.getAttribute('style'); if (!s || !/var\(|color-mix\(/i.test(s)) return; const live = doc && doc.querySelector(`[data-jps="${i}"]`), c = live && doc.defaultView.getComputedStyle(live); e.setAttribute('style', mix(sub(s, k => c ? c.getPropertyValue(k).trim() : ''))); });
  }
  const left = s => (s.replace(/\/\*[\s\S]*?\*\//g, '').match(/(?<![\w-])(var|color-mix)\(/gi) || []).length;
  /* Пометки песочницы: в плоском коде они лежат в комментарии, а не в свойствах */
  const note = o => `/* jp: ${JSON.stringify(o).replace(/\*\//g, '*\\/')} */\n`, readNote = s => { const m = /\/\* jp: (\{[\s\S]*?\}) \*\//.exec(s); try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; } };
  window.JPFlat = { read, write, hexOf, lab, unlab, each, css, html, left, note, readNote };
})();
