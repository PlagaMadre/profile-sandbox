/* Разбор чужого Bio на обычные блоки. Названия классов не читаются: часть узнаётся по тому, что она делает
   (раскрывается, ведёт по ссылке, повторяется), как стоит на экране и какой в ней текст. Оформление остаётся в прежнем шаблоне. */
(function () {
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), flat = s => (s || '').replace(/\s+/g, ' ').trim();
  const INLINE = /^(b|i|u|s|em|strong|span|br|small|mark|font|code|sup|sub|a|del|ins|q|label|wbr)$/, KEEP = /^(b|i|u|s|em|strong|br|small|mark|code|sup|sub|del|ins|q)$/, WORD = /[\p{L}\p{N}]/u, SKIP = /^(style|script|link|meta|summary|input|template|noscript|canvas)$/;
  let win = null;
  const cs = e => win.getComputedStyle(e), box = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  /* Между соседними частями строки бывает не пробел, а отступ: без пробела слова склеились бы */
  const gap = e => { if (e.nodeType !== 1) return ''; const c = cs(e); return c.display !== 'inline' || /flex|grid/.test(cs(e.parentElement).display) || parseFloat(c.marginLeft) > 0 || parseFloat(c.marginRight) > 0 ? ' ' : ''; };
  const say = e => flat([...e.childNodes].map(n => n.nodeType === 3 ? n.data : n.nodeType === 1 && !/^(style|script)$/.test(n.localName) ? n.localName === 'br' ? ' ' : gap(n) + say(n) + gap(n) + (/\s$/.test(n.textContent) ? ' ' : '') : '').join(''));
  /* Текст с жирным, курсивом и ссылками внутри, без чужих классов */
  const inner = e => [...e.childNodes].map(n => { if (n.nodeType === 3) return esc(n.data.replace(/\s+/g, ' ')); if (n.nodeType !== 1 || SKIP.test(n.localName)) return ''; const s = inner(n), u = n.localName === 'a' && n.getAttribute('href'); return n.localName === 'br' ? '<br>' : u && s.trim() ? `<a href="${esc(u)}">${s}</a>` : KEEP.test(n.localName) ? `${gap(n)}<${n.localName}>${s}</${n.localName}>${gap(n)}` : gap(n) + s + gap(n); }).join('');
  const inline = e => [...e.querySelectorAll('*')].every(x => INLINE.test(x.localName) && (x.localName === 'br' || !/^(block|flex|grid|table|list-item)$/.test(cs(x).display) || !WORD.test(x.textContent)));
  const words = s => flat(s).split(' ').filter(x => WORD.test(x)).length, plain = h => { const t = document.createElement('template'); t.innerHTML = h; return flat(t.content.textContent); };

  /* Окно, которое открывается ссылкой на свой id и до щелчка не видно: раскрывающийся блок с названием этой ссылки */
  const DOOR = new Map(), shut = e => { const c = cs(e), r = box(e); return c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || r.w < 2 || r.h < 2 || r.b < 0; };
  const deco = e => { const c = cs(e); return c.pointerEvents === 'none' && /absolute|fixed/.test(c.position) && !flat(e.getAttribute('alt')); };
  function one(e) {
    const k = e.localName; if (SKIP.test(k)) return [];
    if (e.id && DOOR.has(e.id)) { const t = DOOR.get(e.id); DOOR.delete(e.id); const items = core(many([...e.childNodes])); return items.length ? [{ k: 'fold', t, pics: [], name: '', open: false, items, R: null }] : []; }
    if (k === 'a' && /^#./.test(e.getAttribute('href') || '') && HIDE.has(e.getAttribute('href').slice(1))) return []; const T = say(e), R = box(e);
    if (k === 'br' || k === 'hr') return k === 'hr' ? [{ k: 'line', R }] : [];
    if (k === 'img') { if (deco(e)) return []; const s = e.getAttribute('src'); return s ? [{ k: 'img', src: s, alt: flat(e.getAttribute('alt')), R, tiny: R.w > 0 && R.w < 28 || R.h > 0 && R.h < 28 }] : []; }
    if (k === 'details') {
      const m = e.querySelector(':scope > summary'), pics = m ? [...m.querySelectorAll('img[src]')].map(i => i.getAttribute('src')) : [], t = m ? say(m) : '', was = e.open; e.open = true; const L = [...e.childNodes].filter(n => n !== m), items = many(L); e.open = was;
      if (!items.length && !WORD.test(t)) return pics.map(src => ({ k: 'img', src, alt: '', R }));
      return [{ k: 'fold', t: WORD.test(t) ? t : '', pics, name: e.getAttribute('name') || '', open: was, items, R }];
    }
    if (k === 'a' && e.getAttribute('href')) { const i = e.querySelector('img[src]'), url = e.getAttribute('href'), t = T || flat(e.getAttribute('aria-label') || e.getAttribute('title')); if (i) return [{ k: 'card', url, src: i.getAttribute('src'), t: t || flat(i.getAttribute('alt')), R }]; if (!WORD.test(t)) return []; const p = [...e.children].filter(x => WORD.test(x.textContent)); return [{ k: 'link', url, t: p.length > 1 ? flat(p[0].textContent) : t, more: p.length > 1 ? flat(p.slice(1).map(x => x.textContent).join(' ')) : '', R }]; }
    if (/^h[1-6]$/.test(k) && inline(e)) return WORD.test(T) ? [{ k: 'title', t: T, R, size: 99 }] : [];
    if (/^[uo]l$/.test(k) && [...e.children].every(inline)) { const L = [...e.children].filter(x => WORD.test(x.textContent)); if (L.length && L.every(x => x.querySelector('a[href]') && flat(x.querySelector('a[href]').textContent) === flat(x.textContent))) return tidy(L.flatMap(x => one(x.querySelector('a[href]')))); return L.length ? [{ k: L.length > 2 && L.every(x => x.textContent.trim().length < 25) && cs(L[0]).display !== 'list-item' ? 'tags' : 'list', L: L.map(x => inner(x).trim()), R }] : []; }
    if (T && inline(e)) { const A = [...e.querySelectorAll('a[href]')], own = flat(A.map(a => a.textContent).join(' ')); if (A.length && own.replace(/\s/g, '').length > T.replace(/\s/g, '').length * .8) return tidy(A.flatMap(one)); if (!WORD.test(T)) return []; const c = cs(e); return [{ k: 'text', h: inner(e).trim(), t: T, size: parseFloat(c.fontSize), bold: +c.fontWeight >= 600, row: /inline/.test(c.display) || /flex/.test(cs(e.parentElement).display), R }]; }
    const items = many([...e.childNodes]); if (!items.length) return []; return [{ k: 'box', items, R, twin: halves(e) }];
  }
  /* Бегущая строка кладёт рядом свою копию */
  const halves = e => { if (e.querySelector('img,a,details')) return null; const L = [...e.children].map(x => flat(x.textContent)).filter(s => WORD.test(s)), n = L.length / 2; return n >= 1 && n % 1 === 0 && L.slice(0, n).every((s, i) => s === L[n + i]) && (cs(e).overflowX !== 'visible' || [...e.children].some(x => cs(x).animationName !== 'none') || cs(e).animationName !== 'none') ? L.slice(0, n) : null; };
  function many(nodes) {
    const out = []; let run = '';
    const flush = () => { const t = plain(run); if (WORD.test(t)) out.push({ k: 'text', h: run.trim(), t, size: 0, R: null }); run = ''; };
    nodes.forEach(n => { if (n.nodeType === 3) { if (n.data.trim()) run += esc(n.data.replace(/\s+/g, ' ')); else if (run) run += ' '; return; } if (n.nodeType !== 1) return; if (run && KEEP.test(n.localName) && inline(n)) { run += n.localName === 'br' ? '<br>' : `<${n.localName}>${inner(n)}</${n.localName}>`; return; } flush(); out.push(...one(n)); }); flush(); return tidy(out);
  }
  const same = (a, b) => a && b && Math.abs(a.l - b.l) < 4 && Math.abs(a.t - b.t) < 4 && Math.abs(a.w - b.w) < 6, side = (a, b) => a && b && a.w && b.w && Math.min(a.b, b.b) - Math.max(a.t, b.t) > Math.min(a.h, b.h) * .5 && (a.r <= b.l + 3 || b.r <= a.l + 3), span = L => { const Q = L.map(x => x.R).filter(r => r && r.w); return Q.length ? { l: Math.min(...Q.map(r => r.l)), t: Math.min(...Q.map(r => r.t)), r: Math.max(...Q.map(r => r.r)), b: Math.max(...Q.map(r => r.b)), get w() { return this.r - this.l; }, get h() { return this.b - this.t; } } : null; };
  /* Соседи одного рода складываются в один блок */
  function tidy(L) {
    L = L.map(x => { if (x.k !== 'box') return x; if (x.twin) return { k: 'run', L: x.twin, R: x.R }; return x.items.length === 1 ? { ...x.items[0], R: x.items[0].R && x.items[0].R.w ? x.items[0].R : x.R } : x; });
    /* две строки «название — значение» */
    L = L.map(x => x.k === 'box' && x.items.length === 2 && x.items.every(i => i.k === 'text' || i.k === 'title') && x.items[0].t.length < 32 && x.items[1].t.length < 90 ? { k: 'pair', a: x.items[0].t, b: x.items[1].t, R: x.R } : x);
    const out = []; for (let i = 0; i < L.length;) {
      let j = i + 1; const a = L[i], test = { link: x => x.k === 'link', img: x => x.k === 'img', card: x => x.k === 'card', fold: x => x.k === 'fold', pair: x => x.k === 'pair', text: x => x.k === 'text' && a.t.length < 26 && x.t.length < 26 && Math.abs(x.size - a.size) < 1.500 && side(L[j - 1].R, x.R) }[a.k];
      if (test) while (j < L.length && test(L[j])) j++; const S = L.slice(i, j), R = span(S); i = j;
      if (a.k === 'link') out.push({ k: 'links', L: S, R }); else if (a.k === 'pair') out.push(S.length > 1 ? { k: 'facts', L: S, R } : { k: 'box', items: [{ k: 'title', t: a.a }, { k: 'text', h: esc(a.b), t: a.b }], R: a.R });
      else if (a.k === 'img') { const G = S.filter(x => !x.tiny); if (G.length > 1) out.push({ k: same(G[0].R, G[1].R) ? 'slides' : 'shots', L: G, R }); else if (G.length) out.push(G[0]); } else if (a.k === 'card') out.push({ k: 'cards', L: S, R });
      else if (a.k === 'fold') { if (S.length > 1 && S.every(x => x.name && x.name === a.name) && S.every(x => x.t)) out.push({ k: 'tabs', L: S, R }); else out.push(...S); } else if (a.k === 'text' && S.length > 2) out.push({ k: 'tags', L: S.map(x => x.h), R }); else out.push(...S);
    }
    /* Одинокая буква отдельным блоком — нарисованный значок или кнопка. Слово по буквам остаётся */
    const solo = x => (x.k === 'text' || x.k === 'title') && [...x.t].length < 2, ones = out.filter(solo).length; if (ones && ones < 3) for (let i = out.length; i--;) if (solo(out[i])) { icons.add(out[i].t.toLowerCase()); out.splice(i, 1); }
    /* короткая строка перед содержимым — заголовок; группы одного рода через границу не соединяются */
    return out.map((x, i) => { const n = out[i + 1]; return x.k === 'text' && x.t.length < 48 && !/[.,;:]$/.test(x.t) && words(x.t) < 8 && n && n.k !== 'title' && (n.k !== 'text' || x.size > n.size * 1.12 || x.bold && !n.bold) ? { ...x, k: 'title' } : x; });
  }

  /* ---------- сборка блоков ---------- */
  function build(items) {
    return JPProfiles.build(({ mark, grid }) => {
      const col = L => L.length > 1 ? `<div class="bio-col">${L.join('')}</div>` : L[0] || '', text = h => `<div class="bio-text">${h}</div>`, img = (s, a) => `<img src="${esc(s)}" alt="${esc(a)}">`;
      const draw = (x, deep = 0, W = 0) => {
        if (x.k === 'text') return text(x.h); if (x.k === 'title') return `<div class="bio-title">${esc(x.t)}</div>`; if (x.k === 'line') return '<div class="bio-line"></div>'; if (x.k === 'img') { const h = `<div class="bio-image">${img(x.src, x.alt)}</div>`; return x.R && x.R.w > 20 && x.R.h > 20 ? mark(h, { 'aspect-ratio': Math.round(x.R.w) + ' / ' + Math.round(x.R.h), 'max-width': Math.max(120, Math.round(x.R.w)) + 'px' }) : mark(h, { 'max-width': '320px' }); }
        if (x.k === 'list') return `<ul class="bio-list">${x.L.map(s => `<li>${s}</li>`).join('')}</ul>`; if (x.k === 'tags') return `<div class="bio-tags">${x.L.map(s => `<span class="bio-tag">${plain(s) === s ? s : esc(plain(s))}</span>`).join('')}</div>`;
        if (x.k === 'run') { const s = x.L.map(t => `<span>${esc(t)}</span>`).join(''); return `<div class="bio-marquee"><div class="bio-marquee-track">${s}</div><div class="bio-marquee-track" aria-hidden="true">${s}</div></div>`; }
        if (x.k === 'facts') return `<div class="bio-steps">${x.L.map(p => `<div class="bio-step"><b>${esc(p.a)}</b><span>${esc(p.b)}</span></div>`).join('')}</div>`;
        if (x.k === 'links') { const L = x.L.filter(l => !l.more), M = x.L.filter(l => l.more); return col([L.length && `<div class="bio-links">${L.map(l => `<a class="bio-link" href="${esc(l.url)}">${esc(l.t)}</a>`).join('')}</div>`, ...M.map(l => `<div class="bio-panel"><div class="bio-panel-title"><a href="${esc(l.url)}">${esc(l.t)}</a></div><div class="bio-panel-body">${esc(l.more)}</div></div>`)].filter(Boolean)); }
        if (x.k === 'slides') return `<div class="bio-slides bio-slides-${x.L.length} bio-sec-4">${x.L.map(i => img(i.src, i.alt)).join('')}</div>`;
        if (x.k === 'shots') return `<div class="bio-gallery bio-cols-${Math.min(6, Math.max(2, x.L.length))}">${x.L.map(i => `<details class="bio-shot"><summary>${img(i.src, i.alt)}</summary></details>`).join('')}</div>`;
        if (x.k === 'cards') return `<div class="bio-bots bio-cols-${Math.min(6, Math.max(2, x.L.length, x.L[0].R && x.L[0].R.w > 20 && W ? Math.round(W / x.L[0].R.w) : 0))}">${x.L.map(c => `<div class="bio-bot bio-bot-over"><a class="bio-bot-pic" href="${esc(c.url)}">${img(c.src, c.t)}</a><div class="bio-bot-info">${c.t ? `<div class="bio-bot-name">${esc(c.t)}</div>` : ''}</div></div>`).join('')}</div>`;
        if (x.k === 'fold') return `<details class="bio-spoiler"${x.open ? ' open' : ''}><summary>${esc(x.t) || 'More'}</summary><div class="bio-spoiler-body">${col([...x.pics.map(s => `<div class="bio-image">${img(s, '')}</div>`), ...x.items.map(i => draw(i, deep + 1))])}</div></details>`;
        if (x.k === 'tabs') return `<div class="bio-tabs bio-tabs-tall">${x.L.map((t, i) => `<details class="bio-tab" name="bio-tabs-1"${i ? '' : ' open'}><summary>${esc(t.t)}</summary><div class="bio-tab-body">${col([...t.pics.map(s => `<div class="bio-image">${img(s, '')}</div>`), ...t.items.map(q => draw(q, deep + 1))])}</div></details>`).join('')}</div>`;
        /* коробка: рядом стоящие части — сетка, остальное — столбик или плашка с заголовком */
        const L = x.items, rows = place(L); W = x.R && x.R.w || W || (span(L) || {}).w; if (deep < 3 && rows) return grid(12, rows.map(r => [draw(r.x, deep + 1, W * r.w / 12), r.c, r.w, r.r, 1]), { 'align-items': 'start' });
        if (L[0].k === 'title' && L.length > 1 && deep) return `<div class="bio-panel"><div class="bio-panel-title">${esc(L[0].t)}</div><div class="bio-panel-body">${col(L.slice(1).map(i => draw(i, deep + 1, W)))}</div></div>`; return col(L.map(i => draw(i, deep + 1, W)));
      };
      return draw({ k: 'box', items });
    });
  }
  /* Кто с кем стоит в одном ряду. null, если всё идёт одно под другим или накладывается */
  function place(L) {
    if (L.length < 2 || L.length > 24 || L.some(x => !x.R || !x.R.w)) return null; const A = span(L), out = []; let r = 0, row = [], twos = 0; if (A.w < 200) return null;
    L.forEach(x => { if (row.length && !row.every(y => side(y.R, x.R))) row = []; if (!row.length) r++; else twos++; row.push(x); out.push({ x, r }); }); if (!twos) return null;
    for (let i = 1; i <= r; i++) { const Q = out.filter(o => o.r === i).sort((a, b) => a.x.R.l - b.x.R.l); if (Q.length > 6) return null; let at = 1; const W = Q.reduce((s, o) => s + o.x.R.w, 0); Q.forEach((o, n) => { const left = Q.length - n - 1; o.c = at; o.w = Q.length === 1 ? 12 : left ? Math.min(12 - at + 1 - left * 2, Math.max(2, Math.round(o.x.R.w / W * 12))) : 13 - at; at += o.w; }); if (Q.some(o => o.w < 1)) return null; } return out;
  }
  /* Обёртки без соседей снимаются, пока не найдётся настоящее содержимое */
  const core = L => { while (L.length === 1 && L[0].k === 'box') L = L[0].items; return L; };
  const HIDE = new Set();
  function read(doc = JP.doc) {
    const b = doc.getElementById('jp-bio'); win = doc.defaultView; DOOR.clear(); HIDE.clear();
    b.querySelectorAll('a[href^="#"]').forEach(a => { const id = a.getAttribute('href').slice(1), e = id && doc.getElementById(id), t = say(a) || flat(a.getAttribute('aria-label') || a.title); if (e && b.contains(e) && !e.contains(a) && !DOOR.has(id) && WORD.test(t) && (say(e) || e.querySelector('img')) && shut(e)) { DOOR.set(id, t); HIDE.add(id); } });
    return core(many([...b.childNodes]));
  }

  const count = L => { let n = 0; L.forEach(x => { n++; if (x.items) n += count(x.items); if (x.k === 'tabs') n += count(x.L.flatMap(t => t.items)); }); return n; };
  /* Сколько слов, ссылок и картинок дошло до блоков */
  const icons = new Set(); /* буквы-значки, убранные намеренно: потерей не считаются */
  const stock = root => { const c = root.cloneNode(true); c.querySelectorAll('style,script').forEach(x => x.remove()); c.querySelectorAll('a[href^="#"]').forEach(x => x.removeAttribute('href')); return { w: new Set(flat([...c.querySelectorAll('*')].flatMap(e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data)).join(' ')).toLowerCase().split(' ').filter(x => WORD.test(x))), a: new Set([...c.querySelectorAll('a[href]')].map(e => e.getAttribute('href'))), i: new Set([...c.querySelectorAll('img[src]')].map(e => e.getAttribute('src'))) }; };
  const diff = (was, now) => Object.fromEntries(['w', 'a', 'i'].map(k => [k, { all: was[k].size, lost: [...was[k]].filter(x => !now[k].has(x)) }]));
  /* src — { doc, S }: Bio, которое сейчас не открыто в редакторе */
  function make(src = JP) {
    icons.clear(); const items = read(src.doc); if (!items.length) return null; const x = build(items), S = Object.assign(JP.blank(), { html: `<div class="bio-banner">\n  ${x.html}\n</div>`, visual: { ...x.visual, base: { ...JPProfiles.wide, ...x.visual.base } }, theme: JPProfiles.theme() });
    const a = stock(JP.tpl(src.S.html).content), b = stock(JP.tpl(S.html).content); icons.forEach(x => a.w.delete(x)); return { S, items, n: count(items), lost: diff(a, b) };
  }

  /* Только слова и адреса ссылок, без вёрстки: [{ t, k: 'title' | 'text' | 'link', u }]. Абзацы остаются отдельными строками */
  const lines = h => { const t = document.createElement('template'); t.innerHTML = h; t.content.querySelectorAll('br').forEach(b => b.replaceWith('\n')); return t.content.textContent.split('\n').map(flat).join('\n').replace(/\n{3,}/g, '\n\n').trim(); };
  function texts(L) {
    const out = [], seen = new Set(), put = (t, k = 'text', u = '') => { const id = t + '|' + u; if (!(WORD.test(t) || u) || seen.has(id)) return; seen.add(id); out.push(u ? { t, k, u } : { t, k }); };
    const link = l => { const u = /^(https?:|mailto:)/i.test(l.url) ? l.url : ''; put(l.t || u, u ? 'link' : 'text', u); if (l.more) put(l.more); };
    const go = Q => Q.forEach(x => {
      if (x.k === 'title') put(x.t, 'title'); else if (x.k === 'text') { put(lines(x.h)); const t = document.createElement('template'); t.innerHTML = x.h; t.content.querySelectorAll('a[href]').forEach(a => link({ url: a.getAttribute('href'), t: flat(a.textContent) })); }
      else if (x.k === 'tags') put(x.L.map(plain).join(', ')); else if (x.k === 'list') put(x.L.map(lines).join('\n')); else if (x.k === 'facts') put(x.L.map(p => p.a + ': ' + p.b).join('\n')); else if (x.k === 'run') x.L.forEach(t => put(t));
      else if (x.k === 'links' || x.k === 'cards') x.L.forEach(link); else if (x.k === 'tabs') x.L.forEach(t => { put(t.t, 'title'); go(t.items); }); else if (x.items) { if (x.t) put(x.t, 'title'); go(x.items); }
    }); go(L); return out;
  }

  /* ---------- окно после загрузки кода ---------- */
  const NAME = { tabs: 'Вкладки', fold: 'Раскрывающиеся блоки', links: 'Ссылки', cards: 'Картинки со ссылками', img: 'Картинки', shots: 'Галереи', slides: 'Слайд-шоу', tags: 'Теги', list: 'Списки', facts: 'Строки «название и значение»', run: 'Бегущие строки', title: 'Заголовки', text: 'Тексты' };
  const kinds = L => { const n = {}, go = Q => Q.forEach(x => { n[x.k] = (n[x.k] || 0) + 1; if (x.items) go(x.items); if (x.k === 'tabs') x.L.forEach(t => go(t.items)); }); go(L); return n; };
  /* Чужой код — тот, где нет нашего Bio */
  const alien = () => !JP.area && !!JP.S.html && !/bio-banner/.test(JP.S.html) && !!JP.doc && !!JP.doc.getElementById('jp-bio');
  let dlg = null;
  /* Bio из файла профиля: страница собирается в стороне, на холсте ничего не меняется */
  async function aside(code, fn) {
    const S = JP.readCode(code), f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-same-origin'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;left:-9999px;top:0;width:1440px;height:900px;border:0;opacity:0;pointer-events:none';
    try {
      await new Promise(ok => { f.onload = ok; setTimeout(ok, 6000); f.srcdoc = JPShelf.page(S, true); document.body.append(f); }); const d = f.contentDocument; if (!d || !d.getElementById('jp-bio')) return null; JP.fonts(d);
      /* Размеры картинок нужны, чтобы понять, что с чем стоит рядом. Долго не ждём: часть ссылок может быть мёртвой */
      await Promise.race([Promise.all([...d.querySelectorAll('#jp-bio img')].map(i => i.complete || new Promise(ok => { i.onload = i.onerror = ok; }))), new Promise(ok => setTimeout(ok, 3000))]); await new Promise(ok => setTimeout(ok, 250));
      return fn(d);
    } finally { f.remove(); }
  }
  function open() {
    const { h } = JP.ui, r = alien() && make(); if (!r) return JP.toast('В этом Bio нет текста, ссылок или картинок, раскладывать нечего');
    if (!dlg) { dlg = h('dialog', { id: 'splitDlg', 'aria-label': 'Разложить на блоки' }); document.body.append(dlg); }
    const n = kinds(r.items), lost = [['w', 'Слова'], ['a', 'Ссылки'], ['i', 'Картинки']].filter(([k]) => r.lost[k].lost.length);
    dlg.replaceChildren(h('h2', {}, 'Разложить на блоки?'), h('p', { class: 'dlg-note' }, 'Этот код собран не в песочнице. Можно оставить его как есть или перенести содержимое в обычные блоки, которые двигаются и настраиваются без кода.'),
      h('div', { class: 'meout splitout' }, Object.keys(NAME).filter(k => n[k]).map(k => h('p', {}, h('span', {}, NAME[k]), h('b', {}, String(n[k])))), lost.map(([k, t]) => h('p', { class: 'splitlost' }, h('span', {}, 'Не перенесётся:', ' ', h('span', {}, t)), h('b', { translate: 'no', title: r.lost[k].lost.join('\n') }, String(r.lost[k].lost.length))))),
      h('p', { class: 'hint' }, 'Цвета, шрифты и рисунки оформления не переносятся: блоки станут серыми. Прежний вид останется в «Мои шаблоны», Ctrl+Z тоже его вернёт.'),
      h('div', { class: 'dlg-actions' }, h('span', { class: 'grow' }), h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Оставить как есть'), h('button', { class: 'btn main', type: 'button', onclick: () => { dlg.close(); JPShelf.split(r.S); JP.toast('Содержимое разложено на блоки'); } }, 'Разложить на блоки')));
    if (!dlg.open) dlg.showModal();
  }
  /* Сразу после загрузки: страница должна успеть встать на место, иначе не видно, что с чем стоит рядом */
  const offer = () => setTimeout(() => { if (!alien() || document.querySelector('dialog[open]')) return; const L = read(); if (count(L) > 3) open(); }, 900);
  window.JPParse = { aside, texts, make, read, open, offer, alien };
})();
