/* Вкладка «Картинки»: все места под картинки в Bio одним списком, у каждого поле для ссылки.
   Порядок такой же, как на странице. Ссылка сразу попадает в код, поэтому искать <img> не нужно. */
(function () {
  const { $ } = JP, h = (...a) => JP.ui.h(...a), T = s => JPLang.t(s);
  const SKIP = /^[.<]|^(Картинка|Заголовок \(нажимается\)|Ссылка|Подпись|Выделенный текст|Пункт|Абзац|Текст окна|Псевдо-окно|Окно по кнопке|Сообщение|Текст карточки|Текст спойлера|Содержимое вкладки|Столбик|Сетка|Ряд|Баннер Bio)$/;
  /* Пусто: заглушка, слово вместо ссылки или картинка с сайта-болванки */
  const empty = s => !/^https?:\/\//i.test(s || '') || /^https?:\/\/([\w-]+\.)*(placehold\.co|placeholder\.com|dummyimage\.com|placekitten\.com)\//i.test(s), links = t => t.match(/https:\/\/[^\s"'<>()[\]]+/gi) || [];
  /* Надпись на серой заглушке: «Your cover», «Portrait» */
  const note = s => /^data:image\/svg/i.test(s || '') ? (/<text[^>]*>([^<]*)</.exec(s.replace(/%([0-9a-f]{2})/gi, (m, x) => String.fromCharCode(parseInt(x, 16)))) || [])[1] || '' : '';
  const live = n => JP.elOf({ bio: n }), flat = e => e ? [...e.childNodes].map(x => x.textContent).join(' ').replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  const SHORT = { 'Картинка галереи': 'Галерея', 'Картинка бота': 'Бот', 'Картинка обложки': 'Обложка', 'Картинка с точками': 'Картинка' }, HEAD = '.bio-win-bar,.bio-panel-title,.bio-title,summary,h1,h2,h3,h4,h5,h6';
  const nameOf = e => { let r = JP.blockName(e); for (let p = e.parentElement; SKIP.test(r) && p; p = p.parentElement) r = JP.blockName(p); return SKIP.test(r) ? 'Картинка' : SHORT[r] || r; };
  /* Заголовок того места, где стоит картинка: окно, карточка, раскрывающийся блок или строка перед ней */
  const headOf = e => { for (let q = e, p = e.parentElement; p; q = p, p = p.parentElement) for (let x = q.previousElementSibling; x; x = x.previousElementSibling) if (x.matches(HEAD) && flat(x)) return flat(x); return ''; };
  /* Картинка в фоне тега. Ссылок в одном теге может быть несколько, у каждой своя строка */
  const BGU = /url\((['"]?)(https?:[^'")]+)\1\)/gi, bgSet = (e, k, u) => { let i = -1; e.setAttribute('style', (e.getAttribute('style') || '').replace(BGU, m => (++i === k ? `url('${u}')` : m))); };
  function spots() {
    const L = [], count = new Map(), same = new Map(); [...JP.tpl(JP.S.html).content.querySelectorAll('*')].forEach((e, n) => {
      if (JP.area && e.localName !== 'img' && e.hasAttribute('style')) [...e.getAttribute('style').matchAll(BGU)].forEach((m, k) => { const back = !e.parentElement, box = back ? 'Подложка' : 'Фон блока', c = count.get(box) || { n: 0 }; count.set(box, c); L.push({ n, id: n + '.' + k, bg: k, ns: [n], src: m[2], name: box, num: ++c.n, c, who: '', badge: false }); });
      if (e.localName !== 'img' || e.closest('[aria-hidden=true]')) return; const src = e.getAttribute('src') || '', alt = (e.getAttribute('alt') || '').trim(), bot = e.closest('.bio-bot'), set = e.closest('.bio-gallery,.bio-slides,.bio-bots'), name = e.closest('.bio-badges,.bio-badge') ? 'Бейдж' : /^avatar$/i.test(alt) ? 'Аватар' : nameOf(e), hint = /^\d*$/.test(note(src).trim()) ? '' : note(src).trim();
      /* Один и тот же аватар в каждом сообщении — одна строка: ссылка меняется везде сразу */
      const face = /^avatar$/i.test(alt), k = !set && face && !/^data:/.test(src) && src, twin = k && same.get(k); if (twin) { twin.ns.push(n); return; }
      const where = bot ? flat(bot.querySelector('.bio-bot-name')) || headOf(e) : face ? '' : [headOf(e), alt || hint].filter((x, i, A) => x && A.indexOf(x) === i).join(', '), box = set || name; const c = count.get(box) || { n: 0 }; count.set(box, c);
      const x = { n, id: String(n), ns: [n], src, name, num: ++c.n, c, who: where, badge: !!e.closest('.bio-badges,.bio-badge') }; L.push(x); if (k) same.set(k, x);
    }); L.forEach(x => { x.many = x.c.n > 1; delete x.c; }); return L;
  }
  const write = pairs => { JP.change(() => JP.editHtml(all => pairs.forEach(([x, u]) => x.ns.forEach(n => (x.bg === undefined ? all[n].setAttribute('src', u) : bgSet(all[n], x.bg, u)))))); JP.emit('redraw'); };
  /* Первая ссылка встаёт в выбранное место, остальные — в следующие пустые */
  function fill(x, U) {
    const L = spots(), i = L.findIndex(y => y.id === x.id), free = [...L.slice(i + 1), ...L.slice(0, i)].filter(x => empty(x.src) && !x.badge), pairs = [[L[i], U[0]], ...U.slice(1, free.length + 1).map((u, k) => [free[k], u])]; write(pairs);
    if (U.length > 1) JP.toast(T('Картинок вставлено:') + ' ' + pairs.length + (U.length > pairs.length ? '. ' + T('Не хватило мест для ссылок:') + ' ' + (U.length - pairs.length) : ''));
  }
  function clear(x) { const r = live(x.n) && live(x.n).getBoundingClientRect(), w = r && Math.max(40, Math.round(r.width)) || 400, z = r && Math.max(40, Math.round(r.height)) || 300; write([[x, x.bg === undefined ? JPBanner.stub(w, z, 'Picture') : `https://placehold.co/${w}x${z}?text=Picture`]]); }
  function show(n) { JP.select({ bio: n }); const e = live(n); if (!e) return; for (let p = e.parentElement; p; p = p.parentElement) if (p.localName === 'details') p.open = true; e.scrollIntoView({ block: 'center', behavior: 'instant' }); JP.mark(); }

  const KIND = { ok: ['yes', 'Из медиа Janitor'], site: ['yes', 'Картинка самого Janitor'], other: ['ask', 'Не из медиа Janitor'], typo: ['ask', 'Адрес Janitor записан с ошибкой'], demo: ['ask', 'Это пример'] };
  /* Для вкладки «Проверка»: строка на каждую сомнительную ссылку и одна общая на все верные */
  JP.picIssues = () => {
    const out = new Map(); let good = 0; spots().forEach(x => {
      const k = JPRules.media(x.src); if (!k) return; if (k === 'ok' || k === 'site') { good += x.ns.length; return; } const o = out.get(x.src); if (o) { o.count += x.ns.length; return; }
      out.set(x.src, { level: 'pic', where: 'view', line: 0, count: x.ns.length, note: x.src.replace(/^https?:\/\//i, '').slice(0, 60), msg: k === 'typo' ? 'Похоже на адрес Janitor, но записан он с ошибкой. Скопируйте ссылку из медиа ещё раз' : 'Картинка не из медиа Janitor: на сайте её может быть не видно', pick: () => { JP.tab('pics'); last = x.n; show(x.n); const r = rows.find(r => r._x.n === x.n); if (r) r.scrollIntoView({ block: 'nearest' }); } });
    }); const L = [...out.values()]; if (good) L.push({ level: 'good', where: 'view', line: 0, count: good, msg: 'Ссылки на картинки правильного вида, из медиа Janitor' }); return L;
  };

  /* Примеры картинок: квадратные, широкие и высокие, чтобы проверить, как их режет дизайн */
  let pop = null, from = null; const shut = () => { if (pop) { pop.remove(); pop = null; } }, shape = (w, z) => (w / z > 1.05 ? 'широкая' : w / z < .95 ? 'высокая' : 'квадрат');
  document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !(from && from.contains(e.target))) shut(); }, true); window.addEventListener('resize', shut);
  function samples(btn, go) {
    if (pop && from === btn) return shut(); shut(); from = btn; const seen = new Set(), L = JPSite.SAMPLE.filter(b => !seen.has(b[7]) && seen.add(b[7]));
    const box = h('div', { class: 'samples' }, L.map(b => { const t = h('small', {}), i = h('img', { alt: '', draggable: false }); i.onload = () => { t.textContent = T(shape(i.naturalWidth, i.naturalHeight)); }; i.src = b[7]; return h('button', { type: 'button', onclick: () => { shut(); go(b[7]); } }, i, h('span', { translate: 'no' }, b[0]), t); }));
    pop = h('div', { class: 'fontpop samplepop', role: 'dialog', 'aria-label': 'Примеры картинок' }, h('p', { class: 'hint', style: 'margin:0' }, 'Для примерки. На JanitorAI примеры не откроются, там нужна ссылка на вашу картинку.'), box); document.body.append(pop);
    const r = btn.getBoundingClientRect(); pop.style.maxHeight = Math.min(460, innerHeight - 16) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px'; pop.style.top = Math.max(8, Math.min(r.bottom + 4, innerHeight - pop.offsetHeight - 8)) + 'px';
    box.querySelector('button').focus({ preventScroll: true }); pop.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); if (btn.isConnected) btn.focus(); } };
  }

  let key = '', rows = [], last = -1;
  function row(x) {
    const id = 'imgurl' + x.n, pic = h('img', { alt: '', draggable: false, referrerpolicy: 'no-referrer' }), size = h('small', { translate: 'no' }), bad = h('p', { class: 'imbad', role: 'status', hidden: true });
    const inp = h('input', { type: 'text', id, placeholder: 'https://…', spellcheck: 'false', autocomplete: 'off' }), el = h('div', { class: 'imrow' });
    const warn = t => { bad.textContent = t ? T(t) : ''; bad.hidden = !t; };
    const take = t => { t = t.trim(); const now = empty(el._x.src) ? '' : el._x.src; if (t === now) return warn(''); if (!t) { warn(''); return clear(el._x); } const U = links(t); if (!U.length) return warn('Нужна ссылка, которая начинается с https://'); warn(''); fill(el._x, U); };
    inp.addEventListener('paste', e => { const t = (e.clipboardData || window.clipboardData).getData('text'); if (!links(t).length) return; e.preventDefault(); take(t); });
    inp.onchange = () => take(inp.value);
    inp.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); take(inp.value); if (!bad.hidden) return; const i = rows.indexOf(el), nx = [...rows.slice(i + 1), ...rows.slice(0, i)].find(r => empty(r._x.src)); if (nx) nx.querySelector('input').focus(); };
    inp.onfocus = () => { inp.select(); };
    pic.onerror = () => { if (!empty(el._x.src)) warn('Картинка не открылась. Проверьте ссылку'); }; pic.onload = () => { measure(); if (!empty(el._x.src)) warn(''); };
    const who = h('span', { class: 'imwho', translate: 'no' }), eg = h('button', { class: 'imeg', type: 'button', 'aria-haspopup': 'dialog', onclick: () => samples(eg, u => { last = el._x.n; write([[el._x, u]]); show(el._x.n); }) }, 'Взять пример'), mk = h('button', { class: 'imeg', type: 'button', onclick: () => { last = el._x.n; show(el._x.n); JP.editMask({ bio: el._x.n }); } }, 'Маска');
    el.append(h('button', { class: 'impic', type: 'button', title: 'Показать в превью', 'aria-label': 'Показать в превью', onclick: () => { last = x.n; show(el._x.n); } }, pic), h('div', { class: 'imin' }, h('label', { for: id }, h('b', {}, h('span', {}, x.name), x.many ? ' ' + x.num : ''), size), who, inp, bad, h('div', { class: 'imacts' }, eg, mk)));
    const many = h('p', { class: 'imwho', translate: 'no' }), measure = () => { const e = live(el._x.n); size.textContent = e && e.offsetWidth > 1 && e.offsetHeight > 1 ? `${e.offsetWidth} × ${e.offsetHeight}` : ''; };
    const kind = h('span', { class: 'imkind' }); who.after(many); inp.after(kind);
    el._set = q => {
      el._x = q; const url = empty(q.src) ? '' : q.src; el.classList.toggle('free', !url); el.classList.toggle('sel', JP.sel.some(s => q.ns.includes(s.bio)));
      if (document.activeElement !== inp || inp.value !== url && url) inp.value = url; const pv = /^(https?:|data:|img\/)/i.test(q.src) ? q.src : JPBanner.stub(120, 90, ''); if (pic.getAttribute('src') !== pv) { warn(''); pic.setAttribute('src', pv); }
      const kd = /^img\//.test(q.src) ? KIND.demo : !empty(q.src) && KIND[JPRules.media(q.src)]; eg.hidden = q.badge; mk.hidden = q.badge || q.bg !== undefined; kind.hidden = !kd; if (kd) { kind.className = 'imkind ' + kd[0]; kind.textContent = T(kd[1]); }
      measure(); many.textContent = q.ns.length > 1 ? `${T('Стоит в нескольких местах:')} ${q.ns.length}` : ''; many.hidden = q.ns.length < 2; who.textContent = q.who; who.hidden = !q.who;
    }; el._set(x); return el;
  }
  JP.drawPics = () => {
    const p = $('#pane-pics'); if (!JP.doc) return; const L = spots(), k = JSON.stringify([JPLang.lang, L.map(x => [x.id, x.name, x.num, x.many, x.badge, x.ns.length])]);
    if (k !== key || !rows.length || !rows[0].isConnected) {
      key = k; rows = []; p.textContent = '';
      if (!L.length) { p.append(h('p', { class: 'lead' }, 'В вашем Bio пока нет картинок.'), h('p', { class: 'hint' }, 'Добавьте блок «Картинка», «Обложка» или «Галерея», и места под ссылки появятся здесь.'), h('button', { class: 'btn full', onclick: () => JP.tab('banner') }, 'Открыть Bio')); return; }
      const mine = L.filter(x => !x.badge), set = L.filter(x => x.badge), put = x => { const r = row(x); rows.push(r); return r; };
      p.append(h('p', { class: 'hint' }, 'Вставьте ссылку на картинку, и она сразу встанет в код. Можно вставить несколько ссылок подряд: остальные займут следующие пустые места.'), h('p', { class: 'imleft', role: 'status' }), h('p', { class: 'hint imask' }, 'Жёлтые ссылки ведут не в медиа Janitor. Здесь они работают, но на сайте такие картинки могут не показаться. Загрузите их в медиа Janitor и вставьте ссылку вида ', h('span', { translate: 'no' }, 'ella.janitorai.com/media-approved/…')), h('div', { class: 'imlist' }, mine.map(put)));
      if (set.length) p.append(h('details', { class: 'imset' }, h('summary', {}, 'Бейджи JanitorAI: ', h('span', { translate: 'no' }, String(set.length))), h('p', { class: 'hint' }, 'Эти картинки уже со своими ссылками. Менять их обычно не нужно.'), h('div', { class: 'imlist' }, set.map(put))));
    } else rows.forEach(r => r._set(L.find(x => x.id === r._x.id)));
    const all = L.filter(x => !x.badge), no = all.filter(x => empty(x.src)).length, s = p.querySelector('.imleft'); if (s) { s.textContent = no ? `${T('Осталось вставить:')} ${no} ${T('из')} ${all.length}` : T('Все ссылки на месте'); s.hidden = !all.length; } const ask = p.querySelector('.imask'); if (ask) ask.hidden = !L.some(x => !empty(x.src) && /other|typo/.test(JPRules.media(x.src)));
    /* Щёлкнули картинку в превью: её строка сама находится в списке */
    const on = rows.find(r => r.classList.contains('sel')), n = on ? on._x.n : -1; if (n !== last) { last = n; if (on) { const d = on.closest('details'); if (d) d.open = true; requestAnimationFrame(() => on.scrollIntoView({ block: 'nearest' })); } }
  };
})();
