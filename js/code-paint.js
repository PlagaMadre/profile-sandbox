/* Подсветка синтаксиса. Под прозрачным текстом поля лежит такой же цветной; рисуются только видимые строки. */
(function () {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), COLOR = /^(?:#[\da-f]{3,8}|(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color|color-mix)a?\($)/i;
  const CSS = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|[{};:,()]|@[\w-]+|!\s*important|#[\w-]+|[-+]?(?:\d*\.)?\d+(?:%|[a-z]+)?(?![\w-])|--[\w-]+|\.[a-z_-][\w-]*|::?[a-z-]+\(?|[a-z_-][\w-]*\(?|\s+|[^\s]/gi;
  const masked = s => s.replace(/\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, m => ' '.repeat(m.length));

  /* Список кусков [начало, конец, вид] */
  function css(s, at, out, inner) {
    const m = masked(s), kindAt = i => { let d = 0; for (; i < m.length; i++) { const c = m[i]; if (c === '(') d++; else if (c === ')') d--; else if (c === '{') return 'sel'; else if (c === '}' || c === ';' && d <= 0) return 'decl'; } return inner || depth ? 'decl' : 'sel'; };
    let depth = 0, kind = '', val = false, x; CSS.lastIndex = 0;
    while ((x = CSS.exec(s))) {
      const t = x[0], a = at + x.index, put = k => out.push([a, a + t.length, k]); if (/^\s/.test(t)) continue; if (t.startsWith('/*')) { put('c'); continue; }
      if (!kind) { kind = kindAt(x.index); val = false; }
      if (t === '{') { depth++; kind = ''; put('p'); continue; } if (t === '}') { depth--; kind = ''; put('p'); continue; } if (t === ';') { kind = ''; put('p'); continue; }
      if (/^["']/.test(t)) put('s'); else if (t[0] === '@') put('k');
      else if (kind === 'sel') put(/^[.#]/.test(t) ? 'cl' : /^:/.test(t) ? 'ps' : /^[a-z]/i.test(t) ? 'tg' : /^[\d.+-]/.test(t) && t.length > 1 ? 'n' : 'p');
      else if (!val) { if (t[0] === ':') { val = true; if (t.length > 1) { out.push([a, a + 1, 'p']); CSS.lastIndex = x.index + 1; } else put('p'); } else put(/^--/.test(t) ? 'v' : 'pr'); }
      else put(/^!/.test(t) ? 'im' : COLOR.test(t) ? 'cr' : /^--/.test(t) ? 'v' : /^[-+]?\.?\d/.test(t) ? 'n' : /\($/.test(t) ? 'f' : /^[a-z-]/i.test(t) ? 'w' : 'p');
    }
  }
  function html(s, at, out) {
    const R = /<!--[\s\S]*?(?:-->|$)|<\/?[a-z][\w-]*(?:"[^"]*"|'[^']*'|[^'">])*>?|&(?:#\d+|\w+);/gi; let x;
    while ((x = R.exec(s))) {
      const t = x[0], a = at + x.index; if (t.startsWith('<!--')) { out.push([a, a + t.length, 'c']); continue; } if (t[0] === '&') { out.push([a, a + t.length, 'n']); continue; }
      const nm = /^<\/?([\w-]+)/.exec(t); out.push([a, a + nm[0].length - nm[1].length, 'p'], [a + nm[0].length - nm[1].length, a + nm[0].length, 'tg']);
      const A = /([^\s=>"'/]+)|("[^"]*"?|'[^']*'?)|(\/?>)|=/g; A.lastIndex = nm[0].length; let y, name = '';
      while ((y = A.exec(t))) { const p = a + y.index, q = p + y[0].length; if (y[1]) out.push([p, q, name === '=' ? 's' : 'pr']); else if (y[2]) { if (/^style=$/i.test(t.slice(Math.max(0, y.index - 6), y.index))) { out.push([p, p + 1, 's']); css(y[2].slice(1, -1), p + 1, out, true); out.push([q - 1, q, 's']); } else out.push([p, q, 's']); } else out.push([p, q, 'p']); name = y[0]; }
      if (/^<style/i.test(t) && t.endsWith('>')) { const z = s.slice(R.lastIndex).search(/<\/style/i), e = z < 0 ? s.length : R.lastIndex + z; css(s.slice(R.lastIndex, e), at + R.lastIndex, out); R.lastIndex = e; }
    }
  }
  const tokens = (s, lang) => { const L = []; (lang === 'html' ? html(s, 0, L) : css(s, 0, L, lang === 'decl')); return L; };

  const native = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  function attach(t, lang) {
    const ink = document.createElement('pre'), view = document.createElement('div'), box = document.createElement('div'); view.className = 'paint'; view.setAttribute('aria-hidden', 'true'); box.className = 'codebox'; view.append(ink); if (t.parentNode) t.before(box); box.append(view, t); t.classList.add('painted');
    let src = null, of = '', T = [], S = [0], w = 0, m = null;
    const draw = () => {
      w = 0; if (!t.clientHeight) return; const v = native.get.call(t), g = lang(); if (v !== src || g !== of) { src = v; of = g; T = tokens(v, g); S = [0]; for (let i = v.indexOf('\n'); i >= 0; i = v.indexOf('\n', i + 1)) S.push(i + 1); }
      if (!m) { const c = getComputedStyle(t); m = { lh: parseFloat(c.lineHeight), pt: parseFloat(c.paddingTop), pl: parseFloat(c.paddingLeft) }; }
      const top = t.scrollTop, a = Math.max(0, Math.floor((top - m.pt) / m.lh) - 3), b = Math.min(S.length, a + Math.ceil(t.clientHeight / m.lh) + 7), wide = Math.ceil((t.scrollLeft + t.clientWidth) / 5) + 80; let out = '';
      /* Найденное поиском: метка ставится прямо в цветной текст */
      const F = window.JPFind && t.isConnected ? JPFind.sync(t, v) : null, put = (x, y) => { if (!F || !F.L.length) return esc(src.slice(x, y)); let q = 0, z = F.L.length, r = ''; while (q < z) { const c = (q + z) >> 1; F.L[c][1] <= x ? q = c + 1 : z = c; } for (; q < F.L.length && F.L[q][0] < y; q++) { const f = Math.max(x, F.L[q][0]), g = Math.min(y, F.L[q][1]); r += esc(src.slice(x, f)) + `<mark${q === F.i ? ' class="on"' : ''}>${esc(src.slice(f, g))}</mark>`; x = g; } return r + esc(src.slice(x, y)); };
      let lo = 0, hi = T.length; while (lo < hi) { const q = (lo + hi) >> 1; T[q][1] <= S[a] ? lo = q + 1 : hi = q; }
      for (let i = a; i < b; i++) {
        const s = S[i], full = i + 1 < S.length ? S[i + 1] - 1 : src.length, e = Math.min(full, s + wide); let p = s; while (lo < T.length && T[lo][1] <= s) lo++;
        for (let k = lo; k < T.length && T[k][0] < e; k++) { const x = Math.max(T[k][0], s), y = Math.min(T[k][1], e); if (y <= p) continue; if (x > p) out += put(p, x); out += `<i class="x-${T[k][2]}"${T[k][2] === 'cr' && src[x] === '#' ? ` style="box-shadow:0 2px ${src.slice(x, y)}"` : ''}>${put(x, y)}</i>`; p = y; } if (p < e) out += put(p, e); out += '\n';
      }
      ink.innerHTML = out; view.style.width = t.clientWidth + 'px'; view.style.height = t.clientHeight + 'px'; ink.style.transform = `translate(${m.pl - t.scrollLeft}px, ${m.pt + a * m.lh - top}px)`;
    };
    t.paint = draw;
    const ask = () => { if (!w) w = setTimeout(draw); };
    Object.defineProperty(t, 'value', { configurable: true, get() { return native.get.call(this); }, set(v) { native.set.call(this, v); ask(); } });
    t.addEventListener('input', draw); t.addEventListener('scroll', draw); new ResizeObserver(() => { m = null; ask(); }).observe(t); if (document.fonts) document.fonts.ready.then(() => { m = null; ask(); }); ask(); return box;
  }
  window.JPPaint = { attach, tokens };
})();
