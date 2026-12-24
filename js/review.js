/* Сам смотрит, читается ли текст и помещается ли профиль на телефоне. Замечания попадают во вкладку «Проверка». */
(function () {
  const { UI } = JP, read = JPFlat.read; JP.review = [];
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (c, b) => { const a = c.a === undefined ? 1 : c.a; return { r: c.r * a + b.r * (1 - a), g: c.g * a + b.g * (1 - a), b: c.b * a + b.b * (1 - a), a: 1 }; };

  /* Цвета, на которых стоит текст. null — под ним картинка или отдельный слой, судить нельзя */
  /* Слои, которые лежат под текстом или над ним отдельно от его блоков: обои, накладки, картинки */
  const seen = c => c.display !== 'none' && c.visibility === 'visible' && +c.opacity > .02, paint = c => c.backgroundImage !== 'none' || !/, 0\)$|transparent/.test(c.backgroundColor), off = c => /absolute|fixed/.test(c.position);
  function layers(d, W) {
    const out = [], all = { left: -1e6, top: -1e6, right: 1e6, bottom: 1e6 };
    d.body.querySelectorAll('*').forEach(e => {
      const c = W.getComputedStyle(e); if (off(c) && seen(c) && (paint(c) || /^(img|video|svg|canvas)$/.test(e.localName))) out.push([e, e.getBoundingClientRect(), false]);
      ['::before', '::after'].forEach(p => { const q = W.getComputedStyle(e, p); if (!/^(none|normal)$/.test(q.content) && off(q) && seen(q) && paint(q)) out.push([e, q.position === 'fixed' ? all : e.getBoundingClientRect(), true]); });
    });
    return out;
  }
  const covered = (L, t, box) => { const r = t.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return L.some(([e, b, own]) => box.contains(e) && (own || !e.contains(t)) && b.left <= x && b.right >= x && b.top <= y && b.bottom >= y); };
  function under(e, W, LAY) {
    const L = [], me = e;
    for (; e && e.localName !== 'html'; e = e.parentElement) {
      const c = W.getComputedStyle(e); if (+c.opacity < 1 || c.mixBlendMode !== 'normal' || c.filter !== 'none' || c.backdropFilter && c.backdropFilter !== 'none') return null;
      const g = c.backgroundImage, base = read(c.backgroundColor) || { r: 0, g: 0, b: 0, a: 0 }; if (/url\(/.test(g)) return null;
      const stops = g === 'none' ? [] : (g.match(/rgba?\([^)]*\)/g) || []).map(read).filter(Boolean); if (g !== 'none' && !stops.length) return null;
      L.push([stops, base]); const solid = base.a === undefined || base.a >= .98 || stops.length && stops.every(s => s.a === undefined || s.a >= .98);
      if (solid) { if (covered(LAY, me, e)) return null; let B = null; L.reverse().forEach(([s, b]) => { const from = B || [b]; let n = B ? from.map(x => mix(b, x)) : from; if (s.length) n = n.flatMap(x => s.map(y => mix(y, x))).slice(0, 12); B = n; }); return B; }
      if (c.position === 'absolute' || c.position === 'fixed') return null;
    }
    return null;
  }
  function faint(d) {
    const W = d.defaultView, out = [], done = new Set(), LAY = layers(d, W);
    ['#jp-bio', '.profile-uc-background-flex', '.pp-cc-wrapper'].map(s => d.querySelector(s)).filter(Boolean).forEach(root => {
      const w = d.createTreeWalker(root, 4); let n = 0;
      while (w.nextNode() && n++ < 900) {
        const me = w.currentNode.parentElement, t = w.currentNode.data.trim(); if (!/[\p{L}\d]/u.test(t) || done.has(me) || /^(style|script)$/.test(me.localName)) continue; done.add(me);
        if (!me.getClientRects().length || me.checkVisibility && !me.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const c = W.getComputedStyle(me), ink = read(c.webkitTextFillColor || c.color); if (!ink || ink.a !== undefined && ink.a < .05 || c.textShadow !== 'none' || !parseFloat(c.fontSize) || /text/.test(c.webkitBackgroundClip || '')) continue;
        const B = under(me, W, LAY); if (!B) continue; const px = parseFloat(c.fontSize), big = px >= 24 || px >= 18.5 && +c.fontWeight >= 700;
        if (Math.max(...B.map(b => ratio(mix(ink, b), b))) < (big ? 2.2 : 3)) out.push([me, t]);
      }
    });
    return out;
  }
  const show = e => () => { const x = JP.descOf(e); if (!x || !JP.elOf(x)) return; if (UI.mode !== 'edit') document.querySelector('#modes [data-mode=edit]').click(); JP.select(x); setTimeout(() => { const q = JP.elOf(x); /* липкая колонка удлиняет страницу уже во время прокрутки, поэтому не один раз */ for (let i = 0; q && i < 3; i++) { q.scrollIntoView({ block: 'center', behavior: 'instant' }); JP.doc.documentElement.getBoundingClientRect(); } }, 80); };
  const note = (msg, pick) => ({ level: 'risk', where: 'view', line: 0, msg, pick });

  /* Телефон: та же страница шириной 390 px в стороне от экрана */
  const phone = () => new Promise(done => {
    const f = document.createElement('iframe'); let over = false; const end = L => { if (over) return; over = true; f.remove(); done(L); };
    f.setAttribute('sandbox', 'allow-same-origin'); f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;left:-9999px;top:0;width:390px;height:844px;border:0;opacity:0;pointer-events:none';
    f.onload = () => { const d = f.contentDocument; if (!d) return end([]); JP.fonts(d); setTimeout(() => { try { end(f.contentDocument ? JP.phoneCheck(d, d.documentElement.clientWidth || 390) : []); } catch (e) { end([]); } }, 450); };
    f.srcdoc = JPSite.doc(JP.bioHtml(), JP.buildCss({ clean: UI.strict }), 2, UI.plus); document.body.append(f); setTimeout(() => end([]), 6000);
  });
  let run = 0, t = 0, last = '';
  const toPhone = () => { const b = document.querySelector('#devices [data-w="390"]'); if (b) b.click(); };
  async function look() {
    clearTimeout(t); t = 0; if (!JP.doc || JP.asleep) return JP.review; const S = JSON.stringify(JP.S), my = ++run; if (S === last) return JP.review;
    const F = faint(JP.doc), L = F.slice(0, 6).map(([e, s]) => note(`Текст почти сливается с фоном: «${s.replace(/\s+/g, ' ').slice(0, 28)}»`, show(e))); if (F.length > 6) L.push(note(`Ещё текста, который плохо видно: ${F.length - 6}`));
    const P = await phone(); if (my !== run) return JP.review; P.forEach(m => L.push(note('На телефоне. ' + m, toPhone)));
    last = S; JP.review = L; JP.lint(); return L;
  }
  const soon = () => { clearTimeout(t); t = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (t) look(); }), 2500); };
  JP.on('change', soon); JP.on('doc', soon); soon();
  JP.on('codecopied', async () => { const n = (await look()).length; if (n) setTimeout(() => JP.toast(`Перед вставкой проверьте: ${n}. Список внизу, во вкладке «Проверка»`), 1600); });
})();
