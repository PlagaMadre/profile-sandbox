/* Готовый код под JanitorAI. Сайт пропускает только знакомые ему свойства, остальные молча вырезает.
   Проверено на сохранённой странице профиля (23.12.2026): пропадают url(), rotate, scale, isolation,
   place-items, padding-inline, padding-block, scrollbar-width, scrollbar-color. Остаются transform, translate,
   clip-path, градиенты, ::-webkit-scrollbar. Здесь первые переписываются через вторые. */
(function () {
  const STATE = /(?<!:):(?:hover|active|focus-visible|focus-within|focus|target)(?![\w-])/g, PSE = /(?:::[\w-]+|(?<!:):(?:before|after))(?:\([^)]*\))?$/;
  const NEED = /(?:^|[\s;{])(?:rotate|scale|isolation|place-(?:items|content|self)|(?:padding|margin|inset|border)-(?:inline|block)[\w-]*|row-gap|column-gap|scrollbar-[\w-]+)\s*:/;
  /* Делит значение по пробелам, не заходя в скобки */
  const words = v => { const L = []; let d = 0, t = ''; for (const c of v.trim()) { if (c === '(') d++; if (c === ')') d--; if (/\s/.test(c) && !d) { if (t) L.push(t); t = ''; } else t += c; } if (t) L.push(t); return L; };
  const pct = v => /%$/.test(v) ? String(parseFloat(v) / 100) : v;
  const turn = v => { const w = words(v || ''); if (!w.length || w[0] === 'none') return ''; if (w.length === 1) return `rotate(${w[0]})`; if (w.length === 2) { const a = /^[xyz]$/i.test(w[0]) ? w : [w[1], w[0]]; return `rotate${a[0].toUpperCase()}(${a[1]})`; } return `rotate3d(${w.join(', ')})`; };
  const size = v => { const w = words(v || '').map(pct); return !w.length || w[0] === 'none' ? '' : `scale${w.length > 2 ? '3d' : ''}(${w.join(', ')})`; };
  const glue = o => [turn(o.rotate), size(o.scale), o.transform && o.transform !== 'none' ? o.transform : ''].filter(Boolean).join(' ') || 'none';
  const KEYS = ['rotate', 'scale', 'transform'], split = s => JPCss.splitSel(s).filter(Boolean);
  const states = s => (s.match(STATE) || []).sort(), calm = s => s.replace(STATE, ''), pse = s => (PSE.exec(s) || [''])[0].replace(/^:(?!:)/, '::'), body = s => calm(s).replace(PSE, '') || '*';

  /* Логические отступы и рамки: по сторонам */
  function sides(p, v) {
    const m = /^(padding|margin|inset|border)-(inline|block)(?:-(start|end))?(-(?:width|style|color))?$/.exec(p); if (!m) return null;
    const S = m[2] === 'inline' ? ['left', 'right'] : ['top', 'bottom'], name = s => m[1] === 'inset' ? s : `${m[1]}-${s}${m[4] || ''}`;
    if (m[3]) return [[name(S[m[3] === 'start' ? 0 : 1]), v]]; if (m[1] === 'border' && !m[4]) return S.map(s => [name(s), v]);
    const w = words(v); return [[name(S[0]), w[0]], [name(S[1]), w[1] || w[0]]];
  }

  function css(src, doc) {
    if (!NEED.test(src)) return src;
    const p = JPCss.parse(src), edits = [], tail = [], R = p.rules.map((r, i) => ({ r, i, sels: split(r.selector), get: k => r.decls.filter(d => d.prop === k).pop() }));
    const find = s => { try { return doc && doc.querySelector(body(s)); } catch (e) { return null; } }, hits = (el, s) => { try { return !!el && el.matches(body(s)); } catch (e) { return false; } };
    const say = (k, v, d) => `${k}: ${v}${d && d.important ? ' !important' : ''};`, swap = (d, t) => edits.push([d.start, d.end, t]);
    const moving = R.filter(x => KEYS.some(k => x.get(k))), els = new Map(), elFor = s => { if (!els.has(s)) els.set(s, find(s)); return els.get(s); };
    /* Что в итоге действует на элемент: своё правило важнее, дальше !important и порядок */
    const real = x => {
      const s = x.sels[0] || '', st = states(s), el = elFor(s), o = {}, win = {};
      moving.forEach(q => { if (q !== x && q.r.media && q.r.media !== x.r.media) return; if (q !== x && !q.sels.some(t => pse(t) === pse(s) && states(t).every(z => st.includes(z)) && (calm(t) === calm(s) || hits(el, t)))) return; KEYS.forEach(k => { const d = q.get(k); if (!d) return; const w = (q === x ? 2 : 0) + (d.important ? 1 : 0); if (win[k] === undefined || w >= win[k]) { win[k] = w; o[k] = d.value; } }); });
      return o;
    };
    const done = new Map();
    moving.forEach(x => {
      const own = KEYS.map(k => x.get(k)).filter(Boolean), o = real(x); done.set(x, o); if (!x.get('rotate') && !x.get('scale') && !(o.rotate && o.rotate !== 'none') && !(o.scale && o.scale !== 'none')) return;
      const all = x.r.decls.filter(d => KEYS.includes(d.prop)); all.forEach((d, i) => swap(d, i ? '' : say('transform', glue(o), { important: own.some(q => q.important) })));
    });
    /* Элемент повёрнут мышкой, а у профиля на нём есть своё движение при наведении: поворот не должен пропасть */
    moving.filter(x => (x.get('rotate') || x.get('scale')) && !states(x.sels[0] || '').length).forEach(x => {
      const s = x.sels[0], el = elFor(s); if (!el) return;
      moving.forEach(q => { const d = q.get('transform'); if (!d || q.r.media) return; q.sels.forEach(t => {
        const st = states(t), last = t.replace(PSE, '').split(/[\s>+~]+(?![^(]*\))/).pop(); if (!st.length || calm(t) === calm(s) || pse(t) !== pse(s) || states(last).length !== st.length || !hits(el, t)) return;
        const o = done.get(x), v = glue({ rotate: o.rotate, scale: o.scale, transform: d.value }), P = PSE.exec(s), sel = P ? s.slice(0, P.index) + st.join('') + P[0] : s + st.join('');
        tail.push(`${sel} { transform: ${v}${KEYS.some(k => x.get(k) && x.get(k).important) || d.important ? ' !important' : ''}; }`); }); });
    });

    /* Анимации: rotate и scale внутри кадров */
    const K = p.ats.filter(a => a.body && /keyframes/.test(a.name)).map(a => ({ a, name: a.prelude.replace(/^@[\w-]+\s+/, '').trim(), has: Object.fromEntries(KEYS.map(k => [k, new RegExp(`(?:^|[\\s;{])${k}\\s*:`).test(a.body)])) }));
    const frames = (k, base) => k.a.body.replace(/\{([^{}]*)\}/g, (all, inner) => {
      const o = {}, rest = []; inner.split(/;(?![^(]*\))/).forEach(q => { const m = /^\s*([\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(q); if (m && KEYS.includes(m[1])) o[m[1]] = m[2]; else if (q.trim()) rest.push(q.trim()); });
      if (!Object.keys(o).length) return all; KEYS.forEach(n => { if (o[n] === undefined && !k.has[n] && base[n]) o[n] = base[n]; }); return `{ ${rest.concat(`transform: ${glue(o)}`).join('; ')}; }`;
    });
    K.forEach(k => { if (k.has.rotate || k.has.scale) edits.push([k.a.end - 1 - k.a.body.length, k.a.end - 1, frames(k, {})]); });
    let n = 0; const taken = new Map();
    R.forEach(x => ['animation', 'animation-name'].forEach(prop => {
      const d = x.get(prop); if (!d) return; let v = d.value, hit = false;
      K.forEach(k => {
        const re = new RegExp(`(^|[\\s,])${k.name.replace(/[^\w-]/g, '\\$&')}(?=$|[\\s,])`); if (!re.test(v) || !KEYS.some(q => k.has[q])) return;
        const o = real(x), b = {}; KEYS.forEach(q => { if (!k.has[q] && o[q] && o[q] !== 'none') b[q] = o[q]; }); if (!(b.rotate || b.scale || b.transform && (k.has.rotate || k.has.scale))) return;
        const id = k.name + JSON.stringify(b); if (!taken.has(id)) { const nm = `${k.name}-at${++n}`; taken.set(id, nm); tail.push(`@keyframes ${nm} {${frames(k, b)}}`); } v = v.replace(re, `$1${taken.get(id)}`); hit = true;
      });
      if (hit) swap(d, say(prop, v, d));
    }));

    R.forEach(x => {
      const wrap = t => x.r.media ? x.r.media.split(' / ').reduceRight((q, m) => `${m} { ${q} }`, t) : t, bar = (part, t) => wrap(`${x.sels.filter(s => !PSE.test(s)).map(s => s + part).join(', ')} { ${t} }`);
      const gaps = ['row-gap', 'column-gap'].map(k => x.get(k));
      x.r.decls.forEach(d => {
        const L = sides(d.prop, d.value); if (L) return swap(d, L.map(([k, v]) => say(k, v, d)).join(' '));
        if (/^place-(items|content|self)$/.test(d.prop)) { const w = words(d.value), k = d.prop.slice(6); return swap(d, say('align-' + k, w[0], d) + ' ' + say('justify-' + k, w[1] || w[0], d)); }
        if (d.prop === 'isolation') return swap(d, d.value === 'isolate' && !['translate', 'transform', 'rotate', 'scale'].some(k => x.get(k)) ? say('translate', '0 0', d) : '');
        if (/^transition(-property)?$/.test(d.prop) && /\b(rotate|scale)\b/.test(d.value)) return swap(d, say(d.prop, d.value.replace(/\b(rotate|scale)\b/g, 'transform'), d));
        if (d.prop === 'row-gap' || d.prop === 'column-gap') {
          if (d !== gaps[0] && d !== gaps[1] || gaps[0] && gaps[1] && d === gaps[0]) return swap(d, '');
          const other = d.prop === 'row-gap' ? 1 : 0, near = R.filter(q => (!q.r.media || q.r.media === x.r.media) && q.sels.some(s => x.sels.includes(s))).map(q => q.get('gap')).filter(Boolean).pop(), el = elFor(x.sels[0] || ''), st = el && (doc.defaultView || window).getComputedStyle(el); /* превью могло уже перезагрузиться */
          const G = near ? words(near.value) : st ? [st.rowGap, st.columnGap].map(v => v === 'normal' ? '0px' : v) : ['0px'], V = [gaps[0] ? gaps[0].value : G[0], gaps[1] ? gaps[1].value : G[1] || G[0]]; V[other] = gaps[other] ? gaps[other].value : other ? G[1] || G[0] : G[0];
          return swap(d, say('gap', V.join(' '), d));
        }
        if (/^scrollbar-/.test(d.prop)) {
          swap(d, ''); if (!x.sels.some(s => !PSE.test(s))) return; const i = d.important ? ' !important' : '';
          if (d.prop === 'scrollbar-width' && d.value === 'none') tail.push(bar('::-webkit-scrollbar', `display: none${i};`));
          else if (d.prop === 'scrollbar-width' && d.value === 'thin') tail.push(bar('::-webkit-scrollbar', `width: 10px${i}; height: 10px${i};`));
          else if (d.prop === 'scrollbar-color' && d.value !== 'auto') { const w = words(d.value); if (!x.get('scrollbar-width')) tail.push(bar('::-webkit-scrollbar', `width: 10px${i}; height: 10px${i};`)); tail.push(bar('::-webkit-scrollbar-thumb', `background: ${w[0]}${i}; border-radius: 4px${i};`), bar('::-webkit-scrollbar-track', `background: ${w[1] || 'transparent'}${i};`)); }
        }
      });
    });
    let out = src; edits.sort((a, b) => b[0] - a[0]).forEach(([a, b, t]) => { if (!t) { while (a && /[ \t]/.test(out[a - 1])) a--; if (out[a - 1] === '\n' && /^[ \t]*\n/.test(out.slice(b))) a--; } out = out.slice(0, a) + t + out.slice(b); });
    JPCss.parse(out).rules.filter(r => !r.decls.length && /^[^{}]*\{\s*\}$/.test(out.slice(r.start, r.end))).sort((a, b) => b.start - a.start).forEach(r => { out = out.slice(0, r.start) + out.slice(r.end).replace(/^[ \t]*\n/, ''); });
    return tail.length ? out.trimEnd() + '\n\n' + [...new Set(tail)].join('\n') : out;
  }
  window.JPSafe = { css };
})();
