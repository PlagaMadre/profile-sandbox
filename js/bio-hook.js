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
  const parts = R => { const L = [...R.children], fill = L.find(dull) || null, prev = fill && fill.previousElementSibling, one = L.find(e => e.classList.contains('bio-hook') && !dull(e)) || (prev && ![...prev.querySelectorAll('*')].some(e => JPBio.BLOCK.has(e.localName) || /^(img|audio|details|table)$/.test(e.localName)) ? prev : null); return { fill, one }; };
  const edit = f => { JP.change(S => { const t = JP.tpl(S.html), n = t.content.querySelectorAll('*').length; f(t.content); const add = t.content.querySelectorAll('*').length - n; if (add) JP.sel = []; S.html = t.innerHTML; }); JP.emit('state'); };
  /* Плашка для фразы: стиль нарочно короткий, он занимает те же 222 знака, что и текст. На фразу остаётся не меньше сорока пяти.
     Цвет линии не пишется: она сама берёт цвет текста. Шрифты только из тех, что есть в ленте у каждого (js/bio-fonts.js) */
  const PLAIN = 'text-align:center;margin:0 0 14px;', BOX = PLAIN + 'padding:12px;', PLATE = {
    none: ['Без плашки', PLAIN],
    jan: ['Janitor 2.0', BOX + 'border-radius:12px;background:#3b2a52;font:15px Inter;color:#f9a1f3;'],
    win: ['Окно', BOX + 'border:3px solid;background:#ffd37a;font:700 15px Lexend;color:#30302b;'],
    cute: ['Hypercute', BOX + 'border-radius:24px;background:#ffd9e8;font:17px Lexend;color:#8a3f77;'],
    punk: ['Anime-punk', BOX + 'background:#d8ff2a;font:italic 900 19px Inter;color:#15151b;'],
    fantasy: ['Golden Tarot', BOX + 'border:1px solid;background:#17151b;font:600 17px Fraunces;color:#f3d9a4;'],
    silk: ['Crimson Silk', BOX + 'border:1px solid;background:#7a1b20;font:18px Fraunces;color:#ecc878;'],
    edo: ['Ukiyo', BOX + 'background:#b9402f;font:700 19px Lexend;color:#f4ead5;'],
    codex: ['Marginalia', BOX + 'border:3px double;background:#17161a;font:20px Berkshire Swash;color:#e6d9bd;'],
    cryo: ['Cryosleep', BOX + 'border:1px solid;background:#0f211f;font:18px Jura;color:#93e2b0;'],
    redline: ['Redline', BOX + 'border-left:6px solid;background:#1a0b10;font:16px Jura;color:#ff5a52;'],
    noct: ['Nocturne', BOX + 'border:3px double;background:#111116;font:24px Berkshire Swash;color:#c9cdd8;']
  };
  /* Прежние, более длинные стили: фраза в такой плашке узнаётся и меняется вместе с дизайном */
  const WAS = {
    jan: 'border-radius:12px;background:#3b2a52;font:600 15px/1.3 Inter;color:#f9a1f3;',
    win: 'border:3px solid #30302b;background:#ffd37a;font:700 15px/1.3 Lexend;color:#30302b;',
    cute: 'border-radius:24px;background:#ffd9e8;font:17px/1.3 Jua;color:#8a3f77;',
    punk: "background:#d8ff2a;font:italic 900 19px/1.1 'Roboto Condensed';color:#15151b;",
    fantasy: 'border:1px solid #f3d9a4;background:#17151b;font:600 17px/1.3 Cinzel;color:#f3d9a4;',
    silk: 'border:1px solid;background:#7a1b20;font:18px DM Serif Text;color:#ecc878;',
    edo: 'border-left:9px solid #b9402f;background:#f4ead5;font:700 19px Alegreya Sans SC;color:#2b2a35;',
    codex: 'border:3px double;background:#17161a;font:600 20px Grenze Gotisch;color:#e6d9bd;',
    cryo: 'border:1px solid #93e2b0;border-left:2px solid #f0913a;background:#0f211f;font:18px Aldrich;color:#93e2b0;',
    redline: 'border:1px solid #ff5a52;border-left:6px solid #ff5a52;background:#1a0b10;font:700 16px Orbitron;color:#ff5a52;',
    noct: 'border:1px solid #c9cdd8;outline:1px solid #c9cdd8;outline-offset:-5px;background:#111116;font:24px Pirata One;color:#c9cdd8;'
  };
  /* До a.3.59 в плашках стояли шрифты дизайна, которых в ленте нет */
  const FACE = { cute: '17px Jua', punk: 'italic 900 19px Roboto Condensed', fantasy: '600 17px Cinzel', silk: '18px DM Serif Text', edo: '700 19px Alegreya Sans SC', codex: '20px Grenze Gotisch', cryo: '18px Aldrich', redline: '16px Orbitron', noct: '24px Pirata One', varsity: 'italic 900 19px Montserrat', press: '22px DM Serif Text', midnight: '21px Abril Fatface', wire: '800 17px DM Sans', poster: '900 20px Montserrat', monogrid: '16px JetBrains Mono', folder: '900 18px Roboto Condensed', desktop: '17px Pixelify Sans', gloss: '16px Aldrich', bitmap: '21px DM Serif Text' };
  /* Плашка узнаётся по устройству, без цветов: её могли перекрасить вместе со стилем */
  const flatCss = s => { const e = document.createElement('p'); e.setAttribute('style', s || ''); return e.style.cssText.replace(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi, ''); }, plateOf = one => { if (!one) return 'none'; const f = flatCss(one.getAttribute('style')); return Object.keys(PLATE).find(k => flatCss(PLATE[k][1]) === f || FACE[k] && flatCss(PLATE[k][1].replace(/font:[^;]+/, 'font:' + FACE[k])) === f || WAS[k] && flatCss(BOX + WAS[k]) === f) || ''; };
  /* Сколько знаков фразы влезет: остальное занимают её тег и начало скрытой вставки */
  const room = one => { const e = one ? one.cloneNode(false) : document.createElement('p'); if (!one) e.setAttribute('style', PLAIN); [...e.classList].forEach(c => /^(bio-|jp-)/.test(c) && e.classList.remove(c)); if (!e.classList.length) e.removeAttribute('class'); return Math.max(0, LIMIT - e.outerHTML.length - '<span style="display:none;">'.length); };
  const roomIn = css => LIMIT - `<p style="${css}"></p><span style="display:none;">`.length, setPlate = k => edit(R => { let { one, fill } = parts(R); if (!one) { one = document.createElement('p'); one.className = 'bio-hook'; one.textContent = 'One short line about the character.'; R.prepend(one); } one.setAttribute('style', PLATE[k][1]); one.after(fill || filler()); });
  /* Смена дизайна: фраза ждёт в стороне, чтобы дизайн не менял её стиль кусками, и возвращается в своей плашке. Свой стиль фразы не трогаем */
  const aside = R => { const { one, fill } = parts(R), L = [one, fill].filter(Boolean), own = [...R.children].some(e => !L.includes(e)); if (!one || !own || R.firstElementChild !== one) return () => 0; const ours = !!plateOf(one); L.forEach(e => e.remove()); return k => { if (ours && PLATE[k]) one.setAttribute('style', PLATE[k][1]); R.prepend(...L); }; };
  /* Выбор плашки: стоит и рядом с фразой, и в «Дизайне» */
  const plates = () => { const { h } = JP.ui, { one } = parts(JP.tpl(JP.S.html).content), on = plateOf(one), max = room(one), n = one ? [...one.textContent.trim()].length : 0; return [
    h('p', { class: 'hint' }, 'Цветной фон первой фразы. Он виден на карточке бота в ленте и в профиле, поэтому бота легче заметить. Стиль занимает те же 222 знака, поэтому под каждой плашкой написано, сколько знаков остаётся фразе. Более длинную сайт обрежет.'),
    h('p', { class: n > max ? 'hint platebad' : 'hint' }, JPLang.t('Длина фразы:') + ` ${n} / ${max}`),
    on && on !== 'none' && max < roomIn(PLATE[on][1]) && h('button', { class: 'btn full small', type: 'button', style: 'margin-bottom:12px', onclick: () => setPlate(on) }, 'Освободить место для фразы'),
    h('div', { class: 'biotiles two2 plates' }, JPTrends.grouped(Object.entries(PLATE), x => x[0]).flatMap(x => x[1]).map(([k, [name, css]]) => { const b = JPBioReady.tile(name, `<p style="${css.replace(PLAIN, 'text-align:center;margin:0;white-space:nowrap;')}">Your line</p>`, () => setPlate(k), on === k, false, '#1f1a2b', .8), left = roomIn(css); b.lastChild.append(h('small', { class: n > left ? 'platebad' : '' }, JPLang.t('Знаков: ') + left)); return b; }))].filter(Boolean); };
  /* Начало готовых Bio: фраза, которую заменят своей, и скрытая вставка */
  const start = (s, k = 'none') => { const one = document.createElement('p'); one.className = 'bio-hook'; one.setAttribute('style', PLATE[k][1]); one.textContent = s; return one.outerHTML + filler().outerHTML; };
  const setText = s => edit(R => { let { one, fill } = parts(R); if (!s) { if (one && one.classList.contains('bio-hook')) one.remove(); if (fill) fill.remove(); return; } if (!one) { one = document.createElement('p'); one.className = 'bio-hook'; one.setAttribute('style', PLAIN); R.prepend(one); } one.textContent = s; one.after(fill || filler()); });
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
    live.plates.replaceChildren(...plates());
    if (document.activeElement !== live.inp) live.inp.value = one ? one.textContent.trim() : ''; live.hide.setAttribute('aria-pressed', String(!!f)); live.hide.textContent = JPLang.t(f ? 'Показывать остальное Bio в превью' : 'Скрыть остальное Bio от превью'); live.hide.disabled = !code.trim();
  }
  function panel(h, group) {
    const cmp = h('div', { class: 'hookcmp' }), say = h('p', { class: 'hint', role: 'status' }), pick = h('div', {}), inp = h('input', { type: 'text', id: 'hookText', maxlength: 140, autocomplete: 'off', placeholder: 'Короткая фраза или цитата' }), hide = h('button', { class: 'btn full', type: 'button', onclick: () => shut(hide.getAttribute('aria-pressed') !== 'true') });
    inp.onchange = () => setText(inp.value.trim()); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } };
    const g = group('Текст в превью бота', h('p', { class: 'hint' }, 'Карточка бота берёт самое начало Bio: первые 222 знака кода вместе с оформлением. Картинки сайт пропускает, места они не занимают.'), cmp, say, h('div', { class: 'field tall' }, h('label', { for: 'hookText' }, 'Фраза для превью'), inp), h('h4', {}, 'Плашка для фразы'), pick, h('div', { class: 'hookbtns' }, hide)); live = { box: g, cmp, say, inp, hide, plates: pick }; g.addEventListener('toggle', fill); setTimeout(fill); return g;
  }
  let wait = 0; const soon = () => { clearTimeout(wait); wait = setTimeout(fill, 150); }; ['state', 'change', 'select', 'redraw'].forEach(k => JP.on(k, soon));
  /* Стили, которые грузятся позже, добавляют свои плашки сами: ключ: [имя, стиль] */
  const addPlates = o => Object.entries(o).forEach(([k, [n, css]]) => { PLATE[k] = [n, BOX + css]; }), addWas = o => Object.assign(WAS, o);
  window.JPBioHook = { addPlates, addWas, is, cut, view, seen, panel, start, now, aside, plates, plateOf: R => plateOf(parts(R).one), LIMIT };
})();
