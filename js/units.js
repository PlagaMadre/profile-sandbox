/* Единицы размеров: px, %, em, rem, vw, vh. Одно место знает, какие единицы подходят свойству
   и сколько пикселей в одной такой единице у выбранного элемента, поэтому при смене единицы размер на экране не прыгает. */
(function () {
  const BOX = ['px', '%', 'em', 'rem', 'vw', 'vh'], RE = /^(-?(?:\d+\.?\d*|\.\d+))(px|%|em|rem|vw|vh)?$/i, r2 = v => Math.round(v * 100) / 100;
  const list = p => /^((min|max)-)?(width|height)$|^flex-basis$|^(padding|margin)(-|$)|^(row-|column-)?gap$|^(top|right|bottom|left)$/.test(p) ? BOX : p === 'font-size' ? ['px', 'em', 'rem', '%', 'vw'] : p === 'line-height' ? ['', 'px', 'em', '%'] : p === 'letter-spacing' ? ['px', 'em', 'rem'] : p === 'border-radius' ? ['px', '%', 'em', 'rem'] : null;
  const read = v => { const m = RE.exec((v || '').trim()); return m && { n: +m[1], u: (m[2] || '').toLowerCase() }; };
  const tall = p => /height$|^(top|bottom|row-gap)$/.test(p) && p !== 'line-height';
  /* Примерка: ставим значение прямо элементу, читаем пиксели и возвращаем как было */
  const trial = (el, p, v, bb, real) => {
    const was = el.getAttribute('style'), S = (k, x) => el.style.setProperty(k, x, 'important'); S('transition', 'none'); S('animation', 'none');
    if (bb) S('box-sizing', 'border-box');
    if (/^(width|height)$/.test(p)) { S('min-' + p, '0'); S('max-' + p, 'none'); if (!real) { S('flex', '0 0 auto'); S('align-self', 'auto'); } }
    S(p, v); const n = parseFloat(el.ownerDocument.defaultView.getComputedStyle(el)[p]); if (was === null) el.removeAttribute('style'); else el.setAttribute('style', was); return n;
  };
  const inner = (el, h) => { const c = el.ownerDocument.defaultView.getComputedStyle(el); return h ? el.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) : el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
  /* Есть ли у блока вокруг своя высота: без неё проценты по высоте ничего не значат */
  const firm = (el, pse) => { if (pse) return true; const a = trial(el, 'height', '100%'), b = trial(el, 'height', '50%'); return a > 0 && Math.abs(a - b * 2) < 2; };
  /* Сколько пикселей в одной единице u */
  function per(el, p, u, pse) {
    if (u === 'px' || !el) return 1; const w = el.ownerDocument.defaultView, c = w.getComputedStyle(el, pse || null), fs = parseFloat(c.fontSize) || 16, up = pse ? el : el.parentElement || el, pf = parseFloat(w.getComputedStyle(up).fontSize) || 16;
    if (u === 'em' || u === '') return p === 'font-size' ? pf : fs; if (u === 'rem') return parseFloat(w.getComputedStyle(el.ownerDocument.documentElement).fontSize) || 16; if (u === 'vw') return w.innerWidth / 100; if (u === 'vh') return w.innerHeight / 100;
    if (p === 'font-size') return pf / 100; if (p === 'line-height') return fs / 100; if (p === 'border-radius') return (el.offsetWidth || 100) / 100; if (/gap$/.test(p)) return (inner(el, tall(p)) || 100) / 100;
    if (!pse) { const q = /width$|^flex-basis$/.test(p) ? 'width' : /height$/.test(p) ? 'height' : /^(padding|margin)/.test(p) ? 'padding-left' : ''; if (q === 'height' ? firm(el) : q) { const n = trial(el, q, '100%'); if (n > 0) return n / 100; } }
    return (inner(up, tall(p)) || 100) / 100;
  }
  const px = (el, p, n, u, pse) => n * per(el, p, u, pse), to = (el, p, n, a, b, pse, bb) => {
    if (a === b) return n; const want = px(el, p, n, a, pse); let v = want / per(el, p, b, pse);
    /* Блок вокруг сам может зависеть от содержимого, тогда доля считается от другого числа: сверяемся с тем, что вышло */
    if (b === '%' && !pse && want > 0 && (p === 'width' || p === 'height' && firm(el))) { let q = v, near = Infinity; for (let i = 0; i < 12; i++) { const got = trial(el, p, r2(q) + '%', bb, true), off = Math.abs(got - want); if (!(got > 0)) break; if (off < near) { near = off; v = q; } if (off < 1) break; q = Math.max(1, Math.min(400, q * want / got)); } }
    return b === 'px' && Math.abs(v) >= 4 ? Math.round(v) : r2(v);
  };
  /* Пределы ползунка в других единицах */
  const lim = (f, u) => { if (u === 'px') return [f.min, f.max, f.step || 1]; const m = u === '%' ? f.p === 'font-size' ? 300 : f.p === 'border-radius' ? 50 : 100 : /^v/.test(u) ? 100 : Math.max(1, Math.ceil(f.max / 16)); return [f.min < 0 ? -m : 0, m, u === '%' ? 1 : /^v/.test(u) ? .5 : .05]; };
  const warn = (el, p, u, pse) => { if (u === '%' && /height$/.test(p) && p !== 'line-height' && el && !firm(el, pse)) JP.toast('У блока вокруг нет своей высоты, поэтому проценты по высоте здесь могут не сработать. Надёжнее vh или px.'); };
  const NAMES = { px: 'px: точно столько пикселей', '%': '%: доля от блока вокруг', em: 'em: от размера текста здесь', rem: 'rem: от размера текста сайта', vw: 'vw: доля от ширины экрана', vh: 'vh: доля от высоты экрана', '': '×: во сколько раз больше текста' };
  const pick = (L, u, name, go) => { const s = JP.ui.h('select', { class: 'unit', title: NAMES[u], 'aria-label': JPLang.t(name) + ': ' + JPLang.t('единица') }, L.map(x => { const o = JP.ui.h('option', { value: x, title: NAMES[x] }, x || '×'); o.selected = x === u; return o; })); s.onchange = () => { s.title = JPLang.t(NAMES[s.value]); go(s.value); }; return s; };
  /* При растяжке мышью остаётся та единица, что была */
  const keep = (el, p, n, raw) => { const q = read(raw), v = q && q.u && q.u !== 'px' && (q.u !== '%' || p !== 'height' || firm(el)) ? q.u : 'px'; return v === 'px' ? Math.round(n) + 'px' : to(el, p, n, 'px', v, '', true) + v; };
  window.JPUnits = { list, read, per, to, lim, warn, pick, keep };
})();
