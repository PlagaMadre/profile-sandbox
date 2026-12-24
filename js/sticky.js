/* «Липнет при прокрутке»: к какому краю, с каким отступом, и что поправить у родителей, чтобы это заработало.
   Всё проверяется прокруткой прямо в превью, а не догадками. Правки у родителей записаны в --jp-stick и уходят вместе с прилипанием */
(() => {
  const JP = window.JP, UI = () => JP.UI, MIN = 24, OFF = 'off';
  const V = () => JP.S.visual[UI().scope], cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  const pack = L => 'fix-' + encodeURIComponent(JSON.stringify(L)).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16));
  const unpack = s => { try { return s && s.startsWith('fix-') ? JSON.parse(decodeURIComponent(s.slice(4))) : []; } catch (e) { return []; } };
  const EDGES = { top: ['top'], bottom: ['bottom'], both: ['top', 'bottom'], left: ['left'], right: ['right'] };

  /* Что прокручивается вокруг элемента: свой блок с прокруткой или вся страница */
  const scroller = el => {
    for (let p = el.parentElement; p && p !== JP.doc.body; p = p.parentElement) {
      const c = cs(p), y = /auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 4, x = /auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 4;
      if (x || y) return { e: p, x, y };
    }
    return { e: JP.doc.scrollingElement, y: true, x: false, page: true };
  };
  const row = e => { const c = cs(e); return /grid/.test(c.display) || /flex/.test(c.display) && !/column/.test(c.flexDirection); };
  const holder = el => { let p = el.parentElement; while (p && cs(p).display === 'contents') p = p.parentElement; return p; };
  const edgeOf = el => { const c = cs(el), on = p => c[p] !== 'auto'; return on('top') && on('bottom') ? 'both' : ['top', 'bottom', 'left', 'right'].find(on) || ''; };

  /* Полоса сайта сверху или снизу экрана: элемент не должен прятаться под ней */
  const bar = edge => {
    let n = 0; const w = JP.doc.documentElement.clientWidth;
    JP.doc.querySelectorAll('.pp-top-bar-outer,.pp-mnb-wrapper').forEach(e => { const c = cs(e), r = e.getBoundingClientRect(); if (/sticky|fixed/.test(c.position) && r.width > w * .6 && r.height < 200 && c.display !== 'none') { const low = c.position === 'fixed' ? r.top > 200 : c.top === 'auto'; if (low === (edge === 'bottom')) n = Math.max(n, r.height); } });
    return Math.round(n);
  };
  const gapFor = (edge, sc) => !sc.page ? 0 : Math.max(...EDGES[edge].map(e => bar(e) + 12));

  /* Превью в масштабе выше настоящего экрана, поэтому меряем в его настоящей высоте, а правки подбираем в низком окне: они не должны зависеть от того, длинная ли страница сейчас */
  const frame = document.querySelector('#frame'), LOW = 600, at = (H, fn) => { const s = frame.style.height; frame.style.height = H + 'px'; try { return fn(); } finally { frame.style.height = s; } }, low = fn => at(Math.min(UI().h, LOW), fn);

  /* Временные стили: меняем, меряем, возвращаем как было */
  const bench = () => {
    const was = new Map(), put = (e, p, v) => { if (!was.has(e)) was.set(e, e.getAttribute('style')); e.style.setProperty(p, v, 'important'); };
    return { put, back: () => was.forEach((s, e) => s === null ? e.removeAttribute('style') : e.setAttribute('style', s)) };
  };
  const stickTo = (B, el, edge, gap) => { B.put(el, 'transition', 'none'); B.put(el, 'position', 'sticky'); ['top', 'bottom', 'left', 'right'].forEach(p => B.put(el, p, EDGES[edge].includes(p) ? gap + 'px' : 'auto')); };
  /* Сколько пикселей элемент проедет вместе с экраном */
  const travel = (el, edge, sc) => {
    const s = sc.e, x0 = s.scrollLeft, y0 = s.scrollTop, B = bench(); let best = 0; B.put(el, 'transition', 'none');
    EDGES[edge].forEach(p => {
      const hor = p === 'left' || p === 'right', far = p === 'top' || p === 'left'; s.scrollTo({ [hor ? 'left' : 'top']: far ? 1e7 : 0, behavior: 'instant' });
      const a = el.getBoundingClientRect(), T = bench(); T.put(el, 'position', 'relative'); ['top', 'bottom', 'left', 'right'].forEach(q => T.put(el, q, 'auto')); const b = el.getBoundingClientRect(); T.back();
      best = Math.max(best, Math.round((hor ? a.left - b.left : a.top - b.top) * (far ? 1 : -1)));
    });
    B.back(); s.scrollTo({ left: x0, top: y0, behavior: 'instant' }); return best;
  };
  const plain = e => { const c = cs(e), none = p => cs(e, p).content === 'none'; return /^(block|flow-root)$/.test(c.display) && c.position === 'static' && c.backgroundImage === 'none' && /^(transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(c.backgroundColor) && c.boxShadow === 'none' && ['Top', 'Right', 'Bottom', 'Left'].every(s => !parseFloat(c['border' + s + 'Width']) && !parseFloat(c['padding' + s])) && none('::before') && none('::after'); };

  /* Подбирает правки вокруг элемента: [[узел, свойство, значение], …] */
  const plan = (el, edge) => low(() => {
    const sc = scroller(el), gap = gapFor(edge, sc), B = bench(), ops = [], B0 = [], set = (L, e, p, v) => { B.put(e, p, v); L.push([e, p, v]); };
    try {
      if (cs(el).zIndex === 'auto') set(ops, el, 'z-index', '2');
      /* Обрезка у родителя ловит прилипание на себя: clip выглядит так же, но не мешает */
      for (let p = el.parentElement; p && p !== sc.e && p !== JP.doc.body; p = p.parentElement) { const c = cs(p), fix = v => v === 'hidden' || v === 'clip' ? 'clip' : 'visible', free = v => /visible|clip/.test(v); if (!free(c.overflowX) || !free(c.overflowY)) { const x = fix(c.overflowX), y = fix(c.overflowY); set(ops, p, 'overflow', x === y ? x : `${x} ${y}`); } }
      stickTo(B, el, edge, gap); let go = travel(el, edge, sc);
      if (go <= MIN && !/left|right/.test(edge)) {
        const undo = new Map(), T = []; const hold = (e, p, v) => { if (!undo.has(e)) undo.set(e, e.getAttribute('style')); set(T, e, p, v); };
        hold(el, 'height', 'fit-content'); if (edge === 'bottom' && row(el.parentElement)) hold(el, 'margin-top', 'auto'); go = travel(el, edge, sc);
        for (let p = el.parentElement, n = 0; go <= MIN && n < 7 && p && p !== sc.e && p.parentElement && p !== JP.doc.body; p = p.parentElement, n++) {
          const g = p.parentElement;
          if (row(g)) { hold(p, 'align-self', 'stretch'); hold(p, 'height', 'auto'); }
          else if (plain(p) && !row(g)) { const a = el.getBoundingClientRect(), H = g.getBoundingClientRect().height, s = p.getAttribute('style'); hold(p, 'display', 'contents'); const b = el.getBoundingClientRect(); if (Math.abs(a.left - b.left) + Math.abs(a.width - b.width) > 3 || Math.abs(g.getBoundingClientRect().height - H) > 3) { T.pop(); s === null ? p.removeAttribute('style') : p.setAttribute('style', s); break; } }
          else break;
          go = travel(el, edge, sc);
        }
        if (go > MIN) {
          /* лишние правки убираем: остаётся только то, без чего не липнет */
          T.slice().reverse().forEach(o => { const [e, p] = o, v = e.style.getPropertyValue(p); e.style.removeProperty(p); const now = travel(el, edge, sc); if (now >= go - 1) T.splice(T.indexOf(o), 1); else e.style.setProperty(p, v, 'important'); }); B0.push(...T);
        } else undo.forEach((s, e) => s === null ? e.removeAttribute('style') : e.setAttribute('style', s));
      }
      return { ops: ops.concat(B0), gap, go };
    } finally { B.back(); }
  });

  /* Селектор родителя, в том числе служебной обёртки сайта */
  const who = e => { if (e.id !== 'jp-bio' && e.dataset.jps !== undefined && e.closest('#jp-bio')) return { bio: +e.dataset.jps }; const c = JP.partClass(e) || (e.localName !== 'main' && e.classList[0]); return { sel: c ? '.' + c : e.localName }; };
  const markOf = d => (V()[JP.peekBase(d)] || {})['--jp-stick'] || '';

  /* Снимает прилипание и возвращает родителям то, что было. Если их правка нужна ещё одному липкому элементу, она переходит к нему */
  const clean = d => {
    const base = JP.peekBase(d); if (!base) return; const M = V(), kin = Object.entries(M).filter(([s, r]) => s !== base && (r['--jp-stick'] || '').startsWith('fix-')).map(([s]) => [s, JP.doc.querySelector(s)]).filter(x => x[1]);
    unpack(markOf(d)).forEach(f => {
      const [s, p, old, val] = f; if (!M[s] || M[s][p] !== val) return; const e = JP.doc.querySelector(s), heir = s !== base && e && kin.find(k => e.contains(k[1]));
      if (heir) JP.put(heir[0], { '--jp-stick': pack([...unpack(M[heir[0]]['--jp-stick']), f]) }); else JP.put(s, { [p]: old });
    });
    JP.put(base, { position: '', top: '', bottom: '', left: '', right: '', '--jp-stick': '' }); phone(base, true);
  };
  const phone = (base, on) => { const s = UI().scope, r = JP.S.visual.mobile[base]; if (s !== 'base' || on && !(r && r['--jp-stick'] === OFF)) return; UI().scope = 'mobile'; JP.put(base, on ? { position: '', top: '', bottom: '', left: '', right: '', '--jp-stick': '' } : { position: 'relative', top: 'auto', bottom: 'auto', left: 'auto', right: 'auto', '--jp-stick': OFF }); UI().scope = s; };

  const on = (d, edge) => {
    JP.snap(); const calm = JP.S.visual.mobile[JP.peekBase(d)]?.['--jp-stick'] === OFF; clean(d); JP.refresh(); const el = JP.elOf(d), sc = scroller(el), first = edge || (sc.y ? 'top' : 'left'); let e = first, P = plan(el, e);
    if (!edge && P.go <= MIN) { const alt = sc.y ? 'bottom' : 'right', Q = plan(el, alt); if (Q.go > MIN) { e = alt; P = Q; } }
    const L = P.ops.map(([n, p, v]) => [n === el ? null : who(n), p, v]), base = JP.baseSel(d), fixes = [];
    L.forEach(([w, p, v]) => { const s = !w ? base : w.sel || JP.ownSel(w); fixes.push([s, p, (V()[s] || {})[p] || '', v]); JP.put(s, { [p]: v }); });
    JP.put(base, { position: 'sticky', ...Object.fromEntries(EDGES[e].map(p => [p, P.gap + 'px'])), '--jp-stick': pack(fixes) }); if (calm) phone(base, false);
    JP.refresh(); JP.emit('redraw');
  };
  const off = d => { clean(d); };

  /* Прокрутить превью туда и обратно, чтобы увидеть, как липнет */
  let run = 0;
  const show = d => {
    const el = JP.elOf(d); frame.style.height = UI().h + 'px'; const sc = scroller(el), s = sc.e, hor = !sc.y, k = hor ? 'scrollLeft' : 'scrollTop', size = hor ? s.clientWidth : s.clientHeight, max = (hor ? s.scrollWidth : s.scrollHeight) - size, from = s[k], me = ++run, T = Math.min(9000, Math.max(3000, max * 2)), t0 = performance.now();
    if (!sc.page) s.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const step = t => { if (me !== run || !s.isConnected) return JP.fit(); const q = Math.min(1, Math.max(0, (t - t0) / T)), w = (1 - Math.cos(q * 2 * Math.PI)) / 2; s.scrollTo({ [hor ? 'left' : 'top']: q < 1 ? w * max : from, behavior: 'instant' }); if (q < 1) requestAnimationFrame(step); else JP.fit(); }; requestAnimationFrame(step);
    ['wheel', 'pointerdown', 'keydown'].forEach(n => window.addEventListener(n, () => { run++; }, { once: true, capture: true }));
  };

  const SAY = { overflow: 'обрезка больше не мешает прокрутке', 'align-self': 'растянут на высоту соседей', height: 'высота подстраивается сама', display: 'обёртка больше не держит элемент' };
  const panel = d => {
    const { h, field } = JP.ui, el = JP.elOf(d), sc = scroller(el), edge = edgeOf(el), base = JP.peekBase(d), name = e => JP.nameOf(JP.descOf(e) || d), out = [];
    const E = sc.y ? [['top', 'Сверху'], ['bottom', 'Снизу'], ['both', 'Оба края', 'Не уходит с экрана ни вверх, ни вниз']] : [['left', 'Слева'], ['right', 'Справа']];
    out.push(field({ l: 'Где липнет', t: 'seg', p: 'stick', o: E }, { get: () => edge, isSet: () => false, reset() {}, set: (f, v) => v !== edge && on(d, v) }));
    if (!edge) out.push(h('p', { class: 'hint' }, 'Выберите край: без него элемент не прилипнет.'));
    else {
      const side = EDGES[edge]; out.push(field({ l: 'Отступ от края экрана', t: 'range', min: 0, max: 300, p: 'stick-gap' }, { get: () => cs(JP.elOf(d))[side[0]], isSet: () => false, reset() {}, set: (f, v) => { JP.snap('stickgap'); JP.put(JP.baseSel(d), Object.fromEntries(side.map(p => [p, v || '0px']))); JP.refresh(); } }));
      if (UI().scope === 'base') { const c = h('input', { type: 'checkbox', checked: (JP.S.visual.mobile[base] || {})['--jp-stick'] !== OFF }); c.onchange = () => { JP.snap(); phone(JP.baseSel(d), c.checked); JP.refresh(); JP.emit('redraw'); }; out.push(h('label', { class: 'check', style: 'padding-left:0' }, c, 'Липнет и на телефоне')); }
      const box = holder(el), [go, tall] = at(UI().h, () => [travel(el, edge, sc), sc.y && el.offsetHeight + parseFloat(cs(el)[side[0]]) > sc.e.clientHeight + 4]), later = go <= MIN && low(() => travel(el, edge, sc)) > MIN;
      if (go > MIN) {
        out.push(h('p', { class: 'hint good' }, `Работает: проедет с экраном ${go} px и остановится у края блока «${name(box)}».`));
        if (!sc.page) out.push(h('p', { class: 'hint' }, `Липнет внутри блока «${name(sc.e)}»: он прокручивается сам.`));
        if (tall) out.push(h('p', { class: 'hint warn' }, 'Элемент выше экрана: его дальний край будет видно только в конце пути.'));
        out.push(h('button', { class: 'btn full', onclick: () => show(d) }, '▶ Показать прокруткой'));
      } else if (later) out.push(h('p', { class: 'hint good' }, 'Всё настроено. Страница сейчас почти помещается на экран, поэтому прилипание станет заметно, когда её придётся прокручивать.'));
      else {
        const why = edge === 'bottom' ? 'Пока не липнет: над элементом в его блоке нет места.' : 'Пока не липнет: под элементом в его блоке нет места.';
        out.push(h('p', { class: 'hint warn' }, why)); {
          if (!markOf(d) && !/left|right/.test(edge)) out.push(h('button', { class: 'btn full', onclick: () => on(d, edge) }, 'Настроить блоки вокруг'));
          /* Самому элементу ехать некуда, но может поехать блок, в котором он лежит */
          let up = null; for (let p = el.parentElement; p && p !== sc.e && p !== JP.doc.body && !p.matches('.profile-page-flex,.profile-page-container'); p = p.parentElement) { const w = JP.descOf(p); if (!w || JP.elOf(w) !== p) continue; const e2 = edge === 'both' ? 'top' : edge; if (plan(p, e2).go > MIN) { up = w; break; } }
          if (up) out.push(h('button', { class: 'btn full', onclick: () => { JP.snap(); off(d); JP.refresh(); JP.dropSnap(); JP.select(up); on(up, edge === 'both' ? 'top' : edge); } }, `Прилепить весь блок «${JP.nameOf(up)}»`)); else out.push(h('p', { class: 'hint' }, 'Добавьте в этот блок содержимое подлиннее или выберите другой край.'));
        }
      }
      const seen = new Set(), did = unpack(markOf(d)).filter(f => f[0] !== base && SAY[f[1]]).map(([s, p]) => { const e = JP.doc.querySelector(s); return e && [name(e), SAY[p]]; }).filter(x => x && !seen.has(x + '') && seen.add(x + ''));
      if (did.length) out.push(h('p', { class: 'hint' }, 'Песочница поправила блоки вокруг, отдельно их трогать не нужно:'), h('ul', { class: 'did' }, did.map(([n, t]) => h('li', {}, h('b', {}, n), ': ', h('span', {}, t)))));
    }
    return h('div', { class: 'stick' }, out);
  };
  /* Поле «Положение»: включает и выключает прилипание вместе с правками вокруг */
  const api = (d, a) => JP.state ? a : { ...a,
    set: (f, v) => { if (v === 'sticky') return on(d); const was = cs(JP.elOf(d)).position === 'sticky'; if (was) { JP.snap(); off(d); JP.put(JP.baseSel(d), { position: v }); JP.refresh(); } else a.set(f, v); JP.emit('redraw'); },
    reset: f => { if (cs(JP.elOf(d)).position !== 'sticky') return a.reset(f); JP.snap(); off(d); JP.refresh(); } };
  JP.stick = { api, panel, on, travel: d => { const el = JP.elOf(d); return travel(el, edgeOf(el) || 'top', scroller(el)); }, show };
})();
