/* Мои шаблоны (дизайны целиком) и мои заготовки (отдельные блоки). Всё лежит в этом браузере.
   Чей профиль стоит в превью, решает js/me.js. Открытый шаблон сохраняется сам; прежнее хранилище jp-sandbox-v1 по-прежнему держит то, что сейчас на экране. */
(function () {
  const { $, UI } = JP, { h, glyph } = JP.ui, KEY = 'jp-shelf-v1', copy = o => JSON.parse(JSON.stringify(o)), id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.profiles)) return { profiles: d.profiles, blocks: d.blocks || [], drafts: d.drafts || [] }; } catch (e) { /* хранилище закрыто */ } return { profiles: [], blocks: [], drafts: [] }; };
  let full = false; const write = d => { if (JP.asleep) return false; try { localStorage.setItem(KEY, JSON.stringify(d)); full = false; return true; } catch (e) { if (!full) JP.toast('В хранилище браузера кончилось место. Сохраните шаблон файлом и удалите лишние'); full = true; return false; } };
  const freeName = (L, n) => { const has = x => L.some(p => p.name === x); if (!has(n)) return n; let i = 2; const b = n.replace(/ \d+$/, ''); while (has(`${b} ${i}`)) i++; return `${b} ${i}`; };

  /* ---------- шаблоны ----------
     На полку шаблон попадает только по команде «Сохранить» (Ctrl+S). То, что на экране, и так хранится само в jp-sandbox-v1.
     UI.pid — какой сохранённый шаблон открыт, '' — ещё не сохранённый. Если уйти от несохранённого, он ложится в «Несохранённые»: их не больше трёх. */
  const J = S => JSON.stringify(JP.whole(Object.assign(JP.blank(), S))), DRAFTS = 3; let base = null;
  const mine = () => UI.pid && read().profiles.find(x => x.id === UI.pid), said = () => { const p = mine(); base = p ? J(p.S) : null; if (!p) UI.pid = ''; };
  const dirty = () => UI.pid ? J(JP.S) !== base : !untouched();
  const name = () => { said(); const p = mine(); JP.tag = p ? { id: p.id, name: p.name } : { id: '', name: '' }; $('#profName').textContent = p ? p.name : ''; $('#openShelf').title = JPLang.t('Мои шаблоны') + (p ? ': ' + p.name : ''); JP.emit('shelf'); };
  const save = quiet => {
    const d = read(); let p = d.profiles.find(x => x.id === UI.pid); if (!p) { p = { id: id(), name: freeName(d.profiles, UI.hint || JPLang.t('Мой шаблон')) }; d.profiles.push(p); }
    p.S = copy(JP.S); p.t = Date.now(); const ok = write(d); if (ok) { UI.pid = p.id; UI.hint = ''; JP.save(); name(); draw(); if (!quiet) JP.toast(JPLang.t('Сохранено в «Мои шаблоны»:') + ' ' + p.name); } JP.emit('saved', ['shelf', ok]); return ok;
  };
  /* Пока курсор стоит в поле кода, оно не обновляется: снимаем его, иначе там останется прежний CSS */
  const settle = () => { if (document.activeElement === code) { JP.codeNow(); code.blur(); } };
  /* Несохранённое не теряется, даже если открыть другой шаблон */
  const stash = () => { if (!dirty() || untouched()) return false; const d = read(), S = copy(JP.S), s = J(S); d.drafts = [{ id: id(), t: Date.now(), S }, ...d.drafts.filter(x => J(x.S) !== s)].slice(0, DRAFTS); return write(d); };
  const load = (p, say) => { const S = copy(p.S), tag = { id: p.id, name: p.name }; settle(); stash(); JP.swap(S, tag); if (JP.cardGrid && JP.cardGrid.heal) { JP.cardGrid.heal(); JP.render(); } base = J(JP.S); JP.save(); JP.emit('shelf'); draw(); if (say) JP.toast(say); };
  const add = (n, S, say) => { const d = read(), p = { id: id(), name: freeName(d.profiles, n), t: Date.now(), S }; d.profiles.push(p); if (write(d)) load(p, say); };

  /* Переход к другому шаблону внутри истории шагов: отмена помнит, какой был открыт */
  JP.hop = tag => { UI.pid = tag.id; name(); return true; };

  /* Разобранный на блоки профиль: прежний вид остаётся на полке или в «Несохранённых» */
  const split = S => { settle(); stash(); JP.swap(S, { id: '', name: '' }); JP.save(); JP.emit('shelf'); draw(); };
  /* Дизайн из файла ложится на полку. Такой же второй раз не кладём. Возвращает шаблон или null, если места не хватило */
  const keep = (n, code) => { const S = copy(JP.readCode(code)), d = read(), s = J(S), was = d.profiles.find(p => J(p.S) === s); if (was) return was; const p = { id: id(), name: freeName(d.profiles, n), t: Date.now(), S }; d.profiles.push(p); const ok = write(d); draw(); JP.emit('shelf'); return ok ? p : null; };
  /* Дизайн загруженного профиля сразу на холст: с полки, а если он туда не поместился, прямо из файла */
  const show = (n, code) => { const p = keep(n, code); if (p) { if (p.id !== UI.pid || dirty()) load(p); } else open(copy(JP.readCode(code)), n); return !!p; };
  /* Свои шаблоны из файлов: копия песочницы, готовый код или сохранённая страница JanitorAI */
  async function take(files) {
    const pages = []; let last = null, bad = 0, n = 0;
    for (const f of files) {
      const t = await f.text(), nm = f.name.replace(/\.\w+$/, '').slice(0, 60) || JPLang.t('Мой шаблон'); if (JP.me.isPage(f.name, t)) { pages.push(f); continue; }
      if (JPGuard.ours(t)) { const was = new Set(read().profiles.map(p => p.id)); JPGuard.load(t); const L = read().profiles.filter(p => !was.has(p.id)); if (L.length === 1) last = L[0]; n += L.length; continue; }
      const S = /^\s*[{[]/.test(t) || !/[<{]/.test(t) ? null : JP.readCode(t); if (!S || !(S.html || S.css || S.theme || Object.values(S.visual).some(m => Object.keys(m).length))) { bad++; continue; } const p = keep(nm, t); if (p) { last = p; n++; }
    }
    UI.tpl = { ...UI.tpl, mine: true }; if (last && n === 1) load(last, 'Шаблон загружен и открыт'); else if (n > 1) JP.toast(`Загружено шаблонов: ${n}`); else if (bad) JP.toast('В файле нет шаблона. Подойдут .json песочницы, .html с кодом профиля и .mhtml со страницей JanitorAI'); JP.save(); JP.emit('shelf'); if (pages.length) JP.me.open(pages);
  }
  const picker = h('input', { type: 'file', id: 'tplFile', accept: '.json,.html,.htm,.txt,.css,.mhtml,.mht', multiple: true, hidden: true }); document.body.append(picker); picker.onchange = async () => { const L = [...picker.files]; picker.value = ''; if (L.length) await take(L); };

  /* Копия из файла добавляется к тому, что уже есть. Такие же шаблоны пропускаются, изменённые встают рядом под новым именем */
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), tidy = S => { const B = JP.blank(); if (!obj(S)) return null; ['html', 'css'].forEach(k => { if (typeof S[k] === 'string') B[k] = S[k]; }); if (obj(S.visual)) Object.keys(B.visual).forEach(k => { if (obj(S.visual[k])) Object.entries(S.visual[k]).forEach(([s, o]) => { if (obj(o)) B.visual[k][s] = o; }); }); ['keyframes', 'fix', 'theme', 'head', 'pal'].forEach(k => { if (obj(S[k])) B[k] = S[k]; }); return B; };
  const called = x => String(x.name || JPLang.t('Мой шаблон')).slice(0, 60), key = x => /^[a-z0-9]{6,20}$/.test(x.id) ? x.id : id();
  function merge(f) {
    const d = read(), n = { p: 0, b: 0 }, body = b => JSON.stringify([b.html, b.css, b.visual, b.code]);
    f.profiles.forEach(x => { const S = obj(x) && tidy(x.S); if (!S || d.profiles.some(y => JSON.stringify(tidy(y.S)) === JSON.stringify(S))) return; let k = key(x); if (d.profiles.some(y => y.id === k)) k = id(); d.profiles.push({ id: k, name: freeName(d.profiles, called(x)), t: +x.t || Date.now(), S }); n.p++; });
    (Array.isArray(f.blocks) ? f.blocks : []).forEach(x => { if (!obj(x) || typeof x.html !== 'string' && typeof x.css !== 'string' || d.blocks.some(y => body(y) === body(x))) return; let k = key(x); if (d.blocks.some(y => y.id === k)) k = id(); d.blocks.push({ ...x, id: k, name: freeName(d.blocks, called(x)), ...(x.code ? {} : { visual: obj(x.visual) ? x.visual : {}, vars: obj(x.vars) ? x.vars : {}, keyframes: obj(x.keyframes) ? x.keyframes : {} }) }); n.b++; });
    if ((n.p || n.b) && !write(d)) return null; draw(); return n;
  }

  let dlg = null, gone = []; const cards = new Map(), CALM = '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}html{overflow:hidden!important}';
  const when = v => v ? new Date(v).toLocaleString(JPLang.t('Правка') === 'Правка' ? 'ru' : 'en', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  /* Живая миниатюра: настоящая страница с этим дизайном. Собирается, только когда до неё докрутили */
  const eye = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); shoot(e.target); } }), { rootMargin: '200px' });
  const page = (S, live) => { const was = JP.S; JP.S = Object.assign(JP.blank(), copy(S)); try { return JPSite.doc(JP.bioHtml(), JP.buildCss({ clean: true }) + (live ? '' : CALM), Math.min(6, JPSite.max), UI.plus); } catch (e) { return ''; } finally { JP.S = was; } };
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
  const live = k => { const i = h('span', { class: 'ico live', 'data-k': k }); i.innerHTML = JPProfiles.THUMB[k]; fitted.observe(i); seen.observe(i); return i; };
  const rest = (box = $('#pane-ready')) => box.querySelectorAll('.ico.live').forEach(i => { const f = i.querySelector('iframe'), n = line.indexOf(i); if (n >= 0) line.splice(n, 1); if (busy === i) busy = null; if (f) f.remove(); i.classList.remove('on'); seen.unobserve(i); });
  const wake = box => box.querySelectorAll('.ico.live:not(.on)').forEach(i => { seen.unobserve(i); seen.observe(i); });
  const shot = S => { const b = h('div', { class: 'tshot' }); b._S = S; eye.observe(b); return b; };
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
      info.replaceChildren(side, ib('Переименовать', 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', rename), ib('Копия', 'M9 9h11v11H9zM5 15H4V4h11v1', () => { const x = read().profiles.find(y => y.id === p.id); add(x.name, copy(cur ? JP.S : x.S), 'Открыта копия шаблона'); }),
        ib('Сохранить этот шаблон файлом', 'M12 4v11M7 10l5 5 5-5M5 20h14', () => JPGuard.one(p.id)), ib(cur ? 'Открытый шаблон удалить нельзя: сначала откройте другой' : 'Удалить', JP.ui.SIGN.bin, () => { const d = read(), i = d.profiles.findIndex(x => x.id === p.id); if (i < 0) return; gone.push({ p: d.profiles[i], i }); d.profiles.splice(i, 1); write(d); draw(); }, cur));
    };
    return el;
  }
  function draw() {
    if (!dlg || !dlg.open) return; const box = dlg.querySelector('.tgrid'), d0 = read(), L = [...d0.profiles]; gone.forEach(g => L.splice(g.i, 0, g.p));
    L.forEach((p, i) => { let c = cards.get(p.id); if (!c) cards.set(p.id, c = card(p)); c._fill(p); if (box.children[i] !== c) box.insertBefore(c, box.children[i] || null); });
    const all = d0.profiles, bad = junk(all), tc = dlg.querySelector('.tclean'); tc.textContent = ''; if (bad.length) tc.append(h('button', { class: 'btn', title: 'Уйдут нетронутые готовые шаблоны, пустые холсты и точные копии. До закрытия окна каждый можно вернуть', onclick: () => { const d = read(), ids = new Set(junk(d.profiles)); d.profiles.forEach((p, i) => { if (ids.has(p.id)) gone.push({ p, i }); }); d.profiles = d.profiles.filter(p => !ids.has(p.id)); write(d); draw(); } }, 'Убрать пустые и повторы: ', h('span', { translate: 'no' }, String(bad.length))));
    const td = dlg.querySelector('.tdraft'), key = d0.drafts.map(x => x.id).join(); if (td.dataset.k !== key) { td.dataset.k = key; td.textContent = ''; if (d0.drafts.length) td.append(h('h4', {}, 'Несохранённые'), h('p', { class: 'hint' }, 'Дизайны, от которых вы ушли без сохранения. Здесь лежат три последних.'), h('div', { class: 'tgrid tdr' }, d0.drafts.map(x => { const el = h('div', { class: 'tcard pick' }, shot(x.S), h('div', { class: 'tinfo' }, h('div', { class: 'shname' }, h('button', { class: 'shgo', type: 'button' }, h('span', {}, 'Открыть'), h('small', {}, when(x.t)))), h('button', { class: 'mini', type: 'button', title: 'Удалить', 'aria-label': 'Удалить' }, glyph(JP.ui.SIGN.bin)))); el.querySelector('.mini').onclick = e => { e.stopPropagation(); const d = read(); d.drafts = d.drafts.filter(y => y.id !== x.id); write(d); draw(); }; el.onclick = () => { open(copy(x.S), ''); }; return el; }))); }
    const c = cards.get(UI.pid); if (c) c.scrollIntoView({ block: 'nearest' });
  }
  $('#openShelf').onclick = () => {
    if (!dlg) {
      const ready = JPProfiles.GROUPS.map(([t, L]) => [h('p', { class: 'hint' }, t), ...L.map(k => { const x = JPProfiles.LIST[k]; return h('button', { class: 'preset', onclick: () => open(fresh(k), JPLang.t(x.name)) }, live(k), h('span', {}, x.name)); })]).flat();
      dlg = h('dialog', { id: 'shelfDlg', 'aria-label': 'Мои шаблоны' }, h('div', { class: 'dlg-head' }, h('h2', {}, 'Мои шаблоны'), h('span', { class: 'grow' }), h('button', { class: 'btn', title: 'Все шаблоны, заготовки, свои цвета и формы одним файлом', onclick: () => JPGuard.save() }, 'Сохранить всё файлом'), h('button', { class: 'btn', title: 'Шаблоны из файла добавятся к вашим, ничего не заменится', onclick: () => JPGuard.pick() }, 'Загрузить из файла'), h('button', { class: 'btn main', title: 'Ctrl + Alt + N', onclick: () => { dlg.close(); begin(); } }, 'Новый шаблон'), h('button', { class: 'btn', onclick: () => dlg.close() }, 'Закрыть')),
        h('div', { class: 'tscroll' }, h('div', { class: 'tclean' }), h('div', { class: 'tgrid' }), h('div', { class: 'tdraft' }), h('h4', {}, 'Начать с готового'), h('div', { class: 'tready' }, ready)), h('p', { class: 'dlg-note' }, 'Ctrl + S сохраняет открытый шаблон. Все они лежат только в этом браузере. Если очистить его данные, вернуть их можно будет только из файла. ', h('span', { class: 'lastcopy' })));
      dlg.addEventListener('close', () => { gone = []; cards.clear(); dlg.querySelector('.tgrid').textContent = ''; const q = dlg.querySelector('.tdraft'); q.textContent = ''; delete q.dataset.k; rest(dlg); }); document.body.append(dlg);
    }
    dlg.showModal(); draw(); wake(dlg); copied();
  };
  const copied = () => { const e = dlg && dlg.querySelector('.lastcopy'), v = JPGuard.when(); if (e) e.textContent = v ? JPLang.t('Последняя копия:') + ' ' + v : JPLang.t('Копии ещё не было.'); };
  JP.on('copied', copied); JP.on('state', () => JP.emit('shelf')); setTimeout(name);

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
  const onNow = () => { const s = sig(JP.S); return Object.keys(JPProfiles.LIST).find(k => sig(fresh(k)) === s); }, blankNow = () => sig(JP.S) === sig(JP.blank());
  const bare = () => Object.assign(JP.blank(), { html: '<div class="bio-banner">\n</div>', theme: JP.emptyTheme() }), bareNow = () => sig(JP.S) === sig(bare());
  const wear = k => { if (onNow() !== k) open(fresh(k), JPLang.t(JPProfiles.LIST[k].name)); };
  /* Кнопка в шапке чистит то, что открыто. Совсем новый шаблон — begin, Ctrl + Alt + N */
  const canvas = () => { if (bareNow() && !JP.S.css) JP.toast('Холст уже пустой'); else { settle(); JP.swap(bare(), JP.tag); JP.toast('Холст чистый. Вернуть как было: Ctrl+Z'); } JP.tab('banner'); up(); };
  const begin = () => { if (!UI.pid && bareNow() && !JP.S.css) JP.toast('Холст уже пустой'); else open(bare(), ''); JP.tab('banner'); up(); };
  const up = () => { const w = JP.doc && JP.doc.defaultView; if (w) w.scrollTo({ top: 0, behavior: 'instant' }); };
  /* Лишнее на полке: нетронутые готовые, пустые и точные копии. Открытый шаблон не трогаем */
  const junk = L => { const seen = new Set(), R = new Set([JP.blank(), bare(), ...Object.keys(JPProfiles.LIST).map(fresh)].map(sig)), cur = L.find(p => p.id === UI.pid); if (cur) seen.add(J(cur.S)); return L.filter(p => { if (p === cur) return false; const s = J(p.S); if (R.has(sig(Object.assign(JP.blank(), p.S))) || seen.has(s)) return true; seen.add(s); return false; }).map(p => p.id); };
  function untouched() { return !!onNow() || blankNow() || bareNow(); }
  function open(S, n) { settle(); const left = stash(); JP.swap(S, { id: '', name: '' }); UI.hint = n; JP.save(); draw(); JP.toast(left ? 'Прежний дизайн лежит в «Моих шаблонах», в «Несохранённых». Вернуть сразу: Ctrl+Z' : 'Открыт новый шаблон. Вернуть прежний: Ctrl+Z'); }
  function drawReady(p = $('#readyBox')) {
    /* Плитки собираются один раз: если их пересоздавать, миниатюры грузились бы заново при каждом щелчке */
    const now = onNow(), L = JPProfiles.LIST, [[, DONE], [, EMPTY]] = JPProfiles.GROUPS, on = UI.tpl = { empty: false, ready: true, mine: false, ...UI.tpl };
    if (!p.firstChild) {
      p.append(h('p', { class: 'hint' }, 'Щёлкните, чтобы открыть. Ваш дизайн не пропадёт: если вы его не сохранили, он ляжет в «Несохранённые» в «Моих шаблонах».'));
      const part = (k, t, ...body) => { const d = h('details', { class: 'grp', 'data-tpl': k }, h('summary', {}, h('span', {}, t, ' ', h('small', { class: 'tnum', translate: 'no' }))), h('div', { class: 'grp-in' }, body)); d.open = !!on[k]; d.ontoggle = () => { if (UI.tpl[k] === d.open) return; UI.tpl[k] = d.open; JP.save(); }; return d; };
      const tiles = G => h('div', { class: 'tplgrid' }, G.map(k => h('button', { class: 'preset ready', type: 'button', 'data-k': k, onclick: () => wear(k) }, live(k), h('span', {}, h('b', {}, L[k].name), h('small', {}, JPProfiles.ABOUT[k])))));
      p.append(part('empty', 'Пустые профили', tiles(EMPTY)), part('ready', 'Готовые шаблоны', tiles(DONE)), part('mine', 'Мои шаблоны', h('div', { class: 'tmine' },
        h('button', { class: 'btn full', type: 'button', title: 'Файл песочницы .json, код профиля .html или страница JanitorAI .mhtml', onclick: () => picker.click() }, 'Загрузить из файла'), h('button', { class: 'btn full', type: 'button', title: 'Ctrl + S', onclick: () => save() }, 'Сохранить открытый дизайн'), h('button', { class: 'btn full', type: 'button', onclick: () => $('#openShelf').click() }, 'Переименовать или удалить')), h('p', { class: 'hint tnone' }, 'Здесь появятся шаблоны, которые вы сохраните или загрузите.'), h('div', { class: 'tplgrid rmine' }), h('div', { class: 'rdraft' }, h('h4', {}, 'Несохранённые'), h('div', { class: 'tplgrid' }))));
      const num = { empty: EMPTY.length, ready: DONE.length }; Object.entries(num).forEach(([k, n]) => { p.querySelector(`[data-tpl=${k}] .tnum`).textContent = n; });
    } else wake(p);
    p.querySelectorAll('[data-tpl]').forEach(d => { if (d.open !== !!on[d.dataset.tpl]) d.open = !!on[d.dataset.tpl]; }); own(p);
    p.querySelectorAll('.ready[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === now));
  }
  /* Свои шаблоны теми же плитками. Плитка пересобирается, только когда её шаблон изменился */
  function own(p) {
    const d = read(), tile = (x, name, go) => { const i = h('span', { class: 'ico live' }); i._S = x.S; fitted.observe(i); seen.observe(i); const b = h('button', { class: 'preset ready', type: 'button', 'data-id': x.id, onclick: go }, i, h('span', {}, h('b', { translate: name ? 'no' : null }, name || 'Без названия'), h('small', { translate: 'no' }))); b._t = x.t + '|' + name; return b; };
    const put = (box, L, name, go) => { const was = new Map([...box.children].map(e => [e.dataset.id, e])), now = L.map(x => { const e = was.get(x.id); return e && e._t === x.t + '|' + name(x) ? e : tile(x, name(x), () => go(x.id)); }); [...box.children].forEach(e => { if (!now.includes(e)) { const i = e.querySelector('.ico'), n = line.indexOf(i); if (n >= 0) line.splice(n, 1); if (busy === i) busy = null; seen.unobserve(i); fitted.unobserve(i); e.remove(); } }); now.forEach((e, i) => { if (box.children[i] !== e) box.insertBefore(e, box.children[i] || null); }); L.forEach((x, i) => { const cur = x.id === UI.pid; now[i].setAttribute('aria-pressed', cur); now[i].querySelector('small').textContent = cur ? JPLang.t('открыт сейчас') : when(x.t); }); };
    put(p.querySelector('.rmine'), [...d.profiles].sort((a, b) => (b.t || 0) - (a.t || 0)), x => x.name, k => { const x = k !== UI.pid && read().profiles.find(y => y.id === k); if (x) load(x, 'Шаблон открыт'); });
    put(p.querySelector('.rdraft .tplgrid'), d.drafts, () => '', k => { const x = read().drafts.find(y => y.id === k); if (x) open(copy(x.S), ''); });
    p.querySelector('.rdraft').hidden = !d.drafts.length; p.querySelector('.tnone').hidden = !!(d.profiles.length || d.drafts.length); p.querySelector('[data-tpl=mine] .tnum').textContent = d.profiles.length || '';
  }
  JP.on('shelf', () => { const p = $('#readyBox'); if (p && p.firstChild && !p.hidden && UI.left && UI.tab === 'ready') drawReady(p); });
  const press = e => { if (!(e.ctrlKey || e.metaKey) || e.repeat) return; const s = e.code === 'KeyS' && !e.shiftKey && !e.altKey, n = e.code === 'KeyN' && e.altKey !== e.shiftKey; if (!s && !n) return; e.preventDefault(); e.stopPropagation(); if (JP.asleep || document.querySelector('dialog[open]:not(#shelfDlg)')) return; const typing = document.activeElement === code, a = code.selectionStart, z = code.selectionEnd, y = code.scrollTop; settle(); /* уход из поля сразу применяет набранное */ if (!s) { if (dlg && dlg.open) dlg.close(); return begin(); } save(); if (typing) { code.focus({ preventScroll: true }); code.setSelectionRange(a, z); code.scrollTop = y; } };
  window.addEventListener('keydown', press, true); JP.on('doc', d => { if (d && d.addEventListener) d.addEventListener('keydown', press, true); });
  window.JPShelf = { save, begin, dirty, press, merge, panel, grab, put, read, keep, show, take, split, page, drawReady, rest, canvas };
})();
