/* Защита работы: копия всего одним файлом, одна рабочая вкладка, отметка «Сохранено» и шаги отмены после перезагрузки. */
(function () {
  const { $ } = JP, { h } = JP.ui, MARK = 'janitor-sandbox', TAB = 'jp-tab', LAST = 'jp-copy-t', T = s => JPLang.t(s);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* хранилище закрыто или полно */ } }, list = k => { try { return JSON.parse(get(k)); } catch (e) { return null; } };

  /* ---------- копия файлом: шаблоны, заготовки, свои цвета и формы ---------- */
  const when = () => { const t = +get(LAST); return t ? new Date(t).toLocaleDateString(JPLang.lang === 'ru' ? 'ru' : 'en', { day: 'numeric', month: 'long' }) : ''; };
  const give = (o, name) => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: MARK, v: 1, date: new Date().toISOString(), ...o })], { type: 'application/json' })), download: name + '.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  /* Один шаблон отдельным файлом: имя файла то же, что у шаблона. Без номера берётся открытый */
  function one(n = JP.UI.pid) {
    const d = JPShelf.read(), p = d.profiles.find(x => x.id === n) || (n === JP.UI.pid ? { id: 'draft', name: JP.UI.hint || T('Мой шаблон'), t: Date.now() } : null); if (!p) return; if (n === JP.UI.pid) p.S = JP.S;
    give({ profiles: [p] }, 'janitor-' + (p.name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '') || 'template')); JP.toast(`Сохранён файлом: ${p.name}`);
  }
  function save() {
    /* Места в браузере может не быть, поэтому открытый шаблон берётся с экрана, а не из хранилища */
    const d = JPShelf.read(), p = d.profiles.find(x => x.id === JP.UI.pid); if (p) p.S = JP.S; else if (JPShelf.dirty()) d.profiles.push({ id: 'draft', name: JP.UI.hint || T('Мой шаблон'), t: Date.now(), S: JP.S });
    const n = new Date(), day = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-');
    give({ profiles: d.profiles, blocks: d.blocks, colors: list('jp-colors-v1'), shapes: list(JP.SHAPES_KEY) }, `janitor-templates-${day}`); set(LAST, Date.now()); JP.emit('copied'); JP.toast(`В файле шаблонов: ${d.profiles.length}, заготовок: ${d.blocks.length}`);
  }
  const ours = t => /^\s*\{/.test(t) && t.slice(0, 200).includes(`"${MARK}"`);
  function load(t) {
    let d = null; try { d = JSON.parse(t); } catch (e) { /* файл повреждён */ }
    if (!d || d.app !== MARK || !Array.isArray(d.profiles)) return JP.toast('Это не копия шаблонов песочницы');
    const r = JPShelf.merge(d); if (!r) return JP.toast('Не хватило места в браузере. Ничего не изменилось');
    if (d.colors) JP.swatch.join(d.colors); if (Array.isArray(d.shapes)) { const L = list(JP.SHAPES_KEY) || [], add = d.shapes.filter(x => typeof x === 'string' && !L.includes(x)); if (add.length) set(JP.SHAPES_KEY, JSON.stringify(L.concat(add))); }
    JP.emit('redraw'); JP.toast(r.p || r.b ? `Добавлено шаблонов: ${r.p}, заготовок: ${r.b}` : 'Всё из этого файла здесь уже есть');
  }
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true }); document.body.append(file);
  file.onchange = async () => { const f = file.files[0]; file.value = ''; if (f) load(await f.text()); };
  window.JPGuard = { save, one, load, ours, when, pick: () => file.click() };

  /* ---------- одна рабочая вкладка ---------- */
  const me = Date.now().toString(36) + Math.random().toString(36).slice(2);
  function sleep() {
    if (JP.asleep) return; JP.asleep = true; document.querySelectorAll('dialog[open]').forEach(d => d.close());
    const d = h('dialog', { id: 'tabDlg', 'aria-labelledby': 'tabDlgT' }, h('h2', { id: 'tabDlgT' }, 'Песочница открыта в другой вкладке'), h('p', {}, 'Править можно только в одной, иначе вкладки затрут работу друг друга. Ваш профиль сохранён.'), h('button', { class: 'btn main', onclick: () => location.reload() }, 'Продолжить здесь'));
    d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('close', () => d.showModal()); document.body.append(d); d.showModal();
  }
  window.addEventListener('storage', e => { if (e.key === TAB && e.newValue && e.newValue !== me) sleep(); }); set(TAB, me);
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  /* ---------- отметка «Сохранено» ---------- */
  const box = $('#saved'), txt = box.querySelector('span'), ok = { now: true, shelf: true }; let soonT = 0, k = 'ok';
  const TXT = { ok: 'Сохранено', edit: 'Сохранить', bad: 'Не сохранено' };
  function mark() {
    clearTimeout(soonT); k = !ok.now || !ok.shelf ? 'bad' : JPShelf.dirty() ? 'edit' : 'ok'; box.dataset.s = k; txt.textContent = T(TXT[k]);
    box.title = k === 'bad' ? T('В браузере нет места. Сохраните копию файлом и удалите лишние шаблоны') : k === 'edit' ? T('Сохранить в «Мои шаблоны»: Ctrl+S. То, что на экране, и так не пропадёт после перезагрузки') : T('Изменений нет. Нажмите, чтобы открыть «Мои шаблоны»');
  }
  JP.on('change', () => { clearTimeout(soonT); soonT = setTimeout(mark, 350); }); JP.on('shelf', mark); JP.on('saved', ([q, v]) => { ok[q] = v; mark(); }); JP.on('lang', mark);
  box.onclick = () => k === 'edit' ? JPShelf.save() : $('#openShelf').click(); mark();

  /* ---------- шаги отмены переживают перезагрузку ---------- */
  const base = () => new Promise((yes, no) => { const r = indexedDB.open('jp-steps', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => yes(r.result); r.onerror = r.onblocked = () => no(r.error); });
  let db = null, late = 0, ready = false;
  const store = () => { clearTimeout(late); late = 0; if (!db || !ready || JP.asleep) return; try { db.transaction('s', 'readwrite').objectStore('s').put(JP.steps.out(), 1); } catch (e) { /* без истории песочница работает как раньше */ } };
  const soon = () => { clearTimeout(late); late = setTimeout(store, 900); };
  base().then(x => { db = x; const r = db.transaction('s').objectStore('s').get(1); r.onsuccess = () => { try { if (r.result) JP.steps.put(r.result); } catch (e) { /* запись повреждена */ } ready = true; soon(); }; r.onerror = () => { ready = true; }; }).catch(() => { /* хранилище закрыто */ });
  JP.on('change', soon); JP.on('state', soon);

  /* Вкладку прячут или закрывают: дописываем всё сразу */
  const flush = () => { if (JP.asleep) return; JP.saveNow(); if (late) store(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); window.addEventListener('pagehide', flush);
})();
