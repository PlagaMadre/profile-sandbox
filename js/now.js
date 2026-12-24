/* Раздел, открытый с самого начала. При первой загрузке JanitorAI рисует страницу поверх старой копии, а разделы details
   с одинаковым name бывают открыты только по одному, поэтому новый закрывается. Здесь готовый код получает запас:
   пока в группе ничего не открыто, раздел с отметкой bio-now выглядит открытым. При вставке кода обратно запас снимается. */
(function () {
  const WORD = /^[\w-]+$/, TAG = /<details\b[^>]*>/gi, attr = (t, n) => (new RegExp(`\\s${n}="([^"]*)"`, 'i').exec(t) || [])[1];
  const isOpen = t => /\sopen(?=[\s=>])/i.test(t.replace(/"[^"]*"/g, '""'));
  const when = n => `.profile-about-me:not(:has([name="${n}"][open])) .bio-now[name="${n}"]`;
  const HEAD = '/* Раздел, открытый с самого начала */', TAIL = /\n*(?:\/\*[^*]*\*\/\n)?(?:\.profile-about-me:not\(:has\(\[name="[\w-]+"\]\[open\]\)\) \.bio-now\[name="[\w-]+"\]::details-content(?:, )?)+ \{ content-visibility: visible; \}\n?/g;
  const MARK = /:is\(\[open\], :where\((?:\.profile-about-me:not\(:has\(\[name="[\w-]+"\]\[open\]\)\) \.bio-now\[name="[\w-]+"\](?:, )?)+\)\)/g;
  /* Группы, где раздел открыт заранее: имя группы и классы её разделов */
  function groups(h) {
    const L = (h.match(TAG) || []).map(t => ({ n: attr(t, 'name') || '', c: (attr(t, 'class') || '').split(/\s+/).filter(Boolean), on: isOpen(t) })), G = new Map();
    L.forEach(x => { if (x.on && WORD.test(x.n)) G.set(x.n, new Set()); }); L.forEach(x => { if (G.has(x.n)) x.c.forEach(c => G.get(x.n).add(c)); }); return G;
  }
  const html = h => { const G = groups(h); return h.replace(TAG, t => (isOpen(t) && G.has(attr(t, 'name')) ? (/\sclass="/i.test(t) ? t.replace(/(\sclass=")([^"]*)"/i, (m, a, c) => `${a}${c} bio-now"`) : t.replace(/<details/i, '<details class="bio-now"')) : t)); };
  /* [open] меняется только у классов самих разделов; внутри :has() нельзя, там вложенный :has() сломал бы правило */
  function css(c, h) {
    const G = groups(h); if (!G.size) return c; let out = '', i = 0;
    for (const m of c.matchAll(/\[open\]/g)) {
      const from = Math.max(c.lastIndexOf('{', m.index), c.lastIndexOf('}', m.index), c.lastIndexOf('*/', m.index), c.lastIndexOf(';', m.index)) + 1, pre = c.slice(from, m.index), st = [];
      for (const x of pre.matchAll(/(:[\w-]+)?\(|\)/g)) x[0] === ')' ? st.pop() : st.push(x[1] || ''); if (st.includes(':has')) continue;
      const k = (/\.([\w-]+)(?::[\w-]+(?:\([^()]*\))?|:not\()*$/.exec(pre) || [])[1], N = [...G].filter(([, s]) => s.has(k)).map(([n]) => n); if (!N.length) continue;
      out += c.slice(i, m.index) + `:is([open], :where(${N.map(when).join(', ')}))`; i = m.index + 6;
    }
    return `${(out + c.slice(i)).replace(/\s+$/, '')}\n\n${JP.UI.comments ? JPLang.comments(HEAD) + '\n' : ''}${[...G.keys()].map(n => when(n) + '::details-content').join(', ')} { content-visibility: visible; }`;
  }
  const code = (t, part, h) => (part === 'css' ? css(t, h) : part === 'html' ? html(t) : t.replace(/^([\s\S]*?)(<style>\n)([\s\S]*)(\n<\/style>)$/, (m, a, b, c, d) => html(a) + b + css(c, a) + d));
  const undo = t => t.replace(TAIL, '\n').replace(MARK, '[open]').replace(/<details\b[^>]*>/gi, x => x.replace(/\sclass="bio-now"/, '').replace(/(\sclass="[^"]*?) bio-now(?=[\s"])/, '$1'));
  window.JPNow = { code, undo };
})();
