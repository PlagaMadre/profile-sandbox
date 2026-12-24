/* «Все экраны»: кнопки, вкладки и окна работают в каждом экране, как на сайте. */
(function () {
  const PRESS = 'summary,label,#jp-bio a[href^="#"],.pp-uc-follow-button,.react-select__control,.react-select__option,.pp-top-bar-filter-button,[data-jp-open],[data-jp-close],[data-jp-tab],[data-jp-more],[data-jp-scroll],[data-jp-readall],.pp-fl-tags-scroll [class*="_tag_"]', OPT = '.react-select__option', ON = 'react-select__option--is-selected', HOT = 'react-select__option--is-focused';
  /* Кнопки шапки на телефоне другие, поэтому между экранами их узнают по назначению, а не по номеру */
  const BAR = '.pp-top-bar,.pp-mnb-wrapper';
  /* d — документ экрана; after(what) — что-то открыли или закрыли; echo(n) — номер нажатого места, чтобы повторить на других экранах */
  function wire(d, after, echo) {
    const all = () => [...d.querySelectorAll('[data-jp-pop]')], shut = () => all().forEach(x => { x.hidden = true; }), hot = el => d.querySelectorAll(OPT).forEach(o => o.classList.toggle(HOT, o === el));
    head(d); hint(d, () => true); const list = () => [...d.querySelectorAll(PRESS)].filter(x => !x.closest(BAR) || x.closest('[data-jp-pop]')), keyOf = q => { const o = q.closest(BAR) && !q.closest('[data-jp-pop]'); return !o ? list().indexOf(q) : q.dataset.jpOpen ? `[data-jp-open="${q.dataset.jpOpen}"]` : '.pp-top-bar-filter-button'; }, open = (k, on) => { const p = d.querySelector(`[data-jp-pop="${k}"]`); if (!p) return; const want = on === undefined ? p.hidden : on; shut(); p.hidden = !want; menu(d); if (k === 'sort' && want) hot(d.querySelector('.' + ON)); };
    const tab = t => { d.querySelectorAll('[data-jp-tab]').forEach(b => b.setAttribute('aria-selected', b === t)); d.querySelectorAll('[data-jp-panel]').forEach(p => { p.hidden = p.dataset.jpPanel !== t.dataset.jpTab; }); const i = d.querySelector('.pp-tabs-indicator'); if (i) i.style.cssText = `left:${t.offsetLeft}px;width:${t.offsetWidth}px`; };
    const press = t => {
      const at = a => t.closest(`[${a}]`), op = at('data-jp-open'), k = op ? op.dataset.jpOpen : t.closest('.react-select__control') ? 'sort' : t.closest('.pp-top-bar-filter-button') ? 'filter' : ''; if (k) return open(k);
      const o = t.closest(OPT); if (o) { const v = o.textContent.trim(), s = d.querySelector('.react-select__single-value'), L = d.querySelector('.pp-cc-list-container'); d.querySelectorAll(OPT).forEach(x => x.classList.toggle(ON, x === o)); if (s) s.textContent = v; if (L) L.innerHTML = JPSite.cards(JP.UI.cards, v); return shut(); }
      if (at('data-jp-close') || !at('data-jp-pop')) shut(); const f = t.closest('.pp-uc-follow-button'); if (f) { const on = f.dataset.following !== 'true', s = f.querySelector('span'); f.dataset.following = on; if (s) s.textContent = on ? 'FOLLOWING' : 'FOLLOW'; }
      const b = at('data-jp-tab'); if (b) tab(b);
      const m = at('data-jp-more'); if (m) { const on = m.getAttribute('aria-expanded') !== 'true'; m.setAttribute('aria-expanded', on); d.querySelector('.pp-fl-tags-container').classList.toggle('jp-all', on); }
      const sc = at('data-jp-scroll'); if (sc) d.querySelector('.pp-fl-tags-scroll').scrollBy({ left: 220 * sc.dataset.jpScroll, behavior: 'smooth' });
      const g = t.closest('.pp-fl-tags-scroll [class*="_tag_"]'); if (g) pickTag(g);
      if (at('data-jp-readall')) d.querySelectorAll('[class*="_unreadIndicator_"],.pp-top-bar-notifications-badge').forEach(x => { x.hidden = true; });
    };
    let echoed = false;
    d.addEventListener('click', e => { const t = e.target; if (!t.closest) return; const a = t.closest('a'), h = hashOf(a); if (a) e.preventDefault(); if (h) go(d, h); press(t); const q = t.closest(PRESS); if (!echoed) echo(q ? keyOf(q) : -1); after(); });
    d.addEventListener('mouseover', e => { const o = e.target.closest && e.target.closest(OPT); if (o) hot(o); });
    d.addEventListener('scroll', e => { const x = e.target; if (x.matches && x.matches('.pp-fl-tags-scroll')) { const c = x.closest('.pp-fl-tags-container'); c.toggleAttribute('data-jp-left', x.scrollLeft > 2); c.toggleAttribute('data-jp-end', x.scrollLeft + x.clientWidth > x.scrollWidth - 3); } }, true);
    const quiet = f => { echoed = true; try { f(); } finally { echoed = false; } };
    return {
      d, open, shut, now: () => (all().find(p => !p.hidden) || { dataset: {} }).dataset.jpPop || '',
      again: n => quiet(() => { if (n < 0) { shut(); return after(); } const q = typeof n === 'string' ? d.querySelector(n) : list()[n]; if (!q) return; q.click ? q.click() : press(q); }),
      tab: n => { const t = d.querySelectorAll('[data-jp-tab]')[n]; if (t) tab(t); }, tabNow: () => [...d.querySelectorAll('[data-jp-tab]')].findIndex(t => t.getAttribute('aria-selected') === 'true'),
      folds: () => [...d.querySelectorAll('#jp-bio details')],
      /* Раскрывает следующую вкладку или окно Bio; прошлое окно, открытое так же, закрывает */
      fold(i, was) { const L = this.folds(), a = L[was], b = L[i]; shut(); if (a && !a.name && !a.contains(b)) a.open = false; for (let p = b; p; p = p.parentElement && p.parentElement.closest('details')) p.open = true; if (b) b.scrollIntoView({ block: 'nearest' }); }
    };
  }
  /* Уже 768 px сайт заменяет шапку мобильной и ставит панель внизу. Возвращает true, если вид сменился */
  function head(d) {
    const T = d.getElementById('jp-phone'), on = d.defaultView.innerWidth < 768; if (!T || !!d.jpPhone === on) return false;
    const w = d.querySelector('#root > div'), bars = d.jpBars = d.jpBars || { desk: [w.querySelector(':scope > header')], phone: [...d.importNode(T.content, true).children] }, pop = d.querySelector('[data-jp-pop="notif"]'), swap = (e, a, b) => { if (e) { e.classList.toggle(a, !on); e.classList.toggle(b, on); } };
    bars[on ? 'desk' : 'phone'].forEach(x => x.remove()); w.prepend(...bars[on ? 'phone' : 'desk']); const at = d.querySelector('.pp-top-bar-notifications'); if (pop && at) at.append(pop);
    swap(d.querySelector('.pp-top-bar-app-menu-list'), '_listDesktop_1ot59_157', '_listMobile_1ot59_127'); swap(d.querySelector('.characters-list-container-flex'), '_containerMd_1vh8e_9', '_containerBase_1vh8e_2'); d.querySelectorAll('.pp-top-bar-app-menu-list-item').forEach(e => e.classList.toggle(e.matches('._profile') ? '_linkMobileBrand_w5u3i_82' : '_linkMobileWhite_w5u3i_1', on)); const f = d.querySelector('.pp-footer'); if (f) f.classList.toggle('_footerMobile_iuvhl_22', on);
    d.documentElement.classList.toggle('jp-phone', on); d.jpPhone = on; return true;
  }
  /* Есть ли такой элемент в другом виде шапки: телефонном, когда открыт компьютер, и наоборот */
  function spare(d, sel) { const b = d.jpBars, T = d.getElementById('jp-phone'), L = b ? b[d.jpPhone ? 'desk' : 'phone'] : T ? [...T.content.children] : [], q = sel.replace(/^.*[\s>+~](?=[^\s>+~]+$)/, ''); try { return L.some(x => x.matches(q) || x.querySelector(q)); } catch (e) { return false; } }
  /* Подсказка над Follow видна под курсором */
  function hint(d, may) { const over = on => e => { const b = e.target.closest && e.target.closest('.pp-uc-follow-button'), t = d.querySelector('[data-jp-pop="tip"]'); if (!b || !t || !may() || b.contains(e.relatedTarget)) return; if (on && d.querySelector('[data-jp-pop]:not([hidden])')) return; t.hidden = !on; menu(d); }; d.addEventListener('mouseover', over(true)); d.addEventListener('mouseout', over(false)); }
  /* Выбранные теги сайт ставит в начало ленты и отделяет чертой */
  function pickTag(g) {
    const on = g.dataset.selected !== 'true', box = g.closest('.pp-fl-tags-scroll'), L = [...box.children].filter(x => !x.matches('.pp-fl-tags-list-divider')); L.forEach((x, i) => { if (!x.dataset.jpN) x.dataset.jpN = i; });
    g.dataset.selected = on; ['_tagSelected_fgxac_42', 'pp-fl-tag-selected', 'profile-filter-tag-selected'].forEach(c => g.classList.toggle(c, on)); const old = box.querySelector('.pp-fl-tags-list-divider'); if (old) old.remove();
    const is = x => !!x.querySelector('[data-selected="true"]'), S = L.sort((a, b) => a.dataset.jpN - b.dataset.jpN).filter(is), R = L.filter(x => !is(x)), v = box.ownerDocument.createElement('div'); v.className = '_motionDiv_3343k_142 _divider_3343k_147 pp-fl-tags-divider pp-fl-tags-list-divider profile-filter-tags-divider'; v.setAttribute('aria-hidden', 'true'); v.textContent = '|';
    box.append(...S, ...(S.length && R.length ? [v] : []), ...R);
  }
  /* Меню Options сайт ставит скриптом: под кнопкой, по её правому краю */
  function menu(d) {
    /* стрелки у ленты тегов сайт показывает, только если теги не помещаются в строку */
    const g = d.querySelector('.pp-fl-tags-scroll'); if (g && g.getClientRects().length) { const L = [...g.parentElement.querySelectorAll('[class*="_navigationButton_"],[class*="_gradient"]')]; L.forEach(x => { x.hidden = true; }); if (g.scrollWidth > g.clientWidth + 2) L.forEach(x => { x.hidden = false; }); }
    /* Шапку перенесли вниз: меню профиля, как на сайте, открывается вверх */
    [['notif', '.pp-top-bar-notifications-button'], ['menu', '.pp-top-bar-app-menu']].forEach(([k, q]) => { const p = d.querySelector(`[data-jp-pop="${k}"]`), b = d.querySelector(q); if (p && b) b.setAttribute('aria-expanded', !p.hidden); });
    const am = d.querySelector('.pp-top-bar-app-menu-list'), ab = d.querySelector('.pp-top-bar-app-menu'), ap = am && am.closest('.css-mzi0gq'); if (ap) ap.style.top = ap.style.right = ap.style.left = ''; if (ap && ab && !d.jpPhone) { const V = d.defaultView, H = am.offsetHeight, B = am.offsetWidth, fan = JP.S.head && JP.S.head.at === 'ring' && ab.offsetParent && ab.offsetParent.getBoundingClientRect(), l0 = fan && fan.left + ab.offsetLeft, t0 = fan && fan.top + ab.offsetTop, x = fan ? { left: l0, top: t0, right: l0 + ab.offsetWidth, bottom: t0 + ab.offsetHeight } : ab.getBoundingClientRect(); if (H) {
      /* Радиальное меню: окно встаёт у самого аватара, а не у правого края, и не выходит за экран */
      const ring = fan || V.innerWidth - x.right > 130, up = x.bottom + H > V.innerHeight && x.top > H, W = d.documentElement.clientWidth;
      if (up) ap.style.top = Math.round(x.top - H - 8) + 'px'; else if (ring) ap.style.top = Math.max(8, Math.min(Math.round(x.bottom + 8), V.innerHeight - H - 8)) + 'px';
      if (ring) { ap.style.right = 'auto'; ap.style.left = Math.max(8, Math.min(Math.round(x.left), W - B - 8)) + 'px'; } } }
    const tp = d.querySelector('[data-jp-pop="tip"]'), fb = d.querySelector('.pp-uc-follow-button'); if (tp && fb && !tp.hidden) { const w = d.defaultView, x = fb.getBoundingClientRect(), y = fb.dataset.following === 'true', t = tp.firstElementChild; t.textContent = y ? 'Unfollow creator' : 'Follow creator'; t.classList.toggle('_tooltip_1mfc6_13', !y); t.classList.toggle('_tooltipFollowing_1mfc6_40', y); tp.style.transform = `translate(${Math.round(x.left + w.scrollX + (x.width - tp.offsetWidth) / 2)}px,${Math.round(x.top + w.scrollY - tp.offsetHeight - 8)}px)`; }
    const l = d.querySelector('[data-jp-pop="options"]'), b = d.querySelector('.pp-uc-options-menu'); if (!l || !b || l.hidden) return; const q = l.parentElement;
    q.style.left = q.style.top = '0px'; const a = q.getBoundingClientRect(), r = b.getBoundingClientRect(); q.style.left = Math.round(r.right - l.offsetWidth - a.left) + 'px'; q.style.top = Math.round(r.bottom + 8 - a.top) + 'px';
  }
  /* Разделы на ссылках #about и :target: на сайте их переключает адрес страницы, в превью то же делает адрес рамки */
  const hashOf = a => { const h = a ? a.getAttribute('href') || '' : ''; try { return h[0] === '#' ? decodeURIComponent(h.slice(1)) : ''; } catch (e) { return h.slice(1); } };
  const now = d => { const t = d.querySelector(':target'); return t ? t.id : ''; };
  function go(d, id, still) { const w = d.defaultView, x = w.scrollX, y = w.scrollY; if (id && !d.getElementById(id)) return false; w.location.replace('about:srcdoc#' + encodeURIComponent(id)); if (still) w.scrollTo(x, y); return true; }
  /* Режим «Правка»: выбрали ссылку раздела или блок внутри скрытого раздела — раздел открывается */
  function show(d, el) {
    const L = [...new Set([...d.querySelectorAll('#jp-bio a[href^="#"]')].map(hashOf))].filter(x => x && d.getElementById(x)); if (!L.length || !el) return; const h = hashOf(el.closest('a[href^="#"]')), was = now(d);
    if (h) { if (h !== was) go(d, h, true); d.jpBlind = null; return; } if (el.getClientRects().length || d.jpBlind === el) return; if (L.some(x => go(d, x, true) && el.getClientRects().length)) return; go(d, was, true); d.jpBlind = el;
  }
  window.JPLive = { wire, head, spare, hint, pickTag, menu, go, show, hashOf, now };
})();
