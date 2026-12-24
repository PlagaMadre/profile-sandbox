/* Боты внутри Bio: блок «Бот» и контейнер «Полка ботов». Данные берутся из импортированной страницы профиля,
   а в коде остаются обычные картинка, имя, текст и ссылка — их можно менять, убирать и возвращать по одному. */
(function () {
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), https = s => (/^https:/.test(s || '') ? s : '');
  const plain = s => { const t = document.createElement('template'); t.innerHTML = (s || '').replace(/<\/(p|div|h\d|li)>|<br[^>]*>/gi, '$& '); return t.content.textContent.replace(/\s+/g, ' ').trim(); };
  const cut = (s, n) => { if (s.length <= n) return s; const a = s.slice(0, n), e = Math.max(...['. ', '! ', '? ', '… ', '” '].map(x => a.lastIndexOf(x))); return e > n * .45 ? a.slice(0, e + 1) : a.slice(0, a.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…'; };
  const cap = s => ({ anypov: 'AnyPOV', deaddove: 'Dead Dove', oc: 'OC' }[s] || s[0].toUpperCase() + s.slice(1));
  function data() {
    const d = window.JP && JP.me && JP.me.data, mine = !!(d && d.bots.length);
    return { mine, bots: mine ? d.bots.map(b => ({ name: b.name, chats: b.chats, tokens: b.tokens, text: cut(plain(b.desc), 220), tags: (b.tags || []).map(t => t[2]), url: https(b.url), pic: b.net || https(b.img), show: b.img || b.net }))
      : JPSite.SAMPLE.map(b => ({ name: b[0], chats: b[1], tokens: b[2], text: cut(plain(b[6]), 220), tags: b[5].split(' ').filter(t => t[0] !== '#').map(cap), url: '', pic: b[7], show: b[7] })) };
  }
  const LINE = '1px solid var(--bio-line)', B = 'var(--bio-radius)';
  /* Части карточки: [ключ, название, селектор, разметка, где лежит] */
  const PART = [
    ['pic', 'Картинка', '.bio-bot-pic', b => `<a class="bio-bot-pic" href="${esc(b.url) || '#'}"><img src="${esc(b.pic) || 'img/bot1.webp'}" alt="${esc(b.name)}"></a>`, ''],
    ['name', 'Имя', '.bio-bot-name', b => `<div class="bio-bot-name">${esc(b.name)}</div>`, '.bio-bot-info'],
    ['text', 'Описание', '.bio-bot-text', b => `<div class="bio-bot-text">${esc(b.text) || 'A few words about this bot.'}</div>`, '.bio-bot-info'],
    ['tags', 'Теги', '.bio-bot-tags', b => `<div class="bio-bot-tags">${(b.tags.length ? b.tags : ['Tag']).slice(0, 4).map(t => `<span>${esc(t)}</span>`).join('')}</div>`, '.bio-bot-info'],
    ['nums', 'Чаты и токены', '.bio-bot-nums', b => `<div class="bio-bot-nums"><span>${esc(b.chats)} chats</span><span>${esc(b.tokens)} tokens</span></div>`, '.bio-bot-info'],
    ['go', 'Кнопка', '.bio-bot-go', b => `<a class="bio-bot-go" href="${esc(b.url) || '#'}">Start a chat</a>`, '.bio-bot-info']
  ];
  const ALL = PART.map(p => p[0]), VIEW = [['', 'Карточка'], ['bio-bot-row', 'Строка'], ['bio-bot-over', 'Постер'], ['bio-bot-round', 'Круглый портрет']];
  const make = (b, view = '', keys = ALL) => { const on = p => keys.includes(p[0]); return `<div class="bio-bot${view ? ' ' + view : ''}">${on(PART[0]) ? PART[0][3](b) : ''}<div class="bio-bot-info">${PART.slice(1).filter(on).map(p => p[3](b)).join('')}</div></div>`; };
  const DEMO = { name: 'Bot name', chats: '1.6k', tokens: '2.1k', text: '', tags: [], url: '', pic: 'img/bot1.webp' };

  Object.assign(JPBanner.BLOCKS, {
    bot: ['Бот', make(DEMO, 'bio-bot-row'), `.bio-bot { position: relative; display: flex; flex-direction: column; box-sizing: border-box; min-width: 0; overflow: hidden; color: var(--bio-text); background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }
.profile-about-me a.bio-bot-pic { position: relative; display: block; flex: none; overflow: hidden; aspect-ratio: 4 / 5; }
.profile-about-me .bio-bot-pic img { position: absolute; left: 0; top: 0; display: block; width: 100%; height: 100%; max-width: none; margin: 0; object-fit: cover; object-position: 50% 15%; border-radius: 0; transition: transform .4s; }
.profile-about-me .bio-bot:hover .bio-bot-pic img { transform: scale(1.04); }
.bio-bot-info { display: flex; flex: 1; flex-direction: column; gap: 8px; box-sizing: border-box; min-width: 0; padding: 14px 16px 16px; }
.bio-bot-info:empty { display: none; }
.bio-bot-name { font-size: 18px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }
.bio-bot-text { display: -webkit-box; overflow: hidden; font-size: 14px; line-height: 1.5; -webkit-box-orient: vertical; -webkit-line-clamp: 5; }
.bio-bot-tags { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 13px; line-height: 1.4; color: var(--bio-accent); }
.bio-bot-nums { display: flex; flex-wrap: wrap; gap: 2px 16px; margin-top: auto; font-size: 13px; line-height: 1.4; opacity: .75; }
.profile-about-me a.bio-bot-go { display: block; margin-top: 4px; padding: 9px 14px; text-align: center; font-size: 14px; font-weight: 700; line-height: 1.3; text-decoration: none; color: var(--bio-bg); background: var(--bio-accent); border-radius: ${B}; }
.profile-about-me a.bio-bot-go:hover { filter: brightness(1.12); }`],
    bots: ['Полка ботов', `<div class="bio-bots bio-cols-3">${make(DEMO)}</div>`, `.bio-bots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
@media (max-width: 640px) {
  .bio-banner .bio-bots:not(.bio-cols-1) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
}`]
  });
  Object.assign(JPBlocks.MOD, {
    'bio-bot-row': `.bio-bot-row { flex-direction: row; }\n.profile-about-me .bio-bot-row > a.bio-bot-pic { width: 34%; max-width: 200px; min-height: 170px; aspect-ratio: auto; }`,
    'bio-bot-over': `.bio-bot-over { display: grid; grid-template-columns: minmax(0, 1fr); }\n.bio-bot-over::before { content: ""; grid-area: 1 / 1; padding-top: 133%; }\n.profile-about-me .bio-bot-over > a.bio-bot-pic { position: absolute; left: 0; top: 0; width: 100%; height: 100%; aspect-ratio: auto; }\n.bio-bot-over > .bio-bot-info { position: relative; grid-area: 1 / 1; align-self: end; padding-top: 56px; color: #fff; background: linear-gradient(0deg, rgba(0, 0, 0, .88) 30%, rgba(0, 0, 0, 0)); pointer-events: none; }\n.bio-bot-over > .bio-bot-info > a { pointer-events: auto; }\n.bio-bot-over .bio-bot-text { -webkit-line-clamp: 2; }`,
    'bio-bot-round': `.bio-bot-round { align-items: center; text-align: center; }\n.profile-about-me .bio-bot-round > a.bio-bot-pic { width: 62%; max-width: 180px; margin-top: 18px; aspect-ratio: 1; border-radius: 50%; }\n.bio-bot-round > .bio-bot-info { width: 100%; }\n.bio-bot-round .bio-bot-tags, .bio-bot-round .bio-bot-nums { justify-content: center; }`,
    'bio-bots-strip': `.bio-banner .bio-bots.bio-bots-strip { display: flex; overflow-x: auto; padding-bottom: 8px; }\n.bio-bots-strip > .bio-bot { flex: 0 0 230px; }`
  });
  Object.assign(JPBlocks.NAMES, { 'bio-bot-info': 'Текст карточки бота', 'bio-bot-pic': 'Картинка бота', 'bio-bot-name': 'Имя бота', 'bio-bot-text': 'Описание бота', 'bio-bot-tags': 'Теги бота', 'bio-bot-nums': 'Чаты и токены', 'bio-bot-go': 'Кнопка бота' });

  const norm = s => (s || '').replace(/\s+/g, ' ').trim(), used = root => [...root.querySelectorAll('.bio-bot')];
  const match = (e, L = data().bots) => { const a = e.querySelector('a.bio-bot-pic, a.bio-bot-go'), u = a && https(a.getAttribute('href')), n = norm((e.querySelector('.bio-bot-name') || { textContent: '' }).textContent) || ((e.querySelector('img') || { alt: '' }).alt); return u && L.find(b => b.url === u) || L.find(b => norm(b.name) === norm(n)); };
  /* Меняет бота в готовой карточке: оформление и убранные части остаются как были */
  function fill(e, b) {
    const pic = e.querySelector('.bio-bot-pic img'), t = document.createElement('template'); if (pic) { pic.setAttribute('src', b.pic || 'img/bot1.webp'); pic.setAttribute('alt', b.name); }
    e.querySelectorAll('a.bio-bot-pic, a.bio-bot-go').forEach(a => a.setAttribute('href', b.url || '#')); const n = e.querySelector('.bio-bot-name'); if (n) n.textContent = b.name;
    PART.filter(p => /text|tags|nums/.test(p[0])).forEach(p => { const x = e.querySelector(p[2]); if (!x) return; t.innerHTML = p[3](b); x.replaceChildren(...t.content.firstChild.childNodes); });
  }
  const spare = n => { const { bots } = data(), have = used(JP.tpl(JP.S.html).content).map(e => match(e, bots)); const free = bots.filter(b => !have.includes(b)); return (free.length ? free : bots).slice(0, n); };
  /* Что вставить по кнопке «Добавить» */
  const html = k => (k === 'bots' ? `<div class="bio-bots bio-cols-3">${spare(3).map(b => make(b)).join('')}</div>` : make(spare(1)[0] || DEMO, 'bio-bot-row'));

  /* Боты строками в выпадающем списке */
  const pickHtml = b => `<a class="bio-pick" href="${esc(b.url) || '#'}"><img src="${esc(b.pic) || 'img/bot1.webp'}" alt=""><span><b>${esc(b.name)}</b><small>${esc(b.chats)} chats</small></span></a>`, pickOf = (e, L = data().bots) => { const u = https(e.getAttribute('href')), n = norm((e.querySelector('b') || {}).textContent); return u && L.find(b => b.url === u) || L.find(b => norm(b.name) === n); };
  const picks = n => data().bots.slice(0, n).map(pickHtml).join(''), shelf = (n, view, keys) => `<div class="bio-bots bio-cols-3">${data().bots.slice(0, n).map(b => make(b, view, keys)).join('')}</div>`;
  const addPick = (n, b) => { JP.sel = [{ bio: n }]; JP.change(() => JP.editHtml(all => { const x = JP.tpl(pickHtml(b)).content.firstChild, L = all[n].querySelectorAll(':scope > .bio-pick'); L.length ? L[L.length - 1].after(x) : all[n].prepend(x); })); JP.emit('select'); }, pickNames = n => { const e = JP.elOf({ bio: n }), { bots } = data(); return e ? [...e.querySelectorAll('.bio-pick')].map(x => (pickOf(x, bots) || {}).name) : []; };

  /* ---------- выбор бота ---------- */
  let pop = null, from = null; const shut = () => { if (pop) { pop.remove(); pop = null; } };
  document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target)) shut(); }, true); window.addEventListener('resize', shut);
  function pick(btn, go, has) {
    if (pop && from === btn) return shut(); shut(); from = btn; const { h } = JP.ui, D = data(), q = h('input', { type: 'text', placeholder: 'Найти бота', 'aria-label': 'Найти бота' }), ls = h('div', { class: 'fontls botls' });
    const draw = () => { const s = q.value.trim().toLowerCase(), H = has ? has() : []; ls.textContent = ''; const L = D.bots.filter(b => !s || (b.name + ' ' + b.tags.join(' ')).toLowerCase().includes(s)); ls.append(...L.map(b => h('button', { type: 'button', onclick: () => { go(b); if (has) draw(); else shut(); } }, h('img', { src: b.show || b.pic, alt: '', referrerpolicy: 'no-referrer' }), h('span', { translate: 'no' }, b.name), H.some(x => x === b.name) && h('small', {}, 'есть')))); if (!L.length) ls.append(h('p', { class: 'hint' }, 'Такого бота нет.')); };
    q.oninput = draw; draw(); pop = h('div', { class: 'fontpop', role: 'dialog', 'aria-label': 'Выбор бота' }, D.bots.length > 6 && q, ls, !D.mine && h('p', { class: 'hint', style: 'margin:0' }, 'Это боты из примера. Загрузите страницу своего профиля, и здесь будут ваши.'), !D.mine && h('button', { class: 'btn', onclick: () => { shut(); JP.me.list.length ? JP.me.people() : JP.me.open(); } }, JP.me.list.length ? 'Мои профили' : 'Загрузить мой профиль')); document.body.append(pop);
    const r = btn.getBoundingClientRect(), H = Math.min(430, innerHeight - 16); Object.assign(pop.style, { maxHeight: H + 'px', left: Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px' }); pop.style.top = Math.max(8, Math.min(r.bottom + 4, innerHeight - pop.offsetHeight - 8)) + 'px';
    (pop.querySelector('input') || pop.querySelector('button')).focus({ preventScroll: true }); pop.onkeydown = e => { const L = [...ls.querySelectorAll('button')], i = L.indexOf(document.activeElement); if (e.key === 'Escape') { e.stopPropagation(); shut(); btn.isConnected && btn.focus(); } else if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const n = L[i + (e.key === 'ArrowDown' ? 1 : -1)]; n && n.focus(); } };
  }

  /* ---------- настройки в инспекторе ---------- */
  function settings(el) {
    const { h, opts, field, cssApi } = JP.ui, out = [], bot = el.closest('.bio-bot[data-jps]'), shelf = el.closest('.bio-bots[data-jps]'), D = data(), views = VIEW.map(v => v[0]).filter(Boolean);
    const edit = fn => { JP.change(() => JP.editHtml((all, root) => fn(all, root))); JP.emit('redraw'); }, viewOf = e => views.find(v => e && e.classList.contains(v)) || '', sel = (id, l, L, v, go) => { const s = h('select', { id }, opts(L, v)); s.onchange = () => go(s.value); return h('div', { class: 'field' }, h('label', { for: id }, l), s); };
    if (bot) {
      const n = +bot.dataset.jps, now = match(bot, D.bots), b = h('button', { class: 'botpick', type: 'button', 'aria-haspopup': 'dialog', onclick: () => pick(b, x => { edit(all => fill(all[n], x)); if (D.mine && (!x.url || !x.pic)) JP.toast('У этого бота нет ссылки или картинки. Загрузите страницу своего профиля ещё раз'); }) }, h('img', { src: now && now.show || (bot.querySelector('img') || { src: 'img/bot1.webp' }).src, alt: '', referrerpolicy: 'no-referrer' }), h('span', { translate: 'no' }, norm((bot.querySelector('.bio-bot-name') || { textContent: '' }).textContent) || (now ? now.name : 'Bot')), h('small', {}, 'сменить'));
      out.push(b, sel('botv', 'Вид', VIEW, viewOf(bot), v => edit(all => { all[n].classList.remove(...views); if (v) all[n].classList.add(v); })));
      out.push(h('div', { class: 'partbox', role: 'group', 'aria-label': 'Из чего состоит карточка' }, PART.map(p => { const on = !!bot.querySelector(p[2]), c = h('input', { type: 'checkbox', checked: on }); c.onchange = () => { const src = now || { ...DEMO, name: norm((bot.querySelector('.bio-bot-name') || { textContent: '' }).textContent) || DEMO.name }; JP.sel = [{ bio: n }]; edit(all => { const e = all[n]; if (!c.checked) { e.querySelectorAll(p[2]).forEach(x => x.remove()); return; } let box = p[4] ? e.querySelector(p[4]) : e; if (!box) { box = e.ownerDocument.createElement('div'); box.className = p[4].slice(1); e.append(box); } const x = JP.tpl(p[3](src)).content.firstChild, next = p[4] ? PART.slice(PART.indexOf(p) + 1).map(q => box.querySelector(':scope > ' + q[2])).find(Boolean) : box.firstChild; box.insertBefore(x, next || null); }); }; return h('label', { class: 'check' }, c, p[1]); })));
    }
    const one = el.closest('.bio-pick[data-jps]'), dr = el.closest('.bio-drop[data-jps]');
    if (one) { const n = +one.dataset.jps, now = pickOf(one, D.bots), b = h('button', { class: 'botpick', type: 'button', 'aria-haspopup': 'dialog', onclick: () => pick(b, x => edit(all => { const t = JP.tpl(pickHtml(x)).content.firstChild, e = all[n]; e.setAttribute('href', t.getAttribute('href')); ['img', 'b', 'small'].forEach(q => { const a = e.querySelector(q), z = t.querySelector(q); if (!a) return; if (q === 'img') a.setAttribute('src', z.getAttribute('src')); else a.textContent = z.textContent; }); })) }, h('img', { src: now && now.show || (one.querySelector('img') || { src: 'img/bot1.webp' }).src, alt: '', referrerpolicy: 'no-referrer' }), h('span', { translate: 'no' }, norm((one.querySelector('b') || { textContent: '' }).textContent)), h('small', {}, 'сменить')); out.push(b); }
    else if (dr && !bot && !shelf && (el === dr || el.matches('.bio-drop-list, .bio-drop > summary'))) { const l = dr.querySelector(':scope > .bio-drop-list'); if (l) { const n = +l.dataset.jps, now = l.querySelector(':scope > .bio-grid') ? 'grid' : l.querySelector(':scope > .bio-pick') ? 'bots' : 'links'; out.push(sel('dropk', 'Что в списке', [['bots', 'Боты'], ['links', 'Ссылки'], ['grid', 'Сетка с блоками']], now, v => { JP.sel = [{ bio: +dr.dataset.jps }]; edit(all => { all[n].innerHTML = JPStock.drop[v](); }); JP.toast('Содержимое списка заменено. Вернуть: Ctrl+Z'); })); } }
    if (shelf && (el === shelf || !bot)) {
      const n = +shelf.dataset.jps, strip = shelf.classList.contains('bio-bots-strip'), N = +(/bio-cols-(\d+)/.exec(shelf.className) || [0, 3])[1], d = { bio: n };
      out.push(sel('botsv', 'Вид карточек', VIEW, viewOf(shelf.querySelector(':scope > .bio-bot')), v => edit(all => { /* строке нужна ширина, поэтому она идёт в одну колонку */ const was = !!all[n].querySelector(':scope > .bio-bot-row'), now = v === 'bio-bot-row'; if (now !== was && (now ? N > 1 : N === 1)) { all[n].classList.remove('bio-cols-' + N); all[n].classList.add('bio-cols-' + (now ? 1 : 3)); } all[n].querySelectorAll(':scope > .bio-bot').forEach(e => { e.classList.remove(...views); if (v) e.classList.add(v); }); })), sel('botsl', 'Раскладка', [['', 'Сетка'], ['bio-bots-strip', 'Лента вбок']], strip ? 'bio-bots-strip' : '', v => edit(all => all[n].classList.toggle('bio-bots-strip', !!v))));
      if (!strip) out.push(h('div', { class: 'field' }, h('label', {}, 'Колонок'), h('div', { class: 'stepper' }, [['−', -1, 'меньше'], ['+', 1, 'больше']].flatMap(([t, k, w], i) => [i ? h('output', {}, N) : '', h('button', { disabled: N + k < 1 || N + k > 6, 'aria-label': 'Колонок: ' + w, onclick: () => edit(all => { all[n].classList.remove('bio-cols-' + N); all[n].classList.add('bio-cols-' + (N + k)); }) }, t)]))));
      out.push(field({ l: 'Промежуток', t: 'range', min: 0, max: 60, p: 'gap' }, cssApi(() => JP.ownSel(d), () => JP.elOf(d), () => JP.peekBase0(d) || '\0')));
      out.push(h('div', { class: 'partbox', role: 'group', 'aria-label': 'Из чего состоят карточки' }, PART.map(p => { const L = [...shelf.querySelectorAll(':scope > .bio-bot')], have = L.filter(e => e.querySelector(p[2])).length, c = h('input', { type: 'checkbox', checked: have > 0 && have === L.length }); c.indeterminate = have > 0 && have < L.length; c.onchange = () => { const on = c.checked, src = L.map(e => match(e, D.bots) || DEMO); edit(all => [...all[n].querySelectorAll(':scope > .bio-bot')].forEach((e, i) => { const old = e.querySelector(p[2]); if (!on) { old && old.remove(); return; } if (old) return; let box = p[4] ? e.querySelector(p[4]) : e; if (!box) { box = e.ownerDocument.createElement('div'); box.className = p[4].slice(1); e.append(box); } const next = p[4] ? PART.slice(PART.indexOf(p) + 1).map(q => box.querySelector(':scope > ' + q[2])).find(Boolean) : box.firstChild; box.insertBefore(JP.tpl(p[3](src[i])).content.firstChild, next || null); })); }; return h('label', { class: 'check' }, c, p[1]); })));
    }
    return out;
  }
  /* Полка: выбранный бот добавляется в вид остальных карточек */
  const addTo = (n, b) => { JP.sel = [{ bio: n }]; JP.change(() => JP.editHtml(all => { const e = all[n], a = e.querySelector(':scope > .bio-bot'), v = VIEW.map(x => x[0]).find(x => x && a && a.classList.contains(x)) || '', keys = a ? PART.filter(p => a.querySelector(p[2])).map(p => p[0]) : ALL; e.append(JP.tpl(make(b, v, keys)).content.firstChild); })); JP.emit('select'); };
  const names = n => { const e = JP.elOf({ bio: n }), { bots } = data(); return e ? used(e).map(x => (match(x, bots) || {}).name) : []; };
  window.JPBots = { picks, shelf, addPick, pickNames, pickOf, data, html, pick, fill, match, settings, addTo, names };
})();
