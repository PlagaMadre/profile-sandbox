/* Проверка вёрстки Bio: не съедет ли оно, когда у читателя другая ширина окна или страница отдалена колёсиком.
   Готовый код меряется в стороне от экрана на трёх ширинах. То, что закреплено в пикселях, можно вернуть к тянущимся размерам одной кнопкой. */
(function () {
  if (window.JPArea !== 'bio') return;
  const { $, UI } = JP, B = JPBio, h = (...a) => JP.ui.h(...a), L = s => JPLang.t(s);
  /* Ширина окна и ширина рамки описания на живом сайте */
  const DESK = [1458, 622], FAR = [2560, 1173], PHONE = [390, 302];
  /* Та же рамка формулой: по ней сдвиг мелочи растёт вместе со страницей */
  const SLOT = 'clamp(302px,50vw - 107px,2400px)';
  const PX = /^(-?[\d.]+)px$/, px = v => { const m = PX.exec((v || '').trim()); return m ? +m[1] : null; }, r1 = v => Math.round(v * 10) / 10;
  const SHIFT = /translate(X?)\(\s*(-?[\d.]+)(px|%)?\s*(?:,\s*(-?[\d.]+)(px|%)?\s*)?\)/;
  const one = m => m ? { x: m[3] === '%' ? 0 : +m[2], y: m[5] === '%' ? 0 : +(m[4] || 0), px: m[3] !== '%', all: m[0], yu: (m[4] || '0') + (m[5] || 'px'), xu: m[2] + (m[3] || 'px') } : null;
  /* Несколько сдвигов подряд складываются в один, если они в одних единицах */
  const shift = e => {
    const v = B.getCss(e, 'transform').trim(), L = v.match(/translate\([^()]*\)/g) || []; if (L.length < 2 || v.replace(/translate\([^()]*\)|\s/g, '')) return one(SHIFT.exec(v));
    const S = L.map(t => SHIFT.exec(t)); if (S.some(m => !m)) return one(SHIFT.exec(v)); const sum = (a, b) => { const V = S.filter(m => +(m[a] || 0)), W = V.some(m => m[b] === '%') ? V.filter(m => m[b] === '%' || Math.abs(+m[a]) >= 8) : V, U = [...new Set(W.map(m => m[b] || 'px'))]; return U.length > 1 ? null : r1(W.reduce((n, m) => n + +(m[a] || 0), 0)) + (U[0] || 'px'); }, x = sum(2, 3), y = sum(4, 5);
    return x === null || y === null ? one(S[0]) : { ...one(SHIFT.exec(`translate(${x},${y})`)), all: v };
  };
  /* Кого вообще стоит мерить: широкие размеры в пикселях, сдвиги и жёсткая высота у текста */
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  /* Потолок ширины или свой масштаб у всей страницы: на широком окне рамка не заполнится, на телефоне всё станет чужого размера */
  const cap = e => { const m = px(B.getCss(e, 'max-width')); return m >= 200 && m < 2400 ? m : 0; }, zoomed = e => { const z = B.getCss(e, 'zoom').trim(); return z && !/^(1|100%|normal)$/.test(z); };
  /* Ряд шире страницы: с текстом он возвращается в её ширину, а узор держится по центру сдвигом на половину лишнего */
  const over = e => /^[\d.]+%$/.test(B.getCss(e, 'width')) ? parseFloat(B.getCss(e, 'width')) : 0, mid = e => -(over(e) - 100) / 2 / over(e) * 100;
  const suspect = (e, top) => { if (top && (cap(e) || zoomed(e))) return true; const w = px(B.getCss(e, 'width')), s = shift(e), H = px(B.getCss(e, 'height')); return w >= 97 || top && w || s && s.px && (Math.abs(s.x) >= 8 || top && Math.abs(s.y) >= 1 || Math.abs(s.y) >= 24) || s && /%$/.test(s.xu) && (Math.abs(parseFloat(s.xu)) >= 60 || over(e) > 103) || H > 24 && own(e); };
  /* Лента, которую листают вбок, и ширина с потолком в процентах и так ведут себя хорошо */
  const calm = e => { if (/%|fit|min\(/.test(B.getCss(e, 'max-width'))) return true; for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(B.getCss(p, 'overflow-x') + B.getCss(p, 'overflow'))) return true; return false; };
  const laid = e => e.classList.contains('bio-over');
  const tops = R => [...R.children].filter(e => !JPBioHook.is(e) && B.BLOCK.has(e.localName));
  const marks = () => { const f = JP.area.inline(); f.querySelectorAll('*').forEach((e, i) => e.setAttribute('data-jps', i)); return f; };

  /* Страница бота в стороне от экрана: грузится один раз, потом в ней меняется только Bio */
  let frame = null, ready = null;
  const room = () => ready || (ready = new Promise(done => { frame = h('iframe', { sandbox: 'allow-same-origin', tabindex: '-1', 'aria-hidden': 'true', style: `position:fixed;left:-9999px;top:0;width:${DESK[0]}px;height:900px;border:0;visibility:hidden;pointer-events:none` }); let ok = false; const go = () => { if (!ok) { ok = true; done(frame.contentDocument); } }; frame.onload = go; frame.srcdoc = B.doc('desk').replace('data-slot="bio"', 'data-slot="bio" id="jp-bio"').replace(/<link rel="stylesheet"[^>]*>/g, ''); document.body.append(frame); setTimeout(go, 5000); }));
  const size = (slot, [w, s]) => { frame.style.width = w + 'px'; slot.style.cssText += `;width:${s}px!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;box-sizing:border-box`; };
  /* Сколько было бы у блока при ширине 100%: от этого числа и считаются доли */
  const full = e => { const was = e.getAttribute('style'); Object.entries({ width: '100%', 'max-width': 'none', 'min-width': '0', 'flex-shrink': '0', 'box-sizing': 'border-box' }).forEach(([k, v]) => e.style.setProperty(k, v, 'important')); const w = e.offsetWidth; was === null ? e.removeAttribute('style') : e.setAttribute('style', was); return w; };

  /* Что не так и чем заменить: [{ n, why, to: { свойство: значение }, x, name }] */
  async function look() {
    const f = marks(), T = tops(f), all = [...f.querySelectorAll('*')], S = all.filter(e => !JPBioHook.is(e) && !e.closest('.bio-hook') && suspect(e, T.includes(e))); if (!S.length) return [];
    const d = await room(), slot = d && d.getElementById('jp-bio'); if (!slot) return []; slot.replaceChildren(d.importNode(B.render(f.cloneNode(true)).out, true));
    const at = new Map([...slot.querySelectorAll('[data-jps]')].map(e => [+e.dataset.jps, e])), G = new Map(), V = d.defaultView; const M = S.map(e => [e, at.get(+e.dataset.jps)]).filter(x => x[1]);
    /* Доли считаются от той ширины, на которой страницу собирали: от её потолка, а если его нет, от рамки на холсте. Масштаб на время замера снимается */
    const box = JP.doc && JP.doc.getElementById('jp-bio'), here = box && box.clientWidth > 500 ? box.clientWidth : DESK[1], base = Math.max(0, ...T.map(cap)) || here, HOME = [Math.round((base + 107) * 2), base];
    T.forEach(e => { const x = at.get(+e.dataset.jps); if (x && (cap(e) || zoomed(e))) { x.style.maxWidth = 'none'; x.style.zoom = ''; } });
    [['desk', HOME], ['far', FAR], ['phone', PHONE]].forEach(([k, z]) => { size(slot, z); M.forEach(([e, x]) => { if (!G.has(e)) G.set(e, {}); const seen = x.getClientRects().length > 0; G.get(e)[k] = { w: x.offsetWidth, h: x.offsetHeight, over: x.scrollHeight - x.clientHeight, full: seen ? full(x) : 0, seen }; }); }); size(slot, HOME);
    const out = [], fluid = new Set(); let page = base; const root = T.length === 1 && T[0]; if (root) { const x = at.get(+root.dataset.jps), c = x && V.getComputedStyle(x); if (c) page = x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); }
    M.forEach(([e, x]) => {
      const n = +e.dataset.jps, g = G.get(e), top = T.includes(e), w = px(B.getCss(e, 'width')), s = shift(e), H = px(B.getCss(e, 'height')), to = {}, why = new Set(); let tx = null;
      if (top) {
        /* Самый внешний блок сайт сам растягивает на всю рамку */
        if (cap(e) || zoomed(e)) { Object.assign(to, { 'max-width': '', zoom: '' }); why.add('cap'); }
        if (w && (w > PHONE[1] || w > base * .8)) { Object.assign(to, { width: '', 'max-width': '', 'min-width': '' }); why.add('root'); fluid.add(e); }
        if (s && s.px && !laid(e) && (Math.abs(s.x) >= 2 || Math.abs(s.y) >= 2)) { tx = ''; if (Math.abs(s.x) >= 8) why.add('root'); }
      } else {
        const F = g.desk.full, r = F ? w / F : 0;
        if (w >= 97 && !calm(e) && g.desk.seen && (r >= .5 || w > g.phone.full + 4)) { to.width = r >= .92 ? '100%' : r1(r * 100) + '%'; if (e.localName === 'img') to.height = B.getCss(e, 'aspect-ratio') || !px(B.getCss(e, 'height')) ? B.getCss(e, 'height') : 'auto'; why.add('width'); fluid.add(e); }
        if (s && over(e) > 103 && g.desk.seen) { const now = s.px ? s.x / Math.max(1, g.desk.w) * 100 : parseFloat(s.xu); const b = x.getBoundingClientRect(), f = slot.getBoundingClientRect(); if (now < 0 && (b.left < f.left - 2 || b.right > f.right + 2)) { if (e.textContent.trim()) { to.width = '100%'; tx = '0px'; why.add('wide'); } else if (s.px || Math.abs(now - mid(e)) > 3) { tx = r1(mid(e)) + '%'; why.add('shift'); } } }
        else if (s && s.px && Math.abs(s.x) >= 8 && g.desk.seen) {
          const wide = g.desk.w >= page * .85 && g.desk.w <= page * 1.05, grows = fluid.has(e) || g.far.w > g.desk.w * 1.25;
          tx = wide ? '0px' : grows ? r1(s.x / Math.max(1, g.desk.w) * 100) + '%' : `calc(${SLOT}*${(s.x / base).toFixed(3)})`; if (wide || Math.abs(s.x) >= 16) why.add('shift');
          /* В ряду и в сетке сдвиг вверх на свою высоту это перенос на соседнее место: он тоже считается от блока */
          if (Math.abs(s.y) > g.desk.h * .5 && /grid|flex/.test(V.getComputedStyle(x.parentElement).display) && grows) s.yu = r1(s.y / g.desk.h * 100) + '%';
        }
      }
      if (H > 24 && own(e) && !/hidden|auto|scroll|clip/.test(B.getCss(e, 'overflow') + B.getCss(e, 'overflow-y')) && ['desk', 'far', 'phone'].some(k => g[k].seen && g[k].over > 3)) { to.height = ''; to['max-height'] = ''; if (!B.getCss(e, 'min-height')) to['min-height'] = H + 'px'; why.add('high'); }
      if (why.size) out.push({ n, why: [...why], to, tx, s, w });
    });
    cells(all, at, V, out); stack(all, at, slot, HOME, V, out);
    slot.replaceChildren(); return out;
  }
  /* Блоки, которые переставили перетаскиванием: на месте они держатся сдвигом вверх и вниз, а высота соседей на каждом экране своя. Порядок берётся с той ширины, где они меньше всего лежат друг на друге */
  function stack(all, at, slot, HOME, V, out) {
    const line = e => { const s = shift(e), x = at.get(+e.dataset.jps), P = x && x.parentElement; return s && !laid(e) && (s.px || Math.abs(parseFloat(s.xu)) < 8 || over(e) > 103) && s.yu.endsWith('px') && Math.abs(s.y) >= 24 && P && /^(block|flow-root|list-item)$/.test(V.getComputedStyle(P).display) && x.offsetWidth >= HOME[1] * .4 ? { e, s } : null; };
    const moved = all.map(line).filter(Boolean); if (!moved.length) return; const homes = [...new Set(moved.map(m => m.e.parentElement).filter(Boolean))], orders = [];
    homes.forEach(P => {
      const kids = [...P.children], K = kids.filter(k => B.BLOCK.has(k.localName) && !JPBioHook.is(k)); if (K.length < 2 || K.length !== kids.length) return; let best = null;
      [HOME, [1458, 622], [1904, 845]].forEach(z => { size(slot, z); const R = K.filter(k => !laid(k)).map((k, i) => { const r = at.get(+k.dataset.jps).getBoundingClientRect(); return { k, i, a: r.top, b: r.bottom }; }).sort((x, y) => x.a + x.b - y.a - y.b || x.i - y.i), lay = R.slice(1).reduce((n, r, i) => n + Math.max(0, R[i].b - r.a), 0); if (!best || lay < best.lay) best = { lay, R }; });
      /* Положенные поверх остаются между теми же соседями, порядок ищется для остальных */
      const rest = best.R.map(r => r.k), order = K.map(k => laid(k) ? k : rest.shift());
      if (order.some((k, i) => k !== K[i])) orders.push([P, order.map(k => +k.dataset.jps)]);
    }); size(slot, HOME);
    if (!orders.length && moved.length < 4) return;
    const rec = e => { const n = +e.dataset.jps; let o = out.find(x => x.n === n); if (!o) out.push(o = { n, why: [], to: {}, tx: null, s: shift(e) }); if (!o.why.includes('stack')) o.why.push('stack'); return o; };
    moved.forEach(m => { rec(m.e).y0 = true; }); orders.forEach(([P, list]) => { rec(P).order = list; });
    /* Высота, растянутая под сдвинутые блоки, после сборки оставила бы дыру */
    all.forEach(e => { const H = px((B.getCss(e, 'min-height') || '').replace(/^min\(([\d.]+px).*$/, '$1')); if (!(H >= 100) || !nest(e) || !moved.some(m => m.e === e || e.contains(m.e) || m.e.contains(e))) return; const x = at.get(+e.dataset.jps), was = x.style.minHeight; x.style.minHeight = '0'; const free = x.offsetHeight; x.style.minHeight = was; if (H > free + 24 || e.contains(moved[0].e)) rec(e).to['min-height'] = ''; });
  }
  /* Блок сетки, который перетащили в чужую ячейку: сдвиг заменяется местом в сетке, пустая строка под ним закрывается */
  function cells(all, at, V, out) {
    const off = x => { const m = new DOMMatrix(V.getComputedStyle(x).transform); return [m.e, m.f]; };
    new Set(all.map(e => e.parentElement).filter(P => P && P.dataset.jps !== undefined)).forEach(P => {
      const g = at.get(+P.dataset.jps); if (!g) return; const c = V.getComputedStyle(g); if (c.display !== 'grid' || !g.getClientRects().length) return;
      const kids = [...P.children].map(e => { const x = at.get(+e.dataset.jps); return { e, x, m: x ? off(x) : [0, 0] }; }); if (kids.length < 3 || kids.length > 24 || kids.some(k => !k.x || laid(k.e) || B.getCss(k.e, 'grid-area') || B.getCss(k.e, 'grid-column'))) return;
      if (!kids.some(k => Math.abs(k.m[0]) > k.x.offsetWidth * .6 && Math.abs(k.m[1]) > k.x.offsetHeight * .4)) return;
      const line = (v, gap) => { let a = 0; return v.split(' ').map(t => { const w = parseFloat(t) || 0, z = [a, a + w]; a += w + (parseFloat(gap) || 0); return z; }); }, X = line(c.gridTemplateColumns, c.columnGap), Y = line(c.gridTemplateRows, c.rowGap), o = g.getBoundingClientRect(), dx = parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth), dy = parseFloat(c.paddingTop) + parseFloat(c.borderTopWidth);
      const near = (L, v) => L.reduce((b, z, i) => { const d = v < z[0] ? z[0] - v : v > z[1] ? v - z[1] : 0; return d < b[1] ? [i + 1, d] : b; }, [1, Infinity])[0];
      kids.forEach(k => { const b = k.x.getBoundingClientRect(), cx = b.left + b.width / 2 - o.left - dx, cy = b.top - o.top - dy + 12, to = [near(X, cx), near(Y, cy)], was = [near(X, cx - k.m[0]), near(Y, cy - k.m[1])], n = +k.e.dataset.jps; let q = out.find(z => z.n === n); if (!q) out.push(q = { n, why: [], to: {}, tx: null, s: shift(k.e) }); if (!q.why.includes('stack')) q.why.push('stack'); q.to['grid-column'] = to[0] + ''; q.to['grid-row'] = to[1] + ''; if (q.s && (to[0] !== was[0] || to[1] !== was[1])) { q.tx = '0px'; q.y0 = true; } });
    });
  }
  const nest = e => [...e.children].some(c => B.BLOCK.has(c.localName));
  const apply = (e, x, all) => {
    if (x.order) x.order.forEach(n => e.append(all[n]));
    if (x.y0) x = { ...x, tx: x.tx === null ? /%$/.test(x.s.xu) && Math.abs(parseFloat(x.s.xu)) < 8 ? '0px' : x.s.xu : x.tx, s: { ...x.s, yu: '0px' } };
    Object.entries(x.to).forEach(([k, v]) => B.setCss(e, k, v)); if (x.tx === null || !x.s) return;
    /* Сдвиг на ноль остаётся: он держит блок поверх соседей */
    const now = x.y0 && x.tx !== '' && /^0(px)?$/.test(x.tx) ? B.getCss(e, 'transform').replace(x.s.all, 'translate(0,0)').trim() : B.getCss(e, 'transform').replace(x.s.all, x.tx === '' || /^0(px)?$/.test(x.tx) && /^0/.test(x.s.yu) ? '' : `translate(${x.tx},${x.s.yu})`).trim(); B.setCss(e, 'transform', now);
  };
  let found = [], mute = '', last = '', run = 0, timer = 0;
  const WHY = { wide: 'Ряд с текстом шире самой страницы: края обрежутся', cap: 'У страницы свой предел ширины или масштаб: на широком экране она не займёт всю рамку, а на телефоне будет чужого размера', stack: 'Блок держится на месте сдвигом вверх или вниз: на другом экране он наедет на соседей или оставит дыру', root: 'Вся страница закреплена в пикселях: на широком окне она прилипнет к левому краю, а на телефоне обрежется', width: 'Ширина закреплена в пикселях: на другом экране блок не растянется и не сожмётся', shift: 'Блок сдвинут вбок на пиксели: на другом экране он окажется не на своём месте', high: 'Высота закреплена, а тексту в ней тесно: он наедет на соседей' };
  const heal = async only => {
    const list = only ? [only] : await look(); if (!list.length) { found = []; paint(); return JP.toast('Всё в порядке: Bio тянется вместе с экраном'); }
    JP.change(S => { const f = JP.area.inline(), all = [...f.querySelectorAll('*')], d = f.ownerDocument.createElement('div'); list.forEach(x => all[x.n] && apply(all[x.n], x, all)); d.append(f); S.html = d.innerHTML; S.visual.base = {}; }); JP.emit('state');
    const left = await check(true); JP.toast(left.length ? `Исправлено мест: ${list.length}. Осталось: ${left.length}` : `Исправлено мест: ${list.length}. Вернуть: Ctrl+Z`);
  };
  /* Замечания для вкладки «Проверка» */
  const issues = () => found.flatMap(x => x.why.map(k => ({ level: 'risk', where: 'view', line: 0, msg: WHY[k], pick: () => go(x), heal: () => heal(x) })));
  const go = x => { if (UI.mode !== 'edit') $('#modes [data-mode=edit]').click(); JP.select({ bio: x.n }); const e = JP.elOf({ bio: x.n }); if (e) e.scrollIntoView({ block: 'center' }); };

  /* ---------- полоска над превью ---------- */
  const bar = h('div', { class: 'slip', id: 'slip', role: 'status', hidden: true }); $('#stage').before(bar);
  const key = () => found.map(x => x.why.join()).join('|');
  function paint() {
    const on = found.length > 0 && mute !== key(); bar.hidden = !on; if (!on) { bar.textContent = ''; return; } const n = k => found.filter(x => x.why.includes(k)).length;
    bar.replaceChildren(h('div', { class: 'slip-t' }, h('b', {}, n('root') ? 'На другом экране Bio прилипнет к левому краю' : n('cap') ? 'Bio не займёт всю рамку' : 'На другом экране Bio съедет'), h('span', {}, `Мест, которые стоит поправить: ${found.length}`)),
      h('button', { class: 'btn', type: 'button', onclick: () => $('#openCompare').click() }, 'Посмотреть'), h('button', { class: 'btn main', type: 'button', onclick: () => heal() }, 'Исправить'), h('button', { class: 'btn icon', type: 'button', title: 'Оставить как есть', 'aria-label': 'Оставить как есть', onclick: () => { mute = key(); paint(); } }, '×'));
  }
  async function check(now) {
    clearTimeout(timer); const id = JSON.stringify([JP.S.html, JP.S.visual.base]); if (!now && id === last) return found; const my = ++run; let list = []; try { list = await look(); } catch (e) { console.error(e); } if (my !== run) return found; last = id; found = list; paint(); JP.lint(); return found;
  }
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!JP.doc || JP.asleep) return; if (document.body.classList.contains('pulling')) return soon(); check(); }, { timeout: 1500 }), 700); };
  JP.on('change', soon); JP.on('doc', soon); JP.on('state', soon); soon();
  window.JPBioCheck = { look, heal, check, issues, get found() { return found; } };
})();
