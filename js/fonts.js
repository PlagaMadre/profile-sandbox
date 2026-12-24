/* Выбор шрифта: список по группам, каждое название написано своим шрифтом. */
(function () {
  const h = JP.ui.h; let pop = null, from = null, loaded = false;
  const load = () => { if (loaded) return; loaded = true; JPSite.FONT_URLS.forEach(u => document.head.append(h('link', { rel: 'stylesheet', href: u }))); };
  const shut = back => { if (!pop) return; pop.remove(); pop = null; from.setAttribute('aria-expanded', 'false'); if (back) from.focus({ preventScroll: true }); };
  function open(b, val, pick) {
    if (pop) { const same = from === b; shut(); if (same) return; } load(); from = b; b.setAttribute('aria-expanded', 'true');
    const find = h('input', { type: 'text', placeholder: 'Найти шрифт', 'aria-label': 'Найти шрифт', spellcheck: 'false' }), cyr = h('input', { type: 'checkbox' }), ls = h('div', { class: 'fontls', role: 'listbox', 'aria-label': 'Шрифты' });
    const row = (f, name) => h('button', { type: 'button', role: 'option', 'aria-selected': String(f === val), 'data-f': f, title: name || f, onclick: () => { shut(true); pick(f); } }, h('span', { translate: name ? null : 'no', style: f ? `font-family:${JPBanner.fontStack(f)}` : '' }, name || f), JPSite.CYR_FONTS.has(f) && h('small', { title: 'В шрифте есть русские буквы', translate: 'no' }, 'Яя'));
    const draw = () => { const q = find.value.trim().toLowerCase(), ok = f => (!q || f.toLowerCase().includes(q)) && (!cyr.checked || JPSite.CYR_FONTS.has(f)); ls.textContent = ''; if (!q && !cyr.checked) ls.append(row('', 'как на сайте')); [...JPSite.FONT_SETS, ['Есть на большинстве устройств', cyr.checked ? [] : JPSite.SAFE_FONTS], ['Проверьте на сайте', JPSite.MORE_FONTS]].forEach(([n, L]) => { L = L.filter(ok); if (L.length) ls.append(h('h4', {}, n), ...L.map(f => row(f))); }); if (!ls.children.length) ls.append(h('p', { class: 'hint' }, 'Такого шрифта на JanitorAI нет.')); };
    find.oninput = cyr.onchange = draw; draw(); pop = h('div', { class: 'fontpop' }, find, h('label', { class: 'check' }, cyr, ' С русскими буквами'), ls); document.body.append(pop);
    const r = b.getBoundingClientRect(), H = Math.min(430, innerHeight - 16); Object.assign(pop.style, { height: H + 'px', left: Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px', top: Math.max(8, Math.min(r.bottom + 4, innerHeight - H - 8)) + 'px' });
    const on = ls.querySelector('[aria-selected=true]'); if (on) ls.scrollTop = on.offsetTop - ls.offsetTop - 120; find.focus({ preventScroll: true });
    pop.onkeydown = e => { const L = [...ls.querySelectorAll('button')], i = L.indexOf(document.activeElement); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(true); } else if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[0] || find).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? L[i - 1] : find).focus(); } else if (e.key === 'Enter' && document.activeElement === find && L.length) { e.preventDefault(); L.find(x => x.dataset.f) ? L.find(x => x.dataset.f).click() : L[0].click(); } };
  }
  document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !from.contains(e.target)) shut(); }, true); window.addEventListener('blur', () => shut()); window.addEventListener('resize', () => shut());
  /* Кнопка в поле панели */
  JP.fontButton = (id, val, set) => { const say = f => { b.textContent = f || 'как на сайте'; b.style.fontFamily = f ? JPBanner.fontStack(f) : ''; }, b = h('button', { type: 'button', id, class: 'fontbtn', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }); if (val) load(); say(val); b.onclick = () => open(b, val, f => { val = f; say(f); set(f ? JPBanner.fontStack(f) : ''); }); return b; };
})();
