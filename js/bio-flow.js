/* Свободное перетаскивание в Bio. Сдвиг не держит место: на другом экране высота соседей другая, и блок наедет на них или оставит дыру.
   Поэтому после отпускания блок встаёт в новый порядок, а расстояние до соседа становится отступом: всё, что ниже, едет следом.
   С Ctrl блок остаётся лежать поверх, как отпустили. Мелочь уже половины ряда тоже: это украшения. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, cs = e => JP.doc.defaultView.getComputedStyle(e), num = v => parseFloat(v) || 0, box = e => e.getBoundingClientRect(), slot = () => JP.doc.getElementById('jp-bio');
  const LEAST = 8, SLOT = 'clamp(302px,50vw - 107px,2400px)', wide = () => slot() && slot().clientWidth || 622;
  /* Крупный размер в пикселях уменьшается вместе с рамкой: на телефоне от него не останется пустоты */
  const soft = (v, least = 64) => { v = Math.round(v); return Math.abs(v) < least ? v + 'px' : `${v < 0 ? 'max' : 'min'}(${v}px, calc(${SLOT}*${(v / wide()).toFixed(3)}))`; };
  const flat = e => { const c = cs(e); return c.position !== 'absolute' && c.position !== 'fixed' && c.float === 'none' && !/^(inline|none|contents)/.test(c.display); };
  /* Обёртка с одним блоком внутри переезжает вместе с ним */
  const unit = e => { let u = e; for (let p = e.parentElement; p && p !== slot() && p.dataset.jps !== undefined && p.children.length === 1 && !JP.isText(p) && !/^(details|summary|li)$/.test(p.localName) && cs(p).display === 'block' && cs(p).backgroundImage === 'none' && /, 0\)$/.test(cs(p).backgroundColor) && !num(cs(p).borderTopWidth); p = p.parentElement) u = p; return u; };
  const mates = u => [...u.parentElement.children].filter(e => e !== u && e.dataset.jps !== undefined && !JPBioHook.is(e) && flat(e) && box(e).height > 0);
  /* Сдвиг, записанный раньше прямо в теге */
  const PX = /translate\(\s*(-?[\d.]+(?:px|%)?)\s*,\s*(-?[\d.]+)(px)?\s*\)/;
  const inTag = n => { const e = JP.tpl(JP.S.html).content.querySelectorAll('*')[n], m = e && PX.exec(B.getCss(e, 'transform')); return m ? +m[2] : 0; };
  const fits = (e, list) => JP.area && e && !JP.area.soleRoot(e) && list.length === 1 && list[0].bio !== undefined && !JP.pseudo && !JP.state && e && e.closest('[data-jps]') && flat(e) && Math.abs(JP.turn(e)) < .1 && !JPBioHook.is(e) && !e.closest('.bio-hook');

  /* Что будет, если отпустить сейчас: { to, after } новый порядок, { out } другой блок, { gap } только расстояние */
  function plan(e) {
    if (!fits(e, JP.sel)) return null; const u = unit(e), P = u.parentElement, c = cs(P), r = box(e), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, row = /grid/.test(c.display) && c.gridTemplateColumns.split(' ').length > 1 || /flex/.test(c.display) && !/column/.test(c.flexDirection), p = box(P);
    if (P !== slot() && P.dataset.jps === undefined) return null; if (row ? r.width < 40 && r.height < 40 : r.width < (P.clientWidth - num(c.paddingLeft) - num(c.paddingRight)) * .5) return null;
    if (P !== slot() && (cy < p.top - 4 || cy > p.bottom + 4 || row && (cx < p.left - 4 || cx > p.right + 4))) return { out: [cx, cy] };
    const L = mates(u), at = e => [...P.children].indexOf(e), me = at(u);
    if (row) { const q = L.find(e => { const b = box(e); return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom; }); return q ? { to: q, after: at(q) > me, row: true, u } : null; }
    /* Поменяться местами: середина ушла за середину соседа или край за его дальний край */
    const mid = e => { const b = box(e); return (b.top + b.bottom) / 2; }, past = (e, dn) => dn ? mid(e) < cy || box(e).bottom < r.bottom : mid(e) > cy || box(e).top > r.top, up = L.filter(e => at(e) < me && past(e, false))[0], down = L.filter(e => at(e) > me && past(e, true)).pop();
    return up ? { to: up, after: false, u } : down ? { to: down, after: true, u } : { gap: true, u };
  }
  /* Блок, который положили поверх нарочно, несёт метку: ни стрелки, ни «Исправить» его место не трогают. В готовый код метка не идёт */
  const OVER = 'bio-over', laid = e => e.classList.contains(OVER), mark = on => { const L = JP.sel.filter(d => d.bio !== undefined && laid(JP.elOf(d)) !== on); if (!L.length) return; JP.editHtml(all => L.forEach(d => { const e = all[d.bio]; e.classList.toggle(OVER, on); if (!e.classList.length) e.removeAttribute('class'); })); JP.render(); };
  /* Куда встанет блок, вынесенный из своего места: те же правила, что в режиме «По сетке» */
  const beyond = (e, q) => { if (!JP.canNest(e)) return null; e.style.pointerEvents = 'none'; const t = JP.nestAt(q.out[0], q.out[1], e); e.style.pointerEvents = ''; return t && !t.cell ? t : null; };
  const line = e => { const q = plan(e); if (q && q.out) { const t = beyond(e, q); return t && t.line || null; } if (!q || !q.to) return null; const r = box(q.to); return q.row ? { c: 'drop', left: (q.after ? r.right : r.left) - 2, top: r.top, height: r.height } : { c: 'drop', left: r.left, top: (q.after ? r.bottom : r.top) - 2, width: r.width }; };

  let told = false; const tell = () => { if (told) return; told = true; JP.toast('Соседи подвинулись следом. Чтобы блок лёг поверх, отпустите его с Ctrl'); };
  const shiftY = e => JP.moveOf(e)[1], el = () => JP.els()[0];
  /* Сдвиг по вертикали уходит, вбок остаётся */
  const drop = (d, all) => {
    const e = JP.elOf(d), x = JP.moveOf(e)[0]; JP.put(JP.targetSel(d), { translate: !all && Math.round(x) ? `${JP.area.shiftX(e, x)} 0px` : '' });
    if (inTag(d.bio)) JP.editHtml(a => { const t = B.getCss(a[d.bio], 'transform'); B.setCss(a[d.bio], 'transform', t.replace(PX, (z, X) => all ? '' : `translate(${X},0px)`).trim()); });
  };
  /* Блок с текстом не уезжает за край рамки */
  const keep = d => { const e = JP.elOf(d), r = box(e), s = box(slot()); if (!e.textContent.trim() || r.width > s.width + 1) return; const over = r.right > s.right + 1 ? s.right - r.right : r.left < s.left - 1 ? s.left - r.left : 0; if (!over) return; const m = JP.moveOf(e); JP.put(JP.targetSel(d), { translate: `${JP.area.shiftX(e, m[0] + over)} ${Math.round(m[1])}px` }); JP.render(); };
  /* still: стрелки и поля с числами меняют расстояние, но не порядок */
  function land(still) {
    const e = el(), d = JP.sel[0]; if (!fits(e, JP.sel)) return; JP.hold(() => {
      if (!still) { mark(false); keep(d); } const dy = shiftY(el()) + inTag(d.bio), q = Math.abs(dy) < LEAST && Math.abs(JP.moveOf(el())[0]) < LEAST ? null : plan(el()); if (!q) return;
      if (q.out) {
        const t = !still && beyond(el(), q); if (!t) return; drop(d, true); JP.dropAt(d.bio, t); tell(); return;
      }
      if (q.to && !still) {
        const from = +q.u.dataset.jps, to = +q.to.dataset.jps; drop(d, !!q.row);
        JP.editHtml((all, root) => { const n = all[from], t = all[to], x = all[d.bio]; q.after ? t.after(n) : t.before(n); JP.sel = [{ bio: [...root.querySelectorAll('*')].indexOf(x) }]; }); JP.target = null; JP.render(); tell(); return;
      }
      if (!q.gap || Math.abs(dy) < LEAST) return; const want = box(el()).top; let m = num(cs(el()).marginTop) + dy; drop(d); JP.render();
      for (let i = 0; i < 3; i++) { JP.put(JP.targetSel(d), { 'margin-top': Math.round(m) + 'px' }); JP.render(); const err = want - box(el()).top; if (Math.abs(err) < 1.5 || Math.abs(err) > Math.abs(dy) * 2 + 40) break; m += err; }
      JP.put(JP.targetSel(d), { 'margin-top': soft(m) }); JP.render(); if (mates(q.u).length) tell();
    });
  }
  /* После стрелок пересчёт ждёт, пока человек закончит. Если он уже тянет блок мышью или правит текст, пересчёт завершается до этого, иначе сдвиг посчитается дважды */
  let timer = 0, due = null; const flush = () => { clearTimeout(timer); const go = due; due = null; if (go) go(); };
  const later = () => { clearTimeout(timer); due = null; const n = JP.sel[0] && JP.sel[0].bio; if (JP.sel.length !== 1 || n === undefined || laid(el())) return; due = () => { if (JP.sel.length === 1 && JP.sel[0].bio === n && JP.doc) { land(true); JP.refresh(); JP.emit('geom'); } }; timer = setTimeout(flush, 700); };
  window.JPBioFlow = { plan, line, land, later, flush, mark, laid, soft };
})();
