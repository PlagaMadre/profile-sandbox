/* Группа «Кадр»: картинку двигают внутри её рамки и приближают, результат сразу виден в превью.
   Место хранится в object-position, приближение — в transform. Лишнее обрезает блок вокруг, а если он не режет, то clip-path. */
(function () {
  const { UI } = JP, cs = e => JP.doc.defaultView.getComputedStyle(e), T = s => JPLang.t(s), lim = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10;
  const OWN = ['--jp-zoom', 'object-position', 'transform', 'transform-origin', 'clip-path'];
  /* Обрезает ли картинку блок того же размера вокруг неё */
  const clipped = el => { for (let p = el.parentElement; p; p = p.parentElement) { if (p.offsetWidth > el.offsetWidth + 6 || p.offsetHeight > el.offsetHeight + 6) return false; if (/hidden|clip/.test(cs(p).overflowX) && /hidden|clip/.test(cs(p).overflowY)) return true; } return false; };
  JP.groups.frame = c => {
    const { h, field, el, d, peek, api } = c; if (el.localName !== 'img' || JP.pseudo) return null;
    /* Под маской кадр двигают вместе с ней: отдельный сдвиг разошёлся бы с её контуром */
    if (JP.masked && JP.masked(el)) return [h('p', { class: 'hint' }, 'На картинке маска. Двигать и приближать картинку под ней можно в окне маски.'), h('button', { class: 'btn full', type: 'button', onclick: () => JP.editMask(d) }, 'Изменить маску')];
    const fit = field({ l: 'Как вписать', t: 'select', p: 'object-fit', o: [['cover', 'заполнить'], ['contain', 'целиком'], ['fill', 'растянуть']] }, { ...api, set: (f, v) => { api.set(f, v); JP.emit('redraw'); } });
    if (cs(el).objectFit !== 'cover') return [fit, h('p', { class: 'hint' }, 'Чтобы двигать картинку в рамке, выберите «заполнить».')];
    if (!el.naturalWidth) { if (!el.complete) el.addEventListener('load', () => { if (JP.elOf(JP.sel[0] || null) === el) JP.emit('redraw'); }, { once: true }); return [fit, h('p', { class: 'hint' }, 'Картинка ещё не открылась. Когда появится, её можно будет подвинуть.')]; }
    const bw = el.offsetWidth, bh = el.offsetHeight; if (!bw || !bh) return [fit];
    const now = cs(el), own = () => (peek() && JP.S.visual[UI.scope][peek()]) || {}, mark = parseFloat(now.getPropertyValue('--jp-zoom')) || 0, busy = !mark && now.transform !== 'none' || now.animationName !== 'none';
    const pos = now.objectPosition.split(' ').map(x => (/%/.test(x) ? parseFloat(x) : 50)); let X = lim(pos[0], 0, 100), Y = lim(pos[1] === undefined ? 50 : pos[1], 0, 100), Z = busy ? 1 : lim(mark || 1, 1, 4);
    const nw = el.naturalWidth, nh = el.naturalHeight, src = el.currentSrc || el.src, pic = () => h('img', { src, alt: '', draggable: false, referrerpolicy: 'no-referrer' });
    const dim = pic(), lit = pic(), win = h('div', { class: 'frwin' }, lit), box = h('div', { class: 'frbox', tabindex: '0', role: 'group', 'aria-label': 'Подвиньте картинку мышью или стрелками' }, dim, win), say = h('p', { class: 'hint frsay' });
    let fw = 0, fh = 0, W = 0, H = 0;
    const draw = () => {
      const sw = box.clientWidth; if (!sw) return; fw = Math.min(sw * .72, 170 * bw / bh); fh = fw * bh / bw; const sh = Math.max(110, fh + 44), k = Math.max(fw / nw, fh / nh) * Z; W = nw * k; H = nh * k; box.style.height = sh + 'px';
      const L = (sw - fw) / 2, t = (sh - fh) / 2, x = (fw - W) * X / 100, y = (fh - H) * Y / 100; Object.assign(win.style, { left: L + 'px', top: t + 'px', width: fw + 'px', height: fh + 'px' });
      [[dim, L + x, t + y], [lit, x, y]].forEach(([i, a, b]) => Object.assign(i.style, { left: a + 'px', top: b + 'px', width: W + 'px', height: H + 'px' }));
      const tight = W - fw < 1 && H - fh < 1, small = !/^data:/.test(src) && W / fw * bw > nw * 1.25;
      say.textContent = tight ? T(busy ? 'Картинка совпадает с рамкой, двигать нечего.' : 'Картинка совпадает с рамкой. Приблизьте её, и появится что двигать.') : `${T('Видно картинки:')} ${Math.round(fw * fh / W / H * 100)}%` + (small ? '. ' + T('Она мельче рамки и будет размытой.') : '');
    };
    const save = key => {
      JP.snap(key); const x = r1(X), y = r1(Y), o = { 'object-position': `${x}% ${y}%` }, cut = 100 - 100 / Z, s = JP.targetSel(d), e = JP.elOf(d) || el;
      if (!busy) Object.assign(o, Z > 1 ? { '--jp-zoom': String(Z), transform: `scale(${Z})`, 'transform-origin': `${x}% ${y}%`, 'clip-path': clipped(e) ? '' : `inset(${r1(cut * y / 100)}% ${r1(cut * (100 - x) / 100)}% ${r1(cut * (100 - y) / 100)}% ${r1(cut * x / 100)}%)` } : mark || own()['--jp-zoom'] ? (UI.scope === 'base' ? { '--jp-zoom': '', transform: '', 'transform-origin': '', 'clip-path': '' } : { '--jp-zoom': '1', transform: 'none', 'transform-origin': '', 'clip-path': 'none' }) : {});
      JP.put(s, o);
      /* Раскрытую картинку галереи показывают целиком, поэтому там кадр снимается */
      if (!JP.state && e.closest('details.bio-shot')) JP.put('.bio-shot[open] ' + JP.baseSel(d), Z > 1 ? { transform: 'none', 'object-fit': 'contain' } : { transform: '', 'object-fit': '' });
      JP.refresh(); draw();
    };
    const move = (dx, dy, key) => { if (W - fw > .5) X = lim(X - dx / (W - fw) * 100, 0, 100); if (H - fh > .5) Y = lim(Y - dy / (H - fh) * 100, 0, 100); save(key); };
    box.onpointerdown = e => { if (e.button) return; e.preventDefault(); box.focus({ preventScroll: true }); box.setPointerCapture(e.pointerId); box.classList.add('on'); const key = 'frame' + Date.now(); let a = e.clientX, b = e.clientY; box.onpointermove = v => { const dx = v.clientX - a, dy = v.clientY - b; if (!dx && !dy) return; a = v.clientX; b = v.clientY; move(dx, dy, key); }; box.onpointerup = box.onpointercancel = () => { box.onpointermove = box.onpointerup = box.onpointercancel = null; box.classList.remove('on'); }; };
    box.onkeydown = e => { const q = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!q || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); const n = e.shiftKey ? 10 : 2; move(q[0] * n, q[1] * n, 'framekey'); };
    const zoom = !busy && field({ l: 'Масштаб, %', t: 'range', min: 100, max: 400, step: 5, u: '', p: 'transform' }, { get: () => Math.round(Z * 100), isSet: () => own()['--jp-zoom'] !== undefined && Z > 1, reset: () => { Z = 1; save(); }, set: (f, v) => { Z = lim((+v || 100) / 100, 1, 4); save('framez'); } });
    let last = 0; new ResizeObserver(() => { if (box.clientWidth !== last) { last = box.clientWidth; requestAnimationFrame(draw); } }).observe(box);
    return [h('p', { class: 'hint' }, 'Тяните картинку: яркая часть попадёт в рамку, бледная обрежется.'), box, say, zoom, fit, h('button', { class: 'btn full', onclick: () => { JP.snap(); JP.put(JP.targetSel(d), Object.fromEntries(OWN.filter(p => !busy || p === 'object-position').map(p => [p, '']))); JP.put('.bio-shot[open] ' + JP.baseSel(d), { transform: '', 'object-fit': '' }); JP.refresh(); JP.emit('redraw'); } }, 'Вернуть кадр как был')];
  };
})();
