/* Краски и формы готовых профилей для Bio бота: Janitor 2.0, «Окно», Hypercute, Anime-punk. Сами страницы собирает js/bio-pages.js.
   Цвета, шрифты и формы те же, что в js/profiles*.js. Раскладка своя: рамка описания узкая, и нет ни классов, ни наведения. */
(function () {
  if (window.JPArea !== 'bio') return;

  /* ---------- Janitor 2.0: матовое стекло, розовые теги ---------- */
  const J = "Inter,sans-serif", jbg = { background: 'radial-gradient(circle at 12% 18%,rgba(247,134,244,.26),transparent 46%),radial-gradient(circle at 92% 62%,rgba(142,108,230,.34),transparent 50%),#2b2d31', border: '1px solid rgba(255,255,255,.1)', 'border-radius': '16px', padding: 'clamp(14px,3.6vw,22px)' };

  /* ---------- «Окно»: толстый контур, твёрдая тень, точки на картинке ---------- */
  const W = 'Lexend,sans-serif', K = '#30302b', CR = '#faf3e7', GR = '#79cf6f', dots = `radial-gradient(circle at 18px 50%,${K} 5px,transparent 6px),radial-gradient(circle at 38px 50%,transparent 3px,${K} 3.500px 6px,transparent 6.500px),radial-gradient(circle at 58px 50%,transparent 3px,${K} 3.500px 6px,transparent 6.500px)`.replace(/\.500/g, '.5');
  const wbg = { background: GR, border: `4px solid ${K}`, 'border-radius': '14px', padding: '14px' };

  /* ---------- Hypercute: пухлые капли, молочный свет ---------- */
  const T = {
    rose: ['#d999c9', '#e8bcdc', '#efc6d4', '#fdeef4', '#521d47', '207,143,196'], sun: ['#f99c80', '#fbbd9f', '#f9d0a6', '#fff3e0', '#5f230d', '242,148,111'], sky: ['#8ba5de', '#a8c1e8', '#93cde2', '#e6f7f4', '#1a2759', '120,150,215'],
    honey: ['#f7c68f', '#fbdcb6', '#f5dfb9', '#fffaec', '#553210', '234,178,124'], mint: ['#b3ccb8', '#d2dcc9', '#cfe3d6', '#fafcf0', '#29402f', '157,187,164'], milk: ['#ece2f3', '#faf5f8', '#fdf4f2', '#ffffff', '#3d3459', '179,160,204'], plum: ['#cbc6ea', '#dfdcf3', '#ebdff0', '#ffffff', '#32305f', '163,162,214']
  };
  const plump = (k, d = 8) => { const [c, m, e, r, , g] = T[k], f = n => +n.toFixed(1); return `background:radial-gradient(58% 70% at 52% 74%,${c},transparent),linear-gradient(${m},${e});box-shadow:inset 0 ${f(d * .7)}px ${f(d * 1.3)}px #ffffffb0,inset ${f(-d * .4)}px ${f(-d * .4)}px ${f(d * .9)}px ${r},${f(d * .3)}px ${f(d * .8)}px ${f(d * 1.7)}px rgba(${g},.34);`; };
  const F = 'Lexend,sans-serif', JU = "Jua,'Montserrat Alternates',sans-serif", BLOB = ['38% 46% 40% 48%/62% 50% 66% 48%', '47% 38% 46% 40%/50% 64% 48% 62%', '40% 44% 50% 38%/58% 60% 46% 60%'];
  const cbg = { background: 'radial-gradient(circle at 4% 6%,#ffd9c4,transparent 42%),radial-gradient(circle at 98% 14%,#c3e6f2,transparent 46%),radial-gradient(circle at 88% 78%,#fbd3e8,transparent 48%),radial-gradient(circle at 10% 88%,#cfd6fa,transparent 46%),#fff7f3', 'border-radius': '28px', padding: 'clamp(16px,4vw,26px)' };

  /* ---------- Anime-punk: осколки, скошенные плашки, растр ---------- */
  const R = "'Roboto Condensed',sans-serif", INK = '#15151b', BONE = '#f1eadb', ACID = '#d8ff2a', CY = '#35f1ee', PINK = '#ff2bb0', VIO = '#7a4dff', net = 'radial-gradient(#15151b38 1.2px,transparent 1.6px) 0 0/9px 9px';
  const slab = (l, r) => `clip-path:polygon(${l} 0,100% 7%,calc(100% - ${r}) 100%,0 93%);`;
  const pbg = { background: `${net},linear-gradient(118deg,#ff3a3a 0 8%,${PINK} 34%,${VIO} 66%,#2a1d5c)`, padding: 'clamp(14px,3.6vw,22px)' };

  window.JPBioMatch = {
    /* Для дизайнов в js/bio-skin.js */
    KIT: { jbg, wbg, cbg, pbg, plump, T, slab, dots },
    UNDER: { jan: ['Janitor 2.0', jbg], win: ['Окно', wbg], cute: ['Hypercute', cbg], punk: ['Anime-punk', pbg] }
  };
})();
