/* Переключатели в Bio бота: вкладки, язычки, списки, чаты, экраны. Вкладку можно добавить, скопировать, переставить и убрать.
   Классов и :nth-child в описании нет, место каждой вкладки записано числом в её тегах. Поэтому после каждой перемены места считаются заново.
   Вид переключателя узнаётся по устройству, а не по названию: так он находится и в уже собранных Bio. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, css = B.getCss, set = B.setCss, num = v => parseFloat(v) || 0, r2 = v => +v.toFixed(2), near = (a, b, d = .16) => Math.abs(a - b) <= d;
  const headOf = t => [...t.children].find(x => x.localName === 'summary'), bodies = t => [...t.children].filter(x => x.localName !== 'summary');

  /* ---------- отступы ---------- */
  const words = v => v.match(/(?:[^\s(]+|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g) || [];
  const sides = e => { const [a = '0', b = a, c = a, d = b] = words(css(e, 'margin')); return [a, b, c, d]; };
  const side = (e, i, v) => { const m = sides(e); m[i] = v; set(e, 'margin', m.join(' ')); };
  const PC = /(-?[\d.]+)%/;

  /* ---------- виды переключателей: at(вкладки, рамка) читает устройство, lay расставляет заново ---------- */
  /* Вкладки в ряд: ширина 100/n, отступ слева i·100/n. Так же стоят подсветка и стрелка под открытой */
  const parts = t => { const s = headOf(t); return [s, ...s.children, ...bodies(t).flatMap(b => [b, ...b.children])]; };
  const marks = (t, i, n) => parts(t).filter(e => { const w = PC.exec(css(e, 'width')), l = PC.exec(sides(e)[3]); return w && l && near(+w[1], 100 / n) && near(+l[1], i * 100 / n); });
  const paint = (v, i, n, j, m) => {
    const w = 100 / n, W = 100 / m;
    v = v.replace(/transparent ([\d.]+)%,\s*(\S+?) 0 ([\d.]+)%,\s*transparent 0/, (z, a, c, b) => near(+a, i * w) && near(+b, (i + 1) * w) ? `transparent ${r2(j * W)}%,${c} 0 ${r2((j + 1) * W)}%,transparent 0` : z);
    v = v.replace(/([\d.]+)% 0\/28px 14px/, (z, a) => near(+a, ((i + .5) * w - 2.5) / .95, .3) ? `${r2(((j + .5) * W - 2.5) / .95)}% 0/28px 14px` : z);
    v = v.replace(/x=%22([\d.]+)%25%22((?:(?!%3E).)*?) width=%22([\d.]+)%25%22/g, (z, a, c, b) => near(+a, i * w) && near(+b, w) ? `x=%22${r2(j * W)}%25%22${c} width=%22${r2(W)}%25%22` : z);
    /* Чёрточки между вкладками */
    let first = true; v = v.replace(/(%3Crect x=%22)[\d.]+(%25%22 y=%220%22 width=%22[\d.]+%22(?:(?!%3E).)*%3E)/g, (z, a, b) => { if (!first) return ''; first = false; return Array.from({ length: m - 1 }, (_, k) => a + r2((k + 1) * W) + b).join(''); });
    /* Полоска «истории»: рисунок шириной box, от краёв доли по 5.5 */
    const box = /viewBox=%220 0 ([\d.]+) /.exec(v); if (box) v = v.replace(/x=%22([\d.]+)%22( y=%22[\d.]+%22 width=%22)([\d.]+)%22/, (z, a, c, b) => near(+a, i * box[1] / n + 5.5, .3) && near(+b, box[1] / n - 11, .3) ? `x=%22${r2(j * box[1] / m + 5.5)}%22${c}${r2(box[1] / m - 11)}%22` : z);
    return v;
  };
  const row = {
    max: 8, keep: 1, at: L => L.every((t, i) => marks(t, i, L.length).length),
    lay: (L, n) => L.forEach(({ t, i }, j) => {
      const m = L.length, M = marks(t, i, n);
      parts(t).forEach(e => { const v = css(e, 'background'); if (v) { const x = paint(v, i, n, j, m); if (x !== v) set(e, 'background', x); } });
      M.forEach(e => { set(e, 'width', css(e, 'width').replace(PC, r2(100 / m) + '%')); side(e, 3, sides(e)[3].replace(PC, r2(j * 100 / m) + '%')); });
    })
  };
  /* Кнопки столбиком сбоку: содержимое поднято к началу на высоту всех кнопок над ним */
  const rail = {
    max: 8, keep: 1, at: L => { const T = L.map(t => sides(headOf(t))[0]); return L.length > 1 && T.every(v => /^[\d.]+(px)?$/.test(v)) && num(T[1]) > 0 && L.every((t, i) => { const s = headOf(t), b = bodies(t); return near(num(T[i]), i * num(T[1]), 1) && b.length === 1 && b[0].firstElementChild && near(num(sides(b[0])[0]), -(num(T[i]) + num(css(s, 'height'))), 1); }); },
    data: L => num(sides(headOf(L[1]))[0]),
    lay: (L, n, step) => { const H = num(css(headOf(L[0].t), 'height')), tall = Math.max(num(css(bodies(L[0].t)[0], 'height')), (L.length - 1) * step + H);
      L.forEach(({ t, i }, j) => { const s = headOf(t), b = bodies(t)[0], k = b.firstElementChild; side(s, 0, j * step + 'px'); side(b, 0, -(j * step + H) + 'px'); side(k, 0, num(sides(k)[0]) + (j - i) * step + 'px'); set(b, 'height', tall + 'px'); }); }
  };
  /* Чаты: на компьютере список слева, на телефоне рядом сверху. Числа те же, что в js/bio-desk.js */
  const rooms = {
    max: 8, keep: 1, at: L => L.every(t => { const b = bodies(t); return /^clamp\((28%|.*,\s*28%\)$)/.test(css(headOf(t), 'width')) && b.length === 1 && b[0].children.length === 2; }),
    lay: L => { const { sw } = JPBioDesk, n = L.length, H = num(css(headOf(L[0].t), 'height')), w = n > 3 ? `clamp(${r2(100 / n)}%,calc((100cqw - 420px)*9),28%)` : `clamp(28%,calc((420px - 100cqw)*9),${r2(100 / n)}%)`, tall = Math.max(num(css(bodies(L[0].t)[0].children[1], 'height')), n * H);
      L.forEach(({ t }, j) => { const s = headOf(t), [on, say] = bodies(t)[0].children, left = j ? `clamp(0px,calc((420px - 100cqw)*9),${r2(j * 100 / n)}%)` : '0px'; [s, on].forEach(e => { set(e, 'width', w); side(e, 3, left); }); side(s, 0, sw(0, j * H)); side(say, 0, sw(0, -(j + 1) * H)); set(say, 'height', tall + 'px'); }); }
  };
  /* Кнопки по бокам картинки: слева нечётные, справа чётные */
  const ring = {
    max: 12, keep: 1, at: (L, box) => /repeat\(\d+,\s*[\d.]+px\)/.test(css(box, 'grid-template-rows')) && L.every(t => /^\d+\s*\/\s*[13]$/.test(css(t, 'grid-area')) && bodies(t).length === 1 && bodies(t)[0].children.length === 2 && /translate\(/.test(css(bodies(t)[0].children[0], 'transform'))),
    lay: (L, n, d, box) => { const hi = num(/,\s*([\d.]+px)/.exec(css(box, 'grid-template-rows'))[1]), gap = num(css(box, 'gap')), edge = num(css(box, 'grid-template-columns')), rows = Math.ceil(L.length / 2), all = rows * hi + (rows - 1) * gap;
      set(box, 'grid-template-rows', `repeat(${rows},${hi}px)`); [...box.children].forEach(e => { if (/^1\s*\/\s*2\s*\//.test(css(e, 'grid-area'))) set(e, 'grid-area', `1/2/${rows + 1}`); });
      L.forEach(({ t }, j) => { const y = j >> 1, right = j % 2, [sheet, bar] = bodies(t)[0].children; set(t, 'grid-area', `${y + 1}/${right ? 3 : 1}`); set(sheet, 'height', all + 'px'); set(sheet, 'transform', `translate(calc(${right ? `-${100 - 2 * edge}cqi + ${gap}px` : `${edge}cqi + ${gap}px`}),-${hi + y * (hi + gap)}px)`); set(bar, 'transform', `translateY(-${all + 14}px)`); }); }
  };
  /* Значки на экране телефона и монитора, вкладки браузера в ноутбуке. Больше четырёх на экран не помещается */
  const device = {
    max: 4, at: (L, box) => /^(560|310|264|300)px/.test(css(box, 'grid-template')) && L.every(t => /^0(px)?$/.test(css(headOf(t), 'height')) && headOf(t).firstElementChild),
    lay: (L, n, d, box) => { const kind = parseInt(css(box, 'grid-template'), 10), m = L.length; L.forEach(({ t }, j) => { const k = headOf(t).firstElementChild; if (kind === 560) side(k, 3, `calc((100% - ${m * 56}px)*${r2((j + 1) / (m + 1))} + ${j * 56}px)`); else if (kind === 310) side(k, 0, 14 + j * (m > 3 ? 64 : 84) + 'px'); else side(k, 3, `calc(20px + ${j * (m > 3 ? 20 : 27)}%)`); }); }
  };
  /* Реплики по стрелке: точка открытой, точка прошлой и стрелка на следующей. Остальные точки рисуют сами кнопки */
  const FAR = /calc\(100% - [\d.]+px\)/, spots = t => [...(bodies(t)[0].firstElementChild || t).children].slice(1).map(x => x.firstElementChild);
  const talk = {
    max: 8, keep: 1, at: L => L.every(t => { const k = headOf(t).firstElementChild; return k && FAR.test(sides(k)[3]) && bodies(t).length === 1 && spots(t).length === 3 && spots(t).every(x => x && FAR.test(sides(x)[3])); }),
    lay: L => { const n = L.length, go = (e, k) => side(e, 3, `calc(100% - ${7 + 27 * (n - k)}px)`); L.forEach(({ t }, j) => { const k = headOf(t).firstElementChild, [now, was, next] = spots(t); go(k, j); go(now, j); go(was, (j + n - 1) % n); go(next, (j + 1) % n); set(was.parentElement, 'display', n < 3 ? 'none' : ''); set(k, 'background', n > 3 ? 'radial-gradient(circle,#80808099 0 2.5px,transparent 3px)' : ''); }); }
  };
  /* Список друг под другом: считать почти нечего, правятся только крайние строки и язычки со сдвигом */
  const list = {
    max: 20, at: L => L.every(t => !css(t, 'grid-area')),
    lay: L => {
      const T = L.map(x => x.t), n = T.length, Z = T.map(t => css(t, 'z-index'));
      /* Слои внахлёст: верхний лежит выше всех и ни на кого не заходит */
      if (Z.every(Boolean)) { const lap = T.find(t => num(sides(t)[0]) < 0), top = T.find(t => num(sides(t)[0]) >= 0), low = lap && [sides(lap)[0], css(headOf(lap), 'padding')], high = top ? css(headOf(top), 'padding') : low && low[1].replace(/^[\d.]+px/, m => num(m) - 16 + 'px'); T.forEach((t, j) => { set(t, 'z-index', n - j + 1); if (low) { side(t, 0, j ? low[0] : '0px'); set(headOf(t), 'padding', j ? low[1] : high); } }); }
      /* Нижняя черта только у последней */
      const end = T.map(t => css(t, 'border-bottom')).find(Boolean); if (end && T.every(t => css(t, 'border-top'))) T.forEach((t, j) => set(t, 'border-bottom', j === n - 1 ? end : ''));
      const K = T.map(t => headOf(t).firstElementChild), wide = K.map(k => k ? /^([\d.]+)%$/.exec(css(k, 'width')) : null);
      if (wide.every(Boolean) && K.every(k => /^[\d.]+%$/.test(sides(k)[3]))) { const w = +wide[0][1], step = n > 1 ? Math.min(24, (98 - w - 2) / (n - 1)) : 0; K.forEach((k, j) => side(k, 3, r2(2 + j * step) + '%')); }
    }
  };
  const over = t => /^1\s*\/\s*1$/.test(css(t, 'grid-area'));
  const kindOf = (L, box) => { if (!L.every(headOf)) return null; const K = L.every(over) ? [device, talk, rooms, row, rail] : [ring, list]; return K.find(k => k.at(L, box)) || null; };

  /* ---------- где переключатель ---------- */
  const tabsOf = (d, R) => { const n = d.getAttribute('name'), box = d.parentElement; if (!n || !box) return null; const L = [...box.children].filter(x => x.localName === 'details' && x.getAttribute('name') === n); if (L.length < 2 && [...R.querySelectorAll('details[name]')].some(x => x !== d && x.getAttribute('name') === n)) return null; const K = kindOf(L, box); return K && { box, L, K }; };
  /* Ближайший переключатель вокруг e, а если e сам его обёртка, то единственный внутри */
  const find = (e, R) => {
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (x.localName === 'details') { const g = tabsOf(x, R); if (g) return { ...g, tab: x }; }
    if (/(^|\s)bio-(d-|r-page)/.test(e.className)) return null; const done = []; e.querySelectorAll('details[name]').forEach(d => { if (done.some(g => g.L.includes(d))) return; const g = tabsOf(d, R); if (g) done.push(g); });
    if (done.length !== 1) return null; let deep = 0; for (let x = done[0].box; x !== e; x = x.parentElement) deep++; return deep < 5 ? { ...done[0], tab: null } : null;
  };
  const of = el => { if (!el || el.dataset.jps === undefined || JP.pseudo) return null; const R = JP.tpl(JP.S.html).content, all = [...R.querySelectorAll('*')], e = all[+el.dataset.jps], g = e && find(e, R); return g && { ...g, e, n: g.L.map(t => all.indexOf(t)), at: g.tab ? g.L.indexOf(g.tab) : -1, box: all.indexOf(g.box) }; };

  /* ---------- перемены ---------- */
  /* Номера в подписях идут по порядку: 01, 02 или I, II. Меняются, только если так пронумерованы все вкладки */
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const lines = t => { const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) if (w.currentNode.data.trim()) out.push(w.currentNode); return out; };
  const count = L => {
    const T = L.map(x => lines(x.t)), size = Math.min(...T.map(x => x.length)), read = q => /^(\D*)(\d+)(\s*)$/.exec(q.data);
    for (let k = 0; k < size; k++) {
      const Q = T.map(x => x[k]), M = Q.map(read);
      if (M.every((m, a) => m && m[1] === M[0][1] && +m[2] === L[a].i + 1)) Q.forEach((q, j) => { q.data = M[j][1] + String(j + 1).padStart(M[j][2][0] === '0' ? M[j][2].length : 1, '0') + M[j][3]; });
      else if (Q.every((q, a) => q.data.trim() === ROM[L[a].i])) Q.forEach((q, j) => { q.data = ROM[j] || String(j + 1); });
    }
  };
  /* fn получает вкладки и отдаёт [новый порядок, что выбрать, что открыть]. В порядке { t: вкладка, i: какой она была } */
  const edit = (g, fn) => {
    JP.change(() => JP.editHtml((all, R) => {
      const L = g.n.map(n => all[n]), n = L.length, box = all[g.box], K = g.K, d = K.data && K.data(L), [next, pick, open] = fn(L, R), stay = document.createComment('');
      L[0].before(stay); const gone = L.filter(t => !next.some(x => x.t === t)); L.forEach(t => t.remove()); stay.before(...next.map(x => x.t)); stay.remove();
      K.lay(next, n, d, box); count(next);
      const was = next.map(x => x.t).find(t => t.hasAttribute('open')), one = open || was || (K.keep ? next[0].t : null); next.forEach(x => x.t.toggleAttribute('open', x.t === one));
      /* Вместе с вкладкой уходят и её правки мышкой */
      gone.flatMap(t => [t, ...t.querySelectorAll('[class*="jp-"]')]).flatMap(e => [...e.classList]).filter(c => /^jp-\d+$/.test(c) && !R.querySelector('.' + c)).forEach(c => Object.values(JP.S.visual).forEach(m => Object.keys(m).forEach(k => { if (new RegExp(`\\.${c}(?![\\w-])`).test(k)) delete m[k]; })));
      JP.sel = [{ bio: [...R.querySelectorAll('*')].indexOf(pick || box) }]; JP.grid.cell = null;
    })); JP.emit('select'); const e = JP.els()[0]; if (e) e.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };
  const own = L => L.map((t, i) => ({ t, i })), full = g => { if (g.L.length < g.K.max) return false; JP.toast('Больше вкладок сюда не поместится'); return true; };
  const copy = (g, at) => { if (!full(g)) edit(g, (L, R) => { const t = JP.twin(L[at], R), N = own(L); N.splice(at + 1, 0, { t, i: at }); return [N, t, g.K === device ? null : t]; }); };
  /* Новая встаёт в конец. Если цвета вкладок чередуются, берётся предпоследняя, и чередование не сбивается */
  const face = t => [t, headOf(t), headOf(t).firstElementChild].map(e => e ? css(e, 'background') : '').join('|');
  const add = g => { if (!full(g)) edit(g, (L, R) => { const n = L.length, i = n > 2 && face(L[n - 1]) !== face(L[n - 2]) && face(L[n - 1]) === face(L[n - 3]) ? n - 2 : n - 1, t = JP.twin(L[i], R); return [[...own(L), { t, i }], t, g.K === device ? null : t]; }); };
  const drop = (g, D) => { if (g.L.length - D.length < 2) return JP.toast('Нужно хотя бы две вкладки'); edit(g, L => [own(L).filter(x => !D.includes(x.i)), null]); JP.toast('Вкладка убрана. Вернуть: Ctrl+Z'); };
  const move = (g, i, k) => { if (i + k >= 0 && i + k < g.L.length) edit(g, L => { const N = own(L); N.splice(i + k, 0, N.splice(i, 1)[0]); return [N, L[i]]; }); };

  /* Delete, Ctrl+D и стрелки у выделенной вкладки делают то же самое. Если выделены все вкладки, удаляется весь блок, как раньше */
  const sole = list => { const D = list || JP.sel; if (!D.length || D.some(d => d.bio === undefined)) return null; const g = of(JP.elOf(D[0])); return g && D.every(d => g.n.includes(d.bio)) ? { g, D: D.map(d => g.n.indexOf(d.bio)) } : null; }, act = JP.act, was = { copy: act.copy, del: act.del, shift: act.shift };
  act.copy = (n, o) => { const q = !o && sole([{ bio: n }]); return q ? copy(q.g, q.D[0]) : was.copy.call(act, n, o); };
  act.del = (list, byKey) => { const q = sole(list); return q && q.D.length < q.g.L.length ? drop(q.g, q.D) : was.del.call(act, list, byKey); };
  act.shift = k => { const q = JP.sel.length === 1 && sole(); return q ? move(q.g, q.D[0], k) : was.shift.call(act, k); };

  /* ---------- раздел «Внутри блока» ---------- */
  const title = (t, i) => headOf(t).textContent.replace(/\s+/g, ' ').trim().slice(0, 40) || `${JPLang.t('Вкладка')} ${i + 1}`;
  const panel = g => {
    const { h, glyph } = JP.ui, L = g.L, most = L.length >= g.K.max, b = (t, d, go, off) => h('button', { class: 'mini', type: 'button', title: t, 'aria-label': t, disabled: off, onclick: go }, glyph(d));
    /* Щелчок по названию открывает вкладку: выбирается то, что лежит внутри */
    const show = i => JP.select({ bio: g.n[i] + 1 + Math.max(0, [...L[i].querySelectorAll('*')].indexOf(bodies(L[i])[0])) });
    return [h('h4', {}, 'Вкладки'), h('div', { class: 'rows inrows' }, L.map((t, i) => h('div', { class: 'rowi' + (i === g.at ? ' on' : '') }, h('button', { class: 'nm', type: 'button', title: 'Выбрать', onclick: () => show(i) }, h('span', { translate: 'no' }, title(t, i))),
      b('Выше', 'M12 19V5M6 11l6-6 6 6', () => move(g, i, -1), !i), b('Ниже', 'M12 5v14M6 13l6 6 6-6', () => move(g, i, 1), i === L.length - 1), b('Копия', 'M9 9h11v11H9zM5 15H4V4h11v1', () => copy(g, i), most), b('Убрать', 'M5 5l14 14M19 5L5 19', () => drop(g, [i]), L.length < 3)))),
      h('button', { class: 'btn full', type: 'button', disabled: most, onclick: () => add(g) }, '+ ' + JPLang.t('Вкладка')),
      h('p', { class: 'hint' }, most ? 'Больше вкладок сюда не поместится' : 'Новая вкладка повторяет оформление и текст соседней. Места остальных пересчитаются сами.')];
  };
  /* Кнопка у рамки нужна там, где выбран сам переключатель или заголовок вкладки, а не текст внутри неё */
  const handle = el => { const g = of(el); return g && g.L.length < g.K.max && (!g.tab || g.e === g.tab || headOf(g.tab).contains(g.e)) ? g : null; };
  window.JPTabs = { of, panel, handle, add, copy, drop, move };
})();
