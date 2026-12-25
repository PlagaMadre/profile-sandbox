/* Пипетка и палитра из картинки (вкладка «Цвета»). Картинки разбираются прямо в браузере и никуда не отправляются. */
(function () {
  const F = JPFlat, { UI } = JP, PIP = 'M14 6l4 4M12.5 7.5l4 4L8 20H4v-4zM15 5l1.5-1.5a2.1 2.1 0 0 1 3 3L18 8';
  let held = '', src = '', found = null, recent = [], busy = false;
  JP.canPick = 'EyeDropper' in window;
  /* Берёт цвет с любого места экрана */
  JP.pickColor = async go => { try { const r = await new EyeDropper().open(), c = F.read(r.sRGBHex); if (c) go(F.hexOf(c)); } catch (e) { if (e && e.name !== 'AbortError') JP.toast('Браузер не дал взять цвет с экрана'); } };
  JP.pipette = go => JP.canPick && JP.ui.h('button', { class: 'mini pip', type: 'button', title: 'Взять цвет с экрана', 'aria-label': 'Взять цвет с экрана', onclick: () => JP.pickColor(go) }, JP.ui.glyph(PIP));
  const hold = x => { held = x; recent = [x, ...recent.filter(q => q !== x)].slice(0, 10); JP.drawColors(); };

  /* ---------- разбор картинки ---------- */
  const load = u => new Promise((ok, no) => { const i = new Image(); if (/^https?:/i.test(u) && !u.startsWith(location.origin + '/')) { i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; } i.onload = () => ok(i); i.onerror = no; i.src = u; });
  function pixels(img) {
    const k = Math.min(1, 110 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), x = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, out = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) out.push(F.lab({ r: d[i], g: d[i + 1], b: d[i + 2] })); return out;
  }
  const chroma = l => Math.hypot(l[1], l[2]), dist = (a, b) => (a[0] - b[0]) ** 2 + 2.2 * ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  /* Группы похожих цветов: начинаем с самых далёких друг от друга, поэтому маленькие яркие пятна не теряются */
  function groups(L, k) {
    const step = Math.max(1, Math.floor(L.length / 5000)), S = L.filter((_, i) => i % step === 0); if (!S.length) return []; const mean = A => A.reduce((s, l) => s.map((v, i) => v + l[i] / A.length), [0, 0, 0]); let C = [mean(S)]; const near = S.map(l => dist(l, C[0]));
    while (C.length < k) { let b = 0; near.forEach((v, i) => { if (v > near[b]) b = i; }); if (near[b] < .0009) break; C.push(S[b]); S.forEach((l, i) => { near[i] = Math.min(near[i], dist(l, S[b])); }); }
    let own = []; for (let n = 0; n < 14; n++) { own = C.map(() => []); S.forEach(l => { let b = 0, m = 1e9; C.forEach((c, i) => { const f = dist(l, c); if (f < m) { m = f; b = i; } }); own[b].push(l); }); C = C.map((c, i) => own[i].length ? mean(own[i]) : c); }
    const out = []; C.map((l, i) => ({ l, n: own[i].length / S.length })).filter(g => g.n > .002).sort((a, b) => b.n - a.n).forEach(g => { const t = out.find(o => dist(o.l, g.l) < .0022); if (t) t.n += g.n; else out.push(g); }); return out.slice(0, 8);
  }
  const hex = l => F.hexOf(F.unlab(l)), hue = l => Math.atan2(l[2], l[1]), turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 180 / Math.PI;
  /* Шесть ролей палитры страницы: фон и текст берут оттенок картинки, акценты — её самые яркие цвета */
  function build(G, dark) {
    const base = G.slice().sort((a, b) => b.n * (dark ? 1.1 - b.l[0] : b.l[0] + .1) - a.n * (dark ? 1.1 - a.l[0] : a.l[0] + .1))[0].l, tone = (L, c) => { const q = chroma(base), k = q ? Math.min(c, q) / q : 0; return hex([L, base[1] * k, base[2] * k]); };
    const hot = G.slice().sort((a, b) => chroma(b.l) * (b.n + .03) ** .35 - chroma(a.l) * (a.n + .03) ** .35), one = hot[0].l, two = (hot.find(g => g.l !== one && chroma(g.l) > .035 && turn(hue(g.l), hue(one)) > 35) || {}).l;
    const loud = (l, add) => { let c = chroma(l); const a = hue(l) + (add || 0), C = Math.max(c < .02 ? 0 : .085, Math.min(.2, c)), L = dark ? Math.max(.68, Math.min(.84, l[0])) : Math.max(.36, Math.min(.5, l[0])); return hex([L, Math.cos(a) * C, Math.sin(a) * C]); };
    return dark ? { bg: tone(.165, .03), panel: tone(.225, .035), line: tone(.38, .05), text: tone(.93, .02), accent: loud(one), accent2: loud(two || one, two ? 0 : .9) } : { bg: tone(.93, .025), panel: tone(.98, .012), line: tone(.8, .04), text: tone(.24, .035), accent: loud(one), accent2: loud(two || one, two ? 0 : .9) };
  }
  async function use(u) {
    src = u; found = null; busy = true; JP.drawColors(); try { const G = groups(pixels(await load(u)), 12); if (!G.length) throw 0; found = { sw: G.map(g => hex(g.l)), dark: build(G, true), light: build(G, false) }; } catch (e) { src = ''; JP.toast('Браузер не может прочитать эту картинку с чужого сайта. Скачайте её и выберите файлом'); } busy = false; JP.drawColors();
  }
  const pics = () => { const d = JP.doc, L = []; if (!d) return L; const add = u => { if (u && !/^data:image\/svg/i.test(u) && !/^https?:\/\/([\w-]+\.)*(placehold\.co|placeholder\.com|dummyimage\.com)\//i.test(u) && /* серые заглушки в палитру не нужны */ !L.includes(u)) L.push(u); }; d.querySelectorAll('.pp-uc-avatar img, img.pp-uc-avatar, .pp-uc-background img').forEach(i => { const w = i.getBoundingClientRect().width; if (!i.closest('[class*="badge"]') && !(w && w < 48)) add(i.currentSrc || i.src); }); /* бейджи и галочки не предлагаем */ d.querySelectorAll('.pp-page-background,#jp-bio *').forEach(e => { const m = /url\(["']?([^"')]+)/.exec(d.defaultView.getComputedStyle(e).backgroundImage); if (m) add(m[1]); }); if (JP.area) d.querySelectorAll('[data-slot=pic],#jp-bio img').forEach(i => add(i.currentSrc || i.src)); d.querySelectorAll('img.pp-cc-avatar').forEach(i => add(i.currentSrc || i.src)); return L.slice(0, 11); };
  const paint = (p, v) => { if (!JP.sel.length) return JP.toast('Сначала выделите элемент на странице'); JP.snap(); JP.sel.forEach(d => { const s = JP.targetSel(d), c = JP.doc.defaultView.getComputedStyle(JP.elOf(d), JP.pseudo || null); JP.put(s, { [p]: v, ...(p === 'background-color' && c.backgroundImage !== 'none' && /gradient/.test(c.backgroundImage) && !JP.hasGrad(s, JP.elOf(d)) ? { 'background-image': 'none' } : {}), ...(p === 'border-color' ? { ...(c.borderTopStyle === 'none' ? { 'border-style': 'solid' } : {}), ...(!parseFloat(c.borderTopWidth) ? { 'border-width': '2px' } : {}) } : {}) }); JP.render(); }); JP.refresh(); JP.emit('redraw'); };

  /* tile рисует кнопку палитры, как у готовых */
  JP.pickBox = tile => {
    const { h, glyph } = JP.ui, L = pics(), file = h('input', { type: 'file', accept: 'image/*', hidden: true }); file.onchange = () => { const f = file.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => use(r.result); r.readAsDataURL(f); };
    if (src && !L.includes(src)) L.unshift(src); const chip = c => h('button', { class: 'sw', style: 'background:' + c, title: c, 'aria-label': 'Взять цвет ' + c, 'aria-pressed': c === held, onclick: () => hold(c) });
    const out = [h('h4', {}, 'Цвета из картинки'), h('p', { class: 'hint' }, 'Выберите картинку со страницы или свой файл. Песочница соберёт из неё палитру.'),
      h('div', { class: 'picks' }, L.map((u, i) => h('button', { class: 'pk', 'aria-pressed': u === src, 'aria-label': 'Картинка ' + (i + 1), onclick: () => use(u) }, h('img', { src: u, alt: '', loading: 'lazy' }))), h('label', { class: 'pk pkf', title: 'Выбрать файл', tabindex: 0, role: 'button', onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } } }, '+', file))];
    if (busy) out.push(h('p', { class: 'hint' }, 'Разбираю картинку…')); if (found) out.push(h('div', { class: 'sws' }, found.sw.map(chip)), h('div', { class: 'pals' }, tile('pic-dark', 'Тёмная', found.dark), tile('pic-light', 'Светлая', found.light)));
    if (JP.canPick) out.push(h('button', { class: 'btn full pipb', onclick: () => JP.pickColor(hold) }, glyph(PIP), h('span', {}, 'Взять цвет с экрана')));
    if (held) out.push(h('div', { class: 'held' }, h('i', { style: 'background:' + held }), h('div', {}, h('div', { class: 'heldt' }, h('code', {}, held), h('button', { class: 'link', onclick: async () => { try { await navigator.clipboard.writeText(held); JP.toast('Код цвета скопирован'); } catch (e) { JP.toast('Браузер не дал скопировать. Код: ' + held); } } }, 'скопировать')), h('div', { class: 'palette' }, [['Фон', 'background-color'], ['Текст', 'color'], ['Рамка', 'border-color']].map(([t, p]) => h('button', { class: 'btn small', title: 'Покрасить выделенный элемент', onclick: () => paint(p, held) }, t))))), recent.length > 1 && h('div', { class: 'sws small' }, recent.map(chip)));
    return out;
  };
  JP.pickParts = { groups, build, hex };
})();
