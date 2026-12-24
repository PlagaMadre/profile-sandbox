/* Холст: масштаб колёсиком, перемещение с пробелом, скрытие интерфейса и окно со всеми клавишами. */
(function () {
  const { $, UI } = JP, { h } = JP.ui, stage = $('#stage'), frame = $('#frame'), body = document.body, T = s => JPLang.t(s);
  const typing = t => !!t && (t.isContentEditable || !!t.matches && t.matches('textarea,select,input:not([type=range]):not([type=checkbox]):not([type=radio])')), modal = () => document.querySelector('dialog:modal');

  /* ---------- масштаб: точка под курсором остаётся на месте ---------- */
  const scale = () => frame.getBoundingClientRect().width / (frame.offsetWidth || 1);
  function zoom(z, x, y) {
    if (JP.bare) return; const a = frame.getBoundingClientRect(), k = scale(), s = stage.getBoundingClientRect(); if (x === undefined) { x = s.left + s.width / 2; y = s.top + s.height / 2; } const px = (x - a.left) / k, py = (y - a.top) / k;
    const reset = z === 'fit'; UI.zoom = reset || z <= JP.fitK + .005 ? 'fit' : String(Math.round(Math.min(4, z) * 100) / 100); JP.zoomSel(); JP.fit(); const b = frame.getBoundingClientRect(), q = scale(); stage.scrollLeft += b.left + px * q - x; stage.scrollTop += b.top + py * q - y; if (reset) stage.scrollTop = stage.scrollLeft = 0; JP.save();
  }
  let acc = 0;
  const wheel = (e, x, y) => { if (!e.ctrlKey && !e.metaKey || JP.bare) return; e.preventDefault(); e.stopPropagation(); acc += Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 30 : 1))); const k = scale(), z = Math.round(k * Math.exp(-acc * .0028) * 100) / 100; if (Math.abs(z - k) < .008) return; acc = 0; zoom(z, x, y); };
  stage.addEventListener('wheel', e => wheel(e, e.clientX, e.clientY), { passive: false, capture: true });

  /* ---------- пробел: приближенный холст тянется рукой как цельный лист. Страница внутри при этом стоит, её крутит колёсико ---------- */
  let over = false, hand = false, drag = null; stage.addEventListener('pointerenter', () => { over = true; }); stage.addEventListener('pointerleave', () => { over = false; });
  const grip = on => { if (hand === on) return; hand = on; body.classList.toggle('hand', on); if (!on) { drag = null; body.classList.remove('grab'); } };
  stage.addEventListener('pointerdown', e => { if (!hand || e.button) return; e.preventDefault(); e.stopPropagation(); drag = [stage.scrollLeft + e.clientX, stage.scrollTop + e.clientY]; body.classList.add('grab'); try { stage.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ } }, true);
  stage.addEventListener('pointermove', e => { if (!drag) return; e.stopPropagation(); /* Считаем от места, где взяли: доли пикселя не копятся. У края начало сдвигается, чтобы обратно холст пошёл сразу */
    [['scrollLeft', 'scrollWidth', 'clientWidth', e.clientX], ['scrollTop', 'scrollHeight', 'clientHeight', e.clientY]].forEach(([p, all, see, at], i) => { const to = drag[i] - at, ok = Math.max(0, Math.min(stage[all] - stage[see], to)); drag[i] += ok - to; stage[p] = Math.round(ok); }); }, true);
  ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, e => { if (!drag) return; e.stopPropagation(); drag = null; body.classList.remove('grab'); }, true)); addEventListener('blur', () => { if (!document.hasFocus()) grip(false); });

  /* ---------- зажатое колёсико: область едет за мышью и в «Правке», и в «Просмотре». Сначала двигается приближенный холст, потом листается страница ---------- */
  let mid = null;
  const shift = (el, p, all, see, d) => { const to = el[p] + d, ok = Math.max(0, Math.min(el[all] - el[see], to)); el[p] = ok; return to - ok; };
  const midMove = e => {
    if (!mid) return; if (!(e.buttons & 4)) return midEnd(); e.preventDefault(); const dx = mid.x - e.screenX, dy = mid.y - e.screenY; mid.x = e.screenX; mid.y = e.screenY; if (dx || dy) mid.on = true;
    const x = JP.bare ? dx : shift(stage, 'scrollLeft', 'scrollWidth', 'clientWidth', dx), y = JP.bare ? dy : shift(stage, 'scrollTop', 'scrollHeight', 'clientHeight', dy), k = scale(); if ((x || y) && JP.doc) JP.doc.defaultView.scrollBy({ left: x / k, top: y / k, behavior: 'instant' });
  };
  const midEnd = () => { if (!mid) return; mid = null; body.classList.remove('grab'); };
  /* Без preventDefault браузер включает свою прокрутку, а щелчок колёсиком по ссылке открывает вкладку */
  const middle = (d, on) => { d.addEventListener('mousedown', e => { if (e.button !== 1 || !on(e)) return; e.preventDefault(); mid = { x: e.screenX, y: e.screenY }; body.classList.add('grab'); }, true); d.addEventListener('mousemove', midMove, true); d.addEventListener('mouseup', e => { if (e.button === 1) midEnd(); }, true); d.addEventListener('auxclick', e => { if (e.button === 1 && on(e)) e.preventDefault(); }, true); };
  middle(document, e => stage.contains(e.target) && !modal()); addEventListener('blur', () => { if (!document.hasFocus()) midEnd(); });

  /* ---------- скрытый интерфейс: профиль во всё окно, как у посетителя ---------- */
  let was = null; const tip = h('div', { id: 'bareTip', role: 'status', hidden: true }); body.append(tip);
  function bare(on) {
    if (on === !!JP.bare) return; JP.bare = on; body.classList.toggle('bare', on); grip(false);
    if (on) { was = UI.mode; if (was !== 'view') $('#modes [data-mode=view]').click(); tip.replaceChildren(h('kbd', {}, 'Ctrl + \\'), h('span', {}, 'вернуть интерфейс')); } else if (was === 'edit') $('#modes [data-mode=edit]').click();
    tip.hidden = !on; JP.fit(); if (on) frame.focus(); else $('#overlay').focus({ preventScroll: true });
  }
  addEventListener('pagehide', () => { if (JP.bare && was) { UI.mode = was; JP.save(); } });

  /* ---------- все клавиши ---------- */
  const MORE = () => [
    ['Выбор и правка', [...JP.KEYS[0], ...JP.KEYS[1], ['Сдвинуть на 10 px', 'Shift + стрелки']]],
    ['Холст', [['Скрыть или вернуть интерфейс', 'Ctrl + \\'], ['Приблизить', 'Ctrl + колёсико'], ['Уместить профиль', 'Shift + 1'], ['Масштаб 100%', 'Shift + 0'], ['Двигать приближенный холст', 'Пробел + тянуть'], ['Прокрутить область', 'Зажать колёсико и тянуть']]],
    ['Размер и углы', [['Без прилипания', 'Alt + тянуть за край'], ['Поставить блок точно, без сетки', 'Ctrl + тянуть плитку'], ['Один угол', 'Тянуть кружок'], ['Все углы', 'Подержать кружок'], ['Поворот по 15°', 'Shift + тянуть за углом']]],
    ['Карта сетки', [['Переставить блок', 'Стрелки'], ['Растянуть по ячейкам', 'Shift + стрелки'], ['Выбрать все блоки', 'Ctrl + A']]],
    ['Поиск и код', [...JP.KEYS[2].filter(x => !/\\/.test(x[1])), ['Все клавиши', 'Ctrl + /']]]
  ];
  let dlg = null;
  function keys() {
    if (dlg && dlg.open) return dlg.close(); if (modal()) return;
    if (!dlg) { dlg = h('dialog', { id: 'keysDlg', 'aria-labelledby': 'keysT' }, h('div', { class: 'dlg-head' }, h('h2', { id: 'keysT' }, 'Все клавиши'), h('span', { class: 'grow' }), h('button', { class: 'btn', onclick: () => dlg.close() }, 'Закрыть')), h('div', { class: 'keys' }, MORE().map(([t, L]) => h('section', {}, h('h3', {}, t), h('dl', {}, L.flatMap(([a, k]) => [h('dt', {}, a), h('dd', {}, h('kbd', {}, k))])))))); body.append(dlg); }
    dlg.showModal();
  }
  $('#keysBtn').onclick = keys;

  /* ---------- щелчок мимо окна закрывает его ----------
     Нажать и отпустить надо снаружи: выделение текста, которое вышло за край, окно не закроет. dlg.unsaved() говорит, что пропало бы */
  let out = null; const past = e => { const d = e.target; if (!d || d.localName !== 'dialog' || !d.open || d.id === 'tabDlg') return null; const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom ? d : null; };
  document.addEventListener('pointerdown', e => { out = e.button ? null : past(e); }, true);
  document.addEventListener('click', e => { const d = out && past(e) === out ? out : null; out = null; if (!d) return; const m = d.unsaved && d.unsaved(); if (m) JP.toast(m); else d.close(); });

  const key = e => {
    const c = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey, stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (c && e.code === 'Slash') { stop(); if (!JP.bare) keys(); return; } if (modal()) return;
    if (c && (e.code === 'Backslash' || e.code === 'IntlBackslash')) { stop(); if (!e.repeat) bare(!JP.bare); return; }
    if (JP.bare) { if (e.key === 'Escape') { stop(); bare(false); } return; }
    if (typing(e.target)) return;
    if (e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && (e.code === 'Digit1' || e.code === 'Digit0')) { stop(); zoom(e.code === 'Digit1' ? 'fit' : 1); return; }
    /* Кнопку, до которой дошли клавишей Tab, пробел по-прежнему нажимает */
    if (e.code === 'Space' && UI.zoom !== 'fit' && !e.ctrlKey && !e.altKey && !e.metaKey) { const b = e.target.closest && e.target.closest('button,summary,input,a,[role=slider]'); if (hand || (over || !b) && !(b && b.matches(':focus-visible'))) { stop(); grip(true); } }
  };
  const up = e => { if (e.code === 'Space' && hand) { e.preventDefault(); e.stopPropagation(); grip(false); } };
  addEventListener('keydown', key, true); addEventListener('keyup', up, true);
  /* Фокус может стоять внутри превью: там те же клавиши и колёсико */
  const wire = d => { if (!d || d._jpView) return; d._jpView = true; middle(d, () => true); d.addEventListener('keydown', key, true); d.addEventListener('keyup', up, true); d.addEventListener('wheel', e => { const r = frame.getBoundingClientRect(), k = scale(); wheel(e, r.left + e.clientX * k, r.top + e.clientY * k); }, { passive: false, capture: true }); };
  JP.on('doc', wire); if (JP.doc) wire(JP.doc);
  JP.view = { zoom, bare, keys };
})();
