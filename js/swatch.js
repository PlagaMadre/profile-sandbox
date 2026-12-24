/* Окно выбора цвета и свои цвета. Открывается у любого поля цвета вместо окна браузера:
   поле с кругом оттенков, код, оттенки темы профиля и сохранённые свои. Свои цвета и палитры лежат в localStorage отдельно от профиля. */
(function () {
  const h = (...a) => JP.ui.h(...a), F = JPFlat, KEY = 'jp-colors-v1', MAX = 40;
  let D = { sw: [], pals: [] }; try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.sw) && Array.isArray(d.pals)) D = d; } catch (e) { /* ещё не сохраняли */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (e) { JP.toast('Браузер не смог сохранить цвета'); return false; } };

  /* ---------- цвет: оттенок, насыщенность, яркость ---------- */
  const toHsv = x => { const c = F.read(x), r = c.r / 255, g = c.g / 255, b = c.b / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b); let H = 0; if (d) H = v === r ? (g - b) / d % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(H * 60 + 360) % 360, v ? d / v : 0, v]; };
  const toHex = ([H, s, v]) => { const f = n => { const k = (n + H / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return F.hexOf({ r: f(5), g: f(3), b: f(1) }); };

  /* Оттенки темы: палитра, цвета баннера и самые частые цвета профиля */
  const theme = () => { const S = JP.S, L = [], add = v => { const c = v && F.read(v); if (!c || c.a === 0) return; const x = F.hexOf(c); if (!L.includes(x)) L.push(x); }; if (S.pal) JPPal.ROLES.forEach(([k]) => add(S.pal.c[k])); if (S.theme) ['bg', 'panel', 'line', 'text', 'accent'].forEach(k => add(S.theme[k])); JP.colorList().forEach(g => add(g.hex)); return L.slice(0, 18); };

  /* ---------- окно ---------- */
  let pop = null, inp = null, hsv = [0, 0, 0], al = 1, edit = false, sent = '';
  const close = back => { if (!pop) return; const i = inp; pop.remove(); pop = null; inp = null; edit = false; if (sent) { sent = ''; i.dispatchEvent(new Event('change', { bubbles: true })); } if (back && i.isConnected) i.focus({ preventScroll: true }); };
  const send = x => { if (!inp) return; sent = x; inp.value = x; if (inp.jpA !== undefined) inp.jpA = al; inp.dispatchEvent(new Event('input', { bubbles: true })); };
  function open(i) {
    close(); inp = i; hsv = toHsv(i.value || '#000000'); const see = i.jpA !== undefined, wake = () => { if (!al) al = 1; }, text = () => { const c = F.read(toHex(hsv)); return F.write({ ...c, a: al }); }; al = see ? i.jpA : 1;
    const dot = h('i'), area = h('div', { class: 'cp-area', tabindex: 0, role: 'slider', 'aria-label': 'Насыщенность и яркость' }, dot), hue = h('input', { type: 'range', min: 0, max: 359, class: 'cp-hue', 'aria-label': 'Оттенок' }), alpha = h('input', { type: 'range', min: 0, max: 100, class: 'cp-hue cp-al', 'aria-label': 'Непрозрачность' }), pc = h('input', { type: 'number', min: 0, max: 100, 'aria-label': 'Непрозрачность, %' }), code = h('input', { type: 'text', spellcheck: 'false', 'aria-label': 'Код цвета' }), now = h('i', { class: 'cp-now' }), rows = h('div', { class: 'cp-rows' });
    const paint = skip => { const x = toHex(hsv); area.style.setProperty('--h', `hsl(${hsv[0]} 100% 50%)`); dot.style.cssText = `left:${hsv[1] * 100}%;top:${(1 - hsv[2]) * 100}%;background:${x}`; area.setAttribute('aria-valuetext', x); if (skip !== hue) hue.value = Math.round(hsv[0]); if (skip !== code) code.value = text(); now.style.setProperty('--c', text()); alpha.style.setProperty('--c', x); if (skip !== alpha) alpha.value = Math.round(al * 100); if (skip !== pc) pc.value = Math.round(al * 100); rows.querySelectorAll('.sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === x)); };
    const take = (x, skip) => { wake(); const v = toHsv(x); if (!v[1]) v[0] = hsv[0]; hsv = v; paint(skip); send(F.hexOf(F.read(x))); };
    const move = e => { wake(); const r = area.getBoundingClientRect(); hsv = [hsv[0], Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; paint(); send(toHex(hsv)); };
    area.onpointerdown = e => { if (e.button) return; e.preventDefault(); area.focus({ preventScroll: true }); try { area.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ } move(e); area.onpointermove = move; area.onpointerup = area.onpointercancel = () => { area.onpointermove = null; }; };
    area.onkeydown = e => { const k = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); wake(); hsv = [hsv[0], Math.max(0, Math.min(1, hsv[1] + k[0])), Math.max(0, Math.min(1, hsv[2] + k[1]))]; paint(); send(toHex(hsv)); };
    alpha.oninput = e => { e.stopPropagation(); al = alpha.value / 100; paint(alpha); send(toHex(hsv)); }; pc.oninput = e => { e.stopPropagation(); al = Math.max(0, Math.min(100, +pc.value || 0)) / 100; paint(pc); send(toHex(hsv)); }; alpha.onchange = pc.onchange = e => { e.stopPropagation(); paint(); };
    hue.oninput = e => { e.stopPropagation(); wake(); hsv[0] = +hue.value; paint(hue); send(toHex(hsv)); }; hue.onchange = e => e.stopPropagation();
    code.oninput = e => { e.stopPropagation(); const v = code.value.trim(), c = /^#?([\da-f]{3}|[\da-f]{6})$/i.test(v) ? F.read(v[0] === '#' ? v : '#' + v) : /^#[\da-f]{8}$|^rgb.*\)$/i.test(v) ? F.read(v) : null; if (!c) return; if (see && /^rgb|^#[\da-f]{8}$/i.test(v)) { al = c.a; hsv = toHsv(F.hexOf(c)); paint(code); return send(F.hexOf(c)); } take(F.hexOf(c), code); }; code.onchange = e => { e.stopPropagation(); paint(); };
    const chip = (x, mine) => h('button', { class: 'sw' + (mine && edit ? ' cut' : ''), 'data-c': x, style: 'background:' + x, title: x, 'aria-label': (mine && edit ? 'Убрать цвет ' : 'Взять цвет ') + x, onclick: () => { if (mine && edit) { D.sw = D.sw.filter(q => q !== x); if (!D.sw.length) edit = false; keep(); fill(); } else take(x); } });
    const fill = () => {
      const L = theme(); rows.textContent = '';
      rows.append(h('h4', {}, 'Оттенки темы'), L.length ? h('div', { class: 'sws' }, L.map(x => chip(x))) : h('p', { class: 'hint' }, 'Появятся, когда вы выберете палитру или покрасите что-нибудь.'),
        h('div', { class: 'cp-h' }, h('h4', {}, 'Мои оттенки'), D.sw.length ? h('button', { class: 'link', 'aria-pressed': edit, onclick: () => { edit = !edit; fill(); } }, edit ? 'готово' : 'изменить') : ''),
        h('div', { class: 'sws' }, D.sw.map(x => chip(x, true)), !edit && h('button', { class: 'sw cp-add', title: 'Сохранить текущий цвет', 'aria-label': 'Сохранить текущий цвет', onclick: () => { const x = toHex(hsv); if (D.sw.includes(x)) return JP.toast('Этот цвет уже сохранён'); D.sw = [x, ...D.sw].slice(0, MAX); keep(); fill(); } }, '+'))); paint(code);
    };
    pop = h('div', { class: 'cp', role: 'dialog', 'aria-label': 'Выбор цвета' }, area, hue, see && h('div', { class: 'cp-a' }, alpha, pc, h('span', {}, '%')), h('div', { class: 'cp-code' }, now, code, JP.pipette(x => take(x))), rows);
    pop.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === 'Enter' && (e.target === code || e.target === pc)) close(true); };
    (i.closest('dialog[open]') || document.body).append(pop); fill();
    const r = i.getBoundingClientRect(), w = pop.offsetWidth, H = pop.offsetHeight; pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; pop.style.top = (r.bottom + 6 + H < innerHeight - 8 ? r.bottom + 6 : Math.max(8, Math.min(innerHeight - H - 8, r.top - H - 6))) + 'px'; area.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const i = e.target.closest && e.target.closest('input[type=color]'); if (!i || i.disabled) return; e.preventDefault(); if (inp === i) close(true); else open(i); }, true);
  document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && e.target !== inp && !(e.target.closest && e.target.closest('label') && e.target.closest('label').contains(inp))) close(); }, true);
  addEventListener('blur', () => setTimeout(() => { if (pop && document.activeElement && document.activeElement.localName === 'iframe') close(); })); addEventListener('resize', () => close());

  /* ---------- свои палитры во вкладке «Цвета» ---------- */
  /* Без палитры шесть ролей собираются из того, что сейчас на странице */
  const roles = () => {
    if (JP.S.pal) return { ...JP.S.pal.c }; const d = JP.doc, w = d.defaultView, at = (s, p) => { const e = d.querySelector(s), c = e && F.read(w.getComputedStyle(e)[p]); return c && c.a > .3 ? F.hexOf(c) : ''; }, L = JP.colorList(), top = (k, no = []) => (L.find(g => g.kinds[k] && !no.includes(g.hex)) || {}).hex || '', T = JP.S.theme || {}, X = v => { const c = v && F.read(v); return c && c.a > .3 ? F.hexOf(c) : ''; }, vivid = g => { const l = F.lab(F.read(g.hex)); return Math.hypot(l[1], l[2]) > .07; }, hot = L.filter(vivid).map(g => g.hex);
    const bg = X(T.bg) || at('.pp-page-background', 'backgroundColor') || top('фон') || '#16151b', text = X(T.text) || at('.profile-about-me', 'color') || top('текст') || '#eeeeee', accent = X(T.accent) || hot[0] || at('.pp-uc-title', 'color') || text;
    return { bg, panel: X(T.panel) || top('фон', [bg]) || at('.pp-cc-wrapper', 'backgroundColor') || bg, line: X(T.line) || top('рамка') || '#555555', text, accent, accent2: hot.find(x => x !== accent) || at('.pp-cc-creator-name', 'color') || accent };
  };
  const save = () => { const n = D.pals.reduce((m, p) => Math.max(m, +(/(\d+)$/.exec(p.name) || [])[1] || 0), 0) + 1, p = { id: 'my-' + Date.now().toString(36), name: JPLang.t('Моя палитра') + ' ' + n, c: roles() }; D.pals.push(p); if (keep()) JP.toast('Палитра сохранена'); if (JP.S.pal) { JP.S.pal.k = p.id; JP.save(); } JP.drawColors(); const f = document.querySelector(`[data-pal="${p.id}"] input`); if (f) { f.focus(); f.select(); } };
  JP.swatch = {
    name: k => (D.pals.find(p => p.id === k) || {}).name || '', get data() { return D; },
    panel: tile => [h('h4', {}, 'Мои палитры'), D.pals.length ? h('div', { class: 'pals mypals' }, D.pals.map(p => {
      const nm = h('input', { type: 'text', value: p.name, maxlength: 24, 'aria-label': 'Название палитры', translate: 'no' }); nm.onchange = () => { p.name = nm.value.trim() || p.name; nm.value = p.name; keep(); }; nm.onkeydown = e => { if (e.key === 'Enter') nm.blur(); };
      return h('div', { class: 'mypal', 'data-pal': p.id }, tile(p.id, p.name, p.c), nm, h('button', { class: 'mini', title: 'Удалить палитру', 'aria-label': 'Удалить палитру', onclick: () => { const i = D.pals.indexOf(p); D.pals.splice(i, 1); keep(); JP.drawColors(); JP.toast('Палитра удалена. Профиль остался в её цветах'); } }, '×'));
    })) : h('p', { class: 'hint' }, 'Здесь появятся ваши наборы цветов. Их можно применять к любому профилю.'), h('button', { class: 'btn full', id: 'palSave', onclick: save }, 'Сохранить нынешние цвета')]
  };
  /* Цвета и палитры из файла с копией */
  JP.swatch.join = d => { const hex = x => /^#[\da-f]{6}$/i.test(x), P = JSON.stringify; (Array.isArray(d.sw) ? d.sw : []).forEach(x => { if (hex(x) && !D.sw.includes(x) && D.sw.length < MAX) D.sw.push(x); }); (Array.isArray(d.pals) ? d.pals : []).forEach(x => { if (x && x.c && Object.values(x.c).every(v => typeof v === 'string' && /^[#\w(),.%\s-]+$/.test(v)) && !D.pals.some(y => P(y) === P(x) || y.k && y.k === x.k)) D.pals.push(x); }); keep(); };
})();
