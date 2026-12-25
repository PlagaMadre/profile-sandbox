/* Вкладка «Цвета»: собирает все цвета профиля, одинаковые объединяет и меняет во всех местах сразу. */
(function () {
  const { $, UI } = JP, F = JPFlat;
  const KIND = p => /shadow|filter/.test(p) ? 'тень' : /background|^--/.test(p) ? 'фон' : /border|outline|column-rule/.test(p) ? 'рамка' : /^color$|text|caret|fill|stroke/.test(p) ? 'текст' : 'другое';
  const THEME = { bg: 'фон', panel: 'фон', text: 'текст', accent: 'акцент', line: 'рамка' };
  const DECL = /([\w-]+)(\s*:\s*)([^;{}]+)/g;

  /* Цвета внутри рисунков фона записаны как %23rrggbb. Узоры стиля и дизайна меняются вместе со страницей */
  const DRAWN = /%23([0-9a-f]{6})(?=%2[27])/gi, each = (v, p, fn, raw) => {
    if (window.JPArea !== 'bio' || !/data:image\/svg/.test(v)) return F.each(v, p, fn); const kept = [];
    const rest = F.each(v.replace(/url\((['"])data:image\/svg[^)]*\)/g, u => { kept.push(/jpw-|jpf-(carved|bloom|arch|oval)-/.test(u) ? u : u.replace(DRAWN, (m, hex) => { const c = F.read('#' + hex), n = raw(c, 'рисунок'); return n ? '%23' + F.hexOf(n).slice(1, 7) : m; })); return `url(jp-svg-${kept.length - 1})`; }), p, fn);
    return rest.replace(/url\(jp-svg-(\d+)\)/g, (m, q) => kept[+q]);
  };
  /* Вещи со своим материалом не перекрашиваются: пергамент, телефон, монитор, ноутбук, кассета */
  const solid = e => window.JPArea === 'bio' && !!e.closest('.bio-mat,.bio-keep:not(.bio-fan,.bio-tx,.bio-tl,.bio-tw)');
  /* Обходит все цвета. fn(цвет, вид) может вернуть новый цвет: тогда он записывается в S */
  function walk(S, fn) {
    if (S.theme) Object.entries(THEME).forEach(([k, kind]) => { const c = S.theme[k] && F.read(S.theme[k]), n = c && fn(c, kind); if (n) S.theme[k] = F.write({ ...n, a: c.a }); });
    if (S.css) {
      /* Цветная плёнка поверх картинки (наложение): тёмный цвет здесь закрасил бы саму картинку */
      const p = JPCss.parse(S.css), E = [], film = r => r.decls.some(d => /blend-mode$/.test(d.prop) && !/normal/.test(d.value)), FV = new Set(p.rules.filter(film).flatMap(r => r.decls.flatMap(d => [...d.value.matchAll(/var\((--[\w-]+)/g)].map(m => m[1])))), kindOf = (r, d) => film(r) || FV.has(d.prop) ? 'плёнка' : KIND(d.prop);
      p.rules.forEach(r => r.decls.forEach(d => { const t = S.css.slice(d.start, d.end), i = t.indexOf(':') + 1, v = F.each(t.slice(i), d.prop, c => fn(c, kindOf(r, d))); if (v !== t.slice(i)) E.push([d.start + i, d.end, v]); }));
      p.ats.forEach(a => { if (!a.body || !/keyframes/.test(a.name)) return; const v = a.body.replace(DECL, (m, k, s, x) => k + s + F.each(x, k, c => fn(c, KIND(k)))); if (v !== a.body) E.push([a.end - 1 - a.body.length, a.end - 1, v]); });
      E.sort((a, b) => b[0] - a[0]).forEach(([a, b, v]) => { S.css = S.css.slice(0, a) + v + S.css.slice(b); });
    }
    if (/style=|color=/i.test(S.html)) {
      const t = JP.tpl(S.html); let hit = 0;
      t.content.querySelectorAll('[style],[color],[bgcolor],[class*="bio-ink-"]').forEach(e => {
        if (solid(e)) return; if (/bio-ink-/.test(e.className)) e.className = e.className.replace(/bio-(ink|lac|rim|ex)-([0-9a-f]{6}(?:-[0-9a-f]{6})*)/g, (m, k, L) => `bio-${k}-` + L.split('-').map(x => { const c = F.read('#' + x), n = fn(c, 'рисунок'); if (!n) return x; hit = 1; return F.hexOf(n).slice(1, 7); }).join('-'));
        const s = e.getAttribute('style'); if (s) { const v = s.replace(DECL, (m, k, q, x) => k + q + each(x, k.toLowerCase(), c => fn(c, KIND(k.toLowerCase())), fn)); if (v !== s) { e.setAttribute('style', v); hit = 1; } }
        ['color', 'bgcolor'].forEach(a => { const v = e.getAttribute(a), c = v && F.read(v), n = c && fn(c, a === 'color' ? 'текст' : 'фон'); if (n) { e.setAttribute(a, F.hexOf(n)); hit = 1; } });
      });
      if (hit) S.html = t.innerHTML;
    }
    Object.values(S.visual).forEach(m => Object.values(m).forEach(d => Object.entries(d).forEach(([p, v]) => { if (p === '--jp-hover' && typeof v === 'string') { d[p] = v.replace(/#[\da-f]{6,8}/gi, x => F.each(x, 'color', c => fn(c, ''))); return; } if (typeof v !== 'string' || /^--jp-/.test(p) && !/^--jp-(list|scroll|run|fx)$/.test(p)) return; d[p] = F.each(v, /^--jp-/.test(p) ? 'color' : p, c => fn(c, /^--jp-/.test(p) ? '' : KIND(p))); })));
    if (S.pal) { Object.entries({ bg: 'фон', panel: 'фон', line: 'рамка', text: 'текст', accent: 'акцент', accent2: 'акцент' }).forEach(([k, kind]) => { const c = F.read(S.pal.c[k]), n = c && fn(c, kind); if (n) S.pal.c[k] = F.hexOf(n); }); S.pal.inv = Object.fromEntries(Object.entries(S.pal.inv || {}).map(([a, b]) => { const n = fn(F.read(a), ''); return [n ? F.hexOf(n) : a, b]; })); }
    Object.entries(S.keyframes || {}).forEach(([k, b]) => { S.keyframes[k] = b.replace(DECL, (m, p, s, x) => p + s + F.each(x, p, c => fn(c, KIND(p)))); });
  }
  const gather = (from = JP.S) => {
    const M = new Map(); walk(JSON.parse(JSON.stringify(from)), (c, kind) => { if (!c.a || !kind) return; const k = F.hexOf(c), g = M.get(k) || { hex: k, n: 0, kinds: {} }; g.n++; g.kinds[kind] = (g.kinds[kind] || 0) + 1; M.set(k, g); });
    return [...M.values()].sort((a, b) => b.n - a.n);
  };
  JP.colorList = () => gather();
  const far = (a, b) => Math.hypot(...F.lab(F.read(a)).map((v, i) => v - F.lab(F.read(b))[i]));
  /* Похожие цвета приклеиваются к самому частому */
  const cluster = (L, t) => { const out = []; L.forEach(g => { const c = t && out.find(o => far(o.hex, g.hex) < t); if (c) { c.all.push(g.hex); c.n += g.n; Object.entries(g.kinds).forEach(([k, n]) => c.kinds[k] = (c.kinds[k] || 0) + n); } else out.push({ ...g, kinds: { ...g.kinds }, all: [g.hex] }); }); return out; };

  /* ---------- палитра в один щелчок ----------
     Нейтральные цвета ложатся на шкалу «фон → текст» новой палитры, яркие становятся её акцентами.
     Каждому прежнему цвету достаётся свой новый, поэтому к исходным можно вернуться. */
  const chroma = l => Math.hypot(l[1], l[2]), hue = l => Math.atan2(l[2], l[1]) * 180 / Math.PI, apart = (a, b) => Math.abs((a - b + 540) % 360 - 180);
  const restore = S => { const inv = S.pal && S.pal.inv; S.pal = null; if (inv && Object.keys(inv).length) walk(S, c => { const o = inv[F.hexOf(c)]; return o ? { ...F.read(o), a: c.a } : null; }); };
  /* Фон самой страницы Bio: нижний непрозрачный слой у блока, в котором лежит больше всего. По нему видно, светлая она или тёмная */
  const ground = S => {
    if (window.JPArea !== 'bio') return null; let best = null, len = 0;
    JP.tpl(S.html).content.querySelectorAll('[style*="background"]').forEach(e => { const n = e.innerHTML.length; if (n <= len || n < S.html.length / 2) return; let last = null; e.getAttribute('style').replace(DECL, (m, p, q, x) => { if (/^background(-color)?$/i.test(p)) each(x, p, c => { if (c.a > .8) last = c; return null; }, () => null); return m; }); if (last) { best = last; len = n; } });
    return best && F.lab(best)[0];
  };
  function repaint(S, k, c) {
    restore(S); if (!c) return; const all = gather(S).map(g => ({ ...g, l: F.lab(F.read(g.hex)) })), mid = kind => { const L = all.filter(g => g.kinds[kind] && chroma(g.l) < .12).map(g => [g.l[0], g.kinds[kind]]).sort((a, b) => a[0] - b[0]), sum = L.reduce((s, x) => s + x[1], 0); let at = 0; for (const [l, n] of L) { at += n; if (at >= sum / 2) return l; } return null; };
    let from = mid('фон'), to = mid('текст'); if (S.theme && F.read(S.theme.bg)) from = F.lab(F.read(S.theme.bg))[0]; const own = ground(S); if (own !== null) from = own; if (from === null) from = .2; if (to === null || Math.abs(to - from) < .25) to = from < .55 ? .94 : .2;
    const R = Object.fromEntries(Object.entries(c).map(([q, v]) => [q, F.lab(F.read(v))])), stops = [[0, R.bg], [.1, R.panel], [.32, R.line], [1, R.text]];
    const axis = t => { if (t <= 0) return R.bg; if (t >= 1) return R.text; const i = stops.findIndex(s => s[0] >= t), [a, A] = stops[i - 1], [b, B] = stops[i], q = (t - a) / (b - a); return A.map((v, n) => v + (B[n] - v) * q); };
    const loud = (l, t) => chroma(l) > (window.JPArea === 'bio' ? .07 : .075) && (Math.abs(t) > .3 || chroma(l) > .13), place = l => (l[0] - from) / (to - from), hot = all.filter(g => loud(g.l, place(g.l))).sort((a, b) => b.n * chroma(b.l) - a.n * chroma(a.l)), main = hot[0] && hot[0].l, other = main && (hot.find(g => apart(hue(g.l), hue(main)) > 45) || {}).l;
    const used = {}, inv = {}, dark = R.text[0] > R.bg[0];
    const fit = (hex, col, kind) => { const key = hex + kind; if (used[key]) return used[key]; const l = F.lab(col), t = place(l); let n;
      if (kind === 'плёнка') { if (chroma(l) < .015) return used[key] = col; const b = main && apart(hue(l), hue(main)) > 45 ? R.accent2 : R.accent, q = chroma(l) / Math.max(.02, chroma(b)); n = [l[0], b[1] * q, b[2] * q]; }
      else if (main && loud(l, t)) { const two = apart(hue(l), hue(main)) > 45, base = two ? R.accent2 : R.accent, src = two && other || main, q = Math.max(.35, Math.min(1.15, chroma(l) / Math.max(.02, chroma(src)))); n = [Math.max(.12, Math.min(.98, base[0] + (l[0] - src[0]) * .5)), base[1] * q, base[2] * q]; if (kind === 'текст' && Math.abs(n[0] - R.bg[0]) < .3 && Math.abs(l[0] - from) > .3) n[0] = R.bg[0] + (dark ? .42 : -.42);
        /* Кнопка, на которой лежал обычный текст, остаётся под обычный текст */
        if (/фон|акцент|рисунок/.test(kind) && Math.abs(l[0] - from) < Math.abs(l[0] - to) && Math.abs(n[0] - R.text[0]) < .42) n[0] = R.text[0] + (dark ? -.42 : .42); }
      else if (kind === 'тень' && l[0] < .35) return used[key] = col; else n = axis(t);
      let o = F.unlab(n), hx = F.hexOf(o); for (let i = 1; inv[hx] && inv[hx] !== hex && i < 40; i++) { const d = (i + 1 >> 1) * (i % 2 ? 1 : -1), ch = 'bgr'[i % 3]; const z = { ...o, [ch]: Math.max(0, Math.min(255, Math.round(o[ch]) + d)) }; hx = F.hexOf(z); if (!inv[hx]) o = z; } inv[hx] = hex; return used[key] = F.read(hx); };
    walk(S, (col, kind) => { if (!col.a) return null; return { ...fit(F.hexOf(col), col, kind), a: col.a }; }); S.pal = { k, c: { ...c }, inv };
  }
  JP.repaint = repaint;
  function palettes(h) {
    const pic = c => { const i = h('i'); i.innerHTML = JPPal.pic(c); return i; }, now = JP.S.pal, tile = (k, name, c) => { const t = h('button', { class: 'pal', 'aria-pressed': k === (now ? now.k : ''), onclick: () => { unlit(); JP.change(S => repaint(S, k, c)); JP.emit('redraw'); } }, pic(c), h('span', {}, name)); return t; };
    const box = [h('h4', {}, 'Палитра страницы'), h('p', { class: 'hint' }, 'Один щелчок перекрашивает профиль, карточки, шапку и окна. Раскладка и шрифты не меняются, картинки остаются прежними.'), h('div', { class: 'pals' }, tile('', 'Исходные', null), Object.entries(JPPal.LIST).map(([k, x]) => tile(k, x.name, x.c)))];
    box.push(...JP.swatch.panel(tile));
    box.push(...JP.pickBox(tile).flat(9).filter(Boolean));
    if (now) box.splice(3, 0, h('h4', {}, 'Цвета палитры'), h('div', { class: 'palrow' }, JPPal.ROLES.map(([k, l]) => { const i = h('input', { type: 'color', value: now.c[k], 'aria-label': l }); i.oninput = () => { unlit(); live(S => repaint(S, S.pal.k, { ...S.pal.c, [k]: i.value })); }; i.onchange = () => { if (from) done(); }; return h('label', { title: l }, i, h('span', {}, l)); })));
    return box;
  }

  let near = 0, lit = null, marked = new Set(), busy = false, tone = { h: 0, s: 100, l: 0 };
  /* Пока цвет тянут, каждый шаг считается от исходного профиля: цвета не слипаются по дороге, отмена возвращает всё сразу */
  let from = null;
  const live = fn => { if (!from) { JP.snap(); from = JSON.stringify(JP.S); busy = true; } const S = JSON.parse(from); fn(S); JP.S = S; JP.refresh(); };
  const done = () => { from = null; busy = false; JP.emit('redraw'); };
  const swap = (list, to) => { const L = new Set(list), c = F.read(to); return S => walk(S, x => L.has(F.hexOf(x)) ? { ...c, a: x.a } : null); };

  /* Подсветка: обводит на холсте всё, что нарисовано этими цветами */
  const PROPS = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'boxShadow', 'textShadow', 'fill', 'stroke'];
  function show(list) {
    const d = JP.doc; if (!d) return 0; d.querySelectorAll('[data-jp-lit]').forEach(e => e.removeAttribute('data-jp-lit')); let st = d.getElementById('jp-lit'); if (!st) { st = d.createElement('style'); st.id = 'jp-lit'; st.textContent = '[data-jp-lit]{outline:2px solid #ff3df2!important;outline-offset:1px!important;box-shadow:0 0 0 1px #000!important}'; d.head.append(st); }
    if (!list) return 0; const L = new Set(list), w = d.defaultView; let n = 0;
    const used = (v, p) => { let ok = false; F.each(v, p, c => { if (c.a && L.has(F.hexOf(c))) ok = true; }); return ok; };
    d.body.querySelectorAll('*').forEach(e => { if (!e.getClientRects().length) return; const hit = pse => { const s = w.getComputedStyle(e, pse); if (pse && (s.content === 'none' || s.content === 'normal')) return false; return PROPS.some(p => { if (/^border/.test(p) && !parseFloat(s[p.replace('Color', 'Width')])) return false; if (/^(fill|stroke)$/.test(p) && !e.ownerSVGElement) return false; if (p === 'color' && !pse && ![...e.childNodes].some(x => x.nodeType === 3 && x.data.trim())) return false; const v = s[p]; return v && v !== 'none' && used(v, 'color'); }); }; if (hit(null) || hit('::before') || hit('::after')) { e.setAttribute('data-jp-lit', ''); n++; } });
    const f = d.querySelector('[data-jp-lit]'); if (f) { const r = f.getBoundingClientRect(); if (r.bottom < 0 || r.top > w.innerHeight) f.scrollIntoView({ block: 'center', behavior: 'instant' }); } return n;
  }
  const unlit = () => { if (lit) { lit = null; show(null); } };

  JP.drawColors = () => {
    const p = $('#pane-colors'); if (busy) return; const { h } = JP.ui; p.textContent = ''; if (!JP.doc) return;
    const all = gather(), L = cluster(all, near), segm = (l, o, v, go) => h('div', { class: 'segm wideseg', role: 'group', 'aria-label': l }, o.map(([k, t]) => h('button', { 'aria-pressed': k === v, onclick: () => go(k) }, t)));
    p.append(...palettes(h));
    if (!L.length) { p.append(h('p', { class: 'lead' }, 'Других своих цветов в профиле нет. Покрасьте что-нибудь справа, и цвет появится здесь.')); return; }
    [...marked].forEach(x => L.some(g => g.hex === x) || marked.delete(x));
    p.append(h('h4', {}, 'Все цвета профиля'), h('p', { class: 'hint' }, 'Одинаковые цвета собраны вместе. Смените цвет здесь, и он поменяется во всех местах. Прозрачность останется прежней.'),
      h('h4', {}, 'Считать одним цветом'), segm('Считать одним цветом', [[0, 'Точно такие'], [.035, 'Близкие'], [.08, 'Похожие']], near, v => { near = v; marked.clear(); unlit(); JP.drawColors(); }),
      h('p', { class: 'hint' }, near ? `Цветов: ${all.length}, групп: ${L.length}. Вся группа получит один общий цвет.` : `Цветов: ${all.length}`));
    p.append(h('div', { class: 'clist' }, L.map(g => {
      const c = h('input', { type: 'color', value: g.hex, 'aria-label': `Новый цвет вместо ${g.hex}` }), t = h('input', { type: 'text', value: g.hex, spellcheck: 'false', 'aria-label': `Код цвета ${g.hex}` });
      c.oninput = () => { unlit(); t.value = c.value; live(swap(g.all, c.value)); }; c.onchange = () => { if (from) done(); };
      t.onchange = () => { const n = F.read(t.value); if (!n) { JP.toast('Такого цвета нет. Пример: #ff8800 или rgba(0,0,0,.5)'); t.value = g.hex; return; } const x = F.hexOf(n); if (x === g.hex && g.all.length < 2) { t.value = x; return; } unlit(); live(swap(g.all, x)); done(); };
      t.onkeydown = e => { if (e.key === 'Enter') t.blur(); };
      const m = h('input', { type: 'checkbox', checked: marked.has(g.hex), 'aria-label': `Отметить ${g.hex}` }); m.onchange = () => { m.checked ? marked.add(g.hex) : marked.delete(g.hex); JP.drawColors(); };
      const pip = JP.pipette(x => { unlit(); live(swap(g.all, x)); done(); });
      const eye = h('button', { class: 'mini', 'aria-pressed': lit === g.hex, title: 'Показать на странице', 'aria-label': `Показать на странице ${g.hex}`, onclick: () => { if (lit === g.hex) unlit(); else { lit = g.hex; const n = show(g.all); JP.toast(n ? `Обведено на странице: ${n}` : 'Сейчас на странице не виден: он для наведения, окна или другого экрана'); } JP.drawColors(); } }); eye.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>';
      return h('div', { class: 'crow' + (lit === g.hex ? ' on' : '') }, m, c, h('div', { class: 'cinfo' }, t, h('small', {}, `${g.n}× `, Object.entries(g.kinds).sort((a, b) => b[1] - a[1]).map(x => JPLang.t(x[0])).join(', '))), g.all.length > 1 && h('span', { class: 'cmini' }, g.all.slice(0, 6).map(x => h('i', { style: 'background:' + x, title: x }))), pip, eye);
    })));
    if (marked.size > 1) { const pick = L.filter(g => marked.has(g.hex)), to = pick[0].hex; p.append(h('div', { class: 'cjoin' }, h('span', {}, `Отмечено: ${pick.length}`), h('button', { class: 'btn', onclick: () => { unlit(); live(swap(pick.flatMap(g => g.all), to)); marked = new Set(); done(); JP.toast('Объединено в один цвет. Вернуть: Ctrl+Z'); } }, h('i', { style: 'background:' + to }), 'Объединить в один цвет'))); }
    else p.append(h('p', { class: 'hint' }, 'Чтобы слить несколько цветов в один, отметьте их галочками.'));

    tone = { h: 0, s: 100, l: 0 };
    const shift = c => { let [l, a, b] = F.lab(c); const r = tone.h * Math.PI / 180, k = tone.s / 100, A = (a * Math.cos(r) - b * Math.sin(r)) * k, B = (a * Math.sin(r) + b * Math.cos(r)) * k; return F.unlab([l + tone.l / 100, A, B]); };
    const go = () => { unlit(); live(S => tone.h || tone.s !== 100 || tone.l ? walk(S, c => c.a ? { ...shift(c), a: c.a } : null) : null); };
    const slide = (k, l, min, max) => { const r = h('input', { type: 'range', min, max, value: tone[k], id: 'tone' + k }), o = h('output', {}, tone[k]); r.oninput = () => { tone[k] = +r.value; o.textContent = r.value; go(); }; r.onchange = () => { UI.toneHold = 0; }; return h('div', { class: 'field' }, h('label', { for: 'tone' + k }, l), h('div', { class: 'ctl' }, r, o)); };
    p.append(h('div', { class: 'ctone' }, h('h4', {}, 'Вся палитра сразу'), slide('h', 'Оттенок', -180, 180), slide('s', 'Насыщенность', 0, 200), slide('l', 'Светлота', -30, 30), h('p', { class: 'hint' }, 'Сдвигает все цвета вместе, их сочетание сохраняется. Когда закончите, нажмите «Готово».'), h('button', { class: 'btn full', onclick: () => { if (from) done(); } }, 'Готово')));
  };
  /* Уход с вкладки, отмена и правки на холсте */
  const stop = () => { from = null; busy = false; };
  JP.on('state', () => { stop(); lit = null; show(null); });
  JP.on('select', () => { if (busy) { stop(); JP.drawColors(); } });
  let t; JP.on('change', () => { if (UI.tab !== 'colors' || busy) return; clearTimeout(t); t = setTimeout(() => { if (UI.tab === 'colors' && !busy && !$('#pane-colors').contains(document.activeElement)) JP.drawColors(); }, 400); });
  document.addEventListener('click', e => { if (e.target.closest('#rail button') && UI.tab !== 'colors') { stop(); unlit(); } }); document.addEventListener('pointerdown', e => { if (busy && !e.target.closest('#pane-colors')) stop(); }, true);
  JP.colorWalk = walk;
})();
