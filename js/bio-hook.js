/* Что попадёт из Bio в превью: карточку бота в поиске и в профиле.
   Проверено на живом сайте 25.12.2026: каждая картинка (img, source, image) сначала заменяется пробелом и места не занимает.
   Потом, если в коде больше 225 знаков, остаются первые 222 вместе с тегами и стилями и дописывается «...». Знак с несколькими кодами считается за один.
   Подсказка при наведении на карточку собирается так же, но из 663 знаков, поэтому скрытая вставка длиннее них.
   Если обрыв пришёлся на середину тега, остаток тега пропадает. HTML-комментарии в счёт не идут.
   Скрытая вставка после первой фразы занимает остаток этих знаков, поэтому дальше в превью ничего не просачивается. */
(function () {
  const LIMIT = 222, FILL = Array.from({ length: 112 }, () => '\u2800'.repeat(5)).join(' '), dull = e => !!e && /^[\s\u2800]*\u2800[\s\u2800]*$/.test(e.textContent) && /none/.test(JPBio.getCss(e, 'display'));
  /* Фраза для превью и вставка лежат перед самим Bio, это не его части */
  const is = e => !!e && e.nodeType === 1 && (e.classList.contains('bio-hook') || dull(e));
  const PIC = /(<audio\b[\s\S]*?<\/audio>)|<(?:img|source|image)\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi, letters = s => window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s), x => x.segment) : [...s];
  const cut = code => { const s = String(code).replace(/<!--[\s\S]*?-->/g, '').replace(PIC, (m, audio) => audio || ' ').trim(), L = letters(s.slice(0, 4000)); return L.length > LIMIT + 3 ? L.slice(0, LIMIT).join('') + '...' : s; };
  const view = code => { const R = JPBio.render(JPBio.parse(cut(code))).out; R.querySelectorAll('img,audio,marquee,[class*="_imageFrame_"]').forEach(e => e.remove()); const box = document.createElement('div'); box.append(R); return box; };
  const seen = box => { const c = box.cloneNode(true); c.querySelectorAll('*').forEach(e => { if (/none/.test(JPBio.getCss(e, 'display'))) e.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const parts = R => { const L = [...R.children], fill = L.find(dull) || null, one = L.find(e => e.classList.contains('bio-hook') && !dull(e)) || (fill && fill.previousElementSibling) || null; return { fill, one }; };
  const edit = f => { JP.change(S => { const t = JP.tpl(S.html), n = t.content.querySelectorAll('*').length; f(t.content); const add = t.content.querySelectorAll('*').length - n; if (add) JP.sel = []; S.html = t.innerHTML; }); JP.emit('state'); };
  /* Начало готовых Bio: фраза, которую заменят своей, и скрытая вставка */
  const start = s => { const one = document.createElement('p'); one.className = 'bio-hook'; one.setAttribute('style', 'text-align:center;margin:0 0 14px;'); one.textContent = s; return one.outerHTML + filler().outerHTML; };
  const setText = s => edit(R => { let { one, fill } = parts(R); if (!s) { if (one && one.classList.contains('bio-hook')) one.remove(); if (fill) fill.remove(); return; } if (!one) { one = document.createElement('p'); one.className = 'bio-hook'; one.setAttribute('style', 'text-align:center;margin:0 0 14px;'); R.prepend(one); } one.textContent = s; if (!fill) one.after(filler()); });
  const filler = () => { const f = document.createElement('span'); f.className = 'bio-hook'; f.setAttribute('style', 'display:none;'); f.textContent = FILL; return f; };
  const shut = on => edit(R => { const { fill } = parts(R); if (!on) return fill && fill.remove(); if (!fill && R.firstElementChild) R.firstElementChild.after(filler()); });
  const boxOf = (h, node, tall) => { const s = h('span', { class: 'hookbox' }); s.attachShadow({ mode: 'open' }).innerHTML = `<style>*{max-width:100%}p{margin:0 0 6px}h1,h2,h3,h4,h5,h6{margin:0;font-size:inherit;font-weight:inherit}</style><div inert style="box-sizing:border-box;height:150px;overflow:hidden;padding:10px;background:#1f1a2b;color:#d7cfef;font:400 ${tall ? 13 : 11.2}px/1.45 Lexend,sans-serif;text-align:center;overflow-wrap:anywhere;"></div>`; s.shadowRoot.lastChild.append(node); return s; };
  /* Что видно в карточке, одной фразой */
  const tell = (code, only = false, t = seen(view(code))) => JPLang.t(!code.trim() ? 'Напишите фразу: её увидят в карточке бота.' : !t || t === '...' ? 'В превью пусто: оформление первого блока заняло всё место. Поставьте первой короткую фразу.' : /\.\.\.$/.test(t) ? 'Текст обрывается на середине. Сделайте первую фразу короче или поставьте отдельную.' : only ? 'Видна только первая фраза, остальное Bio в превью не попадает.' : 'Фраза помещается целиком.');
  const now = () => { const code = JP.area.code(), { fill: f } = parts(JP.tpl(JP.S.html).content), box = view(code), t = seen(box); return { html: box.innerHTML, say: tell(code, !!f, t), good: !!t && !/\.\.\.$/.test(t) }; };
  let live = null;
  function fill() {
    if (!live || !live.box.isConnected || !live.box.open) return; const { h } = JP.ui, code = JP.area.code(), { one, fill: f } = parts(JP.tpl(JP.S.html).content), box = view(code), t = seen(box), start = document.createElement('div'), full = JPBio.render(JPBio.parse(code)).out; [...full.querySelectorAll('span')].filter(dull).forEach(e => e.remove());
    full.querySelectorAll('*').forEach(e => JPBio.BLOCK.has(e.localName) && e.append(' ')); start.textContent = full.textContent.replace(/\s+/g, ' ').trim().slice(0, 230) || JPLang.t('Bio пока пустое');
    live.cmp.replaceChildren(h('div', {}, h('h4', {}, 'Начало Bio'), boxOf(h, start, 1)), h('div', {}, h('h4', {}, 'В превью'), boxOf(h, box)));
    live.say.textContent = tell(code, !!f, t);
    if (document.activeElement !== live.inp) live.inp.value = one ? one.textContent.trim() : ''; live.hide.setAttribute('aria-pressed', String(!!f)); live.hide.textContent = JPLang.t(f ? 'Показывать остальное Bio в превью' : 'Скрыть остальное Bio от превью'); live.hide.disabled = !code.trim();
  }
  function panel(h, group) {
    const cmp = h('div', { class: 'hookcmp' }), say = h('p', { class: 'hint', role: 'status' }), inp = h('input', { type: 'text', id: 'hookText', maxlength: 140, autocomplete: 'off', placeholder: 'Короткая фраза или цитата' }), hide = h('button', { class: 'btn full', type: 'button', onclick: () => shut(hide.getAttribute('aria-pressed') !== 'true') });
    inp.onchange = () => setText(inp.value.trim()); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } };
    const g = group('Текст в превью бота', h('p', { class: 'hint' }, 'Карточка бота берёт самое начало Bio: первые 222 знака кода вместе с оформлением. Картинки сайт пропускает, места они не занимают.'), cmp, say, h('div', { class: 'field tall' }, h('label', { for: 'hookText' }, 'Фраза для превью'), inp), h('div', { class: 'hookbtns' }, hide)); live = { box: g, cmp, say, inp, hide }; g.addEventListener('toggle', fill); setTimeout(fill); return g;
  }
  let wait = 0; const soon = () => { clearTimeout(wait); wait = setTimeout(fill, 150); }; ['state', 'change', 'select', 'redraw'].forEach(k => JP.on(k, soon));
  window.JPBioHook = { is, cut, view, seen, panel, start, now, LIMIT };
})();
