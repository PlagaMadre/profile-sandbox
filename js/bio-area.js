/* Рабочая область «Bio бота»: index.html?bio.
   Инструменты те же, что у профиля: все они пишут правки в JP.S. Здесь меняется только то, во что эти правки превращаются:
   в описании бота нет <style>, поэтому каждое правило раскладывается по тегам в style="…", а код отдаётся одной строкой.
   Страница под холстом — копия настоящей страницы бота. Что сайт сделает с кодом, решает js/bio-clean.js. */
(function () {
  if (window.JPArea !== 'bio') return;
  const { $, UI } = JP, B = JPBio, L = s => JPLang.t(s), wide = 1458, small = 390;
  const BOT = { name: 'KIRA-09', author: 'Your_Name', pic: '', tags: 'Female, Robot, Sci-Fi, Dominant, #cyberpunk, #bountyhunter', chats: '9.7k', msgs: '214k', likes: '1.2k', dates: ['Nov 2, 2025', 'Dec 18', 'Nov 4, 2025'], tokens: '3.4k', limit: true }, FACE = 'img/test/cyb-oni.webp';
  if (UI.bot && UI.bot.name === 'Character name') UI.bot = null; const plain = b => !b || ['name', 'author', 'pic', 'tags'].every(k => b[k] === BOT[k]); UI.bot = { ...BOT, ...(UI.bot || {}) }; UI.auto = false; UI.scope = 'base'; UI.cards = 0; UI.w = UI.w <= 768 ? small : wide; UI.h = UI.w === small ? 844 : 900; if (/^(html|css)$/.test(UI.dock)) UI.dock = 'all';
  const HIDE = ['card', 'tags', 'words', 'motion', 'page', 'win', 'learn']; if (HIDE.includes(UI.tab)) UI.tab = 'banner';
  /* Чего в описании бота быть не может: наведение, ::before, открытие со своей анимацией, полосы прокрутки */
  JP.skip = new Set(['Состояния', 'Открытие и закрытие', 'Прокрутка', 'Иконка', 'Примеры тегов']);

  /* ---------- страница ---------- */
  const kind = () => (UI.w <= 768 ? 'phone' : 'desk'), service = (/<style>(\.jp-edit [\s\S]*?)<\/style>/.exec(JPSite.doc('', '', 0)) || ['', ''])[1];
  let shown = '';
  JPSite.doc = () => { shown = kind(); return B.doc(shown, UI.guest).replace('<html ', '<html id="jp-html" ').replace('</head>', () => `<style id="jp-user"></style><style id="jp-live"></style><style id="jp-force"></style><style>${service}#jp-cards{display:none}.jp-crop .pp-top-bar-inner{width:${Math.round(wide / 2 + 28)}px!important;max-width:none!important;margin:0!important;box-sizing:border-box}.jp-crop .pp-top-bar-inner :is(.pp-top-bar-search-spacer-top,.pp-top-bar-search-spacer-bottom,.pp-top-bar-create-char){display:none}.jp-crop .pp-top-bar-inner .pp-top-bar-left{flex:none!important;width:auto!important;max-width:none!important}.jp-crop .pp-top-bar-inner .pp-top-bar-tabs{flex:none;width:auto;overflow:visible}.jp-crop .pp-top-bar-inner .profile-top-bar-search-wrapper{position:static;transform:none;flex:1 1 0;width:auto;min-width:0;margin:0 14px}${shown === 'phone' ? 'html{scrollbar-width:none}' : ''}#jp-bio:empty::after{content:attr(data-empty);display:grid;place-items:center;min-height:120px;padding:16px;border:1px dashed #ffffff40;border-radius:8px;color:#ffffffa6;text-align:center}</style></head>`).replace('data-slot="bio"', 'data-slot="bio" id="jp-bio"').replace('</body>', '<div id="jp-cards"></div></body>'); };
  JP.fonts = () => { /* шрифты сайта уже стоят в самой странице */ };
  const empty = () => { const b = JP.doc && JP.doc.getElementById('jp-bio'); if (b) b.dataset.empty = L('Здесь будет Bio. Выберите блок слева или вставьте готовый код'); };
  JP.on('doc', () => { auto(); bot(); around(); empty(); crop(UI.w); }); JP.on('lang', empty);

  /* ---------- CSS в теги ---------- */
  const STATE = /::|:(before|after|hover|active|focus|focus-within|focus-visible|target|checked|visited|has)(?![\w-])/, NOPROP = /^(--|transition|will-change|content$|scrollbar|animation-timeline)/;
  const weight = s => { const t = s.replace(/:where\([^()]*\)/g, ''), n = re => (t.match(re) || []).length; return n(/#[\w-]+/g) * 1e4 + n(/\.[\w-]+|\[[^\]]*\]|:(?!:|not|is|where)[\w-]+/g) * 100 + n(/(^|[\s>+~(])[a-z][\w-]*/gi); };
  /* Высота блока с блоками внутри — это «не меньше»: когда место кончается, он вытягивается сам */
  const FIXED = /^(?!0(\.0*)?px)[\d.]+(px|em|rem|vh|vw)$/, nests = e => /^(div|section|article|details|figure)$/.test(e.localName) && [...e.children].some(c => B.BLOCK.has(c.localName) || c.localName === 'img') && !/hidden|auto|scroll|clip/.test(B.getCss(e, 'overflow') + B.getCss(e, 'overflow-y'));
  let seenHtml = null, tree = null;
  const grown = (s, D) => {
    if (!D.some(d => d.p === 'height' && FIXED.test(d.v)) || D.some(d => /^overflow/.test(d.p) && d.v !== 'visible')) return D; if (seenHtml !== JP.S.html) { seenHtml = JP.S.html; tree = JP.tpl(seenHtml).content; } let e = null; try { e = tree.querySelector(s.replace(/^\s*((#root|#jp-bio)\s+)+/, '')); } catch (x) { /* селектор страницы, не Bio */ }
    return e && nests(e) ? D.flatMap(d => d.p === 'height' ? [{ ...d, p: 'height', v: 'auto' }, { ...d, p: 'min-height', v: /px$/.test(d.v) && window.JPBioFlow ? JPBioFlow.soft(parseFloat(d.v), 160) : d.v }] : d.p === 'max-height' ? [] : [d]) : D;
  };
  /* То же для подложки, высота которой записана прямо в теге */
  const stretch = f => { const own = [...f.children].filter(e => !JPBioHook.is(e)), r = own.length === 1 && own[0]; if (!r || !nests(r)) return f; const v = B.getCss(r, 'height'), m = B.getCss(r, 'max-height'); if (FIXED.test(v)) { B.setCss(r, 'height', ''); B.setCss(r, 'min-height', v); } if (FIXED.test(m)) B.setCss(r, 'max-height', ''); return f; };
  let lost = {};
  function rulesOf(css, raw) {
    const out = []; lost = {}; JPCss.parse(css).rules.forEach((r, i) => {
      if (r.media) { if (!/reduced-motion/.test(r.media)) lost.media = 1; return; }
      const D = r.decls.map(d => ({ p: d.prop, v: d.value.replace(/\s*!important\s*$/, ''), imp: /!important\s*$/.test(d.value) || d.important })).filter(d => !NOPROP.test(d.p) && !/^--/.test(d.p)); if (!D.length) return;
      JPCss.splitSel(r.selector).forEach(s => { if (STATE.test(s)) { lost.state = 1; return; } out.push({ s, w: weight(s), i, D: raw ? D : grown(s, D) }); });
    }); return out;
  }
  /* translate, rotate и scale записываются одним transform: он на живом боте проверен. Порядок тот же, что у браузера */
  const turn = o => {
    const out = ['translate', 'rotate', 'scale'].map(k => { const v = o.get(k); if (v === undefined || v.includes('var(')) return ''; o.delete(k); return v === 'none' ? '' : `${k}(${v.trim().split(/\s+(?![^(]*\))/).join(',')})`; }).filter(Boolean); if (!out.length) return;
    const t = o.get('transform'); o.delete('transform'); o.set('transform', [...out, t && t !== 'none' ? t : ''].filter(Boolean).join(' '));
  };
  /* Кто победил бы в обычном CSS, тот и остаётся в теге */
  function bake(html, css, raw) {
    const t = JP.tpl(html); if (!css.trim()) return t.content; const R = rulesOf(css, raw), D0 = t.content.ownerDocument, root = D0.createElement('div'), slot = D0.createElement('div'); root.id = 'root'; slot.id = 'jp-bio'; slot.append(t.content); root.append(slot);
    const M = new Map(); R.forEach(r => { let L = []; try { L = root.querySelectorAll(r.s); } catch (e) { return; } L.forEach(e => { if (e === slot) return; if (!M.has(e)) M.set(e, []); r.D.forEach((d, k) => M.get(e).push({ p: d.p, v: d.v, k: [d.imp ? 2 : 0, r.w, r.i, k] })); }); });
    M.forEach((D, e) => {
      B.decls(e.getAttribute('style')).forEach(([p, v], k) => { const imp = /!important\s*$/.test(v); D.push({ p, v, k: [imp ? 3 : 1, 0, 0, k] }); });
      D.sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2] || a.k[3] - b.k[3]); const o = new Map(); D.forEach(d => { o.delete(d.p); o.set(d.p, d.v); }); turn(o); e.setAttribute('style', [...o].map(([p, v]) => `${p}:${v}`).join(';') + ';');
    });
    const f = D0.createDocumentFragment(); f.append(...slot.childNodes); return f;
  }
  /* Палитра уже вписана в цвета самих тегов. Её правила для профиля (шапка, окна, наведение) в Bio не нужны */
  const build = JP.buildCss, MARK = '/* ═══ [visual]', parts = () => { const p = JP.S.pal; JP.S.pal = null; let css; try { css = build({ flat: true }); } finally { JP.S.pal = p; } const i = css.lastIndexOf(MARK); return i < 0 ? [css, ''] : [css.slice(0, i), css.slice(i)]; };
  const pack = L => L.map(r => `${r.s} {${r.D.map(d => `${d.p}: ${d.v}${d.imp ? ' !important' : ''}`).join(';')}}`).join('\n');
  /* Пока правят мышкой, эти правки идут отдельным стилем: так холст отзывается сразу. В «Просмотре» на странице стоит ровно тот код, который копируется */
  const editing = () => UI.mode === 'edit';
  JP.buildCss = () => editing() ? MARK + ' ═══ */\n' + pack(rulesOf(parts()[1]).map(r => (UI.guest ? { ...r, D: r.D.map(d => (d.p === 'font-family' ? { ...d, v: JPBioFont.back(d.v) } : d)) } : r))) : '';
  JP.bioHtml = () => { const t = JP.tpl(JP.S.html); t.content.querySelectorAll('*').forEach((e, i) => e.setAttribute('data-jps', i)); const [a, b] = parts(), box = document.createElement('div'); box.append(B.render(stretch(bake(t.innerHTML, editing() ? a : a + b))).out); return (UI.guest ? JPBioFont.wear(box) : box).innerHTML; };
  /* Номера и служебные классы в код не идут: после раскладки по тегам они ничего не значат */
  const quotes = s => s.replace(/ style="[^"]*"/g, m => m.replace(/&lt;/g, '<').replace(/&gt;/g, '>')).replace(/="([^"]*&quot;[^"]*)"/g, (z, v) => v.includes("'") ? z : `='${v.replace(/&quot;/g, '"')}'`);
  /* Имена классов из чужого CSS в коде больше не нужны, а совпасть с классом сайта могут: .box на Janitor обрезает всё, что выступает за край */
  const namesOf = css => [...new Set([...css.replace(/\{[^{}]*\}/g, '{}').matchAll(/\.([a-z_][\w-]*)/gi)].map(m => m[1]))];
  function ready(num) {
    const t = JP.tpl(JP.S.html); if (num) t.content.querySelectorAll('*').forEach((e, i) => e.setAttribute('data-b', i)); const f = stretch(bake(t.innerHTML, parts().join('\n'))); JPBioFont.wear(f); namesOf(parts()[0]).forEach(c => f.querySelectorAll('.' + c).forEach(e => e.classList.remove(c)));
    f.querySelectorAll('[data-bio-own],[data-bio-was]').forEach(e => { e.removeAttribute('data-bio-own'); e.removeAttribute('data-bio-was'); }); f.querySelectorAll('[class]').forEach(e => { [...e.classList].filter(c => /^(jp-\d+|bio-[\w-]+)$/.test(c)).forEach(c => e.classList.remove(c)); if (!e.classList.length) e.removeAttribute('class'); }); return f;
  }
  /* То же дерево, но правки мышкой уже внутри тегов, а служебные классы на месте: с ним работает проверка вёрстки */
  const inline = () => bake(JP.S.html, parts()[1]);
  /* Размеры и сдвиги мышкой пишутся долями: у читателя другая ширина окна, и пиксели разошлись бы */
  const frameW = () => { const b = JP.doc && JP.doc.getElementById('jp-bio'); return b && b.clientWidth || 622; }, soleRoot = e => !!e && !!e.parentElement && e.parentElement.id === 'jp-bio' && [...e.parentElement.children].filter(x => !JPBioHook.is(x)).length === 1;
  const slides = e => { for (let p = e.parentElement; p && p.id !== 'jp-bio'; p = p.parentElement) if (/auto|scroll/.test(JP.doc.defaultView.getComputedStyle(p).overflowX)) return true; return false; };
  const fluidW = (e, v, raw) => { if (soleRoot(e)) return Math.min(100, JPUnits.to(e, 'width', v, 'px', '%', '', true)) + '%'; const q = JPUnits.read(raw); if (v < 97 || slides(e) || q && q.u && !/^(px|%)$/.test(q.u)) return JPUnits.keep(e, 'width', v, raw); return JPUnits.to(e, 'width', v, 'px', '%', '', true) + '%'; };
  const grows = e => { const s = JP.peekBase0({ bio: +e.dataset.jps }), w = (s && JP.S.visual.base[s] || {}).width || B.getCss(e, 'width'); return /%$/.test(w) || !w && e.localName !== 'img' && !/^inline/.test(JP.doc.defaultView.getComputedStyle(e).display) && e.offsetWidth > frameW() * .3; };
  const shiftX = (e, x) => Math.abs(x) < 8 || e.dataset.jps === undefined ? Math.round(x) + 'px' : grows(e) ? +(x / Math.max(1, e.offsetWidth) * 100).toFixed(2) + '%' : `calc(clamp(302px,50vw - 107px,2400px)*${(x / frameW()).toFixed(4)})`;
  /* Собирается в пустом документе: там чужие обработчики вроде onerror не срабатывают */
  const code = () => { const f = ready(), d = f.ownerDocument.createElement('div'); d.append(f); return B.mini(quotes(d.innerHTML)); };
  JP.exportCode = part => part === 'css' ? '' : B.pretty(code()); JP.buildHtml = () => code();
  JPNow.code = x => x; JPNow.undo = x => x;
  /* Код поправили руками: теперь он и есть исходник, все стили уже в тегах */
  const blankAll = S => { S.css = ''; S.visual = JP.blank().visual; S.theme = null; S.fix = {}; S.pal = S.head = null; S.keyframes = {}; };
  JP.applyDoc = (was, now) => { if (was === now) return true; const S = JP.S, html = JPBioText.adopt(B.flat(now)); blankAll(S); JP.sel = []; S.html = html; return true; };
  const read = JP.readCode; JP.readCode = text => {
    text = text.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, ''); const fence = /^\s*```[\w-]*\n([\s\S]*?)\n```\s*$/.exec(text); if (fence) text = fence[1];
    if (!/<[a-z][\w-]*[\s>/]/i.test(text) && /&lt;(div|p|span|center|img|details|h[1-6])\b/i.test(text)) { const t = document.createElement('textarea'); t.innerHTML = text; text = t.value; }
    /* Целая страница из редактора кода: нужны её стили и содержимое, а заголовок и служебные теги нет */
    if (/<(!doctype|html|body)[\s>]/i.test(text)) { const d = new DOMParser().parseFromString(text, 'text/html'), st = [...d.querySelectorAll('style')]; st.forEach(x => x.remove()); text = st.map(x => x.outerHTML).join('\n') + d.body.innerHTML; }
    if (/<style[\s>]/i.test(text)) { const S = read(text); S.html = B.mini(S.html); return S; } const S = JP.blank(); S.html = JPBioText.adopt(B.load(text)); return S; };
  JP.tidy = c => c.querySelectorAll('a[target]').forEach(a => { a.removeAttribute('target'); a.removeAttribute('rel'); });

  /* ---------- проверка ---------- */
  const LV = { cut: 'cut', warn: 'risk', note: 'info' }; let lintT;
  JP.lint = () => { clearTimeout(lintT); lintT = setTimeout(() => {
    if (!JP.doc || !JP.S) return; const go = n => () => { JP.select({ bio: n }); const e = JP.elOf({ bio: n }); if (e) e.scrollIntoView({ block: 'center' }); };
    const cure = window.JPBioCure && JPBioCure.look(), f = ready(true), out = B.render(f).issues.map(i => ({ level: LV[i.lv], where: 'view', line: 0, msg: i.text, count: i.n, pick: i.el === undefined ? null : go(+i.el), heal: cure && JPBioCure.KEYS[i.key] ? JPBioCure.heal : undefined }));
    if (lost.state) out.push({ level: 'cut', where: 'view', line: 0, msg: 'Наведение, ::before и ::after в Bio бота не работают: таких правил в теге не бывает', heal: cure && (cure.n.pseudo || cure.n.hover || cure.n.tabs || cure.n.gallery) ? JPBioCure.heal : undefined });
    if (lost.media) out.push({ level: 'risk', where: 'view', line: 0, msg: 'Отдельных правил для телефона в Bio бота нет: один код на все экраны', heal: cure && cure.n.media ? JPBioCure.heal : undefined });
    spill().forEach(([msg, n]) => out.push({ level: 'risk', where: 'view', line: 0, msg, pick: go(n) }));
    if (window.JPBioCheck) out.push(...JPBioCheck.issues()); if (window.JPBioDim) out.push(...JPBioDim.issues());
    if (JP.picIssues) out.push(...JP.picIssues());
    const o = { cut: 0, error: 1, pic: 2, risk: 3, info: 4, good: 5 }; JP.issues = out.sort((a, b) => o[a.level] - o[b.level]); JP.emit('issues');
  }, 350); };
  /* Что не помещается в рамку описания на выбранном экране: сайт такое обрезает */
  function spill(d = JP.doc, at = kind(), all) { if (!d || !d.defaultView) return []; /* превью как раз перезагружается */
    const slot = d.getElementById('jp-bio'); if (!slot) return []; const box = slot.getBoundingClientRect(), V = d.defaultView, out = [], done = [], own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()), scr = at === 'phone' ? 'На телефоне' : 'На компьютере';
    for (const e of slot.querySelectorAll(all ? '*' : '[data-jps]')) {
      if (out.length > 7) break; if (done.some(x => x.contains(e))) continue; const c = V.getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width || !r.height || c.visibility === 'hidden' || e.checkVisibility && !e.checkVisibility()) continue;
      if (e.localName !== 'marquee' && /hidden|clip/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1 && own(e) && c.textOverflow !== 'ellipsis') { out.push([`${scr} текст обрежется: ${e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)}`, +e.dataset.jps, e]); done.push(e); continue; }
      const over = Math.round(Math.max(r.right - box.right, box.left - r.left)); if (over <= 8 || c.pointerEvents === 'none' || !e.textContent.trim() && e.localName !== 'img') continue;
      let p = e.parentElement, cut = false; while (p && p !== slot) { if (V.getComputedStyle(p).overflowX !== 'visible') { cut = true; break; } p = p.parentElement; } if (cut) continue;
      out.push([`${scr} блок вылезает за рамку, край срежется, px: ${over}`, +e.dataset.jps, e]); done.push(e);
    } return out;
  }

  /* ---------- блоки ---------- */
  /* Блок надевает дизайн страницы ещё до вставки: щелчком, перетаскиванием и через «Внутрь» он приходит одинаковым */
  const fit = html => { const root = JP.tpl(JP.S.html).content, look = JPBioSkin.of(root), bare = !look || look === 'none', named = /<details[^>]* name=/.test(html); if (bare && !named) return html; const w = document.createElement('div'); w.innerHTML = B.mini(html); if (!bare) JPBioSkin.dress(w, look, JPBioSkin.count(root)); if (named) JPBioParts.apart(w, root); return w.innerHTML; };
  /* Выбрана ячейка на карте сетки: блок идёт туда, а не под выделенный */
  function add(html) {
    const cell = JP.grid.cell, box = cell && JP.grid.current(); if (box && +box.dataset.jps === cell.box) return JP.grid.add(fit(B.mini(html)));
    const sel = JP.sel.length === 1 && JP.sel[0].bio !== undefined ? JP.sel[0].bio : -1; let n = -1;
    JP.change(() => JP.editHtml((all, root) => {
      const node = JP.tpl(fit(B.mini(html))).content.firstElementChild, own = [...root.children].filter(e => !JPBioHook.is(e)), one = own.length === 1 && own[0], box = one && one.localName === 'div' && !one.classList.contains('bio-fan') && [...one.children].some(x => B.BLOCK.has(x.localName)) ? one : null; let at = all[sel];
      while (at && at.parentElement && (/^(p|h[1-6]|summary|blockquote|li|ul|ol|table|tbody|thead|tr|td|th|a|dl)$/.test(at.parentElement.localName) || !B.BLOCK.has(at.localName))) at = at.parentElement;
      if (at && at !== box) at.after(node); else if (box) { const end = box.lastElementChild; end && end.classList.contains('bio-deco') && end !== box.firstElementChild ? end.before(node) : box.append(node); } else root.append(node); n = [...root.querySelectorAll('*')].indexOf(node);
    })); JP.select({ bio: n }); const e = JP.elOf({ bio: n }); if (e) reveal(e);
  }
  const EMPTY = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 14px;';
  /* Пустая сетка два на два: дальше её меняют на карте, а блоки ставят в ячейки */
  const newGrid = () => { JP.snap(); JP.hold(() => { add(`<div style="${EMPTY}"></div>`); const n = JP.sel[0].bio; JP.grid.setRows(n, 2); JP.select({ bio: n }); }); JP.emit('state'); };
  const noGrid = h => { const n = JP.grid.all().length; return [h('p', { class: 'hint' }, 'Колонки и ряды, в ячейки которых встают блоки.'), h('button', { class: 'btn full', type: 'button', onclick: newGrid }, 'Пустая сетка'), n ? h('p', { class: 'hint' }, `В вашем Bio есть сетки: ${n}. Щёлкните по блоку в превью, и его сетка откроется здесь.`) : '']; };
  function adds(h, group) {
    const file = h('div', { class: 'openbio' }, h('button', { class: 'btn full', onclick: () => JPShelf.pick() }, 'Открыть файл с кодом'), h('p', { class: 'hint' }, 'Подойдут .html, .txt и сохранённая страница бота .mhtml. Файл можно просто перетащить в окно.')), g = group('Добавить блоки', h('p', { class: 'hint' }, 'Новый блок встаёт под выделенным. Его можно перетащить на страницу, в том числе внутрь другого блока.'), JPBioBlocks.map(([t, list]) => [h('h4', {}, t), h('div', { class: 'adds' }, list.map(([id, n, d, html]) => { const b = h('button', { class: 'add', 'data-add': id, onclick: () => { add(html); if (id === 'masked') JP.editMask(); } }), i = h('span', { class: 'ico' }); i.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`; b.append(i, h('span', {}, n)); return JP.pull(b, () => B.mini(html)); }))])); g.classList.add('addgrp'); const box = document.createDocumentFragment(); box.append(file, group('Сетка', JP.area.slot = h('div', { class: 'gridslot' })), JPBioHook.panel(h, group), group('Теги в текст', JP.chips.panel()), g); return box;
  }

  /* Меню «Добавить внутрь», «Внутри блока» и правая кнопка берут блоки из общего списка: здесь в нём только те, что живут в тегах без CSS */
  const swap = () => {
    if (swap.done) return; swap.done = true; const S = JPBanner.BLOCKS, mine = Object.fromEntries(JPBioBlocks.flatMap(x => x[1]).map(x => [x[0], x])); Object.keys(S).forEach(k => delete S[k]); Object.values(mine).forEach(([id, n, d, html]) => { S[id] = [n, html, '']; });
    JPBanner.html = k => (mine[k] ? fit(B.mini(mine[k][3])) : ''); JP.emptyTheme = () => null; JP.addBlock = (k, d) => { if (d) JP.sel = [d]; add(mine[k][3]); }; JP.putBlock = make => add(make()); JPShapes.KEYS.length = 0; JPSite.PARTS.length = 0;
    const icon = JPIcon.block; JPIcon.block = k => (mine[k] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${mine[k][2]}"/></svg>` : icon(k));
  };
  JP.on('doc', swap);
  const NAMES = { h1: 'Заголовок', h2: 'Заголовок', h3: 'Заголовок', h4: 'Заголовок', h5: 'Заголовок', h6: 'Заголовок', marquee: 'Бегущая строка', details: 'Раскрывашка', summary: 'Шапка раскрывашки', ol: 'Список', blockquote: 'Цитата', hr: 'Линия', table: 'Таблица', tr: 'Строка', td: 'Ячейка', th: 'Ячейка', strong: 'Выделенный текст', em: 'Курсив', i: 'Курсив' };
  const name = JP.blockName; JP.blockName = e => {
    const sl = window.JPBioParts && e.classList.contains('bio-part') && JPBioParts.SLOTS[JPBioParts.slotOf(e)]; if (sl) return sl[0]; if (e.classList.contains('bio-pair')) return 'Ряд'; if (NAMES[e.localName]) return NAMES[e.localName]; if (!/^(div|span|section|article)$/.test(e.localName)) return name(e);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return 'Текст'; if (!e.children.length) return /background|border|box-shadow|clip-path/.test(e.getAttribute('style') || '') ? 'Украшение' : 'Пустой блок'; const d = B.getCss(e, 'display'); return /grid/.test(d) ? 'Сетка' : /flex/.test(d) ? 'Ряд' : 'Блок';
  };
  $('#cmpTitle').textContent = 'Bio на разных экранах'; const rail = $('#rail [data-tab=demo]'); if (rail) rail.lastChild.data = 'Бот';

  /* ---------- бот: чем заполнена страница вокруг Bio ---------- */
  const TALK = [['night_owl', 'pearl', 'I stayed up way too late for this one. It remembered a joke I made forty messages ago.', 'Dec 19', 48], ['marrow.and.co', 'melvin', 'The intro is so good I read it twice before typing anything', 'Dec 12', 31], ['softstatic', 'teaparty', 'Came here for the picture, stayed for the writing. 10/10', 'Nov 28', 17], ['juniperr', 'winter-tale', 'Would you ever do a sequel? I need to know what happens next.', 'Nov 9', 6]];
  const WHO = ['ashfall', 'night_owl', 'lune.writes', 'marrow.and.co', 'velvetriot', 'softstatic', 'oldharbor', 'juniperr', 'papercrane'];
  const own = {}, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), known = x => Object.values(JPSite.TAGS).find(t => t.replace(/^\S+\s/, '').toLowerCase() === x.toLowerCase()) || x;
  function bot(d = JP.doc, at = shown) {
    const b = UI.bot; if (!d) return; const all = (s, f) => d.querySelectorAll(`[data-slot=${s}]`).forEach(f), text = (s, t) => all(s, e => { e.textContent = t; }), put = (html, t) => { const x = d.createElement('template'); x.innerHTML = html; const e = x.content.firstElementChild; e.querySelector('span').textContent = t; return e; };
    text('name', b.name); text('author', '@' + b.author.replace(/^@/, '')); all('pic', e => { e.onerror = () => { e.onerror = null; if (b.spare) e.src = b.spare; }; e.src = b.pic || FACE; }); d.querySelectorAll('[class*="_characterInfoHeader_"]').forEach(e => { e.textContent = `Character Definition is hidden, Total ${b.tokens} tokens`; }); ['chats', 'msgs', 'likes'].forEach(k => text(k, b[k])); b.dates.forEach((t, i) => text('date' + i, t)); text('talks', TALK.length);
    const li = [...d.querySelectorAll('[data-tag]')], ul = d.querySelector('[class*="_list_1p4f2"]'); if (!own[at] && li.length) own[at] = [li[0].outerHTML, li[li.length - 1].outerHTML]; li.forEach(e => e.remove()); if (ul.firstElementChild) ul.firstElementChild.hidden = b.limit === false, ul.firstElementChild.style.display = b.limit === false ? 'none' : ''; host(d);
    b.tags.split(',').map(x => x.trim()).filter(Boolean).forEach(x => ul.append(put(own[at][x[0] === '#' ? 1 : 0], x[0] === '#' ? x : known(x))));
  }
  /* ---------- перенос из редактора профиля: ник, аватар и боты загруженного профиля ---------- */
  const people = () => (JP.me && JP.me.list) || [], owner = () => people().find(d => d.name === UI.from) || null, nick = d => d.name.replace(/^@/, '');
  /* В карточке на странице профиля есть только число сообщений, поэтому число чатов здесь примерное */
  const few = t => { const m = /^([\d.,]+)\s*([km]?)$/i.exec(t || ''); if (!m) return '1'; const n = parseFloat(m[1].replace(/,/g, '')) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1) / 40; return n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.max(1, Math.round(n))); };
  const fromMe = (d, i) => {
    const b = d.bots[i], T = Array.isArray(b && b.tags) ? b.tags : []; if (!b) return { ...BOT, author: nick(d) };
    return { ...BOT, name: b.name, author: nick(d), pic: (b.net || '').replace(/\?.*$/, '') || b.img || '', spare: b.net ? b.img || '' : '', msgs: b.chats, chats: few(b.chats), tokens: b.tokens, limit: T.some(t => t[0] === 'limitless'), tags: T.filter(t => t[0] !== 'limitless').map(t => (t[0] === 'custom' ? '#' + t[2].replace(/^#/, '') : t[2].replace(/^[^\p{L}]+/u, ''))).join(', ') };
  };
  /* Любая перемена бота это шаг истории: Ctrl+Z вернёт и аватар из файла */
  const alter = (fn, key) => { JP.snap(key); fn(); bot(); JP.refresh(); JP.emit('shelf'); };
  const pull = (d, i) => { alter(() => { UI.from = d ? d.name : ''; UI.pick = d ? i : 0; UI.bot = d ? fromMe(d, i) : { ...BOT }; }); drawBot(true); };
  /* Первый раз всё подставляется само, если страницу бота ещё не меняли */
  const auto = () => { if (UI.from !== undefined || !JP.me || !JP.me.data) return; if (!plain(UI.bot)) { UI.from = ''; return; } const d = JP.me.data; UI.from = d.name; UI.pick = 0; UI.bot = fromMe(d, 0); JP.save(); };
  JP.on('redraw', () => { if (UI.from !== undefined) return; auto(); if (UI.from) bot(); });
  /* Кружок в шапке сайта */
  function host(d) {
    const o = owner(); d.querySelectorAll('header [class*="_avatarWrap_"] .chakra-avatar, nav [class*="_avatarWrap_"] .chakra-avatar').forEach(e => {
      if (!e._was) e._was = e.innerHTML; if (!o || !o.avatar) { e.innerHTML = e._was; return; } const i = d.createElement('img'); i.alt = ''; i.src = o.avatar; i.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit'; e.replaceChildren(i);
    });
  }
  function fromPane(h) {
    const L = people(), o = owner(), opts = JP.ui.opts, row = (l, s) => h('div', { class: 'field tall' }, h('label', { for: s.id }, l), s); if (!L.length) return [h('p', { class: 'hint' }, 'Загрузите свою страницу в редакторе профиля, и ник, аватар и боты появятся здесь.')];
    const a = h('select', { id: 'botWho' }, opts([['', 'Пример'], ...L.map(d => [d.name, d.name])], o ? o.name : '')); a.onchange = () => pull(L.find(d => d.name === a.value) || null, 0);
    const b = o && o.bots.length && h('select', { id: 'botPick', translate: 'no' }, opts(o.bots.map((x, i) => [String(i), x.name]), String(UI.pick || 0))); if (b) b.onchange = () => pull(o, +b.value); return [row('Взять из профиля', a), b ? row('Какой бот', b) : ''];
  }
  /* Комментарии и похожие боты: выдуманные, те же, что в примере профиля */
  function around(d = JP.doc) {
    d.querySelectorAll('[data-slot=talk]').forEach(e => e.insertAdjacentHTML('beforeend', TALK.map(([n, p, t, at, k]) => JPBioReal.talk.replace('%PIC%', `img/test/${p}.webp`).replace('%NAME%', '@' + n).replace('%TEXT%', esc(t)).replace('%DATE%', at).replace('%LIKES%', k)).join('')));
    JPSite.setMe(null); d.querySelectorAll('[data-slot=similar]').forEach(e => { e.innerHTML = JPSite.cards(3); e.querySelectorAll('.pp-cc-creator-name').forEach((c, i) => { const n = [...c.childNodes].find(x => x.nodeType === 3 && x.data.trim()); if (n) n.data = '@' + WHO[i % WHO.length]; }); }); JPSite.setMe(JP.me ? JP.me.data : null);
  }
  /* Аватар из файла уменьшается: он хранится в браузере вместе с настройками */
  const pickPic = () => { const { h } = JP.ui, i = h('input', { type: 'file', accept: 'image/*' }); i.onchange = async () => { if (!i.files[0]) return; const pic = await JP.me.shrink(i.files[0], 700); alter(() => { UI.bot.pic = pic; UI.bot.spare = ''; }); drawBot(true); }; i.click(); };
  function drawBot(force) {
    const { h } = JP.ui, p = $('#pane-demo'); if (force !== true && p.contains(document.activeElement)) return; const f = (k, l) => { const v = UI.bot[k], data = /^data:/.test(v), i = h('input', { type: 'text', 'data-bot': k, 'aria-label': l, value: data ? '' : v, placeholder: data ? 'Картинка из файла' : '' }); i.oninput = () => alter(() => { UI.bot[k] = i.value; }, 'bot:' + k); return h('div', { class: 'field tall' }, h('label', {}, l), i); };
    p.replaceChildren(h('p', { class: 'hint' }, 'Только для вида страницы. В код Bio это не попадает.'), ...fromPane(h), f('name', 'Имя бота'), f('author', 'Автор'), f('pic', 'Адрес аватара'), h('button', { class: 'btn full', style: 'margin:2px 0 12px', onclick: pickPic }, 'Аватар из файла'), f('tags', 'Теги через запятую, свои с #'), h('button', { class: 'btn full', onclick: () => pull(null) }, 'Вернуть пример'));
  }

  /* ---------- сохранённая страница бота: из неё берутся Bio и всё, что вокруг ---------- */
  const isPage = (name, text) => /\.(mhtml|mht)$/i.test(name || '') || /<html/i.test(text.slice(0, 3000)) && /class="[^"]*\bcharacter-card-creator-box\b/.test(text);
  async function page(f) {
    const r = await JP.me.unpack(f).catch(() => null); if (!r) return null; const d = new DOMParser().parseFromString(r.html, 'text/html'), q = s => d.querySelector(s), say = s => { const e = q(s); return e ? e.textContent.trim() : ''; }, slot = q('[class*="_description_isbad"] > div') || q('.character-card-creator-box [class*="_description_"] > div'); if (!slot) return null;
    /* Сайт обернул картинки своей рамкой и добавил ссылкам служебное: в исходном коде этого не было */
    slot.querySelectorAll('[class*="_imageFrame_"]').forEach(e => e.replaceWith(...e.childNodes)); const it = d.createNodeIterator(slot, NodeFilter.SHOW_COMMENT), C = []; for (let c; (c = it.nextNode());) C.push(c); C.forEach(c => c.remove());
    slot.querySelectorAll('*').forEach(e => { [...e.classList].filter(c => /^(css-|chakra-|_image)/.test(c)).forEach(c => e.classList.remove(c)); if (!e.classList.length) e.removeAttribute('class'); [...e.attributes].forEach(a => { if (/^(data-|fetchpriority|decoding|loading|target|rel$|draggable)/.test(a.name)) e.removeAttribute(a.name); }); if (/^user-content-/.test(e.id)) e.id = e.id.slice(13); });
    const st = [...d.querySelectorAll('.character-chat-messages-stat-ribbon-tag-hstack p')].map(e => e.textContent.trim()), dates = [...d.querySelectorAll('[class*="_date_1ls15"]')].map(e => e.textContent.trim()), tags = [...d.querySelectorAll('.character-card-stack [class*="_list_1p4f2"] .pp-cc-tags-item')].map(e => e.textContent.trim()).map(t => (t[0] === '#' ? t : t.replace(/^[^\p{L}#]+/u, '')));
    return { code: slot.innerHTML, bot: { ...BOT, name: say('.character-card-stack h2'), author: say('.character-card-creator-box .Btn2 a').replace(/^@/, '') || BOT.author, pic: (/^https:/.exec((q('.avatar-image') || { getAttribute: () => '' }).getAttribute('src') || '') || { input: '' }).input, tags: tags.join(', '), chats: st[0] || BOT.chats, msgs: st[1] || BOT.msgs, likes: say('[class*="_number_1t2l6"]') || BOT.likes, dates: dates.length === 3 ? dates : BOT.dates, limit: !!q('[class*="_limitlessLg_"]'), tokens: (/Total ([\d.,k]+) tokens/.exec(say('[class*="_characterInfoHeader_"]')) || [])[1] || BOT.tokens } };
  }
  /* Миниатюра шаблона: само Bio во всю ширину, без страницы вокруг. Блоки-предки остаются, от них зависят шрифт и цвет */
  const thumb = calm => {
    const d = new DOMParser().parseFromString(B.doc('desk'), 'text/html'), slot = d.querySelector('[data-slot=bio]'), st = d.createElement('style'); slot.replaceChildren(d.importNode(B.render(ready()).out, true)); d.querySelectorAll('script').forEach(e => e.remove());
    for (let e = slot; e !== d.body; e = e.parentElement) { [...e.parentElement.children].forEach(x => { if (x !== e) x.remove(); }); e.style.cssText += ';display:block!important;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;border:0!important;position:static!important'; }
    st.textContent = 'html{zoom:2.28}' + calm; d.head.append(st); return '<!doctype html>' + d.documentElement.outerHTML;
  };
  /* Окно «Все экраны»: та же страница бота, только для просмотра, с тем кодом, который копируется */
  const sheets = [['Компьютер', wide], ['Страница отдалена', 2504], ['Телефон', small]], kindOf = w => (w <= 768 ? 'phone' : 'desk');
  const sheet = w => B.doc(kindOf(w), UI.guest).replace('data-slot="bio"', 'data-slot="bio" id="jp-bio"').replace('</head>', () => (w <= 768 ? '<style>html{scrollbar-width:none}</style></head>' : '</head>'));
  const dress = (d, w) => { d.getElementById('jp-bio').replaceChildren(d.importNode(B.render(ready()).out, true)); bot(d, kindOf(w)); around(d); };
  /* Карточка бота, как в ленте и в профиле: та же вёрстка сайта, в описании то, что останется от Bio */
  const CARD = 182, tiny = () => {
    const b = UI.bot, x = JPBioHook.now(), d = new DOMParser().parseFromString(B.doc('desk', true), 'text/html'), box = d.createElement('div'), slug = t => t.toLowerCase().replace(/[^\p{L}\d]+/gu, '');
    const tags = [...(b.limit === false ? [] : ['limitless']), ...b.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => t[0] === '#' ? ['custom', slug(t), t] : ['tag', slug(t), known(t)])];
    JPSite.setMe({ name: '@' + b.author.replace(/^@/, ''), badge: false, bots: [{ name: b.name, chats: b.msgs, tokens: b.tokens, tags, desc: x.html, img: b.pic || FACE }] }); box.innerHTML = JPSite.cards(1); JPSite.setMe(JP.me ? JP.me.data : null);
    box.style.cssText = `width:${CARD}px;margin:14px`; d.querySelectorAll('script').forEach(e => e.remove()); d.body.replaceChildren(box); d.body.style.cssText += ';margin:0;min-width:0;overflow:hidden auto'; d.documentElement.style.cssText += ';scrollbar-width:none;overflow:hidden auto';
    return { w: CARD + 28, doc: '<!doctype html>' + d.documentElement.outerHTML, spare: b.spare, say: x.say, good: x.good };
  };
  const judge = (d, w) => spill(d, kindOf(w), true).map(([t, , e]) => { e.style.outline = '3px solid #ff5c5c'; e.style.outlineOffset = '-3px'; e.dataset.jpBad = 1; return t; });
  /* Бот шаблона: лежит рядом с кодом Bio в «Моих шаблонах». Из чужого файла берутся только понятные поля */
  const FROM = ['name', 'author', 'tags', 'chats', 'msgs', 'likes', 'tokens'], picOk = v => (typeof v === 'string' && /^(https:|data:image\/)/.test(v) ? v : '');
  const botOf = x => { const s = x || { ...UI.bot, from: UI.from, pick: UI.pick }, o = {}; FROM.forEach(k => { o[k] = String(typeof s[k] === 'string' ? s[k] : BOT[k]).slice(0, 600); }); o.pic = picOk(s.pic); o.dates = Array.isArray(s.dates) && s.dates.length === 3 ? s.dates.map(t => String(t).slice(0, 40)) : BOT.dates; o.limit = s.limit !== false; o.from = typeof s.from === 'string' ? s.from.slice(0, 60) : ''; o.pick = +s.pick || 0; return o; };
  const called = () => (plain(UI.bot) ? '' : UI.bot.name.trim().slice(0, 60));
  const wear = b => { const { from, pick, ...o } = b, d = people().find(x => x.name === from), src = d && d.bots[pick]; UI.from = d ? from : ''; UI.pick = d ? pick : 0; UI.bot = { ...BOT, ...o, spare: src && src.name === o.name && src.net ? src.img || '' : '' }; bot(); JP.save(); if (UI.tab !== 'demo') return; const a = document.activeElement, k = a && a.dataset.bot; drawBot(true); const i = k && $(`#pane-demo [data-bot="${k}"]`); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };

  /* ---------- экран ---------- */
  const DEV = [['Компьютер', wide, 900, false], ['Вся страница', wide, 900, true], ['Телефон', small, 844, false]];
  /* На компьютере видна сама карточка бота, а не вся страница: иначе текст Bio в превью слишком мелкий */
  const crop = w => { const on = w > 768 && !UI.whole, v = on ? Math.round(w / 2 + 28) : w; if (JP.doc) JP.doc.documentElement.classList.toggle('jp-crop', on); return v; };
  /* Показать на холсте начало Bio: выше стоит крупный аватар */
  /* Экран остаётся там, куда смотрел человек. К началу Bio он идёт, только если Bio на экране нет или открыта новая страница */
  const look = top => setTimeout(() => { const e = JP.doc && JP.doc.getElementById('jp-bio'); if (!e) return; const r = e.getBoundingClientRect(), w = JP.doc.defaultView, H = w.innerHeight; if (top === true || r.top > H * .7 || r.bottom < H * .15) w.scrollBy({ top: r.top - 90, behavior: 'instant' }); }, 60);
  const reveal = e => { const w = JP.doc.defaultView, r = e.getBoundingClientRect(), H = w.innerHeight, seen = r.top >= 0 && r.top <= H * .6 || r.top < 0 && r.bottom >= H * .5; if (!seen) w.scrollTo({ top: Math.max(0, w.scrollY + r.top - Math.min(90, H * .12)), behavior: 'instant' }); };
  JP.on('size', () => 0);
  /* Из «Свойств» выделенного: к рамке картинки и к эффектам текста */
  const shortcuts = (h, el) => { const go = (t, k) => h('button', { class: 'btn full', type: 'button', onclick: () => JPPresets.show(k) }, t); return [...(el.localName === 'img' ? JPBioFrames.props(h) : []), JPBioScreen.of(el) && go('Заставка экрана', 'screen'), JPBioText.isText(el) && !el.closest('.bio-hook') && go('Шрифт и эффекты', 'fonts')].filter(Boolean); };
  JP.area = { css: () => parts().join('\n'), blank: blankAll, shortcuts, tiny, sheets, sheet, dress, judge, pack: botOf, called, thumb, isPage, page, wear, add, fit, noGrid, look, reveal, adds, drawBot, crop, HIDE, DEV, code, namesOf, bake, inline, fluidW, shiftX, soleRoot, kind: () => shown, sized: () => { if (JP.doc && kind() !== shown) JP.reload(); } };
})();
