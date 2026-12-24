/* Показать как: галочки держат наведение, нажатие или выбор включёнными, пока правится то, что видно только в этом состоянии.
   Это лишь вид превью: в код профиля отметки не попадают. Как в браузере, вместе с элементом состояние получают все, в ком он лежит. */
(function () {
  const { UI } = JP, KINDS = [['hover', 'Наведение'], ['active', 'Нажатие'], ['focus', 'Выбор']], CARD = '.pp-cc-wrapper';
  let L = []; const el = x => JP.elOf(x.d), live = () => L.filter(el);
  const has = (e, s) => live().some(x => x.s === s && e.contains(el(x)));
  const mark = d => live().forEach(x => {
    for (let e = el(x); e && e !== d.body; e = e.parentElement) if (x.s === 'focus') e.classList.add('jp-focus-within'); else e.classList.add('jp-' + x.s);
    if (x.s === 'focus') el(x).classList.add('jp-focus', 'jp-focus-visible');
  });
  const chip = () => {
    const b = JP.$('#heldBtn'), n = live(), on = UI.mode === 'edit' && n.length; b.hidden = !on; if (!on) return;
    const t = n.length > 1 ? JPLang.t('Состояний') + ': ' + n.length : JPLang.t(JP.nameOf(n[0].d)) + ': ' + JPLang.t(KINDS.find(k => k[0] === n[0].s)[1]).toLowerCase(); b.firstElementChild.textContent = t;
  };
  const show = () => { JP.mark(); chip(); };
  const set = (d, s, on) => { const e = JP.elOf(d); if (!e) return; L = live().filter(x => x.s !== s || !e.contains(el(x))); if (on) L.push({ d, s }); show(); };
  const panel = d => {
    const { h } = JP.ui, e = JP.elOf(d), c = !d.bio && e.closest(CARD), out = [];
    const row = (t, q, s, tip) => { const i = h('input', { type: 'checkbox', checked: has(JP.elOf(q), s), 'data-hold': s }); i.onchange = () => { set(q, s, i.checked); box.querySelectorAll('input').forEach(x => { x.checked = x.read(); }); }; i.read = () => has(JP.elOf(q), s); out.push(h('label', { class: 'check', title: tip }, i, t)); };
    const box = h('div', { class: 'holds', role: 'group', 'aria-label': 'Показать как' });
    if (c && c !== e) row('Карточка под курсором', JP.descOf(c), 'hover', 'Карточка остаётся раскрытой: внутри можно щёлкать по тексту, тегам и кнопкам');
    KINDS.forEach(([s, t]) => row(t, d, s, 'Только показывает элемент в этом состоянии. В код профиля не попадает'));
    box.append(h('span', { class: 'lbl' }, 'Показать как'), ...out); return box;
  };
  const clear = () => { L = []; show(); document.querySelectorAll('.holds input').forEach(x => { x.checked = false; }); };
  JP.held = { mark, panel, set, clear, has, list: live };
  JP.$('#heldBtn').onclick = clear; JP.on('state', () => { L = []; chip(); }); JP.on('change', chip); JP.on('select', chip); JP.on('lang', chip);
  document.querySelectorAll('#modes button').forEach(b => b.addEventListener('click', () => setTimeout(chip)));
})();
