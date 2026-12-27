/* Краски подложки. Подложка описана готовыми стилями; здесь из них достаются цвета, и каждый можно заменить.
   Перекрашенная подложка хранит на внешнем блоке свой ключ и нынешние цвета, а рисуется всегда от исходных: оттенки не портятся от правки к правке. */
(function () {
  if (window.JPArea !== 'bio') return;
  const B = JPBio, HEX = /(#|%23)(?!(?:ffffff|000000)[0-9a-f]{2})([0-9a-f]{6})/gi, two = n => Math.round(n).toString(16).padStart(2, '0');
  /* Полупрозрачные цвета в виде #rrggbbaa: так они меняются тем же способом, что и сплошные */
  const norm = v => String(v).replace(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g, (m, r, g, b, a) => '#' + two(+r) + two(+g) + two(+b) + two(a * 255)).toLowerCase();
  const lum = c => [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) / 255).map(v => v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), mix = (a, b, t) => [0, 2, 4].map(i => two(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t)).join(''), part = (v, a, b) => a === b ? 0 : Math.max(0, Math.min(1, (v - a) / (b - a)));
  /* Где главный фон лежит не в самом нижнем слое */
  const BASE = { press2: 'fdf5f1', redline3: '0b0609', noct3: '09090c' }, memo = {}, set = k => JPBioReady.UNDER[k], pack = k => JPBioStyle.PACKS[set(k)[2]];
  /* Исходные цвета подложки и какой из них фон: он лежит в самом нижнем слое */
  const src = k => { if (memo[k]) return memo[k]; const o = set(k)[1], all = [...new Set([...Object.values(o).map(norm).join(' ').matchAll(HEX)].map(m => m[2]))], low = JPPen.layers(o.background).pop(), L = [...norm(low).matchAll(HEX)].map(m => m[2]), P = pack(k), lac = P && P.set.lac ? P.set.lac.slice(1) : P && P.duos[0][2].slice(1); return (memo[k] = { all, base: BASE[k] || (/url\(/.test(low) && all.includes(lac) ? lac : L[L.length - 1] || all[all.length - 1]) }); };
  const drawn = (k, now) => { const M = Object.fromEntries(src(k).all.map((x, i) => [x, now[i] || x])); return Object.fromEntries(Object.entries(set(k)[1]).map(([p, v]) => [p, now.join() === src(k).all.join() ? v : v.replace(/rgba\([^)]*\)/g, norm).replace(HEX, (m, a, x) => a + (M[x.toLowerCase()] || x))])); };
  /* Что надето: ключ и цвета. Старые подложки, надетые без пометки, узнаются по виду */
  const read = r => {
    if (!r) return null; const bg = norm(B.getCss(r, 'background')); if (!bg) return null; const k = [...r.classList].map(x => /^bio-un-(\w+)$/.exec(x)).find(Boolean), c = [...r.classList].find(x => x.startsWith('bio-uc-'));
    if (k && c && set(k[1])) { const now = c.slice(7).split('-'); if (norm(drawn(k[1], now).background) === bg) return { k: k[1], now }; }
    const was = Object.keys(JPBioReady.UNDER).find(x => x !== 'pic' && norm(set(x)[1].background) === bg); return was ? { k: was, now: [...src(was).all] } : null;
  };
  const clear = r => [...r.classList].forEach(x => /^bio-u[nc]-/.test(x) && r.classList.remove(x));
  const wear = (r, k, now = src(k).all) => { clear(r); r.classList.add('bio-un-' + k, 'bio-uc-' + now.join('-')); const o = drawn(k, now); Object.entries(o).forEach(([p, v]) => { if (p !== 'padding' && norm(B.getCss(r, p)) !== norm(v)) B.setCss(r, p, v); }); };
  /* Гамма стиля на подложке: краски встают по ролям. У цвета без роли место между фоном и линиями считается по яркости */
  const tone = (k, c) => {
    const P = pack(k), S = src(k); if (!P) return S.all; const own = { lac: P.duos[0][2], ...P.set, ex: P.duos[0][4] }, bare = x => x && x.slice(1), roles = [[own.ink, c.ink], [own.lac, c.lac], [own.rim, c.rim], ...own.ex.map((x, i) => [x, c.ex[i]])].filter(x => x[0] && x[1]); if (roles.every(x => x[0] === x[1])) return S.all;
    const back = bare(own.ex[0]), ink = bare(own.ink); return S.all.map(x => { const q = roles.find(y => bare(y[0]) === x); return q ? bare(q[1]) : mix(bare(c.ex[0]), bare(c.ink), part(lum(x), lum(back), lum(ink))); });
  };
  /* Поля цвета: фон, потом остальные. Перелив из многих оттенков меняется одним полем */
  const slots = k => { const S = src(k), rest = S.all.filter(x => x !== S.base), P = pack(k), own = P ? [P.set.ink, P.set.lac, P.set.rim, P.duos[0][2], ...P.duos[0][4]].filter(Boolean).map(x => x.slice(1)) : [], odd = rest.filter(x => !own.includes(x)), many = odd.length > 4; return [[S.base], ...rest.filter(x => !many || !odd.includes(x)).map(x => [x]), ...(many ? [odd.sort((a, b) => lum(b) - lum(a))] : [])]; };
  const turn = (k, now, slot, c) => { const S = src(k), top = lum(slot[0]), out = [...now], base = now[S.all.indexOf(S.base)]; slot.forEach(x => { out[S.all.indexOf(x)] = slot.length > 1 ? mix(base, c, Math.sqrt(part(lum(x), 0, top))) : c; }); return out; };
  const NAME = ['Фон', 'Узор и линии', 'Второй цвет', 'Третий цвет', 'Четвёртый цвет', 'Пятый цвет', 'Шестой цвет'];
  const ui = (h, root, change) => {
    const q = read(root()); if (!q) return []; const S = src(q.k), P = pack(q.k), same = L => L.join() === q.now.join(), go = (f, key) => change(r => { const z = read(r); if (z) wear(r, z.k, f(z)); }, key);
    const duos = P ? P.duos.map(d => [d[0], { ink: d[1], lac: d[2], rim: d[3], ex: d[4] }]) : [];
    return [h('h4', {}, 'Цвет подложки'), duos.length > 1 && h('div', { class: 'duos underduos', role: 'group', 'aria-label': 'Цветовая гамма' }, duos.map(([n, c]) => { const L = tone(q.k, c); return h('button', { type: 'button', class: 'duo', title: n, 'aria-label': n, 'aria-pressed': String(same(L)), onclick: () => { go(() => L); JPBioReady.dim(); } }, h('i', { style: `background:linear-gradient(90deg,${c.lac} 0 40%,${c.ink} 40% 72%,${c.rim || c.ex[1]} 72%)` })); })),
      ...slots(q.k).map((s, i) => JP.ui.field({ l: NAME[i] || 'Ещё цвет', t: 'color', p: 'under' + i, solid: 1 }, { get: () => { const z = read(root()); return '#' + (z ? z.now[S.all.indexOf(s[0])] : s[0]); }, isSet: () => false, reset() {}, set: (f, v) => { if (/^#[0-9a-f]{6}$/i.test(v)) go(z => turn(z.k, z.now, s, v.slice(1).toLowerCase()), 'undercol' + i); } })),
      !same(S.all) && h('button', { class: 'btn full small underback', type: 'button', onclick: () => go(() => S.all) }, 'Вернуть исходные цвета')].filter(Boolean);
  };
  window.JPBioUnder = { read, wear, clear, tone, ui, src, base: r => { const q = read(r); return q && '#' + q.now[src(q.k).all.indexOf(src(q.k).base)]; }, lum: c => lum(c.replace('#', '')) };
})();
