/* Мои шаблоны (дизайны целиком) и мои заготовки (отдельные блоки). Всё лежит в этом браузере.
   Чей профиль стоит в превью, решает js/me.js. Открытый шаблон сохраняется сам; прежнее хранилище jp-sandbox-v1 по-прежнему держит то, что сейчас на экране. */
(function () {
  const { $, UI } = JP, { h, glyph } = JP.ui, KEY = window.JPArea ? 'jp-bio-shelf-v1' : 'jp-shelf-v1', copy = o => JSON.parse(JSON.stringify(o)), id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.profiles)) return { profiles: d.profiles, blocks: d.blocks || [] }; } catch (e) { /* хранилище закрыто */ } return { profiles: [], blocks: [] }; };
  /* Только посмотреть: пока полка не менялась, её не разбираем заново. Менять то, что вернулось, нельзя, для этого есть read */
  let seenRaw = null, seenD = null; const peek = () => { let t = null; try { t = localStorage.getItem(KEY); } catch (e) { /* хранилище закрыто */ } if (!seenD || t !== seenRaw) { seenD = read(); seenRaw = t; } return seenD; };
  let full = false; const write = d => { if (JP.asleep) return false; try { localStorage.setItem(KEY, JSON.stringify(d)); full = false; return true; } catch (e) { if (!full) JP.toast('В хранилище браузера кончилось место. Сохраните шаблон файлом и удалите лишние'); full = true; return false; } };
  const freeName = (L, n) => { const has = x => L.some(p => p.name === x); if (!has(n)) return n; let i = 2; const b = n.replace(/ \d+$/, ''); while (has(`${b} ${i}`)) i++; return `${b} ${i}`; };

  /* ---------- шаблоны ----------
     Рабочая область одна, это холст. У неё есть номер UI.wid: пока он прежний, все правки относятся к одной записи, сколько бы раз её ни открывали.
     UI.pid — открытый сохранённый шаблон (тогда pid и wid совпадают), '' — работа, которой на полке ещё нет.
     Уходя, записываем только изменённый шаблон, сам в себя. Несохранённая работа на полку не попадает: её держит история шагов, Ctrl+Z.
     UI.wbase — отпечаток дизайна в момент открытия: совпал, значит правок не было и хранить нечего. p.src — ник, с чьей страницы взят дизайн. */
  const J = S => JSON.stringify(JP.whole(Object.assign(JP.blank(), S))); let base = null;
  const print = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); };
  const mine = () => UI.wid && peek().profiles.find(x => x.id === UI.wid), said = () => { const p = mine(); base = p ? J(p.S) : null; UI.pid = p ? p.id : ''; };
  /* В Bio шаблон помнит и своего бота: имя, аватар и теги страницы вокруг. note кладёт их в запись */
  const note = p => { if (JP.area) p.bot = JP.area.pack(); return p; }, other = () => { const p = JP.area && mine(); return !!p && !!p.bot && JSON.stringify(p.bot) !== JSON.stringify(JP.area.pack()); };
  const dirty = () => UI.pid ? J(JP.S) !== base || other() : print(J(JP.S)) !== UI.wbase && !untouched();
  const name = () => { said(); const p = mine(); JP.tag = { id: UI.pid, w: UI.wid, name: p ? p.name : '', hint: UI.hint || '', base: UI.wbase || '', kit: UI.kit || '' }; $('#profName').textContent = p ? p.name : ''; $('#openShelf').title = JPLang.t('Мои шаблоны') + (p ? ': ' + p.name : ''); JP.emit('shelf'); };
  const save = quiet => {
    const d = read(); let p = d.profiles.find(x => x.id === UI.pid); if (!p) { p = { id: UI.wid, name: freeName(d.profiles, UI.hint || JP.area && JP.area.called() || JPLang.t('Мой шаблон')) }; d.profiles.push(p); }
    note(p).S = copy(JP.S); p.t = Date.now(); const ok = write(d); if (ok) { UI.pid = p.id; UI.hint = ''; JP.save(); name(); draw(); if (!quiet) JP.toast(JPLang.t('Сохранено в «Мои шаблоны»:') + ' ' + p.name); } JP.emit('saved', ['shelf', ok]); return ok;
  };
  /* Пока курсор стоит в поле кода, оно не обновляется: снимаем его, иначе там останется прежний CSS */
  const settle = () => { if (document.activeElement === code) { JP.codeNow(); code.blur(); } };
  /* Уходим из рабочей области. 'tpl' — правки записаны в сам шаблон, 'work' — работа осталась только в истории шагов, '' — правок не было */
  const leave = () => { if (!dirty()) return ''; const d = read(), p = d.profiles.find(x => x.id === UI.wid); if (!p) return 'work'; note(p).S = copy(JP.S); p.t = Date.now(); return write(d) ? 'tpl' : ''; };
  const load = (p, say, left) => { const S = copy(p.S), tag = { id: p.id, w: p.id, name: p.name }; settle(); if (!left) leave(); JP.swap(S, tag); if (JP.cardGrid && JP.cardGrid.heal) { JP.cardGrid.heal(); JP.render(); } base = J(JP.S); JP.save(); JP.emit('shelf'); draw(); if (say) JP.toast(say); };
  const add = (n, S, say, bot) => { const d = read(), p = { id: id(), name: freeName(d.profiles, n), t: Date.now(), S, ...(bot ? { bot } : {}) }; d.profiles.push(p); if (write(d)) load(p, say); };

  /* Параллельный файл: нынешняя работа остаётся на полке, дальше правится её копия. Нетронутый готовый шаблон копировать незачем, он просто сохраняется */
  const parallel = () => { settle(); const fresh = !UI.pid && !dirty(); if (!UI.pid && !save(!fresh) || fresh) return; add(mine().name, copy(JP.S), 'Открыт параллельный файл', note({}).bot); };

  /* Переход к другому шаблону внутри истории шагов: отмена помнит, какой был открыт */
  JP.hop = (tag, S, stay, back) => { if (back) leave(); const w0 = UI.wid; UI.wid = tag.w || tag.id || id(); if (JP.area && w0 !== UI.wid && (mine() || {}).bot) JP.area.wear(mine().bot, true); UI.hint = tag.hint || ''; UI.wbase = tag.base || ''; UI.kit = tag.kit || ''; name(); return true; };
  /* Дизайн в новой рабочей области. mark: он только что открыт, и хранить его незачем, пока не начались правки */
  const enter = (S, n, mark, w = id(), kit = '') => { JP.swap(S, { id: '', w, hint: n, kit }); if (mark) { UI.wbase = print(J(JP.S)); name(); } JP.save(); JP.emit('shelf'); draw(); };

  /* Разобранный на блоки профиль: прежний вид остаётся на полке или в истории шагов */
  const split = S => { settle(); const n = UI.hint || (mine() || {}).name || ''; leave(); enter(S, n); };
  /* Дизайн из файла ложится на полку. Такой же второй раз не кладём. Возвращает шаблон или null, если места не хватило.
     src — дизайн с чьей-то страницы: он лежит в «Из профилей», а свежая загрузка обновляет прежнюю, если её не правили */
  const keep = (n, code, src, open, bot) => {
    const S = copy(JP.readCode(code)), d = read(), s = J(S), put = p => { const ok = write(d); draw(); JP.emit('shelf'); return ok ? p : null; }; let p = d.profiles.find(x => J(x.S) === s && (!bot || !x.bot || x.bot.name === bot.name));
    if (p) { if (!src || p.src) return p; p.src = src; p.sb = print(s); return put(p); }
    p = src && d.profiles.find(x => x.src === src && x.sb === print(J(x.S)) && (x.id !== UI.pid || open && !dirty())); if (p) { p.S = S; p.sb = print(s); p.t = Date.now(); return put(p); }
    p = { id: id(), name: freeName(d.profiles, n), t: Date.now(), S, ...(src ? { src, sb: print(s) } : {}), ...(bot ? { bot } : {}) }; d.profiles.push(p); return put(p);
  };
  /* Дизайны, загруженные до появления «Из профилей»: их узнаём по нику */
  const adopt = L => { if (UI.adopted || !L.length) return; UI.adopted = true; const d = read(); let n = 0; d.profiles.forEach(p => { const o = !p.src && L.find(x => x.bio && (p.name === x.name || p.name.startsWith(x.name + ' ') && /^\d+$/.test(p.name.slice(x.name.length + 1)))); if (o) { p.src = o.name; n++; } }); if (n) { write(d); JP.emit('shelf'); } JP.save(); };
  /* Дизайн загруженного профиля сразу на холст: с полки, а если он туда не поместился, прямо из файла */
  const show = (n, code) => {
    settle(); const w = UI.pid, p = keep(n, code, n, true); UI.tpl = { ...UI.tpl, prof: true }; if (!p) { open(copy(JP.readCode(code)), n); return false; }
    /* Тот же шаблон уже на холсте: он возвращается к виду со страницы, свои правки вернёт Ctrl+Z */
    if (p.id !== w) load(p); else if (J(JP.S) !== J(p.S)) load(p, '', true); return true;
  };
  /* Свои шаблоны из файлов: копия песочницы, готовый код или сохранённая страница JanitorAI */
  async function take(files) {
    const pages = []; let last = null, bad = 0, n = 0;
    for (const f of files) {
      let who = null;
      let t = await JP.readFile(f), nm = f.name.replace(/\.\w+$/, '').slice(0, 60) || JPLang.t('Мой шаблон'); if (JP.area && JP.area.isPage(f.name, t)) { const r = await JP.area.page(f); if (!r) { bad++; continue; } t = r.code; nm = r.bot.name.slice(0, 60) || nm; who = JP.area.pack(r.bot); } else if (JP.me.isPage(f.name, t)) { pages.push(f); continue; }
      if (JPGuard.ours(t)) { const was = new Set(read().profiles.map(p => p.id)); JPGuard.load(t); const L = read().profiles.filter(p => !was.has(p.id)); if (L.length === 1) last = L[0]; n += L.length; continue; }
      const S = (JP.area ? !t.trim() || /^\s*\{\s*"/.test(t) : /^\s*[{[]/.test(t) || !/[<{]/.test(t)) ? null : JP.readCode(t); if (!S || !(S.html || S.css || S.theme || Object.values(S.visual).some(m => Object.keys(m).length))) { bad++; continue; } const p = keep(nm, t, '', false, who); if (p) { last = p; n++; }
    }
    UI.tpl = { ...UI.tpl, mine: true }; if (last && n === 1) { load(last, 'Шаблон загружен и открыт'); if (dlg && dlg.open) dlg.close(); } else if (n > 1) JP.toast(`Загружено шаблонов: ${n}`); else if (bad && JP.area) JP.toast('В файле нет кода Bio. Подойдут .html и .txt с кодом, копия шаблонов .json и сохранённая страница бота .mhtml'); else if (bad) JP.toast('В файле нет шаблона. Подойдут .json песочницы, .html с кодом профиля и .mhtml со страницей JanitorAI'); JP.save(); JP.emit('shelf'); if (pages.length) JP.me.open(pages);
  }
  const picker = h('input', { type: 'file', id: 'tplFile', accept: '.html,.htm,.txt,.md,.css,.json,.mhtml,.mht', multiple: true, hidden: true }); document.body.append(picker); picker.onchange = async () => { const L = [...picker.files]; picker.value = ''; if (L.length) await take(L); };

  /* Копия из файла добавляется к тому, что уже есть. Такие же шаблоны пропускаются, изменённые встают рядом под новым именем */
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), tidy = S => { const B = JP.blank(); if (!obj(S)) return null; ['html', 'css'].forEach(k => { if (typeof S[k] === 'string') B[k] = S[k]; }); if (obj(S.visual)) Object.keys(B.visual).forEach(k => { if (obj(S.visual[k])) Object.entries(S.visual[k]).forEach(([s, o]) => { if (obj(o)) B.visual[k][s] = o; }); }); ['keyframes', 'fix', 'theme', 'head', 'pal'].forEach(k => { if (obj(S[k])) B[k] = S[k]; }); return B; };
  const called = x => String(x.name || JPLang.t('Мой шаблон')).slice(0, 60), key = x => typeof x.id === 'string' && /^[a-z0-9]{6,20}$/.test(x.id) ? x.id : id();
  function merge(f) {
    const d = read(), n = { p: 0, b: 0 }, body = b => JSON.stringify([b.html, b.css, b.visual, b.code]);
    f.profiles.forEach(x => { const S = obj(x) && tidy(x.S); if (!S || d.profiles.some(y => JSON.stringify(tidy(y.S)) === JSON.stringify(S))) return; let k = key(x); if (d.profiles.some(y => y.id === k)) k = id(); d.profiles.push({ id: k, name: freeName(d.profiles, called(x)), t: +x.t || Date.now(), S, ...(typeof x.src === 'string' && x.src ? { src: x.src.slice(0, 60) } : {}), ...(JP.area && obj(x.bot) ? { bot: JP.area.pack(x.bot) } : {}) }); n.p++; });
    (Array.isArray(f.blocks) ? f.blocks : []).forEach(x => { if (!obj(x) || typeof x.html !== 'string' && typeof x.css !== 'string' || d.blocks.some(y => body(y) === body(x))) return; let k = key(x); if (d.blocks.some(y => y.id === k)) k = id(); d.blocks.push({ ...x, id: k, name: freeName(d.blocks, called(x)), ...(x.code ? {} : { visual: obj(x.visual) ? x.visual : {}, vars: obj(x.vars) ? x.vars : {}, keyframes: obj(x.keyframes) ? x.keyframes : {} }) }); n.b++; });
    if ((n.p || n.b) && !write(d)) return null; draw(); return n;
  }

  let dlg = null, gone = []; const cards = new Map(), CALM = '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}html{overflow:hidden!important}';
  const WHEN = {}, when = v => { if (!v) return ''; const l = JPLang.lang === 'ru' ? 'ru' : 'en'; return (WHEN[l] = WHEN[l] || new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })).format(new Date(v)); };
  /* Живая миниатюра: настоящая страница с этим дизайном. Собирается, только когда до неё докрутили */
  const page = (S, live) => { const was = JP.S; JP.S = Object.assign(JP.blank(), copy(S)); try { return JP.area ? JP.area.thumb(CALM) : JPSite.doc(JP.bioHtml(), JP.buildCss({ clean: true }) + (live ? '' : CALM), Math.min(6, JPSite.max), UI.plus); } catch (e) { return ''; } finally { JP.S = was; } };
  function shoot(b, done) {
    const doc = page(b._S); if (!doc) return done && done();
    const f = h('iframe', { sandbox: 'allow-same-origin', tabindex: -1, 'aria-hidden': 'true', title: 'Миниатюра' }); f.onload = () => { if (f.contentDocument) JP.fonts(f.contentDocument); if (done) done(f); }; f.srcdoc = doc; b.append(f); return f;
  }
  /* Живые миниатюры готовых шаблонов: сначала виден рисунок, страница заменяет его, когда готова.
     Собираются по одной и только те, до которых докрутили. rest() убирает их из памяти */
  const line = []; let busy = null, calmT = 0;
  const next = () => { if (busy || calmT || !line.length) return; calmT = (window.requestIdleCallback || (f => setTimeout(f, 60)))(() => { calmT = 0; const b = line.shift(); if (!b || !b.isConnected || b.querySelector('iframe')) return next(); busy = b; b._S = b._S || fresh(b.dataset.k); shoot(b, f => { if (f && f.isConnected) requestAnimationFrame(() => b.classList.add('on')); if (busy === b) busy = null; next(); }); }, { timeout: 400 }); };
  const seen = new IntersectionObserver(L => { L.forEach(e => { const i = line.indexOf(e.target); if (e.isIntersecting) { if (i < 0 && !e.target.querySelector('iframe')) line.push(e.target); } else if (i >= 0) line.splice(i, 1); }); next(); }, { rootMargin: '120px' });
  const fitted = new ResizeObserver(L => L.forEach(e => e.target.style.setProperty('--z', e.contentRect.width / 1440)));
  const live = k => { const flat = JPProfiles.FLAT && JPProfiles.FLAT(k), i = h('span', { class: flat ? 'ico plan' : 'ico live', 'data-k': k }); i.innerHTML = JPProfiles.THUMB[k]; if (flat) return i; fitted.observe(i); seen.observe(i); return i; };
  const rest = (box = $('#pane-ready')) => box.querySelectorAll('.ico.live').forEach(i => { const f = i.querySelector('iframe'), n = line.indexOf(i); if (n >= 0) line.splice(n, 1); if (busy === i) busy = null; if (f) f.remove(); i.classList.remove('on'); seen.unobserve(i); });
  const wake = box => box.querySelectorAll('.ico.live:not(.on)').forEach(i => { seen.unobserve(i); seen.observe(i); });
  /* Пока страница собирается, на карточке виден её набросок */
  const SOON = `<svg viewBox="0 0 240 150" aria-hidden="true"><g fill="currentColor">${window.JPArea ? '<rect x="20" y="16" width="200" height="34" rx="4"/><rect x="60" y="60" width="120" height="8" rx="4"/><rect x="20" y="80" width="200" height="5" rx="2.500"/><rect x="20" y="92" width="200" height="5" rx="2.500"/><rect x="20" y="104" width="150" height="5" rx="2.500"/><rect x="20" y="120" width="96" height="16" rx="4"/><rect x="124" y="120" width="96" height="16" rx="4"/>' : '<rect x="12" y="24" width="62" height="100" rx="4"/><rect x="84" y="24" width="144" height="30" rx="4"/><rect x="84" y="62" width="42" height="62" rx="4"/><rect x="135" y="62" width="42" height="62" rx="4"/><rect x="186" y="62" width="42" height="62" rx="4"/>'}</g></svg>`;
  const shot = S => { const b = h('div', { class: 'tshot' }); b._S = S; b.innerHTML = SOON; seen.observe(b); return b; };
  /* Карточка живёт, пока открыто окно: миниатюры не загружаются заново при каждом щелчке */
  function card(p) {
    const el = h('div', { class: 'tcard' }), pic = shot(p.S), info = h('div', { class: 'tinfo' }); el.append(pic, info);
    const open = () => { if (p.id !== UI.pid && !el.classList.contains('off')) { load(read().profiles.find(x => x.id === p.id), 'Шаблон открыт'); const b = info.querySelector('.shgo'); if (b) b.focus({ preventScroll: true }); } };
    el.onclick = e => { if (!e.target.closest('.btn,.mini,input')) open(); };
    el._fill = q => {
      p = q; const off = gone.some(g => g.p.id === p.id), cur = p.id === UI.pid; el.className = 'tcard' + (off ? ' off' : cur ? ' cur' : ' pick'); el.title = off || cur ? '' : JPLang.t('Открыть шаблон');
      if (off) { info.replaceChildren(h('div', { class: 'shname' }, h('span', {}, 'Удалён: ', h('span', { translate: 'no' }, p.name))), h('button', { class: 'btn small', onclick: () => { const g = gone.find(x => x.p.id === p.id), d = read(); d.profiles.splice(g.i, 0, g.p); if (write(d)) gone = gone.filter(x => x !== g); draw(); } }, 'Вернуть')); return; }
      const side = h('div', { class: 'shname' }, h('button', { class: 'shgo', type: 'button', 'aria-current': cur ? 'true' : null }, h('span', { translate: 'no' }, p.name), h('small', {}, cur ? 'открыт сейчас' : when(p.t))));
      const rename = () => {
        const inp = h('input', { type: 'text', value: p.name, 'aria-label': 'Название шаблона', maxlength: 60 }); let done = false;
        const end = ok => { if (done) return; done = true; const v = inp.value.trim(), d = read(), x = d.profiles.find(y => y.id === p.id); if (ok && v && x && v !== x.name) { x.name = v; write(d); name(); } draw(); };
        inp.onblur = () => end(true); inp.onkeydown = e => { if (e.key === 'Enter') end(true); else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); } }; side.replaceChildren(inp); inp.focus(); inp.select();
      };
      const ib = (t, d, go, dis) => h('button', { class: 'mini', type: 'button', title: t, 'aria-label': t, disabled: dis, onclick: go }, glyph(d));
      info.replaceChildren(side, ib('Переименовать', 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', rename), ib('Копия', 'M9 9h11v11H9zM5 15H4V4h11v1', () => { const x = read().profiles.find(y => y.id === p.id); add(x.name, copy(cur ? JP.S : x.S), 'Открыта копия шаблона', cur ? note({}).bot : x.bot); }),
        ib('Сохранить этот шаблон файлом', 'M12 4v11M7 10l5 5 5-5M5 20h14', () => JPGuard.one(p.id)), ib(cur ? 'Открытый шаблон удалить нельзя: сначала откройте другой' : 'Удалить', JP.ui.SIGN.bin, () => { const d = read(), i = d.profiles.findIndex(x => x.id === p.id); if (i < 0) return; gone.push({ p: d.profiles[i], i }); d.profiles.splice(i, 1); write(d); draw(); }, cur));
    };
    return el;
  }
  function draw() {
    if (!dlg || !dlg.open) return; const box = dlg.querySelector('.town'), pbox = dlg.querySelector('.tprof'), d0 = read(), L = [...d0.profiles]; gone.forEach(g => L.splice(g.i, 0, g.p));
    [[box, L.filter(p => !p.src)], [pbox, L.filter(p => p.src)]].forEach(([b, G]) => G.forEach((p, i) => { let c = cards.get(p.id); if (!c) cards.set(p.id, c = card(p)); c._fill(p); if (b.children[i] !== c) b.insertBefore(c, b.children[i] || null); })); dlg.querySelector('.tprofh').hidden = !L.some(p => p.src);
    const all = d0.profiles, bad = junk(all), tc = dlg.querySelector('.tclean'); tc.textContent = ''; if (bad.length) tc.append(h('button', { class: 'btn', title: 'Уйдут нетронутые готовые шаблоны, пустые холсты и точные копии. До закрытия окна каждый можно вернуть', onclick: () => { const d = read(), ids = new Set(junk(d.profiles)); d.profiles.forEach((p, i) => { if (ids.has(p.id)) gone.push({ p, i }); }); d.profiles = d.profiles.filter(p => !ids.has(p.id)); write(d); draw(); } }, 'Убрать пустые и повторы: ', h('span', { translate: 'no' }, String(bad.length))));
    const c = cards.get(UI.pid); if (c) c.scrollIntoView({ block: 'nearest' });
  }
  $('#openShelf').onclick = () => {
    if (!dlg) {
      const ready = JPProfiles.GROUPS.filter(g => g[1].length).map(([t, L]) => [h('p', { class: 'hint' }, t), ...L.map(k => { const x = JPProfiles.LIST[k]; return h('button', { class: 'preset', onclick: () => open(fresh(k), JPLang.t(x.name), k) }, live(k), h('span', {}, x.name)); })]).flat();
      dlg = h('dialog', { id: 'shelfDlg', 'aria-label': 'Мои шаблоны' }, h('div', { class: 'dlg-head' }, h('h2', {}, 'Мои шаблоны'), h('span', { class: 'grow' }), h('button', { class: 'btn', title: 'Все шаблоны, заготовки, свои цвета и формы одним файлом', onclick: () => JPGuard.save() }, 'Сохранить всё файлом'), h('button', { class: 'btn', title: 'Шаблоны из файла добавятся к вашим, ничего не заменится', onclick: () => JPGuard.pick() }, 'Загрузить из файла'), h('button', { class: 'btn main', title: 'Ctrl + Alt + N', onclick: () => { dlg.close(); begin(); } }, 'Новый шаблон'), h('button', { class: 'btn', onclick: () => dlg.close() }, 'Закрыть')),
        h('div', { class: 'tscroll' }, h('div', { class: 'tclean' }), h('div', { class: 'tgrid town' }), h('div', { class: 'tprofh' }, h('h4', {}, 'Из профилей'), h('div', { class: 'tgrid tprof' })), h('h4', {}, 'Начать с готового'), h('div', { class: 'tready' }, ready)), h('p', { class: 'dlg-note' }, 'Ctrl + S сохраняет открытый шаблон. Все они лежат только в этом браузере. Если очистить его данные, вернуть их можно будет только из файла. ', h('span', { class: 'lastcopy' })));
      dlg.addEventListener('close', () => { gone = []; cards.clear(); dlg.querySelectorAll('.town,.tprof').forEach(b => { b.textContent = ''; }); if (busy && !busy.isConnected) busy = null; rest(dlg); next(); }); document.body.append(dlg);
    }
    dlg.showModal(); draw(); wake(dlg); copied();
  };
  const copied = () => { const e = dlg && dlg.querySelector('.lastcopy'), v = JPGuard.when(); if (e) e.textContent = v ? JPLang.t('Последняя копия:') + ' ' + v : JPLang.t('Копии ещё не было.'); };
  JP.on('copied', copied); JP.on('state', () => JP.emit('shelf'));
  /* Отпечатки готовых шаблонов из прошлых выпусков. По ним видно, что лежит нетронутый шаблон, просто старый: на холсте его можно обновить */
  const OLD = { jan: '14xm7mw1klcx3ykig 69d4xo10mmcu4mpp 1rjuhumt9cqfijcr wkpo071e488xjkhm 9rbtsjhkjfmpmov cnspu316jk2yhjby', win: '1ydojr61a8dnueph8 1lpdmlh1du7955o7r 62ubzj1unaupfph5 bw05wyz433p8o7p', cute: '1abr6m5j5qgid1ums 170oh0g10fj4qq257a 229m8ykpphy01spj x8r1c81j0vpck1um3 h6ms5m1sfelc6256m 1mft099bp7hkb1sov', punk: '141hjk71bkk3g323uu 1jhwzqa1oz8d3823s0 inzy5i1qtodoi27ei 1k5d3nt1w7axpj1oee p7ofq01frxxvk1zlm 410qfc1ivo7vy23pr d9u7xpzrxrz23mx n5ffmx14av3i5279f xnmfgng27fwp1obh 1hj3w71fztrfh1zgj',
    tiles: '1lcyisy1pspuq85ul hqdle214eng3s72n', stage: 'hemf863zzkx25id 1dguz77glbyx5if tmam3v1kcpfip6qh kexcmu1vc4ulw5h9', desk: '12i8hw21ibcieo7b7 1ngbe5z1ubaod97b9 fztm3392sggl8jb 1nx75o2gbzyjm7a3', spread: '1wlip0z1nyuqxl7b4 1cvgzmeq7z6va7b6 1m8d832139vohq8j8 1ctnthvgy36ff7a0', side: '9lh0xsxytve425r ga3dx41rxjylg3dt', app: '4kl84m295fry5lo fpd4rnimjte95lq 16x1h8bdo8lsf6ts c0vhmu1f2f20c5kk' };
  const older = S => { const p = print(sig(Object.assign(JP.blank(), S))); return Object.keys(OLD).find(k => OLD[k].split(' ').includes(p)); };
  /* Работа из прежних версий получает номер */
  setTimeout(() => {
    if (!UI.wid) { UI.wid = UI.pid || id(); UI.wbase = !UI.pid && untouched() ? print(J(JP.S)) : ''; UI.kit = ''; }
    /* «Недавних работ» больше нет: их записи освобождают место */
    try { if ('drafts' in (JSON.parse(localStorage.getItem(KEY)) || {})) write(read()); } catch (e) { /* хранилище закрыто */ }
    /* Готовый шаблон открыт и не тронут, а в новой версии песочницы он другой: ставим новый */
    const plain = S => JSON.stringify([S.head || null, S.pal || null, Object.keys(S.fix || {}).length]), was = !UI.pid && (JPProfiles.LIST[UI.kit] && print(J(JP.S)) === UI.wbase ? UI.kit : older(JP.S)), now = was && fresh(was);
    if (now && plain(now) === plain(JP.S) && sig(now) !== sig(JP.S)) { JP.S = now; UI.kit = was; UI.hint = JPLang.t(JPProfiles.LIST[was].name); UI.wbase = print(J(JP.S)); if (JP.doc) { JP.refresh(); JP.emit('state'); } }
    name(); JP.save();
  });

  /* ---------- заготовки ---------- */
  const strip = s => s.replace(/::?[\w-]+(\([^()]*\))?/g, m => (/^:(is|not|where|has|nth|first|last|only|empty)/.test(m) ? m : '')).trim();
  /* Блок Bio со всем, что его оформляет: правками мышкой, своими правилами, анимациями и цветами темы */
  function grab(n) {
    const el = JP.elOf({ bio: n }), src = [...JP.tpl(JP.S.html).content.querySelectorAll('*')][n], S = JP.S, own = [el, ...el.querySelectorAll('*')], hits = s => { const q = strip(s); if (!q || /[>+~\s]$/.test(q)) return false; try { return own.some(e => e.matches(q)); } catch (e) { return false; } }, visual = {}, kf = {}; if (!src) return null;
    const cls = new Set([src, ...src.querySelectorAll('*')].flatMap(e => [...e.classList])), mine = s => hits(s) && [...s.matchAll(/\.([\w-]+)/g)].some(m => cls.has(m[1]));
    /* «.обёртка .блок»: обёртки в новом месте не будет, поэтому она убирается из селектора */
    const outer = []; for (let e = el.parentElement; e && e.id !== 'jp-bio'; e = e.parentElement) outer.push(e); const is = (e, q) => { try { return e.matches(strip(q) || '*'); } catch (x) { return false; } };
    const near = s => { const P = s.trim().split(/(\s*[>+~]\s*|\s+)(?![^(\[]*[)\]])/); while (P.length > 2 && outer.some(e => is(e, P[0])) && !own.some(e => is(e, P[0]))) P.splice(0, 2); for (let i = 0; i < P.length - 2;) { if (/[.#]/.test(P[i]) && outer.some(e => is(e, P[i])) && !own.some(e => is(e, P[i])) && !/^\.(profile|pp)-/.test(P[i])) P.splice(i, 2); else i += 2; } return P.join(''); };
    Object.entries(S.visual).forEach(([k, v]) => { visual[k] = {}; Object.entries(v).forEach(([s, o]) => { if (mine(s)) { visual[k][s] = copy(o); if (s === '.' + [...src.classList].find(c => /^jp-\d+$/.test(c))) ['grid-column', 'grid-row'].forEach(p => delete visual[k][s][p]); } }); });
    const P = JPCss.parse(S.css), css = [], used = []; P.rules.forEach(r => { if (!r.decls.length || /keyframes/.test(r.media || '')) return; const L = JPCss.splitSel(r.selector).filter(s => /[.#]/.test(s) && hits(s) && [...s.matchAll(/[.#]([\w-]+)/g)].some(m => cls.has(m[1]) || src.id === m[1])).map(near); if (!L.length) return; const b = `${L.join(', ')} { ${r.decls.map(d => `${d.prop}: ${d.value}${d.important ? ' !important' : ''};`).join(' ')} }`; css.push((r.media || '').split(' / ').filter(Boolean).reduceRight((x, m) => `${m} { ${x} }`, b)); });
    const all = css.join('\n') + JSON.stringify(visual); Object.entries(S.keyframes || {}).forEach(([k, b]) => { if (new RegExp(`(^|[^\\w-])${k}(?![\\w-])`).test(all)) kf[k] = b; }); P.ats.forEach(a => { const m = /^@keyframes ([\w-]+)/.exec(a.prelude); if (m && a.body && new RegExp(`(^|[^\\w-])${m[1]}(?![\\w-])`).test(all)) used.push(S.css.slice(a.start, a.end)); });
    const g = JP.doc.defaultView.getComputedStyle(el), vars = {}, first = [...src.classList].find(c => !/^bio-/.test(c)); if (first) css.unshift(`.${first} { ${['color', 'font-family', 'font-size', 'font-weight', 'line-height', 'text-align'].map(p => `${p}: ${g.getPropertyValue(p)};`).join(' ')} }`); ['bg', 'panel', 'text', 'accent', 'line'].forEach(k => { const v = g.getPropertyValue('--bio-' + k).trim(); if (v) vars['--bio-' + k] = v; });
    return { html: src.outerHTML, css: css.concat(used).join('\n'), visual, keyframes: kf, vars };
  }
  const saveBlock = (n, body) => { const d = read(); d.blocks.unshift({ id: id(), name: freeName(d.blocks, n), t: Date.now(), ...body }); if (write(d)) { JP.emit('redraw'); JP.toast('Сохранено в «Мои заготовки» на вкладке Bio'); } };
  const nameOf = n => { const e = JP.elOf({ bio: n }), x = (e.querySelector('h1,h2,h3,h4,summary') || e).textContent.replace(/\s+/g, ' ').trim(); return (x.length > 28 ? x.slice(0, 28).trim() + '…' : x) || JP.nameOf({ bio: n }); };
  JP.act.shelve = () => { const d = JP.sel[0]; if (!d || d.bio === undefined) return; const g = grab(d.bio); if (g) saveBlock(nameOf(d.bio), g); };
  function put(b) {
    if (b.code) { JP.change(S => { if (b.code === 'css') S.css = (S.css.trim() + '\n\n' + b.css).trim(); else S.html = (S.html.trim() + '\n' + b.html).trim(); }); JP.emit('state'); return JP.toast(b.code === 'css' ? 'Правила добавлены в конец вашего CSS' : 'HTML добавлен в конец Bio'); }
    /* Номерные классы получают новые номера, чтобы не задеть чужие блоки */
    const S = JP.S, busy = (S.html + JSON.stringify(S.visual) + S.css).match(/jp-\d+/g) || []; let max = Math.max(0, ...busy.map(x => +x.slice(3))); const map = new Map(), re = s => s.replace(/\bjp-\d+\b/g, m => { if (!map.has(m)) map.set(m, 'jp-' + ++max); return map.get(m); }), html = re(b.html), themed = !!S.theme, tone = s => themed ? s : s.replace(/var\((--bio-\w+)\)/g, (m, k) => b.vars[k] || m);
    JP.snap(); if (!S.theme) S.theme = JPBanner.readTheme && JP.S.html.includes('bio-banner') ? null : S.theme; const have = JP.buildCss({}).replace(/\s+/g, ' '), add = JPCss.parse(b.css || ''), fresh = (b.css || '').split(/\n(?=\S)/).filter(r => !have.includes(r.replace(/\s+/g, ' ').trim())); if (fresh.length && add) S.css = (S.css.trim() + '\n\n' + tone(re(fresh.join('\n')))).trim();
    Object.entries(b.visual || {}).forEach(([k, v]) => Object.entries(v).forEach(([s, o]) => { S.visual[k][re(s)] = JSON.parse(tone(JSON.stringify(o))); })); Object.entries(b.keyframes || {}).forEach(([k, v]) => { if (S.keyframes[k] === undefined) S.keyframes[k] = v; });
    JP.hold(() => JP.addHtml(html, JP.sel[0])); JP.toast('Заготовка вставлена');
  }
  function panel() {
    const L = read().blocks, on = JP.sel.length === 1 && JP.sel[0].bio !== undefined, out = [h('button', { class: 'btn full', disabled: !on, onclick: () => JP.act.shelve() }, 'Сохранить выбранный блок')];
    if (!L.length) out.push(h('p', { class: 'hint' }, 'Выберите блок Bio и сохраните его: он останется здесь со всем оформлением и встанет в любой ваш шаблон. Кусок кода можно сохранить внизу, на вкладках HTML и CSS.'));
    out.push(h('div', { class: 'shblocks' }, L.map(b => { const inp = h('input', { type: 'text', value: b.name, 'aria-label': 'Название заготовки', maxlength: 60 }); inp.onchange = () => { const d = read(), q = d.blocks.find(x => x.id === b.id), v = inp.value.trim(); if (!v || !q) { inp.value = b.name; return; } q.name = b.name = v; write(d); };
      return h('div', { class: 'shblock' }, h('small', {}, b.code ? b.code.toUpperCase() : 'Блок'), inp, h('button', { class: 'btn small', onclick: () => put(b) }, 'Вставить'), h('button', { class: 'mini', title: 'Удалить', 'aria-label': 'Удалить', onclick: e => { const r = e.currentTarget.parentElement, d = read(), i = d.blocks.findIndex(x => x.id === b.id), was = d.blocks[i]; if (i < 0) return; d.blocks.splice(i, 1); write(d); const back = h('div', { class: 'shblock' }, h('span', { class: 'grow' }, 'Удалена'), h('button', { class: 'btn small', onclick: () => { const q = read(); q.blocks.splice(i, 0, was); write(q); back.replaceWith(r); } }, 'Вернуть')); r.replaceWith(back); } }, '×')); }))); return out;
  }
  /* Выделенный кусок кода */
  const code = $('#code'), btn = $('#snipSave'), see = () => { const k = UI.dock, a = code.selectionStart, z = code.selectionEnd; btn.hidden = !(k === 'css' || k === 'html') || document.activeElement !== code || a === z || !code.value.slice(a, z).trim(); };
  document.addEventListener('selectionchange', see); code.addEventListener('select', see); code.addEventListener('blur', () => setTimeout(see, 150)); btn.onpointerdown = e => e.preventDefault();
  btn.onclick = () => { const s = code.value.slice(code.selectionStart, code.selectionEnd).trim(), k = UI.dock; if (!s) return; saveBlock(s.replace(/\s+/g, ' ').slice(0, 28), { code: k, [k]: s }); };
  /* ---------- полка готовых шаблонов: вкладка слева ----------
     Нетронутый готовый шаблон сменяется на месте, а свой дизайн остаётся в «Моих шаблонах» и новый открывается рядом */
  const fresh = k => JPProfiles.make(k), sig = S => JSON.stringify(['html', 'css', 'visual', 'keyframes', 'theme'].map(q => JP.whole(S)[q]));
  /* Готовые шаблоны в сеансе не меняются, зависит от языка только текст комментариев */
  const KIT = new Map(), kit = k => { const q = JPLang.lang + k; let x = KIT.get(q); if (!x) { const S = fresh(k); KIT.set(q, x = { sig: sig(S), css: S.css.slice(0, 200) }); } return x; };
  const onNow = () => { const s = sig(JP.S); return Object.keys(JPProfiles.LIST).find(k => kit(k).sig === s); }, blankNow = () => sig(JP.S) === sig(JP.blank());
  const bare = () => window.JPArea ? JP.blank() : Object.assign(JP.blank(), { html: '<div class="bio-banner">\n</div>', theme: JP.emptyTheme() }), bareNow = () => sig(JP.S) === sig(bare());
  const wear = k => { if (onNow() !== k) open(fresh(k), JPLang.t(JPProfiles.LIST[k].name), k); if (JP.area) JP.area.look(true); };
  /* Чистый холст — это уже новая рабочая область: иначе пустота записалась бы поверх открытого шаблона.
     Вкладка слева остаётся той, в которой человек работал */
  const canvas = () => { if (bareNow() && !JP.S.css) JP.toast('Холст уже пустой'); else { settle(); leave(); enter(bare(), '', true); JP.toast('Холст чистый. Вернуть как было: Ctrl+Z'); } up(); };
  const begin = () => { if (!UI.pid && bareNow() && !JP.S.css) JP.toast('Холст уже пустой'); else open(bare(), ''); up(); };
  const up = () => { const w = JP.doc && JP.doc.defaultView; if (w) w.scrollTo({ top: 0, behavior: 'instant' }); };
  /* Лишнее на полке: нетронутые готовые, пустые и точные копии. Открытый шаблон не трогаем */
  const junk = L => { const seen = new Set(), R = new Set([JP.blank(), bare(), ...Object.keys(JPProfiles.LIST).map(fresh)].map(sig)), cur = L.find(p => p.id === UI.pid); const J2 = p => J(p.S) + (p.bot ? p.bot.name : ''); if (cur) seen.add(J2(cur)); return L.filter(p => { if (p === cur) return false; const s = J2(p); if (R.has(sig(Object.assign(JP.blank(), p.S))) || seen.has(s)) return true; seen.add(s); return false; }).map(p => p.id); };
  function untouched() { return !!onNow() || blankNow() || bareNow(); }
  const LEFT = { tpl: 'Правки записаны в прежний шаблон. Вернуться к нему: Ctrl+Z', work: 'Прежняя работа не сохранена как шаблон. Вернуть её: Ctrl+Z', '': 'Открыт новый шаблон. Вернуть прежний: Ctrl+Z' };
  function open(S, n, kit) { settle(); const left = leave(); enter(S, n, true, id(), kit); JP.toast(LEFT[left]); }
  /* Имя работы, которую не называли: по готовому шаблону, с которого она началась, иначе просто «Новый холст» */
  const titled = (n, S) => { if (n) return n; const m = /^\s*\/\* Ready-made profile: ([^*]+?) \*\//.exec(S.css || ''), k = m && Object.keys(JPProfiles.LIST).find(q => kit(q).css.startsWith(m[0].trim())); return JPLang.t(k ? JPProfiles.LIST[k].name : 'Новый холст'); };
  function drawReady(p = $('#readyBox')) {
    /* Плитки собираются один раз: если их пересоздавать, миниатюры грузились бы заново при каждом щелчке */
    const now = onNow(), L = JPProfiles.LIST, [[, DONE], [, EMPTY]] = JPProfiles.GROUPS, on = UI.tpl = { empty: false, lay: true, ready: true, mine: false, prof: false, now: true, 'p-head': true, 'p-mid': true, 'p-text': true, 'p-info': true, 'p-foot': true, plan: !JP.S.html.trim(), ...UI.tpl };
    if (!p.firstChild) {
      const desk = h('div', { class: 'tdesk' }, h('small', {}, 'Текущая работа'), h('b', {}), h('p', { class: 'hint' }), h('button', { class: 'btn full', type: 'button', title: 'Ctrl + S', onclick: () => save() }), h('button', { class: 'btn full', type: 'button', title: 'Откроется копия. Нынешняя работа и копия будут в «Моих шаблонах»', onclick: parallel }, 'Новый параллельный файл'));
      const part = (k, t, ...body) => { const d = h('details', { class: 'grp', 'data-tpl': k }, h('summary', {}, h('span', {}, t, ' ', h('small', { class: 'tnum', translate: 'no' }))), h('div', { class: 'grp-in' }, body)); d.open = !!on[k]; d.ontoggle = () => { if (UI.tpl[k] === d.open) return; UI.tpl[k] = d.open; JP.save(); if (JP.area && d.open) JPBioParts.draw(p); }; return d; };
      p.append(...(JP.area ? [JPBioParts.first(part)] : []), desk);
      const tiles = G => h('div', { class: JP.area ? 'planlist' : 'tplgrid' }, G.map(k => h('button', { class: 'preset ready', type: 'button', 'data-k': k, title: JP.area ? JPProfiles.ABOUT[k] : null, onclick: () => wear(k) }, live(k), h('span', {}, h('b', {}, L[k].name), !JP.area && h('small', {}, JPProfiles.ABOUT[k])))));
      p.append(...(JP.area ? [part('plan', 'Раскладка целиком', h('p', { class: 'hint' }, 'Готовая серая страница. Откроется как новая работа, дальше её состав меняется по частям, а дизайн надевается отдельно.'), h('button', { class: 'btn full', type: 'button', style: 'margin-bottom:12px', onclick: () => JPPresets.show('skin') }, 'Выбрать дизайн'), tiles(EMPTY)), h('p', { class: 'hint parthint' }, 'Части ниже встают на своё место в стиле страницы. Середину, большой текст и сведения можно ставить сколько угодно раз, шапка и подвал по одному. Если на странице что-то выделено, часть встанет сразу после него.'), ...JPBioParts.groups(part)] : [part('empty', 'Пустые профили', tiles(EMPTY)), part('ready', 'Готовые шаблоны', tiles(DONE))]), part('mine', 'Мои шаблоны', h('div', { class: 'tmine' },
        h('button', { class: 'btn full', type: 'button', title: JP.area ? 'Код Bio .html или .txt, копия шаблонов .json или страница бота .mhtml' : 'Файл песочницы .json, код профиля .html или страница JanitorAI .mhtml', onclick: () => picker.click() }, 'Загрузить из файла'), h('button', { class: 'btn full', type: 'button', onclick: () => $('#openShelf').click() }, 'Переименовать или удалить')), h('p', { class: 'hint tnone' }, 'Здесь появятся шаблоны, которые вы сохраните или загрузите.'), h('div', { class: 'tplgrid rmine' })), part('prof', 'Из профилей', h('p', { class: 'hint' }, 'Дизайны со страниц JanitorAI, которые вы загрузили.'), h('div', { class: 'tplgrid rprof' })));
      const num = JP.area ? { plan: EMPTY.length } : { empty: EMPTY.length, ready: DONE.length }; Object.entries(num).forEach(([k, n]) => { p.querySelector(`[data-tpl=${k}] .tnum`).textContent = n; });
    } else wake(p);
    p.querySelectorAll('[data-tpl]').forEach(d => { if (d.open !== !!on[d.dataset.tpl]) d.open = !!on[d.dataset.tpl]; }); own(p);
    p.querySelectorAll('.ready[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === now)); if (JP.area) JPBioParts.draw(p);
  }
  /* Свои шаблоны теми же плитками. Плитка пересобирается, только когда её шаблон изменился */
  function own(p) {
    const d = peek(), tile = (x, name, go) => { const i = h('span', { class: 'ico live' }); i._S = x.S; i.innerHTML = SOON; fitted.observe(i); seen.observe(i); const b = h('button', { class: 'preset ready', type: 'button', 'data-id': x.id, onclick: go }, i, h('span', {}, h('b', { translate: 'no' }, name), h('small', { translate: 'no' }))); b._t = x.t + '|' + name; return b; };
    const put = (box, L, name, go) => { const was = new Map([...box.children].map(e => [e.dataset.id, e])), now = L.map(x => { const e = was.get(x.id); return e && e._t === x.t + '|' + name(x) ? e : tile(x, name(x), () => go(x.id)); }); [...box.children].forEach(e => { if (!now.includes(e)) { const i = e.querySelector('.ico'), n = line.indexOf(i); if (n >= 0) line.splice(n, 1); if (busy === i) busy = null; seen.unobserve(i); fitted.unobserve(i); e.remove(); } }); now.forEach((e, i) => { if (box.children[i] !== e) box.insertBefore(e, box.children[i] || null); }); L.forEach((x, i) => { const cur = x.id === UI.wid; now[i].setAttribute('aria-pressed', cur); now[i].querySelector('small').textContent = cur ? JPLang.t('открыт сейчас') : when(x.t); }); };
    const byT = [...d.profiles].sort((a, b) => (b.t || 0) - (a.t || 0)), M = byT.filter(x => !x.src), P = byT.filter(x => x.src), go = k => { const x = k !== UI.pid && read().profiles.find(y => y.id === k); if (x) load(x, 'Шаблон открыт'); };
    put(p.querySelector('.rmine'), M, x => x.name, go); put(p.querySelector('.rprof'), P, x => x.name, go);
    p.querySelector('.tnone').hidden = !!M.length; [['mine', M], ['prof', P]].forEach(([k, L]) => { const e = p.querySelector(`[data-tpl=${k}]`); e.querySelector('.tnum').textContent = L.length || ''; if (k !== 'mine') e.hidden = !L.length; });
    const o = d.profiles.find(x => x.id === UI.pid), [nm, note, btn] = ['b', '.hint', '.btn'].map(q => p.querySelector('.tdesk ' + q)); nm.translate = false; nm.textContent = o ? o.name : titled(UI.hint, JP.S);
    note.textContent = JPLang.t(o ? 'Правки останутся в этом шаблоне, даже если открыть другой.' : 'Пока не сохранено как шаблон. Если открыть другой, эту работу вернёт Ctrl+Z.'); btn.textContent = JPLang.t(o ? 'Сохранить правки' : 'Сохранить как шаблон');
  }
  JP.on('shelf', () => { const p = $('#readyBox'); if (p && p.firstChild && !p.hidden && UI.left && UI.tab === 'ready') drawReady(p); });
  const press = e => { if (!(e.ctrlKey || e.metaKey) || e.repeat) return; const s = e.code === 'KeyS' && !e.shiftKey && !e.altKey, n = e.code === 'KeyN' && e.altKey !== e.shiftKey; if (!s && !n) return; e.preventDefault(); e.stopPropagation(); if (JP.asleep || document.querySelector('dialog[open]:not(#shelfDlg)')) return; const typing = document.activeElement === code, a = code.selectionStart, z = code.selectionEnd, y = code.scrollTop; settle(); /* уход из поля сразу применяет набранное */ if (!s) { if (dlg && dlg.open) dlg.close(); return begin(); } save(); if (typing) { code.focus({ preventScroll: true }); code.setSelectionRange(a, z); code.scrollTop = y; } };
  window.addEventListener('keydown', press, true); JP.on('doc', d => { if (d && d.addEventListener) d.addEventListener('keydown', press, true); });
  window.JPShelf = { wear, now: onNow, note, pick: () => picker.click(), adopt, save, begin, dirty, press, merge, panel, grab, put, read, keep, show, take, split, page, drawReady, rest, canvas };
  /* Холст мог собраться раньше этого файла: заготовки в панель Bio дописываются сейчас */
  if (JP.area && JP.doc) JP.emit('redraw');
})();
