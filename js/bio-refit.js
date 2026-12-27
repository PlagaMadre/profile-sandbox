/* Примерка другого дизайна на страницу, у которой уже есть свой: большие страницы, страницы под профили и части наборов.
   Вёрстка не трогается: порядок блоков, размеры, отступы, тексты, картинки и правки мышкой остаются. Меняется только краска:
   фон, рамки, скругления, тени, шрифты и цвета. Прежняя краска хранится в data-bio-was, поэтому к исходному дизайну можно вернуться без потерь.
   В готовый код data-bio-was не попадает: его убирает js/bio-area.js. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, SKIN = () => JPBioSkin.SKIN, PACKS = () => JPBioStyle.PACKS, join = L => L.map(d => d[0] + ':' + d[1]).join(';') + (L.length ? ';' : ''), styleOf = e => B.decls(e.getAttribute('style') || '');
  const first = v => [].concat(v)[0] || {}, roleOf = e => { const c = [...e.classList].find(x => x.startsWith('bio-r-')); return c ? c.slice(6) : ''; };

  /* ---------- краски ---------- */
  const hex = (r, g, b) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  const rgb = c => { let x = c.replace(/^#|^%23/, ''); if (x.length < 6) x = [...x].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)); }, alpha = c => { const x = c.replace(/^#|^%23/, ''); return x.length === 8 ? parseInt(x.slice(6), 16) / 255 : x.length === 4 ? parseInt(x[3] + x[3], 16) / 255 : 1; };
  const lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const far = (a, b) => { const x = rgb(a), y = rgb(b), m = (x[0] + y[0]) / 2; return (2 + m / 256) * (x[0] - y[0]) ** 2 + 4 * (x[1] - y[1]) ** 2 + (2 + (255 - m) / 256) * (x[2] - y[2]) ** 2; };
  const HEX = /(#|%23)([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z-])/gi, solid = v => { const L = [...String(v || '').replace(/url\((['"]).*?\1\)/g, '').matchAll(HEX)].map(m => '#' + m[2]).filter(c => alpha(c) > .6); return L.length ? hex(...rgb(L[L.length - 1])) : ''; };
  /* Плашка набора нарисована в SVG: её заливка стоит в рисунке первой крупной фигурой */
  const inked = v => { const m = /url\((['"])data:.*?fill=(?:%27|%22|['"])%23([0-9a-f]{6})/i.exec(String(v || '')); return m ? '#' + m[2] : ''; };
  /* Главные краски дизайна: фон, карточка, текст, тихий текст, акцент, линия */
  const pal = {}, paletteOf = k => pal[k] || (pal[k] = (() => { const s = SKIN()[k][1], bg = first(s.screen).background, c = first(s.card), ink = first(s.page).color, w = (first(s.row)['border-bottom'] || '').match(/#[0-9a-f]{6}/i); return { bg, card: solid(c.background) || bg, ink, dim: first(s.dim).color, acc: first(s.acc).color, on: first(s.btn).color, line: w ? w[0] : first(s.dim).color }; })());
  /* Краска прежнего дизайна превращается в краску с тем же назначением. Гамма страницы записана в классах корня */
  function dyes(src, to, root) {
    const a = paletteOf(src), b = paletteOf(to), A = [['bg', a.bg], ['ink', a.ink], ['dim', a.dim], ['acc', a.acc], ['line', a.line], ['card', a.card]], P = PACKS()[src]; if (P) { const q = P.duos[0]; A.push(['acc', q[1] === a.ink ? q[3] || a.acc : q[1]]); if (q[2] && q[2] !== a.ink) A.push(['bg', q[2]]); (q[4] || []).slice(0, 1).forEach(x => A.push(['bg', x])); }
    const m = root && /(?:^|\s)bio-ex-([0-9a-f]{6})/.exec(root.className); if (m) A.push(['bg', '#' + m[1]]); root && [...root.className.matchAll(/(?:^|\s)bio-(ink|lac|rim)-([0-9a-f]{6})/g)].forEach(x => A.push([x[1] === 'lac' ? 'bg' : x[1] === 'rim' || src !== 'edo' && src !== 'codex' ? 'acc' : 'ink', '#' + x[2]]));
    const memo = {}, one = c => { const k = c.toLowerCase(), al = alpha(c); if (memo[k]) return memo[k]; const base = hex(...rgb(c)); if (al < 1 && base === '#000000') return (memo[k] = [k, '']); let best = 'bg', d = Infinity; A.forEach(([n, x]) => { if (!x || !/^#/.test(x)) return; const f = far(base, x.slice(0, 7)); if (f < d) { d = f; best = n; } }); return (memo[k] = [b[best].slice(0, 7) + (al < 1 ? Math.round(al * 255).toString(16).padStart(2, '0') : ''), best]); };
    /* Рисунок на карточке: заливка берёт цвет карточки, линии не должны на ней пропасть */
    const fit = (c, on) => { const [x, q] = one(c); if (!on || !on.solid || on.page) return x; const t = x.slice(7); return q === 'bg' || q === 'card' ? on.solid + t : contrast(x.slice(0, 7), on.solid) < 2.2 ? on.color.slice(0, 7) + t : x; };
    return (v, on) => v.replace(HEX, (z, h, c) => h + fit('#' + c, on).slice(1)).replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g, (z, r, g, bl, al) => { const c = hex(+r, +g, +bl); return al !== undefined && +al < 1 && c === '#000000' ? z : fit(c, on) + (al === undefined ? '' : Math.round(+al * 255).toString(16).padStart(2, '0')); });
  }

  /* ---------- шрифты ---------- */
  const nameOf = f => (/^\s*['"]?([^'",]+)/.exec(f || '') || [])[1] || '', FONT = /^(.*?)((?:clamp|calc|min|max)\(.*\)|[\d.]+(?:px|em|rem|vw|cqw|%))(\s*\/\s*[\d.]+(?:px|em)?)?\s+(['"A-Za-z].*)$/;
  const face = (k, r) => { const m = FONT.exec(first(SKIN()[k][1][r]).font || ''); return m ? { pre: m[1].trim(), fam: m[4] } : { pre: '400', fam: 'Lexend,sans-serif' }; };
  const faces = {}, known = () => faces.all || (faces.all = new Set(Object.keys(SKIN()).flatMap(k => ['page', 'title', 'sub', 'btn', 'chip'].map(r => nameOf(face(k, r).fam))).concat('Lexend', 'Inter', 'Cinzel', 'Cinzel Decorative', 'Cardo', 'Jua', 'Grenze Gotisch', 'Alegreya Sans SC')));

  /* ---------- что это за блок ---------- */
  const PAINT = /^(background(-.+)?|border(-(top|right|bottom|left))?(-(color|style|width))?|border-radius|border-image.*|box-shadow|outline(-.+)?|clip-path|text-shadow|-webkit-background-clip|scrollbar-color)$/, LOOK = /^(color|font|font-family|letter-spacing|text-transform)$/;
  const BIG = 'div,p,h1,h2,h3,h4,ul,ol,details,table,img,blockquote,section', words = e => e.textContent.replace(/\s+/g, ' ').trim();
  const box = D => { const o = {}; D.forEach(([p, v]) => { o[p] = v; }); return o; };
  const drawn = o => /url\((['"]?)data:/.test((o.background || '') + (o['background-image'] || '')), photo = o => /url\((['"]?)https?:/.test((o.background || '') + (o['background-image'] || ''));
  const painted = o => { const bg = o.background || o['background-color'] || o['background-image'] || ''; return !!(bg && !/^(none|transparent)$/.test(bg) || o.border && !/^(0|none)/.test(o.border)); };
  const isOver = o => /^linear-gradient\((to \w+,\s*)?(transparent|#[0-9a-f]{6}00)/i.test(o.background || '');
  const kind = (e, o) => {
    const t = e.localName, T = words(e), p = painted(o);
    if (/^(audio|video|img|iframe|summary|hr|br)$/.test(t) && t !== 'summary') return ''; if (/^(1\/1|1 ?\/ ?1)/.test(o['grid-area'] || '') && !T || photo(o) || isOver(o) || JPBioFrames.isFrame(e)) return '';
    if (/^h[12]$/.test(t)) return p ? 'title' : 'titlet'; if (/^h[3-6]$/.test(t)) return p ? 'sub' : 'subt'; if (t === 'summary' && !p && painted(box(styleOf(e.parentElement)))) return 'foldt'; if (!p) return ''; if (t === 'span' && T && e.closest('h3,h4')) return 'sub'; /* Рисунок своей величины, например карта мира: это не плашка под текст */ if (drawn(o) && (o['aspect-ratio'] || px(o.height) > 110 || px(o['min-height']) > 110)) return '';
    if (t === 'summary') return 'foldt'; if (t === 'details') return 'fold'; if (t === 'blockquote') return 'quote'; if (t === 'a') return e.querySelector(BIG) ? 'card' : 'btn';
    if (!T) return !e.children.length && t === 'div' && drawn(o) && /^\d+px$/.test(o.height || '') && parseInt(o.height) <= 46 && !o.width && !o['aspect-ratio'] ? 'line' : '';
    const self = (o['justify-self'] || '') + (o['align-self'] || ''); if (/%|px/.test(o['max-width'] || '') && /(start|end)$/.test(self) && t === 'div' && !e.querySelector('img')) return /end$/.test(self) ? 'me' : 'her';
    if (/^(50%|99+px)/.test(o['border-radius'] || '') && T.length < 4) return 'icon'; if (!e.querySelector(BIG)) return T.length <= 34 ? 'chip' : 'card'; return drawn(o) ? 'plate' : 'card';
  };

  /* ---------- перекраска ---------- */
  const px = v => { const m = /^(\d+(?:\.\d+)?)px$/.exec(v || ''); return m ? +m[1] : v === '0' || v === undefined || v === '' ? 0 : null; };
  const sides = v => { const L = (v || '').trim() ? v.trim().split(/\s+(?![^(]*\))/) : ['0']; return [L[0], L[1] || L[0], L[2] || L[0], L[3] || L[1] || L[0]]; };
  /* Рисованной плашке нужен запас по краям, иначе текст сядет на рамку. Отступ только растёт */
  const roomy = (o, need) => { const h = sides(o.padding), n = sides(need), q = h.map((x, i) => { const a = px(x), b = px(n[i]); return b === null || !b ? x : a === null ? /^(clamp|calc|min|max)\(|(vw|cqw|em)$/.test(x) ? `max(${x},${n[i]})` : x : b > a ? n[i] : x; }); return q.join() === h.join() ? '' : q.join(' '); };
  const centred = e => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const v = B.getCss(x, 'text-align'); if (v) return v === 'center'; } return false; };
  const same = v => String(v).replace(/(#|%23|\/)[0-9a-f]{3,8}(?![0-9a-z])/gi, '').replace(/\s+/g, ''), hash = v => { let h = 5381; const s = same(v); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

  const upright = e => !!(e.closest('[style*="writing-mode"]') || e.querySelector('[style*="writing-mode"]')), full0 = v => solid(v) || inked(v);
  function paint(e, src, to, dye, n, ground, root) {
    const D = styleOf(e), o = box(D), s = SKIN()[to][1], pack = !!PACKS()[to], isRoot = e === root, near = ground.get([...parents(e)].find(x => ground.has(x))) || ground.get(null); let k = isRoot ? 'page' : kind(e, o);
    if (/^(title|sub)$/.test(k) && near.small) k += 't'; /* Подпись внутри закладки: своя плашка там уже лишняя */ const nested = k === 'chip' && near.small; if (nested) k = ''; /* Полоска внутри карточки бывает шкалой, а вторая подряд просто лишняя: они только перекрашиваются */ if (k === 'line') { if (!near.page || n.lined) k = ''; else n.lined = 1; } else if ([...e.childNodes].some(x => x.nodeType === 3 && x.data.trim())) n.lined = 0; const tight = !!e.parentElement && /flex|grid/.test(B.getCss(e.parentElement, 'display')) && e.parentElement.children.length > 2; if (k === 'plate' && tight) k = 'card'; if (k === 'subt' && near.page && ![...e.querySelectorAll('*')].some(x => painted(box(styleOf(x)))) && (first(s.sub).background || first(s.sub).border) && !/flex|grid/.test(B.getCss(e.parentElement, 'display')) && !/^(1\/1|1 ?\/ ?1)/.test(B.getCss(e.parentElement, 'grid-area'))) k = 'sub'; const plain = /t$/.test(k) && /^(titlet|subt)$/.test(k), role = k === 'foldt' && !first(s.foldt).background && painted(o) ? 'fold' : k === 'plate' ? 'facts' : k === 'btn' ? (n.btn = (n.btn || 0) + 1) % 2 ? 'btn' : 'btn2' : plain ? k.slice(0, -1) : k;
    const v = role && s[role], r = v && (Array.isArray(v) ? v[(n[role] = (n[role] || 0) + 1, (n[role] - 1) % v.length)] : v), out = {}, set = (p, x) => { out[p] = x; };
    const blend = o['mix-blend-mode'] && !r;
    if (r && !plain) {
      D.forEach(([p]) => { if (PAINT.test(p)) set(p, ''); }); if (/drop-shadow/.test(o.filter || '')) set('filter', '');
      Object.entries(r).forEach(([p, x]) => { if (PAINT.test(p) || /^(letter-spacing|text-transform)$/.test(p)) set(p, x); }); if (role === 'title' && r.animation && !o.animation) set('animation', r.animation);
      if (!isRoot && /^(card|facts|quote|chip)$/.test(role) && /\)$/.test(out.background || '') && !full0(out.background) && [e, ...parents(e)].some(x => /^1 ?\/ ?1/.test(B.getCss(x, 'grid-area')))) set('background', out.background + ',' + paletteOf(to).bg); const need = !isRoot && !/^(line|icon|her|me)$/.test(role) && r.padding && !px(o.width) && !upright(e) && !(tight && role === 'card') && roomy(o, r.padding); if (need) set('padding', need); if (role === 'title' && r['padding-bottom'] && !r.padding) set('padding-bottom', r['padding-bottom']);
      if (role === 'foldt' && r['min-height']) { set('min-height', r['min-height']); set('box-sizing', 'border-box'); }
      if (role === 'sub' && (r.background || r.border) && !/flex|grid|inline/.test(o.display || '')) { set('width', 'fit-content'); set('max-width', '100%'); set('box-sizing', 'border-box'); if (centred(e)) { set('margin-left', 'auto'); set('margin-right', 'auto'); } }
      if (role === 'line' && r.height && px(r.height) !== px(o.height)) { const gap = Math.max(0, (px(o.height) - px(r.height)) / 2); set('height', r.height); if (gap && !o.margin && !o['margin-top']) { set('margin-top', gap + 'px'); set('margin-bottom', gap + 'px'); } }
    } else if (nested) D.forEach(([p]) => { if (PAINT.test(p)) set(p, ''); }); else if (blend) { set('mix-blend-mode', ''); set('background', 'none'); } else D.forEach(([p, x]) => { if (p === 'filter' && /grayscale/.test(x)) return set('filter', ''); if (p === 'background' && isOver(o)) return set(p, x.replace(HEX, (z, h, c) => h + (paletteOf(to).bg + ('#' + c).slice(7)).slice(1))); if ((PAINT.test(p) || p === 'filter') && !/^(border-radius|clip-path)$/.test(p)) { const y = dye(x, drawn(o) ? near : null); if (y !== x) set(p, y); } });
    /* Скругление у картинок и пустых блоков своё у каждого дизайна. Круги остаются кругами */
    if (!r && /^\d+px$/.test(o['border-radius'] || '') && (e.localName === 'img' || /hidden/.test(o.overflow || ''))) set('border-radius', first(s.pic)['border-radius'] || first(s.card)['border-radius'] || '0');
    /* На чём лежит текст: своя плашка, сплошной фон или то, что ниже */
    const bg = out.background !== undefined ? out.background : o.background || o['background-color'] || '', full = r && !plain ? solid(r.background) || (pack ? inked(r.background) : '') || (role === 'page' ? paletteOf(to).bg : '') : solid(dye(bg)); let here = near;
    const bare = role === 'fold' && /^none$|^transparent$/.test(r.background || ''); if (r && !plain && !bare && !/^(line)$/.test(role)) { here = { solid: full || (/^(btn2|chip|foldt|title)$/.test(role) ? near.solid : paletteOf(to).card), color: r.color && /^#/.test(r.color) ? r.color : paletteOf(to).ink, small: /^(btn|btn2|chip|foldt|sub|title|icon)$/.test(role), page: isRoot }; if (role === 'title' && r.color === 'transparent') here.color = '#ffffff'; if (contrast(here.color, here.solid) < 3) here.solid = [paletteOf(to).card, near.solid, paletteOf(to).bg].find(c => contrast(here.color, c) >= 3) || here.solid; }
    else if (!r && drawn(o) && words(e) && !JPBioFrames.isFrame(e)) { /* Рисованная фигура с текстом: фоном считается та её краска, на которой прежний текст читался лучше всего */ const q = [e, ...e.querySelectorAll('[style]')].map(x => B.getCss(x, 'color')).find(c => /^#[0-9a-f]{6}/i.test(c)) || paletteOf(src).ink, C = [...(o.background || o['background-image']).matchAll(HEX)].map(m => '#' + m[2]).filter(c => alpha(c) > .9).sort((x, y) => contrast(y, q) - contrast(x, q))[0]; if (C) { const g = dye(C, near).slice(0, 7), p = paletteOf(to); here = { solid: g, color: [p.ink, p.on, p.bg].sort((x, y) => contrast(y, g) - contrast(x, g))[0] }; if (contrast(p.ink, g) > 4.5) here.color = p.ink; } }
    else if (full && !/^linear-gradient\((to \w+,\s*)?transparent/i.test(bg)) { const p = paletteOf(to), c = [p.ink, p.on, p.bg, p.acc].sort((x, y) => contrast(y, full) - contrast(x, full)); here = { solid: full, color: contrast(p.ink, full) > 4.5 ? p.ink : c[0], small: words(e).length < 34 }; }
    if (here !== near) ground.set(e, here);
    /* Цвет текста: тихий остаётся тихим, заголовок заголовком, но только там, где их видно */
    const m = FONT.exec(o.font || ''), fam = nameOf(m ? m[4] : o['font-family']), head = /^h[1-6]$/.test(e.localName) || fam && fam === nameOf(face(src, 'title').fam) && (fam !== nameOf(face(src, 'page').fam) || /(^|\s)(700|800|900|bold)/.test(m ? m[1] : o['font-weight'] || '')), ok = (c, d) => c && /^#/.test(c) && contrast(c, here.solid || paletteOf(to).bg) >= d;
    if (nested) set('color', near.color); else if (o.color && !/^(inherit|currentColor)$/i.test(o.color) || r && !isRoot && !plain || plain) {
      const a = paletteOf(src), was = (o.color || '').slice(0, 7), L = [['ink', a.ink], ['dim', a.dim], ['acc', a.acc]].map(([q, c]) => [q, /^#/.test(was) ? far(was, c.slice(0, 7)) : 9e9]).concat([['ink', 3e4]]).sort((x, y) => x[1] - y[1])[0][0], p = paletteOf(to); let c = here.color;
      if (r && !plain) c = bare ? here.color : r.color || here.color; else if (/transparent/.test(o.color || '')) c = 'transparent'; else if (!here.small) { if (head) { const h = first(s[/^h[12]$/.test(e.localName) || m && px(m[2]) >= 26 ? 'title' : 'sub']).color; c = ok(h, 3) ? h : ok(p.acc, 3) ? p.acc : here.color; } else if (L === 'dim' && ok(p.dim, 4.5)) c = p.dim; else if (L === 'acc' && ok(p.acc, 4.5)) c = p.acc; }
      if (c !== 'transparent' && !ok(c, 3) && !(r && !plain)) c = [here.color, p.ink, p.on].sort((x, y) => contrast(y, here.solid || p.bg) - contrast(x, here.solid || p.bg))[0]; set('color', c);
    }
    if (isRoot) set('font', first(s.page).font); else if (fam && known().has(fam) || r && /^(btn|btn2|foldt|title|sub)$/.test(role) && m) {
      const f = head || /^(btn|btn2|foldt|sub|title)$/.test(role) ? face(to, /^(btn|btn2)$/.test(role) ? 'btn' : 'title') : face(to, 'page');
      if (m) set('font', `${head || role === 'foldt' ? f.pre : m[1].trim() || '400'} ${m[2]}${(m[3] || '').replace(/\s/g, '')} ${f.fam}`); else set('font-family', f.fam);
    }
    if (D.some(d => d[0] === 'letter-spacing') && head && out['letter-spacing'] === undefined && to !== 'jan') set('letter-spacing', '');
    keep(e, src, D, out);
  }
  const parents = function* (e) { for (let x = e.parentElement; x; x = x.parentElement) yield x; };
  /* Запись: дизайн, прежние классы, снятые свойства с их местами и отпечатки поставленных. Отпечаток не видит красок, поэтому смена гаммы правкой не считается */
  function keep(e, src, D, out) {
    const had = [], put = {}; let L = D.slice(); Object.entries(out).forEach(([p, v]) => { const at = D.map((d, i) => [d, i]).filter(x => x[0][0] === p); if (at.length && at[at.length - 1][0][1] === v) return; if (!at.length && v === '') return; at.forEach(([d, i]) => had.push([i, p, d[1]])); put[p] = v === '' ? 0 : hash(v); L = L.filter(d => d[0] !== p); if (v !== '') L.push([p, v]); });
    if (!Object.keys(put).length && !e.classList.contains('bio-fan')) { e.hasAttribute('style') && e.setAttribute('data-bio-was', JSON.stringify([src])); return; }
    e.setAttribute('data-bio-was', JSON.stringify([src, had, put, e.className])); L.length ? e.setAttribute('style', join(L)) : e.removeAttribute('style');
  }
  /* Вернуть блоку его краску. Что человек поменял сам уже после примерки, остаётся */
  function back(e) {
    let w; try { w = JSON.parse(e.getAttribute('data-bio-was')); } catch (x) { w = null; } e.removeAttribute('data-bio-was'); if (!w || !w[1]) return w && w[0]; const [src, had, put, cls] = w; let L = styleOf(e); const mine = new Set();
    Object.entries(put).forEach(([p, h]) => { const d = L.filter(x => x[0] === p).pop(); if (d ? h !== 0 && hash(d[1]) === h : h === 0) mine.add(p); }); L = L.filter(d => !mine.has(d[0])); had.filter(x => mine.has(x[1])).sort((a, b) => a[0] - b[0]).forEach(([i, p, v]) => L.splice(Math.min(i, L.length), 0, [p, v])); L.length ? e.setAttribute('style', join(L)) : e.removeAttribute('style');
    const extra = [...e.classList].filter(c => !/^bio-(?!over$)/.test(c)); e.className = cls; extra.forEach(c => e.classList.add(c)); return src;
  }

  const wornKeep = '.bio-keep:not(.bio-fan,.bio-worn),.bio-mat,.bio-tx,.bio-hook,.bio-deco';
  /* Свой ли это блок страницы или обычный блок с ролью: вторые одевает js/bio-skin.js */
  const zone = (e, src) => { if (e.closest(wornKeep) || roleOf(e) && !e.closest('.bio-keep') || e.closest('.bio-r-snd')) return false; const f = e.closest('.bio-fan'), P = PACKS(); if (f && JPBioStyle.packOf(f) !== src) return false; return !!(e.closest('.bio-own') || P[src] && (f || e.closest('.bio-part'))); };
  /* R: страница, cur: дизайн сейчас, to: какой надеть */
  function turn(R, cur, to) {
    const from = new Map(), all = [...R.querySelectorAll('*')], own = R.querySelector('.bio-own'); all.forEach(e => { if (e.hasAttribute('data-bio-was')) { const s = back(e); if (s && SKIN()[s]) from.set(e, s); } });
    const L = all.filter(e => { const s = from.get(e) || cur; return s && s !== to && zone(e, s); }); if (!L.length) return; const ground = new Map([[null, { solid: paletteOf(to).bg, color: paletteOf(to).ink, page: true }]]), n = {}, dye = {}, fans = [], P = PACKS()[to];
    L.forEach(e => { const s = from.get(e) || cur; if (e.classList.contains('bio-fan')) fans.push(e); paint(e, s, to, dye[s] || (dye[s] = dyes(s, to, own)), n, ground, own); });
    /* Элементы набора теперь откликаются на гаммы нового набора */
    fans.forEach(f => { const c = [...f.classList].filter(x => !/^bio-(fan|k|ink|lac|rim)(-|$)/.test(x)); f.className = [...c, 'bio-worn', ...(P ? ['bio-fan', 'bio-k-' + to, ...['ink', 'lac', 'rim'].filter(k => P.set[k]).map(k => `bio-${k}-${P.set[k].slice(1)}`)] : [])].join(' '); });
  }
  window.JPBioRefit = { turn, zone };
})();
