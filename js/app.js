/* Состояние, история, сборка кода, превью. */
(function () {
  const $ = s => document.querySelector(s), KEY = window.JPArea ? 'jp-bio-v1' : 'jp-sandbox-v1'; /* у Bio бота своё сохранение */
  const JP = window.JP = { $, sel: [], target: null, pseudo: '', state: '' };
  const blank = () => ({ html: '', css: '', visual: { base: {}, pc: {}, tablet: {}, mobile: {} }, keyframes: {}, theme: null, head: null, pal: null, fix: {} });
  /* В работах, сохранённых раньше, раздела «только компьютера» ещё нет: он добавляется при любой загрузке, порядок разделов всегда один */
  let now = null; JP.whole = S => { const v = S && S.visual; if (v && !(v.pc && Object.keys(v)[1] === 'pc')) { const { base, pc, ...rest } = v; S.visual = { base: base || {}, pc: pc || {}, ...rest }; } return S; };
  Object.defineProperty(JP, 'S', { get: () => now, set: S => { now = JP.whole(S); }, enumerable: true });
  JP.S = blank(); /* стартовый вид: профиль JanitorAI без своих стилей */
  JP.UI = { strict: true, cards: 6, auto: true, w: 1440, h: 900, zoom: 'fit', mode: 'edit', me: true, drag: 'flow', scope: 'base', marks: true, tab: 'banner', left: true, dock: '', dockH: 260, insp: 'look', comments: true, clean: true, flat: true, card: 0, v: 3 };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d.S.html === 'string') { JP.S = Object.assign(blank(), d.S); const u = d.UI || {}; if (u.v === 3) { Object.assign(JP.UI, u); if (u.auto === undefined) JP.UI.scope = 'base'; } else ['strict', 'cards', 'comments', 'clean'].forEach(k => { if (u[k] !== undefined) JP.UI[k] = u[k]; }); } } catch (e) { /* нет сохранения */ }
  let saveT = 0; const saveIt = () => { saveT = 0; if (JP.asleep) return; let ok = true; try { localStorage.setItem(KEY, JSON.stringify({ S: JP.S, UI: JP.UI })); } catch (e) { ok = false; JP.toast('Браузер не смог сохранить профиль: сохраните его файлом'); } JP.emit('saved', ['now', ok]); };
  JP.save = () => { clearTimeout(saveT); saveT = setTimeout(saveIt, 300); }; JP.saveNow = () => { if (saveT) { clearTimeout(saveT); saveIt(); } };
  let toastT; JP.toast = m => { const t = $('#toast'), up = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (t.parentElement !== up) up.append(t); /* поверх открытого окна */ t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };

  /* ---------- история ---------- */
  const undo = [], redo = []; let lastKey = null, lastT = 0, lost = false;
  /* Вместе с профилем запоминаем, что было выбрано: номера элементов верны только для своего HTML */
  /* В Bio шаг помнит и бота на странице: его данные лежат в bots один раз, а в шаге стоит номер. Картинка из файла так не повторяется в каждом шаге */
  const bots = [], botNow = () => { if (!JP.area) return; const t = JSON.stringify(JP.area.pack()), i = bots.indexOf(t); return i < 0 ? bots.push(t) - 1 : i; }, twin = (a, b) => a === undefined || b === undefined || a === b;
  const shot = () => [JSON.stringify(JP.S), JSON.stringify(JP.sel), JP.grid && JP.grid.open, JP.tag, botNow()]; /* JP.tag — какая рабочая область открыта: { id, w, name, hint, base }, ставит js/shelf.js */
  JP.snap = key => {
    if (held) return; const now = Date.now(); if (key && key === lastKey && now - lastT < 900) { lastT = now; return; }
    lastKey = key || null; lastT = now; undo.push(shot()); if (undo.length > 120) { undo.shift(); lost = true; } redo.length = 0;
  };
  /* Шаг, который ничего не поменял, из истории убирается */
  /* Несколько действий одним шагом отмены */
  let held = false; JP.hold = fn => { const was = held; held = true; try { fn(); } finally { held = was; } };
  JP.blank = blank; const show = S => { lastKey = null; JP.sel = []; JP.pop = ''; JP.target = null; JP.pseudo = JP.state = ''; JP.S = Object.assign(blank(), JSON.parse(JSON.stringify(S))); JP.refresh(); JP.emit('state'); };
  JP.load = S => { undo.length = redo.length = 0; lost = false; show(S); };
  /* Новый шаблон как шаг истории: Ctrl+Z вернёт прежний */
  JP.swap = (S, tag, stay) => { JP.snap(); if (!JP.hop(tag, S, stay)) { undo.pop(); return false; } show(S); return true; };
  JP.dropIdle = () => { if (undo.length && alike(undo[undo.length - 1][0], JSON.stringify(JP.S)) && twin(undo[undo.length - 1][4], botNow())) JP.dropSnap(); };
  JP.dropSnap = () => { undo.pop(); lastKey = null; };
  JP.change = (fn, key) => { JP.snap(key); fn(JP.S); JP.refresh(); };
  /* Одно и то же состояние: порядок свойств и пустые отметки не считаются */
  const tidy = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().map(k => [k, tidy(v[k])]) : v), whole = t => { const o = JSON.parse(t); if (o.fix && !Object.keys(o.fix).length) delete o.fix; return JSON.stringify(tidy(o)); };
  const alike = (a, b) => a === b || Math.abs(a.length - b.length) < 14 && whole(a) === whole(b);
  /* Поле кода само отменило ввод и вернулось к состоянию, которое есть в истории: встаём на него, а не добавляем новый шаг */
  JP.fold = () => { const cur = JSON.stringify(JP.S), b = botNow(); let i = undo.length - 1; while (i >= 0 && !(alike(undo[i][0], cur) && twin(undo[i][4], b))) i--; if (i < 0) return; redo.push(...undo.splice(i).slice(1).reverse()); lastKey = null; $('#undo').disabled = !undo.length; $('#redo').disabled = !redo.length; JP.emit('steps'); };
  const who = t => t ? t.w || t.id || '' : ''; /* номер рабочей области, в которой сделан шаг */
  const jump = (from, to, n = 1) => { if (from.length < n) return; /* шаги без изменений не в счёт: иначе Ctrl+Z нажат, а на холсте ничего */ if (n === 1) { const cur = JSON.stringify(JP.S), b = botNow(), id = who(JP.tag); while (from.length > 1 && alike(from[from.length - 1][0], cur) && twin(from[from.length - 1][4], b) && (!id || who(from[from.length - 1][3]) === id)) from.pop(); } to.push(shot()); while (n-- > 1) to.push(from.pop()); const html = JP.S.html, [s, sel, open, tag, face] = from.pop(); if (tag && JP.tag && who(tag) !== who(JP.tag)) JP.hop(tag, JSON.parse(s), false, true); if (face !== undefined && face !== botNow()) JP.area.wear(JSON.parse(bots[face])); JP.S = JSON.parse(s); if (JP.S.html !== html) { JP.sel = JSON.parse(sel); JP.grid.open = open; JP.grid.cell = null; JP.target = null; JP.pseudo = JP.state = ''; } lastKey = null; JP.refresh(); JP.emit('state'); };
  JP.undo = () => jump(undo, redo); JP.redo = () => jump(redo, undo);
  /* Для списка шагов: все состояния по порядку и номер нынешнего */
  JP.history = () => ({ list: [...undo.map(x => x[0]), JSON.stringify(JP.S), ...redo.map(x => x[0]).reverse()], bots: JP.area ? [...undo.map(x => x[4]), botNow(), ...redo.map(x => x[4]).reverse()].map(i => bots[i]) : null, at: undo.length, cut: lost });
  JP.jumpTo = i => { const d = i - undo.length; if (d < 0) jump(undo, redo, -d); else if (d > 0) jump(redo, undo, d); };
  /* История для js/guard.js: берутся последние шаги, пока их общий вес не больше 12 млн знаков */
  JP.steps = {
    out: () => { let n = 12e6; const cut = L => { const out = []; for (let i = L.length - 1; i >= 0 && (n -= L[i][0].length) > 0; i--) out.unshift(L[i]); return out; }, u = cut(undo); return { cur: shot(), bots, undo: u, redo: cut(redo), lost: lost || u.length < undo.length }; },
    /* Профиль с тех пор изменился: сохранённое состояние становится ещё одним шагом назад */
    put: d => {
      /* Номера ботов из прошлого раза переводятся в нынешние */
      const old = d.bots || []; [d.cur, ...d.undo, ...d.redo].forEach(x => { const t = old[x[4]]; if (!JP.area || t === undefined) { x.length = 4; return; } let i = bots.indexOf(t); if (i < 0) i = bots.push(t) - 1; x[4] = i; });
      const now = undo.length ? undo[0][0] : JSON.stringify(JP.S), same = d.cur[0] === now && twin(d.cur[4], undo.length ? undo[0][4] : botNow()); undo.unshift(...d.undo, ...(same ? [] : [d.cur])); if (same && !redo.length && undo.length === d.undo.length) redo.push(...d.redo); lost = lost || d.lost; $('#undo').disabled = !undo.length; $('#redo').disabled = !redo.length; JP.emit('steps'); }
  };
  const subs = {}; JP.on = (e, f) => (subs[e] = subs[e] || []).push(f); JP.emit = (e, a) => (subs[e] || []).forEach(f => f(a));

  /* ---------- HTML ---------- */
  JP.tpl = html => { const t = document.createElement('template'); t.innerHTML = html; return t; };
  /* Меняет элемент с порядковым номером n в исходном HTML */
  /* HTML поправили в коде: номера элементов сдвинулись, а выбор и открытый контейнер остаются на тех же элементах */
  JP.follow = (was, now) => {
    const L = h => [...JP.tpl(h).content.querySelectorAll('*')].map(e => e.localName + '.' + e.className), A = L(was), B = L(now); let a = 0, z = 0; while (a < A.length && a < B.length && A[a] === B[a]) a++; while (z < A.length - a && z < B.length - a && A[A.length - 1 - z] === B[B.length - 1 - z]) z++;
    /* между общим началом и концом ищем такой же по счёту элемент с тем же тегом и классом */
    const mid = n => { const k = A.slice(a, n).filter(x => x === A[n]).length; let j = -1; for (let i = a, c = 0; i < B.length - z; i++) if (B[i] === A[n] && c++ === k) { j = i; break; } return j < 0 && A.length === B.length ? n : j; };
    const to = n => n < a ? n : n >= A.length - z ? n + B.length - A.length : mid(n); JP.sel = JP.sel.map(d => d.bio === undefined ? d : { bio: to(d.bio) }).filter(d => d.bio === undefined || d.bio >= 0);
    if (JP.grid.open !== null) { const n = to(JP.grid.open); JP.grid.open = n < 0 ? null : n; } JP.grid.cell = null;
  };
  JP.editHtml = fn => { const t = JP.tpl(JP.S.html), all = [...t.content.querySelectorAll('*')]; fn(all, t.content); JPBlocks.sync(t.content); JP.S.html = t.innerHTML; };

  /* ---------- сборка CSS ---------- */
  const SCOPES = [['base', null], ['pc', '(min-width: 1025px)'], ['tablet', '(max-width: 1024px)'], ['mobile', '(max-width: 768px)']];
  const full = s => { const m = /^(\.(?:[\w-]*app-menu-list|chakra-modal__|pp-uc-follow-tooltip|pp-fl-(?:tag|modal|panel))[\w-]*)(.*)$/.exec(s); /* эти окна сайт рисует вне #root */ return m ? `html body ${m[1]}${m[1]}${m[2]}` : `#root ${s}`; };
  /* теги: сначала общие правила, потом группы, потом отдельные теги, чтобы частное побеждало */
  const rank = s => /^\.pp-cc-tags-item(?![\w-])/.test(s) ? 1 : /^\.pp-cc-tags-(regular|custom)(?![\w-])/.test(s) ? 2 : /^\.pp-tag-/.test(s) ? 3 : 0;
  /* состояния: нажатие сильнее выбора, выбор сильнее наведения */
  const late = s => { const m = /(?<!:):(focus-within|focus-visible|focus|target|active)(?![\w-])/.exec(s); return m ? { 'focus-within': 1, focus: 2, 'focus-visible': 3, target: 4, active: 5 }[m[1]] : 0; };
  let loose = new Set();
  const block = (map, pad) => Object.entries(map).sort(([a], [b]) => rank(a) - rank(b) || late(a) - late(b)).filter(([, d]) => Object.keys(d).length).map(([s, d]) => `${pad}${full(s)} {\n${Object.entries(d).map(([p, v]) => `${pad}  ${p}: ${v}${loose.has(s + '|' + p) ? '' : ' !important'};`).join('\n')}\n${pad}}`).join('\n');
  JP.visualCss = () => { loose = JP.fxLoose ? JP.fxLoose() : new Set();
    const css = SCOPES.map(([k, q]) => { const b = block(JP.S.visual[k], q ? '  ' : ''); return !b ? '' : q ? `@media ${q} {\n${b}\n}` : b; }).filter(Boolean).join('\n'), kf = JPFx.keyframes(css, JP.S.keyframes);
    const calm = [...new Set(Object.values(JP.S.visual).flatMap(v => Object.entries(v).filter(([, d]) => d.animation && d.animation !== 'none').map(([s]) => full(s))))];
    return [kf, css, calm.length && `@media (prefers-reduced-motion: reduce) {\n  ${calm.join(',\n  ')} { animation: none !important; }\n}`].filter(Boolean).join('\n');
  };
  const marks = () => Object.fromEntries(Object.entries(JP.S.visual).map(([k, m]) => [k, Object.fromEntries(Object.entries(m).map(([s, d]) => [s, Object.fromEntries(Object.entries(d).filter(([p]) => p.startsWith('--jp-')))]).filter(([, d]) => Object.keys(d).length))]).filter(([, m]) => Object.keys(m).length));
  const mark = (id, t) => `/* ═══ [${id}] ${t} ═══ */\n`;
  const hasBanner = () => /bio-banner/.test(JP.S.html);
  JP.buildCss = o => {
    o = o || {}; const S = JP.S, out = [], seen = {}, fixed = t => JPFix.apply(t, S.fix, seen);
    const pal = JPPal.css(S.pal, S.css); if (S.pal) out.push(mark('palette', 'Палитра страницы') + JPFlat.note({ k: S.pal.k, c: S.pal.c }) + fixed(pal));
    if (S.theme && (hasBanner() || /["\s]bio-[a-z]/.test(S.html))) {
      out.push(mark('banner', 'Баннер Bio: цвета, сетка и блоки') + (o.flat ? JPFlat.note(S.theme) : '') + fixed(JPBanner.css(S.theme, S.html)));
      if (S.theme.cards) out.push(mark('cards', 'Карточки ботов в стиле баннера') + fixed(JPBanner.cardsCss(S.theme)));
    }
    let user = S.css.trim(); if (o.divide) user = divide(user);
    if (user) out.push(mark('user', 'Свой CSS') + user); const sk = JPSkins.build(); if (sk) out.push(mark('skins', 'Смена цвета: профиль под каждой кнопкой') + fixed(sk));
    const hd = JPHead.css(S.head); if (hd) out.push(mark('header', 'Место шапки сайта и её окон') + (o.flat || S.head.at === 'ring' ? JPFlat.note(S.head) : '') + fixed(hd));
    const fm = JPForms.build(); if (fm) out.push(mark('look', 'Готовые виды: уведомления и теги') + fixed(fm));
    const sc = JPScenes.build(); if (sc) out.push(mark('scene', 'Крупные эффекты') + fixed(sc));
    const n = out.length, v = JPFix.apply(JP.visualCss(), S.fix, seen); if (v) out.push(mark('visual', 'Правки мышкой: сдвиги, размеры, цвета') + (o.flat && /--jp-/.test(v) ? JPFlat.note(marks()) : '') + v);
    if (S.fix && Object.keys(S.fix).length) out.push(mark('fix', 'Правки поверх собранного кода') + JPFlat.note(S.fix));
    let css = o.clean && n ? JPRules.cleanCss(out.slice(0, n).join('\n\n'), out.slice(n).join('\n\n')) : out.join('\n\n'); if (o.clean && !n) css = JPRules.cleanCss(css);
    if (o.flat) css = JPFlat.css(css, JP.doc);
    if (o.site) css = JPSafe.css(css, JP.doc);
    if (o.strip) css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n+/g, '\n').trim();
    return css;
  };

  /* ---------- разделители ---------- */
  const GROUPS = [
    [/notif|popover|archive|timestamp|unread|highlight|_subject|_characterAvatar|_userAvatar|_body_|loadMore|emptyState/i, 'Уведомления'],
    [/filter-modal|_tag_|_tagSel|tagsContainer|expandButton|navigationButton|gradient(Left|Right)|pp-fl-tags|motionDiv|collapsedContainer/i, 'Окно фильтра по тегам'],
    [/app-menu/, 'Меню пользователя'], [/top-bar|#search-input|glow-on-hover/, 'Шапка сайта'],
    [/pp-tag-|cc-tags|card-tags/, 'Карточки ботов: теги'], [/pp-cc|character-card/, 'Карточки ботов'],
    [/pp-pg|pagination|profile-badge-(total|flex)|pagesContainer|pageButton|navButton|prevNext|Btn2/, 'Счётчик и номера страниц'],
    [/react-select|filter|pp-fl|tabs|search|css-b62m3t/, 'Вкладки, поиск и сортировка'], [/script|3h9om/, 'Скрипты'],
    [/follow|options-menu|profile-uc|pp-uc|profile-(info|title|avatar|badge|member|about)/, 'Карточка профиля'],
    [/footer/, 'Подвал'], [/profile-page|scrollbar|tooltip|^(html|body|main|\*|:root)/, 'Страница целиком']
  ];
  function groupOf(sel) {
    const own = GROUPS.find(g => g[0].test(sel)); if (own && !/^\.css-/.test(sel)) return own[1];
    let el = null; try { el = JP.doc && JP.doc.querySelector(JPCss.bare(JPCss.splitSel(sel)[0])); } catch (e) { /* селектор с ошибкой */ }
    if (el) { if (el.closest('#jp-bio') && el.id !== 'jp-bio') return 'Блок Bio'; for (let e = el; e && e.localName !== 'body'; e = e.parentElement) { const c = [...e.classList].filter(x => /^(pp|profile|character)-/.test(x)).join(' '), g = c && GROUPS.find(g => g[0].test(c)); if (g) return g[1]; } }
    return own ? own[1] : /css-|_\w{5}_/.test(sel) ? 'Технические классы сайта' : 'Блок Bio';
  }
  const DIV_CSS = /^[ \t]*\/\* ─── [^\n]*? ─── \*\/[ \t]*\n?/gm, DIV_HTML = /^[ \t]*<!-- ═══ [\s\S]*? ═══ -->[ \t]*\n?|[ \t]*<!-- ─── [^\n]*? ─── -->\n?/gm;
  function divide(css) {
    css = css.replace(DIV_CSS, ''); const src = css, p = JPCss.parse(css), items = [];
    p.rules.filter(r => !r.media).forEach(r => items.push([r.start, groupOf(r.selector)]));
    p.ats.forEach(a => { if (/^@(media|supports|container|layer)/.test(a.name)) { if (!p.rules.some(r => r.media && r.media.includes(' / ' + a.prelude))) items.push([a.start, 'Адаптив: ' + a.prelude.replace(/\s+/g, ' ')]); } else if (/keyframes/.test(a.name)) items.push([a.start, 'Анимации']); });
    items.sort((a, b) => a[0] - b[0]);
    let prev = null; const seen = new Set(), ins = [];
    items.forEach(([pos, g]) => {
      if (g === prev) return; prev = g;
      let k = pos - 1; while (k >= 0 && /\s/.test(p.masked[k])) k--; k++;
      const nl = css.indexOf('\n', k); if (nl >= 0 && nl < pos && css.slice(k, nl).trim()) { const e = css.indexOf('*/', k); if (e > 0 && e < pos) k = e + 2; }
      ins.push([k, `/* ─── ${g}${seen.has(g) ? ' (продолжение)' : ''} ─── */`]); seen.add(g);
    });
    ins.reverse().forEach(([k, t]) => { css = css.slice(0, k) + (k ? '\n\n' : '') + t + '\n' + css.slice(k).replace(/^\s*\n/, ''); });
    /* Страховка: разделители не должны менять смысл кода */
    const sig = q => JSON.stringify([q.rules.map(r => [r.media, r.selector, r.decls.map(d => [d.prop, d.value])]), q.ats.map(a => a.prelude)]);
    return sig(p) === sig(JPCss.parse(css)) ? css.trim() : src.trim();
  }
  JP.blockName = el => {
    const c = el.classList && [...el.classList].find(x => !/^jp-\d+$|^bio-half$/.test(x));
    if (c === 'bio-banner') return 'Баннер Bio';
    const b = c && Object.values(JPBanner.BLOCKS).find(x => new RegExp(`^<\\w+ class="${c}[ "]`).test(x[1])); if (b) return b[0];
    const inner = { 'bio-avatar': 'Аватар', 'bio-name': 'Имя', 'bio-sub': 'Подпись', 'bio-head-text': 'Имя и подпись', 'bio-cover-img': 'Картинка обложки', 'bio-panel-title': 'Заголовок карточки', 'bio-panel-body': 'Текст карточки', 'bio-tag': 'Тег', 'bio-link': 'Кнопка', 'bio-stat': 'Цифра', 'bio-spoiler-body': 'Текст спойлера', 'bio-drop-list': 'Пункты списка' }[c] || JPBlocks.NAMES[c] || JPProfiles.NAMES[c]; if (inner) return inner;
    return c ? '.' + c : { img: 'Картинка', a: 'Ссылка', p: 'Абзац', ul: 'Список', li: 'Пункт', br: 'Перенос', summary: 'Заголовок (нажимается)', b: 'Выделенный текст', span: 'Подпись' }[el.localName] || `<${el.localName}>`;
  };
  function dividedHtml(html) {
    const t = JP.tpl(html.replace(DIV_HTML, '')), top = [...t.content.children], name = e => { const n = JP.blockName(e), x = e.textContent.trim().replace(/\s+/g, ' ').replace(/--+|>/g, '—').slice(0, 32); return x && n[0] === '.' ? `${n}: ${x}` : n; };
    const put = (e, pad) => { const p = e.previousSibling, ws = p && p.nodeType === 3 && /(\n[ \t]*)$/.exec(p.data); e.before(document.createComment(` ─── ${name(e)} ─── `), ws ? ws[1] : '\n' + pad); };
    top.forEach(e => put(e, ''));
    top.forEach(e => { if (/^(div|section|main|article)$/.test(e.localName) && e.children.length > 1) [...e.children].forEach(c => { if (/^(div|section|details|ul|ol|table|h\d|figure|header|footer|aside|main)$/.test(c.localName)) put(c, '  '); }); });
    return t.innerHTML;
  }
  JP.buildHtml = o => {
    let h = JP.S.html.trim(); if (o.flat && /var\(|color-mix\(/.test(h)) { const t = JP.tpl(JP.S.html); JPFlat.html(t.content, JP.doc); h = t.innerHTML.trim(); }
    if (o.clean) { const t = JP.tpl(h), before = t.innerHTML; JPRules.cleanDom(t.content); if (t.innerHTML !== before) h = t.innerHTML; }
    if (o.divide) h = dividedHtml(h); if (o.strip) h = h.replace(/<!--[\s\S]*?-->\n?/g, '');
    return h.trim();
  };
  JP.exportCode = part => {
    const o = { clean: JP.UI.clean, divide: JP.UI.comments, strip: !JP.UI.comments, flat: JP.UI.flat, site: JP.UI.clean }, h = JPLang.comments(JP.buildHtml(o)), c = JPLang.comments(JP.buildCss(o)).replace(/<\/style/gi, '');
    if (part === 'html') return h; if (part === 'css') return c;
    return JP.UI.comments ? `<!-- ═══ ${JPLang.t('HTML: содержимое блока «About me»')} ═══ -->\n${h}\n\n<!-- ═══ ${JPLang.t('CSS: оформление профиля')} ═══ -->\n<style>\n${c}\n</style>` : `${h}\n<style>\n${c}\n</style>`;
  };

  /* ---------- импорт ---------- */
  /* readCode только разбирает текст, importCode ещё и открывает его */
  JP.readCode = text => {
    const S = blank(); let css = '';
    text = JPNow.undo(text.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, ''));
    if (/^\s*[^<]/.test(text) && !/<\w+[\s>]/.test(text)) { css = text; text = ''; }
    text = text.replace(/<style[^>]*>([\s\S]*?)(<\/style\s*>|$)/gi, (m, c) => { css += (css ? '\n\n' : '') + c.replace(/^\n+|\s+$/g, ''); return ''; });
    S.html = text.replace(DIV_HTML, '').trim();
    const user = [], looks = [], scenes = [], parts = css.split(/^[ \t]*\/\* ═══ \[(\w+)\][^\n]*? ═══ \*\/\n?/m);
    if (parts[0].trim()) user.push(parts[0]);
    for (let i = 1; i < parts.length; i += 2) {
      const id = parts[i], body = parts[i + 1];
      if (id === 'banner') { const n = JPFlat.readNote(body); S.theme = n ? { ...JPBanner.readTheme(body), ...n, cards: false } : JPBanner.readTheme(body); } else if (id === 'cards') { if (S.theme) S.theme.cards = true; else user.push(body); }
      else if (id === 'fix') S.fix = JPFlat.readNote(body) || {};
      else if (id === 'palette' && JPFlat.readNote(body)) S.pal = { ...JPFlat.readNote(body), inv: {} };
      else if (id === 'header' && (JPHead.read(body) || JPFlat.readNote(body))) S.head = JPHead.read(body) || JPFlat.readNote(body);
      else if (id === 'visual') { const q = JPCss.parse(body); q.ats.forEach(a => { const n = /^@keyframes\s+([\w-]+)/.exec(a.prelude); if (n && !JPFx.keyOf(n[1])) S.keyframes[n[1]] = a.body; }); q.rules.forEach(r => {
        if (r.media && r.media.includes('reduced-motion')) return;
        const m = r.media ? (r.media.includes('1025') ? 'pc' : r.media.includes('768') ? 'mobile' : 'tablet') : 'base', s = r.selector.replace(/^#root /, '').replace(/^html body (\.[\w-]+)\1/, '$1');
        const o = S.visual[m][s] = S.visual[m][s] || {}; r.decls.forEach(d => o[d.prop] = d.value);
      }); Object.entries(JPFlat.readNote(body) || {}).forEach(([m, L]) => Object.entries(L).forEach(([s, d]) => { Object.assign(S.visual[m][s] = S.visual[m][s] || {}, d); })); } else if (id === 'skins' && S.theme) { /* соберётся заново из кнопок */ } else if (id === 'look') looks.push(body); else if (id === 'scene') scenes.push(body); else user.push(body);
    }
    /* готовый вид соберётся по своей отметке; без отметки его код остаётся обычными правилами */
    if (looks.length && !JSON.stringify(S.visual).includes('--jp-form')) user.push(...looks);
    if (scenes.length && !/--jp-(scene|text)/.test(JSON.stringify(S.visual))) user.push(...scenes);
    S.css = dedent(user.join('\n\n').replace(DIV_CSS, '')).trim();
    return S;
  };
  JP.importCode = text => { const S = JP.readCode(text); JP.sel = []; JP.pop = ''; JP.change(() => { JP.S = S; }); JP.emit('state'); };
  /* «All Code» поправили прямо в тексте: каждая часть возвращается на своё место */
  JP.applyDoc = (was, now) => { now = JPNow.undo(now);
    const cut = t => { let css = ''; const html = t.replace(/<style[^>]*>([\s\S]*?)(<\/style\s*>|$)/gi, (m, c) => { css += c; return ''; }).trim(), L = css.split(/^[ \t]*\/\* ═══ \[(\w+)\][^\n]*? ═══ \*\/\n?/m), P = { '': L[0].trim() }, ids = []; for (let i = 1; i < L.length; i += 2) { ids.push(L[i]); P[L[i]] = L[i + 1]; } return { html, P, ids }; };
    const A = cut(was), B = cut(now); if (!A.ids.length && A.P[''] || A.ids.join() !== B.ids.join()) return false; const err = [], S = JP.S, seen = {}, extra = [];
    A.ids.forEach(id => { if (id === 'user' || id === 'fix' || A.P[id] === B.P[id]) return; if (JPFix.errors(B.P[id]).length > JPFix.errors(A.P[id]).length) err.push(...JPFix.errors(B.P[id])); }); if (err.length) return err[0].msg;
    A.ids.forEach(id => { if (id !== 'user' && id !== 'fix') extra.push(...JPFix.take(S, A.P[id], B.P[id], id === 'visual', seen)); });
    if (A.html !== B.html) S.html = B.html.replace(DIV_HTML, '').trim(); if (A.P.user !== B.P.user) S.css = dedent((B.P.user || '').replace(DIV_CSS, '')).trim(); if (B.P[''] && B.P[''] !== A.P['']) extra.push(B.P['']);
    if (extra.length) S.css = (S.css.trim() + '\n\n' + extra.join('\n')).trim(); return true;
  };
  const dedent = s => { const m = s.split('\n').filter(l => l.trim()).map(l => /^ */.exec(l)[0].length), k = m.length ? Math.min(...m) : 0; return k ? s.replace(new RegExp(`^ {${k}}`, 'gm'), '') : s; };

  /* Текст из файла: «Блокнот» сохраняет и в UTF-8, и в UTF-16, а старые файлы бывают в кириллице Windows */
  JP.readFile = async f => {
    const a = new Uint8Array(await f.arrayBuffer()), as = c => new TextDecoder(c).decode(a); if (a[0] === 255 && a[1] === 254) return as('utf-16le'); if (a[0] === 254 && a[1] === 255) return as('utf-16be');
    try { return new TextDecoder('utf-8', { fatal: true }).decode(a); } catch (e) { return as('windows-1251'); }
  };

  /* ---------- превью ---------- */
  const frame = $('#frame');
  JP.fonts = d => { const at = d.head.querySelector('style'); JPSite.FONT_URLS.forEach(u => { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = u; d.head.insertBefore(l, at); }); };
  JP.bioHtml = () => {
    const t = JP.tpl(JP.S.html); t.content.querySelectorAll('*').forEach((e, i) => e.setAttribute('data-jps', i));
    if (JP.UI.strict) JPRules.cleanDom(t.content); else t.content.querySelectorAll('script,iframe,object,embed,link,meta,base').forEach(e => e.remove());
    return t.innerHTML;
  };
  let shownBio = null, shownCss = null, shownCards = 0;
  JP.render = () => {
    const d = JP.doc; if (!d) return;
    const bio = JP.bioHtml(); let part = ''; if (bio !== shownBio) { part = JPLive.now(d); d.getElementById('jp-bio').innerHTML = bio; shownBio = bio; }
    /* .jp-hover, .jp-focus и другие включают состояние, пока его настраивают */
    const css = JP.buildCss({ clean: JP.UI.strict }).replace(/(?<!:):(hover|active|focus-visible|focus-within|focus|target)(?![\w-])/g, ':is(:$1, .jp-$1)'); 
    /* Правки мышкой живут в отдельном <style> сразу за остальным: пока тянут ползунок, браузер перечитывает пару строк, а не весь профиль */
    const at = css.lastIndexOf('/* ═══ [visual]'), cut = at > 0 && JPCss.whole(css.slice(0, at)) ? at : css.length, main = css.slice(0, cut), user = d.getElementById('jp-user'); if (main !== shownCss) { user.textContent = main; shownCss = main; }
    let own = d.getElementById('jp-user-own'); if (!own) { own = d.createElement('style'); own.id = 'jp-user-own'; user.after(own); } if (own.textContent !== css.slice(cut)) own.textContent = css.slice(cut); if (part) JPLive.go(d, part, true);
    d.getElementById('jp-live').textContent = '';
    if (shownCards !== JP.UI.cards) { d.getElementById('jp-cards').innerHTML = JPSite.cards(JP.UI.cards, JP.sort); shownCards = JP.UI.cards; }
    d.documentElement.classList.toggle('jp-edit', JP.UI.mode === 'edit'); d.documentElement.classList.toggle('jp-live', JP.UI.tab === 'motion' && !JP.still); d.documentElement.classList.toggle('jp-plus', !!JP.UI.plus); d.querySelectorAll('.pp-uc-title,.pp-cc-creator-name').forEach(e => e.classList.toggle('plus-shiny-username', !!JP.UI.plus));
    if (JP.UI.mode === 'edit') apart(); JP.mark();
  };
  /* Служебные отметки в превью: принудительное наведение, раскрытое содержимое, открытое окно сайта */
  const FORCE = ['hover', 'active', 'focus', 'focus-visible', 'focus-within', 'target'];
  /* Из блока всё удалили, и он сжался в ничто: в «Правке» ему даётся место с подписью, чтобы его можно было найти и выделить. В код это не попадает */
  const hollow = (d, edit) => {
    d.querySelectorAll('[data-jp-void]').forEach(e => e.removeAttribute('data-jp-void')); if (!edit) return; const V = d.defaultView;
    const L = [...d.querySelectorAll('#jp-bio [data-jps]')].filter(e => { if (e.children.length || !/^(div|section|article|aside|p|h[1-6]|details|summary|blockquote|li|ul|ol|a|figure|td)$/.test(e.localName) || e.textContent.trim()) return false; const r = e.getBoundingClientRect(); if (r.width > 8 && r.height > 8) return false; const c = V.getComputedStyle(e); return c.display !== 'none' && c.backgroundImage === 'none' && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) && !parseFloat(c.borderTopWidth) && !parseFloat(c.borderLeftWidth) && !parseFloat(c.borderBottomWidth) && !(e.parentElement.closest('details:not([open])') && !r.width && !r.height); });
    L.forEach(e => e.setAttribute('data-jp-void', JPLang.t('Пустой блок')));
  };
  JP.mark = () => {
    const d = JP.doc; if (!d) return; const edit = JP.UI.mode === 'edit', els = edit ? JP.els() : [];
    FORCE.forEach(s => d.querySelectorAll('.jp-' + s).forEach(e => e.classList.remove('jp-' + s)));
    if (JP.state) els.forEach(e => { const t = JP.state === 'card' ? e.closest('.pp-cc-wrapper') : e; t && t.classList.add('jp-' + (JP.state === 'card' ? 'hover' : JP.state)); }); if (edit && JP.held) JP.held.mark(d);
    /* Теги, спрятанные до наведения: в «Правке» одна карточка показана раскрытой */
    if (edit && !JP.state && JP.looks && JP.looks.now('tags')) { const c = els[0] && els[0].closest('.pp-cc-wrapper') || d.querySelector('.pp-cc-wrapper'); if (c) c.classList.add('jp-hover'); }
    const shown = !edit ? '' : Object.entries(JP.S.visual.base).filter(([, o]) => o['--jp-open']).map(([s, o]) => { const [k, , h] = o['--jp-open'].split(' '); return JPFx.REVEAL[k] ? `${full(s)}:not(.jp-play) {${Object.entries(JPFx.REVEAL[k][2](h)).map(([p, v]) => `${p}: ${v} !important`).join(';')}}` : ''; }).join('\n');
    d.getElementById('jp-force').textContent = shown + '\n[data-jp-void]{display:block!important;box-sizing:border-box!important;min-width:90px!important;min-height:38px!important;outline:1px dashed #c98a5a!important;outline-offset:-1px}[data-jp-void]::before{content:attr(data-jp-void);display:block;padding:10px 12px;font:500 12px/18px system-ui,sans-serif;color:#d9a27a;text-align:left;letter-spacing:0;text-transform:none}';
    d.querySelectorAll('[data-jp-pop]').forEach(p => { p.hidden = JP.pop !== p.dataset.jpPop; }); JPLive.menu(d);
    /* в «Правке» один тег выбран: его вид и черту после него можно оформить */
    const tg = d.querySelector('[data-jp-own]'); if (edit && JP.pop === 'filter') { if (!tg && !d.querySelector('.pp-fl-tag-selected')) { const t = d.querySelectorAll('.pp-fl-tag-button')[2]; if (t) { t.dataset.jpOwn = 1; JPLive.pickTag(t); } } } else if (tg) { delete tg.dataset.jpOwn; if (tg.dataset.selected === 'true') JPLive.pickTag(tg); }
    if (edit && els.some(e => e.closest('.pp-top-bar-inner'))) d.querySelector('.pp-top-bar-inner').classList.add('jp-hover'); /* свёрнутое меню сайта раскрыто, пока правят его части */
    if (edit) {
      /* закрытый спойлер или список раскрыт, пока выбрано что-то внутри */
      els.forEach(e => { const f = e.closest('.bio-flip-back'); if (f) f.closest('.bio-flip').classList.add('jp-hover'); });
      d.querySelectorAll('details[data-jps]:not(.bio-shot)').forEach(t => { const ask = t.matches('.hc-ask') && t.closest('.hc-fact'), zone = ask || (t.matches('.bio-reveal-key,.bio-room-dir') ? t.parentElement : t), list = t.matches('.pf-folder') && t.nextElementSibling, want = els.some(e => JP.area ? t.contains(e) && e !== t && !(e.closest('summary') && e.closest('summary').parentElement === t) : zone.contains(e) || list && list.contains(e)); if (want && !t.open) { t.open = true; t.dataset.jpTmp = 1; } else if (!want && t.dataset.jpTmp && !JP.area) { t.open = !ask && !!t.getAttribute('name') && ![...d.querySelectorAll('details[open]')].some(x => x !== t && x.getAttribute('name') === t.getAttribute('name')); delete t.dataset.jpTmp; } }); if (els.length) JPLive.show(d, els[0]); }
    else d.querySelectorAll('[data-jp-tmp]').forEach(t => { t.open = false; delete t.dataset.jpTmp; });
    hollow(d, edit);
  };
  /* Окна сайта: что открыто в режиме «Правка» */
  JP.pop = ''; JP.WINDOWS = [['notif', 'Уведомления', '.pp-top-bar-notifications-popover'], ['menu', 'Меню пользователя', '.pp-top-bar-app-menu-list'], ['options', 'Меню Options', '.pp-uc-options-menu-list'], ['sort', 'Список сортировки', '.react-select__menu'], ['filter', 'Фильтр по тегам', '.chakra-modal__content'], ['tip', 'Подсказка Follow', '.pp-uc-follow-tooltip'], ['guest', 'Кнопки для гостя', '.pp-top-bar-auth-buttons'], ['empty', 'Профиль без ботов', '.pp-cc-list-empty']];
  JP.popOf = el => { const p = el && el.closest('[data-jp-pop]'); return p ? p.dataset.jpPop : ''; };
  JP.opens = el => !el ? '' : el.closest('.react-select__control,.profile-filters-flex-inner-onorderchanged') && !JP.popOf(el) ? 'sort' : el.closest('.pp-top-bar-filter-button') ? 'filter' : el.closest('.pp-top-bar-notifications') && !JP.popOf(el) ? 'notif' : (el.closest('[data-jp-open]') || { dataset: {} }).dataset.jpOpen || '';
  JP.openWin = k => { JP.pop = k; const w = JP.WINDOWS.find(x => x[0] === k); JP.mark(); if (w) { JP.select({ site: w[2], i: 0 }); const el = JP.elOf(JP.sel[0]); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } else JP.emit('select'); };
  JP.allTags = on => { JP.more = on; const b = JP.doc.querySelector('[data-jp-more]'), c = JP.doc.querySelector('.pp-fl-tags-container'); if (!b) return; b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Show less' : 'Show all tags'); c.classList.toggle('jp-all', on); };
  JP.siteTab = tab => { const d = JP.doc; d.querySelectorAll('[data-jp-tab]').forEach(b => b.setAttribute('aria-selected', b === tab)); d.querySelectorAll('[data-jp-panel]').forEach(p => p.hidden = p.dataset.jpPanel !== tab.dataset.jpTab); d.querySelector('.pp-tabs-indicator').style.cssText = `left:${tab.offsetLeft}px;width:${tab.offsetWidth}px`; };
  let lintT, hadPics = null;
  JP.lint = () => { clearTimeout(lintT); lintT = setTimeout(() => {
    let L = JPRules.lintHtml(JP.S.html).concat(JPRules.lintCss(JP.S.css, JP.doc));
    /* картинки, которые попали в CSS через панели справа */
    const made = (/url\(/.test(JP.visualCss()) ? 1 : 0) + (JP.S.theme && JP.S.theme.image ? 1 : 0); if (made) L.push({ level: 'cut', where: 'css', line: JP.S.css.split('\n').length, msg: 'Картинка фона или значка из панели справа: на JanitorAI она пропадёт, сайт вырезает url() из CSS. Вставьте её в Bio блоком «Картинка»' });
    if (hadPics !== null && made > hadPics) JP.toast('На JanitorAI эта картинка пропадёт: сайт вырезает её из CSS. Вставьте её в Bio блоком «Картинка»'); hadPics = made;
    if (!JP.UI.strict) L = L.filter(i => i.level === 'error' || i.level === 'info');
    /* Ссылки на картинки: проверенные зелёным, остальные жёлтым. Это предупреждение, работать с ними можно */
    L = L.concat(JP.review || [], JP.picIssues ? JP.picIssues() : []);
    const o = { cut: 0, error: 1, pic: 2, risk: 3, info: 4, good: 5 }; JP.issues = L.sort((a, b) => o[a.level] - o[b.level] || a.line - b.line); JP.emit('issues');
  }, 350); };
  /* Картинка бота, которая касается угла карточки, повторяет его скругление */
  const fitPic = () => {
    const V = JP.S.visual.base, K = '.profile-character-card-avatar-aspect-ratio', cur = (V[K] || {})['border-radius'], ours = /^((\d+px ){3}\d+px|inherit)$/.test(cur || ''), on = (V['.pp-cc-wrapper'] || {})['border-radius'] || (V['.profile-character-card-stack'] || {})['--jp-tpl'] || (V['.profile-character-card-stack'] || {})['--jp-lay'];
    if (!JP.doc || !(on || ours) || cur && !ours) return false; const w = JP.doc.querySelector('.pp-cc-wrapper'), p = w && w.querySelector(K); if (!p) return false;
    const a = w.getBoundingClientRect(), b = p.getBoundingClientRect(), c = JP.doc.defaultView.getComputedStyle(w), L = b.left - a.left < 3, R = a.right - b.right < 3, T = b.top - a.top < 3, B = a.bottom - b.bottom < 3;
    const q = !on || !b.width ? '' : [[T && L, c.borderTopLeftRadius], [T && R, c.borderTopRightRadius], [B && R, c.borderBottomRightRadius], [B && L, c.borderBottomLeftRadius]].map(([y, v]) => (y ? Math.round(parseFloat(v)) : 0) + 'px').join(' '), next = /[1-9]/.test(q) ? q : '';
    if (next === (cur || '')) return false; const o = V[K] = V[K] || {}; if (next) o['border-radius'] = next; else delete o['border-radius']; if (!Object.keys(o).length) delete V[K]; return true;
  };
  JP.refresh = () => { JP.render(); if (fitPic()) JP.render(); JP.save(); JP.lint(); $('#undo').disabled = !undo.length; $('#redo').disabled = !redo.length; JP.emit('change'); };

  /* Сортировка ботов, как в списке сайта: выбранный пункт и отдельно пункт под курсором */
  const OPT = '.react-select__option', ON = 'react-select__option--is-selected', HOT = 'react-select__option--is-focused';
  const hotOpt = el => JP.doc.querySelectorAll(OPT).forEach(o => o.classList.toggle(HOT, o === el));
  /* в «Правке» под курсором всегда другой пункт: оба вида можно оформить сразу */
  const apart = () => { const L = [...JP.doc.querySelectorAll(OPT)], i = L.findIndex(o => o.classList.contains(ON)); if (!L.length || L.some(o => o.classList.contains(HOT) && !o.classList.contains(ON))) return; hotOpt(L[(i + 1) % L.length]); };
  const showSort = () => { const v = JP.sort || 'Latest', d = JP.doc; d.querySelectorAll(OPT).forEach(o => o.classList.toggle(ON, o.textContent.trim() === v)); const s = d.querySelector('.react-select__single-value'); if (s) s.textContent = v; };
  JP.siteSort = v => { if (v !== (JP.sort || 'Latest')) { JP.sort = v; shownCards = 0; JP.render(); } showSort(); };

  /* Холст включается, как только страница разобрана. Событие load ждёт все картинки и шрифты: на сайте это десять секунд, и всё это время шаблон не применялся бы */
  let born = null, wantY = 0, poll = 0; const early = was => { clearTimeout(poll); const d = frame.contentDocument; if (d && d !== was && d.readyState !== 'loading' && d.getElementById('jp-bio')) return awake(); poll = setTimeout(early, 15, was); };
  frame.addEventListener('load', () => { clearTimeout(poll); if (frame.contentDocument !== born) awake(); else { JP.refresh(); JP.emit('geom'); } });
  function awake() {
    const d = JP.doc = born = frame.contentDocument; d.addEventListener('keydown', e => { if (JP.UI.mode === 'edit') JP.delKey(e); JP.undoKey(e); JP.cmdKey(e); }); JP.emit('doc', d); shownBio = shownCss = null; shownCards = 0; JP.fonts(d); showSort(); JPLive.head(d); JPLive.hint(d, () => JP.UI.mode !== 'edit');
    d.defaultView.addEventListener('resize', () => { if (!JPLive.head(d)) return; JP.sel = JP.sel.filter(x => JP.elOf(x)); JP.mark(); JP.emit('select'); JP.emit('redraw'); JP.lint(); });
    d.addEventListener('mouseover', e => { const o = e.target.closest && e.target.closest(OPT); if (o && !d.documentElement.classList.contains('jp-edit')) hotOpt(o); });
    d.addEventListener('submit', e => e.preventDefault());
    d.addEventListener('scroll', e => { const x = e.target; if (x.matches && x.matches('.pp-fl-tags-scroll')) { x.closest('.pp-fl-tags-container').toggleAttribute('data-jp-left', x.scrollLeft > 2); x.closest('.pp-fl-tags-container').toggleAttribute('data-jp-end', x.scrollLeft + x.clientWidth > x.scrollWidth - 3); } }, true);
    d.addEventListener('click', e => {
      const t = e.target, at = a => t.closest(`[${a}]`); if (t.closest('a')) { e.preventDefault(); const h = JPLive.hashOf(t.closest('a')); if (h) JPLive.go(d, h); }
      const pop = k => d.querySelector(`[data-jp-pop="${k}"]`), all = [...d.querySelectorAll('[data-jp-pop]')];
      const op = at('data-jp-open'), k = op ? op.dataset.jpOpen : t.closest('.react-select__control,.pp-top-bar-filter-button') ? (t.closest('.react-select__control') ? 'sort' : 'filter') : null;
      if (k) { const p = pop(k), was = p.hidden; all.forEach(x => x.hidden = true); p.hidden = !was; JPLive.menu(d); if (k === 'sort') hotOpt(d.querySelector('.' + ON)); return; }
      const so = t.closest(OPT); if (so) { JP.siteSort(so.textContent.trim()); all.forEach(x => x.hidden = true); return; }
      if (at('data-jp-close') || !at('data-jp-pop')) all.forEach(x => x.hidden = true);
      const f = t.closest('.pp-uc-follow-button'); if (f) { const on = f.dataset.following !== 'true'; f.dataset.following = on; f.querySelector('span').textContent = on ? 'FOLLOWING' : 'FOLLOW'; }
      const tab = at('data-jp-tab'); if (tab) JP.siteTab(tab); if (at('data-jp-more')) JP.allTags(!JP.more); const sc = at('data-jp-scroll'); if (sc) d.querySelector('.pp-fl-tags-scroll').scrollBy({ left: 220 * sc.dataset.jpScroll, behavior: 'smooth' }); const tg = t.closest('.pp-fl-tags-scroll [class*="_tag_"]'); if (tg) JPLive.pickTag(tg); if (at('data-jp-readall')) d.querySelectorAll('[class*="_unreadIndicator_"],.pp-top-bar-notifications-badge').forEach(x => x.hidden = true);
    });
    /* окно открыли или закрыли прямо в превью: список слева узнаёт об этом */
    d.addEventListener('click', () => { const p = d.querySelector('[data-jp-pop]:not([hidden])'), k = p ? p.dataset.jpPop : ''; if (k === JP.pop) return; JP.pop = k; JP.sel = JP.sel.filter(x => { const q = JP.popOf(JP.elOf(x)); return !q || q === k; }); JP.emit('select'); });
    JP.refresh(); JP.emit('state'); if (wantY) d.defaultView.scrollTo(0, wantY); wantY = 0;
  }
  JP.reload = () => { const v = JP.doc && JP.doc.defaultView; wantY = v ? v.scrollY : 0; JP.start(); };
  /* Песочницу обновили, а вкладка открыта давно: предлагаем перезагрузить. js/ver.js грузится мимо кэша и работает и с диска */
  const mine = (/v=([\w.]+)/.exec((document.querySelector('script[src*="js/app.js"]') || {}).src) || [])[1]; let asked = 0;
  window.JPVer = v => { if (!mine || String(v) === mine || $('#fresh')) return; const { h } = JP.ui; document.body.append(h('div', { id: 'fresh', role: 'status' }, h('span', {}, 'Песочница обновилась. Профиль сохранён.'), h('button', { class: 'btn main small', onclick: () => location.reload() }, 'Обновить страницу'))); };
  addEventListener('focus', () => { if (Date.now() - asked < 15000) return; asked = Date.now(); const s = document.createElement('script'); s.src = 'js/ver.js?t=' + asked; s.onload = s.onerror = () => s.remove(); document.head.append(s); });
  JP.start = () => { const was = frame.contentDocument; frame.srcdoc = JPSite.doc('', '', JP.UI.cards); early(was); };
  JP.reset = () => { JP.sel = []; JP.pop = ''; JP.change(() => { JP.S = blank(); }); JP.emit('state'); };
})();
