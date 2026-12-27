/* Что сайт делает с описанием бота.
   Источники: 1) код самого сайта (description-markdown, rehypeContainTopLevel, createMarkdownComponents), 25.12.2026;
   2) живая страница бота; 3) чужие проверки на живом боте, они помечены словом «по чужим проверкам».
   Правила профиля (safe.js, rules.js) здесь не действуют: у описания бота другой очиститель. */
(function () {
  const DROP = new Set('script style svg link meta base basefont title noscript embed param iframe object applet frame frameset template math'.split(' '));
  const BLOCK = new Set('address article aside blockquote body center dd details dialog dir div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr legend li main menu nav ol p pre search section summary table tbody td tfoot th thead tr ul'.split(' '));
  /* Анимации, которые есть в стилях самого сайта. Своих @keyframes в описании быть не может */
  const MOVES = ['shine', 'jump', 'dot', 'glowing', 'glowinglogo', 'loading', 'custom-flicker', 'custom-light-off', 'plus-shiny-username', 'stopgenerate'];
  const MOVE_WORDS = new Set('steps cubic-bezier infinite normal reverse alternate alternate-reverse none forwards backwards both running paused linear ease ease-in ease-out ease-in-out step-start step-end initial inherit unset auto'.split(' '));
  const FONTS = ['Inter', 'DM Sans', 'Lato', 'Lexend', 'Mitr', 'Montserrat', 'Montserrat Alternates', 'Poppins', 'Raleway', 'Roboto', 'Roboto Condensed', 'Playpen Sans Hebrew', 'Jura', 'Share Tech', 'Alegreya Sans SC', 'Cardo', 'Cinzel', 'Cinzel Decorative', 'Crimson Text', 'DM Serif Text', 'Fraunces', 'Abril Fatface', 'Berkshire Swash', 'Caveat', 'Caveat Brush', 'Courgette', 'Dancing Script', 'Jim Nightshade', 'Lobster', 'Oleo Script', 'Pacifico', 'Pangolin', 'Petit Formal Script', 'Rock Salt', 'Sunshiney', 'Tagesschrift', 'Aladin', 'Grenze Gotisch', 'Jacquard 12', 'Jacquard 24', 'Pirata One', 'JetBrains Mono', 'Courier Prime', 'Cutive Mono', 'Special Elite', 'VT323', 'DotGothic16', 'Pixelify Sans', 'Press Start 2P', 'Silkscreen', 'Aldrich', 'Black Ops One', 'Chango', 'Cherry Bomb One', 'Fascinate', 'Graduate', 'Jua', 'Lacquer', 'Monoton', 'Notable', 'Orbitron', 'Rubik Glitch', 'Sigmar One'];
  const DEVICE = new Set('serif sans-serif monospace cursive fantasy system-ui ui-monospace ui-serif ui-sans-serif ui-rounded inherit initial unset arial|arial black|verdana|tahoma|trebuchet ms|times new roman|times|georgia|garamond|courier new|courier|consolas|impact|palatino|palatino linotype|book antiqua|segoe ui|helvetica|helvetica neue|menlo|monaco|sfmono-regular|-apple-system|blinkmacsystemfont|noto sans jp|didot|copperplate|american typewriter|snell roundhand|zapfino|marker felt|papyrus|brush script mt|comic sans ms|lucida console'.split('|').flatMap((x, i) => i ? [x] : x.split(' ')));

  /* ---------- стили в теге: разбор без потери порядка и запасных значений ---------- */
  function decls(style) {
    const out = []; let q = '', par = 0, st = 0; const s = String(style || '');
    for (let i = 0; i <= s.length; i++) {
      const c = s[i];
      if (i < s.length) { if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(') par++; else if (c === ')') par = Math.max(0, par - 1); if (c !== ';' || par) continue; }
      const d = s.slice(st, i), k = d.indexOf(':'); st = i + 1; if (k > 0) { const n = d.slice(0, k).trim(); out.push([n.startsWith('--') ? n : n.toLowerCase(), d.slice(k + 1).trim()]); }
    }
    return out;
  }
  const join = L => L.map(d => d[0] + ':' + d[1]).join(';') + (L.length ? ';' : '');
  const getCss = (e, p) => { const L = decls(e.getAttribute('style')).filter(d => d[0] === p); return L.length ? L[L.length - 1][1] : ''; };
  /* Новое значение пишется в конец: так его не перебьёт общая запись вроде font или padding, стоящая раньше */
  function setCss(e, p, v) {
    const R = decls(e.getAttribute('style')).filter(d => d[0] !== p); if (v !== '' && v != null) R.push([p, String(v)]);
    R.length ? e.setAttribute('style', join(R)) : e.removeAttribute('style');
  }

  /* Верхний уровень: сайт убирает inset/top/left и обнуляет отрицательные отступы, чтобы ничто не вылезло за рамку описания */
  const INSET = /^(inset(-.+)?|top|right|bottom|left)$/, MARGIN = /^margin(-.+)?$/, MINUS = /(^|[\s,])-(?=\.?\d)\S*/g;
  function topLevel(style, note) {
    return style.split(';').flatMap(d => {
      const k = d.indexOf(':'); if (k < 0) return [d]; const n = d.slice(0, k).trim().toLowerCase(), v = d.slice(k + 1);
      if (INSET.test(n)) { note('inset', n); return []; }
      if (MARGIN.test(n) && v.includes('-')) { if (v.includes('(')) { note('margin', n); return []; } const w = v.replace(MINUS, (z, a) => a + '0'); if (w !== v) note('margin', n); return [d.slice(0, k + 1) + w]; }
      return [d];
    }).join(';');
  }

  /* ---------- код в дерево и обратно ---------- */
  function parse(html) { const t = document.createElement('template'); t.innerHTML = String(html || ''); return t.content; }
  /* Токены: теги с кавычками внутри, комментарии, текст */
  const TOK = /<!--[\s\S]*?-->|<(\/?)([a-z][\w-]*)(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+|</gi;
  const tokens = s => [...String(s || '').matchAll(TOK)].filter(m => !m[0].startsWith('<!--')).map(m => ({ s: m[0], close: m[1] === '/', tag: (m[2] || '').toLowerCase() }));
  /* Одна строка: пустая строка внутри HTML заставляет сайт читать остаток как Markdown, и вёрстка разваливается.
     Перенос строки в HTML выглядит как пробел, поэтому на вид ничего не меняется. Внутри <pre> и white-space:pre перенос виден, там он остаётся кодом &#10; */
  function mini(html) {
    const st = []; let out = '';
    for (const t of tokens(html)) {
      const keep = st.some(x => x.keep);
      if (!t.tag) { out += keep ? t.s.replace(/\r?\n/g, '&#10;') : t.s.replace(/\s*\r?\n\s*/g, ' '); continue; }
      out += t.s.replace(/\s*\r?\n\s*/g, ' ');
      if (t.close) { let i = st.length - 1; while (i >= 0 && st[i].tag !== t.tag) i--; if (i >= 0) st.length = i; }
      else if (!/^(area|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/.test(t.tag)) st.push({ tag: t.tag, keep: t.tag === 'pre' || t.tag === 'textarea' || /white-space\s*:\s*(pre|break-spaces)/i.test(t.s) });
    }
    return out.trim();
  }
  /* По строкам для чтения: перенос ставится только между блоками. Если там был пробел, он остаётся перед переносом, и flat вернёт код точь-в-точь */
  function pretty(html) {
    const T = tokens(mini(html)); let d = 0, pre = 0, out = '';
    for (let i = 0; i < T.length; i++) {
      const t = T[i], b = t.tag && BLOCK.has(t.tag);
      if (t.tag === 'pre') pre += t.close ? -1 : 1;
      if (b && t.close) d = Math.max(0, d - 1);
      if (b && i && !pre) { const w = !T[i - 1].tag && T[i - 1].s === ' ', a = T[i - (w ? 2 : 1)]; if (a && a.tag && BLOCK.has(a.tag) && !(t.close && !a.close && a.tag === t.tag)) out += '\n' + '  '.repeat(d); }
      out += t.s; if (b && !t.close && t.tag !== 'hr') d++;
    }
    return out;
  }
  const flat = s => mini(String(s || '').replace(/(<\/?([a-z][\w-]*)(?:"[^"]*"|'[^']*'|[^>"'])*>)( ?)\n[ \t]*(?=<\/?([a-z][\w-]*))/gi, (z, a, t, sp, n) => BLOCK.has(t.toLowerCase()) && BLOCK.has(n.toLowerCase()) ? a + sp : z));
  /* Описание без тегов сайт читает как Markdown */
  const esc = s => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/</g, '&lt;');
  const line = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/!\[([^\]]*)\]\((\S+?)\)/g, '<img src="$2">').replace(/\[([^\]]+)\]\((\S+?)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/~~([^~]+)~~/g, '<del>$1</del>').replace(/(^|[^\w*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/(^|[^\w])_([^_\s][^_]*)_(?!\w)/g, '$1<em>$2</em>');
  function markdown(src) {
    return String(src).replace(/\r/g, '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
      const L = b.split('\n'), h = /^(#{1,6})\s+(.*)$/.exec(b);
      if (h) return `<h${h[1].length}>${line(h[2])}</h${h[1].length}>`; if (/^([-*_])(\s*\1){2,}$/.test(b)) return '<hr>';
      if (L.every(x => /^\s*[-*+]\s/.test(x))) return '<ul>' + L.map(x => `<li>${line(x.replace(/^\s*[-*+]\s+/, ''))}</li>`).join('') + '</ul>';
      if (L.every(x => /^\s*\d+[.)]\s/.test(x))) return '<ol>' + L.map(x => `<li>${line(x.replace(/^\s*\d+[.)]\s+/, ''))}</li>`).join('') + '</ol>';
      if (L.every(x => /^\s*>/.test(x))) return `<blockquote><p>${line(L.map(x => x.replace(/^\s*>\s?/, '')).join(' '))}</p></blockquote>`;
      return `<p>${L.map(line).join(' ')}</p>`;
    }).join('');
  }
  const load = src => /<[a-z][\w-]*[\s>/]/i.test(src) ? mini(src) : markdown(src);

  /* ---------- как это покажет сайт ---------- */
  function render(root) {
    const L = [], seen = new Map(), add = (lv, key, text, el) => { const k = key + '|' + text; if (seen.has(k)) { seen.get(k).n++; return; } const o = { lv, key, text, el: el && el.dataset ? el.dataset.b : undefined, n: 1 }; seen.set(k, o); L.push(o); };
    const out = root.cloneNode(true); let small = 0, smallEl = null;
    [...out.childNodes].forEach(n => n.nodeType === 8 && n.remove());
    for (const e of [...out.querySelectorAll('*')]) {
      if (!out.contains(e)) continue; const t = e.localName;
      if (DROP.has(t)) { add('cut', 'tag', t === 'style' ? 'Тег <style> вырежется целиком. Пишите стили прямо в теге: style="…"' : t === 'svg' ? 'Тег <svg> вырежется. SVG работает только картинкой в фоне: background:url("data:image/svg+xml,…")' : `Тег <${t}> вырежется вместе с содержимым`, e.previousElementSibling || e.parentElement); e.remove(); continue; }
      if (t === 'video') { add('cut', 'tag', 'Тег <video> сайт не показывает: в его коде видео в описании отключено', e.parentElement); e.remove(); continue; }
      for (const a of [...e.attributes]) {
        const n = a.name;
        if (/^on/.test(n)) { e.removeAttribute(n); add('cut', 'on', `Атрибут ${n} вырежется: скрипты в описании не работают`, e); }
        else if ((n === 'href' || n === 'src') && /^\s*javascript:/i.test(a.value)) { e.removeAttribute(n); add('cut', 'js', 'Ссылка javascript: вырежется', e); }
      }
      if (e.id && !e.id.startsWith('user-content-')) e.id = 'user-content-' + e.id;
      if (t === 'a') { const h = e.getAttribute('href'); if (h && h[0] === '#') add('warn', 'hash', 'Ссылка на раздел (#…) перезагрузит страницу бота, а не прокрутит к месту', e); else if (!h) add('note', 'nolink', 'У ссылки нет адреса', e); e.target = '_blank'; e.rel = 'noopener noreferrer'; }
      if (e.hasAttribute('class') && /_[a-z0-9]{5}_\d+/.test(e.className)) add('warn', 'cls', 'Класс сайта с хвостом вроде _ud3oo_5 меняется при обновлениях Janitor, и вид пропадёт. Надёжнее записать стили в теге', e);
      const st = e.getAttribute('style');
      if (st) {
        let D = decls(st), cut = 0;
        D = D.filter(([p, v]) => {
          if (p === 'position' && /absolute|fixed|sticky/i.test(v)) { cut = 1; add('cut', 'pos', `position: ${v.replace(/\s*!important/, '')} вырежется. Накладывайте слои в одной ячейке: display:grid и grid-area:1/1`, e); return false; }
          if (p === 'position' && /relative/i.test(v)) add('note', 'rel', 'position: relative сайт вырезает. Накладывайте слои в одной ячейке: display:grid и grid-area:1/1', e);
          if (p === 'z-index') add('note', 'z', 'z-index может вырезаться: источники расходятся. Порядок слоёв в одной ячейке grid задаёт порядок в коде', e);
          if (/javascript:|expression\(/i.test(v)) { cut = 1; add('cut', 'js', 'Ссылка javascript: вырежется', e); return false; }
          if (p === 'animation' || p === 'animation-name') v.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, ' ').split(/[\s,]+/).filter(w => w && !/^-?[\d.]/.test(w) && !MOVE_WORDS.has(w) && !/^!/.test(w)).forEach(w => { if (!MOVES.includes(w)) add('warn', 'anim', `Анимации «${w}» нет в стилях сайта, движения не будет`, e); });
          if (p === 'font-family') { const f = v.split(',')[0].replace(/["']/g, '').trim(); if (f && !/^var\(/.test(f) && !DEVICE.has(f.toLowerCase()) && !FONTS.some(x => x.toLowerCase() === f.toLowerCase())) add('warn', 'font', `Шрифта «${f}» нет на сайте: у большинства покажется запасной`, e); }
          if (p === 'font-size') { const m = /^([\d.]+)px/.exec(v); if (m && +m[1] > 0 && +m[1] < 11 && e.textContent.trim().length > 2) { small++; smallEl = smallEl || e; } }
          if ((p === 'width' || p === 'min-width') && /\b100vw\b/.test(v)) add('warn', 'vw', '100vw шире рамки описания, правый край срежется. Нужно 100%', e);
          return true;
        });
        if (cut) e.setAttribute('style', join(D));
      }
      if (e.parentNode === out && e.getAttribute('style')) {
        const w = topLevel(e.getAttribute('style'), (k, n) => add('cut', 'top', k === 'inset' ? `У самого внешнего блока сайт убирает ${n}` : `У самого внешнего блока сайт обнуляет отрицательный ${n}. Внутри него отрицательные отступы работают`, e)); if (w !== e.getAttribute('style')) e.setAttribute('style', w);
      }
      if (t === 'img') {
        const src = e.getAttribute('src') || '';
        if (/^\s*data:/i.test(src)) { e.removeAttribute('src'); add('cut', 'data', 'Картинка data: в <img> вырежется. Нужна ссылка на файл', e); } else if (!src) add('note', 'noimg', 'У картинки нет адреса', e); else if (/^http:\/\//i.test(src)) add('warn', 'http', 'Адрес картинки начинается с http://, браузер может её не показать. Нужен https://', e);
        /* Настоящая разметка сайта вокруг картинки */
        for (const p of ['width', 'height']) { const v = e.getAttribute(p); if (v) { e.classList.add(p === 'width' ? '_imageWidth_i0149_49' : '_imageHeight_i0149_45'); e.style.setProperty('--md-image-' + p, /^\d+(\.\d+)?$/.test(v) ? v + 'px' : v); } }
        const f = document.createElement('span'); f.className = '_imageFrame_i0149_1'; e.classList.add('chakra-image', '_image_i0149_1'); e.alt = ''; e.draggable = false; e.replaceWith(f); f.append(e);
      }
    }
    if (small) add('note', 'small', `Текст мельче 11 px, с телефона его не прочитать. Мест: ${small}`, smallEl);
    /* Текст без тегов на верхнем уровне сайт раскладывает по абзацам */
    let p = null; [...out.childNodes].forEach(n => { if (n.nodeType === 1 && BLOCK.has(n.localName)) { p = null; return; } if (n.nodeType === 3 && !n.data.trim()) return; if (n.nodeType === 1 && /none/.test(getCss(n, 'display'))) return; if (!p) { p = document.createElement('p'); n.before(p); } p.append(n); });
    return { out, issues: L };
  }

  /* ---------- страница бота ---------- */
  const g = L => 'https://fonts.googleapis.com/css2?' + L.map(f => 'family=' + f.replace(/ /g, '+') + (WGHT[f] || '')).join('&') + '&display=swap';
  const both = (...w) => ':ital,wght@' + [0, 1].flatMap(i => w.map(x => `${i},${x}`)).join(';');
  const WGHT = { Jura: ':wght@300..700', Inter: ':wght@400..700', Lexend: ':wght@300..700', Fraunces: ':ital,wght@0,400..700;1,400..700', 'Crimson Text': both(400, 600, 700), Poppins: both(300, 400, 600, 700), Lato: both(400, 700, 900), 'DM Sans': ':ital,wght@0,100..1000;1,100..1000', Montserrat: ':ital,wght@0,100..900;1,100..900', Raleway: ':ital,wght@0,100..900;1,100..900', Roboto: ':ital,wght@0,100..900;1,100..900', 'JetBrains Mono': ':ital,wght@0,100..800;1,100..800', Cinzel: ':wght@400..900', 'Dancing Script': ':wght@400..700', Caveat: ':wght@400..700', Orbitron: ':wght@400..900', 'Courier Prime': both(400, 700), Cardo: ':ital,wght@0,400;0,700;1,400', 'DM Serif Text': ':ital@0;1' };
  /* Эти шрифты есть на странице бота у каждого, остальные приходят только со страницей профиля (js/bio-fonts.js) */
  const OPEN = ['Inter', 'Jura', 'Lexend', 'Poppins', 'Fraunces', 'Crimson Text', 'Dancing Script', 'Berkshire Swash', 'Rock Salt', 'Monoton', 'VT323', 'Press Start 2P'];
  const FONT_URLS = [0, 1, 2, 3, 4].map(i => g(FONTS.slice(i * 13, i * 13 + 13)));
  const PATCH = `html,body{margin:0}body{overflow-x:clip}[data-slot=bio] [data-b],[data-slot=bio] [data-b] *{scroll-margin:90px}
.jb-on [data-slot=bio] *{cursor:default!important}.jb-hov{outline:1.5px dashed #ff9d5c!important;outline-offset:-1px}.jb-sel{outline:2px solid #ff7a3d!important;outline-offset:-1px}.jb-edit{outline:2px solid #6fd3a0!important;cursor:text!important}
.jb-empty{display:grid;place-items:center;min-height:120px;padding:16px;border:1px dashed #ffffff40;border-radius:8px;color:#ffffffa6;font-size:15px;text-align:center}
.css-7pg0cj-a11yText{position:absolute;width:1px;height:1px;overflow:hidden}.css-13cymwt-control{display:flex;align-items:center;justify-content:space-between;min-height:38px;width:150px;padding:0 8px;border:1px solid #ffffff2b;border-radius:6px;background:#2b2b2f}.css-1hac4vs-dummyInput{display:none}`;
  const NOPIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#241a3a"/><circle cx="200" cy="160" r="62" fill="#4a3a70"/><path d="M80 372c10-90 60-126 120-126s110 36 120 126z" fill="#4a3a70"/></svg>');
  const doc = (kind, guest) => `<!doctype html><html lang="en" data-theme="dark" style="color-scheme:dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${(guest ? [g(OPEN)] : FONT_URLS).map(u => `<link rel="stylesheet" href="${u.replace(/&/g, '&amp;')}">`).join('')}<style>${JPBioReal.css}</style><style>${PATCH}</style></head><body class="chakra-ui-dark" style="background-color:var(--colour-grey-550)"><div id="root">${JPBioReal[kind].split('%AVATAR%').join(NOPIC)}</div></body></html>`;

  window.JPBio = { known: f => DEVICE.has(f), parse, mini, pretty, flat, load, render, doc, decls, getCss, setCss, topLevel, FONTS, OPEN, MOVES, BLOCK, NOPIC };
})();
