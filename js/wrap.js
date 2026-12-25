/* Картинка в тексте: строки обтекают её слева или справа. */
(function () {
  const cs = e => JP.doc.defaultView.getComputedStyle(e), num = v => parseFloat(v) || 0, bioN = e => +e.dataset.jps, mine = e => !!e && !!e.dataset && e.dataset.jps !== undefined;
  const PIC = 'https://placehold.co/600x780/2a2140/8d7bb5?text=Image';
  const css = (side, g) => side === 'left' ? `4px ${g}px ${Math.round(g / 2)}px 0px` : `4px 0px ${Math.round(g / 2)}px ${g}px`;

  /* ---------- где картинка и где текст ---------- */
  const floats = e => /^(left|right)$/.test(cs(e).float) && (e.localName === 'img' || !e.textContent.trim() && e.querySelectorAll('img').length === 1);
  /* Сайт сам оборачивает картинку своей рамкой, поэтому вверх идём и через чужие элементы */
  const of = e => { for (; e && e.nodeType === 1 && e.id !== 'jp-bio' && e.localName !== 'body'; e = e.parentElement) if (mine(e) && floats(e)) return e; return null; };
  const picOf = w => w.localName === 'img' ? w : w.querySelector('img');
  const plainBox = e => { const c = cs(e); return /^(block|list-item|flow-root)$/.test(c.display) && c.overflowX === 'visible'; };
  const framed = e => { const c = cs(e); return c.backgroundImage !== 'none' || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || ['Top', 'Right', 'Bottom', 'Left'].some(s => num(c[`border${s}Width`])) || c.boxShadow !== 'none'; };
  const fits = e => mine(e) && JP.isText(e) && plainBox(e) && !/^h[1-6]$/.test(e.localName) && !e.closest('summary,a,button,.bio-hook');
  function host(e) {
    if (!mine(e) || of(e)) return null; let x = e; while (/^inline/.test(cs(x).display) && mine(x.parentElement)) x = x.parentElement;
    if (fits(x)) return x; const L = [...x.querySelectorAll('[data-jps]')].filter(q => q.offsetHeight && fits(q)); return L.find(q => q.textContent.trim().length > 90) || null;
  }

  /* ---------- место среди слов ---------- */
  const words = (h, w) => { const L = [], go = e => [...e.childNodes].forEach(n => n === w ? 0 : n.nodeType === 3 ? L.push(n) : n.nodeType === 1 && go(n)); go(h); return L; };
  /* Картинка встаёт только между словами: буквы не разрываются */
  function put(h, w, at) {
    w.remove(); h.normalize(); const L = words(h, w); let k = 0; if (at <= 0 || !L.length) return h.prepend(w);
    for (const t of L) { if (at > k + t.length) { k += t.length; continue; } let i = at - k; while (i > 0 && !/\s/.test(t.data[i - 1])) i--; if (!i) t.before(w); else if (i >= t.length) t.after(w); else t.splitText(i).before(w); return; } h.append(w);
  }
  const where = (h, w) => { let k = 0, all = 0; words(h, w).forEach(t => { all += t.length; if (t.compareDocumentPosition(w) & 4) k += t.length; }); return { k, all }; };

  /* Низ картинки не должен налезать на то, что идёт следом: рамки, ряды и заголовки начинаются уже под ней */
  function guard(x) {
    const B = [], P = x.parentElement, L = []; if (!/^(block|list-item|flow-root)$/.test(cs(P).display) && P.id !== 'jp-bio') return B; let n = x.nextElementSibling;
    while (n && fits(n) && !framed(n)) { L.push(n); n = n.nextElementSibling; }
    if (!L.length || framed(x)) B.push([bioN(x), 'display', 'flow-root']); else if (n && mine(n)) B.push([bioN(n), 'clear', 'both']); else if (mine(P)) B.push([bioN(P), 'display', 'flow-root']); return B;
  }

  /* ---------- запись: в Bio бота прямо в элемент, в профиле в правки ---------- */
  const wipe = (n, o) => { const s = JP.peekBase0({ bio: n }); if (s) Object.values(JP.S.visual).forEach(v => { if (!v[s]) return; Object.keys(o).forEach(p => delete v[s][p]); if (!Object.keys(v[s]).length) delete v[s]; }); };
  function write(list, key) {
    JP.snap(key); const t0 = JP.target; JP.target = null;
    if (JP.area) { list.forEach(([n, o]) => wipe(n, o)); JP.editHtml(all => list.forEach(([n, o]) => Object.entries(o).forEach(([p, v]) => JPBio.setCss(all[n], p, v)))); } else list.forEach(([n, o]) => JP.put(JP.ownSel({ bio: n }), o));
    JP.target = t0; JP.refresh();
  }

  function add(d, side, at) {
    const x = host(d && JP.elOf(d)); if (!x) return JP.toast('Выберите абзац: картинка встанет в него, а строки её обогнут');
    const n = bioN(x), fix = guard(x), box = { float: side, display: 'grid', width: '42%', 'min-width': '110px', 'max-width': 'calc(100% - 120px)', margin: css(side, 18) }, pic = { display: 'block', width: '100%', height: 'auto', 'border-radius': '10px' }; let k = 0;
    if (at) { const r = JP.doc.caretRangeFromPoint && JP.doc.caretRangeFromPoint(...at), t = r && r.startContainer; if (t && t.nodeType === 3 && x.contains(t)) for (const q of words(x)) { if (q === t) { k += r.startOffset; break; } k += q.length; } }
    JP.snap(); JP.editHtml((all, root) => {
      const h = all[n], w = document.createElement('span'), i = document.createElement('img'); w.className = 'bio-wrap'; i.src = PIC; i.alt = ''; w.append(i);
      if (JP.area) { fix.forEach(([m, p, v]) => JPBio.setCss(all[m], p, v)); Object.entries(box).forEach(([p, v]) => JPBio.setCss(w, p, v)); Object.entries(pic).forEach(([p, v]) => JPBio.setCss(i, p, v)); }
      put(h, w, k); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(i) }];
    }); JP.target = null; JP.state = JP.pseudo = ''; JP.render();
    if (!JP.area) { const i = JP.sel[0].bio; JP.put(JP.ownSel({ bio: i - 1 }), box); JP.put(JP.ownSel({ bio: i }), pic); fix.forEach(([m, p, v]) => JP.put(JP.ownSel({ bio: m > n ? m + 2 : m }), { [p]: v })); JP.render(); }
    JP.refresh(); JP.emit('select'); const e = JP.elOf(JP.sel[0]); if (e && JP.area) JP.area.reveal(e); JP.toast('Картинка в тексте. Сторона, размер и своя ссылка справа, в настройках');
  }

  /* ---------- настройки ---------- */
  const SHAPE = { own: ['Как у картинки', { 'aspect-ratio': '', 'object-fit': '' }], tall: ['Портрет 3:4', { 'aspect-ratio': '3 / 4', 'object-fit': 'cover' }], sq: ['Квадрат', { 'aspect-ratio': '1 / 1', 'object-fit': 'cover' }], wide: ['Кадр 4:3', { 'aspect-ratio': '4 / 3', 'object-fit': 'cover' }], round: ['Круг', { 'aspect-ratio': '1 / 1', 'object-fit': 'cover' }] };
  function panel(el) {
    if (JP.state || JP.pseudo) return null; const w = of(el); if (!w) return null; const { h, field } = JP.ui, i = picOf(w), P = w.parentElement, now = () => of(JP.els()[0]) || w, W = () => bioN(now()), I = () => bioN(picOf(now())), side = () => cs(now()).float, gap = () => Math.round(num(cs(now())[side() === 'left' ? 'marginRight' : 'marginLeft'])), room = p => { const c = cs(p); return p.clientWidth - num(c.paddingLeft) - num(c.paddingRight); };
    const api = (get, set) => ({ get, isSet: () => false, reset() {}, set: (f, v) => set(v) }), again = () => JP.emit('redraw'), img = () => picOf(now()), ratio = cs(i).aspectRatio.replace(/^auto /, ''), circle = cs(i).borderRadius === '50%', shape = circle ? 'round' : ratio === 'auto' || /^auto/.test(cs(i).aspectRatio) ? 'own' : (Object.entries(SHAPE).find(([k, x]) => x[1]['aspect-ratio'] === ratio) || ['own'])[0];
    const frame = JP.area && !!i.parentElement && i.parentElement !== w && i.closest('.bio-frame,[style*="grid-area"]'), text = JP.isText(P) || P.localName === 'p' ? P : null, pos = text && where(text, w);
    return [
      field({ l: 'Сторона', t: 'seg', o: [['left', 'Слева', 'Картинка слева, текст справа'], ['right', 'Справа', 'Картинка справа, текст слева']] }, api(side, v => { write([[W(), { float: v, margin: css(v, gap()) }]]); again(); })),
      field({ l: 'Ширина, %', t: 'range', min: 15, max: 70, u: '', p: 'width' }, api(() => Math.round(now().offsetWidth / room(P) * 100), v => write([[W(), { width: Math.max(15, Math.min(70, +v || 42)) + '%', 'min-width': '110px', 'max-width': 'calc(100% - 120px)' }]], 'wrw'))),
      field({ l: 'Отступ от текста', t: 'range', min: 0, max: 48, u: 'px', p: 'margin' }, api(gap, v => write([[W(), { margin: css(side(), Math.max(0, parseFloat(v) || 0)) }]], 'wrg'))),
      text && pos.all > 20 && field({ l: 'Место в тексте, %', t: 'range', min: 0, max: 100, u: '', p: 'order' }, api(() => Math.round(pos.k / pos.all * 100), v => { JP.snap('wrp'); const n = W(), on = JP.sel[0].bio - n; JP.editHtml((all, root) => { const q = root.querySelectorAll('*')[n], H = q.parentElement; let host = H; while (/^(b|i|u|s|em|strong|span|small|mark|a|font|sup|sub)$/.test(host.localName) && host.parentElement) host = host.parentElement; put(host, q, Math.round(pos.all * Math.min(100, Math.max(0, +v || 0)) / 100)); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(q) + on }]; }); JP.refresh(); })),
      !frame && field({ l: 'Форма', t: 'select', o: Object.entries(SHAPE).map(([k, x]) => [k, x[0]]) }, api(() => shape, v => { write([[I(), { ...SHAPE[v][1], 'border-radius': v === 'round' ? '50%' : circle ? '10px' : cs(img()).borderTopLeftRadius }], [W(), { 'shape-outside': v === 'round' ? 'circle(50%)' : '' }]]); again(); })),
      !frame && shape !== 'round' && field({ l: 'Скругление', t: 'range', min: 0, max: 80, u: 'px', p: 'border-radius' }, api(() => Math.round(num(cs(img()).borderTopLeftRadius)), v => write([[I(), { 'border-radius': Math.max(0, parseFloat(v) || 0) + 'px' }]], 'wrr'))),
      el !== i && h('button', { class: 'btn full', type: 'button', onclick: () => JP.select({ bio: I() }) }, 'Сменить картинку'),
      h('button', { class: 'btn full', type: 'button', onclick: () => JP.act.del([{ bio: W() }]) }, 'Убрать картинку из текста')
    ];
  }

  const SIGN = { left: ['Картинка слева, текст вокруг', 'M4 5h7v8H4zM14 6h6M14 9h6M14 12h6M4 16h16M4 19h12'], right: ['Картинка справа, текст вокруг', 'M13 5h7v8h-7zM4 6h6M4 9h6M4 12h6M4 16h16M4 19h12'] };
  JP.wrap = {
    host, of, add, panel, SIGN, has: e => !!e && [...e.querySelectorAll('img')].some(of),
    /* Удаляют картинку: уходит и её место в тексте */
    whole: n => { const e = JP.elOf({ bio: n }), w = e && e.localName === 'img' && of(e); return w ? bioN(w) : n; },
    menu: (d, at) => host(JP.elOf(d)) ? ['Картинка в текст', null, { sub: () => [['Слева', () => add(d, 'left', at)], ['Справа', () => add(d, 'right', at)]] }] : null
  };
})();
