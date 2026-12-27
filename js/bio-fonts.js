/* Шрифты в Bio бота. Проверено на живом сайте 27.12.2026: свои шрифты JanitorAI держит в стилях страницы профиля.
   Кто пришёл на бота из профиля автора, видит их все; кто пришёл из ленты или по ссылке, видит только OPEN.
   Поэтому каждому остальному шрифту в готовом коде дописывается похожий запасной из OPEN. */
(function () {
  const B = JPBio, OPEN = B.OPEN, open = new Set(OPEN.map(x => x.toLowerCase()));
  const NEAR = {
    Fraunces: 'Cinzel|Cinzel Decorative|DM Serif Text|Abril Fatface', 'Crimson Text': 'Cardo', Lexend: 'Alegreya Sans SC|Jua|Playpen Sans Hebrew|Pangolin',
    'Berkshire Swash': 'Grenze Gotisch|Pirata One|Jacquard 12|Jacquard 24|Jim Nightshade|Aladin|Tagesschrift|Lobster|Oleo Script|Pacifico', 'Dancing Script': 'Caveat|Caveat Brush|Courgette|Petit Formal Script|Sunshiney',
    Jura: 'Aldrich|Orbitron|Share Tech|Black Ops One', Inter: 'Roboto|Roboto Condensed|DM Sans|Lato|Raleway|Mitr', Poppins: 'Montserrat|Montserrat Alternates|Chango|Cherry Bomb One|Fascinate|Graduate|Lacquer|Notable|Rubik Glitch|Sigmar One',
    VT323: 'Pixelify Sans|DotGothic16|Silkscreen', 'Consolas,Menlo': 'JetBrains Mono', 'Courier New': 'Courier Prime|Cutive Mono|Special Elite'
  };
  const SUB = new Map(Object.entries(NEAR).flatMap(([k, v]) => v.split('|').map(x => [x.toLowerCase(), k])));
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|inherit|initial|unset|ui-[\w-]+)$/i, bare = x => x.trim().replace(/^["']|["']$/g, '').trim().toLowerCase();
  const cut = v => { const L = []; let par = 0, s = ''; for (const c of v) { if (c === '(') par++; if (c === ')') par--; if (c === ',' && !par) { L.push(s); s = ''; } else s += c; } L.push(s); return L; };
  /* В font имя стоит последним в первом куске: «400 17px/1.5 'Cardo', serif» */
  const first = (s, short) => { if (!short) return bare(s); const t = s.trim(), q = /(["'])([^"']+)\1$/.exec(t); if (q) return q[2].toLowerCase(); const m = /(?:^|\s)(?:[\d.]+(?:px|em|rem|%|pt|vw)|\S*\))(?:\s*\/\s*(?:[\d.]+[a-z%]*|normal|\S*\)))?\s+([^()]+)$/i.exec(t); return m ? m[1].trim().toLowerCase() : ''; };
  const names = (v, short) => { const L = cut(v), N = L.map((s, i) => i ? bare(s) : first(s, short)); return [L, N]; };
  /* Запасной пишется строчными буквами: браузеру всё равно, а редактор по ним отличает своё и убирает при загрузке кода обратно.
     Возвращает прежнее значение, если запасной уже есть или не нужен */
  const back = (v, short) => {
    const [, tail] = /(\s*!important\s*)$/.exec(v) || ['', ''], [L, N] = names(tail ? v.slice(0, -tail.length) : v, short); if (!N[0] || N.some(x => open.has(x) || !SUB.has(x) && !GENERIC.test(x) && B.known(x))) return v;
    const sub = N.map(x => SUB.get(x)).find(Boolean); if (!sub) return v; let i = N.findIndex(x => GENERIC.test(x)); if (i < 0) i = L.length; L.splice(i, 0, sub.toLowerCase()); return L.join(',') + tail;
  };
  const fix = css => { const D = B.decls(css); let hit = 0; const out = D.map(([p, v]) => { if (p !== 'font' && p !== 'font-family') return [p, v]; const n = back(v, p === 'font'); if (n !== v) hit = 1; return [p, n]; }); return hit ? out.map(([p, v]) => `${p}:${v}`).join(';') + ';' : css; };
  /* Первая фраза не трогается: у неё каждый знак на счету, и её плашки сразу написаны шрифтами из OPEN */
  const wear = f => { f.querySelectorAll('[style*="font"]').forEach(e => { if (e.closest('.bio-hook') || e.nextElementSibling && JPBioHook.is(e.nextElementSibling)) return; const s = e.getAttribute('style'), n = fix(s); if (n !== s) e.setAttribute('style', n); }); return f; };
  const OURS = new RegExp(`,\\s*(${Object.keys(NEAR).map(x => x.toLowerCase().replace(',', ',\\s*')).join('|')})(?=\\s*(,|;|!|["']?$))`, 'g');
  const strip = html => html.replace(/ style=("[^"]*"|'[^']*')/g, m => m.slice(0, -1).replace(OURS, '') + m.slice(-1));
  window.JPBioFont = { OPEN, isOpen: f => open.has(bare(f)), back, fix, wear, strip, SUB };
})();
