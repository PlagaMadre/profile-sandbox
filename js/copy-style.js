/* Копирование стилей с элемента на элемент: вид, текст, размеры, анимация, состояния, ::before и ::after, правки для телефона.
   Правила собираются из всего кода профиля: и из правок мышкой, и из своего CSS. Стили самого сайта не копируются. */
(function () {
  const { UI } = JP, F = JPFx, cs = (e, p) => JP.doc.defaultView.getComputedStyle(e, p || null);
  const NOP = /^(img|input|br|hr|video|iframe|svg|textarea)$/, ST = 'hover|active|focus-visible|focus-within|focus|target';
  const PARTS = [['look', 'Вид', 'фон, рамка, углы, тени, цвет букв', 1], ['text', 'Текст', 'шрифт, размер, выравнивание', 1], ['fx', 'Фильтры и поворот', '', 1], ['anim', 'Анимация и переход', '', 1], ['states', 'Состояния', 'наведение, нажатие и другие', 1], ['pseudo', '::before и ::after', '', 1], ['size', 'Размер и поля', '', 0], ['place', 'Раскладка и место', 'сетка, порядок, сдвиг', 0], ['resp', 'Планшет и телефон', '', 1]];
  const partOf = p => /^--jp-(style|style-t|shape|path)$/.test(p) || /^(background|border|outline|box-shadow|text-shadow|opacity|color$|backdrop|clip-path|-?(webkit-)?mask|mix-blend|fill|stroke|-webkit-text|-webkit-background|paint-order|accent-color|caret)/.test(p) ? 'look' : /^(font|line-height|letter|word|text-|white-space|writing|hyphens|overflow-wrap|direction|list-style|vertical-align)/.test(p) ? 'text' : /^(filter|transform|rotate|scale|perspective|cursor|--jp-hover)/.test(p) ? 'fx' : /^(animation|transition|--jp-open|--jp-fxa)/.test(p) ? 'anim' : /^(width|height|min-|max-|padding|box-sizing|aspect-ratio|object-|overflow|scrollbar)/.test(p) ? 'size' : 'place';
  const skip = p => /^--jp-/.test(p) && !/^--jp-(style|style-t|shape|path|hover|fxa|open)$/.test(p);
  const want = () => UI.pasteParts || (UI.pasteParts = Object.fromEntries(PARTS.map(x => [x[0], !!x[3]])));

  /* ---------- сбор правил ---------- */
  const weight = s => { const t = s.replace(/"[^"]*"/g, ''); return (t.match(/#[\w-]+/g) || []).length * 1e4 + (t.match(/\.[\w-]+|\[|(?<!:):(?!is|where|not|has)[\w-]+/g) || []).length * 100 + (t.match(/(^|[\s>+~(])[a-z][\w-]*|::[\w-]+/gi) || []).length; };
  /* Селектор → [состояние, псевдоэлемент, остальное]; null, если правило зависит от чужого состояния */
  function split(sel) {
    let s = sel.trim(), pseudo = '', state = ''; s = s.replace(/::?(before|after)$/, (m, x) => { pseudo = '::' + x; return ''; }); if (/::/.test(s)) return null;
    const card = /^((?:.*\s)?\.pp-cc-wrapper(?::nth-child\(\d+\))?):hover(\s.+)$/.exec(s); if (card) { state = 'card'; s = card[1] + card[2]; }
    else { const m = new RegExp(`^(.*):(${ST})([^\\s>+~()]*)$`).exec(s); if (m) { state = m[2]; s = m[1] + m[3]; } }
    if (new RegExp(`:(${ST})(?![\\w-])`).test(s)) return null; return [state, pseudo, s.trim() || '*'];
  }
  function scopeOf(media) {
    let r = 'base'; for (const q of (media || '').split(' / ').filter(Boolean)) {
      if (/^@(supports|layer)/.test(q) || /^@media\s*\(hover:\s*hover\)$/.test(q)) continue; if (/^@media\s*\(min-width:\s*1025px\)$/.test(q)) { if (r !== 'base') return null; r = 'pc'; continue; } const m = /^@media\s*(?:screen and\s*)?\(max-width:\s*([\d.]+)px\)$/.exec(q); if (!m || +m[1] > 1100) return null; r = +m[1] > 800 ? 'tablet' : 'mobile';
    } return r;
  }
  function gather(el) {
    const found = [], out = { base: {}, pc: {}, tablet: {}, mobile: {} }; let i = 0;
    JPCss.parse(JP.buildCss({ clean: UI.strict })).rules.forEach(r => {
      const sc = scopeOf(r.media); if (!sc) return; let best = {};
      JPCss.splitSel(r.selector).forEach(x => { const q = split(x); let ok = false; try { ok = q && q[2] !== '*' && el.matches(q[2]); } catch (e) { /* чужой селектор */ } if (ok) { const k = q[0] + '|' + q[1]; best[k] = Math.max(best[k] || 0, weight(q[2])); } });
      Object.entries(best).forEach(([k, w]) => r.decls.forEach(x => { if (!skip(x.prop)) found.push({ sc, k, p: x.prop, v: x.value, w: (x.important ? 1e7 : 0) + w, i: i++ }); }));
    });
    /* Побеждающее значение встаёт последним: так сокращённая запись не перекрывает уточнение */
    found.sort((a, b) => a.w - b.w || a.i - b.i).forEach(f => { const o = out[f.sc][f.k] = out[f.sc][f.k] || {}; delete o[f.p]; o[f.p] = f.v; });
    return out;
  }
  const varsOf = (rules, el) => { const c = cs(el), r = {}; JSON.stringify(rules).replace(/var\(\s*(--[\w-]+)/g, (m, k) => { r[k] = c.getPropertyValue(k).trim(); }); return r; };
  const unvar = (v, vars, c) => { for (let n = 0; n < 6 && /var\(/.test(v); n++) { const w = v.replace(/var\(\s*(--[\w-]+)\s*(?:,((?:[^()]|\([^()]*\))*))?\)/g, (m, k, fb) => c.getPropertyValue(k).trim() === (vars[k] || '') && vars[k] ? m : vars[k] || (fb || '').trim() || m); if (w === v) break; v = w; } return v; };
  const has = (clip, part) => part === 'look' || (part === 'resp' ? Object.keys(clip.rules.pc || {}).length + Object.keys(clip.rules.tablet).length + Object.keys(clip.rules.mobile).length > 0 : Object.values(clip.rules).some(m => Object.entries(m).some(([k, o]) => part === 'states' ? k[0] !== '|' : part === 'pseudo' ? /::/.test(k) : k === '|' && Object.keys(o).some(p => partOf(p) === part))));

  /* ---------- запись ---------- */
  const fam = p => p.replace(/^-webkit-/, '').split('-')[0];
  function lay(key, o, vars, c) {
    const L = Object.entries(o); if (!L.length) return; const r = JP.S.visual[UI.scope][key] || {}, F1 = new Set(L.filter(([p]) => !p.startsWith('--')).map(([p]) => fam(p)));
    JP.put(key, Object.fromEntries(Object.keys(r).filter(p => !p.startsWith('--') && F1.has(fam(p)) && !/^(min|max)-/.test(p)).map(p => [p, '']))); JP.put(key, Object.fromEntries(L.map(([p, v]) => [p, unvar(v, vars, c)]))); JP.fxAdopt(key);
  }
  const pick = (o, f) => Object.fromEntries(Object.entries(o || {}).filter(([p]) => f(p)));
  function paste(d, clip) {
    const W = want(), base = JP.baseSel(d), here = JP.state || JP.pseudo, scope = UI.scope, R = clip.rules, c = cs(JP.elOf(d));
    if (clip.part) { const [s, p] = here ? [JP.state, JP.pseudo] : clip.part; if (p && NOP.test(JP.elOf(d).localName)) return; Object.entries(R).forEach(([sc, m]) => { const o = m[clip.part.join('|')]; if (!o || scope !== 'base' && sc !== 'base') return; UI.scope = scope === 'base' ? sc : scope; lay(JP.compose(base, s, p), o, clip.vars, c); }); UI.scope = scope; soft(d, base, s); return under(d, base, p, R.base[clip.part.join('|')]); }
    if (W.look) {
      JP.look.paste(d, clip.look);
      /* Фон, обрезанный по буквам своим CSS: без этих свойств вместо букв получился бы закрашенный прямоугольник */
      const el = JP.elOf(d), L = ['background-clip', '-webkit-background-clip', '-webkit-text-fill-color'], o = pick(R.base['|'], p => L.includes(p));
      if (!clip.look.t.some(e => e.on && e.k === 'grad') && !NOP.test(el.localName)) { if (o['background-clip'] || o['-webkit-background-clip']) JP.put(here ? JP.targetSel(d) : base, o); else if (/text/.test(cs(el).backgroundClip)) JP.put(here ? JP.targetSel(d) : base, { 'background-clip': 'border-box', '-webkit-background-clip': 'border-box', '-webkit-text-fill-color': 'currentColor' }); }
    }
    const open = W.states && (R.base['|'] || {})['--jp-open'] && !here;
    Object.entries(R).forEach(([sc, m]) => {
      if (sc !== 'base' && (!W.resp || scope !== 'base' || here)) return; UI.scope = sc === 'base' ? scope : sc;
      lay(here ? JP.targetSel(d) : base, pick(m['|'], p => { const q = partOf(p); return open && F.REVEAL_PROPS.includes(p) || p !== '--jp-open' && W[q] && !(q === 'look' && sc === 'base'); }), clip.vars, c);
      if (!here) Object.entries(m).forEach(([k, o]) => { if (k === '|') return; const [s, p] = k.split('|'); if (s && !W.states || p && (!W.pseudo || NOP.test(JP.elOf(d).localName) || JP.elOf(d).matches(F.P.pic) || clip.pic) || s === 'card' && (!d.site || d.site === '.pp-cc-wrapper')) return; lay(JP.compose(base, s, p), o, clip.vars, c); if (p && sc === 'base') under(d, base, p, o); });
    });
    UI.scope = scope;
  }
  /* Состояние без перехода включалось бы рывком */
  const soft = (d, base, s) => { if (s && cs(JP.elOf(d)).transitionDuration.split(',').every(x => !parseFloat(x))) JP.put(base, { transition: 'all .3s ease' }); };
  /* Слой с position: absolute держится за сам элемент */
  const under = (d, base, p, o) => { if (p && o && /absolute/.test(o.position || '') && cs(JP.elOf(d)).position === 'static') JP.put(base, { position: 'relative' }); };

  JP.styleClip = null;
  Object.assign(JP.act, {
    copyStyle() {
      const d = JP.sel[0], el = d && JP.elOf(d); if (!el) return; let rules = gather(el); const k = JP.state + '|' + JP.pseudo, part = k !== '|' ? [JP.state, JP.pseudo] : null;
      if (part) { rules = Object.fromEntries(Object.entries(rules).map(([sc, m]) => [sc, m[k] ? { [k]: m[k] } : {}])); if (!Object.values(rules).some(m => m[k])) return JP.toast('Здесь пока ничего не задано, копировать нечего'); }
      JP.styleClip = { rules, part, vars: varsOf(rules, el), pic: el.matches(F.P.pic), look: part ? null : JP.look.copy(d), name: [JP.nameOf(d), JP.state && JP.groups.stateName(JP.state), JP.pseudo].filter(Boolean) };
      JP.toast('Стили скопированы. Выберите другой элемент и нажмите «Вставить стили»');
    },
    pasteStyle() {
      const clip = JP.styleClip; if (!clip || !JP.sel.length) return; JP.snap(); JP.sel.forEach(d => { if (JP.elOf(d)) paste(d, clip); JP.render(); });
      JP.refresh(); JP.emit('redraw'); JP.emit('geom'); JP.toast(JP.sel.length > 1 ? `Стили вставлены, элементов: ${JP.sel.length}` : 'Стили вставлены. Отменить: Ctrl+Z');
    }
  });

  /* ---------- кнопки и галочки «Что вставить» ---------- */
  let shown = false;
  JP.stylePanel = many => {
    const { h } = JP.ui, clip = JP.styleClip, W = want(), here = JP.state || JP.pseudo;
    const put = h('button', { class: 'btn small', disabled: !clip, title: clip ? 'Ctrl+Alt+V' : 'Сначала скопируйте стили у одного элемента', onclick: () => JP.act.pasteStyle() }, 'Вставить стили');
    const L = clip && !clip.part ? PARTS.filter(([k]) => has(clip, k) && !(here && /^(states|pseudo|resp)$/.test(k))) : [];
    return h('div', { class: 'looks' }, h('div', { class: many ? '' : 'two' }, !many && h('button', { class: 'btn small', title: 'Вид, текст, анимация, состояния. Ctrl+Alt+C', onclick: () => { JP.act.copyStyle(); JP.emit('redraw'); } }, 'Копировать стили'), put),
      clip && h('p', { class: 'hint' }, 'Скопировано: ', h('b', {}, clip.name.map((x, i) => [i ? ', ' : '', h('span', {}, x)]))),
      L.length > 0 && h('details', { class: 'pwhat', open: shown, ontoggle: e => { shown = e.currentTarget.open; } }, h('summary', {}, 'Что вставить'), L.map(([k, t, tip]) => { const i = h('input', { type: 'checkbox', checked: W[k] }); i.onchange = () => { W[k] = i.checked; JP.save(); }; return h('label', { class: 'check' }, i, h('span', {}, t, tip && h('small', {}, tip))); })));
  };
})();
