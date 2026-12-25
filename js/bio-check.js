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
  const shift = e => { const m = SHIFT.exec(B.getCss(e, 'transform')); return m ? { x: m[3] === '%' ? 0 : +m[2], y: m[5] === '%' ? 0 : +(m[4] || 0), px: m[3] !== '%', all: m[0], yu: (m[4] || '0') + (m[5] || 'px') } : null; };
  /* Кого вообще стоит мерить: широкие размеры в пикселях, сдвиги и жёсткая высота у текста */
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  const suspect = (e, top) => { const w = px(B.getCss(e, 'width')), s = shift(e), H = px(B.getCss(e, 'height')); return w >= 97 || top && w || s && s.px && (Math.abs(s.x) >= 8 || top && Math.abs(s.y) >= 1) || H > 24 && own(e); };
  /* Лента, которую листают вбок, и ширина с потолком в процентах и так ведут себя хорошо */
  const calm = e => { if (/%|fit|min\(/.test(B.getCss(e, 'max-width'))) return true; for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(B.getCss(p, 'overflow-x') + B.getCss(p, 'overflow'))) return true; return false; };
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
    [['desk', DESK], ['far', FAR], ['phone', PHONE]].forEach(([k, z]) => { size(slot, z); M.forEach(([e, x]) => { if (!G.has(e)) G.set(e, {}); const seen = x.getClientRects().length > 0; G.get(e)[k] = { w: x.offsetWidth, h: x.offsetHeight, over: x.scrollHeight - x.clientHeight, full: seen ? full(x) : 0, seen }; }); }); size(slot, DESK);
    const out = [], fluid = new Set(); let page = DESK[1]; const root = T.length === 1 && T[0]; if (root) { const x = at.get(+root.dataset.jps), c = x && V.getComputedStyle(x); if (c) page = x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); }
    M.forEach(([e, x]) => {
      const n = +e.dataset.jps, g = G.get(e), top = T.includes(e), w = px(B.getCss(e, 'width')), s = shift(e), H = px(B.getCss(e, 'height')), to = {}, why = new Set(); let tx = null;
      if (top) {
        /* Самый внешний блок сайт сам растягивает на всю рамку */
        if (w && (w > PHONE[1] || w > DESK[1] * .8)) { Object.assign(to, { width: '', 'max-width': '', 'min-width': '' }); why.add('root'); fluid.add(e); }
        if (s && s.px && (Math.abs(s.x) >= 2 || Math.abs(s.y) >= 2)) { tx = ''; if (Math.abs(s.x) >= 8) why.add('root'); }
      } else {
        const F = g.desk.full, r = F ? w / F : 0;
        if (w >= 97 && !calm(e) && g.desk.seen && (r >= .5 || w > g.phone.full + 4)) { to.width = r >= .92 ? '100%' : r1(r * 100) + '%'; if (e.localName === 'img') to.height = B.getCss(e, 'aspect-ratio') || !px(B.getCss(e, 'height')) ? B.getCss(e, 'height') : 'auto'; why.add('width'); fluid.add(e); }
        if (s && s.px && Math.abs(s.x) >= 8 && g.desk.seen) {
          const wide = g.desk.w >= page * .85, grows = fluid.has(e) || g.far.w > g.desk.w * 1.25;
          tx = wide ? '0px' : grows ? r1(s.x / Math.max(1, g.desk.w) * 100) + '%' : `calc(${SLOT}*${(s.x / DESK[1]).toFixed(3)})`; if (wide || Math.abs(s.x) >= 16) why.add('shift');
          /* В ряду и в сетке сдвиг вверх на свою высоту это перенос на соседнее место: он тоже считается от блока */
          if (Math.abs(s.y) > g.desk.h * .5 && /grid|flex/.test(V.getComputedStyle(x.parentElement).display) && grows) s.yu = r1(s.y / g.desk.h * 100) + '%';
        }
      }
      if (H > 24 && own(e) && !/hidden|auto|scroll|clip/.test(B.getCss(e, 'overflow') + B.getCss(e, 'overflow-y')) && ['desk', 'far', 'phone'].some(k => g[k].seen && g[k].over > 3)) { to.height = ''; to['max-height'] = ''; if (!B.getCss(e, 'min-height')) to['min-height'] = H + 'px'; why.add('high'); }
      if (why.size) out.push({ n, why: [...why], to, tx, s, w });
    });
    slot.replaceChildren(); return out;
  }
  const apply = (e, x) => {
    Object.entries(x.to).forEach(([k, v]) => B.setCss(e, k, v)); if (x.tx === null || !x.s) return;
    const now = B.getCss(e, 'transform').replace(x.s.all, x.tx === '' || x.tx === '0px' && /^0/.test(x.s.yu) ? '' : `translate(${x.tx},${x.s.yu})`).trim(); B.setCss(e, 'transform', now);
  };
  let found = [], mute = '', last = '', run = 0, timer = 0;
  const WHY = { root: 'Вся страница закреплена в пикселях: на широком окне она прилипнет к левому краю, а на телефоне обрежется', width: 'Ширина закреплена в пикселях: на другом экране блок не растянется и не сожмётся', shift: 'Блок сдвинут вбок на пиксели: на другом экране он окажется не на своём месте', high: 'Высота закреплена, а тексту в ней тесно: он наедет на соседей' };
  const heal = async only => {
    const list = only ? [only] : await look(); if (!list.length) { found = []; paint(); return JP.toast('Всё в порядке: Bio тянется вместе с экраном'); }
    JP.change(S => { const f = JP.area.inline(), all = [...f.querySelectorAll('*')], d = document.createElement('div'); list.forEach(x => all[x.n] && apply(all[x.n], x)); d.append(f); S.html = d.innerHTML; S.visual.base = {}; }); JP.emit('state');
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
    bar.replaceChildren(h('div', { class: 'slip-t' }, h('b', {}, n('root') ? 'На другом экране Bio прилипнет к левому краю' : 'На другом экране Bio съедет'), h('span', {}, `Мест, закреплённых в пикселях: ${found.length}`)),
      h('button', { class: 'btn', type: 'button', onclick: () => $('#openCompare').click() }, 'Посмотреть'), h('button', { class: 'btn main', type: 'button', onclick: () => heal() }, 'Исправить'), h('button', { class: 'btn icon', type: 'button', title: 'Оставить как есть', 'aria-label': 'Оставить как есть', onclick: () => { mute = key(); paint(); } }, '×'));
  }
  async function check(now) {
    clearTimeout(timer); const id = JSON.stringify([JP.S.html, JP.S.visual.base]); if (!now && id === last) return found; const my = ++run; let list = []; try { list = await look(); } catch (e) { console.error(e); } if (my !== run) return found; last = id; found = list; paint(); JP.lint(); return found;
  }
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (!JP.doc || JP.asleep) return; if (document.body.classList.contains('pulling')) return soon(); check(); }), 700); };
  JP.on('change', soon); JP.on('doc', soon); JP.on('state', soon); soon();
  window.JPBioCheck = { look, heal, check, issues, get found() { return found; } };
})();
