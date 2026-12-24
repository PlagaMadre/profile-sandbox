/* Правки кода, который собрала песочница.
   Человек меняет готовое правило прямо в тексте — здесь находится, что именно он поменял:
   правила «Правок мышкой» меняются в самих настройках, для остального в S.fix хранится поправка
   { «условие|селектор|номер»: null (правило удалено) или { свойство: 'значение' | null (убрано) } }.
   Поправка накладывается при каждой сборке, поэтому панели продолжают работать. */
(function () {
  const sp = s => (s || '').replace(/\s+/g, ' ').trim(), copy = o => JSON.parse(JSON.stringify(o || {}));
  /* Чем было записано свойство до переписывания под сайт */
  const ALIAS = { transform: /^(rotate|scale)$/, gap: /^(row|column)-gap$/, 'align-items': /^place-items$/, 'justify-items': /^place-items$/, 'align-content': /^place-content$/, 'justify-content': /^place-content$/, 'align-self': /^place-self$/, 'justify-self': /^place-self$/ };
  const alias = p => ALIAS[p] || ((m => m && new RegExp(`^${m[1]}-(${/left|right/.test(m[2]) ? 'inline' : 'block'})(-|$)`))(/^(padding|margin|border)-(left|right|top|bottom)/.exec(p))) || null;
  const val = d => d.value + (d.important ? ' !important' : '');
  /* Свойства правила по порядку; повтор одного свойства получает свой номер */
  const props = r => { const n = {}, o = new Map(); r.decls.forEach(d => { const i = n[d.prop] = (n[d.prop] || 0) + 1; o.set(d.prop + (i > 1 ? '~' + i : ''), d); }); return o; };
  const text = r => [...props(r)].map(([k, d]) => k + ':' + sp(val(d))).join(';');
  const list = css => { const p = JPCss.parse(css), L = p.rules.map(r => ({ g: sp(r.media) + '|' + sp(r.selector), r })); p.ats.filter(a => a.body !== undefined).forEach(a => L.push({ g: sp(a.prelude), at: a })); return { L, errors: p.errors, loose: p.ats.filter(a => a.body === undefined && !a.container) }; };
  /* Удалённые раньше правила в тексте не видны, но номер за ними остаётся */
  const number = (L, seen, fix) => L.forEach(x => { let i = (seen[x.g] || 0) + 1; while (fix && fix[x.g + '|' + i] === null) i++; seen[x.g] = i; x.key = x.g + '|' + i; });

  function apply(css, fix, seen) {
    if (!fix || !Object.keys(fix).length) return css; const { L } = list(css), E = []; number(L, seen || {});
    L.forEach(x => {
      if (!(x.key in fix)) return; const f = fix[x.key]; if (x.at) { E.push(f === null ? [x.at.start, x.at.end, ''] : [x.at.end - 1 - x.at.body.length, x.at.end - 1, f.body]); return; } if (f === null) return E.push([x.r.start, x.r.end, '']);
      const P = props(x.r), add = []; Object.entries(f).forEach(([k, v]) => {
        const d = P.get(k), p = k.split('~')[0], al = alias(p); if (al && !(v && typeof v === 'object')) P.forEach(q => { if (al.test(q.prop)) E.push([q.start, q.end, '']); });
        if (v === null) { if (d) E.push([d.start, d.end, '']); } else if (typeof v === 'object') { if (d) E.push([d.start, d.end, `${p}: ${d.value};`]); } else if (d) E.push([d.start, d.end, `${p}: ${v};`]); else add.push(`${p}: ${v};`);
      });
      if (add.length) { const z = x.r.end - 1, last = x.r.decls[x.r.decls.length - 1], semi = last && css[last.end - 1] !== ';' && !E.some(e => e[0] === last.start) ? ';' : ''; E.push([z, z, semi + ' ' + add.join(' ') + ' ']); }
    });
    const used = new Set(); E.sort((a, b) => b[0] - a[0] || b[1] - a[1]).forEach(([a, b, t]) => { const k = a + ':' + b; if (a !== b && used.has(k)) return; used.add(k); css = css.slice(0, a) + t + css.slice(b); }); return css.replace(/\n[ \t]+(?=\n)/g, '\n').replace(/\n{3,}/g, '\n\n');
  }

  /* Сравнивает два текста: что изменилось в прежних правилах (key → правка) и какие правила новые */
  function diff(was, now, seen, gone) {
    const A = list(was).L, Bx = list(now), B = Bx.L, ch = [], fresh = []; number(A, seen || {}, gone); const left = new Set(B);
    const same = (x, y) => x.at ? y.at && sp(x.at.body) === sp(y.at.body) : !y.at && text(x.r) === text(y.r), pair = new Map();
    A.forEach(x => { for (const y of left) if (y.g === x.g && same(x, y)) { pair.set(x, y); left.delete(y); break; } });
    A.forEach(x => { if (pair.has(x)) return; for (const y of left) if (y.g === x.g && !!y.at === !!x.at) { pair.set(x, y); left.delete(y); break; } });
    A.forEach(x => {
      const y = pair.get(x); if (!y) return ch.push({ x, v: null }); if (same(x, y)) return; if (x.at) return ch.push({ x, v: { body: y.at.body } });
      const P = props(x.r), Q = props(y.r), v = {}; P.forEach((d, k) => { const e = Q.get(k); if (!e || !e.value) v[k] = null; else if (sp(e.value) === sp(d.value)) { if (e.important !== d.important) v[k] = e.important ? val(e) : { plain: 1 }; } else v[k] = val(e); }); Q.forEach((e, k) => { if (!P.has(k) && e.value) v[k] = val(e); }); ch.push({ x, v });
    });
    left.forEach(y => { if (y.at) return fresh.push(now.slice(y.at.start, y.at.end)); if (!y.r.decls.length && !y.r.selector) return; const body = `${y.r.selector} {${now.slice(now.indexOf('{', y.r.start) + 1, y.r.end)}`; fresh.push((y.r.media || '').split(' / ').filter(Boolean).reduceRight((t, m) => `${m} {\n  ${t}\n}`, body)); });
    Bx.loose.forEach(a => { if (!was.includes(a.prelude)) fresh.push(a.prelude + ';'); }); return { ch, fresh };
  }

  const scopeOf = m => !m ? 'base' : /reduced-motion/.test(m) ? '' : /1025/.test(m) ? 'pc' : /768/.test(m) ? 'mobile' : /1024/.test(m) ? 'tablet' : '', unfull = s => s.replace(/^#root /, '').replace(/^html body (\.[\w-]+)\1/, '$1');
  /* Записывает изменения. Возвращает новые правила: их место — в своём CSS */
  function take(S, was, now, visual, seen) {
    const fix = S.fix = S.fix || {}, { ch, fresh } = diff(was, now, seen, { ...fix });
    const patch = (key, v) => { if (v === null) fix[key] = null; else if (Object.keys(v).length || fix[key]) fix[key] = { ...(fix[key] || {}), ...v }; };
    ch.forEach(({ x, v }) => {
      const own = visual && x.at && /^@keyframes ([\w-]+)$/.exec(x.g); if (own && S.keyframes[own[1]] !== undefined) { if (v === null) delete S.keyframes[own[1]]; else S.keyframes[own[1]] = v.body; return; }
      const sc = visual && x.r && scopeOf(x.r.media), s = sc && unfull(sp(x.r.selector)), m = sc && S.visual[sc], r = m && m[s]; if (!r) return patch(x.key, v); if (v === null) { delete m[s]; return; }
      const rest = {}; Object.entries(v).forEach(([k, q]) => {
        const p = k.split('~')[0], al = alias(p); if (q && typeof q === 'object') { rest[k] = q; return; } if (al) Object.keys(r).forEach(n => { if (al.test(n)) delete r[n]; });
        if (q === null) { delete r[p]; if (p === 'animation') delete r['--jp-fxa']; } else { const imp = / !important$/.test(q); delete r[p]; r[p] = q.replace(/ !important$/, ''); if (!imp) rest[k] = { plain: 1 }; } });
      if (!Object.keys(r).length) delete m[s]; if (Object.keys(rest).length) patch(x.key, rest);
    });
    return fresh;
  }
  const errors = s => JPCss.parse(s).errors;
  window.JPFix = { apply, diff, take, errors, copy };
})();
