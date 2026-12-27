/* Починка чужого кода. Обычная вёрстка, в том числе из нейросетей, опирается на то, что сайт из описания бота вырезает:
   тег <svg>, position:absolute, ::before и ::after, :hover, вкладки на чекбоксах и скриптах, свои @keyframes, правила @media.
   Здесь каждое такое место переписывается на то, что сайт показывает. Что показать нельзя, остаётся в замечаниях. */
(function () {
  if (window.JPArea !== 'bio') return;
  const { $ } = JP, B = JPBio, C = B.getCss, W = B.setCss, h = (...a) => JP.ui.h(...a), num = v => parseFloat(v) || 0, r2 = v => +(+v).toFixed(2);
  const VOID = /^(img|input|br|hr|audio|source|wbr|col)$/, INLINE = e => !B.BLOCK.has(e.localName), styleOf = e => B.decls(e.getAttribute('style')), join = L => L.map(d => d[0] + ':' + d[1]).join(';') + (L.length ? ';' : '');
  const put = (e, D) => D.forEach(([p, v]) => W(e, p, v)), drop = (e, ...P) => P.forEach(p => W(e, p, '')), INERT = document.implementation.createHTMLDocument(''), /* чужой код разбирается в пустом документе: картинки не грузятся, обработчики не срабатывают */ make = (t, css) => { const x = INERT.createElement(t); if (css) x.setAttribute('style', css); return x; };
  const words = e => e.textContent.replace(/\s+/g, ' ').trim(), pics = e => e.querySelectorAll('img,svg').length + (e.localName === 'img' ? 1 : 0);
  /* Делит по запятым или пробелам, не заходя в скобки и кавычки */
  const cut = (v, by) => { const L = []; let q = '', d = 0, s = ''; for (const c of String(v)) { if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; if (!q && !d && (by === ',' ? c === ',' : /\s/.test(c))) { if (s.trim()) L.push(s.trim()); s = ''; } else s += c; } if (s.trim()) L.push(s.trim()); return L; };

  /* ---------- скрытое, которое открывалось наведением, щелчком или скриптом ---------- */
  const zero = v => /^0(\.0+)?(px|em|rem|%|vh)?$/.test(String(v).trim());
  const hidden = e => C(e, 'display') === 'none' || C(e, 'visibility') === 'hidden' || C(e, 'opacity') !== '' && num(C(e, 'opacity')) < .06 || zero(C(e, 'max-height') || '1') || zero(C(e, 'height') || '1') && /hidden|clip/.test(C(e, 'overflow') + C(e, 'overflow-y'));
  const shows = D => D.some(([p, v]) => p === 'display' && v !== 'none' || p === 'visibility' && v === 'visible' || p === 'opacity' && num(v) > .3 || /^(max-)?height$/.test(p) && !zero(v));
  const show = e => { if (C(e, 'display') === 'none') drop(e, 'display'); if (C(e, 'visibility') === 'hidden') drop(e, 'visibility'); if (C(e, 'opacity') !== '' && num(C(e, 'opacity')) < .06) drop(e, 'opacity'); if (zero(C(e, 'max-height') || '1')) drop(e, 'max-height'); if (zero(C(e, 'height') || '1')) drop(e, 'height'); };
  const INSET = ['position', 'inset', 'top', 'right', 'bottom', 'left', 'z-index'], still = e => drop(e, ...INSET), away = e => /absolute|fixed/.test(C(e, 'position'));

  /* ---------- шрифты, которых на сайте нет: ближайшие из тех, что есть ---------- */
  const FACE = { 'DM Serif Text': 'playfair display|playfair|dm serif display|bodoni moda|prata|gloock|instrument serif|yeseva one|rozha one', 'Crimson Text': 'cormorant garamond|cormorant|eb garamond|lora|merriweather|libre baskerville|spectral|source serif pro|noto serif|pt serif|crimson pro|newsreader|libre caslon text|gilda display|bitter|im fell english', Cinzel: 'cormorant sc|marcellus|marcellus sc|trajan pro|forum|cormorant unicase|metamorphous', 'Roboto Condensed': 'bebas neue|oswald|anton|archivo narrow|barlow condensed|league gothic|fjalla one|teko|pathway gothic one|big shoulders display|archivo black|saira condensed', Inter: 'open sans|source sans pro|source sans 3|noto sans|work sans|karla|rubik|manrope|plus jakarta sans|public sans|ibm plex sans|figtree|sora|outfit|space grotesk|syne|urbanist|helvetica now|sf pro display|sf pro text|geist|geist sans|be vietnam pro|albert sans|onest|golos text', Poppins: 'nunito|nunito sans|quicksand|comfortaa|varela round|fredoka|baloo 2|m plus rounded 1c|rubik rounded', 'JetBrains Mono': 'fira code|fira mono|source code pro|ibm plex mono|space mono|roboto mono|inconsolata|ubuntu mono|overpass mono|dm mono|anonymous pro|geist mono|sf mono', 'Dancing Script': 'great vibes|allura|sacramento|alex brush|parisienne|tangerine|satisfy|kaushan script|yellowtail|pinyon script|mrs saint delafield|monsieur la doulaise|italianno|herr von muellerhoff|ballet', Caveat: 'indie flower|shadows into light|patrick hand|kalam|homemade apple|reenie beanie|gloria hallelujah|covered by your grace|permanent marker|nothing you could do|architects daughter|handlee|amatic sc|la belle aurore|over the rainbow', Orbitron: 'audiowide|michroma|exo|exo 2|rajdhani|oxanium|electrolize|chakra petch|tomorrow|syncopate|quantico', 'Special Elite': 'cutive|kode mono|american typewriter|traveling typewriter', 'Pirata One': 'unifrakturcook|unifrakturmaguntia|new rocker|metal mania|grenze|uncial antiqua', 'VT323': 'share tech mono|major mono display|nova mono', Lobster: 'righteous|bangers|lobster two|chewy|luckiest guy|titan one|bungee' };
  const NEAR = new Map(Object.entries(FACE).flatMap(([k, v]) => v.split('|').map(x => [x, k]))), HAVE = new Set(B.FONTS.map(x => x.toLowerCase()));
  const FAMILY = /^(serif|sans-serif|monospace|cursive|fantasy)$/, BASE = { serif: 'Crimson Text', 'sans-serif': 'Inter', monospace: 'JetBrains Mono', cursive: 'Dancing Script' };
  const face = v => { const L = cut(v, ','), a = L[0].replace(/["']/g, '').trim().toLowerCase(); if (!a || HAVE.has(a) || /^var\(/.test(a)) return ''; const to = NEAR.get(a) || (B.known(a) ? '' : BASE[(L.find(x => FAMILY.test(x)) || '')]); return to ? [`'${to}'`, ...L.slice(1).filter(x => x.replace(/["']/g, '').toLowerCase() !== to.toLowerCase())].join(',') : ''; };

  /* ---------- разбор стилей ---------- */
  const STATE = /::|:(before|after|hover|active|focus|focus-within|focus-visible|target|checked)(?![\w-])/;
  function read(css) {
    const P = JPCss.parse(css), frames = {}, pc = [], phone = [], state = [], before = [];
    P.ats.filter(a => /keyframes$/.test(a.name)).forEach(a => { const n = a.prelude.replace(/^\S+\s+/, '').replace(/["']/g, '').trim(), F = JPCss.parse(a.body).rules.flatMap(r => r.selector.split(',').map(s => ({ at: /from/.test(s) ? 0 : /to/.test(s) ? 100 : num(s), D: r.decls.map(d => [d.prop, d.value]) }))).sort((x, y) => x.at - y.at); if (F.length) frames[n] = F; });
    P.rules.forEach((r, i) => {
      const D = r.decls.map(d => [d.prop, d.value]); if (!D.length) return; const m = r.media || '', w = /max-width\s*:\s*([\d.]+)(px|em|rem)?/.exec(m), u = /min-width\s*:\s*([\d.]+)(px|em|rem)?/.exec(m), px = x => num(x[1]) * (/em/.test(x[2] || '') ? 16 : 1);
      JPCss.splitSel(r.selector).forEach(s => {
        const x = { s, D, i };
        if (m) { if (STATE.test(s) || /reduced-motion|print|hover/.test(m)) return; if (w && !u && px(w) >= 380 && px(w) < 1300) phone.push(x); else if (u && !w && px(u) > 390 && px(u) <= 1300) pc.push(x); return; }
        if (/::?(before|after)$/.test(s) && !STATE.test(s.replace(/::?(before|after)$/, ''))) before.push(x); else if (STATE.test(s) && !/::/.test(s)) state.push(x); else if (/(::-webkit-details-marker|::marker)$/.test(s)) before.push({ ...x, mark: 1 });
      });
    });
    return { frames, pc, phone, state, before };
  }

  function run(html, css) {
    const n = {}, left = new Map(), hit = (k, c = 1) => { n[k] = (n[k] || 0) + c; }, cannot = (k, t) => left.set(k, t), R = read(css);
    const root = make('div'), F = make('div'); root.id = 'root'; F.id = 'jp-bio'; F.append(JP.area.bake(html, css, true)); root.append(F);
    const all = (s = '*') => [...F.querySelectorAll(s)], find = s => { try { return [...root.querySelectorAll(s)].filter(e => e !== F && F.contains(e)); } catch (e) { return []; } };
    /* Страница со своим <style> рассчитана на обычный браузер: заголовки в нём жирные и крупные, а Janitor их обнуляет */
    if (css.split('/* ═══ [visual]')[0].trim()) all('h1,h2,h3,h4,h5,h6').forEach(e => { if (C(e, 'font') || e.closest('.bio-hook')) return; if (!C(e, 'font-weight')) W(e, 'font-weight', '700'); if (!C(e, 'font-size')) W(e, 'font-size', { h1: '2em', h2: '1.5em', h3: '1.17em', h4: '1em', h5: '.83em', h6: '.67em' }[e.localName]); });
    const js = !!F.querySelector('script') || all().some(e => [...e.attributes].some(a => /^on/.test(a.name))); let groups = 0;
    const clean = css => css.map(([p, v]) => [p, v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (z, k, d) => { const m = new RegExp(k + '\\s*:\\s*([^;}]+)').exec(R.css); return m ? m[1].trim() : d || z; })]); R.css = css;

    /* ::before и ::after становятся обычными строчками внутри блока */
    const PSE = new Map(); R.before.forEach(r => {
      if (r.mark) { if (r.D.some(([p, v]) => p === 'display' && v === 'none' || p === 'content')) find(r.s.replace(/::[\w-]+$/, '') || 'summary').forEach(e => e.localName === 'summary' && W(e, 'list-style', 'none')); return; }
      const side = /after$/.test(r.s) ? 'after' : 'before', base = r.s.replace(/::?(before|after)$/, '') || '*'; find(/[\s>+~]$/.test(base) ? base + '*' : base).forEach((e, i) => { if (VOID.test(e.localName) || e.closest('svg,.bio-hook') || e.localName === 'script' || e.localName === 'style') return; const k = PSE.get(e) || {}; k[side] = k[side] || { D: [], i: i + 1 }; k[side].D.push(...clean(r.D)); k[side].i = i + 1; PSE.set(e, k); });
    });
    PSE.forEach((k, e) => ['before', 'after'].forEach(side => {
      if (!k[side]) return; const o = new Map(k[side].D), raw = o.get('content'); if (raw === undefined || /^(none|normal)$/.test(raw)) return;
      let t = ''; raw.replace(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|attr\(([\w-]+)[^)]*\)|(open|close)-quote|counters?\(([^)]*)\)/g, (z, a, b, at, q, c) => { t += at ? e.getAttribute(at) || '' : q ? (q === 'open' ? '“' : '”') : c !== undefined ? String(k[side].i).padStart(/leading-zero/.test(c) ? 2 : 1, '0') : (a || b || '').replace(/\\([0-9a-f]{1,6})\s?/gi, (y, x) => String.fromCodePoint(parseInt(x, 16))).replace(/\\(.)/g, '$1'); return ''; });
      o.delete('content'); o.delete('transition'); const pic = /url\((["']?)(.*?)\1\)/.exec(raw), D = [...o].filter(([p]) => !/^(--|will-change|counter)/.test(p)); if (!t && !pic && !D.some(([p]) => /^(background|border|box-shadow|width|height|mask|-webkit-mask)/.test(p))) return;
      const x = make('span', join(D)); if (t) x.textContent = t; if (pic) { const i = make('img'); i.src = pic[2]; x.append(i); } if (!t && !pic && !away(x) && !C(x, 'display')) { if (/flex|grid/.test(C(e, 'display'))) W(x, 'display', 'block'); else return; } if (!t && !pic && away(x)) W(x, 'display', 'block'); x.setAttribute('data-pse', '1');
      if (e.localName === 'details') return; side === 'before' ? e.prepend(x) : e.append(x); hit('pseudo');
    }));

    /* Вкладки и аккордеоны: чекбокс с подписью или кнопка со скриптом плюс скрытый блок становятся раскрывашкой. Она открывается без скриптов */
    const pairs = [], seenPanel = new Set(), pair = (c, p, on, key, D) => { if (!p || seenPanel.has(p) || c && (c === p || p.contains(c))) return; seenPanel.add(p); pairs.push({ c, p, on, key, D: D || [] }); };
    const boxes = all('input[type=checkbox],input[type=radio]'); boxes.forEach(I => {
      const labels = all('label').filter(l => I.id && l.htmlFor === I.id || l.contains(I)), key = I.type === 'radio' ? 'r' + (I.name || 'x') : 'c' + (I.id || groups++); I.setAttribute('data-on', '');
      R.state.filter(r => /:checked/.test(r.s)).forEach(r => find(r.s.replace(/:checked/g, '[data-on]')).forEach(p => { if (p !== I && p.localName !== 'label' && hidden(p) && shows(r.D)) pair(labels.find(l => words(l).length > 1) || labels.find(pics) || labels[0] || null, p, I.hasAttribute('checked'), key, clean(r.D)); })); I.removeAttribute('data-on'); I.labelsWas = labels;
    });
    all('a[href^="#"]').forEach(a => { const p = a.getAttribute('href').length > 1 && all('[id]').find(x => x.id === a.getAttribute('href').slice(1)); if (p && hidden(p)) pair(a, p, false, 'target'); });
    if (js) {
      const ids = new Map(all('[id]').map(x => [x.id, x])); all('button,[onclick],[data-tab],[data-target],[aria-controls]').forEach(b => { const src = ['onclick', 'data-tab', 'data-target', 'aria-controls', 'data-panel'].map(a => b.getAttribute(a) || '').join(' '), id = [...src.matchAll(/[\w-]+/g)].map(m => ids.get(m[0])).find(x => x && x !== b); if (!id) return; const twins = id.parentElement ? [...id.parentElement.children].filter(x => x.className && id.className && x.className.split(' ')[0] === id.className.split(' ')[0]) : []; if (hidden(id)) pair(b, id, false, 'js'); else if (twins.length > 1 && twins.some(hidden)) pair(b, id, true, 'js'); });
      all().filter(e => hidden(e) && words(e).length > 1 && !e.closest('details')).forEach(e => { const p = e.previousElementSibling; if (p && !seenPanel.has(e) && words(p) && (p.localName === 'button' || C(p, 'cursor') === 'pointer' || p.querySelector('button'))) pair(p, e, false, 'c' + groups++); });
    }
    const bars = new Set(), G = new Map(); pairs.forEach(x => G.set(x.key, [...(G.get(x.key) || []), x]));
    G.forEach((L, key) => {
      const gallery = L.length > 1 && L.every(x => !words(x.p) && pics(x.p)), name = `part${++groups}`, one = !/^c/.test(key) && L.length > 1;
      L.forEach((x, i) => { put(x.p, x.D); show(x.p); if (away(x.p)) still(x.p); drop(x.p, 'transition', 'pointer-events', 'animation'); if (x.c) bars.add(x.c.parentElement);
        if (gallery) { W(x.p, 'flex', '0 0 100%'); W(x.p, 'min-width', '0'); if (!i) { const row = make(INLINE(x.p) ? 'span' : 'div', 'display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px;'); x.p.before(row); row.append(...L.map(q => q.p)); } W(x.p, 'scroll-snap-align', 'start'); return; }
        if (!x.c || !words(x.c) && !pics(x.c)) return; const d = make('details', 'margin:0 0 8px;'), s = make('summary', x.c.getAttribute('style') || ''); if (one) d.setAttribute('name', name); if (x.on || one && !i && !L.some(q => q.on)) d.setAttribute('open', '');
        s.append(...x.c.cloneNode(true).childNodes); s.querySelectorAll('input').forEach(q => q.remove()); still(s); drop(s, 'flex', 'width', 'transition'); W(s, 'display', /flex|grid/.test(C(s, 'display')) ? C(s, 'display').replace('inline-', '') : 'block'); W(s, 'list-style', 'none'); W(s, 'cursor', 'pointer'); x.p.before(d); d.append(s, x.p); if (x.c.isConnected || root.contains(x.c)) x.gone = x.c; });
      hit(gallery ? 'gallery' : 'tabs', L.length);
    });
    pairs.forEach(x => x.gone && x.gone.remove()); boxes.forEach(I => { const used = pairs.length && I.labelsWas.length, sly = hidden(I) || away(I); if (!root.contains(I) || !used && !sly) return; I.labelsWas.forEach(l => { if (root.contains(l) && pairs.some(x => x.key === 'r' + (I.name || 'x') || x.c === l)) l.remove(); }); I.remove(); }); bars.forEach(b => { for (let x = b; x && x !== F && root.contains(x) && !words(x) && !pics(x) && !x.querySelector('details') && !/url\(/.test(x.getAttribute('style') || ''); ) { const up = x.parentElement; x.remove(); x = up; } });

    /* Показывалось по наведению: сразу видно. Оборот карточки встаёт под лицевой стороной */
    R.state.filter(r => /:(hover|focus|active|focus-within|focus-visible)/.test(r.s) && !/:checked/.test(r.s) && shows(r.D)).forEach(r => find(JPCss.bare(r.s)).forEach(e => { if (!hidden(e) || !words(e) && !pics(e)) return; put(e, clean(r.D).filter(([p]) => !/^(transition|transform)$/.test(p))); show(e); if (/translate/.test(C(e, 'transform'))) drop(e, 'transform'); if (away(e) && e.parentElement && INLINE(e.parentElement)) { still(e); drop(e, 'width'); W(e, 'display', 'inline-block'); W(e, 'margin', '0 4px'); } hit('hover'); }));
    all().filter(e => /rotate[XY]\(\s*-?180deg/.test(C(e, 'transform')) && words(e)).forEach(e => { const P = e.parentElement; [...P.children].forEach(x => { if (!away(x) && x !== e) return; still(x); drop(x, 'backface-visibility', '-webkit-backface-visibility', 'height'); if (x === e) drop(x, 'transform'); }); for (let x = P, i = 0; x && x !== F && i < 2; x = x.parentElement, i++) { drop(x, 'height'); drop(x, 'transform-style', 'perspective'); } hit('hover'); });
    if (js) all().filter(e => hidden(e) && words(e).length > 1 && !seenPanel.has(e) && !e.closest('svg,script,style,.bio-hook') && !(e.parentElement && e.parentElement.closest('details'))).forEach(e => { show(e); if (C(e, 'position') === 'fixed') still(e); hit('hover'); });

    /* Тег svg переезжает в фон. Цвет currentColor и заготовки <use> подставляются сразу */
    const tint = e => { for (let x = e; x && x !== root; x = x.parentElement) { const v = C(x, 'color') || x.getAttribute('color'); if (v && !/inherit|currentcolor/i.test(v)) return v; } return '#e8e6ea'; }, uri = s => `url('data:image/svg+xml,${s.replace(/\s+/g, ' ').replace(/%/g, '%25').replace(/#/g, '%23').replace(/"/g, '%22').replace(/'/g, '%27').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\(/g, '%28').replace(/\)/g, '%29')}')`;
    all('svg').filter(s => !s.parentElement.closest('svg')).forEach(s => {
      const px = v => /^[\d.]+(px)?$/.test(v || '') ? num(v) + 'px' : v || ''; let w = C(s, 'width') || px(s.getAttribute('width')), H = C(s, 'height') || px(s.getAttribute('height')); const box = (s.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), kids = s.querySelectorAll('path,circle,rect,line,polygon,polyline,ellipse,text,use,image,foreignObject');
      if (C(s, 'display') === 'none' || !kids.length || zero(w || '1') || [...s.children].every(x => /^(defs|symbol)$/.test(x.localName))) { s.setAttribute('data-sprite', ''); return; }
      const c = s.cloneNode(true), ink = tint(s); s.querySelectorAll('use').forEach((u, i) => { const id = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').slice(1), src = id && all('[id]').find(x => x.id === id), t = c.querySelectorAll('use')[i]; if (!src || s.contains(src)) return; const y = src.cloneNode(true); if (src.localName === 'symbol' && src.getAttribute('viewBox') && !c.getAttribute('viewBox')) { c.setAttribute('viewBox', src.getAttribute('viewBox')); box.splice(0, 4, ...src.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number)); } const g = INERT.createElementNS('http://www.w3.org/2000/svg', 'g'); [...t.attributes].forEach(a => !/href|width|height/.test(a.name) && g.setAttribute(a.name, a.value)); g.append(...(src.localName === 'symbol' ? y.childNodes : [y])); t.replaceWith(g); });
      const own = styleOf(s), art = own.filter(([p]) => /^(fill|stroke|color)/.test(p)), rest = own.filter(([p]) => !/^(fill|stroke|width|height|transition)/.test(p)); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); ['class', 'style', 'width', 'height', 'id'].forEach(a => c.removeAttribute(a)); if (art.length) c.setAttribute('style', join(art)); if (box.length !== 4 && w && H && /px$/.test(w) && /px$/.test(H)) { box.splice(0, 9, 0, 0, num(w), num(H)); c.setAttribute('viewBox', box.join(' ')); }
      c.querySelectorAll('[class]').forEach(x => x.removeAttribute('class')); c.querySelectorAll('[style]').forEach(x => { drop(x, 'transition', 'animation'); }); const code = new XMLSerializer().serializeToString(c).replace(/currentcolor/gi, ink), ratio = box.length === 4 && box[2] && box[3] ? `${r2(box[2])}/${r2(box[3])}` : ''; if (!w && !H) w = '100%'; if (H === 'auto') H = ''; if (w === 'auto') w = '';
      const x = make('span', join(rest)); if (s.getAttribute('class')) x.className = s.getAttribute('class'); if (!C(x, 'display')) W(x, 'display', 'inline-block'); if (/^inline$/.test(C(x, 'display'))) W(x, 'display', 'inline-block'); if (w) W(x, 'width', w); if (H) W(x, 'height', H); if ((!w || !H) && ratio) W(x, 'aspect-ratio', ratio); W(x, 'max-width', C(x, 'max-width') || '100%'); const bg = C(x, 'background') || C(x, 'background-color'); drop(x, 'background', 'background-color'); W(x, 'background', `${uri(code)} center/${s.getAttribute('preserveAspectRatio') === 'none' ? '100% 100%' : 'contain'} no-repeat${bg && !/url|gradient/.test(bg) ? ' ' + bg : ''}`); s.replaceWith(x); hit('svg');
    }); all('svg[data-sprite]').forEach(s => s.remove());
    all('img[src^="data:"]').forEach(i => { const x = make('span', i.getAttribute('style') || ''), w = C(i, 'width') || (i.getAttribute('width') ? num(i.getAttribute('width')) + 'px' : ''), H = C(i, 'height') || (i.getAttribute('height') ? num(i.getAttribute('height')) + 'px' : ''); if (!C(x, 'display') || C(x, 'display') === 'inline') W(x, 'display', 'inline-block'); W(x, 'width', w || '120px'); W(x, 'height', H && H !== 'auto' ? H : ''); if (!C(x, 'height') && !C(x, 'aspect-ratio')) W(x, 'aspect-ratio', '1/1'); W(x, 'background', `url('${i.getAttribute('src').replace(/'/g, '%27')}') center/${/contain/.test(C(i, 'object-fit')) ? 'contain' : 'cover'} no-repeat`); drop(x, 'object-fit'); i.replaceWith(x); hit('svg'); });

    /* Свои анимации: бегущая строка заменяется настоящей, похожие берутся из стилей сайта, у остальных остаётся последний кадр */
    const LIKE = [['loading', F => /rotate\(\s*-?(3[0-9]{2}|720)|rotate\(\s*1turn/.test(F)], ['glowinglogo', F => /background-position/.test(F)], ['jump', F => /translate(Y|3d)?\(/.test(F) && !/translateX/.test(F)], ['dot', F => /scale/.test(F)], ['custom-flicker', F => /opacity|text-shadow|box-shadow|filter|color/.test(F)]];
    all().filter(e => C(e, 'animation') || C(e, 'animation-name')).forEach(e => {
      if (!root.contains(e) || e.closest('.bio-hook')) return; const L = cut(C(e, 'animation') || C(e, 'animation-name'), ','), keep = []; let change = 0;
      L.forEach(a => {
        const T = cut(a, ' '), nm = T.find(t => R.frames[t]) || T.find(t => B.MOVES.includes(t)); if (T.some(t => B.MOVES.includes(t)) && !(nm && R.frames[nm])) { keep.push(a); return; } change = 1; if (!nm) return; const K = R.frames[nm], end = K[K.length - 1], src = JSON.stringify(K), many = /infinite/.test(a) || C(e, 'animation-iteration-count') === 'infinite', X = f => { const t = f && f.D.find(d => d[0] === 'transform'), m = t && /translate(?:X|3d)?\(\s*(-?[\d.]+)(px|%|vw|em|rem)?/.exec(t[1]); return m ? num(m[1]) * (m[2] === 'px' ? .15 : 1) : 0; };
        const go = X(end) - X(K[0]); if (many && Math.abs(go) >= 40 && !/translateY/.test(src) && !away(e) && (words(e) || pics(e))) { e.run = go > 0 ? 'right' : 'left'; return; }
        if (many) { const m = LIKE.find(x => x[1](src)); const far = Math.abs(num((/translateY\(\s*(-?[\d.]+)/.exec(JSON.stringify(end)) || [])[1])) > 60; if (m && !far && !(m[0] === 'loading' && words(e).length > 3) && !/translate/.test(C(e, 'transform'))) { keep.push(T.map(t => t === nm ? m[0] : t).join(' ')); hit('move'); return; } }
        else if (/forwards|both/.test(a + C(e, 'animation-fill-mode'))) end.D.filter(d => d[0] !== 'animation-timing-function').forEach(([p, v]) => W(e, p, p === 'transform' && /^(none|translate[XY3d]*\(0[^)]*\)|scale\(1\))$/.test(v) ? '' : v)); else if (hidden(e)) show(e);
        hit('frame'); if (many) cannot('kf' + nm, nm);
      });
      if (change) { drop(e, 'animation', 'animation-name', 'animation-duration', 'animation-delay', 'animation-iteration-count', 'animation-timing-function', 'animation-fill-mode', 'animation-direction'); if (keep.length) W(e, 'animation', keep.join(',')); }
      if (e.run) { const K = [...e.children], half = K.length / 2; if (K.length > 1 && K.length % 2 === 0 && K.slice(0, half).map(x => x.outerHTML).join() === K.slice(half).map(x => x.outerHTML).join()) K.slice(half).forEach(x => x.remove()); if (/%|vw/.test(C(e, 'padding-left'))) drop(e, 'padding-left'); drop(e, 'transform', 'width', 'min-width', 'will-change'); W(e, 'display', /flex/.test(C(e, 'display')) ? 'inline-flex' : 'inline-block'); W(e, 'white-space', 'nowrap'); const m = make('marquee', 'display:block;'); m.setAttribute('scrollamount', '4'); if (e.run === 'right') m.setAttribute('direction', 'right'); e.before(m); m.append(e); hit('run'); }
    });

    /* Вид для телефона: сетка сама складывает колонки, а размеры плавно идут от телефона к компьютеру */
    const M = new Map(), note = (k, L) => L.forEach(r => find(r.s).forEach(e => { if (!M.has(e)) M.set(e, { was: Object.fromEntries(styleOf(e)) }); const o = M.get(e); o[k] = { ...o[k], ...Object.fromEntries(clean(r.D)) }; })); note('phone', R.phone); note('pc', R.pc);
    const PX = v => { const m = /^(-?[\d.]+)(px|rem)$/.exec(v || ''); return m ? num(m[1]) * (m[2] === 'rem' ? 16 : 1) : null; }, flow = (a, b) => { const A = cut(a, ' ').map(x => zero(x) ? 0 : PX(x)), Z = cut(b, ' ').map(x => zero(x) ? 0 : PX(x)); if (!A.length || A.includes(null) || Z.includes(null)) return ''; const n4 = L => [L[0], L[1] ?? L[0], L[2] ?? L[0], L[3] ?? L[1] ?? L[0]], [x, y] = A.length === Z.length ? [A, Z] : [n4(A), n4(Z)]; return x.map((p, i) => { const q = y[i]; if (p === q) return r2(p) + 'px'; const k = (p - q) / (1458 - 390); return `clamp(${r2(Math.min(p, q))}px,${r2(q - k * 390)}px ${k < 0 ? '-' : '+'} ${r2(Math.abs(k) * 100)}vw,${r2(Math.max(p, q))}px)`; }).join(' '); };
    const tracks = v => { const m = /^repeat\(\s*(\d+)\s*,([\s\S]*)\)$/.exec((v || '').trim()); return m ? Array(+m[1]).fill(m[2].trim()) : cut(v || '', ' '); }, even = L => L.length > 1 && L.every(x => x === L[0] && /fr\b/.test(x));
    M.forEach((o, e) => {
      if (!root.contains(e)) return; const pc = { ...o.was, ...(o.pc || {}) }, ph = { ...o.was, ...(o.phone || {}) }; let ok = 0;
      ['font-size', 'padding', 'gap', 'margin', 'height', 'min-height', 'border-radius', 'width'].forEach(p => { if (!pc[p] || !ph[p] || pc[p] === ph[p]) return; const v = flow(pc[p], ph[p]); if (v) { W(e, p, v); ok = 1; } });
      const a = tracks(pc['grid-template-columns']), b = tracks(ph['grid-template-columns']), one = ph.display && /block|flex/.test(ph.display) || /column/.test(ph['flex-direction'] || '') && /flex/.test(ph.display || '');
      if (/grid/.test(pc.display || '') && a.length > 1 && (b.length < a.length || one)) { const g = PX(cut(pc.gap || '0', ' ').pop()) || 0; W(e, 'display', pc.display); if (even(a)) { W(e, 'grid-template-columns', `repeat(auto-fit,minmax(min(100%,max(${Math.max(70, Math.floor((470 - g * (a.length - 1)) / a.length))}px,100%/${a.length + 1} + 1px)),1fr))`); ok = 1; } else if (![...e.children].some(x => C(x, 'grid-area') || C(x, 'grid-column'))) { W(e, 'display', 'flex'); W(e, 'flex-wrap', 'wrap'); drop(e, 'grid-template-columns'); [...e.children].forEach((x, i) => { const t = a[i % a.length]; W(x, 'flex', PX(t) ? `0 1 ${r2(PX(t))}px` : `${num(t) || 1} 1 220px`); W(x, 'min-width', '0'); }); ok = 1; } }
      else if (/flex/.test(pc.display || '') && !/column/.test(pc['flex-direction'] || '') && /column/.test(ph['flex-direction'] || '')) { drop(e, 'flex-direction'); W(e, 'flex-wrap', 'wrap'); [...e.children].forEach(x => { if (away(x)) return; const w = PX(C(x, 'width')); if (!C(x, 'flex')) W(x, 'flex', w ? `0 1 ${r2(w)}px` : words(x).length > 40 ? '1 1 220px' : '0 1 auto'); }); ok = 1; }
      if (ok) hit('media');
    });

    layers();
    /* Сайт кладёт картинку в свою обёртку, и высота в процентах там не считается: берём высоту блока, в котором она стоит */
    all('img').forEach(i => {
      const m = /^([\d.]+)%$/.exec(C(i, 'height')); if (!m) return; let p = i.parentElement, k = num(m[1]) / 100;
      for (let n = 0; n < 6 && p && p !== F; n++, p = p.parentElement) {
        const v = C(p, 'height'), a = C(p, 'aspect-ratio'); if (/%$/.test(v)) { k *= num(v) / 100; continue; } if (v && !/auto|^0/.test(v)) { W(i, 'height', k === 1 ? v : `calc(${v}*${r2(k)})`); hit('pic'); return; }
        if (a && a !== 'auto' && k === 1) { drop(i, 'height'); W(i, 'aspect-ratio', a); hit('pic'); return; } if (!/^1\/1$/.test(C(p, 'grid-area').replace(/\s/g, '')) && !/^2\/1$/.test(C(p, 'grid-area').replace(/\s/g, ''))) break;
      } drop(i, 'height');
    });
    /* Мелочи: ширина и высота от экрана, шрифты, обработчики, ссылки в кнопках */
    all().forEach(e => {
      ['width', 'min-width', 'max-width'].forEach(p => { if (/^100vw$/.test(C(e, p))) { W(e, p, p === 'max-width' ? '' : '100%'); hit('other'); } });
      if (!e.parentElement.closest('#jp-bio > *')) ['height', 'min-height'].forEach(p => { if (/\d(vh|dvh|svh)\b/.test(C(e, p))) { drop(e, p); hit('other'); } });
      ['font-family', 'font'].forEach(p => { const v = C(e, p); if (!v) return; if (p === 'font-family') { const f = face(v); if (f) { W(e, p, f); hit('font'); } } else { const m = /^(.*?[\d.](?:px|em|rem|%|vw|\))(?:\s*\/\s*[\d.]+(?:px|em|%)?)?\s+)(.+)$/.exec(v), f = m && face(m[2]); if (f) { W(e, p, m[1] + f); hit('font'); } } });
      const go = /(?:location(?:\.href)?\s*=|window\.open\()\s*['"](https?:[^'"]+)/.exec(e.getAttribute('onclick') || ''); if (go && !e.closest('a')) { const a = make('a', 'color:inherit;text-decoration:none;'); a.href = go[1]; e.before(a); a.append(e); hit('other'); }
      [...e.attributes].forEach(a => { if (/^on/.test(a.name)) { e.removeAttribute(a.name); hit('other'); } }); if (/^http:\/\//i.test(e.getAttribute('src') || '')) { e.setAttribute('src', e.getAttribute('src').replace(/^http:/i, 'https:')); hit('other'); }
    });
    all('script,style,link,meta,title,noscript').forEach(e => { if (e.localName === 'script') cannot('js', 'script'); e.remove(); }); all('[data-pse]').forEach(e => e.removeAttribute('data-pse')); all('video,iframe').forEach(e => cannot(e.localName, e.localName));
    /* Классы своё отработали: стили уже в тегах, а имя вроде box может совпасть с классом сайта */
    JP.area.namesOf(css).forEach(c => all('.' + c).forEach(e => { if (!e.closest('.bio-hook') && !/^(bio|jp)-/.test(c)) { e.classList.remove(c); if (!e.classList.length) e.removeAttribute('class'); } }));
    return { html: B.mini(F.innerHTML), n, left: [...left.values()], total: Object.values(n).reduce((a, b) => a + b, 0) };

    /* Слои. Блок, внутри которого они лежали, становится сеткой в одну ячейку: содержимое и каждый слой стоят в ней друг на друге */
    function layers() {
      all().filter(e => /sticky/.test(C(e, 'position'))).forEach(e => { still(e); hit('abs'); });
      const L = all().filter(e => away(e) && !e.closest('.bio-hook')); if (!L.length) return; const idx = new Map(all().map((e, i) => [e, i])), home = new Map(), z = e => { const v = C(e, 'z-index'); return v === '' || v === 'auto' ? 0 : num(v); }, zs = new Map(all().map(e => [e, z(e)])), rel = new Set(all().filter(e => /relative/.test(C(e, 'position'))));
      const holds = e => /relative|absolute|fixed/.test(C(e, 'position')) || C(e, 'transform') && C(e, 'transform') !== 'none', top = e => { let x = e; while (x.parentElement !== F) x = x.parentElement; return x; };
      L.forEach(e => {
        let c = e.parentElement; const fixed = /fixed/.test(C(e, 'position')); while (c !== F && !(fixed ? false : holds(c)) && !/^(details|marquee)$/.test(c.parentElement.localName) && c.parentElement !== F) c = c.parentElement;
        if (c === F || /^(details|table|tbody|thead|tr|marquee)$/.test(c.localName)) { still(e); hit('abs'); return; } home.set(e, c);
      });
      const by = new Map(); home.forEach((c, e) => by.set(c, [...(by.get(c) || []), e]));
      const MOVE = /^(padding|flex-direction|flex-wrap|flex-flow|align-items|align-content|justify-content|justify-items|place-|gap|row-gap|column-gap|grid-template|grid-auto|columns|column-)/, INH = ['color', 'font', 'font-size', 'font-family', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'text-shadow'];
      by.forEach((K, c) => {
        K.forEach(e => { for (let p = e.parentElement; p && p !== c; p = p.parentElement) INH.forEach(k => { if (!C(e, k) && C(p, k)) W(e, k, C(p, k)); }); e.remove(); });
        const tag = INLINE(c) || /^(p|h[1-6]|summary|dt)$/.test(c.localName) ? 'span' : 'div', disp = C(c, 'display') || (INLINE(c) ? 'inline' : 'block'), old = styleOf(c), mv = old.filter(([p]) => MOVE.test(p)), kids = [...c.childNodes].filter(x => x.nodeType === 1 || x.nodeType === 3 && x.data.trim()), pad = mv.some(([p, v]) => /^padding/.test(p) && !/^0(px)?( 0(px)?)*$/.test(v)); const out = [];
        if (kids.length || pad) { const f = make(tag, join([['grid-area', '1/1'], ['min-width', '0'], ['display', disp.replace(/^inline-/, '').replace(/^inline$/, 'block')], ...mv])); f.append(...c.childNodes); if (/flex|grid/.test(C(f, 'display')) === false && tag === 'div') drop(f, 'display'); const up = kids.filter(x => x.nodeType === 1 && rel.has(x)); out.push({ e: f, z: up.length ? Math.max(...up.map(x => zs.get(x))) : -.5, i: up.length ? Math.max(...up.map(x => idx.get(x))) : 0 }); } else c.textContent = '';
        mv.forEach(([p]) => drop(c, p)); W(c, 'display', /^inline/.test(disp) ? 'inline-grid' : 'grid'); W(c, 'grid-template-columns', 'minmax(0,1fr)'); if (C(c, 'height') && C(c, 'height') !== 'auto' || C(c, 'aspect-ratio')) W(c, 'grid-template-rows', 'minmax(0,1fr)');
        K.forEach(e => { out.push({ e: place(e, disp, mv), z: zs.get(e), i: idx.get(e) }); hit('abs'); }); out.sort((a, b) => a.z - b.z || a.i - b.i); let up = 0; /* Движение и поворот поднимают слой над соседями: те, что лежали выше, поднимаются следом */ out.forEach(({ e }) => { const s = [e, ...e.children].some(x => /(^|;)\s*(animation|transform|filter|opacity)\s*:/.test(x.getAttribute('style') || '')); if (up && !s) W(e, 'opacity', '.999'); up = up || s; }); c.append(...out.map(x => x.e));
      });
    }
    function place(e, disp, mv) {
      const four = cut(C(e, 'inset') || '', ' '), side = (p, i) => { const v = C(e, p) || (four.length ? [four[0], four[1] ?? four[0], four[2] ?? four[0], four[3] ?? four[1] ?? four[0]][i] : ''); return !v || v === 'auto' ? null : zero(v) ? '0px' : v; }, T = side('top', 0), Rt = side('right', 1), Bt = side('bottom', 2), Lf = side('left', 3), w = C(e, 'width'), H = C(e, 'height'); still(e); drop(e, 'float');
      const none = v => !v || v === 'auto', tag = INLINE(e) ? 'span' : 'div'; if (INLINE(e) && !/flex|grid|block/.test(C(e, 'display')) && !VOID.test(e.localName)) W(e, 'display', 'block');
      if ([T, Rt, Bt, Lf].every(v => v === '0px') && none(w) && none(H) && e.localName !== 'img') { W(e, 'grid-area', '1/1'); W(e, 'min-width', '0'); if (!words(e)) W(e, 'pointer-events', 'none'); return e; }
      const box = make(tag, 'grid-area:1/1;display:grid;grid-template-columns:minmax(0,1fr);width:0;min-width:100%;height:0;min-height:100%;pointer-events:none;'), pct = v => /%/.test(v || ''), add = (p, v) => { if (v === '0px') return; const was = C(e, p) || edge(C(e, 'margin'), p); W(e, p, was && !zero(was) && was !== 'auto' ? `calc(${v} + ${was})` : v); };
      let tf = C(e, 'transform'); const eat = (re) => { const v = tf; tf = tf.replace(re, '').trim(); return v !== tf; }; let row = '1', rows = 'minmax(0,1fr)'; const inner = p => { const x = mv.filter(([k]) => k === p || k === 'padding').map(([k, v]) => k === 'padding' ? edge(v, p.replace('padding', 'margin')) : v).pop(); return x && !zero(x) ? x : '0px'; }; /* Слой без отступов стоит там, где начинается содержимое */
      if (Lf === '50%' && /translate(X)?\(\s*-50%/.test(tf) && Rt === null) { if (/translateX\(\s*-50%\s*\)/.test(tf)) eat(/translateX\(\s*-50%\s*\)/); else tf = tf.replace(/translate\(\s*-50%\s*(?:,\s*([^)]+))?\)/, (m, y) => y ? `translateY(${y.trim()})` : ''); W(e, 'justify-self', 'center'); }
      else if (Lf !== null && Rt !== null) { W(e, 'justify-self', none(w) ? 'stretch' : /auto/.test(C(e, 'margin') + C(e, 'margin-left')) ? 'center' : 'start'); if (none(w) || !/auto/.test(C(e, 'margin') + C(e, 'margin-left'))) { add('margin-left', Lf); if (none(w)) add('margin-right', Rt); } }
      else if (Lf !== null) { W(e, 'justify-self', 'start'); add('margin-left', Lf); } else if (Rt !== null) { W(e, 'justify-self', 'end'); add('margin-right', Rt); } else W(e, 'justify-self', /center/.test((mv.find(d => d[0] === 'justify-content') || [])[1] || '') && /flex/.test(disp) ? 'center' : 'start'); if (Lf === null && Rt === null) add('margin-left', inner('padding-left'));
      if (T === '50%' && /translateY\(\s*-50%\s*\)|translate\(\s*[^,()]+,\s*-50%\s*\)/.test(tf) && Bt === null) { if (!eat(/translateY\(\s*-50%\s*\)/)) tf = tf.replace(/translate\(\s*([^,()]+),\s*-50%\s*\)/, 'translateX($1)'); W(e, 'align-self', 'center'); }
      else if (T !== null && Bt !== null && none(H)) { W(e, 'align-self', 'stretch'); if (pct(T) || pct(Bt)) { rows = `${T} minmax(0,1fr) ${Bt}`; row = '2'; } else { add('margin-top', T); add('margin-bottom', Bt); } }
      else if (T !== null) { W(e, 'align-self', T === '0px' && Bt === '0px' && /auto/.test(C(e, 'margin')) ? 'center' : 'start'); if (pct(T) && num(T) > 0) { rows = `${T} minmax(0,1fr)`; row = '2'; if (/^[\d.]+%$/.test(H) && /^[\d.]+%$/.test(T) && num(T) < 100) W(e, 'height', r2(num(H) / (100 - num(T)) * 100) + '%'); } else add('margin-top', T); }
      else if (Bt !== null) { if (pct(Bt) && num(Bt) >= 100) { W(e, 'align-self', 'start'); tf = ('translateY(-100%) ' + tf).trim(); } else { W(e, 'align-self', 'end'); if (pct(Bt) && num(Bt) > 0) { rows = `minmax(0,1fr) ${Bt}`; if (/^[\d.]+%$/.test(H) && /^[\d.]+%$/.test(Bt)) W(e, 'height', r2(num(H) / (100 - num(Bt)) * 100) + '%'); } else add('margin-bottom', Bt); } } else W(e, 'align-self', /center/.test((mv.find(d => d[0] === 'align-items') || [])[1] || '') && /flex/.test(disp) ? 'center' : 'start'); if (T === null && Bt === null && C(e, 'align-self') === 'start') add('margin-top', inner('padding-top'));
      W(e, 'transform', tf); W(e, 'grid-area', row + '/1'); W(box, 'grid-template-rows', rows); if (e.matches('a,button,details,audio') || e.querySelector('a,button,details,audio')) W(e, 'pointer-events', 'auto'); box.append(e); return box;
    }
    function edge(m, p) { const L = cut(m || '', ' '); return L.length ? { 'margin-top': L[0], 'margin-right': L[1] ?? L[0], 'margin-bottom': L[2] ?? L[0], 'margin-left': L[3] ?? L[1] ?? L[0] }[p] : ''; }
  }

  /* ---------- что нашлось и кнопка ---------- */
  const NAME = { svg: 'рисунки', abs: 'слои', pseudo: 'украшения', tabs: 'вкладки', gallery: 'листалка картинок', hover: 'скрытое до наведения', run: 'бегущая строка', move: 'движение', frame: 'появление', media: 'вид для телефона', font: 'шрифты', pic: 'картинки', other: 'мелочи' };
  const MAYBE = /<svg[\s>]|<script|src=["']data:|\son\w+=|position\s*:\s*(absolute|fixed|sticky)|::?(before|after)|:(hover|checked|focus|target)|@media|@keyframes|animation|100vw|100d?vh|http:\/\/|font/i;
  let memo = ['', null], mute = '', timer = 0; const all = () => [JP.S.html, JP.area.css()];
  function look() { const [a, b] = all(), k = a + '\u0000' + b; if (memo[0] === k) return memo[1]; let r = null; if (a.trim() && MAYBE.test(a.replace(/url\((['"]).*?\1\)/g, '') + b)) try { r = run(a, b); } catch (e) { console.error(e); } memo = [k, r && r.total ? r : null]; return memo[1]; }
  function heal() { const r = look(); if (!r) return JP.toast('Чинить нечего: сайт покажет этот код как есть'); JP.change(S => { JP.area.blank(S); JP.sel = []; S.html = JPBioText.adopt(r.html); }); JP.emit('state'); JP.toast(`Исправлено мест: ${r.total}. Вернуть: Ctrl+Z`); if (r.left.length) setTimeout(() => JP.toast('Скрипты и часть движения сайт не показывает: их перенести нельзя'), 3400); }
  const bar = h('div', { class: 'slip', id: 'slipCure', role: 'status', hidden: true }); $('#stage').before(bar);
  /* Полоска появляется, когда без починки что-то пропадёт. Из-за одних шрифтов и мелочей она не выскакивает: они есть во вкладке «Проверка» */
  const LOUD = ['svg', 'abs', 'pseudo', 'tabs', 'gallery', 'hover', 'run', 'frame'];
  function paint() {
    const r = look(), L = r ? Object.keys(r.n).filter(k => NAME[k]) : [], on = L.some(k => LOUD.includes(k)) && mute !== L.join(); bar.hidden = !on; if (!on) { bar.textContent = ''; return; }
    bar.replaceChildren(h('div', { class: 'slip-t' }, h('b', {}, 'Сайт вырежет часть этого кода'), h('span', { class: 'cure-l' }, 'Редактор перепишет это так, чтобы было видно:', ...L.map(k => h('i', {}, h('span', {}, NAME[k]), ` ${r.n[k]}`)))), h('button', { class: 'btn main', type: 'button', onclick: heal }, 'Исправить'), h('button', { class: 'btn icon', type: 'button', title: 'Оставить как есть', 'aria-label': 'Оставить как есть', onclick: () => { mute = L.join(); paint(); } }, '×'));
  }
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => { if (JP.asleep || !JP.doc) return; if (document.body.classList.contains('pulling')) return soon(); paint(); }, 500); };
  ['change', 'state', 'doc'].forEach(k => JP.on(k, soon)); soon();
  window.JPBioCure = { run, look, heal, KEYS: { tag: 1, pos: 1, on: 1, data: 1, anim: 1, vw: 1, font: 1, http: 1 } };
})();
