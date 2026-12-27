/* Картинка в рамке для Bio бота. Рамка лежит второй ячейкой той же сетки поверх картинки, картинка видна в её окне.
   Рамки нарисованы здесь же, SVG в фоне. Свою рамку можно поставить ссылкой: окно в ней песочница находит сама. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, n1 = v => +v.toFixed(1);
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const p = (d, at) => `<path d="${d}" ${at}/>`, use = (id, t) => `<use href="#${id}" transform="${t}"/>`, line = (c, w, more = '') => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${more}`, beads = (c, w, step) => line(c, w, ` stroke-dasharray="0 ${step}"`);
  /* Рисуется левая половина, правая это её отражение */
  const both = (w, x, id = 'h') => `<g id="${id}">${x}</g>${use(id, `translate(${w}) scale(-1 1)`)}`;
  /* Металл: свет перекатывается по рамке полосами, у каждой линии есть тёмный край и блик, поэтому резьба выглядит выпуклой */
  const LEAF = 'M0 0C-7-3-13-7-13-15C-10-13-9-15-11-21C-6-19-5-23-6-29C-1-27 1-31 0-39C7-33 9-28 8-23C12-21 12-15 9-12C11-7 6-2 0 0Z', PETAL = 'M0 0C-8-3-9-13-3-16Q0-14 3-16C9-13 8-3 0 0Z';
  const kit = ({ c, hi, lo, dk }) => {
    const M = 'url(#m)', D = 'url(#d)', stops = (...x) => x.map(([o, v]) => `<stop offset="${o}" stop-color="${v}"/>`).join('');
    const defs = `<defs><linearGradient id="m" gradientUnits="userSpaceOnUse" x2="46" y2="70" spreadMethod="reflect">${stops([0, hi], [.4, c], [1, lo])}</linearGradient><linearGradient id="d" gradientUnits="userSpaceOnUse" x2="90" y2="140" spreadMethod="reflect">${stops([0, lo], [1, dk])}</linearGradient><g id="l">${p(LEAF, `fill="${M}" stroke="${dk}" stroke-width="1.4"`)}${p('M0-2C-1-14 1-24 0-34M-1-9L-8-14M0-16L-6-21M1-10L7-14M1-18L6-23', line(dk, .9))}</g><g id="r"><circle r="15" fill="${dk}"/>${[0, 72, 144, 216, 288].map(a => p(PETAL, `fill="${c}" stroke="${dk}" transform="rotate(${a})"`)).join('')}${[36, 108, 180, 252, 324].map(a => p(PETAL, `fill="${hi}" stroke="${lo}" transform="rotate(${a}) scale(.62)"`)).join('')}<circle r="3.4" fill="${lo}" stroke="${hi}"/></g></defs>`;
    const up = (d, w) => p(d, line(dk, w + 2.6)) + p(d, line(M, w)) + p(d, line(hi, n1(w * .2)) + ` transform="translate(${n1(-w * .16)} ${n1(-w * .2)})"`);
    const L = (x, y, a, z = 1) => use('l', `translate(${x} ${y}) rotate(${a}) scale(${z})`), R = (x, y, z = 1) => use('r', `translate(${x} ${y}) scale(${z})`), pearl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${M}" stroke="${dk}"/><circle cx="${n1(x - r * .3)}" cy="${n1(y - r * .35)}" r="${n1(r * .3)}" fill="#fff" fill-opacity=".7"/>`;
    return { M, D, defs, up, L, R, pearl };
  };
  const box = (x, y, w, h) => `M${x} ${y}H${300 - x}V${h}H${x}Z`.replace(/V.*H/, `V${y + h}H`);
  /* w, h: размер рисунка; o: окно [слева, сверху, справа, снизу]; img: правка самой картинки */
  const DRAW = {
    carved: { n: 'Резная', w: 300, h: 430, o: [58, 72, 242, 358], c: '#8d939b', d: o => {
      const { c, hi, lo, dk } = o, { M, D, defs, up, L, R, pearl } = kit(o);
      const arm = up('M4 6C14-12 34-18 47-7C54 1 48 12 39 9C33 6 36-1 41 1', 5) + up('M47-7C58-17 74-12 80 0C83 9 74 14 71 7', 3.6) + L(24, -9, -18, .62) + L(60, -11, 24, .52) + L(80, 2, 96, .5) + pearl(56, 6, 3);
      const corner = `<g id="k">${arm}</g><use href="#k" transform="matrix(0 1 1 0 0 0)"/>` + L(4, 4, -45, 1.12) + L(2, 6, -84, .66) + L(6, 2, -6, .66) + pearl(9, 9, 7.5);
      const top = up('M4 20C22 24 40 14 42-3C42-15 28-17 26-7C25-1 32 1 34-4', 4.6) + up('M42 0C54 8 66 4 70-2', 3) + L(40, -6, 34, .6) + L(54, 5, 70, .52);
      return defs + p('M12 26H288V404H12ZM58 72V358H242V72Z', `fill="${D}" fill-rule="evenodd"`) + p(box(15, 29, 0, 372), line(dk, 9)) + p(box(15, 29, 0, 372), line(M, 6)) + p(box(13.5, 27.5, 0, 375), line(hi, 1)) + p(box(30, 44, 0, 342), line(lo, 13)) + p(box(27, 41, 0, 348), line(c, 1)) + p(box(41, 55, 0, 320), line(dk, 7)) + p(box(41, 55, 0, 320), beads(hi, 4.4, 7.05)) + p(box(52, 66, 0, 298), line(dk, 13)) + p(box(52, 66, 0, 298), line(M, 9)) + p(box(49.5, 63.5, 0, 303), line(hi, 1.2))
        + `<g id="q">${both(300, `<g transform="translate(24 38)">${corner}</g>` + `<g transform="translate(24 215)">${up('M0-34C-14-24-14-8 0 0C-14 8-14 24 0 34', 4)}${L(0, -30, 0, .62)}${L(0, 30, 180, .62)}${pearl(0, 0, 6)}</g>`)}</g>`
        + `<g id="t">${both(300, `<g transform="translate(150 30)">${top.replace(/id="k"/g, '')}</g>`, 'tb')}${[-66, -44, -22, 22, 44, 66, 0].map(a => L(150, 42, a, a ? .92 - Math.abs(a) * .003 : 1.02)).join('')}${pearl(150, 42, 7.5)}</g>` + `<use href="#t" transform="translate(0 430) scale(1 -1)"/>`
        + `<g transform="translate(0 430) scale(1 -1)">${both(300, `<g transform="translate(24 38)">${`<use href="#k"/><use href="#k" transform="matrix(0 1 1 0 0 0)"/>` + L(4, 4, -45, 1.12) + L(2, 6, -84, .66) + L(6, 2, -6, .66) + pearl(9, 9, 7.5)}</g>`, 'cb')}</g>`; } },
    bloom: { n: 'Цветочная', w: 300, h: 400, o: [56, 56, 244, 344], c: '#8d939b', d: o => {
      const { hi, lo, dk, c } = o, { M, D, defs, up, L, R, pearl } = kit(o);
      const half = up('M34 34C56 14 76 44 98 28S132 18 150 28', 3) + up('M34 34C12 56 46 78 28 102S20 150 32 172S26 196 27 201', 3)
        + [[62, 25, -62, .7], [72, 34, 150, .66], [92, 32, 200, .56], [114, 22, -30, .66], [128, 22, 160, .6], [25, 66, -28, .7], [36, 78, 118, .66], [27, 106, -70, .6], [23, 140, -20, .66], [32, 160, 120, .6], [27, 186, -60, .6], [52, 50, 135, .8]].map(x => L(...x)).join('') + L(34, 20, -20, .8) + L(20, 34, -70, .8) + [[58, 20], [24, 62], [84, 38], [40, 92], [20, 124], [36, 148]].map(([x, y]) => pearl(x, y, 3)).join('') + R(98, 27, .82) + R(28, 112, .82) + R(50, 24, .74) + R(24, 50, .74) + R(32, 32, 1.35);
      return defs + p('M3 3H297V397H3ZM56 56V344H244V56Z', `fill="${D}" fill-rule="evenodd"`) + p(box(6, 6, 0, 388), line(dk, 9)) + p(box(6, 6, 0, 388), line(M, 6)) + p(box(4.5, 4.5, 0, 391), line(hi, 1)) + p(box(12, 12, 0, 376), line(c, 1)) + p(box(51, 51, 0, 298), line(dk, 12)) + p(box(51, 51, 0, 298), line(M, 8)) + p(box(48.5, 48.5, 0, 303), line(hi, 1.2)) + p(box(43, 43, 0, 314), beads(hi, 2.6, 6.02))
        + `<g id="t">${both(300, half)}${R(150, 27, 1.15)}</g><use href="#t" transform="translate(0 400) scale(1 -1)"/>` + R(27, 200, 1.1) + R(273, 200, 1.1); } },
    arch: { n: 'Готическая арка', w: 300, h: 450, o: [58, 74, 242, 404], c: '#8d939b', img: 'clip-path:polygon(50% 0,64% 6%,78% 15%,89% 26%,97% 38%,100% 48%,100% 100%,0 100%,0 48%,3% 38%,11% 26%,22% 15%,36% 6%);', d: o => {
      const { c, hi, lo, dk } = o, { M, D, defs, up, L, pearl } = kit(o), A = 'M151 72C102 100 56 152 56 222V404', A2 = 'M151 58C94 90 46 146 46 220V404', A3 = 'M151 42C84 78 36 138 36 218V404';
      const spire = (x, y, w, b) => p(`M${x} ${y}L${x + w} ${b}H${x - w}Z`, `fill="${M}" stroke="${dk}" stroke-width="1.4"`) + p(`M${x} ${y}L${x + w} ${b}H${x}Z`, `fill="${dk}" fill-opacity=".45"`) + [.4, .62, .84].map(t => { const Y = n1(y + (b - y) * t), W = n1(w * t); return pearl(x - W, Y, 2.2) + pearl(x + W, Y, 2.2); }).join('') + p(`M${x} ${y - 11}L${x + 4} ${y - 4}L${x} ${y + 3}L${x - 4} ${y - 4}Z`, `fill="${hi}" stroke="${dk}"`);
      const col = (x, w, a, b) => `<rect x="${x}" y="${a}" width="${w}" height="${b - a}" fill="${lo}" stroke="${dk}"/>` + p(`M${n1(x + w * .36)} ${a}V${b}`, line(c, n1(w * .42))) + p(`M${n1(x + w * .3)} ${a}V${b}`, line(hi, n1(w * .14)));
      const eye = `<g transform="translate(66 104)"><circle r="17" fill="${dk}"/>${up('M0-15A15 15 0 1 0 .1-15', 3)}${[0, 90, 180, 270].map(a => `<circle r="4.4" cy="-6" transform="rotate(${a})" fill="none" stroke="${M}" stroke-width="2"/>`).join('')}${pearl(0, 0, 2.6)}</g>`;
      return defs + both(300, p('M151 20L118 62H30V404H56V222C56 152 102 100 151 72Z', `fill="${D}"`) + p('M151 22L119 63H30', line(dk, 7)) + p('M151 22L119 63H30', line(M, 4.4)) + [[139, 36], [128, 50]].map(([x, y]) => L(x, y, -46, .42)).join('')
        + eye + up('M92 78C102 70 114 76 108 84C104 89 98 85 101 81M40 78V92M104 66V72', 2.4) + p(A3, line(dk, 9)) + p(A3, line(M, 6)) + p(A2, line(dk, 10)) + p(A2, beads(hi, 5, 8.2)) + p(A, line(dk, 9)) + p(A, line(M, 6)) + p('M151 70C101 98 54 151 54 222V404', line(hi, 1))
        + col(22, 9, 96, 404) + col(7, 14, 78, 404) + spire(14, 24, 10, 72) + spire(27, 58, 6, 92) + `<path d="M2 71H26V79H2ZM18 91H35V97H18ZM3 238H24V245H3Z" fill="${M}" stroke="${dk}"/>` + `<path d="M2 398H60V406H2Z" fill="${M}" stroke="${dk}"/>`
        + `<path d="M4 406H151V432H4Z" fill="${D}"/>` + [24, 50, 76, 102, 128].map(x => up(`M${x - 9} 430V420A9 9 0 0 1 ${x + 9} 420V430`, 2.2)).join('') + `<path d="M56 401H151V407H56ZM1 431H151V446H1Z" fill="${M}"/>` + p('M151 432H1.5V446H151M56 402H151', line(dk, 1.2)) + p('M151 434.5H4', line(hi, 1)))
        + pearl(150, 419, 7) + spire(150, 14, 9, 46) + `<path d="M150 42L161 54L150 66L139 54Z" fill="${M}" stroke="${dk}" stroke-width="1.6"/>` + pearl(150, 54, 4); } },
    oval: { n: 'Медальон', w: 300, h: 400, o: [52, 62, 248, 346], c: '#c9a35a', img: 'border-radius:50%;', d: o => {
      const { c, hi, lo, dk } = o, { M, defs, up, L, R, pearl } = kit(o), ring = (r, at) => `<ellipse cx="150" cy="204" rx="${98 + r}" ry="${142 + r}" ${at}/>`, W = [];
      for (let a = 20; a < 168; a += 12.4) { const t = a * Math.PI / 180, x = n1(150 - 117 * Math.sin(t)), y = n1(204 - 161 * Math.cos(t)); W.push(L(x, y, Math.round(48 - a), .72), L(x, y, Math.round(-44 - a), .6), pearl(n1(150 - 129 * Math.sin(t + .11)), n1(204 - 173 * Math.cos(t + .11)), 2.6)); }
      return defs + both(300, W.join('')) + ring(12, line(dk, 27)) + ring(20, line(M, 7)) + ring(22, line(hi, 1)) + ring(11.5, beads(hi, 5, 8.07)) + ring(3, line(M, 7)) + ring(5, line(hi, 1.1)) + ring(-.5, line(dk, 1.4))
        + both(300, up('M150 40C140 12 104 4 100 24C98 42 132 44 150 40', 6) + up('M146 44C134 54 124 54 114 74M147 46C142 60 138 66 138 82', 4.6) + L(104, 20, -50, .6) + L(112, 38, 214, .5), 'b') + pearl(150, 41, 9)
        + `<g transform="translate(150 366)">${L(-14, 0, -96, 1.05)}${L(14, 0, 96, 1.05)}${L(-10, 6, -136, .8)}${L(10, 6, 136, .8)}${R(-20, -2, .8)}${R(20, -2, .8)}${R(0, 4, 1.25)}</g>`; } }
  };
  const enc = s => s.replace(/[%#"()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/> </g, '><'), memo = {};
  const art = (k, c, m = k + c + (DRAW[k].vary ? DRAW[k].vary() : '')) => memo[m] || (memo[m] = `url('data:image/svg+xml,${enc(`<svg xmlns="http://www.w3.org/2000/svg" id="jpf-${k}-${c.slice(1)}" viewBox="0 0 ${DRAW[k].w} ${DRAW[k].h}" preserveAspectRatio="none">${DRAW[k].d({ c, hi: mix(c, '#ffffff', .45), lo: mix(c, '#000000', .52), dk: mix(c, '#000000', .84) })}</svg>`)}')`);
  /* Картинка чуть заходит под рамку, чтобы по краю окна не светилась щель */
  /* gap: зазор в процентах ширины рамки, ноль вплотную, меньше нуля картинка заходит под рамку */
  const fit = ({ w, h, o, g = 0 }, gap = 0) => { const u = w * (.008 - (gap + g) / 100), [l, t, r, b] = [Math.max(0, o[0] - u), Math.max(0, o[1] - u), Math.min(w, o[2] + u), Math.min(h, o[3] + u)], pc = v => +(v / w * 100).toFixed(2); return { pad: `${pc(t)}% ${pc(w - r)}% ${pc(h - b)}% ${pc(l)}%`, ar: `${Math.round(r - l)}/${Math.round(b - t)}` }; };
  /* f: { k, c } своя нарисованная или { url, w, h, o } по ссылке */
  const spec = f => f.url ? { ...f, img: '' } : DRAW[f.k], back = f => `${f.url ? `url('${f.url}')` : art(f.k, f.c || DRAW[f.k].c)} center/100% 100% no-repeat`;
  const PH = 'https://placehold.co/480x720/2a2140/8d7bb5?text=Image', IMG = 'display:block;width:100%;height:auto;object-fit:cover;';
  /* Картинка в простой рамке из линии: сайт скругляет каждую картинку и ставит под ней строку, поэтому она лежит внахлёст внутри обрезающей клетки */
  const snug = (x, r = '') => `<div style="display:grid;overflow:hidden;${r ? `border-radius:${r};` : ''}"><div style="display:grid;margin:-3px;">${x}</div></div>`;
  const make = (f, src = PH) => { const s = spec(f), g = fit(s, f.gap); return `<div class="bio-frame" style="display:grid;"><div style="grid-area:1 / 1;display:grid;min-width:0;padding:${g.pad};"><img src="${src}" style="${IMG}aspect-ratio:${g.ar};${s.img || ''}"></div><div style="grid-area:1 / 1;background:${back(f)};transform:translate(0,0);opacity:.99;pointer-events:none;"></div></div>`; };

  /* ---------- рамка в готовом коде: узнаётся по устройству, классы в код не уходят ---------- */
  const over = e => { const c = e && e.children; return !!c && c.length === 2 && /grid/.test(B.getCss(e, 'display')) && !!c[0].querySelector('img') && c[0].querySelectorAll('img').length === 1 && /none/.test(B.getCss(c[1], 'pointer-events')) && !c[1].children.length && /url\(/.test(B.getCss(c[1], 'background')) && /%/.test(B.getCss(c[0], 'padding')); };
  const up = e => { for (; e && e.nodeType === 1; e = e.parentElement) if (over(e)) return e; return null; };
  const read = e => { const v = B.getCss(e.children[1], 'background'), m = /jpf-([a-z]+)-([0-9a-f]{6})/.exec(v); return m && DRAW[m[1]] ? { k: m[1], c: '#' + m[2] } : { url: (/url\((['"]?)(.*?)\1\)/.exec(v) || [])[2] || '' }; };
  const dressOne = (e, f) => { const s = spec(f), g = fit(s, f.gap), [a, b] = e.children, i = a.querySelector('img'); B.setCss(a, 'padding', g.pad); B.setCss(i, 'aspect-ratio', g.ar); ['border-radius', 'clip-path'].forEach(q => B.setCss(i, q, (B.decls(s.img || '').find(x => x[0] === q) || [])[1] || '')); B.setCss(b, 'background', back(f)); e.classList.add('bio-frame'); };

  /* ---------- зазор между картинкой и рамкой ---------- */
  const PAD4 = v => { const x = (v || '').split(/\s+/).map(parseFloat); return [x[0], x[1] ?? x[0], x[2] ?? x[0], x[3] ?? x[1] ?? x[0]].map(q => q || 0); }, first = {};
  /* Нарисованная рамка: сдвигаются все четыре отступа, пропорции окна пересчитываются из них же */
  const gapOf = e => { const f = read(e), l = PAD4(B.getCss(e.children[0], 'padding'))[3], z = f.k ? PAD4(fit(DRAW[f.k]).pad)[3] : (first[f.url] ??= l); return Math.round((l - z) * 2) / 2; };
  const gapTo = (e, v) => { const [a] = e.children, i = a.querySelector('img'), P = PAD4(B.getCss(a, 'padding')), d = Math.max(v - gapOf(e), -Math.min(...P)), [x, y] = (B.getCss(i, 'aspect-ratio') || '1/1').split('/').map(parseFloat), w = 100 - P[1] - P[3], h = w * (y || 1) / (x || 1); if (!d || w - 2 * d < 10 || h - 2 * d < 10) return; B.setCss(a, 'padding', P.map(q => +(q + d).toFixed(2) + '%').join(' ')); B.setCss(i, 'aspect-ratio', `${Math.round((w - 2 * d) * 10)}/${Math.round((h - 2 * d) * 10)}`); };
  /* Простая рамка из линии вокруг одной картинки: сама картинка или блок над ней */
  const lined = i => { if (!i || i.localName !== 'img') return null; const has = e => /\d/.test(B.getCss(e, 'border') || B.getCss(e, 'border-width') || ''); if (has(i)) return i; for (let e = i.parentElement, n = 0; e && e.nodeType === 1 && n < 3 && e.children.length === 1 && !e.textContent.trim(); e = e.parentElement, n++) if (has(e)) return e; return null; };
  const airOf = e => +((/(\d+(?:\.\d+)?)px/.exec(B.getCss(e, 'padding') || '') || [])[1] || 0);
  const airTo = (e, i, v) => { B.setCss(e, 'padding', v ? v + 'px' : ''); if (e === i) return; const R = B.getCss(e, 'border-radius'), r = R && (/%/.test(R) ? R : R.replace(/([\d.]+)px/g, (m, n) => Math.max(0, n - 1 - v) + 'px')); let c = i.parentElement; if (!/-3px/.test(B.getCss(c, 'margin') || '')) { const t = document.createElement('div'); t.innerHTML = snug('<b></b>'); let n = t.firstElementChild; if (i.closest('p')) { [n, n.firstElementChild].forEach(q => { const s = document.createElement('span'); s.setAttribute('style', q.getAttribute('style')); s.append(...q.childNodes); if (q === n) n = s; else q.replaceWith(s); }); } i.replaceWith(n); n.querySelector('b').replaceWith(i); c = i.parentElement; } B.setCss(i, 'border-radius', ''); if (c.parentElement !== e) B.setCss(c.parentElement, 'border-radius', r || ''); };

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

  const at = () => { const d = JP.sel.length === 1 ? JP.sel[0] : null; return d && d.bio !== undefined ? d.bio : -1; }, root = () => JP.tpl(JP.S.html).content;
  const picked = (R = root()) => { const e = R.querySelectorAll('*')[at()]; if (!e) return null; const own = up(e), frs = own ? [own] : e.parentElement ? all(e) : []; return { e, frs, fr: frs[0], img: e.localName === 'img' ? e : e.children.length === 1 && e.firstElementChild.localName === 'img' ? e.firstElementChild : null }; };
  const all = R => [...R.querySelectorAll('div,span')].filter(over);
  const change = (go, key) => { JP.change(S => { const t = JP.tpl(S.html), keep = go(t.content); if (keep) JP.sel = [{ bio: [...t.content.querySelectorAll('*')].indexOf(keep) }]; S.html = t.innerHTML; }, key); if (!key) JP.emit('state'); };
  const put = (f, key) => { const now = picked(); if (now && (now.fr || now.img && !now.e.closest('.bio-hook'))) change(R => { const x = picked(R); if (x.fr) { x.frs.forEach(q => dressOne(q, f)); return x.e; } const w = document.createElement('div'), P = x.img.parentElement; w.innerHTML = make(f, x.img.getAttribute('src') || PH); let n = w.firstElementChild; (P && P.classList.contains('bio-r-pic') && P.children.length === 1 ? P : x.img).replaceWith(n); if (n.closest('p')) [n, ...n.querySelectorAll('div')].forEach(q => { const s = document.createElement('span'); [...q.attributes].forEach(a => s.setAttribute(a.name, a.value)); s.append(...q.childNodes); q.replaceWith(s); if (q === n) n = s; }); const m = P && !R.contains(P) ? B.getCss(P, 'margin') : B.getCss(x.img, 'margin'); if (m) B.setCss(n, 'margin', m); return n.querySelector('img'); }, key); else if (!key) JP.emit('state'); };
  const off = () => change(R => { const q = picked(R); let last = null; q.frs.forEach(x => { const i = x.querySelector('img'), m = B.getCss(x, 'margin'); i.setAttribute('style', `display:block;width:100%;${m ? `margin:${m};` : ''}`); x.replaceWith(i); last = i; }); return R.contains(q.e) ? q.e : last; });
  /* «Свойства» картинки: рамки лежат в наборах «Стиля», здесь её меняют, снимают или повторяют у остальных */
  const same = () => change(R => { const src = picked(R).fr, a = src.children; all(R).forEach(e => { if (e === src) return; const b = e.children; B.setCss(b[0], 'padding', B.getCss(a[0], 'padding')); ['aspect-ratio', 'border-radius', 'clip-path'].forEach(q => B.setCss(b[0].querySelector('img'), q, B.getCss(a[0].querySelector('img'), q))); B.setCss(b[1], 'background', B.getCss(a[1], 'background')); }); return picked(R).e; });
  const props = h => {
    const now = picked(), fr = now && now.fr, f = fr ? read(fr) : {}, b = (t, go) => h('button', { class: 'btn full', type: 'button', onclick: go }, t), inp = h('input', { type: 'text', id: 'frameUrl', value: f.url || '', placeholder: 'https://ella.janitorai.com/…', spellcheck: 'false', autocomplete: 'off' });
    const take = async () => { const m = /https:\/\/[^\s"'<>()[\]]+/i.exec(inp.value), u = m ? m[0] : ''; if (inp.value.trim() && !u) return JP.toast('Нужна ссылка, которая начинается с https://'); if (!u || u === f.url) return; try { put(await scan(u)); } catch (e) { JP.toast(typeof e === 'string' ? e : 'Картинка не открылась. Проверьте ссылку'); } };
    inp.onchange = take; inp.onpaste = () => setTimeout(take); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } };
    const line = !fr && now && lined(now.img), gap = (min, max, step, get, set) => JP.ui.field({ l: `Зазор до рамки, ${fr ? '%' : 'px'}`, t: 'range', p: 'framegap', min, max, step, u: '', title: fr ? 'Ноль: картинка вплотную к рамке. Меньше нуля: край уходит под рамку, больше: между ними видно страницу.' : 'Ноль: картинка вплотную к линии. Чем больше, тем дальше линия от картинки.' }, { get: () => String(get), isSet: () => false, reset() {}, set: (x, v) => Number.isFinite(+v) && change(set(Math.min(max, Math.max(min, +v))), 'framegap') });
    return [b(fr ? 'Другая рамка' : 'Рамка картинки', () => JPBioStyle.pics()),
      fr ? gap(-4, 12, .5, gapOf(fr), v => R => { const q = picked(R); q.frs.forEach(x => gapTo(x, v)); return q.e; }) : line && gap(0, 24, 1, airOf(line), v => R => { const q = picked(R), l = lined(q.img); if (l) airTo(l, q.img, v); return q.img; }),
      f.k && !DRAW[f.k].set && JP.ui.field({ l: 'Цвет рамки', t: 'color', p: 'c', solid: 1 }, { get: () => f.c, isSet: () => false, reset() {}, set: (x, v) => { if (/^#[0-9a-f]{6}$/i.test(v)) put({ k: f.k, c: v.toLowerCase(), gap: gapOf(fr) }, 'framec'); } }),
      fr && all(root()).length > now.frs.length && b('Такую же рамку всем', same), fr && b('Убрать рамку', off),
      h('div', { class: 'field tall' }, h('label', { for: 'frameUrl', title: 'PNG или WebP с прозрачным окном. Окно найдётся само, картинка встанет ровно в него.' }, 'Своя рамка по ссылке'), inp)];
  };
  window.JPBioFrames = { picked, change, put, DRAW, LAY, make, snug, art, gapOf, gapTo, lined, airOf, airTo, props, isFrame: over, of: up };
})();
