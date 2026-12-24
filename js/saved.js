/* Тексты из загруженного профиля: список над настройками заглушки. Хранится вместе с профилем в «Мои профили»,
   в код не попадает. Удержание копирует текст целиком, обычное выделение мышью берёт часть. */
(function () {
  const FEW = 8; let all = false, gone = [], who = '', busy = '';
  const pull = async code => { try { return await JPParse.aside(code, d => JPParse.texts(JPParse.read(d))) || []; } catch (e) { return []; } };
  async function copy(el, x) { const ok = await JP.copyText(x.u || x.t); el.classList.toggle('copied', ok); setTimeout(() => el.classList.remove('copied'), 900); JP.toast(ok ? x.u ? 'Ссылка скопирована' : 'Текст скопирован' : 'Браузер не дал скопировать. Выделите текст и нажмите Ctrl+C'); }
  function hold(el, x) {
    el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; JP.holdDown(e, async () => { getSelection().removeAllRanges(); await copy(el, x); }); });
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('keydown', e => { if (e.target === el && e.key === 'Enter') { e.preventDefault(); copy(el, x); } });
  }
  function panel() {
    const { h } = JP.ui, d = JP.me.data; if (!d) return []; if (who !== d.name) { who = d.name; all = false; gone = []; } const head = h('h4', { class: 'svh' }, 'Тексты из профиля');
    if (!d.bio) return [head, h('p', { class: 'hint' }, 'У этого профиля тексты ещё не сохранены. Загрузите его файл ещё раз.'), h('button', { class: 'btn full svload', type: 'button', onclick: () => JP.me.open() }, 'Загрузить файл профиля')];
    if (!d.texts) { if (busy !== d.name) { busy = d.name; pull(d.bio).then(L => { d.texts = L; busy = ''; JP.me.keep(d); JP.emit('redraw'); }); } return [head, h('p', { class: 'hint' }, 'Читаю тексты…')]; }
    const save = () => { JP.me.keep(d); JP.emit('redraw'); }, back = gone.length ? h('button', { class: 'link svback', type: 'button', onclick: () => { const g = gone.pop(); d.texts.splice(g.i, 0, g.x); save(); } }, 'Вернуть удалённое') : null;
    if (!d.texts.length) return [head, h('p', { class: 'hint' }, 'Здесь пусто.'), back].filter(Boolean);
    const row = (x, i) => {
      const el = h('div', { class: 'svrow ' + x.k, tabindex: 0, title: 'Удерживайте, чтобы скопировать' }, h('div', { class: 'svt', translate: 'no' }, x.t, x.u && x.u !== x.t && h('small', {}, x.u)), h('button', { class: 'mini', type: 'button', title: 'Удалить', 'aria-label': 'Удалить', onclick: () => { gone.push({ x, i: d.texts.indexOf(x) }); d.texts.splice(d.texts.indexOf(x), 1); save(); } }, '×')); hold(el, x);
      if (x.t.length > 260) { el.classList.add('long'); const b = h('button', { class: 'link', type: 'button', onclick: () => { const o = el.classList.toggle('open'); b.textContent = JPLang.t(o ? 'Свернуть' : 'Показать целиком'); } }, 'Показать целиком'); el.querySelector('.svt').after(b); } return el;
    };
    const L = all ? d.texts : d.texts.slice(0, FEW), more = d.texts.length > FEW ? h('button', { class: 'btn full small', type: 'button', onclick: () => { all = !all; JP.emit('redraw'); } }, all ? 'Свернуть список' : ['Показать все', ': ' + d.texts.length]) : null;
    return [head, h('p', { class: 'hint' }, 'Зажмите текст мышью, и он скопируется целиком. Чтобы взять часть, выделите её и нажмите Ctrl+C.'), h('div', { class: 'svlist' }, L.map(row)), more, back].filter(Boolean);
  }
  JP.saved = { panel, pull };
})();
