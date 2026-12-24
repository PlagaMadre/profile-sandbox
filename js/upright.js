/* «Направление» в группе «Текст»: строка обычная, буквы столбиком или строка, повёрнутая набок.
   Держится на writing-mode и text-orientation, поэтому блок сам становится узким и высоким, а соседи отодвигаются. */
(function () {
  const { UI } = JP, INLINE = /^(b|i|u|s|em|strong|span|br|small|mark|a|font|code|sup|sub)$/, UP = '180deg';
  const PIC = { flat: '<path d="M3 12h15M14 8l4 4-4 4"/>', stack: '<text x="12" y="7.5">A</text><text x="12" y="15">B</text><text x="12" y="22.5">C</text>', down: '<text transform="translate(8.500 12) rotate(90)">Abc</text>', up: '<text transform="translate(15.500 12) rotate(-90)">Abc</text>' };
  const LIST = [['flat', 'Обычная строка'], ['stack', 'Буквы столбиком'], ['down', 'Набок, сверху вниз'], ['up', 'Набок, снизу вверх']];
  const icon = k => { const s = JP.ui.h('span', { class: 'flowi', 'aria-hidden': 'true', translate: 'no' }); s.innerHTML = `<svg viewBox="0 0 24 24">${PIC[k]}</svg>`; return s; };
  /* Имя бота, поставленное вертикально, занимает полосу вдоль левого края картинки: в своей строке над ней оно растянуло бы карточку.
     В сетке карточки имя переезжает на ряды картинки. Что было у строки имени раньше, помнит --jp-spot */
  const NAME = '.pp-cc-name', C = JP.cardGrid, STRIP = { padding: '8px 5px', width: 'fit-content', display: 'flex', margin: '0' }, OVER = { position: 'absolute', top: '0', left: '0', right: 'auto', bottom: '0', height: 'auto', 'z-index': '2', ...STRIP }, CELL = { 'align-self': 'start', height: '0', 'min-height': '100%', 'justify-self': 'start', 'z-index': '1', ...STRIP };
  const rows = sel => { const P = JPFx.P, row = sel.includes(NAME) ? sel.replace(NAME, P.name) : P.name; return [row, row.replace(P.name, P.link)]; };
  const saved = v => { try { return JSON.parse(decodeURIComponent(v.slice(1, -1))); } catch (e) { return {}; } };
  /* На всех экранах имя вертикальное, а на этом обычное: строка имени возвращается на своё место */
  const REST = { position: 'relative', top: 'auto', left: 'auto', right: 'auto', bottom: 'auto', height: 'auto', 'min-height': '0', 'align-self': 'auto', 'justify-self': 'auto', 'z-index': '1', padding: '8px', width: 'auto', display: 'block', margin: '0' };
  const wide = row => UI.scope !== 'base' && (JP.S.visual.base[row] || {})['--jp-spot'];
  function rest(sel) {
    const [row] = rows(sel), all = wide(row); undress(sel); if (!all) return; const was = saved(all), D = JP.S.visual.base[row].position === 'absolute' ? OVER : CELL;
    JP.put(row, { ...Object.fromEntries(Object.keys(D).map(p => [p, was[p] || REST[p]])), 'background-color': was['background-color'] || 'transparent', ...(was['grid-row'] ? { 'grid-row': was['grid-row'], 'grid-column': was['grid-column'] } : {}), '--jp-spot': '"flat"' });
  }
  function undress(sel) {
    const [row, link] = rows(sel), m = JP.S.visual[UI.scope], own = m[row] || {}, mark = own['--jp-spot']; if (mark === undefined) return; const was = saved(mark), D = own.position === 'absolute' ? OVER : CELL;
    JP.put(row, Object.fromEntries(Object.keys(own).filter(p => p in D || mark === '"flat"' && p in REST || /^(--jp-spot|background-color|grid-column|grid-row)$/.test(p)).map(p => [p, was[p] || '']))); if ((m[link] || {}).position === 'relative') JP.put(link, { position: '' }); JP.put(sel, { 'align-self': '' });
  }
  function dress(sel, el) {
    const [row, link] = rows(sel); if (((JP.S.visual[UI.scope][row] || {})['--jp-spot'] || '') === '"flat"') undress(sel); const own = { ...(JP.S.visual[UI.scope][row] || {}) }; if (own['--jp-spot'] !== undefined || wide(row)) return;
    const lab = JPFlat.read(JP.doc.defaultView.getComputedStyle(el).color), light = !lab || JPFlat.lab(lab)[0] > .55, grid = C.on(el.closest('.pp-cc-wrapper')), o = { ...(grid ? CELL : OVER), 'background-color': light ? 'rgba(12, 11, 16, .62)' : 'rgba(255, 255, 255, .76)' };
    if (grid) { const p = C.items().find(i => i.k === 'pic'); if (p && !p.off) { o['grid-column'] = `${p.c} / span ${p.w}`; o['grid-row'] = `${p.r} / span ${p.h}`; } } else JP.put(link, { position: 'relative' });
    o['--jp-spot'] = '"' + encodeURIComponent(JSON.stringify(Object.fromEntries(Object.keys(o).filter(p => own[p] !== undefined).map(p => [p, own[p]])))) + '"'; JP.put(row, o); JP.put(sel, { 'align-self': 'stretch' });
  }
  /* Сменили раскладку карточки, а имя стоит вертикально: оно переезжает на новое место картинки */
  ['lay', 'site'].forEach(f => { const go = C[f]; C[f] = (...a) => {
    const sel = JP.cardSel(NAME), up = (JP.S.visual[UI.scope][rows(sel)[0]] || {})['--jp-spot'] !== undefined; if (!up) return go(...a);
    JP.snap(); JP.hold(() => { undress(sel); go(...a); JP.render(); const el = JP.doc.querySelector(sel); if (el) dress(sel, el); }); JP.refresh(); JP.emit('redraw');
  }; });
  JP.groups.flow = c => {
    const { el, d, field, peek } = c; if (JP.pseudo || !el.textContent.trim() || ![...el.querySelectorAll('*')].every(x => INLINE.test(x.localName))) return null;
    const own = () => (peek() && JP.S.visual[UI.scope][peek()]) || {}, now = () => { const s0 = JP.doc.defaultView.getComputedStyle(el), o = own(), s = { writingMode: o['writing-mode'] || s0.writingMode, textOrientation: o['text-orientation'] || (o['writing-mode'] ? 'mixed' : s0.textOrientation), rotate: o.rotate || (UI.scope === 'base' ? s0.rotate : (JP.S.visual.base[peek()] || {}).rotate || 'none') }; return !/^vertical/.test(s.writingMode) ? 'flat' : s.textOrientation === 'upright' ? 'stack' : s.rotate === UP ? 'up' : 'down'; };
    const set = k => {
      const was = now(), o = own(), all = UI.scope === 'base', S = JP.doc.defaultView.getComputedStyle(el); JP.snap();
      const v = k === 'flat' ? (all ? { 'writing-mode': '', 'text-orientation': '' } : { 'writing-mode': 'horizontal-tb', 'text-orientation': 'mixed' }) : { 'writing-mode': k === 'stack' ? 'vertical-lr' : 'vertical-rl', 'text-orientation': k === 'stack' ? 'upright' : all ? '' : 'mixed' };
      if (k === 'up') v.rotate = UP; else if (was === 'up') v.rotate = all ? '' : 'none';
      /* Без своей ширины блок растянулся бы на всю колонку, а текст прижался бы к краю */
      if (k !== 'flat') { if (!o.width || o.width === 'auto') v.width = 'fit-content'; } else if (o.width === 'fit-content') v.width = ''; if (k === 'flat' && !all && S.width && was !== 'flat' && !v.width) v.width = 'auto';
      const sel = JP.targetSel(d); JP.put(sel, v); if (el.matches(NAME) && !JP.state) k === 'flat' ? rest(sel) : dress(sel, el);
      /* У кнопок и вкладок сайта высота задана жёстко, стоячая строка в неё не поместится */
      else if (k === 'flat') { if (o.height === 'auto') JP.put(sel, { height: '' }); } else { JP.render(); const e = JP.elOf(d); if (e && !o.height && e.scrollHeight > e.clientHeight + 2) JP.put(sel, { height: 'auto' }); }
      JP.refresh(); JP.emit('redraw');
    };
    return field({ l: 'Направление', t: 'seg', p: 'writing-mode', o: LIST.map(([k, t]) => [k, () => icon(k), t]) }, { get: now, set: (f, v) => set(v), isSet: () => own()['writing-mode'] !== undefined, reset: () => { const o = own(); JP.snap(); if (el.matches(NAME) && !JP.state) undress(peek()); JP.put(peek(), { ...(o.height === 'auto' ? { height: '' } : {}), 'writing-mode': '', 'text-orientation': '', ...(o.rotate === UP || o.rotate === 'none' ? { rotate: '' } : {}), ...(/^(fit-content|auto)$/.test(o.width) ? { width: '' } : {}) }); JP.refresh(); } });
  };
})();
