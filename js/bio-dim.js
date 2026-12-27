/* Текст, который сливается с фоном. Чаще всего это блок светлого стиля на странице без дизайна: за ним тёмная рамка сайта.
   Цвета меряются на странице в превью. Редактор предлагает надеть дизайн того же стиля или сделать текст светлее либо темнее. */
(function () {
  if (window.JPArea !== 'bio') return;
  const { $ } = JP, B = JPBio, h = (...a) => JP.ui.h(...a), LOW = 1.75, GOOD = 5;
  const nums = c => { const m = String(c).match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : null; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), says = e => [...e.childNodes].some(n => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.data));
  /* Фон под текстом. Картинка, узор или полупрозрачный перелив: судить нельзя, ответ пустой */
  function ground(e, slot, V) {
    const wash = []; for (let x = e; x; x = x.parentElement) {
      const c = V.getComputedStyle(x); if (c.filter !== 'none' && !/drop-shadow/.test(c.filter) || c.mixBlendMode !== 'normal' || c.backdropFilter && c.backdropFilter !== 'none') return null; if (c.backgroundImage !== 'none') return null;
      const b = nums(c.backgroundColor); if (b && b[3] > 0) { wash.push(b); if (b[3] === 1) break; }
    } let g = [29, 12, 49, 1]; wash.reverse().forEach(b => { g = over(b, g); }); return g;
  }
  function look() {
    const d = JP.doc, slot = d && d.getElementById('jp-bio'); if (!slot) return []; const V = d.defaultView, out = [], all = [...slot.querySelectorAll('*')], paint = all.filter(x => { const c = V.getComputedStyle(x); return x.localName === 'img' || c.backgroundImage !== 'none' || (nums(c.backgroundColor) || [0, 0, 0, 0])[3] > .3; });
    for (const e of all) {
      if (out.length > 60) break; if (!e.dataset.jps || !says(e) || e.closest('.bio-hook') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const c = V.getComputedStyle(e), t = nums(c.webkitTextFillColor || c.color); if (!t || t[3] < .35 || c.textShadow !== 'none' || parseFloat(c.webkitTextStrokeWidth) > 0 || /text/.test(c.webkitBackgroundClip) || e.closest('[aria-hidden]')) continue;
      const g = ground(e, slot, V); if (!g || ratio(over(t, g), g) >= LOW) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 6) continue;
      /* Под текстом может лежать соседний слой со своим фоном */
      const x = r.left + r.width / 2, y = r.top + r.height / 2; if (paint.some(p => { if (p === e || p.contains(e) || e.contains(p)) return false; const q = p.getBoundingClientRect(); return q.left <= x && q.right >= x && q.top <= y && q.bottom >= y; })) continue;
      out.push({ n: +e.dataset.jps, t: over(t, g), g });
    } return out;
  }
  let found = [], mute = '', last = '', timer = 0; const key = () => found.map(x => x.n).join();
  /* Стиль, из которого взят блок, если сама страница ещё без дизайна */
  const pack = () => { const R = JP.tpl(JP.S.html).content, now = JPBioSkin.of(R); if (now && now !== 'none') return ''; const all = R.querySelectorAll('*'), f = found.map(x => all[x.n] && all[x.n].closest('.bio-fan')).find(Boolean), c = f && [...f.classList].find(x => x.startsWith('bio-k-')); return c && JPBioSkin.SKIN[c.slice(6)] ? c.slice(6) : ''; };
  /* Оттенок остаётся своим: цвет сдвигается к белому или к чёрному, пока текст не прочтётся */
  const readable = (t, g) => { const to = lum(g) < .2 ? [255, 255, 255] : [0, 0, 0]; for (let k = .1; k < 1; k += .1) { const c = t.slice(0, 3).map((v, i) => v + (to[i] - v) * k); if (ratio(c, g) >= GOOD) return hex(c); } return hex(to); };
  const heal = () => { if (!found.length) return; const L = found; JP.change(S => { const f = JP.area.inline(), all = [...f.querySelectorAll('*')], d = f.ownerDocument.createElement('div'); L.forEach(x => all[x.n] && B.setCss(all[x.n], 'color', readable(x.t, x.g))); d.append(f); S.html = d.innerHTML; S.visual.base = {}; }); JP.emit('state'); JP.toast(`Исправлено мест: ${L.length}. Вернуть: Ctrl+Z`); };
  const go = x => { JP.select({ bio: x.n }); const e = JP.elOf({ bio: x.n }); if (e) e.scrollIntoView({ block: 'center' }); };
  const issues = () => found.slice(0, 6).map(x => ({ level: 'risk', where: 'view', line: 0, msg: 'Текст сливается с фоном: его почти не видно', pick: () => go(x), heal }));
  const bar = h('div', { class: 'slip', id: 'slipDim', role: 'status', hidden: true }); $('#stage').before(bar);
  function paint() {
    const on = found.length > 0 && mute !== key(); bar.hidden = !on; if (!on) { bar.textContent = ''; return; } const k = pack(), light = lum(found[0].g) < .2;
    bar.replaceChildren(h('div', { class: 'slip-t' }, h('b', {}, 'Текст сливается с фоном'), h('span', {}, k ? 'Этот блок рассчитан на фон своего стиля' : `Мест, которые стоит поправить: ${found.length}`)),
      k ? h('button', { class: 'btn main', type: 'button', onclick: () => JPBioReady.wearSkin(k) }, h('span', {}, 'Надеть дизайн'), h('span', { translate: 'no' }, '\u00a0' + JPBioSkin.SKIN[k][0])) : h('button', { class: 'btn', type: 'button', onclick: () => go(found[0]) }, 'Показать'),
      h('button', { class: k ? 'btn' : 'btn main', type: 'button', onclick: heal }, light ? 'Сделать текст светлее' : 'Сделать текст темнее'), h('button', { class: 'btn icon', type: 'button', title: 'Оставить как есть', 'aria-label': 'Оставить как есть', onclick: () => { mute = key(); paint(); } }, '×'));
  }
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => { if (!JP.doc || JP.asleep) return; if (document.body.classList.contains('pulling')) return soon(); const was = key(); found = look(); paint(); if (key() !== was) JP.lint(); }, 900); };
  ['change', 'state', 'doc'].forEach(k => JP.on(k, soon)); soon();
  window.JPBioDim = { look, heal, issues, pack, get found() { return found; } };
})();
