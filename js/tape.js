/* Бегущая строка: её слова и скорость прямо в панели справа. Слова собраны со всей ленты, повторы одной фразы правятся вместе.
   Работает и с тегом marquee в Bio бота, и с блоком .bio-marquee в профиле. */
(function () {
  const TAPE = 'marquee,.bio-marquee', WORD = /[\p{L}\p{N}]/u, show = s => s.replace(/\s+/g, ' ').trim(), nodes = e => { const w = document.createTreeWalker(e, 4), L = []; while (w.nextNode()) L.push(w.currentNode); return L; };
  /* Пробелы внутри фразы держим неразрывными, иначе браузер сожмёт их в один */
  const put = (n, v) => { const [a] = /^\s*/.exec(n.data), [z] = /\s*$/.exec(n.data); n.data = v.trim() ? a + v.trim().replace(/ {2,}/g, m => ' ' + '\u00a0'.repeat(m.length - 1)) + z : '\u00a0'; };
  /* Ряд клеток по одной букве: такая строка правится словом целиком */
  const cells = e => [e, ...e.querySelectorAll('*')].find(x => x.children.length > 4 && [...x.children].every(c => !c.children.length && show(c.textContent).length < 2) && [...x.children].filter(c => WORD.test(c.textContent)).length > 2 && ![...x.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
  const spell = (box, v) => { const L = [...box.children], full = L.filter(c => show(c.textContent)), gap = L.find(c => !show(c.textContent)); const make = (ch, i) => { const c = (ch === ' ' && gap || full[i % full.length]).cloneNode(true); if (ch !== ' ' || !gap) c.textContent = ch === ' ' ? '\u00a0' : ch; return c; }; box.replaceChildren(...[...v.replace(/\s+/g, ' ')].map(make)); };
  const tapesOf = el => { const up = el.closest(TAPE); if (up) return [up]; const L = [...el.querySelectorAll(TAPE)].filter(e => WORD.test(e.textContent) || e.localName === 'marquee'); return L.length < 4 ? L : []; };
  const panel = el => {
    const { h, field } = JP.ui, all = [...JP.tpl(JP.S.html).content.querySelectorAll('*')], out = [];
    tapesOf(el).map(e => +(e.dataset.jps ?? -1)).filter(n => all[n]).forEach((n, k) => {
      const tape = all[n], row = cells(tape), edit = (go, key) => JP.change(() => JP.editHtml(L => { if (L[n]) go(L[n]); }), key + n);
      if (k) out.push(h('hr', {}));
      if (row) { const i = h('input', { type: 'text', id: 'tape' + n, value: show([...row.children].map(c => show(c.textContent) || ' ').join('')) }); i.oninput = () => { if (i.value.trim()) edit(e => { const b = cells(e); b && spell(b, i.value.trim() + ' '); }, 'tape'); }; out.push(h('div', { class: 'field tall' }, h('label', { for: i.id }, 'Текст строки'), i)); }
      else {
        const same = new Map(); nodes(tape).forEach((t, i) => { const s = show(t.data); if (WORD.test(s)) same.has(s) ? same.get(s).push(i) : same.set(s, [i]); });
        [...same].slice(0, 12).forEach(([s, at], j, L) => { const id = `tape${n}_${j}`, i = h('input', { type: 'text', id, value: s }); i.oninput = () => edit(e => { const T = nodes(e); at.forEach(x => T[x] && put(T[x], i.value)); }, 'tape' + j); out.push(h('div', { class: 'field tall' }, h('label', { for: id }, L.length > 1 ? `Текст строки, часть ${j + 1}` : 'Текст строки'), i)); });
      }
      if (tape.localName === 'marquee') out.push(field({ l: 'Скорость', t: 'range', min: 1, max: 20, u: '', p: 'scrollamount' }, { get: () => tape.getAttribute('scrollamount') || '6', isSet: () => false, reset() {}, set: (f, v) => edit(e => e.setAttribute('scrollamount', String(Math.max(1, Math.round(parseFloat(v) || 1)))), 'pace') }));
    });
    return out;
  };
  window.JPTape = { panel };
})();
