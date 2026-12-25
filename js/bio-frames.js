/* Картинка в рамке для Bio бота. Рамка лежит второй ячейкой той же сетки поверх картинки, картинка видна в её окне.
   Рамки нарисованы здесь же, SVG в фоне. Свою рамку можно поставить ссылкой: окно в ней песочница находит сама. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, n1 = v => +v.toFixed(1);
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const p = (d, at) => `<path d="${d}" ${at}/>`, use = (id, t) => `<use href="#${id}" transform="${t}"/>`, line = (c, w, more = '') => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${more}`, beads = (c, w, step) => line(c, w, ` stroke-dasharray="0 ${step}"`);
  /* Рисуется левая половина, правая это её отражение */
  const both = (w, x, id = 'h') => `<g id="${id}">${x}</g>${use(id, `translate(${w}) scale(-1 1)`)}`;
  const leaf = 'M0 0C-9-3-13-13-5-21C-4-13 3-10 0 0Z', petal = 'M0 0C-5-5-5-11 0-14C5-11 5-5 0 0Z';
  const rose = (hi, c, dk) => `<g id="r">${[0, 60, 120, 180, 240, 300].map(a => p(petal, `fill="${c}" stroke="${dk}" transform="rotate(${a})"`)).join('')}<circle r="3.6" fill="${hi}"/></g>`;

  /* w, h: размер рисунка; o: окно [слева, сверху, справа, снизу]; img: правка самой картинки */
  const DRAW = {
    carved: { n: 'Резная', w: 300, h: 430, o: [56, 80, 244, 356], c: '#8d939b', d: ({ c, hi, lo, dk }) => {
      const side = [[24, 116, 0], [32, 138, 40], [22, 160, 0], [32, 182, 40], [22, 204, 0], [32, 226, 40], [22, 248, 0], [32, 270, 40], [22, 292, 0], [32, 314, 40], [24, 336, 0]];
      return `<defs>${p(leaf, `id="l" fill="${lo}" stroke="${c}" stroke-width=".8"`)}${rose(hi, c, dk)}</defs>` + both(300,
        p('M150.5 6C128 6 112 20 114 42C108 54 100 50 96 36H34C14 34 4 50 12 62C20 70 16 80 16 92V352C16 364 4 370 5 384C6 400 22 404 34 398C46 396 54 402 60 410H108C120 422 134 426 150.5 426V356H56V80H150.5Z', `fill="${dk}"`) + p('M150.5 6C128 6 112 20 114 42C108 54 100 50 96 36H34C14 34 4 50 12 62C20 70 16 80 16 92V352C16 364 4 370 5 384C6 400 22 404 34 398C46 396 54 402 60 410H108C120 422 134 426 150.5 426', line(c, 1.6))
        + p('M150.5 14C134 14 121 25 122 43C116 62 98 60 90 44H36C22 42 14 52 20 60M150.5 418C136 418 124 414 114 402H64C54 392 44 388 32 390C18 394 12 386 14 378', line(lo, 2))
        + side.map(([x, y, a]) => use('l', `translate(${x} ${y}) rotate(${a})`)).join('') + p('M27 100C20 122 36 138 27 160S36 204 27 226S36 270 27 292S34 324 27 344', line(c, 1.3))
        + p('M40 66C30 58 18 66 22 77C27 86 40 82 37 73C34 68 28 71 30 75M40 372C30 380 18 372 22 361C27 352 40 356 37 365C34 370 28 367 30 363', line(hi, 2))
        + p('M150 72H48V364H150', line(c, 5)) + p('M150 72H48V364H150', line(dk, 1)) + p('M150 78H54V358H150', line(hi, 1.2)) + p('M150 65H41V371H150', beads(hi, 3.6, 6.5))
        + p('M58 55C70 46 80 58 92 58C104 60 108 56 114 58M62 386C74 394 84 382 96 384C106 384 110 390 118 392', line(c, 2)) + [[70, 53, 60], [86, 58, 110], [72, 390, 120], [90, 385, 60], [106, 386, 110]].map(([x, y, a]) => use('l', `translate(${x} ${y}) rotate(${a}) scale(.62)`)).join('')
        + [-72, -48, -24].map(a => p('M0 0C-6-10-6-20 0-27C6-20 6-10 0 0Z', `fill="${lo}" stroke="${c}" transform="translate(150 50) rotate(${a})"`)).join(''))
        + p('M0 0C-6-10-6-20 0-27C6-20 6-10 0 0Z', `fill="${lo}" stroke="${c}" transform="translate(150 50)"`) + use('r', 'translate(150 51) scale(.72)') + use('r', 'translate(150 397) scale(1.15)'); } },
    bloom: { n: 'Цветочная', w: 300, h: 400, o: [56, 50, 244, 320], c: '#8d939b', d: ({ c, hi, lo, dk }) => {
      const at = [[28, 26, 1.05], [92, 24, .8], [27, 112, .85], [29, 196, 1.05], [26, 280, .85], [32, 362, 1.15], [102, 360, 1.2]], L = [[60, 22, 70], [50, 34, 130], [122, 28, 60], [118, 18, 120], [24, 74, 20], [36, 82, -20], [22, 150, 10], [38, 160, 30], [22, 240, 0], [38, 248, 30], [24, 322, 10], [40, 322, 40], [66, 372, 80], [60, 346, 110], [76, 350, 40], [132, 376, 70], [134, 346, 110]];
      return `<defs>${p(leaf, `id="l" fill="${lo}" stroke="${c}" stroke-width=".7"`)}${rose(hi, c, dk)}</defs>` + both(300,
        p('M150.5 1H1V399H150.5V320H56V50H150.5Z', `fill="${dk}"`) + p('M150 3H3V397H150M150 317H53V53H150', line(c, 1.6)) + p('M150 8H8V392H150M150 47H50V324H150', line(lo, 1))
        + p('M28 26C44 48 70 8 92 24S126 40 150 24M28 26C10 60 44 82 27 112S46 160 29 196S8 244 26 280S46 330 32 362C56 392 74 336 102 360S132 386 150 358', line(c, 2.2)) + L.map(([x, y, a]) => use('l', `translate(${x} ${y}) rotate(${a}) scale(.85)`)).join('')
        + p('M42 60C36 56 38 48 45 50M14 134C10 126 20 122 20 129M42 218C48 210 38 206 38 213M12 304C8 296 18 292 18 299M80 384C86 388 90 380 84 378M118 336C124 330 130 338 123 340', line(hi, 1.2)) + at.map(([x, y, s]) => use('r', `translate(${x} ${y}) scale(${s})`)).join(''))
        + use('r', 'translate(150 25) scale(.95)') + use('r', 'translate(150 358) scale(1.5)'); } },
    arch: { n: 'Готическая арка', w: 300, h: 450, o: [54, 66, 246, 400], c: '#8d939b', d: ({ c, hi, lo, dk }) => both(300,
      p('M150.5 4L138 30L122 40L112 58H62V54L52 28L42 54V92H28V72L20 50L12 72V414H4V446H150.5V400H54V214C54 146 104 98 150.5 66Z', `fill="${dk}"`) + p('M150.5 4L138 30L122 40L112 58H62V54L52 28L42 54V92H28V72L20 50L12 72V414H4V446H150.5', line(c, 1.6))
      + p('M150 56C100 90 46 142 46 214V402', line(c, 3)) + p('M150 45C92 82 39 138 39 214V402', beads(hi, 2.8, 6)) + p('M150 33C84 74 32 132 32 214V402', line(lo, 2)) + p('M54 400V214C54 146 104 98 150 66', line(hi, 1.2))
      + p('M18 100V402M24 100V402', line(lo, 1.4)) + p('M10 106H30M8 112H32M10 396H34M8 404H52', line(c, 2.4)) + p('M52 28V20M20 50V43M150 4V1', line(hi, 2.4))
      + p('M62 96C70 92 76 100 70 106C78 108 76 120 68 118C68 126 56 126 56 118C48 120 46 108 54 106C48 100 54 92 62 96Z', `fill="${lo}" stroke="${c}" stroke-width="1.4"`) + p('M62 103A5.5 5.5 0 1 0 62.1 103Z', `fill="${hi}"`)
      + p('M70 70C78 64 88 70 82 78C78 82 72 78 76 74M94 70C102 64 110 70 104 76', line(hi, 1.6)) + p('M150 412H12M150 420H8M150 440H8', line(c, 1.6)) + [22, 44, 66, 88, 110, 132].map(x => p(`M${x - 8} 437V431A8 8 0 0 1 ${x + 8} 431V437`, line(lo, 1.6))).join('')) + p('M150 18L156 30L150 42L144 30Z', `fill="${lo}" stroke="${hi}"`) },
    oval: { n: 'Медальон', w: 300, h: 390, o: [48, 58, 252, 336], c: '#c9a35a', img: 'border-radius:50%;', d: ({ c, hi, lo, dk }) => {
      const E = (a, rx, ry) => { const t = a * Math.PI / 180; return [n1(150 + rx * Math.sin(t)), n1(197 - ry * Math.cos(t))]; }, ring = (rx, ry, at) => `<ellipse cx="150" cy="197" rx="${rx}" ry="${ry}" ${at}/>`, L = [];
      for (let a = 14; a < 172; a += 10.5) { const [x, y] = E(-a, 118, 155), q = Math.round(180 - a * .98); L.push(use('l', `translate(${x} ${y}) rotate(${-a + 128 - 90}) scale(.95)`), use('l', `translate(${x} ${y}) rotate(${-a + 78 - 90 + 20}) scale(-.8 .8)`)); }
      return `<defs>${p(leaf, `id="l" fill="${lo}" stroke="${c}" stroke-width=".9"`)}${rose(hi, c, dk)}</defs>${ring(113, 150, `fill="none" stroke="${dk}" stroke-width="26"`)}` + both(300, L.join(''))
        + ring(113, 150, `fill="none" stroke="${c}" stroke-width="7"`) + ring(113, 150, line(dk, 1)) + ring(103, 140, line(hi, 1.6)) + ring(107, 144, beads(hi, 3.4, 6.3))
        + both(300, p('M150 30C128 6 104 12 108 28C112 42 138 38 150 30ZM146 34C134 46 124 50 116 64L132 58L138 66C142 52 148 44 150 36Z', `fill="${lo}" stroke="${c}" stroke-width="1.6"`) + p('M144 29C132 18 118 18 118 26', line(hi, 1.6)), 'b') + `<circle cx="150" cy="31" r="8" fill="${c}" stroke="${hi}" stroke-width="1.6"/>` + use('r', 'translate(150 360) scale(1.25)'); } }
  };
  const enc = s => s.replace(/[%#"()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/> </g, '><'), memo = {};
  const art = (k, c) => memo[k + c] || (memo[k + c] = `url('data:image/svg+xml,${enc(`<svg xmlns="http://www.w3.org/2000/svg" id="jpf-${k}-${c.slice(1)}" viewBox="0 0 ${DRAW[k].w} ${DRAW[k].h}" preserveAspectRatio="none">${DRAW[k].d({ c, hi: mix(c, '#ffffff', .45), lo: mix(c, '#000000', .52), dk: mix(c, '#000000', .84) })}</svg>`)}')`);
  /* Картинка чуть заходит под рамку, чтобы по краю окна не светилась щель */
  const fit = ({ w, h, o }) => { const u = w * .008, [l, t, r, b] = [o[0] - u, o[1] - u, o[2] + u, o[3] + u], pc = v => +(v / w * 100).toFixed(2); return { pad: `${pc(t)}% ${pc(w - r)}% ${pc(h - b)}% ${pc(l)}%`, ar: `${Math.round(r - l)}/${Math.round(b - t)}` }; };
  /* f: { k, c } своя нарисованная или { url, w, h, o } по ссылке */
  const spec = f => f.url ? { ...f, img: '' } : DRAW[f.k], back = f => `${f.url ? `url('${f.url}')` : art(f.k, f.c || DRAW[f.k].c)} center/100% 100% no-repeat`;
  const PH = 'https://placehold.co/480x720/2a2140/8d7bb5?text=Image', IMG = 'display:block;width:100%;height:auto;object-fit:cover;';
  const make = (f, src = PH) => { const s = spec(f), g = fit(s); return `<div class="bio-frame" style="display:grid;"><div style="grid-area:1 / 1;min-width:0;padding:${g.pad};"><img src="${src}" style="${IMG}aspect-ratio:${g.ar};${s.img || ''}"></div><div style="grid-area:1 / 1;background:${back(f)};transform:translate(0,0);opacity:.99;pointer-events:none;"></div></div>`; };

  /* ---------- рамка в готовом коде: узнаётся по устройству, классы в код не уходят ---------- */
  const over = e => { const c = e && e.children; return !!c && c.length === 2 && /grid/.test(B.getCss(e, 'display')) && !!c[0].querySelector('img') && c[0].querySelectorAll('img').length === 1 && /none/.test(B.getCss(c[1], 'pointer-events')) && !c[1].children.length && /url\(/.test(B.getCss(c[1], 'background')) && /%/.test(B.getCss(c[0], 'padding')); };
  const up = e => { for (; e && e.nodeType === 1; e = e.parentElement) if (over(e)) return e; return null; };
  const read = e => { const v = B.getCss(e.children[1], 'background'), m = /jpf-([a-z]+)-([0-9a-f]{6})/.exec(v); return m && DRAW[m[1]] ? { k: m[1], c: '#' + m[2] } : { url: (/url\((['"]?)(.*?)\1\)/.exec(v) || [])[2] || '' }; };
  const dressOne = (e, f) => { const s = spec(f), g = fit(s), [a, b] = e.children, i = a.querySelector('img'); B.setCss(a, 'padding', g.pad); B.setCss(i, 'aspect-ratio', g.ar); B.setCss(i, 'border-radius', s.img ? '50%' : ''); B.setCss(b, 'background', back(f)); e.classList.add('bio-frame'); };

  /* ---------- окно в чужой рамке: прозрачная область вокруг середины ---------- */
  const scan = url => new Promise((ok, no) => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.onerror = () => { const again = new Image(); again.onload = () => no('Сайт с рамкой не даёт её прочитать. Загрузите рамку в медиа Janitor и вставьте ту ссылку'); again.onerror = () => no('Картинка не открылась. Проверьте ссылку'); again.src = url; };
    im.onload = () => {
      const w = Math.min(320, im.naturalWidth), h = Math.round(im.naturalHeight * w / im.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); const D = x.getImageData(0, 0, w, h).data, free = i => D[i * 4 + 3] < 60, mid = (h >> 1) * w + (w >> 1);
      if (!free(mid)) return no('В середине рамки нет прозрачного окна. Нужен PNG или WebP с вырезанной серединой');
      const seen = new Uint8Array(w * h), Q = [mid]; seen[mid] = 1; let l = w, t = h, r = 0, b = 0; while (Q.length) { const i = Q.pop(), a = i % w, y = (i - a) / w; if (a < l) l = a; if (a > r) r = a; if (y < t) t = y; if (y > b) b = y; [[a > 0, i - 1], [a < w - 1, i + 1], [y > 0, i - w], [y < h - 1, i + w]].forEach(([can, j]) => { if (can && !seen[j] && free(j)) { seen[j] = 1; Q.push(j); } }); }
      if (!l || !t || r === w - 1 || b === h - 1) return no('Окно рамки не замкнуто: прозрачность доходит до края картинки'); const z = im.naturalWidth / w; ok({ url, w: im.naturalWidth, h: im.naturalHeight, o: [l * z, t * z, (r + 1) * z, (b + 1) * z] });
    }; im.src = url;
  });

  const cap = (n, i) => `<div style="min-width:0;">${n}<p class="bio-r-ink" style="margin:8px 0 0;text-align:center;font:600 16px/1.3 Lexend,sans-serif;color:#ece8f2;">Name ${i}</p></div>`, grid = (min, x) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${min}px),1fr));gap:18px;margin:0 0 14px;">${x}</div>`;
  const LAY = {
    one: ['Одна картинка', f => `<div style="max-width:340px;margin:0 auto 14px;">${make(f)}</div>`],
    pair: ['Две рядом', f => grid(120, make(f) + make(f))],
    text: ['Картинка и текст', f => `<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;margin:0 0 14px;"><div style="flex:1 1 220px;min-width:0;max-width:340px;margin:0 auto;">${make(f)}</div><div class="bio-r-ink" style="flex:1.3 1 230px;min-width:0;font:400 16px/1.6 Lexend,sans-serif;color:#ece8f2;">Text next to the picture. On a phone it moves below.</div></div>`],
    four: ['Четыре с именами', f => grid(220, [1, 2, 3, 4].map(i => cap(make(f), i)).join(''))]
  };
  const st = { f: { k: 'carved', c: DRAW.carved.c } };
  const at = () => { const d = JP.sel.length === 1 ? JP.sel[0] : null; return d && d.bio !== undefined ? d.bio : -1; }, root = () => JP.tpl(JP.S.html).content;
  const picked = (R = root()) => { const e = R.querySelectorAll('*')[at()]; if (!e) return null; const own = up(e), frs = own ? [own] : e.parentElement ? all(e) : []; return { e, frs, fr: frs[0], img: e.localName === 'img' ? e : e.children.length === 1 && e.firstElementChild.localName === 'img' ? e.firstElementChild : null }; };
  const all = R => [...R.querySelectorAll('div')].filter(over);
  const change = (go, key) => { JP.change(S => { const t = JP.tpl(S.html), keep = go(t.content); if (keep) JP.sel = [{ bio: [...t.content.querySelectorAll('*')].indexOf(keep) }]; S.html = t.innerHTML; }, key); if (!key) JP.emit('state'); };
  const put = (f, key) => { st.f = f; const now = picked(); if (now && (now.fr || now.img && !now.e.closest('.bio-hook'))) change(R => { const x = picked(R); if (x.fr) { x.frs.forEach(q => dressOne(q, f)); return x.e; } const w = document.createElement('div'), P = x.img.parentElement; w.innerHTML = make(f, x.img.getAttribute('src') || PH); const n = w.firstElementChild; (P && P.classList.contains('bio-r-pic') && P.children.length === 1 ? P : x.img).replaceWith(n); const m = P && !R.contains(P) ? B.getCss(P, 'margin') : B.getCss(x.img, 'margin'); if (m) B.setCss(n, 'margin', m); return n.querySelector('img'); }, key); else if (!key) JP.emit('state'); };
  const off = () => change(R => { const q = picked(R); let last = null; q.frs.forEach(x => { const i = x.querySelector('img'), m = B.getCss(x, 'margin'); i.setAttribute('style', `display:block;width:100%;${m ? `margin:${m};` : ''}`); x.replaceWith(i); last = i; }); return R.contains(q.e) ? q.e : last; });
  function body() {
    const h = JP.ui.h, now = picked(), fr = now && now.fr, f = fr ? { ...read(fr) } : st.f, mine = !!f.url, n = all(root()).length;
    const say = fr ? now.frs.length > 1 ? 'Рамка поменяется у всех картинок в выделенном блоке.' : 'Рамка поменяется у выделенной картинки.' : now && now.img ? 'Выберите рамку, и выделенная картинка встанет в неё.' : 'Выберите рамку, потом раскладку. Можно выделить картинку в Bio: рамка наденется на неё.';
    const inp = h('input', { type: 'text', id: 'frameUrl', value: mine ? f.url : '', placeholder: 'https://ella.janitorai.com/…', spellcheck: 'false', autocomplete: 'off' }), take = async () => { const m = /https:\/\/[^\s"'<>()[\]]+/i.exec(inp.value), u = m ? m[0] : ''; if (inp.value.trim() && !u) return JP.toast('Нужна ссылка, которая начинается с https://'); if (!u || u === f.url) return; try { put(await scan(u)); } catch (e) { JP.toast(typeof e === 'string' ? e : 'Картинка не открылась. Проверьте ссылку'); } };
    inp.onchange = take; inp.onpaste = () => setTimeout(take); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } };
    const make2 = !st.f.url && f.url ? null : fr && mine ? null : f, show = make2 || st.f;
    return [h('p', { class: 'hint' }, say), h('div', { class: 'biotiles two2 framed' }, Object.entries(DRAW).map(([k, d]) => JPBioReady.tile(d.n, make({ k, c: f.k === k && f.c || d.c }), () => put({ k, c: f.k === k && f.c || d.c }), !mine && f.k === k, false, undefined, .4))),
      mine ? '' : JP.ui.field({ l: 'Цвет рамки', t: 'color', p: 'c', solid: 1 }, { get: () => f.c, isSet: () => false, reset() {}, set: (x, v) => { if (/^#[0-9a-f]{6}$/i.test(v)) put({ k: f.k, c: v.toLowerCase() }, 'framec'); } }),
      h('div', { class: 'field tall' }, h('label', { for: 'frameUrl' }, 'Своя рамка по ссылке'), inp), h('p', { class: 'hint' }, 'PNG или WebP с прозрачным окном. Окно найдётся само, картинка встанет ровно в него.'),
      fr && n > now.frs.length ? h('button', { class: 'btn full', type: 'button', onclick: () => change(R => { const src = picked(R).fr, a = src.children; all(R).forEach(e => { if (e === src) return; const b = e.children; B.setCss(b[0], 'padding', B.getCss(a[0], 'padding')); ['aspect-ratio', 'border-radius'].forEach(q => B.setCss(b[0].querySelector('img'), q, B.getCss(a[0].querySelector('img'), q))); B.setCss(b[1], 'background', B.getCss(a[1], 'background')); }); return picked(R).e; }) }, 'Такую же рамку всем') : '', fr ? h('button', { class: 'btn full', type: 'button', onclick: off }, 'Убрать рамку') : '',
      h('h4', {}, 'Добавить картинку в рамке'), h('div', { class: 'biotiles two2 framed' }, Object.entries(LAY).map(([k, [t, go]]) => JP.pull(JPBioReady.tile(t, go(show), () => JP.area.add(go(show)), undefined, false, undefined, .42), () => B.mini(go(show)))))];
  }
  window.JPBioFrames = { DRAW, LAY, make, scan, body, art, isFrame: over, of: up, has: () => !!all(root()).length };
})();
