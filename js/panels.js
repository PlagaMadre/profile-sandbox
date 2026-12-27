/* Панели: баннер, страница, слои, код, инспектор, проблемы, диалоги. */
(function () {
  const { $, UI } = JP, $$ = s => [...document.querySelectorAll(s)];
  function h(tag, a, ...kids) {
    const e = document.createElement(tag);
    Object.entries(a || {}).forEach(([k, v]) => { if (v == null || v === false) return; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'value') e.value = v; else if (k === 'checked' || k === 'disabled' || k === 'open') e[k] = v; else e.setAttribute(k, v); });
    kids.flat(9).forEach(c => c != null && c !== false && e.append(c)); return e;
  }
  const copy = async t => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = h('textarea', { value: t, style: 'position:fixed;opacity:0' }); (document.querySelector('dialog[open]') || document.body).append(a); a.select(); document.execCommand('copy'); a.remove(); } };

  /* ---------- поля ---------- */
  const hex = v => { const m = /rgba?\(([^)]+)\)/.exec(v || ''); if (!m) return /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000'; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return '#' + p.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); };
  const pretty = v => { const m = /rgba\(([^)]+)\)/.exec(v || ''); return m && parseFloat(m[1].split(',')[3]) === 0 ? JPLang.t('прозрачный') : /^rgb\(/.test(v) ? hex(v) : v || ''; };
  const opts = (l, v) => l.map(o => { const e = h('option', { value: o[0] }, o[1]); if (String(o[0]) === String(v)) e.selected = true; return e; });
  /* Вызывает go при вводе (с паузой), по Enter и при уходе из поля */
  /* Подсказка справа, когда ничего не выбрано: действие и клавиша */
  const KEYS = [
    [['Выбрать внутри', 'Щелчок ещё раз'], ['Выбрать несколько', 'Shift + щелчок'], ['Править текст', 'Двойной щелчок'], ['Меню элемента', 'Правая кнопка'], ['Скопировать класс', 'Удерживать кнопку'], ['Сделать копию', 'Alt + тянуть'], ['Повернуть', 'Тянуть за углом']],
    [['Выбрать родителя', 'Esc'], ['Сдвинуть', 'Стрелки'], ['Дублировать', 'Ctrl + D'], ['Отразить', 'Shift + H, Shift + V'], ['Удалить', 'Delete'], ['Скопировать вид', 'Ctrl + Alt + C'], ['Вставить вид', 'Ctrl + Alt + V'], ['Отменить', 'Ctrl + Z'], ['Вернуть', 'Ctrl + Shift + Z']],
    [['Сохранить шаблон', 'Ctrl + S'], ['Новый шаблон', 'Ctrl + Alt + N'], ['Найти команду', 'Ctrl + K'], ['Найти в коде', 'Ctrl + F'], ['Автодопись в коде', 'Ctrl + пробел'], ['Скрыть интерфейс', 'Ctrl + \\']]
  ]; JP.KEYS = KEYS;
  const typed = (el, go) => { let t, last = el.value; const run = () => { clearTimeout(t); if (el.value === last) return; last = el.value; go(); }; el.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 350); }); el.addEventListener('change', run); el.addEventListener('keydown', e => { if (e.key === 'Enter' && el.localName === 'input') run(); }); };
  /* Стоперы ползунков: деления, к которым липнет бегунок */
  const ticks = (f, id) => { if (f.u !== undefined && !f.stops || f.step || f.max < 20) return null; const L = f.stops || [0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 120, 160, 200, 240, 320, 400, 480, 576, 640, 800, 1000]; return L.filter(v => v >= f.min && v <= f.max && (f.max < 300 || v % 16 === 0)).join(' '); };
  let fid = 0;
  const icon = svg => { const e = h('span', { class: 'ico' }); e.innerHTML = svg; return e; };
  /* Подпись поля работает как ползунок: тянем вбок — число растёт или уменьшается */
  const scrub = (lab, inp, step) => { lab.classList.add('scrub'); lab.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; const x = e.clientX, m = /-?[\d.]+/.exec(inp.value) || /-?[\d.]+/.exec(inp.placeholder) || ['0'], src = /-?[\d.]+/.test(inp.value) ? inp.value : /-?[\d.]+/.test(inp.placeholder) ? inp.placeholder : '0', v0 = parseFloat(m[0]) || 0; let on = false; lab.setPointerCapture(e.pointerId);
    const mv = q => { const dx = q.clientX - x; if (!on && Math.abs(dx) < 3) return; on = true; const v = Math.round((v0 + Math.round(dx / 2) * (typeof step === 'function' ? step() : step) * (q.shiftKey ? 10 : 1)) * 100) / 100; inp.value = src.replace(/-?[\d.]+/, v); inp.dispatchEvent(new Event('input', { bubbles: true })); }, up = () => { lab.removeEventListener('pointermove', mv); lab.removeEventListener('pointerup', up); if (on) { inp.dispatchEvent(new Event('change', { bubbles: true })); lab.addEventListener('click', c => c.preventDefault(), { once: true }); } }; lab.addEventListener('pointermove', mv); lab.addEventListener('pointerup', up); }); };
  const unit = (v, f, u = 'px') => f.num || f.raw ? v : v.split(/\s+/).map(x => /^-?[\d.]+$/.test(x) && +x ? x + u : x).join(' ');
  /* f: {l,t,p,...}; api: {get, set(value,live), isSet, reset} */
  function field(f, api) {
    const id = 'f' + ++fid, row = h('div', { class: 'field' + (f.tall ? ' tall' : '') }), cur = api.get(f), UL = api.raw && api.el && f.u === undefined && !f.num && !f.raw && JPUnits.list(f.p); let ctl, stepBy = f.step || 1;
    const set = v => { api.set(f, v); row.classList.toggle('set', api.isSet(f)); };
    if (f.t === 'color') {
      const c = h('input', { type: 'color', id, value: hex(cur) }), t = h('input', { type: 'text', value: JPLang.t(pretty(cur)), 'aria-label': f.l + ': значение' });
      /* Прозрачность живёт рядом с полем: сам input её не хранит. solid — там, где цвет может быть только сплошным */
      const seen = v => { const q = !f.solid && JPFlat.read(v || ''); c.jpA = f.solid ? undefined : q ? q.a : 1; }, full = x => c.jpA === undefined || c.jpA >= 1 ? x : JPFlat.write({ ...JPFlat.read(x), a: c.jpA }); seen(cur);
      c.oninput = () => { const v = full(c.value); t.value = v; set(v); }; t.oninput = () => { const v = t.value.trim(); if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) || /^rgba?\(.+\)$/.test(v) && CSS.supports('color', v)) { set(v); seen(v); c.value = hex(v.length === 4 ? '#' + [...v.slice(1)].map(x => x + x).join('') : v.slice(0, v[0] === '#' ? 7 : undefined)); } }; t.onchange = () => { const v = t.value.trim() === 'прозрачный' ? 'transparent' : t.value.trim(); if (v && !CSS.supports('color', v)) return JP.toast('Такого цвета нет. Пример: #ff8800 или rgba(0,0,0,.5)'); set(v); seen(v); c.value = hex(v); }; ctl = [c, t, JP.pipette(x => { if (!c.jpA) seen(x); c.value = x; t.value = full(x); set(t.value); })];
    } else if (f.t === 'range') {
      const v = Math.round((parseFloat(cur) || 0) * 100) / 100, tk = ticks(f, id), r = h('input', { type: 'range', id, 'data-stops': tk || null, min: f.min, max: f.max, step: f.step || 1, value: v }), n = h('input', { type: 'number', step: f.step || 1, value: v, 'aria-label': f.l + ': число' });
      let u = 'px'; const go = x => set(x === '' ? '' : x + (f.u === undefined ? u : f.u)); r.oninput = () => { n.value = r.value; go(r.value); }; n.oninput = () => { r.value = n.value; go(n.value); }; ctl = [r, n];
      if (UL) {
        const q = JPUnits.read(api.raw(f)), fit = x => { u = x; const [a, b, s] = JPUnits.lim(f, u); r.min = a; r.max = b; r.step = n.step = stepBy = s; if (u === 'px' && tk) r.dataset.stops = tk; else delete r.dataset.stops; }, turn = (x, same) => { const v = same ? n.value : JPUnits.to(api.el(), f.p, +n.value || 0, u, x, api.pse && api.pse()); fit(x); n.value = v; r.value = v; sel.value = x; JPUnits.warn(api.el(), f.p, x, api.pse && api.pse()); go(String(v)); };
        if (q && UL.includes(q.u)) { fit(q.u); r.value = q.n; n.value = q.n; } const sel = JPUnits.pick(UL, u, f.l, x => turn(x));
        n.addEventListener('keydown', e => { if (e.key === '%' && UL.includes('%')) { e.preventDefault(); turn('%', true); } }); ctl = [r, h('span', { class: 'uw' }, n, sel)];
      }
    } else if (f.t === 'font') { ctl = [JP.fontButton(id, (cur || '').split(',')[0].replace(/["']/g, '').trim(), set)];
    } else if (f.t === 'select') {
      const list = f.o, val = cur, s = h('select', { id }, opts(list.some(o => String(o[0]) === String(val)) ? list : [[val, 'сейчас'], ...list], val));
      s.onchange = () => set(s.value); ctl = [s];
    } else if (f.t === 'toggle') { const c = h('input', { type: 'checkbox', id, checked: f.inv ? cur !== f.v : cur === f.v }); c.onchange = () => set(c.checked !== !!f.inv ? f.v : ''); ctl = [c]; }
    else if (f.t === 'seg') { const now = (f.alias || {})[cur] || cur; const box = h('div', { class: 'segm', role: 'group', 'aria-label': f.l }, f.o.map(([v, x, title]) => h('button', { 'aria-pressed': v === now, title, 'aria-label': title, onclick: e => { set(v); [...box.children].forEach(q => q.setAttribute('aria-pressed', q === e.currentTarget)); } }, typeof x === 'function' ? x() : x))); ctl = [box]; }
    else if (f.t === 'len') {
      const raw0 = api.raw ? api.raw(f) : '', q0 = UL && JPUnits.read(raw0); let u = q0 && UL.includes(q0.u) ? q0.u : f.p === 'line-height' ? '' : 'px';
      const raw = q0 && q0.u === u ? String(q0.n) : raw0, t = h('input', { type: 'text', id, value: raw, placeholder: !cur || /^(none|normal|auto)$/.test(cur) && f.ph ? f.ph || '' : UL && JPUnits.read(cur) ? String(JPUnits.to(api.el(), f.p, parseFloat(cur), JPUnits.read(cur).u, u, api.pse && api.pse())) : cur.replace(/(\d+\.\d)\d+px/g, '$1px'), spellcheck: 'false' });
      let sel; const sync = last => { if (!UL) return; const q = JPUnits.read(t.value); if (q && q.u && UL.includes(q.u)) { if (q.u !== u) JPUnits.warn(api.el(), f.p, q.u, api.pse && api.pse()); u = sel.value = q.u; if (last) t.value = String(q.n); } sel.hidden = !!t.value.trim() && !q; };
      const go = last => { sync(); const v = unit(t.value.trim(), f, u); if (v && !CSS.supports(f.p, v)) { t.classList.add('bad'); if (last) JP.toast(`«${t.value}» сюда не подходит. Пример: ${f.ph || '12px, 50%, auto'}`); return; } t.classList.remove('bad'); set(v); };
      typed(t, () => go(false)); t.addEventListener('change', () => { if (t.classList.contains('bad')) go(true); }); t.addEventListener('keydown', e => { if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !f.raw) { const s = t.value || t.placeholder, m = /-?[\d.]+/.exec(s); if (!m) return; e.preventDefault(); t.value = s.replace(/-?[\d.]+/, Math.round((+m[0] + (e.key === 'ArrowUp' ? 1 : -1) * (typeof stepBy === 'function' ? stepBy() : stepBy) * (e.shiftKey ? 10 : 1)) * 100) / 100); t.dispatchEvent(new Event('input')); } }); ctl = [t];
      if (UL) {
        sel = JPUnits.pick(UL, u, f.l, x => { const s = t.value.trim() || t.placeholder, q = JPUnits.read(s), was = u; u = x; if (!q) return t.focus(); t.value = String(JPUnits.to(api.el(), f.p, q.n, q.u || was, x, api.pse && api.pse())); JPUnits.warn(api.el(), f.p, x, api.pse && api.pse()); set(unit(t.value, f, u)); });
        t.addEventListener('change', () => sync(true)); sync(); ctl = [h('span', { class: 'uw' }, t, sel)]; stepBy = () => u === 'em' || u === 'rem' || u === '' ? .05 : f.step || 1;
      }
    }
    else { const t = h('input', { type: 'text', id, value: cur || '', placeholder: f.ph || '' }); typed(t, () => set(t.value.trim())); ctl = [t]; }
    const dot = h('button', { class: 'dot', title: 'Сбросить эту правку', 'aria-label': 'Сбросить: ' + f.l, onclick: () => { api.reset(f); JP.emit('redraw'); } });
    const lab = h('label', { for: id, title: f.title }, f.l, dot); row.append(lab, h('div', { class: 'ctl' }, ctl)); const inp = x => x.localName === 'span' ? x.firstChild : x; if (f.t === 'range') scrub(lab, inp(ctl[1]), () => stepBy); else if (f.t === 'len' && !f.raw) scrub(lab, inp(ctl[0]), () => typeof stepBy === 'function' ? stepBy() : stepBy); row.classList.toggle('set', api.isSet(f)); return row;
  }
  const urlOf = v => { const m = /url\(["']?([^"')]+)/.exec(v || ''); return m && !m[1].startsWith('data:') ? m[1] : ''; };
  /* Поле, которое пишет CSS-свойство в правки мышкой */
  const cssApi = (getSel, getEl, peek, pseudo) => ({
    el: getEl, pse: () => pseudo && pseudo() || '',
    get: f => { if (f.read) return f.read(getEl()); const el = getEl(); if (!el) return ''; const v = JP.doc.defaultView.getComputedStyle(el, pseudo && pseudo() || null).getPropertyValue(f.p); return f.url ? urlOf(v) : v; },
    set: (f, v) => { JP.snap((f.p || '') + peek()); const s = getSel(); JP.put(s, { [f.p]: f.url && v ? `url("${v.replace(/["\\\n]/g, '')}")` : v, ...(typeof f.also === 'function' ? (v ? f.also() : {}) : f.also ? Object.fromEntries(Object.entries(f.also).map(([k, x]) => [k, v ? x : ''])) : {}), ...(f.clear ? Object.fromEntries(f.clear.map(k => [k, ''])) : {}) }); JP.refresh(); },
    raw: f => { const s = peek(), o = s && JP.S.visual[UI.scope][s]; return o && o[f.p] || ''; },
    isSet: f => { const s = peek(), o = s && JP.S.visual[UI.scope][s]; return !!(o && o[f.p] !== undefined); },
    reset: f => { JP.snap(); JP.put(peek(), { [f.p]: '', ...(f.also && typeof f.also !== 'function' ? Object.fromEntries(Object.keys(f.also).map(k => [k, ''])) : {}) }); JP.refresh(); }
  });

  const SIGN = { eye1: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', eye0: 'M3 3l18 18M10 6a9 9 0 0 1 11 6 12 12 0 0 1-3 4M6 8a12 12 0 0 0-3 4 9 9 0 0 0 12 5', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13' };
  const glyph = d => icon(`<svg viewBox="0 0 24 24" class="gl"><path d="${d}"/></svg>`);
  JP.ui = { h, field, opts, cssApi, icon, glyph, SIGN };

  /* ---------- Bio ---------- */
  const fold = new Set(['Добавить', 'Сетка', 'Содержимое', 'Кадр', 'Маска', 'Раскладка', 'Текст', 'Заливка', 'Рамка и углы', 'Стили слоя', 'Эффекты', 'Ветка', 'Внутри блока']);
  const group = (t, ...k) => { if (JP.skip && JP.skip.has(t)) return ''; const g = h('details', { class: 'grp', open: fold.has(t), ontoggle: () => g.open ? fold.add(t) : fold.delete(t) }, h('summary', {}, t), h('div', { class: 'grp-in' }, k)); return g; };
  const EMPTY = { name: 'Пустая сетка', theme: { ...JPBanner.PRESETS.signal.theme, bg: '#1c1c1e', panel: '#2a2a30', text: '#ffffff', accent: '#ae99ff', line: '#4a4a55', radius: 8, width: 552 } };
  const BOXES = ['grid', 'row', 'col', 'spoiler', 'drop', 'tabs', 'win', 'window', 'reveal', 'rooms'];
  /* Выделено несколько плашек карты: общие действия */
  function crew(els, cur, N, step) {
    const off = els.every(JP.isOff), I = JP.grid.items(cur).filter(i => JP.sel.some(s => s.bio === i.n)), ns = I.map(i => i.n), top = k => Math.max(...I.map(i => i[k]));
    return h('div', { class: 'crew' }, h('p', {}, 'Выделено: ' + els.length), h('div', { class: 'two' }, h('button', { class: 'btn small', onclick: () => off ? JP.act.show() : JP.act.hide() }, glyph(SIGN[off ? 'eye0' : 'eye1']), off ? 'Показать' : 'Скрыть'), h('button', { class: 'btn small', onclick: () => JP.act.del() }, glyph(SIGN.bin), 'Удалить')), I.length > 1 && [step('Ширина каждой', top('w'), 1, N, v => JP.grid.group(ns, { w: v }, 'crew')), step('Высота каждой', top('h'), 1, 12, v => JP.grid.group(ns, { h: v }, 'crew'))]);
  }
  /* Место выбранного блока числами, под картой */
  function spot(g, N, step) {
    const go = k => v => JP.grid.place(g.n, { [k]: v }, 'spot'); return g ? h('div', { class: 'spot' }, step('Колонка', g.c, 1, N, go('c')), step('Ряд', g.r, 1, 99, go('r')), step('Занять кол.', g.w, 1, N, go('w')), step('Занять ряд.', g.h, 1, 20, go('h')), cellBox(g.n)) : '';
  }
  /* Куда прижать сам блок в его ячейке. Без настройки он занимает её целиком */
  function cellBox(n) {
    const c = cs(JP.elOf({ bio: n })), full = /^(auto|normal|stretch)$/, put = o => { JP.snap(); JP.put(JP.ownSel({ bio: n }), o); JP.refresh(); JP.emit('redraw'); }, all = full.test(c.justifySelf) && full.test(c.alignSelf), box = nine(c, 'justify-self', 'align-self', put, all ? 'Куда прижать блок в его ячейке. Сейчас он занимает её целиком.' : 'Куда прижать блок в его ячейке.', JP.S.visual[UI.scope][JP.peekBase0({ bio: n })]);
    return box;
  }
  /* Редкие настройки сетки: куда прижать блоки и колонки разной ширины */
  function fine(cur, own, css) {
    const id = { bio: +cur.dataset.jps }, api = cssApi(own, () => JP.elOf(id), () => JP.peekBase0(id));
    return group('Тонкая настройка', nine(css, 'justify-items', 'align-items', o => { JP.snap(); JP.put(own(), o); JP.refresh(); JP.emit('redraw'); }, 'Куда прижать блоки внутри ячеек.', JP.S.visual[UI.scope][JP.peekBase0(id)]), field({ l: 'Ширина колонок', t: 'len', raw: 1, p: 'grid-template-columns', ph: '1fr 2fr 120px' }, api));
  }
  /* Нажатая точка снимается повторным щелчком, рядом есть «Сбросить» */
  function nine(c, X, Y, apply, note, own) {
    const cam = s => s.replace(/-(\w)/g, (m, q) => q.toUpperCase()), cx = posOf(c[cam(X)]), cy = posOf(c[cam(Y)]);
    return h('div', { class: 'auto' }, h('div', { class: 'nine', role: 'group', 'aria-label': 'Прижать содержимое' }, [0, 1, 2].flatMap(y => [0, 1, 2].map(x => h('button', { 'aria-pressed': cx === x && cy === y, 'aria-label': `${['верх', 'середина', 'низ'][y]}, ${['слева', 'по центру', 'справа'][x]}`, title: cx === x && cy === y ? 'Щёлкните ещё раз, чтобы снять' : '', onclick: () => apply(cx === x && cy === y ? { [X]: '', [Y]: '' } : { [X]: POS[x], [Y]: POS[y] }) })))), h('div', { class: 'nineside' }, h('p', { class: 'hint' }, note), own && (own[X] !== undefined || own[Y] !== undefined) && h('button', { class: 'btn small', type: 'button', onclick: () => apply({ [X]: '', [Y]: '' }) }, 'Сбросить')));
  }
  const btn = k => JP.pull(h('button', { class: 'add', onclick: () => { if (/bio-banner/.test(JP.S.html)) return themed(() => JP.grid.add(JPBanner.html(k))); JP.snap(); JP.hold(() => { JP.S.html = '<div class="bio-banner">\n</div>' + (JP.S.html ? '\n' + JP.S.html : ''); if (!JP.S.theme) JP.S.theme = { ...EMPTY.theme }; JP.refresh(); JP.grid.add(JPBanner.html(k)); }); } }, icon(JPIcon.block(k)), JPBanner.BLOCKS[k][0]), () => JPBanner.html(k));
  /* Секция — сетка с расставленными блоками. Её размеры ложатся правками, поэтому всё вместе — один шаг отмены */
  const sec = id => JP.pull(h('button', { class: 'add', onclick: () => JP.putBlock(() => JPProfiles.take(id)) }, icon(JPProfiles.icon(id)), JPProfiles.secName(id)), () => JPProfiles.take(id));
  /* Утилита из «Шаблонов и пресетов» встаёт в сам Bio, а не в выбранный контейнер. Сетка заводится сама, всё вместе — один шаг отмены */
  JP.putBlock = (make, then) => { JP.sel = []; JP.grid.open = null; JP.grid.cell = null; JP.snap(); JP.hold(() => { if (!/bio-banner/.test(JP.S.html)) JP.S.html = '<div class="bio-banner">\n</div>' + (JP.S.html ? '\n' + JP.S.html : ''); if (!JP.S.theme) JP.S.theme = { ...EMPTY.theme }; JP.refresh(); JP.grid.add(make()); if (then) then(); JP.refresh(); }); JP.emit('redraw'); };

  /* Всё про Bio в одной панели: сетка, под ней блоки, которые в неё ставят, ниже отступы и цвета. k = 'add' подводит к списку блоков */
  JP.bioPart = k => { const go = () => { if (k !== 'add') return; const p = $('#pane-banner'), g = p.querySelector('.addgrp'); if (!g) return; g.open = true; const y = g.getBoundingClientRect().top - p.getBoundingClientRect().top, max = p.clientHeight * .5; if (y > max) p.scrollTop += y - max; }; if (UI.left && UI.tab === 'banner') { calm($('#pane-banner'), drawBanner); JP.save(); } else tab('banner'); go(); };
  function drawBanner() {
    const p = $('#pane-banner'), t = JP.tpl(JP.S.html), b = t.content.querySelector('.bio-banner'); p.textContent = ''; if (!JP.doc) return; if (JPParse.alien()) p.append(h('button', { class: 'btn full', style: 'margin-bottom:12px', onclick: () => JPParse.open() }, 'Разложить моё Bio на блоки'));
    const fig = k => { const b = btn(k), n = JPBanner.BLOCKS[k][0]; b.lastChild.remove(); b.className = 'add fig'; b.title = n; b.setAttribute('aria-label', n); return b; };
    if (JP.area) p.append(JP.area.adds(h, group)); const adds = () => { if (JP.area) return ''; const g = group('Добавить блоки', h('p', { class: 'hint' }, JP.grid.cell ? 'Ячейка выбрана: нажмите блок, он встанет туда.' : 'Щелчок ставит блок в сетку. Ещё его можно перетащить в нужную ячейку сетки или прямо на экран.'), h('h4', {}, 'Контейнеры'), h('div', { class: 'adds' }, BOXES.map(btn)), h('h4', {}, 'Готовые секции'), h('div', { class: 'adds' }, JPProfiles.SEC.map(sec)), h('h4', {}, 'Блоки'), h('div', { class: 'adds' }, Object.keys(JPBanner.BLOCKS).filter(k => !BOXES.includes(k) && !JPShapes.LIST[k] && !/^bots?$/.test(k) && !JPArt.KEYS.includes(k) && !JPBlocks.UTIL.includes(k)).map(btn)), h('h4', {}, 'Боты'), h('div', { class: 'adds' }, ['bot', 'bots'].map(btn)), h('h4', {}, 'Фигуры'), h('div', { class: 'shapes' }, JPShapes.KEYS.map(fig)), h('h4', {}, 'Теги в текст'), JP.chips.panel()); g.classList.add('addgrp'); return g; };
    const use = (html, theme) => { JP.sel = []; JP.change(S => { if (b) { b.outerHTML = html; S.html = t.innerHTML; } else S.html = html + (S.html ? '\n' + S.html : ''); S.theme = { ...theme }; S.css = JPProfiles.strip(S.css || ''); }); JP.emit('state'); };
    const fx = JPFlex.current(), cur = fx ? null : JP.grid.current();
    const q = JP.area ? JP.area.slot : p; if (!b && !cur && !fx && JP.area) return q.append(...JP.area.noGrid(h)), void p.append(group('Мои заготовки', ...(window.JPShelf ? JPShelf.panel() : []))); if (!b && !cur && !fx) { p.append(h('p', { class: 'lead' }, JP.S.html ? 'Пустая сетка встанет над вашим Bio, оно не удалится.' : 'Сейчас профиль в стартовом виде JanitorAI. Начните с пустой сетки или возьмите готовый шаблон.'), h('div', { class: 'stack' }, h('button', { class: 'btn main full', onclick: () => use('<div class="bio-banner">\n</div>', EMPTY.theme) }, EMPTY.name), h('button', { class: 'btn full', onclick: () => JPPresets.show('whole') }, 'Готовые шаблоны'))); const g = JP.grid.all(); if (g.length) p.append(h('p', { class: 'hint' }, `В вашем Bio есть сетки: ${g.length}. Щёлкните по блоку в превью, и его сетка откроется здесь.`)); p.append(adds(), group('Мои заготовки', ...JPShelf.panel())); return; }
    if (fx) q.append(...JPFlex.panel(fx), adds());
    if (cur) {
      const id = +cur.dataset.jps, L = JP.grid.lines(cur), N = L ? L.cols.length : 1, ban = cur.classList.contains('bio-banner') && JP.S.theme, own = () => JP.ownSelOf(cur), box = JP.elOf({ bio: id }), css = JP.doc.defaultView.getComputedStyle(box);
      const pk = JPFlex.picker(cur); if (pk) q.append(pk);
      q.append(JPFlex.toggle(cur));
      const step = (l, v, min, max, go) => h('div', { class: 'field' }, h('label', {}, l), h('div', { class: 'stepper' }, h('button', { disabled: v <= min, 'aria-label': l + ': меньше', onclick: () => go(v - 1) }, '−'), h('output', {}, v), h('button', { disabled: v >= max, 'aria-label': l + ': больше', onclick: () => go(v + 1) }, '+')));
      const I = JP.grid.items(cur), used = JP.grid.used(I), R = Math.max(used, JP.grid.keep(cur));
      q.append(h('div', { class: 'colrow' }, step('Колонок', N, 1, 12, v => JP.grid.setCols(id, v)), step('Рядов', R, used, 24, v => JP.grid.setRows(id, v))));
      const one = JP.sel.length === 1 && JP.els()[0], sub = one && one !== cur && one.parentElement === cur && JPInside.gridOf(one), up = JPFlex.outer(cur); if (up) q.append(h('button', { class: 'btn full small', style: 'margin-bottom:8px', onclick: () => { JP.grid.open = null; JP.select({ bio: id }); } }, '← К внешнему контейнеру')); const board = JP.grid.board(h, cur); const crowd = JP.sel.length > 1 && JP.els().every(e => e.parentElement === cur) && JP.els(); if (board) q.append(board, crowd ? crew(crowd, cur, N, step) : '', one && one.parentElement === cur ? spot(I.find(i => i.n === +one.dataset.jps), N, step) : '', one && one.parentElement === cur && JPFlex.home(one) || '', one && one.closest('#jp-bio [data-jps]') ? h('div', { class: 'two' }, h('button', { class: 'btn small', onclick: () => JP.act.eye(JP.sel[0]) }, glyph(SIGN[JP.isOff(one) ? 'eye0' : 'eye1']), JP.isOff(one) ? 'Показать' : 'Скрыть'), h('button', { class: 'btn small', onclick: () => JP.act.del() }, glyph(SIGN.bin), 'Удалить блок')) : '', ...JPFlex.inner(sub), h('p', { class: 'hint' }, 'Тащите блок по ячейкам, уголок растягивает. Плюс выбирает место для нового блока. Несколько плашек выделяет рамка, начатая с пустого места, или щелчки с Shift. С Alt тянется копия.')); q.append(adds());
      const put = (key, o, k) => { JP.snap(k); if (ban && UI.scope === 'base') JP.S.theme[key] = o.v; else JP.put(own(), o.css); JP.refresh(); const e = JP.elOf({ bio: id }); if (JP.grid.keep(e)) { JP.grid.tune(e, JP.grid.items(e)); JP.refresh(); } };
      const gapF = (l, q, v0) => field({ l, t: 'range', min: 0, max: Math.max(60, v0), u: '', p: q }, { get: () => v0, isSet: () => false, reset() {}, set: (f, v) => { JP.snap('g' + q); JP.put(own(), { [q]: (+v || 0) + 'px' }); JP.refresh(); } });
      q.append(group('Отступы сетки', gapF('Между колонками', 'column-gap', parseFloat(css.columnGap) || 0), gapF('Между рядами', 'row-gap', parseFloat(css.rowGap) || 0),
        field({ l: 'Ряд не ниже', t: 'range', min: 0, max: 300, step: 10, u: '', p: 'rowh' }, { get: () => parseFloat((/minmax\((\d+)/.exec(css.gridAutoRows) || [])[1]) || 0, isSet: () => false, reset() {}, set: (f, v) => put('rowh', { v: +v || 0, css: { 'grid-auto-rows': +v ? `minmax(${+v}px, auto)` : '' } }, 'grow') }),
        JP.area ? '' : h('p', { class: 'hint' }, 'На телефоне блоки встанут в один столбик, в том же порядке.')), fine(cur, own, css));
    }
    if (JP.S.theme) {
      const api = { get: f => JP.S.theme[f.p], isSet: () => false, reset() {}, set: (f, v) => JP.change(S => { S.theme[f.p] = f.t === 'range' ? +v || 0 : f.t === 'font' ? (v.split(',')[0].replace(/'/g, '') || 'Jura') : v || (f.t === 'color' ? 'transparent' : ''); }, 'th' + f.p) }, c = h('input', { type: 'checkbox', checked: JP.S.theme.cards }); c.onchange = () => JP.change(S => { S.theme.cards = c.checked; });
      p.append(group('Цвета и форма баннера', JPBanner.FIELDS.map(([k, l, ty, min, max]) => field({ p: k, l, t: ty, min, max, u: '', tall: ty === 'text' }, api)), h('label', { class: 'check' }, c, 'Карточки ботов в том же стиле')));
    } else if (b) p.append(group('Цвета и форма баннера', h('p', { class: 'hint' }, 'Оформление баннера задано в вашем CSS.'), h('button', { class: 'btn full', onclick: () => { JP.change(S => { S.theme = { ...JPBanner.PRESETS.signal.theme }; }); JP.emit('state'); } }, 'Управлять отсюда')));
    p.append(group('Мои заготовки', ...JPShelf.panel()));
  }

  /* Блок рядом с выбранным (меню по правой кнопке). Внутри текста и списков блоки не ставим: берём ближайший подходящий родитель */
  /* Первый блок заводит и цвета баннера: всё это один шаг отмены */
  const themed = fn => { if (JP.S.theme) return fn(); JP.snap(); JP.hold(() => { JP.S.theme = { ...EMPTY.theme }; JP.refresh(); fn(); }); };
  JP.addBlock = (k, d) => {
    themed(() => JP.addHtml(JPBanner.html(k), d));
  };
JP.emptyTheme = () => ({ ...EMPTY.theme });
  JP.addHtml = (html, d) => {
    let e = d && d.bio !== undefined ? JP.elOf(d) : null;
    while (e && !JP.grid.is(e.parentElement) && !(JPFlex.any(e.parentElement) && !e.parentElement.matches('ul,ol')) && e.parentElement.id !== 'jp-bio' && !e.parentElement.matches('.bio-row,.bio-col,.bio-grid,.bio-spoiler-body,.bio-tab-body,.bio-mark-body,.bio-win-body,.bio-room-body,.bio-reveal-in')) e = e.parentElement;
    if (e) JP.act.copy(+e.dataset.jps, { html }); else JP.grid.add(html);
  };

  /* ---------- подписи ---------- */
  function drawWords() { const p = $('#pane-words'); if (p.contains(document.activeElement) && document.activeElement.matches('input')) return; p.textContent = ''; if (JP.doc) p.append(...JPExtras.words()); }

  /* ---------- страница ---------- */
  /* Порядок в панели один на всё: где стоит, потом цвет, потом размеры */
  const none = 'none', PAGE = [
    ['Цвета и фон', [{ l: 'Фон страницы', t: 'color', s: '.pp-page-background', p: 'background-color' }, { l: 'Картинка на фоне (https://…)', t: 'text', tall: 1, url: 1, s: '.pp-page-background', p: 'background-image' }, { l: 'Размытие фона', t: 'range', min: 0, max: 30, s: '.pp-page-background', p: 'filter', u: 'px', blur: 1 }, { l: 'Блок профиля', t: 'color', s: '.profile-uc-background-flex', p: 'background-color' }, { l: 'Шапка сайта', t: 'color', s: '.pp-top-bar', p: 'background-color' }, { l: 'Кнопка Create', t: 'color', s: '.pp-top-bar-create-char', p: 'background-color' }]],
    ['Ширина и отступы', [{ l: 'Ширина блока профиля', t: 'range', min: 240, max: 1000, s: '.profile-uc-background-flex', p: 'width', also: { 'max-width': 'none', 'min-width': '0', 'flex-shrink': '0' } }, { l: 'От блока до ботов', t: 'range', min: 0, max: 80, s: '.profile-page-flex', p: 'gap' }, { l: 'Блок стоит на месте при прокрутке', t: 'toggle', v: 'sticky', s: '.profile-uc-background-flex', p: 'position', also: { top: '72px' } }]],
    ['Что показывать', [['.pp-uc-avatar-container', 'Аватар'], ['.pp-uc-title', 'Ник'], ['.pp-uc-followers-count', 'Подписчики'], ['.profile-badges', 'Значки'], ['.pp-uc-member-since', 'Дата регистрации'], ['.pp-tabs-wrapper', 'Вкладки'], ['.pp-cc-gradient-1', 'Цветная рамка карточек'], ['.pp-cc-creator-name', 'Автор на карточке'], ['.pp-cc-star-line', 'Линия со звездой'], ['.pp-cc-description', 'Описания ботов'], ['.pp-cc-tags', 'Теги ботов'], ['.pp-cc-tokens-count', 'Токены']].map(([s, l]) => ({ l, t: 'toggle', inv: 1, v: none, s, p: 'display' }))]
  ];
  fold.add('Расположение').add('Цвета и фон').add('Ширина и отступы').add('Добавить блоки').add('Отступы сетки');
  const SIDES = [['row', 'Профиль слева', ''], ['row-reverse', 'Профиль справа', ''], ['column', 'Профиль сверху', 'stretch'], ['column-reverse', 'Профиль снизу', 'stretch']];
  JP.SIDES = SIDES;
  JP.pageSides = () => { const F = '.profile-page-flex', now = JP.doc.defaultView.getComputedStyle(JP.doc.querySelector(F)).flexDirection; return h('div', { class: 'sides' }, SIDES.map(([v, l, al]) => h('button', { 'aria-pressed': v === now, class: 'side', onclick: () => { JP.change(() => { JP.settleOnly([F, '.profile-uc-background-flex', '.character-list-pagination-flex']); JP.put(F, { 'flex-direction': v, 'align-items': al }); JP.put('.profile-uc-background-flex', al ? { width: '100%', 'max-width': 'none' } : { width: '', 'max-width': '' }); }); JP.emit('redraw'); } }, h('i', { class: 'd-' + v }, h('b'), h('u')), l))); };
  const ringPic = v => { const X = v === 'c' ? 32 : /l/.test(v) ? 7 : 57, Y = /b/.test(v) ? 33 : 7, A = v === 'c' ? [170, 130, 90, 50, 10] : [0, 30, 60, 90], i = h('i', { class: 'ringpic' }); i.innerHTML = `<svg viewBox="0 0 64 40" aria-hidden="true"><rect width="64" height="40" rx="4"/><circle class="on" cx="${X}" cy="${Y}" r="4.500"/>${A.map(g => { const q = g * Math.PI / 180, R = v === 'c' ? 18 : 22; return `<circle cx="${(X + R * Math.cos(q) * (/r/.test(v) ? -1 : 1)).toFixed(1)}" cy="${(Y + R * Math.sin(q) * (/b/.test(v) ? -1 : 1)).toFixed(1)}" r="3.500"/>`; }).join('')}</svg>`; return i; };
  const ringTools = (hd, set) => { if (hd.at !== 'ring') return []; if (JPHead.own()) return [h('p', { class: 'hint' }, 'Цвета и знаки берутся из готового профиля.')]; const t = JPHead.tones(hd); return [h('div', { class: 'ringcol' }, [['c', 'Кружки'], ['a', 'Обводка и знаки']].map(([k, l]) => { const i = h('input', { type: 'color', value: t[k], 'aria-label': l }); i.onchange = () => set({ [k]: i.value }); return h('label', {}, i, h('span', {}, l)); }))]; };
  const headBox = JP.headBox = () => { const hd = JP.S.head || { at: 'top', size: 'slim' }, setHead = o => { JP.change(S => { JP.settle('.pp-top-bar-outer'); const n = { ...hd, ...o }; S.head = n.at === 'top' ? null : n; }); JP.emit('redraw'); }; return [h('div', { class: 'sides four-in' }, JPHead.SIDES.map(([v, l]) => h('button', { class: 'side', 'aria-pressed': hd.at === v, onclick: () => setHead({ at: v }) }, h('i', { class: 'hd hd-' + v }, h('b'), h('u')), l))),
      h('h4', {}, 'Радиальное меню'), h('div', { class: 'sides rings' }, JPHead.SPOTS.map(([v, l]) => h('button', { class: 'side', 'aria-pressed': hd.at === 'ring' && (hd.spot || 'c') === v, onclick: () => setHead({ at: 'ring', spot: v }) }, ringPic(v), l))), ...ringTools(hd, setHead),
      /left|right/.test(hd.at) && h('div', { class: 'seg headw', role: 'group', 'aria-label': 'Ширина шапки' }, [['slim', 'Узкая, со значками'], ['wide', 'Широкая']].map(([v, l]) => h('button', { 'aria-pressed': hd.size === v, onclick: () => setHead({ size: v }) }, l))),
      hd.at !== 'top' && h('p', { class: 'hint' }, (hd.at === 'ring' ? 'Шапка свёрнута в кружок с логотипом. Под курсором из него раскрываются кнопки, поиск и окна. На телефоне и у гостей остаётся обычная шапка.' : /left|right/.test(hd.at) && hd.size === 'wide' ? 'Меню пользователя видно сразу, под поиском. Уведомления открываются в сторону страницы. На телефоне шапка остаётся сверху: внизу там меню сайта.' : 'Уведомления и меню пользователя открываются в сторону страницы. На телефоне шапка остаётся сверху: внизу там меню сайта.'))].filter(Boolean); };
  function drawPage() {
    const p = $('#pane-page'); p.textContent = ''; if (!JP.doc) return;
    p.append(group('Расположение', h('h4', {}, 'Профиль и боты'), JP.pageSides(), h('h4', {}, 'Аватар, ник и кнопки'), JP.looks.tiles('head'), h('h4', {}, 'Шапка сайта'), headBox()));
    PAGE.forEach(([t, fs]) => p.append(group(t, fs.map(f => { const a = cssApi(() => f.s, () => JP.doc && JP.doc.querySelector(f.s), () => f.s); if (f.blur) { const g = a.get, s = a.set; a.get = () => /blur\(([\d.]+)/.exec(g(f))?.[1] || 0; a.set = (x, v) => s(x, v ? `blur(${v})` : ''); } return field(f, a); }))));
    p.append(h('p', { class: 'hint' }, 'Действует для: ' + $('#scope').selectedOptions[0].text + '. Оранжевая точка у названия сбрасывает правку.'));
  }

  /* ---------- заглушка: чем заполнен профиль в превью. В готовый код ничего отсюда не попадает ---------- */
  function drawDemo() {
    const p = $('#pane-demo'); p.textContent = ''; if (!JP.doc) return;
    const cnt = h('input', { type: 'range', id: 'cards', min: 1, max: JPSite.max, value: UI.cards }), out = h('output', {}, UI.cards); cnt.oninput = () => { UI.cards = +cnt.value; out.textContent = cnt.value; if (UI.card > UI.cards) UI.card = 0; JP.refresh(); }; cnt.onchange = () => JP.emit('redraw');
    const pl = h('input', { type: 'checkbox', checked: !!UI.plus }); pl.onchange = () => { UI.plus = pl.checked; JP.render(); JP.save(); };
    p.append(...JP.saved.panel());
    p.append(h('p', { class: 'hint' }, 'Чем заполнен профиль, пока вы его оформляете. В готовый код это не попадает.'), h('h4', {}, 'Чей профиль'), ...JP.me.panel().flat().filter(Boolean), h('h4', {}, 'Боты и ник'), h('div', { class: 'field' }, h('label', { for: 'cards' }, 'Сколько ботов'), h('div', { class: 'ctl' }, cnt, out)), h('label', { class: 'check' }, pl, 'Ник как у Janitor+'), h('p', { class: 'hint' }, 'Градиент и галочку сайт сам даёт подписчикам Janitor+.'));
  }

  /* ---------- окна сайта ---------- */
  let layRows = [], layKey = '', layDoc = null;
  /* Строка слоя: название, глаз и, для Bio, корзина */
  const layRow = (d, txt, pad, at) => { const el = at || JP.elOf(d), off = JP.isOff(el), on = JP.sel.some(s => s.bio === d.bio && s.site === d.site), b = (k, l, go) => h('button', { class: 'mini', title: l, 'aria-label': `${l}: ${txt}`, onclick: go }, glyph(SIGN[k])); const row = h('div', { oncontextmenu: e => el ? JP.menuFor(e, d) : e.preventDefault(), class: 'lr' + (on ? ' sel' : '') + (off ? ' off' : '') }, pickBtn(d, txt, pad), el && b(off ? 'eye0' : 'eye1', off ? 'Показать' : 'Скрыть', () => JP.act.eye(d)), d.bio !== undefined && b('bin', 'Удалить блок', () => JP.act.del([d]))); layRows.push([d, row]); if (d.bio !== undefined && el) layPull(row, d, el, txt); return row; };
  /* Слой тянут мышью: по верхнему краю строки — перед ней, по нижнему — после, посередине — внутрь */
  function layPull(row, d, el, txt) {
    const btn = row.firstElementChild; btn.addEventListener('dragstart', e => e.preventDefault());
    btn.addEventListener('pointerdown', e => {
      if (e.button || e.shiftKey || !JP.canNest(el)) return; let fl = null, to = null, last = e, raf = 0, hot = null; const pane = $('#pane-layers'), tag = h('span', { class: 'laytag' });
      const clear = () => { if (hot) hot.classList.remove('dbefore', 'dafter', 'dinto'); hot = null; to = null; tag.hidden = true; };
      const look = v => {
        clear(); const x = document.elementFromPoint(v.clientX, v.clientY), r = x && x.closest('#pane-layers .lr'), q = r && layRows.find(l => l[1] === r); if (!q || q[0].bio === undefined) return; const t = JP.elOf(q[0]); if (!t || el.contains(t) || t.localName === 'summary') return;
        const up = t.parentElement, room = JP.roomIn(t), side = up.id === 'jp-bio' || up.dataset.jps === undefined || up === el.parentElement || JP.roomIn(up) === up, b = r.getBoundingClientRect(), f = (v.clientY - b.top) / b.height; let z = room ? f < .28 ? 'before' : f > .75 ? 'after' : 'into' : f < .5 ? 'before' : 'after'; if (!side) { if (!room) return; z = 'into'; }
        if (z === 'into' && (room === el || el.contains(room))) return; const box = z === 'into' ? room : up, n = +t.dataset.jps, g = !JP.area && box.dataset.jps !== undefined && JP.grid.is(box) ? JP.grid.items(box) : null;
        if (g) { const m = g.find(i => i.n === n), low = g.reduce((s, i) => Math.max(s, i.r + i.h), 1); to = { box: +box.dataset.jps, home: box === el.parentElement, cell: z === 'into' || !m ? { c: 1, r: low } : { c: m.c, r: z === 'after' ? m.r + m.h : m.r } }; if (z === 'into' && to.home) { to = null; return; } } else to = z === 'into' ? { box: +room.dataset.jps } : { to: n, after: z === 'after' };
        hot = r; r.classList.add('d' + z); tag.textContent = `${JPLang.t(z === 'into' ? 'Внутрь' : z === 'before' ? 'Перед' : 'После')}: ${r.firstElementChild.textContent}`; tag.hidden = false; tag.style.cssText = `left:${v.clientX + 14}px;top:${v.clientY + 38}px`;
      };
      const tick = () => { raf = requestAnimationFrame(tick); const b = pane.getBoundingClientRect(); if (last.clientY > b.bottom - 24) pane.scrollTop += 8; else if (last.clientY < b.top + 24) pane.scrollTop -= 8; look(last); };
      const mv = v => { last = v; if (!fl) { if (Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 6) return; try { btn.setPointerCapture(e.pointerId); } catch (x) { /* указатель уже отпущен */ } fl = JP.grid.float(btn, e); document.body.append(tag); tick(); } fl.move(v, v.altKey); };
      const stop = go => {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('keydown', esc, true); cancelAnimationFrame(raf); if (!fl) return; if (go) look(last); const t = to, copy = last.altKey; clear(); fl.end(); tag.remove();
        const no = v => { v.preventDefault(); v.stopImmediatePropagation(); }; btn.addEventListener('click', no, true); setTimeout(() => btn.removeEventListener('click', no, true), 0);
        if (go && t) { if (t.home && !copy) JP.grid.place(d.bio, t.cell); else JP.dropAt(d.bio, t, copy); }
      };
      const up = v => { last = v; stop(v.type === 'pointerup'); }, esc = v => { if (v.key === 'Escape') { v.preventDefault(); v.stopPropagation(); stop(false); } };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); document.addEventListener('keydown', esc, true);
    });
  }
  const pickBtn = (d, txt, pad) => h('button', { class: JP.sel.some(s => s.bio === d.bio && s.site === d.site) ? 'sel' : '', style: `padding-left:${8 + pad * 14}px`, onclick: e => { JP.select(d, e.shiftKey); const el = JP.elOf(d); el && el.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } }, txt);
  function drawWin() {
    const p = $('#pane-win'); p.textContent = ''; if (!JP.doc) return;
    p.append(h('p', { class: 'lead' }, 'Окна, которые сайт открывает по кнопкам. Откройте окно и правьте его как любой другой элемент.'), h('div', { class: 'wins' }, JP.WINDOWS.filter(([k]) => JP.doc.querySelector(`[data-jp-pop="${k}"]`)).map(([k, n]) => h('button', { 'aria-pressed': JP.pop === k, onclick: () => { if (JP.pop === k) { JP.select(null); } else JP.openWin(k); } }, h('span', {}, n), h('small', {}, JP.pop === k ? 'закрыть' : 'открыть')))));
    const w = JP.pop && JP.doc.querySelector(`[data-jp-pop="${JP.pop}"]`); if (!w) return; const seen = new Set(), out = [];
    const walk = (e, k) => { const c = JP.partClass(e), s = c && '.' + c; let k2 = k; if (s && !seen.has(s)) { seen.add(s); out.push(pickBtn({ site: s, i: [...JP.doc.querySelectorAll(s)].indexOf(e) }, JPSite.NAMES[c] || s, k)); k2++; } [...e.children].forEach(x => walk(x, k2)); }; walk(w, 0);
    if (JP.pop === 'notif') { const now = () => JPForms.read(UI.scope, 'notif') || JPForms.read('base', 'notif'); p.append(h('h4', {}, 'Готовый вид'), JP.looks.tiles('notif'), now() && field({ l: 'Цвет непрочитанных', t: 'color', solid: 1, p: 'mark' }, { get: () => now().mark, isSet: () => false, reset() {}, set: (f, v) => { JP.snap('ntmark'); JPForms.tint(v); } }), h('p', { class: 'hint' }, 'Первое уведомление показано непрочитанным: по нему видно, как выглядит новое.')); }
    if (JP.pop === 'filter') p.append(h('h4', {}, 'Готовый вид'), JP.looks.tiles('filter'));
    p.append(h('h4', {}, 'Из чего состоит'), h('div', { class: 'tree' }, out));
  }

  /* ---------- слои ---------- */
  function drawLayers() {
    const p = $('#pane-layers'), key = JSON.stringify([JP.S, UI.w, UI.scope, UI.cards, UI.strict, JP.pop, JPLang.lang]);
    /* Сменился только выбор: список тот же, переставляем подсветку. Большой профиль иначе заметно подтормаживает */
    if (key === layKey && layDoc === JP.doc && layRows.length && layRows[0][1].isConnected) { layRows.forEach(([d, r]) => { const on = JP.sel.some(s => s.bio === d.bio && s.site === d.site); if (r.classList.contains('sel') !== on) { r.classList.toggle('sel', on); r.firstElementChild.classList.toggle('sel', on); if (on && JP.sel.length === 1 && !p.matches(':hover')) r.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } }); return; }
    layKey = key; layDoc = JP.doc; layRows = [];
    const t = JP.tpl(JP.S.html), all = new Map([...t.content.querySelectorAll('*')].map((e, i) => [e, i])), live = JP.doc ? new Map([...JP.doc.querySelectorAll('[data-jps]')].map(e => [+e.dataset.jps, e])) : new Map(); p.textContent = '';
    const walk = (n, k) => { if (n.localName === 'br') return []; const fx = JP.fxText && [...n.children].some(c => c.matches('.bio-tx')), own = (fx ? [n.textContent] : [...n.childNodes].filter(c => c.nodeType === 3).map(c => c.data)).join(' ').trim().replace(/\s+/g, ' ').slice(0, 30), nm = JP.blockName(n); return [layRow({ bio: all.get(n) }, own ? `${nm} «${own}»` : nm, k, live.get(all.get(n))), ...(fx ? [] : [...n.children].flatMap(c => walk(c, Math.min(k + 1, 9))))]; };
    const hid = [...new Set(Object.values(JP.S.visual).flatMap(v => Object.entries(v).filter(([, d]) => d.display === 'none').map(([s]) => s)))];
    const nameOf = s => { const own = JPSite.NAMES[s.slice(1)]; if (own) return own; try { const e = JP.doc.querySelector(s), d = e && JP.descOf(e); return d ? JP.nameOf(d) : s; } catch (x) { return s; } };
    /* Строка «Скрыто» есть всегда и одной высоты, поэтому список под ней не сдвигается */
    const hg = group('Скрыто', hid.length ? h('div', { class: 'adds' }, hid.map(s => h('button', { class: 'add', 'aria-label': 'Показать: ' + nameOf(s), title: 'Показать', onclick: () => { let e = null; try { e = JP.doc.querySelector(s); } catch (x) { /* сложный селектор */ } const d = e && JP.descOf(e); if (d && JP.isOff(JP.elOf(d))) JP.act.show([d]); else { JP.change(() => JP.unhide(s)); JP.emit('redraw'); } } }, glyph(SIGN.eye0), h('span', {}, nameOf(s))))) : h('p', { class: 'hint' }, 'Ничего не скрыто.')); hg.classList.add('hidgrp'); hg.querySelector('summary').append(h('span', { class: 'cnt' }, hid.length));
    /* Всё собирается в стороне и вставляется разом: иначе браузер пересчитывает страницу на каждой группе */
    fold.add('Моё Bio'); const out = [t.content.children.length ? h('p', { class: 'hint' }, 'Строку можно тянуть: на середину другой строки, чтобы положить внутрь, на край, чтобы поставить рядом.') : '', hg, group('Моё Bio', t.content.children.length ? h('div', { class: 'tree' }, [...t.content.children].flatMap(c => walk(c, 0))) : h('p', { class: 'hint' }, 'Пока пусто.'))];
    JPSite.PARTS.forEach(([g, L]) => out.push(group(g, h('div', { class: 'tree' }, L.filter(([c]) => JP.doc && JP.doc.querySelector('.' + c)).map(([c, n]) => layRow({ site: '.' + c, i: 0 }, n, 0)))))); p.append(...out);
  }

  /* ---------- нижняя панель: код элемента, HTML, CSS, проверка ---------- */
  const code = $('#code'), gut = $('#gutter'), isCode = () => /^(html|css|all)$/.test(UI.dock), isAll = () => UI.dock === 'all';
  /* «All Code» — тот же код, что уйдёт в буфер, его только читают и вставляют целиком. «CSS» — все правила подряд: собранные песочницей до своих (pre) и после них (post) не правятся, свои правятся прямо в тексте */
  /* У Janitor одно поле на всё: CSS без <style> там станет простым текстом */
  const tagged = css => `<style>\n${css}\n</style>`;
  const bare = css => css.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\))|\/\*[\s\S]*?\*\//g, (m, q) => q || '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
  let M = { pre: '', post: '' }, Z = null, good = '', dirty = false, draft = null, memo = null, trouble = ''; const lines = s => s.split('\n').length - 1;
  const parts = () => {
    if (!JP.doc) return { pre: '', post: '' }; const L = JP.buildCss({ clean: UI.clean, flat: UI.flat, site: UI.clean }).split(/^[ \t]*\/\* ═══ \[(palette|banner|cards|user|skins|header|look|scene|visual)\][^\n]*? ═══ \*\/\n?/m), pre = [], post = [];
    for (let i = 1; i < L.length; i += 2) if (L[i] !== 'user') (/skins|header|look|scene|visual/.test(L[i]) ? post : pre).push(bare(L[i + 1]));
    const join = q => q.filter(Boolean).join('\n\n'), x = join(pre), y = join(post); return { pre: x && x + '\n\n', post: y && (JP.S.css.trim() ? '\n\n' : '') + y };
  };
  JP.cssLine = n => { if (!memo) { memo = parts(); setTimeout(() => { memo = null; }); } return n + lines(memo.pre); };
  /* Z — где в тексте кончается собранное до своих правил (a) и начинается собранное после них (b), и каким всё было до правки (was) */
  const keyOf = o => JSON.stringify([o.visual, o.keyframes, o.fix || {}, o.css]);
  const text = () => { if (isAll()) return JP.doc ? JP.exportCode() : ''; if (UI.dock !== 'css') return JP.S[UI.dock]; M = parts(); const S = JP.S, t = M.pre + S.css + M.post; Z = { a: M.pre.length, b: M.pre.length + S.css.length, was: JPFix.copy({ visual: S.visual, keyframes: S.keyframes, fix: S.fix, css: S.css }), last: keyOf(S) }; return t; };
  const show = () => { const t = text(), y = code.scrollTop; if (code.value !== t) { code.value = t; code.scrollTop = y; } good = code.value; dirty = false; trouble = ''; };
  let at; const later = () => { clearTimeout(at); at = setTimeout(() => { if (trouble || dirty) return; if ((isAll() || UI.dock === 'css') && document.activeElement !== code) { show(); gutter(); } }, 200); };
  function gutter() { const n = code.value.split('\n').length, off = UI.dock === 'css' ? lines(M.pre) : 0, bad = new Set((isAll() ? [] : JP.issues || []).filter(i => i.where === UI.dock && (i.level === 'error' || i.level === 'cut')).map(i => i.line + off)); gut.innerHTML = Array.from({ length: n }, (_, i) => bad.has(i + 1) ? `<b>● ${i + 1}</b>` : i + 1).join('\n') + '\n\n'; gut.scrollTop = code.scrollTop; }
  code.addEventListener('scroll', () => { gut.scrollTop = code.scrollTop; });
  /* Правка сдвигает границы: печатать можно в любом месте */
  const track = (p, q) => {
    if (!Z || p === q) return; const n = Math.min(p.length, q.length); let i = 0, k = 0; while (i < n && p[i] === q[i]) i++; while (k < n - i && p[p.length - 1 - k] === q[q.length - 1 - k]) k++;
    const e = p.length - k, d = q.length - p.length, end = q.length - k; if (e < Z.a || e === Z.a && i < Z.a) Z.a += d; else if (i < Z.a) Z.a = i;
    if (!M.post) Z.b = q.length; else if (e <= Z.b) Z.b += d; else if (i < Z.b) Z.b = end;
  };
  /* Холст меняется вместе с набором: следующий пересчёт ждёт не дольше, чем занял прошлый. Недописанный тег и незакрытый комментарий ждут паузы, иначе они на миг проглотят всё, что ниже */
  let back = false; const refold = () => { if (back) JP.fold(); back = false; };
  let slow = false, cost = 0; const half = () => { const v = code.value, p = code.selectionStart, cut = (a, b) => { const i = p ? v.lastIndexOf(a, p - 1) : -1; if (i < 0 || v.indexOf(b, i) >= 0 && v.indexOf(b, i) < p) return false; const e = v.indexOf(b, p), n = v.indexOf(a, p); return e < 0 || n >= 0 && n < e; }; return cut('/*', '*/') || UI.dock !== 'css' && cut('<', '>'); };
  const soon = () => { const h = half(); if (ct && !h && !slow) return; clearTimeout(ct); slow = h; ct = setTimeout(() => { const t = performance.now(); flush(); cost = performance.now() - t; }, h ? 450 : Math.min(250, Math.max(10, cost))); };
  let ct = 0; code.oninput = () => { clearTimeout(nt); if (UI.dock === 'css') track(good, code.value); good = isAll() && dirty ? good : isAll() ? good : code.value; dirty = true; gutter(); soon(); };
  /* Пока человек печатает, строка всегда недописана: об ошибке говорим после паузы */
  let nt; const note = now => { clearTimeout(nt); if (trouble && now !== true && document.activeElement === code) { nt = setTimeout(() => note(true), 1500); return; } const n = Object.keys(JP.S.fix || {}).length, b = $('#cssNote'), k = UI.dock; $('#fixReset').hidden = k !== 'css' || !n; b.classList.toggle('bad', !!trouble); b.textContent = trouble ? 'Пока не применено: ' + trouble : k === 'all' ? (JP.area ? 'Код Bio одной записью: все стили уже в тегах. Правьте прямо здесь или вставьте другой код' : 'HTML и CSS вместе. Правьте прямо здесь или вставьте код другого профиля') : 'Все правила профиля. Любое можно править прямо здесь'; };
  function flushCss() {
    const v = code.value, S = JP.S, pre = v.slice(0, Z.a), post = v.slice(Z.b); let user = v.slice(Z.a, Z.b), tail = ''; const p1 = M.post && post.startsWith(M.post) ? (tail = post.slice(M.post.length).trim(), M.post) : post;
    const wrong = [[M.pre, pre], [M.post, p1]].map(([a, b]) => { if (a === b) return ''; const e = JPFix.errors(b); return e.length > JPFix.errors(a).length ? e[0].msg : ''; }).find(Boolean); if (wrong) return wrong;
    /* Пока текст ждал исправления ошибки, профиль могли поменять в панелях: тогда правки ложатся на новое */
    const moved = keyOf(S) !== Z.last, T = JPFix.copy(moved ? { visual: S.visual, keyframes: S.keyframes, fix: S.fix, css: S.css } : Z.was), seen = {}, more = [...JPFix.take(T, M.pre, pre, false, seen), ...JPFix.take(T, M.post, p1, true, seen)]; if (tail) more.push(tail);
    if (moved && user === Z.was.css) user = S.css; const add = more.filter(x => !moved || !user.includes(x)); T.css = add.length ? (user.trim() ? user.trimEnd() + '\n\n' : '') + add.join('\n') : user; Z.last = keyOf(T); if (Z.last !== keyOf(S)) JP.change(q => { Object.assign(q, { visual: T.visual, keyframes: T.keyframes, fix: T.fix, css: T.css }); }, 'code'); return '';
  }
  const flush = () => {
    clearTimeout(ct); ct = 0; if (!dirty || !isCode() || code.dataset.of !== (isAll() ? 'all-all' : UI.dock)) return; const k = UI.dock;
    if (k === 'html') { dirty = false; if (code.value !== JP.S.html) JP.change(S => { JP.follow(S.html, code.value); S.html = code.value; }, 'code'); refold(); return; }
    if (k === 'css') { trouble = flushCss(); dirty = !!trouble; refold(); note(); return; }
    /* All Code: разбирается по частям; если человек сам убрал метки, профиль читается заново */
    const v = code.value, base = JSON.stringify(JP.S); if (v === did && base === last0) return; did = v; JP.snap('code'); if (Z0 && base === last0) Object.assign(JP.S, JSON.parse(Z0)); const r = JP.applyDoc(good, v);
    trouble = typeof r === 'string' ? r : ''; if (trouble) JP.S = JSON.parse(base); else if (r === false) JP.S = JP.readCode(v);
    last0 = JSON.stringify(JP.S); if (last0 === base) { JP.dropIdle(); refold(); note(); return; } const h0 = JSON.parse(base).html; if (h0 !== JP.S.html) JP.follow(h0, JP.S.html); JP.refresh(); last0 = JSON.stringify(JP.S); refold(); note();
  };
  JP.codeNow = flush; let Z0 = '', last0 = '', did = null; code.addEventListener('focus', () => { if (isAll() && !trouble) { show(); did = null; last0 = Z0 = JSON.stringify(JP.S); } });
  code.onblur = () => { flush(); if (trouble) return JP.toast('Правка сохранится, когда в коде не останется ошибки: ' + trouble); if (UI.dock !== 'html' && code.dataset.of === (isAll() ? 'all-all' : 'css')) { dirty = false; show(); gutter(); note(); } };
  code.addEventListener('paste', e => { if (!isAll()) { const c = UI.dock === 'css' && /^\s*<style[^>]*>([\s\S]*?)<\/style>\s*$/i.exec(e.clipboardData.getData('text/plain')); if (c) { e.preventDefault(); document.execCommand('insertText', false, c[1].trim()); } return; } const t = e.clipboardData.getData('text/plain'), whole = code.selectionEnd - code.selectionStart >= code.value.trim().length; if (!/<style[\s>]/i.test(t) && !(whole && /<\w+[\s>]/.test(t))) return; e.preventDefault(); dirty = false; trouble = ''; open(t); show(); did = null; last0 = Z0 = JSON.stringify(JP.S); gutter(); note(); });
  code.onkeydown = e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); if (!document.execCommand('insertText', false, '  ')) { code.setRangeText('  ', code.selectionStart, code.selectionEnd, 'end'); code.oninput(); } } if (e.key === 'Escape') $('#overlay').focus(); };
  JP.on('state', () => { draft = null; trouble = ''; if (document.activeElement !== code) dirty = false; });
  $('#fixReset').onclick = () => { JP.change(S => { S.fix = {}; }); trouble = ''; dirty = false; show(); gutter(); note(); JP.toast('Собранный код снова как был. Вернуть правки: Ctrl+Z'); };
  JPPaint.attach(code, () => (UI.dock === 'css' ? 'css' : 'html'));
  let elc = null;
  function drawElCode() {
    const box = $('#dock-el'); box.textContent = ''; elc = null; const d = JP.sel.length === 1 && JP.sel[0], el = d && JP.elOf(d);
    if (!el) { box.append(h('p', { class: 'empty' }, 'Выберите один элемент в превью, и здесь появится его код.')); return; }
    elc = JP.groups.code({ d, h, el, fold: refold }); box.append(JPPaint.attach(elc.t, () => 'decl'), h('div', { class: 'elside' }, elc.side, rulesOf(el))); if (window.JPFind) JPFind.tab();
  }
  function drawDock() {
    const k = UI.dock, box = $('#dock'); box.style.height = k ? UI.dockH + 'px' : ''; box.classList.toggle('open', !!k);
    $$('#dockTabs [data-dock]').forEach(b => b.setAttribute('aria-selected', b.dataset.dock === k)); $('#dockClose').textContent = k ? 'Свернуть' : 'Развернуть';
    $('#dock-code').hidden = !isCode(); $('#dock-el').hidden = k !== 'el'; $('#issuesList').hidden = k !== 'check';
    $('#cssBar').hidden = k !== 'css' && k !== 'all'; $('#fileBtn').hidden = k !== 'all'; $('#cssCopy').textContent = k === 'all' ? 'Скопировать всё' : 'Скопировать CSS'; note();
    code.placeholder = k !== 'css' ? '' : 'Здесь можно писать свои правила: .profile-page-container { … }';
    if (isCode()) { const id = isAll() ? k + '-all' : k; if (code.dataset.of !== id || document.activeElement !== code || isAll()) { const same = code.dataset.of === id; code.dataset.of = id; if (draft && draft.k === k) { ({ M, Z, trouble, good, Z0, last0 } = draft); code.value = draft.v; dirty = true; draft = null; note(); } else if (!trouble) { show(); note(); } if (!same) code.scrollTop = 0; } gutter(); } if (k === 'el') drawElCode(); if (k === 'check') drawIssues(); if (window.JPFind) JPFind.tab(); JP.fit();
  }
  const dock = k => { flush(); code.blur(); if (trouble && k !== UI.dock) draft = { k: UI.dock, M, Z, trouble, good, Z0, last0, v: code.value }; if (k !== UI.dock) { trouble = ''; dirty = false; } UI.dock = k; drawDock(); drawInsp(); JP.save(); };
  $$('#dockTabs [data-dock]').forEach(b => b.onclick = () => dock(UI.dock === b.dataset.dock ? '' : b.dataset.dock)); let lastDock = 'el'; $('#dockClose').onclick = () => { if (UI.dock) { lastDock = UI.dock; dock(''); } else dock(lastDock); };
  $('#cssCopy').onclick = async () => { flush(); await copy(UI.dock === 'css' ? tagged(bare(JPNow.code(JP.exportCode('css'), 'css', JP.S.html))) : UI.dock === 'all' ? JPNow.code(code.value) : code.value); JP.toast(UI.dock === 'all' ? 'Готовый код скопирован' : 'CSS скопирован'); };
  $('#dockGrip').onpointerdown = e => { if (!UI.dock) return; const g = e.currentTarget, y = e.clientY, H = UI.dockH; g.setPointerCapture(e.pointerId); g.onpointermove = v => { UI.dockH = Math.max(140, Math.min(innerHeight - 260, H + y - v.clientY)); $('#dock').style.height = UI.dockH + 'px'; }; g.onpointerup = () => { g.onpointermove = g.onpointerup = null; JP.save(); }; };
  /* Ширина левой и правой колонок: ручка на границе, двойной щелчок возвращает обычную */
  const grip = (id, key, v, side, min, dir) => {
    const g = $(id), box = $(side), mid = $('.center'), set = w => { UI[key] = w && Math.round(Math.max(min, Math.min(innerWidth * .45, mid.offsetWidth + box.offsetWidth - 460, w))); $('#work').style.setProperty(v, UI[key] ? UI[key] + 'px' : ''); JP.fit(); };
    g.onpointerdown = e => { if (e.button) return; e.preventDefault(); const x = e.clientX, w = box.offsetWidth; g.setPointerCapture(e.pointerId); g.classList.add('on'); g.onpointermove = m => { if (m.clientX !== x || UI[key]) set(w + (m.clientX - x) * dir); }; g.onpointerup = g.onpointercancel = () => { g.onpointermove = g.onpointerup = g.onpointercancel = null; g.classList.remove('on'); JP.save(); }; };
    g.ondblclick = () => { set(0); JP.save(); };
    g.onkeydown = e => { const k = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (k) { e.preventDefault(); set(box.offsetWidth + k * dir); JP.save(); } };
    if (UI[key]) set(UI[key]); return () => { if (UI[key] && mid.offsetWidth < 460) set(UI[key]); };
  };
  const wides = [grip('#leftGrip', 'leftW', '--lw', '.left', 240, 1), grip('#rightGrip', 'rightW', '--rw', '#inspector', 260, -1)]; window.addEventListener('resize', () => wides.forEach(f => f()));
  JP.goto = (where, line) => { dock(where); if (where === 'css') line += lines(M.pre); const L = code.value.split('\n'), s = L.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0); code.focus(); code.setSelectionRange(s, s + (L[line - 1] || '').length); code.scrollTop = Math.max(0, (line - 4) * 18); code.scrollLeft = 0; };

  /* ---------- инспектор ---------- */
  const line = a => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">${a}</svg>`, AL = [
    ['l', 'По левому краю', '<path d="M2 1h1v14H2zM5 3h9v4H5zM5 9h5v4H5z"/>'], ['c', 'По центру', '<path d="M7.5 1h1v14h-1zM3 3h10v4H3zM5 9h6v4H5z"/>'], ['r', 'По правому краю', '<path d="M13 1h1v14h-1zM2 3h9v4H2zM6 9h5v4H6z"/>'],
    ['t', 'По верху', '<path d="M1 2h14v1H1zM3 5h4v9H3zM9 5h4v5H9z"/>'], ['m', 'По середине', '<path d="M1 7.5h14v1H1zM3 3h4v10H3zM9 5h4v6H9z"/>'], ['b', 'По низу', '<path d="M1 13h14v1H1zM3 2h4v9H3zM9 6h4v5H9z"/>'],
    ['dx', 'Равные промежутки по горизонтали (от 3 элементов)', '<path d="M1 1h1v14H1zM14 1h1v14h-1zM6 4h4v8H6z"/>'], ['dy', 'Равные промежутки по вертикали (от 3 элементов)', '<path d="M1 1h14v1H1zM1 14h14v1H1zM4 6h8v4H4z"/>']];
  const cs = e => JP.doc.defaultView.getComputedStyle(e, JP.pseudo || null), solid = () => (JP.els()[0] && cs(JP.els()[0]).borderTopStyle === 'none' ? { 'border-style': 'solid' } : {});
  const GLY = { left: 'M3 5h18M3 10h11M3 15h18M3 20h11', center: 'M3 5h18M7 10h10M3 15h18M7 20h10', right: 'M3 5h18M10 10h11M3 15h18M10 20h11', justify: 'M3 5h18M3 10h18M3 15h18M3 20h18' };
  const TEXT = [{ l: 'Шрифт', t: 'font', p: 'font-family' }, { l: 'Размер', t: 'range', min: 8, max: 90, p: 'font-size', stops: [10, 12, 14, 16, 20, 24, 32, 48, 64] }, { l: 'Жирность', t: 'select', p: 'font-weight', o: [['300', '300 тонкий'], ['400', '400 обычный'], ['500', '500 средний'], ['600', '600 полужирный'], ['700', '700 жирный'], ['900', '900 чёрный']] }, { l: 'Цвет', t: 'color', p: 'color' },
    { l: 'Ровнять', t: 'seg', p: 'text-align', alias: { start: 'left', '-webkit-auto': 'left', end: 'right' }, o: [['left', () => glyph(GLY.left), 'Слева'], ['center', () => glyph(GLY.center), 'По центру'], ['right', () => glyph(GLY.right), 'Справа'], ['justify', () => glyph(GLY.justify), 'По ширине']] },
    { l: 'Строка', t: 'len', p: 'line-height', ph: 'обычная' }, { l: 'Буквы', t: 'len', p: 'letter-spacing', step: .5 }, { l: 'Регистр', t: 'seg', p: 'text-transform', o: [['none', 'Аа', 'Как написано'], ['uppercase', 'АА', 'Прописные'], ['lowercase', 'аа', 'Строчные'], ['capitalize', 'Аа Аа', 'Каждое слово с большой']] },
    { l: 'Черта', t: 'select', p: 'text-decoration-line', o: [['none', 'нет'], ['underline', 'подчёркнутый'], ['line-through', 'зачёркнутый'], ['overline', 'сверху']] }];
  const LAYOUT2 = [{ l: 'Положение', t: 'select', p: 'position', o: [['static', 'в потоке'], ['relative', 'в потоке, со слоем'], ['absolute', 'свободно поверх'], ['sticky', 'липнет при прокрутке']] }, { l: 'Что не влезло', t: 'select', p: 'overflow', o: [['visible', 'видно'], ['hidden', 'обрезать'], ['auto', 'прокрутка']] }];
  const DIRS = [['block', 'Обычно', { display: 'block', 'flex-direction': '', 'grid-template-columns': '' }], ['row', 'Ряд', { display: 'flex', 'flex-direction': 'row', 'grid-template-columns': '' }], ['column', 'Столбик', { display: 'flex', 'flex-direction': 'column', 'grid-template-columns': '' }], ['grid', 'Сетка', { display: 'grid', 'flex-direction': '' }]];
  const POS = ['flex-start', 'center', 'flex-end'], posOf = v => /center/.test(v) ? 1 : /end/.test(v) ? 2 : /start|left/.test(v) ? 0 : -1;
  function alignRow(n) { return h('div', { class: 'aligns' }, AL.filter(([k]) => k[0] !== 'd' || n > 2).map(([k, t, s]) => { const b = h('button', { title: t, 'aria-label': t, onclick: () => JP.align(k) }); b.innerHTML = line(s); return b; })); }
  const stepper = (l, v, min, max, go) => h('div', { class: 'field' }, h('label', {}, l), h('div', { class: 'stepper' }, h('button', { disabled: v <= min, 'aria-label': l + ': меньше', onclick: () => go(v - 1) }, '−'), h('output', {}, v), h('button', { disabled: v >= max, 'aria-label': l + ': больше', onclick: () => go(v + 1) }, '+')));
  const sidesOpen = new Set();
  /* Расстояние между элементами: те же числа, что у ручек в превью. S — что можно раздвигать, keys — какие оси показать */
  function spaceRows(S, keys) {
    return keys.filter(k => S[k]).map(k => { const A = S[k], row = field({ l: k === 'x' ? 'По горизонтали' : 'По вертикали', t: 'range', min: 0, max: Math.max(80, Math.ceil(A.v / 40) * 40), u: '', p: 'gap' }, { get: () => A.v, isSet: () => false, reset() {}, set: (f, v) => { if (v === '') return; JP.snap('space' + k); A.set(Math.max(0, +v || 0)); JP.refresh(); } }); row.dataset.space = k; row.addEventListener('change', () => setTimeout(() => JP.emit('redraw'))); return row; });
  }
  /* Ручку тянут в превью: ползунок справа едет вместе с ней */
  JP.on('space', d => $$(`#inspector [data-space="${d.ax}"] input`).forEach(i => { i.value = d.v; }));

  function layoutSec(ctx) {
    const { d, el, api, peek } = ctx, c = cs(el), par = el.parentElement, pc = JP.doc.defaultView.getComputedStyle(par), out = [], bio = d.bio !== undefined, apply = (o, key) => { JP.snap(key); JP.put(JP.targetSel(d), o); JP.refresh(); JP.emit('redraw'); };
    if (JP.pseudo) return [field({ l: 'Ширина', t: 'len', p: 'width' }, api), field({ l: 'Высота', t: 'len', p: 'height' }, api), field({ l: 'Внутри', t: 'len', p: 'padding' }, api), field({ l: 'Снаружи', t: 'len', p: 'margin' }, api)];
    const inGrid = bio && JP.grid.is(par), flex = /flex/.test(pc.display), grid = /grid/.test(pc.display);
    const mode = /grid/.test(c.display) ? 'grid' : /flex/.test(c.display) ? (/column/.test(c.flexDirection) ? 'column' : 'row') : 'block';
    const sg = !JP.state && !JP.siteGrid.bioCan(el) && JP.siteGrid.panel(el), inSg = !bio && !!JP.siteGrid.host(el); if (sg) out.push(...sg);
    if (!inSg || !JP.siteGrid.is(el)) out.push(h('div', { class: 'dirs' }, DIRS.map(([k, t, o]) => h('button', { 'aria-pressed': k === mode, title: 'Как стоит содержимое: ' + t.toLowerCase(), onclick: () => k === 'grid' && !JP.state && JP.siteGrid.bioCan(el) ? JP.siteGrid.bioMake(d.bio) : apply({ ...o, ...(k === 'grid' && mode !== 'grid' ? { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', ...(mode === 'block' ? { gap: '10px' } : {}) } : {}) }) }, h('i', { class: 'ly-' + k }, h('b'), h('b'), h('b')), t))));
    /* Сетка Bio настраивается слева, рядом с картой: здесь только вход туда */
    if (mode === 'grid' && bio) out.push(h('button', { class: 'btn full', onclick: () => { JP.grid.enter(d.bio); JP.tab('banner'); } }, 'Настроить сетку'), h('p', { class: 'hint' }, 'Колонки, ряды, расстояния и места блоков — слева, на вкладке Bio.'));
    else if (mode !== 'block') {
      const gr = mode === 'grid', col = mode === 'column', X = gr ? 'justify-items' : col ? 'align-items' : 'justify-content', Y = gr ? 'align-items' : col ? 'justify-content' : 'align-items';
      out.push(nine(c, X, Y, apply, 'Куда прижать содержимое.', JP.S.visual[UI.scope][peek()]));
      const S = JP.space(), two = gr || c.flexWrap !== 'nowrap', keys = two ? ['x', 'y'] : [col ? 'y' : 'x'], rows = S ? spaceRows(S, keys) : [];
      if (rows.length) out.push(h('h4', {}, 'Расстояние между элементами'), ...rows, h('p', { class: 'hint' }, 'Или потяните розовую чёрточку между ними прямо в превью.'));
      if (gr && !(inSg && JP.siteGrid.is(el))) { const N = c.gridTemplateColumns === 'none' ? 1 : c.gridTemplateColumns.split(' ').length; out.push(stepper('Колонок', N, 1, 12, v => apply({ 'grid-template-columns': `repeat(${v}, minmax(0, 1fr))` })), field({ l: 'Колонки', t: 'len', raw: 1, p: 'grid-template-columns', ph: '1fr 2fr 120px' }, api), field({ l: 'Ряды', t: 'len', raw: 1, p: 'grid-auto-rows' }, api)); }
      else if (!gr) out.push(field({ l: 'Элементы', t: 'seg', p: 'justify-content', alias: { center: 'normal', 'flex-start': 'normal', 'flex-end': 'normal', start: 'normal', end: 'normal', left: 'normal', right: 'normal', 'space-around': 'space-between', 'space-evenly': 'space-between' }, o: [['normal', 'Рядом', 'Стоят друг за другом с заданным расстоянием'], ['space-between', col ? 'На всю высоту' : 'На всю ширину', 'Крайние прижаты к краям, расстояния между остальными равны']] }, { ...api, set: (f, v) => { if ((v === 'normal') !== /^space-/.test(cs(JP.elOf(d)).justifyContent)) return; api.set(f, v); JP.emit('redraw'); } }), field({ l: 'Перенос', t: 'seg', p: 'flex-wrap', o: [['nowrap', 'В строку'], ['wrap', 'Переносить']] }, api));
    }
    out.push(h('h4', {}, 'Размер и место'));
    const geo = h('div', { id: 'geo' }); drawGeo(geo, d); out.push(geo);
    const gapP = flex && !/column/.test(pc.flexDirection) ? parseFloat(pc.columnGap) || 0 : 0, frac = (a, b) => { const off = gapP * (b - a) / b, q = +(100 * a / b).toFixed(3) + '%'; return a === b ? '100%' : off ? `calc(${q} - ${+off.toFixed(2)}px)` : q; };
    const W = [['', 'авто'], ['fit-content', 'по тексту'], [frac(1, 4), '¼'], [frac(1, 3), '⅓'], [frac(1, 2), '½'], [frac(2, 3), '⅔'], ['100%', 'вся']], cur = (JP.S.visual[UI.scope][peek()] || {}).width || '';
    if (!inGrid) out.push(h('div', { class: 'segm', role: 'group', 'aria-label': 'Ширина' }, W.map(([v, t]) => h('button', { 'aria-pressed': v === cur, onclick: () => apply({ width: v, 'max-width': v ? 'none' : '', 'min-width': v ? '0' : '' }) }, t))));
    out.push(alignRow(1));
    out.push(h('div', { class: 'two' }, field({ l: 'Макс. Ш', t: 'len', p: 'max-width' }, api), field({ l: 'Мин. В', t: 'len', p: 'min-height' }, api)));
    ['padding', 'margin'].forEach((p, n) => {
      const open = sidesOpen.has(p), row = field({ l: n ? 'Снаружи' : 'Внутри', t: 'len', p, clear: ['top', 'right', 'bottom', 'left'].map(s => `${p}-${s}`) }, api); row.querySelector('.ctl').append(h('button', { class: 'mini sides-b', 'aria-pressed': open, title: 'Каждая сторона отдельно', 'aria-label': 'Каждая сторона отдельно', onclick: () => { open ? sidesOpen.delete(p) : sidesOpen.add(p); drawInsp(); } }, glyph('M8 4H4v4M16 4h4v4M8 20H4v-4M16 20h4v-4'))); out.push(row);
      if (open) out.push(h('div', { class: 'four' }, [['top', 'Верх'], ['right', 'Право'], ['bottom', 'Низ'], ['left', 'Лево']].map(([s, t]) => { const f = field({ l: t, t: 'len', p: `${p}-${s}` }, api); f.classList.add('up'); return f; })));
    });
    const [posF, overF] = LAYOUT2; out.push(field(posF, JP.stick.api(d, api)), !JP.state && c.position === 'sticky' && JP.stick.panel(d), field({ l: 'Слой', t: 'len', num: 1, p: 'z-index', ph: 'обычный', title: 'Когда элементы налезают друг на друга: у кого число больше, тот сверху', also: () => c.position === 'static' ? { position: 'relative' } : {} }, api), field(overF, api));
    /* Как элемент ведёт себя рядом с соседями. В сетке Bio это настраивается слева, в обычном потоке нечего настраивать */
    const side = /column/.test(pc.flexDirection), near = [];
    if (flex) near.push(field({ l: 'Свободное место', t: 'seg', p: 'flex-grow', o: [['0', 'Не занимать'], ['1', 'Занять']] }, api));
    if (flex || grid && !inGrid) near.push(field({ l: flex && side ? 'По горизонтали' : 'По вертикали', t: 'select', p: 'align-self', o: [['auto', 'как соседи'], ['flex-start', flex && side ? 'слева' : 'сверху'], ['center', 'по центру'], ['flex-end', flex && side ? 'справа' : 'снизу'], ['stretch', 'на всё место']] }, api));
    if (grid && !inGrid) near.push(field({ l: 'По горизонтали', t: 'select', p: 'justify-self', o: [['auto', 'как соседи'], ['start', 'слева'], ['center', 'по центру'], ['end', 'справа'], ['stretch', 'на всё место']] }, api));
    if (grid && !inGrid && !JP.siteGrid.is(par)) near.push(field({ l: 'Занять колонок', t: 'select', p: 'grid-column', o: [['auto', 'одну'], ['span 2', '2'], ['span 3', '3'], ['span 4', '4'], ['1 / -1', 'весь ряд']] }, api), field({ l: 'Занять рядов', t: 'select', p: 'grid-row', o: [['auto', 'один'], ['span 2', '2'], ['span 3', '3'], ['span 4', '4']] }, api));
    /* Bio переставляют стрелки вверху; число порядка нужно частям сайта и там, где оно уже задано */
    if ((flex || grid && !inGrid) && (!bio || c.order !== '0')) near.push(field({ l: 'Очередь', t: 'len', num: 1, p: 'order', title: 'Меньше число — ближе к началу. У всех сначала 0' }, api));
    if (near.length) out.push(h('h4', {}, 'Рядом с соседями'), h('p', { class: 'hint' }, `Элемент лежит в блоке «${JP.nameOf(whoIs(par) || JP.descOf(par) || d)}» вместе с другими.`), ...near);
    return out;
  }

  /* Скругление: углы тянутся прямо на рисунке, числа по углам, ползунок снизу */
  /* Ползунок мышью мягко прилипает к круглым числам, чёрточек под ним нет */
  let sliding = false;
  addEventListener('pointerdown', e => { sliding = !!e.target.matches && e.target.matches('input[type=range]'); }, true); addEventListener('pointerup', () => { setTimeout(() => { sliding = false; }); }, true); addEventListener('keydown', () => { sliding = false; }, true);
  document.addEventListener('input', e => { const t = e.target; if (!sliding || !t.dataset.stops) return; const near = Math.max(1, (t.max - t.min) * .012), v = +t.value, to = t.dataset.stops.split(' ').map(Number).find(x => x <= +t.max && Math.abs(x - v) <= near); if (to !== undefined) t.value = to; }, true);
  let radSplit = false, radSync = null;
  function radiusBox(ctx) {
    const { d, peek } = ctx, NM = ['слева сверху', 'справа сверху', 'справа снизу', 'слева снизу'], AR = ['a', 'b', 'd', 'c'], H = 76, pv = h('div', { class: 'rpv' }), dots = NM.map((n, i) => h('i', { class: 'rdot', title: 'Тяните сразу — скругляется только этот угол. Подержите немного, пока не загорятся все четыре, и тяните — скругляются все. С Alt все углы без ожидания' })), ins = NM.map((n, i) => h('input', { type: 'number', min: 0, class: 'r-' + AR[i], 'aria-label': 'Скругление ' + n }));
    let q = JP.corners(ctx.el); radSplit = radSplit || q.r.some(x => x !== q.r[0]);
    const rq = JPUnits.read((JP.S.visual[UI.scope][peek()] || {})['border-radius']); let pct = !!rq && rq.u === '%';
    const rg = h('input', { type: 'range', min: 0, max: q.max, 'aria-label': 'Скругление всех углов', 'data-stops': '0 4 8 12 16 24 32 48 64 96' }), one = h('input', { type: 'number', min: 0, 'aria-label': 'Скругление, px' });
    const show = () => { if (!radSplit && q.r.some(x => x !== q.r[0])) { radSplit = true; box.classList.add('each'); link.setAttribute('aria-pressed', true); } const s = H / 2 / Math.max(1, q.max); const to = (v, side, len) => (v <= q.max ? v * s : H / 2 + (v - q.max) / Math.max(1, side - q.max) * (len - H / 2)).toFixed(1) + 'px'; pv.style.borderRadius = q.x.map(v => to(v, q.w, pv.offsetWidth || 110)).join(' ') + ' / ' + q.y.map(v => to(v, q.h, H)).join(' '); dots.forEach((e, i) => { const at = Math.max(9, Math.min(H / 2 - 12, q.r[i] * s)); e.style.cssText = `${i === 0 || i === 3 ? 'left' : 'right'}:${at}px;${i < 2 ? 'top' : 'bottom'}:${at}px`; }); [...ins, one].forEach((e, i) => { if (document.activeElement !== e) e.value = i < 4 ? q.r[i] : q.r.every(x => x === q.r[0]) ? q.r[0] : ''; if (i === 4) e.placeholder = '—'; }); if (document.activeElement !== rg) rg.value = Math.max(...q.r); if (pct) { const z = JPUnits.read((JP.S.visual[UI.scope][peek()] || {})['border-radius']); if (z && z.u === '%') { rg.max = 50; if (document.activeElement !== rg) rg.value = z.n; if (document.activeElement !== one) one.value = z.n; } else pct = false; } if (!pct) rg.max = q.max; ru.value = pct ? '%' : 'px'; row.classList.toggle('set', !!(JP.S.visual[UI.scope][peek()] || {})['border-radius']); };
    const put = (r, key) => { JP.snap('rad' + key); const P = r.map(x => Array.isArray(x) ? x : [x, x]), n = JP.radNum(P); JP.putRadius(d, r); q = { ...q, x: P.map(p => p[0]), y: P.map(p => p[1]), r: n }; JP.refresh(); show(); };
    ins.forEach((e, i) => { e.oninput = () => { const v = Math.max(0, +e.value || 0); put(radSplit ? JP.radOne(q, i, v) : Array(4).fill(v), i); }; });
    /* Проценты держат форму при любом размере блока: 50% — круг или овал */
    const share = v => { JP.snap('radp'); pct = true; JP.putRadius(d, Math.max(0, Math.min(50, +v || 0)) + '%'); JP.refresh(); q = JP.corners(JP.elOf(d)); show(); }, ru = JPUnits.pick(['px', '%'], pct ? '%' : 'px', 'Углы', x => { if (x === '%') { const e = JP.elOf(d); return share(Math.round(Math.max(...q.r) / Math.max(1, Math.min(e.offsetWidth, e.offsetHeight)) * 100)); } pct = false; put(Array(4).fill(Math.round(Math.max(...q.r))), 'u'); });
    one.oninput = () => pct ? share(one.value) : put(Array(4).fill(Math.max(0, +one.value || 0)), 'a'); rg.oninput = () => { if (!pct) return put(Array(4).fill(+rg.value), 'a'); one.value = rg.value; share(rg.value); };
    one.addEventListener('keydown', e => { if (e.key === '%') { e.preventDefault(); share(one.value); } });
    /* Потянули сразу — один угол, подержали — все четыре */
    dots.forEach((e, i) => { e.onpointerdown = ev => {
      ev.preventDefault(); e.setPointerCapture(ev.pointerId); const x = ev.clientX, y = ev.clientY, r0 = q.r.slice(), q0 = q, s = H / 2 / Math.max(1, q.max), key = 'd' + Math.random(); let c = -1, hold = false;
      const lit = all => dots.forEach((o, n) => o.classList.toggle('on', all || n === (c < 0 ? i : c))), t = setTimeout(() => { if (c < 0) { hold = true; lit(true); } }, JP.RADHOLD); lit(ev.altKey);
      e.onpointermove = m => { const dx = m.clientX - x, dy = m.clientY - y, all = hold || m.altKey; if (c < 0) { if (Math.hypot(dx, dy) < 3) return; clearTimeout(t); c = JP.radPick(i, dx, dy, r0, q.max, all); } const go = ((c === 0 || c === 3 ? dx : -dx) + (c < 2 ? dy : -dy)) / 2 / s; lit(all); put(all ? Array(4).fill(JP.radStop(Math.min(q.max, r0[i]) + go, q.max, m.ctrlKey)) : JP.radOne(q0, c, JP.radGo(q0, c, go, m.ctrlKey).v), key); };
      e.onpointerup = e.onpointercancel = () => { clearTimeout(t); e.onpointermove = e.onpointerup = e.onpointercancel = null; dots.forEach(o => o.classList.remove('on')); };
    }; });
    const link = h('button', { class: 'mini sides-b', 'aria-pressed': radSplit, title: 'Каждый угол отдельно', 'aria-label': 'Каждый угол отдельно', onclick: () => { radSplit = !radSplit; box.classList.toggle('each', radSplit); link.setAttribute('aria-pressed', radSplit); if (!radSplit) put(Array(4).fill(Math.max(...q.r)), 'l'); } }, glyph('M4 9V7a3 3 0 0 1 3-3h2M15 4h2a3 3 0 0 1 3 3v2M20 15v2a3 3 0 0 1-3 3h-2M9 20H7a3 3 0 0 1-3-3v-2'));
    const dot = h('button', { class: 'dot', title: 'Сбросить скругление', 'aria-label': 'Сбросить скругление', onclick: () => { JP.snap(); JP.putRadius(d, null); JP.refresh(); JP.emit('redraw'); } }), row = h('div', { class: 'field' }, h('label', {}, 'Углы', dot), h('div', { class: 'ctl' }, rg, h('span', { class: 'uw' }, one, ru), link)), box = h('div', { class: 'rad' + (radSplit ? ' each' : '') }, row, h('div', { class: 'rgrid' }, ins, h('div', { class: 'rwrap' }, pv, dots)));
    radSync = () => { const e = JP.elOf(d); if (e && box.isConnected) { q = JP.corners(e); show(); } }; show(); return box;
  }

  /* Правки сразу для всех выделенных. Показаны значения первого */
  function manyFields() {
    const all = JP.sel.slice(), d0 = all[0], one = cssApi(() => JP.targetSel(d0), () => JP.elOf(d0), () => JP.peekBase(d0)), write = (f, v) => all.forEach(d => { const c = cs(JP.elOf(d)), line = /^border-(width|color)$/.test(f.p) && v; JP.put(JP.targetSel(d), { [f.p]: v, ...(line && c.borderTopStyle === 'none' ? { 'border-style': 'solid', ...(f.p === 'border-color' ? { 'border-width': '1px' } : {}) } : {}) }); });
    const api = { ...one, set: (f, v) => { JP.snap('many' + f.p); write(f, v); JP.refresh(); }, reset: f => { JP.snap(); all.forEach(d => { const s = JP.peekBase(d); s && JP.put(s, { [f.p]: '' }); }); JP.refresh(); } };
    return h('div', {}, h('h4', {}, 'Изменить у всех'), [{ l: 'Фон', t: 'color', p: 'background-color' }, { l: 'Цвет текста', t: 'color', p: 'color' }, { l: 'Размер текста', t: 'range', min: 8, max: 72, p: 'font-size' }, { l: 'Внутри', t: 'len', p: 'padding' }, { l: 'Скругление', t: 'range', min: 0, max: 60, p: 'border-radius' }, { l: 'Рамка', t: 'range', min: 0, max: 20, p: 'border-width' }, { l: 'Цвет рамки', t: 'color', p: 'border-color' }, { l: 'Видимость', t: 'range', min: 0, max: 1, step: .05, u: '', p: 'opacity' }].map(f => field(f, api)));
  }
  /* Ветка: все, во что вложен элемент, он сам и то, что лежит прямо в нём */
  const whoIs = (e, own) => { if (e.id !== 'jp-bio' && e.closest('[data-jps]')) return e.dataset.jps === undefined || e.localName === 'br' ? null : { bio: +e.dataset.jps }; const c = JP.partClass(e); return c && (JPSite.NAMES[c] || own) ? { site: '.' + c, i: [...JP.doc.querySelectorAll('.' + c)].indexOf(e) } : null; };
  const upFrom = el => { const out = []; for (let e = el; e && e.localName !== 'body'; e = e.parentElement) { const x = whoIs(e, e === el); if (x) out.unshift(x); } return out; };
  const kidsOf = el => /^(svg|picture)$/.test(el.localName) || JP.fxText && [...el.children].some(c => c.matches('.bio-tx')) ? [] : [...el.children].flatMap(e => { const x = whoIs(e); return x ? [[x, e]] : kidsOf(e); });
  let brAt = {};
  function branch(chain, el) {
    const label = (x, e) => { const nm = JP.nameOf(x), own = x.bio !== undefined ? [...e.childNodes].filter(c => c.nodeType === 3 || c.nodeType === 1 && c.matches('.bio-tx')).map(c => c.textContent).join(' ').trim().replace(/\s+/g, ' ').slice(0, 24) : ''; return own ? `${nm} «${own}»` : nm; };
    const row = (x, k, txt, cls, more) => { const e = JP.elOf(x), b = pickBtn(x, txt, 0); b.style.paddingLeft = 8 + Math.min(k, 14) * 7 + 'px'; b.title = txt; if (cls === 'now') b.setAttribute('aria-current', 'true'); b.onpointerenter = () => JP.peek(x); b.onpointerleave = () => JP.peek(null); b.addEventListener('click', () => JP.peek(null)); return h('div', { class: `lr ${cls}${cls === 'now' ? ' sel' : ''}${e && JP.isOff(e) ? ' off' : ''}` }, b, more && h('span', { class: 'deep', 'aria-hidden': 'true' }, more)); };
    /* Одинаковые соседи (карточки, теги сайта) — одной строкой */
    const once = e => { const seen = new Map(); kidsOf(e).forEach(([x, q]) => { const key = x.site || 'b' + x.bio, s = seen.get(key); if (s) { s.n++; if (q === el) s.e = q; } else seen.set(key, { x, e: q, n: 1, key }); }); return [...seen.values()]; };
    const kids = once(el), n = chain.length, me = chain[n - 1], key = me.site || 'b' + me.bio, dad = n > 1 && JP.elOf(chain[n - 2]), all = dad ? once(dad) : [], sibs = all.some(q => q.key === key) ? all : null;
    const line = (q, k, cls) => row(cls === 'now' ? me : q.x, k, label(q.x, q.e) + (q.n > 1 ? ` × ${q.n}` : ''), cls, cls === 'kid' && kidsOf(q.e).length ? '›' : ''), inner = k => kids.map(q => line(q, k, 'kid'));
    /* Рядом с выбранным видны все соседи по родителю: между ними переходят одним щелчком */
    if (sibs) {
      const box = h('div', { class: 'kids sibs' }, sibs.flatMap(q => q.key === key ? [line(q, n - 1, 'now'), ...inner(n)] : [line(q, n - 1, 'kid')])), id = chain.slice(0, -1).map(x => x.site || 'b' + x.bio).join('>');
      queueMicrotask(() => { if (!box.isConnected) return; box.scrollTop = brAt.id === id ? brAt.top : 0; const r = box.querySelector('.now'), a = r.offsetTop - box.offsetTop, z = a + r.offsetHeight; if (a < box.scrollTop) box.scrollTop = a; else if (z > box.scrollTop + box.clientHeight) box.scrollTop = z - box.clientHeight; brAt = { id, top: box.scrollTop }; }); box.onscroll = () => { brAt = { id, top: box.scrollTop }; };
      return h('div', { class: 'tree branch' }, chain.slice(0, -1).map((x, i) => row(x, i, label(x, JP.elOf(x)), 'up')), box);
    }
    return h('div', { class: 'tree branch' }, chain.map((x, i) => row(x, i, label(x, JP.elOf(x)), i === n - 1 ? 'now' : 'up')),
      kids.length ? h('div', { class: 'kids' }, inner(n)) : h('p', { class: 'hint' }, 'Внутри ничего нет.'));
  }
  function drawInsp() {
    const box = $('#inspector'), els = JP.els(), top = box.scrollTop; box.textContent = ''; radSync = null;
    if (!els.length) { box.append(h('div', { class: 'empty' }, h('strong', {}, 'Ничего не выбрано'), h('p', {}, 'Щёлкните по элементу в превью.'), !JP.area && !JP.me.list.length && h('button', { class: 'btn full', style: 'margin:10px 0 14px', onclick: () => JP.me.open() }, 'Загрузить с JanitorAI'), KEYS.map(L => h('dl', {}, L.flatMap(([a, k]) => [h('dt', {}, a), h('dd', {}, h('kbd', {}, k))])))));
      return; }
    if (els.length > 1) { box.append(h('div', { class: 'insp-head' }, h('div', { class: 'name' }, h('strong', {}, 'Выделено: ' + els.length)), JP.arrange.quick()), h('div', { class: 'insp-body' }, alignRow(els.length), h('p', { class: 'hint' }, 'Элементы ровняются друг относительно друга.'), (S => S && h('div', {}, h('h4', {}, 'Расстояние между ними'), spaceRows(S, ['x', 'y']), h('p', { class: 'hint' }, 'Или потяните розовую полосу между ними прямо в превью.')))(JP.space()), JP.stylePanel(true), h('button', { class: 'btn full', onclick: () => JP.act.del() }, JP.sel.every(d => d.bio !== undefined) ? 'Удалить' : 'Удалить или скрыть'), manyFields())); return; }
    const d = JP.sel[0], el = els[0], bio = d.bio !== undefined, own = [...el.classList].find(c => /^jp-\d+$/.test(c));
    /* к чему применять правку */
    const cls = [...el.classList].filter(c => c !== own && c !== 'bio-half' && (bio || JPSite.NAMES[c] || /^(pp|profile|character)-/.test(c))), cnt = s => JP.doc.querySelectorAll(s).length, T = [];
    if (bio) T.push(['', 'Только этот элемент']); else if (!cls.some(c => '.' + c === d.site)) T.push(['', d.site]); cls.forEach(c => { const n = cnt('.' + c); T.push([!bio && '.' + c === d.site ? '' : '.' + c, `.${c}${n > 1 ? ` · все ${n}` : ''}`]); });
    const card = !bio && el.closest('.pp-cc-wrapper'); if (card) { const i = [...card.parentElement.children].indexOf(card) + 1, w = `.pp-cc-list-container > .pp-cc-wrapper:nth-child(${i})`; T.push([el === card ? w : `${w} ${d.site}`, `Только в карточке № ${i}`]); }
    const peek = () => { const s = JP.peekBase(d); return s && JP.compose(s, JP.state, JP.pseudo); };
    const api = cssApi(() => JP.targetSel(d), () => JP.elOf(d), peek, () => JP.pseudo), P = el.parentElement, sibs = bio ? [...P.children] : [], ix = sibs.indexOf(el), op = !JP.popOf(el) && JP.opens(el);
    const chain = upFrom(el).map(x => [x, JP.nameOf(x)]);
    const ib = (t, d1, go, o = {}) => h('button', { class: 'mini', title: t, 'aria-label': t, onclick: go, ...o }, glyph(d1));
    const S = h('select', { id: 'tgt', class: 'mono', 'aria-label': 'Что менять' }, opts(T, JP.target || '')); S.onchange = () => { JP.target = S.value || null; drawInsp(); if (UI.dock === 'el') drawElCode(); };
    const noP = /^(img|input|br|hr|video|iframe|svg|textarea)$/.test(el.localName), St = h('select', { id: 'stt', 'aria-label': 'Состояние и слой' }, opts((L => L.some(x => x[0] === JP.state + '|' + JP.pseudo) ? L : [...L, [JP.state + '|' + JP.pseudo, `${JP.pseudo}, ${JPLang.t(JP.groups.stateName(JP.state)).toLowerCase()}`]])([['|', 'Обычный'], ...JP.groups.statesOf(el).map(x => [x[0] + '|', x[1]]), ...(noP ? [] : [['|::before', '::before'], ['|::after', '::after'], ['hover|::before', '::before, наведение'], ['hover|::after', '::after, наведение']])]), JP.state + '|' + JP.pseudo)); St.onchange = () => { [JP.state, JP.pseudo] = St.value.split('|'); JP.mark(); JP.emit('redraw'); };
    const hidden = cs(el).display === 'none' && !JP.pseudo;
    box.append(h('div', { class: 'insp-head' }, h('div', { class: 'crumbs', 'aria-label': 'Во что вложен элемент' }, chain.slice(0, -1).slice(-3).map(([x, n]) => [h('button', { title: x.site || '', onclick: () => JP.select(x) }, n), h('span', {}, '›')])),
      h('div', { class: 'name' }, h('strong', { title: JP.nameOf(d) }, JP.nameOf(d)), h('div', { class: 'acts' }, bio && ib('Поставить раньше', 'M12 19V5M6 11l6-6 6 6', () => JP.act.shift(-1), { disabled: ix <= 0 }), bio && ib('Поставить позже', 'M12 5v14M6 13l6 6 6-6', () => JP.act.shift(1), { disabled: ix >= sibs.length - 1 }), bio && ib('Копия (Ctrl+D)', 'M9 9h11v11H9zM5 15H4V4h11v1', JP.act.dup), ib(hidden ? 'Показать' : 'Скрыть', SIGN[hidden ? 'eye0' : 'eye1'], () => JP.act.eye(d)), bio && ib('Удалить блок (Delete)', SIGN.bin, () => JP.act.del()))), hidden ? '' : JP.arrange.quick(),
      h('div', { class: 'pickers' }, JP.area ? '' : S, JP.area ? '' : St)));
    const b = h('div', { class: 'insp-body' }); box.append(b); const ctx = { d, el, h, field, opts, api, peek }, add = L => L && b.append(...[L].flat(9).filter(Boolean));
    /* Вид целиком переносится на любой другой элемент */
    if (!hidden && !JP.pseudo && !JP.area) add(JP.held.panel(d));
    if (!hidden) add(JP.stylePanel());
    /* Слова бегущей строки всегда на виду, без раскрытия */
    if (bio && !JP.pseudo && !hidden) { const run = JPTape.panel(el); if (run.length) add(h('div', { class: 'tapebox' }, h('h4', {}, 'Бегущая строка'), run)); }
    if (chain.length) { const g = group('Ветка', branch(chain.map(q => q[0]), el)); g.classList.add('brgrp'); add(g); }
    if (JP.state) add(h('div', { class: 'statebar' }, h('span', {}, 'Сейчас меняется состояние ', h('b', {}, JP.groups.stateName(JP.state))), h('button', { class: 'btn small', onclick: () => { JP.state = ''; JP.mark(); drawInsp(); } }, 'К обычному'))); if (hidden) add(h('p', { class: 'hint' }, 'Элемент скрыт. Закрытый глаз вверху вернёт его.')); if (op) add(h('button', { class: 'btn full', style: 'margin-bottom:12px', onclick: () => JP.openWin(op) }, 'Открыть окно этой кнопки'));
    if (JP.tagOf(el) && UI.tab !== 'tags' && !(UI.tab === 'ready' && JPPresets.home(UI.part) === 'bots')) add(group('Примеры тегов', JP.tagExamples(el.closest('.pp-cc-wrapper'))));
    if (el.closest('[data-jp-more]')) add(h('button', { class: 'btn full', style: 'margin-bottom:12px', onclick: () => { JP.allTags(!JP.more); drawInsp(); } }, JP.more ? 'Свернуть теги' : 'Показать все теги'));
    const none = JP.pseudo && /^(none|normal)$/.test(cs(el).content); if (none) add(JP.groups.when(ctx));
    if (JP.pseudo) add(JP.groups.pseudo(ctx)); if (bio && !JP.pseudo) { const con = content(d, el, api); if (con.length) add(group('Содержимое', con)); const wr = JP.wrap.panel(el); if (wr) add(group('Картинка в тексте', wr)); const fr = JP.groups.frame(ctx); if (fr) add(group('Кадр', fr)); const mk = JP.groups.mask(ctx); if (mk) add(group('Маска', mk)); const ins = JPInside.panel(el); if (ins.length) add(group('Внутри блока', ins)); }
    if (!bio) { const fr = JP.groups.frame(ctx), mk = JP.groups.mask(ctx); if (fr) add(group('Кадр', fr)); if (mk) add(group('Маска', mk)); }
    if (none) { box.scrollTop = top; return; }
    add([group('Раскладка', layoutSec(ctx), JP.pseudo && field({ l: 'Поворот', t: 'range', min: -180, max: 180, u: 'deg', p: 'rotate', stops: [-180, -90, -45, 0, 45, 90, 180] }, api), field({ l: 'Курсор', t: 'select', p: 'cursor', o: [['auto', 'обычный'], ['pointer', 'рука'], ['help', 'вопрос'], ['crosshair', 'крест'], ['none', 'скрыт']] }, api)), group('Текст', JP.groups.flow(ctx), TEXT.map(f => field(f, api))), (q => q && group('Картинка и цветокор', q))(JP.groups.tone(ctx)), (q => q && group('Иконка', q))(JP.groups.icon(ctx)),
      group('Заливка', field({ l: 'Цвет', t: 'color', p: 'background-color' }, api), JP.groups.fill(ctx), field({ l: 'Картинка', t: 'text', url: 1, p: 'background-image', ph: 'https://…', also: { 'background-size': 'cover', 'background-position': 'center' } }, { ...api, set: (f, v) => JP.keepGrad(ctx, () => api.set(f, v)) }), field({ l: 'Видимость', t: 'range', min: 0, max: 1, step: .05, u: '', p: 'opacity' }, api)),
      group('Рамка и углы', field({ l: 'Толщина', t: 'range', min: 0, max: 20, p: 'border-width', also: solid }, api), field({ l: 'Линия', t: 'select', p: 'border-style', o: [['none', 'нет'], ['solid', 'сплошная'], ['dashed', 'штрихи'], ['dotted', 'точки'], ['double', 'двойная'], ['ridge', 'объёмная']] }, api), field({ l: 'Цвет', t: 'color', p: 'border-color', also: solid }, api), radiusBox(ctx), group('Вырезы и формы', JP.groups.shape(ctx))),
      group('Стили слоя', JP.groups.style(ctx)),
      group('Состояния', JP.groups.state(ctx)), !JP.area && h('button', { class: 'btn full', style: 'margin:12px 0', onclick: () => JP.tab('motion') }, 'Эффекты и анимация: во вкладке «Движение»'), !JP.pseudo && !JP.state && [group('Открытие и закрытие', JP.groups.reveal(ctx))], !JP.pseudo && group('Прокрутка', JP.groups.scroll(ctx))]);
    if (Object.values(JP.S.visual).some(v => JP.derived(v, JP.peekBase(d)).some(([k]) => Object.keys(v[k]).some(p => !bio || !/^grid-(column|row)$/.test(p))))) add(h('button', { class: 'btn full', style: 'margin-top:16px', onclick: JP.act.reset }, 'Сбросить все правки элемента'));
    box.scrollTop = top;
  }
  /* Текст, ссылки, картинки и пункты списков */
  function content(d, el, api) {
    const con = [], setA = (n, a) => v => { JP.change(() => JP.editHtml(all => { v ? all[n].setAttribute(a, v) : all[n].removeAttribute(a); }), 'at' + n + a); }, fieldOf = (id, l, v, go) => { const t = h('input', { type: 'text', id, placeholder: 'https://…', value: v }); typed(t, () => go(t.value.trim())); return h('div', { class: 'field tall' }, h('label', { for: id }, l), t); };
    if (JP.isText(el)) { const t = h('textarea', { id: 'txt', 'aria-label': 'Текст' }); t.value = el.textContent.replace(/[ \t]*\n\s*/g, ' ').trim(); if (!el.children.length) { t.oninput = () => JP.change(() => JP.editHtml(all => { all[d.bio].textContent = t.value; }), 'tx' + d.bio); con.push(t); } else con.push(h('p', { class: 'hint' }, 'Внутри есть оформление: правьте текст двойным щелчком в превью.')); }
    if (el.localName === 'img') { const v = el.getAttribute('src') || ''; con.push(fieldOf('isrc', 'Ссылка на картинку', v.startsWith('data:') ? '' : v, setA(d.bio, 'src'))); }
    if (JP.area) con.push(...JP.area.shortcuts(h, el));
    const a = el.closest('a[data-jps]'); if (a) con.push(fieldOf('ahref', 'Куда ведёт ссылка', a.getAttribute('href') || '', setA(+a.dataset.jps, 'href')));
    con.push(...JPBots.settings(el), ...JPBlocks.settings(el));
    return con;
  }
  function rulesOf(el) {
    const rules = JPCss.parse(JP.S.css).rules.filter(r => { try { return JPCss.splitSel(r.selector).some(s => el.matches(JPCss.bare(s)) && JPCss.bare(s) !== '*'); } catch (e) { return false; } });
    return rules.length ? [h('h4', {}, 'Правила в вашем CSS'), rules.slice(0, 20).map(r => h('button', { class: 'rulelink', title: r.selector, onclick: () => JP.goto('css', r.line) }, `${JP.cssLine(r.line)}: ${r.selector.replace(/\s+/g, ' ')}`))] : [];
  }
  function drawGeo(geo, d) {
    geo.textContent = ''; const m = JP.moveOf(JP.elOf(d)), r = JP.pseudo ? JP.elOf(d).getBoundingClientRect() : JP.frameOf(JP.elOf(d)), num = (l, v, go) => { const i = h('input', { type: 'number', value: Math.round(v) }); typed(i, () => go(+i.value || 0)); const g = h('label', { class: 'gx' }, h('span', { title: 'Потяните, чтобы менять' }, l), i); scrub(g.firstChild, i, 1); return g; };
    const mv = (x, y) => { const c = JP.moveOf(JP.elOf(d)); JP.nudge((x ?? c[0]) - c[0], (y ?? c[1]) - c[1]); };
    const size = (p, v, u) => { JP.snap('sz' + p); JP.put(JP.targetSel(d), { [p]: v > 0 ? v + (u || 'px') : '', ['max-' + p]: v > 0 ? 'none' : '', ...(p === 'width' ? { 'min-width': v > 0 ? '0' : '' } : {}), 'box-sizing': 'border-box', ...(cs(JP.elOf(d)).display === 'inline' ? { display: 'inline-block' } : {}) }); JP.refresh(); };
    /* Ширина и высота: число и единица. «авто» убирает правку */
    const dim = (l, p, now) => {
      const el = () => JP.elOf(d), pse = JP.pseudo, at = JP.peekBase(d), q = JPUnits.read(((at && JP.S.visual[UI.scope][JP.compose(at, JP.state, pse)]) || {})[p]), L = JPUnits.list(p); let u = q && L.includes(q.u) ? q.u : 'px';
      const i = h('input', { type: 'number', step: 'any', value: u === 'px' ? Math.round(now) : q.n, 'aria-label': l }), put = () => size(p, +i.value || 0, u), sel = JPUnits.pick([...L, 'авто'], u, l, x => turn(x)); typed(i, put);
      const turn = (x, same) => { if (x === 'авто') { size(p, 0); return drawGeo(geo, d); } if (!same) i.value = JPUnits.to(el(), p, +i.value || 0, u, x, pse, true); u = x; sel.value = x; JPUnits.warn(el(), p, x, pse); put(); };
      i.addEventListener('keydown', e => { if (e.key === '%') { e.preventDefault(); turn('%', true); } });
      const g = h('label', { class: 'gx' }, h('span', { title: 'Потяните, чтобы менять' }, l), h('span', { class: 'uw' }, i, sel)); scrub(g.firstChild, i, () => /em$/.test(u) ? .1 : 1); return g;
    };
    if (!JP.pseudo) {
      const go = (a, sn) => { JP.snap(sn); JP.putTurn(d, a); JP.refresh(); }, by = q => { go(JP.turn(JP.elOf(d)) + q); drawGeo(geo, d); }, b = (l, q, t) => h('button', { class: 'mini turnb', title: l, 'aria-label': l, onclick: () => by(q) }, t);
      const f = field({ l: 'Поворот', t: 'range', min: -180, max: 180, u: '', p: 'rotate', stops: [-180, -90, -45, 0, 45, 90, 180] }, { get: () => JP.turn(JP.elOf(d)), isSet: () => { const o = JP.S.visual[UI.scope][JP.peekBase(d)]; return !JP.state && !!(o && o.rotate !== undefined); }, reset: () => { JP.snap(); JP.put(JP.targetSel(d), { rotate: '' }); JP.refresh(); }, set: (q, v) => go(+v || 0, 'rot') });
      f.querySelector('.ctl').append(b('Повернуть на 90° влево', -90, '↺'), b('Повернуть на 90° вправо', 90, '↻')); geo.append(f);
    }
    geo.prepend(h('div', { class: 'four xywh' }, num('X', m[0], v => mv(v)), num('Y', m[1], v => mv(null, v)), dim('Ш', 'width', r.w ?? r.width), dim('В', 'height', r.h ?? r.height)));
  }

  /* ---------- проблемы ---------- */
  const LV = { cut: 'Вырежет', error: 'Ошибка', risk: 'Проверьте', info: 'Подсказка', pic: 'Ссылка', good: 'Верно' };
  function drawIssues() {
    const L = JP.issues || [], n = k => L.filter(i => i.level === k).length, hd = $('#issuesHead'), ls = $('#issuesList');
    hd.textContent = ''; const cutN = n('cut') + n('error'), rk = n('risk'); hd.append('Проверка', cutN ? h('span', { class: 'badge bad' }, cutN) : rk ? h('span', { class: 'badge' }, rk) : '');
    const sum = k => L.reduce((s, i) => s + (i.level === k ? i.count || 1 : 0), 0), okN = sum('good'), picN = sum('pic'), chip = (c, t, k) => h('span', { class: 'badge ' + c, title: t, 'aria-label': `${JPLang.t(t)}: ${k}` }, k);
    if (okN) hd.append(chip('yes', 'Картинки из медиа Janitor', okN)); if (picN) hd.append(chip('ask', 'Картинки не из медиа Janitor', picN)); if (!cutN && !rk && !okN && !picN) hd.append(h('span', { class: 'badge ok' }, '✓'));
    /* Список собирается, только когда он на виду: ради номеров строк нужен весь готовый код */
    if (UI.dock !== 'check') { ls.textContent = ''; if (isCode()) gutter(); return; }
    ls.textContent = ''; const fixes = L.filter(i => i.fix);
    if (fixes.length > 1) ls.append(h('div', { class: 'issue' }, h('span', { class: 'ms' }, `Технические классы, у которых есть постоянная замена: ${fixes.length}. Замена переживёт обновления сайта, а нерабочие правила снова включатся.`), h('button', { class: 'btn small', onclick: () => fix(fixes) }, 'Заменить все')));
    if (!L.length) ls.append(h('p', { class: 'empty' }, 'Замечаний нет.' + (UI.strict ? '' : ' Строгая фильтрация выключена, поэтому запрещённое сайтом не отмечается.')));
    L.slice(0, 300).forEach(i => ls.append(h('div', { class: 'issue' }, h('span', { class: 'lv lv-' + i.level }, LV[i.level]), h('span', { class: 'ms' }, i.msg + (i.level === 'good' ? `: ${i.count}` : i.count > 1 ? ` (${i.count} мест)` : ''), i.note && h('small', { class: 'note', translate: 'no' }, i.note), i.fix ? ` → ${i.fix.to}` : ''), i.fix && h('button', { class: 'btn small', onclick: () => fix([i]) }, 'Заменить'), i.heal && h('button', { class: 'btn small', onclick: i.heal }, 'Исправить'), i.where === 'view' ? i.pick && h('button', { class: 'go', onclick: i.pick }, 'Показать') : h('button', { class: 'go', onclick: () => JP.goto(i.where, i.line) }, `${i.where.toUpperCase()}, строка ${i.where === 'css' ? JP.cssLine(i.line) : i.line}`))));
    if (isCode()) gutter();
  }
  function fix(list) { JP.change(S => list.forEach(i => { S.css = S.css.replace(new RegExp(i.fix.from.replace(/[.\\]/g, '\\$&') + '(?![\\w-])', 'g'), i.fix.to); })); JP.emit('state'); JP.toast('Заменено классов: ' + list.length); }
  /* ---------- верхняя панель и холст ---------- */
  const DEV = JP.area ? JP.area.DEV : [['Компьютер', 1440, 900], ['Большой', 1920, 1080], ['Широкий', 2560, 1320], ['Планшет', 820, 1180], ['Телефон', 390, 844]];
  const isDev = b => UI.auto ? b.dataset.w === 'auto' : +b.dataset.w === UI.w && +b.dataset.h === UI.h && (!JP.area || UI.w <= 768 || !!b.dataset.whole === !!UI.whole);
  /* «По окну»: ширину и высоту каждый раз считает JP.fit */
  const setAuto = () => { UI.auto = true; UI.scope = UI.scope === 'pc' ? 'pc' : 'base'; UI.zoom = 'fit'; JP.fit(); bar(); JP.save(); JP.emit('select'); };
  function setSize(w, hh, auto) { UI.auto = false; UI.w = Math.min(2560, Math.max(280, Math.round(w) || 1440)); UI.h = Math.min(2000, Math.max(400, Math.round(hh) || 900)); if (auto && !JP.area) UI.scope = UI.w <= 768 ? 'mobile' : UI.w <= 1024 ? 'tablet' : UI.scope === 'pc' ? 'pc' : 'base'; bar(); JP.fit(); JP.save(); JP.emit('select'); }
  $('#devices').append(h('button', { 'data-w': 'auto', title: 'Занимает всё свободное место, но не уже компьютера', onclick: () => { setAuto(); shutMenus(); } }, 'По окну'));
  DEV.forEach(([n, w, hh, whole]) => $('#devices').append(h('button', { 'data-w': w, 'data-h': hh, 'data-whole': whole ? '1' : null, onclick: () => { if (JP.area) UI.whole = whole; setSize(w, hh, true); shutMenus(); } }, h('span', {}, n), h('small', { translate: 'no' }, `${w}×${hh}`))));
  /* Полный набор шрифтов есть только у пришедших из профиля автора: в Bio можно посмотреть глазами того, кто пришёл из ленты */
  if (JP.area) { const c = h('input', { type: 'checkbox', id: 'guest' }); c.checked = !!UI.guest; c.onchange = () => { flush(); UI.guest = c.checked; JP.save(); JP.start(); shutMenus(); }; $('#openCompare').after(h('label', { class: 'check guest', title: 'Гость из ленты видит не все шрифты Janitor. С галочкой превью покажет запасные' }, c, ' Шрифты как у гостя из ленты')); }
  const sizeLabel = () => { const d = DEV.find(x => x[1] === UI.w && x[2] === UI.h && (!JP.area || UI.w <= 768 || !!x[3] === !!UI.whole)), t = UI.auto ? 'По окну' : d ? d[0] : 'Свой'; if ($('#sizeName').dataset.k !== t) { $('#sizeName').dataset.k = t; $('#sizeName').textContent = t; } $('#sizeNum').textContent = `${UI.w}×${UI.h}`; if (document.activeElement !== $('#vw')) $('#vw').value = UI.w; if (document.activeElement !== $('#vh')) $('#vh').value = UI.h; };
  JP.on('size', sizeLabel);
  const MENUS = [['#sizeBtn', '#sizeMenu'], ['#moreBtn', '#moreMenu']], shutMenus = but => MENUS.forEach(([b, m]) => { if (b === but) return; $(m).hidden = true; $(b).setAttribute('aria-expanded', false); });
  MENUS.forEach(([b, m]) => { $(b).onclick = () => { shutMenus(b); $(m).hidden = !$(m).hidden; $(b).setAttribute('aria-expanded', !$(m).hidden); }; });
  document.addEventListener('pointerdown', e => { const w = e.target.closest && e.target.closest('.split.menu'); shutMenus(w && MENUS.map(x => x[0]).find(b => w.contains($(b)))); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const q = MENUS.find(x => !$(x[1]).hidden); if (q) { shutMenus(); $(q[0]).focus(); e.stopPropagation(); } }, true);
  $('#moreMenu').addEventListener('click', () => shutMenus());
  function bar() {
    $$('#devices button').forEach(b => b.setAttribute('aria-pressed', isDev(b))); sizeLabel(); $$('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === UI.mode)); $$('#drags button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.drag === UI.drag); b.disabled = UI.mode !== 'edit'; });
    $('#overlay').classList.toggle('off', UI.mode !== 'edit'); JP.zoomSel(); $('#scope').value = UI.scope; $('#strict').checked = UI.strict; $('#optComments').checked = UI.comments; $('#optClean').checked = UI.clean; $('#optFlat').checked = UI.flat;
  }
  $$('#modes button').forEach(b => b.onclick = () => { UI.mode = b.dataset.mode; bar(); JP.refresh(); });
  const marks = () => $('#marksBtn').setAttribute('aria-pressed', !!UI.marks); $('#marksBtn').onclick = () => { UI.marks = !UI.marks; marks(); JP.save(); }; marks();
  $$('#drags button').forEach(b => b.onclick = () => { UI.drag = b.dataset.drag; bar(); JP.save(); });
  $('#scope').onchange = e => { UI.scope = e.target.value; /* на узком экране правок для компьютера не видно */ if (UI.scope === 'pc' && UI.w <= 1024) { setSize(1440, 900, true); JP.toast('Показываю компьютер: на этом экране такие правки не видны'); } JP.save(); JP.emit('redraw'); };
  $('#vw').onchange = $('#vh').onchange = () => setSize(+$('#vw').value, +$('#vh').value, true); $('#reload').onclick = () => { flush(); JP.reload(); JP.toast('Превью загружено заново'); }; $('#rotate').onclick = () => setSize(UI.h, UI.w, true);
  $('#zoom').onchange = e => { UI.zoom = e.target.value; JP.zoomSel(); JP.fit(); JP.save(); };
  $('#strict').onchange = e => { UI.strict = e.target.checked; JP.refresh(); };
  $('#optComments').onchange = e => { UI.comments = e.target.checked; JP.save(); later(); }; $('#optClean').onchange = e => { UI.clean = e.target.checked; JP.save(); later(); }; $('#optFlat').onchange = e => { UI.flat = e.target.checked; JP.save(); later(); };
  $('#lang').addEventListener('click', () => later());
  $('#undo').onclick = JP.undo; $('#redo').onclick = JP.redo; $('#newCanvas').onclick = () => JPShelf.canvas();
  const menu = v => { $('#copyMenu').hidden = !v; $('#copyMenuBtn').setAttribute('aria-expanded', v); };
  $('#copyMenuBtn').onclick = () => menu($('#copyMenu').hidden); document.addEventListener('pointerdown', e => { if (!e.target.closest('.split:not(.menu)')) menu(false); });
  const doCopy = async (part, what) => { flush(); const raw = JPNow.code(JP.exportCode(part), part, JP.S.html), text = !JP.area && part === 'css' ? tagged(raw) : raw, vars = UI.flat ? JPFlat.left(text) : 0; await copy(JP.area ? JP.area.code() : text); menu(false); JP.emit('codecopied'); if (JP.area) { const cut = (JP.issues || []).filter(i => i.level === 'cut').length; return JP.toast(window.JPBioCheck && JPBioCheck.found.length ? 'Код скопирован, но на другом экране Bio съедет. Нажмите «Исправить» над превью и скопируйте снова' : cut ? `Код скопирован. Сайт вырежет: ${cut}` : 'Код скопирован. Вставьте его в описание бота'); } const L = JPRules.lintHtml(JP.S.html).concat(JPRules.lintCss(JP.S.css, JP.doc)), cut = L.filter(i => i.level === 'cut').length, er = L.filter(i => i.level === 'error').length, alien = part === 'css' || !JP.picIssues ? 0 : JP.picIssues().reduce((s, i) => s + (i.level === 'pic' ? i.count : 0), 0); JP.toast(`${what} скопирован` + (cut ? `. ${UI.clean ? 'Убрано запрещённого' : 'Сайт вырежет'}: ${cut}` : '') + (er ? `. Ошибок в коде: ${er}` : '') + (alien ? `. ${JPLang.t('Картинок не из медиа Janitor:')} ${alien}` : '') + (vars ? `. Осталось var(): ${vars}` : '')); };
  $('#copyAll').onclick = () => doCopy('all', 'Готовый код'); $('#copyHtml').onclick = () => doCopy('html', 'HTML'); $('#copyCss').onclick = () => doCopy('css', 'CSS');
  $('#saveFile').onclick = () => { flush(); const a = h('a', { href: URL.createObjectURL(new Blob([JP.area ? JP.area.code() : JPNow.code(JP.exportCode())], { type: 'text/html' })), download: JP.area ? 'janitor-bot-bio.html' : 'janitor-profile.html' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); menu(false); };
  $('#resetAll').onclick = () => { JP.reset(); menu(false); JP.toast('Стартовый вид JanitorAI. Вернуть: Ctrl+Z'); };

  /* импорт */
  const open = t => { JP.importCode(t); JPParse.offer(); JP.toast('Код открыт. Тегов HTML: ' + JP.tpl(JP.S.html).content.querySelectorAll('*').length + ', строк CSS: ' + (JP.S.css ? JP.S.css.split('\n').length : 0)); };
  /* Сохранённая страница JanitorAI — это профиль для превью, а не код */
  const openFile = async f => { if (JP.area) return JPShelf.take([f]); const t = await JP.readFile(f); if (JP.me.isPage(f.name, t)) return JP.me.open([f]); if (JPGuard.ours(t)) return JPGuard.load(t); open(t); };
  const walk = async x => { if (x.isFile) return [await new Promise((ok, no) => x.file(ok, no))]; const r = x.createReader(), out = []; for (;;) { const L = await new Promise((ok, no) => r.readEntries(ok, no)); if (!L.length) return out; for (const q of L) out.push(...await walk(q)); } };
  $('#importFile').onchange = async e => { const f = e.target.files[0]; if (f) await openFile(f); e.target.value = ''; };
  document.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); document.addEventListener('drop', async e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); const L = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean); let F = [...e.dataTransfer.files]; if (L.some(x => x.isDirectory)) F = (await Promise.all(L.map(walk))).flat(); if (JP.area && F.length) return JPShelf.take(F); if (F.length > 1 || $('#meDlg[open]')) return JP.me.open(F); if (F[0]) openFile(F[0]); });

  /* сравнение экранов */
  const cmp = $('#compareDlg');
  /* Текст профиля, который не видно целиком: ушёл за экран, обрезан краем или торчит из своей плашки. Возвращает [[вид, элемент, текст]] */
  function strays(d, w) {
    const W = d.defaultView, root = d.querySelector('.profile-uc-background-flex') || d.body, out = [], T = d.createTreeWalker(root, 4), E = 5, css = new Map(), C = e => css.get(e) || (css.set(e, W.getComputedStyle(e)), css.get(e)), clear = c => /^rgba\(.*, 0\)$|^transparent$/.test(c);
    const beyond = (r, b) => Math.max(b.left - r.left, r.right - b.right, b.top - r.top, r.bottom - b.bottom);
    /* Угол текста попал за скруглённый угол блока */
    const round = (r, b, c) => {
     const px = (v, s) => v.endsWith('%') ? parseFloat(v) / 100 * s : parseFloat(v) || 0, A = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => { const p = c[`border${k}Radius`].split(' '); return [px(p[0], b.width), px(p[1] || p[0], b.height)]; }), f = Math.min(1, b.width / (A[0][0] + A[1][0] || 1), b.width / (A[2][0] + A[3][0] || 1), b.height / (A[0][1] + A[3][1] || 1), b.height / (A[1][1] + A[2][1] || 1));
     return A.some(([a, q], i) => {
      a *= f; q *= f; if (a < 12 || q < 12) return false;
      const L = i === 0 || i === 3, U = i < 2, x = L ? b.left + a - r.left : r.right - (b.right - a), y = U ? b.top + q - r.top : r.bottom - (b.bottom - q); return x > 0 && y > 0 && Math.hypot(x / a, y / q) > 1 + 4 / Math.min(a, q);
     });
    };
    while (T.nextNode()) {
      const n = T.currentNode, me = n.parentElement, txt = n.data.trim(); if (!txt || /^(style|script|title)$/i.test(me.localName) || !me.getClientRects().length || me.checkVisibility && !me.checkVisibility()) continue;
      const g = d.createRange(); g.selectNodeContents(n); const R = [...g.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!R.length) continue;
      let kind = '', free = false, skip = false;
      for (let e = me; e && e !== d.body; e = e.parentElement) {
        const c = C(e); if (c.visibility !== 'visible' || +c.opacity < .05 || c.animationName !== 'none' || c.textOverflow === 'ellipsis' || c.webkitLineClamp !== 'none') { skip = true; break; }
        const b = e.getBoundingClientRect(), ox = c.overflowX, oy = c.overflowY, cut = ox !== 'visible' || oy !== 'visible';
        if (cut && (b.width < 6 || b.height < 6)) { skip = true; break; }
        if (!kind && c.display !== 'inline' && b.width && b.height) {
          if (/auto|scroll/.test(ox + oy)) { free = true; break; }
          const over = R.some(r => beyond(r, b) > E), bend = R.some(r => round(r, b, c)), plate = !clear(c.backgroundColor) || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' && !clear(c.borderTopColor);
          if (cut && (over || bend)) kind = 'cut'; else if (plate && !free && (over || bend)) kind = 'out';
        }
        /* Дальше блок стоит сам по себе: из чужой плашки он может выходить нарочно */
        if (c.position === 'absolute' || c.position === 'fixed') free = true;
      }
      if (skip) continue; if (!kind && R.some(r => r.right > w + E || r.left < -E)) kind = 'off'; if (kind) out.push([kind, me, txt]);
    }
    return out;
  }
  function check(d, w) {
    const W = d.defaultView, out = [], over = d.documentElement.scrollWidth - w;
    if (over > 2) { const L = [...d.body.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 2 && W.getComputedStyle(e).position !== 'fixed'; }), wide = L.filter(e => !L.some(x => x !== e && e.contains(x))).slice(0, 3).map(e => JPSite.NAMES[[...e.classList].find(c => JPSite.NAMES[c])] || JP.blockName(e)); out.push(`Страница шире экрана на ${over} px: появится горизонтальная прокрутка. Выпирает: ${[...new Set(wide)].join(', ') || 'не определено'}`); }
    const small = [...d.querySelectorAll('#jp-bio *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.offsetWidth && parseFloat(W.getComputedStyle(e).fontSize) < 11 && parseFloat(W.getComputedStyle(e).fontSize) > 0).length; if (small) out.push(`Мелкий текст в Bio (меньше 11 px): элементов ${small}`);
    const c = d.querySelector('.pp-cc-wrapper'); if (c && c.offsetWidth && W.getComputedStyle(c).display !== 'none' && c.offsetWidth < 120) out.push(`Карточки ботов слишком узкие: ${c.offsetWidth} px`);
    const q = s => { const e = d.querySelector(s), r = e && e.getBoundingClientRect(); return r && r.width && r.height ? r : null; }, A = q('.profile-uc-background-flex'), B = q('.pp-cc-list-container');
    if (A && B && Math.min(A.right, B.right) - Math.max(A.left, B.left) > 8 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 8) out.push('Блок профиля и карточки ботов накрывают друг друга');
    const lost = [A && A.left < -2 && 'Блок профиля', B && B.left < -2 && 'Карточки ботов'].filter(Boolean); if (lost.length) out.push('Уходит за левый край: ' + lost.join(', '));
    /* Блок Bio, который торчит за край, даже если страница его просто обрезает. Листаемое, украшения и движение не в счёт */
    const wide = over > 2 ? [] : [...d.querySelectorAll('#jp-bio *')].filter(e => {
      const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 6 || r.right < w + 6 || r.left >= w || e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      for (let q = e; q && q !== d.body; q = q.parentElement) { const c = W.getComputedStyle(q); if (/absolute|fixed/.test(c.position) || c.animationName !== 'none' || q !== e && (/auto|scroll/.test(c.overflowX) || c.overflowX !== 'visible' && q.getBoundingClientRect().right <= w + 5 && q.closest('#jp-bio') && q.id !== 'jp-bio')) return false; } return true;
    }); if (wide.length) out.push('Блок уходит за правый край: ' + [...new Set(wide.filter(e => !wide.some(x => x !== e && x.contains(e))).map(e => JPLang.t(JP.blockName(e))))].slice(0, 3).join(', '));
    const S = strays(d, w), say = L => [...new Set(L.map(x => `«${x[2].replace(/\s+/g, ' ').slice(0, 28)}»`))]; [['off', 'Текст уходит за экран: '], ['cut', 'Текст обрезан: '], ['out', 'Текст вылезает из блока: ']].forEach(([k, t]) => { const L = say(S.filter(x => x[0] === k)); if (L.length) out.push(t + L.slice(0, 3).join(', ') + (L.length > 3 ? ` +${L.length - 3}` : '')); });
    S.forEach(x => { x[1].style.outline = '3px dashed #ff4d4d'; x[1].style.outlineOffset = '2px'; x[1].setAttribute('data-jp-bad', ''); }); return out;
  }
  JP.phoneCheck = check;
  /* Планшет и телефон ведут себя как с пальцем: страницу тянут, наведения нет, нажатый элемент остаётся «наведённым», как на телефоне */
  function finger(f, z, outer) {
    const d = f.contentDocument, W = d.defaultView; let p = null, v = 0, fly = 0;
    const st = d.createElement('style'); st.textContent = `html,html *{cursor:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><circle cx='16' cy='16' r='13' fill='#fff' fill-opacity='.45' stroke='#222' stroke-opacity='.7' stroke-width='2'/></svg>`)}") 16 16,pointer!important;-webkit-user-select:none!important;user-select:none!important;-webkit-user-drag:none}html{scrollbar-width:none}html::-webkit-scrollbar{display:none}`; d.head.append(st);
    const can = (e, ax) => { const c = W.getComputedStyle(e); return /auto|scroll/.test(ax ? c.overflowY : c.overflowX) && (ax ? e.scrollHeight > e.clientHeight + 1 : e.scrollWidth > e.clientWidth + 1); };
    const host = (e, ax) => { for (; e && e !== d.body && e !== d.documentElement; e = e.parentElement) if (can(e, ax)) return e; return null; };
    /* Сначала листается список под пальцем, на его краю — страница, а когда она показана целиком, — само окно сравнения */
    const push = (dx, dy) => { if (p.ax) { const e = p.el, was = e ? e.scrollTop : 0; if (e) e.scrollTop -= dy; if (!e || e.scrollTop === was) { const y = W.scrollY; W.scrollBy(0, -dy); if (W.scrollY === y && UI.cmpAll) outer.scrollTop -= dy * z; } } else if (p.el) p.el.scrollLeft -= dx; };
    d.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(fly); p = { x: e.screenX, y: e.screenY, X: e.screenX, Y: e.screenY, t: e.target, on: false }; v = 0; });
    d.addEventListener('pointermove', e => {
      if (!p || !e.buttons) return; const dx = (e.screenX - p.x) / z, dy = (e.screenY - p.y) / z; if (!p.on) { if (Math.hypot(e.screenX - p.X, e.screenY - p.Y) < 6) return; p.on = true; p.ax = Math.abs(dy) >= Math.abs(dx) ? 1 : 0; p.el = host(p.t, p.ax); try { d.documentElement.setPointerCapture(e.pointerId); } catch (x) { /* без захвата */ } }
      p.x = e.screenX; p.y = e.screenY; v = p.ax ? dy : dx; push(dx, dy); e.preventDefault();
    });
    const up = () => { if (!p) return; const q = p; if (!q.on) { d.querySelectorAll('.jp-tap').forEach(e => e.classList.remove('jp-tap')); for (let e = q.t; e && e.classList; e = e.parentElement) e.classList.add('jp-tap'); p = null; return; } q.done = true; const go = () => { if (Math.abs(v) < .6 || p !== q || !f.isConnected) { if (p === q) p = null; return; } v = Math.max(-45, Math.min(45, v * .92)); push(v, v); fly = requestAnimationFrame(go); }; fly = requestAnimationFrame(go); d.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }); };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', () => { p = null; }); d.addEventListener('dragstart', e => e.preventDefault());
  }
  let cmpRun = 0, screens = [], foldAt = -1; if (UI.cmpSync === undefined) UI.cmpSync = true;
  /* Кнопки над экранами: открыть одно и то же сразу везде */
  function cmpBar() {
    const bar = $('#cmpBar'), A = screens.filter(Boolean), one = A[0]; bar.textContent = ''; if (!one) return; const now = one.now(), tabs = [...one.d.querySelectorAll('[data-jp-tab]')], folds = one.folds(), go = f => () => { A.forEach(f); A.forEach(s => s.look()); cmpBar(); };
    const b = (t, on, f, title) => h('button', { class: 'btn small', 'aria-pressed': String(!!on), title, onclick: f }, t), c = h('input', { type: 'checkbox', checked: UI.cmpSync }); c.onchange = () => { UI.cmpSync = c.checked; JP.save(); };
    bar.append(!JP.area || folds.length ? h('span', { class: 'hint' }, 'Открыть:') : '', ...(JP.area ? [] : JP.WINDOWS).map(([k, n]) => b(n, now === k, go(s => s.open(k, now !== k)))), ...(tabs[1] ? [b('Вкладка Scripts', one.tabNow() === 1, go(s => { s.shut(); s.tab(one.d === s.d ? (one.tabNow() === 1 ? 0 : 1) : one.tabNow()); }))] : []));
    if (folds.length) bar.append(b('Скрытое в Bio' + (foldAt < 0 ? '' : ` ${foldAt + 1}/${folds.length}`), foldAt >= 0, () => { const was = foldAt; foldAt = (foldAt + 1) % folds.length; if (folds[foldAt].open && was < 0 && folds.length > 1) foldAt++; go(s => s.fold(foldAt, was))(); }, 'По очереди открывает вкладки, списки и окна вашего Bio'));
    bar.append(h('span', { class: 'grow' }), h('label', { class: 'check' }, c, ' Нажимать сразу на всех экранах'));
  }
  function drawCompare() {
    const box = $('#compare'), run = ++cmpRun, all = !!UI.cmpAll, H = Math.max(300, box.clientHeight - 108), tiny = JP.area && JP.area.tiny(), zk = Math.max(1, Math.min(1.45, H / 520)), WW = box.clientWidth - (all ? 58 : 47) - (tiny ? tiny.w * zk + 22 : 0); box.textContent = ''; box.classList.toggle('all', all); screens = []; foldAt = -1;
    $$('#cmpMode button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === 'all') === all));
    /* Высоту делят поровну, а оставшуюся ширину забирает компьютер: пустого места рядом не остаётся */
    let zp = Math.min(.9, H / 844), zt = JP.area ? 0 : Math.min(.8, H / 1180 * 1.12); const DW = JP.area ? 1458 * 1.7 : 1440, zc = Math.max(.34, Math.min(1.1, (WW - 390 * zp - 820 * zt) / DW)), q = Math.max(.55, Math.min(1.4, (WW - DW * zc) / (390 * zp + 820 * zt))); zp *= q; zt *= q;
    (JP.area ? JP.area.sheets.map(([n, w]) => [n, w, w > 2000 ? zc * 1458 * .7 / w : w > 768 ? zc : zp]) : [['Компьютер', 1440, zc], ['Планшет', 820, zt], ['Телефон', 390, zp]]).forEach(([n, w, z], i) => {
      const hh = Math.round(H / z), win = h('div', { class: 'win', style: `width:${w * z}px;height:${H}px` }), f = h('iframe', { sandbox: 'allow-same-origin', title: n, style: `width:${w}px;height:${hh}px;transform:scale(${z})` }), res = h('div', {}), touch = JP.area ? w <= 768 : i > 0; let doc = JP.area ? JP.area.sheet(w) : JPSite.doc(JP.bioHtml(), JP.buildCss({ clean: UI.strict }), UI.cards, UI.plus);
      if (touch) doc = doc.replace(/\(\s*hover\s*:\s*none\s*\)/g, '(min-width:0)').replace(/\(\s*hover\s*:\s*hover\s*\)/g, '(max-width:0)').replace(/:hover\b/g, '.jp-tap'); f.srcdoc = doc;
      f.onload = () => {
        const d = f.contentDocument; if (!d) return; if (JP.area) JP.area.dress(d, w); JP.fonts(d); d.addEventListener('submit', e => e.preventDefault()); if (touch) finger(f, z, box); if (run !== cmpRun) return;
        let lt; const look = () => { clearTimeout(lt); lt = setTimeout(verdict, 450); if (all) { const p = d.querySelector('[data-jp-pop]:not([hidden])'), q = p && (p.querySelector('.chakra-modal__content') || p.firstElementChild || p); if (q) q.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
        const verdict = () => { if (run !== cmpRun || !f.contentDocument) return; d.querySelectorAll('[data-jp-bad]').forEach(e => { e.style.outline = e.style.outlineOffset = ''; e.removeAttribute('data-jp-bad'); }); const L = JP.area ? JP.area.judge(d, w) : check(d, d.documentElement.clientWidth || w); res.textContent = ''; res.append(L.length ? h('ul', { class: 'lv-risk' }, L.map(t => h('li', {}, t))) : h('p', { class: 'good' }, 'Всё помещается.')); };
        screens[i] = Object.assign(JPLive.wire(d, () => { look(); cmpBar(); }, n => { if (UI.cmpSync) screens.forEach(s => { if (s && s.d !== d) s.again(n); }); }), { look }); cmpBar();
        setTimeout(() => { if (run !== cmpRun || !f.contentDocument) return; verdict(); if (all) { const full = Math.min(9000, Math.max(hh, d.documentElement.scrollHeight)); f.style.height = full + 'px'; win.style.height = full * z + 'px'; } }, 500);
      };
      win.append(f); box.append(h('div', { class: 'cmp', style: `width:${w * z + 2}px` }, h('h3', {}, `${n}, ${w} px`), res, win));
    });
    if (!tiny) return; const w = tiny.w, win = h('div', { class: 'win', style: `width:${w * zk}px;height:${H}px` }), f = h('iframe', { sandbox: 'allow-same-origin', title: 'Карточка в ленте', style: `width:${w}px;height:${Math.round(H / zk)}px;transform:scale(${zk})` });
    f.onload = () => { const d = f.contentDocument; if (!d) return; const i = d.querySelector('.pp-cc-avatar'); if (i && tiny.spare) i.onerror = () => { i.onerror = null; i.src = tiny.spare; }; d.addEventListener('click', e => e.preventDefault()); if (all) { const full = Math.ceil(d.querySelector('.pp-cc-wrapper').getBoundingClientRect().height) + 28; f.style.height = full + 'px'; win.style.height = full * zk + 'px'; } }; f.srcdoc = tiny.doc;
    win.append(f); box.append(h('div', { class: 'cmp feedcol', style: `width:${w * zk + 2}px` }, h('h3', {}, 'Карточка в ленте'), h('div', {}, tiny.good ? h('p', { class: 'good' }, tiny.say) : h('ul', { class: 'lv-risk' }, h('li', {}, tiny.say))), win));
  }
  $$('#cmpMode button').forEach(b => b.onclick = () => { UI.cmpAll = b.dataset.m === 'all'; JP.save(); drawCompare(); });
  let cmpT; window.addEventListener('resize', () => { if (!cmp.open) return; clearTimeout(cmpT); cmpT = setTimeout(() => cmp.open && drawCompare(), 250); });
  $('#openCompare').onclick = () => { shutMenus(); flush(); cmp.showModal(); drawCompare(); }; $('#compareClose').onclick = () => cmp.close(); cmp.addEventListener('close', () => { if (!cmp.open) { cmpRun++; screens = []; $('#compare').textContent = ''; } });
  $('#mobileFix').onclick = () => {
    JP.change(S => { const m = S.visual.mobile, R = { '.profile-page-flex': { 'flex-direction': 'column', 'align-items': 'stretch', 'flex-wrap': 'nowrap' }, '.profile-uc-background-flex': { position: 'relative', top: 'auto', width: '100%', 'min-width': '0', 'max-width': 'none' }, '.profile-page-container-flex-box': { width: '100%', 'min-width': '0' }, '.profile-about-me > *': { 'max-width': '100%', 'box-sizing': 'border-box' }, '.profile-about-me img': { 'max-width': '100%' }, '.pp-cc-list-container': { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', gap: '10px' }, '.pp-cc-name': { 'font-size': '14px' } }; Object.entries(R).forEach(([s, o]) => { m[s] = { ...o, ...m[s] }; }); });
    drawCompare(); JP.toast('Добавлены правила для экранов до 768 px. Отменить: Ctrl+Z');
  };

  /* ---------- разделы и перерисовка ---------- */
  const DRAW = { banner: drawBanner, card: JP.drawCard, tags: JP.drawTags, words: drawWords, colors: JP.drawColors, motion: JP.drawMotion, page: drawPage, demo: JP.area ? JP.area.drawBot : drawDemo, win: drawWin, layers: drawLayers, pics: () => JP.drawPics && JP.drawPics(), texts: () => JP.drawTexts && JP.drawTexts(), learn: () => JP.drawLessons && JP.drawLessons(), ready: () => window.JPPresets && JPPresets.draw(), ...(window.JPBioStyle ? { style: () => JPBioStyle.draw() } : {}) }, TITLE = { ready: 'Шаблоны и пресеты', style: 'Стиль', banner: 'Bio', pics: 'Картинки', texts: 'Тексты', card: 'Карточки ботов', tags: 'Теги', words: 'Подписи сайта', colors: 'Цвета', motion: 'Движение', page: 'Страница', demo: JP.area ? 'Бот' : 'Заглушка', win: 'Окна сайта', layers: 'Все слои', learn: 'Уроки' };
  function tab(t) { UI.tab = DRAW[t] ? t : 'banner'; UI.left = true; side(); JP.doc && JP.doc.documentElement.classList.toggle('jp-live', UI.tab === 'motion' && !JP.still); calm($('#pane-' + UI.tab), DRAW[UI.tab]); $('#pane-' + UI.tab).scrollTop = 0; JP.save(); }
  function side() { $$('#rail button').forEach(b => b.setAttribute('aria-pressed', UI.left && b.dataset.tab === UI.tab)); $$('.pane').forEach(p => p.hidden = p.id !== 'pane-' + UI.tab); $('#leftTitle').textContent = TITLE[UI.tab]; $('#work').classList.toggle('noleft', !UI.left); if (window.JPPresets) JPPresets.side(); if (window.JPShelf && !(UI.left && UI.tab === 'ready')) JPShelf.rest(); JP.fit(); }
  JP.drawPane = k => calm($('#pane-' + k), DRAW[k]);
  JP.tab = tab; $$('#rail button').forEach(b => b.onclick = () => { if (UI.left && UI.tab === b.dataset.tab) { UI.left = false; side(); JP.save(); } else tab(b.dataset.tab); }); $('#leftClose').onclick = () => { UI.left = false; side(); JP.save(); };
  /* Пока панель собирается, браузер не раскладывает её после каждой строки: выбор элемента отзывается вдвое быстрее */
  const calm = (box, go) => { const y = box.scrollTop; box.style.contentVisibility = 'hidden'; try { go(); } finally { box.style.contentVisibility = ''; } box.scrollTop = y; };
  const left = () => { if (!UI.left) return; const p = $('#pane-' + UI.tab), y = JP.paneY(p); calm(p, DRAW[UI.tab]); p.scrollTop = y(); }, insp = () => calm($('#inspector'), drawInsp);
  JP.drawInsp = insp; JP.on('select', () => { insp(); left(); if (UI.dock === 'el') drawElCode(); }); JP.on('redraw', () => { insp(); left(); if (UI.dock === 'el') drawElCode(); }); JP.on('state', () => { bar(); insp(); left(); drawDock(); }); JP.on('issues', drawIssues);
  /* Код меняют руками: панели слева и справа сразу показывают новую вложенность */
  let typing; JP.on('change', () => { if (document.activeElement !== code) return; clearTimeout(typing); typing = setTimeout(() => { if (document.activeElement === code) JP.emit('redraw'); }, 150); });
  JP.on('radius', () => radSync && radSync());
  JP.on('geom', () => { radSync && radSync(); const g = $('#geo'); if (g && !g.contains(document.activeElement) && JP.sel.length === 1 && JP.elOf(JP.sel[0])) drawGeo(g, JP.sel[0]); });
  /* Ползунки и код показывают одно и то же: что правят слева, обновляется справа, и наоборот */
  let two; JP.on('change', () => {
    const f = document.activeElement; if (isAll() || UI.dock === 'css') later(); else if (isCode() && f !== code) { show(); gutter(); }
    if (elc && UI.dock === 'el' && JP.sel.length === 1 && JP.elOf(JP.sel[0])) { if (f !== elc.t) elc.set(); else { clearTimeout(two); two = setTimeout(drawInsp, 300); } }
  });
  /* Ctrl+Z в поле: пока в нём есть что отменять, это делает браузер. Дальше, и если поле уже обновила песочница, отменяется шаг профиля */
  const EDS = new WeakMap(), isEd = t => t === code || !!elc && t === elc.t; let moves = 0; JP.on('change', () => { moves++; });
  document.addEventListener('beforeinput', e => { const t = e.target, o = EDS.get(t); if (t.matches && t.matches('textarea,input') && (!o || o.last !== t.value)) EDS.set(t, { base: t.value, last: t.value, redo: 0, at: moves }); }, true);
  document.addEventListener('input', e => { const t = e.target, o = EDS.get(t), k = e.inputType || ''; if (!o) return; o.last = t.value; back = k === 'historyUndo'; o.redo = back ? 1 : k === 'historyRedo' ? o.redo : 0; }, true);
  const native = (t, redo) => { const o = EDS.get(t); if (t.closest('[data-bot]')) return false; /* поля бота отменяет общая история */ if (!t.closest('#dock,#inspector') || t.id === 'findIn') return true; if (!o || o.last !== t.value) return false; if (!isEd(t) && o.at !== moves) return false; return redo ? !!o.redo : t.value !== o.base; };
  /* Профиль отменён, пока курсор в коде: текст обновляется, курсор остаётся у места правки */
  const step = (t, redo) => { const c = t === code, el = !c && !!elc && t === elc.t, was = c || el ? t.value : ''; if (c) { flush(); trouble = ''; dirty = false; } else if (el) t.onblur(); redo ? JP.redo() : JP.undo(); if (!c && !el) return; if (c) { show(); did = null; last0 = Z0 = JSON.stringify(JP.S); gutter(); note(); } const n = c ? code : elc && elc.t; if (!n) return; if (document.activeElement !== n) n.focus({ preventScroll: true }); const v = n.value; let a = 0, z = 0; while (a < v.length && v[a] === was[a]) a++; while (z < v.length - a && z < was.length - a && v[v.length - 1 - z] === was[was.length - 1 - z]) z++; if (v !== was) n.setSelectionRange(v.length - z, v.length - z); };
  document.addEventListener('keydown', JP.undoKey = e => {
    if (!(e.ctrlKey || e.metaKey) || e.code !== 'KeyZ' && e.code !== 'KeyY') return; const t = e.target, redo = e.code === 'KeyY' || e.shiftKey; if (t.isContentEditable || document.querySelector('dialog[open]')) return;
    const text = t.matches && t.matches('textarea,input[type=text],input[type=number]'); if (text && native(t, redo)) return; e.preventDefault(); if (text) step(t, redo); else redo ? JP.redo() : JP.undo();
  });
  /* Delete работает, где бы ни был фокус, кроме полей с текстом */
  /* Delete удаляет выделенные блоки Bio, где бы ни был фокус, кроме полей с текстом. Код клавиши нужен для раскладок и цифрового блока */
  const isDel = e => e.key === 'Delete' || e.code === 'Delete' || e.key === 'Backspace' || e.code === 'NumpadDecimal';
  JP.delKey = e => {
    if (!isDel(e) || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog:modal')) return;
    const t = e.target; if (t.isContentEditable || t.closest && t.closest('textarea,input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]),[contenteditable],.tile')) return;
    if (!JP.sel.length) { if (e.key === 'Delete') JP.toast('Сначала выделите блок'); return; }
    e.preventDefault(); e.stopPropagation(); JP.act.del(null, true); $('#overlay').focus({ preventScroll: true });
  };
  /* Ловим раньше всех. Если нажатие забрала программа вокруг страницы, удаляем по отпусканию клавиши */
  let down = false; addEventListener('keydown', e => { if (isDel(e)) down = true; JP.delKey(e); }, true);
  addEventListener('keyup', e => { if (!isDel(e)) return; const was = down; down = false; if (was) return; const t = e.target.closest && e.target.closest('.tile'); if (t) t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', code: 'Delete', bubbles: true, cancelable: true })); else JP.delKey(e); down = false; }, true);
  addEventListener('blur', () => { down = false; });
  bar(); side(); drawInsp(); drawDock(); drawIssues(); JP.start();
})();
