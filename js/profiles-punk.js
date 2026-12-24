/* Готовый профиль «Anime-punk»: экран выбора персонажа. Слева меню веером, раздел вылетает клином с огромным словом,
   в центре портрет в осколке, справа карточка с полосками. Боты стоят ниже, как игровые карточки.
   Все размеры сцены считаются в --u: сотая доля её ширины */
(function () {
  const RED = '#ff3a3a', INK = '#15151b', COAL = '#24252d', BONE = '#f1eadb', ACID = '#d8ff2a', CYAN = '#35f1ee', PINK = '#ff2bb0', VIO = '#7a4dff';
  const u = n => `calc(var(--u) * ${n})`, at = (x, y, w, h) => `left: ${u(x)}; top: ${u(y)}; width: ${u(w)}; height: ${u(h)};`;
  const BODY = '"Roboto Condensed", "Arial Narrow", sans-serif', TECH = 'Aldrich, "Roboto Condensed", sans-serif', FAT = `font-family: ${BODY}; font-weight: 900; text-transform: uppercase;`;
  /* Осколок вокруг портрета и взрыв за карточкой */
  const SHARD = 'polygon(7% 21%, 25% 13%, 29% 0, 36% 10%, 65% 5%, 86% 0, 83% 9%, 100% 7%, 92% 25%, 97% 60%, 90% 82%, 100% 97%, 78% 90%, 70% 100%, 61% 93%, 22% 96%, 3% 100%, 12% 84%, 0 71%, 9% 62%)';
  /* Взрывы: по каждой стороне точки [место, глубина], 0 торчит дальше всего, 6 прячется за край карточки */
  const blast = (T, R, B, L) => `polygon(${[...T.map(([p, d]) => `${p}% ${d}%`), ...R.map(([p, d]) => `${100 - d}% ${p}%`), ...[...B].reverse().map(([p, d]) => `${p}% ${100 - d}%`), ...[...L].reverse().map(([p, d]) => `${d}% ${p}%`)].join(', ')})`;
  const BLASTS = [
    blast([[6, 6], [20, 5], [24, 0], [31, 5], [72, 4], [91, 0], [92, 5]], [[10, 0], [30, 5], [47, 0], [58, 5], [90, 4], [100, 0]], [[8, 5], [47, 4], [54, 0], [62, 3], [84, 4]], [[36, 5], [44, 0], [52, 4], [84, 5], [98, 0]]),
    blast([[4, 6], [7, 2], [12, 5], [26, 5], [33, 0], [37, 5], [58, 6], [62, 3], [66, 5], [86, 5], [95, 0], [95, 5]], [[13, 5], [18, 2], [23, 5], [52, 5], [61, 0], [64, 4], [70, 5], [91, 5], [100, 1]], [[2, 0], [9, 5], [28, 5], [31, 2], [36, 5], [68, 5], [77, 0], [80, 5], [90, 5]], [[22, 5], [30, 0], [33, 5], [60, 5], [64, 3], [69, 5], [90, 5]]),
    blast([[0, 0], [13, 5], [87, 5], [100, 0]], [[11, 5], [45, 5], [50, 0], [55, 5], [89, 5], [100, 0]], [[0, 0], [13, 5], [87, 5]], [[11, 5], [45, 5], [50, 0], [55, 5], [89, 5]]),
    blast([[0, 3], [11, 6], [39, 5], [42, 1], [47, 4], [52, 0], [56, 6], [90, 6], [98, 2]], [[8, 6], [35, 5], [37, 1], [42, 3], [45, 0], [49, 5], [84, 5], [97, 0]], [[1, 4], [18, 6], [21, 0], [27, 4], [31, 1], [35, 6], [92, 6]], [[10, 6], [66, 5], [69, 0], [74, 3], [77, 1], [81, 5], [95, 5]]),
    blast([[6, 6], [6, 1], [38, 1], [41, 5], [58, 5], [61, 0], [91, 0], [100, 7]], [[26, 0], [30, 5], [66, 5], [69, 1], [88, 1], [92, 6]], [[5, 1], [30, 1], [34, 5], [70, 5], [74, 0], [94, 0]], [[12, 6], [15, 0], [42, 0], [46, 5], [80, 5], [84, 1], [96, 1]]),
    blast([[4, 6], [9, 0], [14, 5], [17, 1], [23, 5], [46, 5], [50, 0], [53, 5], [80, 5], [84, 1], [88, 5], [95, 0], [96, 6]], [[40, 5], [44, 1], [49, 5], [95, 5]], [[5, 5], [95, 5]], [[52, 5], [57, 0], [61, 5], [94, 5]])
  ];
  /* Реплики с описанием: косая с хвостиком, колючий выкрик, рубленая плашка */
  const SAY = ['polygon(0 9%, 98% 0, 100% 92%, 42% 90%, 34% 100%, 31% 91%, 3% 95%)', 'polygon(3% 12%, 14% 9%, 18% 0, 25% 8%, 52% 5%, 57% 0, 62% 7%, 90% 4%, 100% 0, 97% 24%, 100% 48%, 96% 62%, 98% 92%, 84% 93%, 78% 100%, 72% 93%, 38% 95%, 32% 100%, 27% 93%, 0 100%, 4% 72%, 0 50%, 4% 34%)', 'polygon(6% 0, 60% 0, 64% 7%, 100% 7%, 100% 82%, 94% 95%, 44% 95%, 40% 100%, 8% 100%, 0 84%, 0 40%, 3% 34%, 3% 20%, 0 14%)'];
  const cut = (a, b = a) => `clip-path: polygon(${a}px 0, 100% 0, 100% calc(100% - ${b}px), calc(100% - ${b}px) 100%, 0 100%, 0 ${a}px);`;
  const slab = (a = 10) => `clip-path: polygon(${a}px 0, 100% 0, calc(100% - ${a}px) 100%, 0 100%);`;
  const dots = (c, s) => `radial-gradient(circle, ${c} 28%, transparent 32%) 0 0 / ${s}px ${s}px`;

  /* Веер меню. Все линии выходят из острия клина (x 50, y 17), поэтому край веера и край клина это одна прямая.
     Справа плашки кончаются вертикалью x = 21, слева ломаются зигзагом в точке JAG. Поле веера: x от -4 до 22, y от -6 до 42 */
  const TILT = [.4, .2, 0, -.2, -.4], JAG = [3.5, 1.5, 4.5, 2, 5];
  const seam = (k, s, end = 21) => { const y = x => 17 - (50 - x) * TILT[k] + s * (.13 + (21 - x) * .02), j = JAG[k]; return [[end, y(end)], [j, y(j)], [j + 2.4, y(j + 2.4) + 1.5], [-4 + k % 2, y(-4 + k % 2) + 1.5]]; };
  const shape = (a, b) => `polygon(${[...a, ...b.reverse()].map(([x, y]) => `${+((x + 4) / .26).toFixed(2)}% ${+((y + 6) / .48).toFixed(2)}%`).join(', ')})`;
  const plank = (k, s) => shape(seam(k, k || s < 0 ? s : 2), seam(k + 1, k < 3 || s < 0 ? -s : -2));
  /* Слово в клине: перспектива 29.4 ставит точку схода в острие, поэтому буквы идут вдоль края с ровным отступом */
  const FAN = `.ap-menu::before, .ap-item summary { left: ${u(-4)}; top: ${u(-6)}; width: ${u(26)}; height: ${u(48)}; }
.ap-item summary span { right: ${u(1.9)}; font-size: ${u(3.5)}; line-height: ${u(4)}; }
${[0, 1, 2, 3].map(i => `.ap-item:nth-child(${i + 1}) summary span { top: ${u(12.3 + 5.8 * i)}; }`).join('\n')}
.ap-page h3 { left: ${u(21)}; top: ${u(5.4)}; width: ${u(29)}; height: ${u(23.2)}; }
.ap-page h3 span { left: ${u(-.4)}; font-size: ${u(18)}; line-height: ${u(22)}; height: ${u(22)}; margin-top: ${u(-11)}; transform: perspective(${u(29.4)}) translateY(${u(.06)}) rotateY(45deg) scale(2.5, 1.69); }`;
  /* Телефон: три шеврона остриём влево, каждый следующий крупнее */
  const CHEV = (() => { const L = [[0, 24], [24, 36], [55, 50]], w = 16, up = [], down = []; L.forEach(([a, h]) => { const x = h * .58; up.push([a, 50], [a + x, 50 - h], [a + x + w, 50 - h], [a + w, 50]); down.unshift([a + w, 50], [a + x + w, 50 + h], [a + x, 50 + h], [a, 50]); }); return `polygon(${[...up, ...down].map(([x, y]) => `${+x.toFixed(1)}% ${y}%`).join(', ')})`; })();

  /* Follow и Options: лучи того же веера выше меню, из точки x 51, y 20.1. Излом слева и молния у тонкого конца, он смотрит на портрет */
  const ray = (k, s, [j, m, x0], x1 = 44.3) => { const y = x => 20.1 - (51 - x) * k + s * (.2 + (51 - x) * .012); return [[x1, y(x1) - 1], [m, y(m) - 1], [m + 1.8, y(m + 1.8)], [j, y(j)], [j + 2.2, y(j + 2.2) - 1.2], [x0, y(x0) - 1.2]]; };
  const LOW = [13, 38.6, 8], MID = [16.5, 37.6, 9], TOP = [21, 36.6, 14];
  /* Коробка кнопки наклоняется целиком, поэтому точки пересчитаны в её координаты */
  const lean = (a, b, [x, y, w, h, k]) => `polygon(${[...a, ...b.reverse()].map(([p, q]) => `${+((p - x) / w * 100).toFixed(2)}% ${+((q - k * (p - x - w) - y) / h * 100).toFixed(2)}%`).join(', ')})`;
  const F1 = [8, 11.5, 36.3, 10, .49], F2 = [14, 10.5, 30.3, 9, .67], F3 = [6, -4, 46, 26, 0], tilt = k => `transform: skewY(${+(Math.atan(k) * 180 / Math.PI).toFixed(2)}deg); transform-origin: 100% 50%;`;

  const item = (t, body, o) => `<details class="ap-item" name="ap-item"${o ? ' open' : ''}><summary><span>${t}</span></summary><div class="ap-page"><h3><span>${t}</span></h3><div class="ap-talk">${body}</div></div></details>`;
  const stat = (t, n) => `<li><span>${t}</span><b class="ap-bar"><b style="width: ${n}%"></b></b><em>${n}</em></li>`;
  const link = (t, s, href) => `<a href="${href}"><b>${t}</b><span>${s}</span></a>`;
  /* Шесть пар: портрет в центре и бот в ленте сменяются вместе, каждые 4 секунды */
  const CAST = [['Lady Heather', 'bot2', '3.4k', 'figure'], ['Mab', 'bot6', '2.9k', 'portrait'], ['Roxy', 'bot1', '5.1k', 'bot1'], ['Vesper', 'bot3', '1.8k', 'bot3'], ['Goldie', 'bot5', '960', 'bot5'], ['Amethyst', 'bot4', '310', 'bot4']];
  const pick = ([n, pic, chats]) => `<a class="bio-pick" href="#"><img src="img/${pic}.webp" alt=""><span><b>${n}</b><small>${chats} chats</small></span></a>`;
  const html = `<div class="bio-banner">
  <div class="ap-stage">
    <div class="ap-hero">
      ${CAST.map(c => `<img src="img/${c[3]}.webp" alt="Portrait">`).join('\n      ')}
    </div>
    <div class="ap-menu">
      ${item('Hello', '<p>Hi! Write a few words about yourself here: who you are, what you like and what kind of bots you make.</p>', 1)}
      ${item('News', '<p>A new bot is out this week. The next one is almost ready.</p>')}
      ${item('Rules', '<p>Please do not repost my bots. Ask me first if you want to translate one.</p>')}
      ${item('Requests', '<p>Requests are open. Tell me the name, the setting and how the story begins.</p>')}
    </div>
    <div class="ap-card">
      <h2><span>Your name</span></h2>
      <ul class="ap-stats">${stat('Romance', 80)}${stat('Drama', 65)}${stat('Comedy', 40)}</ul>
      <div class="ap-links">${link('Discord', 'Chat and polls', 'https://discord.com')}${link('Ko-fi', 'Support my work', 'https://ko-fi.com')}${link('X', 'Sketches and news', 'https://x.com')}</div>
    </div>
    <div class="ap-cast">
      ${CAST.map(pick).join('\n      ')}
    </div>
  </div>
</div>`;

  /* ---------- карточки ботов ---------- */
  /* Пластина и буквы, две краски взрыва, край, заливка и буквы реплики. Краски взрыва и реплики не встречаются у соседних карточек */
  const TONES = [[PINK, INK, '#1f62ff', '#8db4ff', '#8db4ff', INK, BONE], [ACID, INK, '#0fc486', '#07735a', INK, BONE, INK], [VIO, '#ffffff', '#ff8a1f', RED, INK, '#ffb340', INK], [CYAN, INK, RED, '#ff9a1f', RED, '#3a1148', BONE], [BONE, INK, '#a922dc', '#4b1478', INK, '#e6b6ff', INK]];
  /* Бегущие строки: печать краской имени прямо по цвету карточки. 84px делится на шаг каждого рисунка, поэтому стыка не видно */
  const C = 'currentColor', O = 'transparent', TAPES = [
    `linear-gradient(115deg, ${O} 24%, ${C} 25% 62%, ${O} 63%) 0 7px / 14px 9px repeat-x`,
    `linear-gradient(to top right, ${O} 30%, ${C} 32% 68%, ${O} 70%) 0 4px / 12px 6px repeat-x, linear-gradient(to bottom right, ${O} 30%, ${C} 32% 68%, ${O} 70%) 0 10px / 12px 6px repeat-x`,
    `linear-gradient(90deg, ${C} 0 11px, ${O} 11px 14px, ${C} 14px 18px, ${O} 18px) 0 7px / 21px 8px repeat-x`,
    `conic-gradient(from 135deg at 50% 0, ${C} 90deg, ${O} 0) 0 7px / 14px 9px repeat-x`,
    `linear-gradient(90deg, ${C} 0 26px, ${O} 26px 31px, ${C} 31px 36px, ${O} 36px) 0 7px / 42px 5px repeat-x`,
    `radial-gradient(circle, ${C} 3.4px, ${O} 4px) 0 7px / 12px 10px repeat-x`
  ];
  const CARDS = `/* Карточки ботов: цветная пластина на болтах, картинка скошена, имя крупно */
.pp-cc-list-container { gap: 34px 26px !important; padding: 8px 0 48px; }
.pp-cc-wrapper { position: relative; box-sizing: border-box; width: auto !important; min-width: 0 !important; height: auto !important; margin: 0 !important; aspect-ratio: 31 / 47; background: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; overflow: visible !important; backdrop-filter: none !important; }
.pp-cc-wrapper:hover, .pp-cc-wrapper:focus-within { z-index: 30; }
.pp-cc-wrapper::before { content: "" !important; position: absolute; z-index: 0; inset: 0; display: block !important; clip-path: polygon(0 0, 78% 0, 82% 14px, 100% 14px, 100% calc(100% - 26px), calc(100% - 26px) 100%, 38% 100%, 34% calc(100% - 9px), 20px calc(100% - 9px), 0 calc(100% - 29px)); }
/* Взрыв за карточкой вспыхивает под курсором. Краски идут по пять, формы по шесть, поэтому пары почти не повторяются */
.pp-cc-wrapper::after { content: "" !important; position: absolute; z-index: -1; inset: -44px -38px; display: block !important; opacity: 0; transform: scale(.86); pointer-events: none; transition: transform .16s cubic-bezier(.2, 2.4, .5, 1), opacity .06s; }
${BLASTS.map((f, i) => `.pp-cc-wrapper:nth-child(6n + ${i + 1})::after { clip-path: ${f}; }`).join('\n')}
${TONES.map(([c, k, a, b], i) => `.pp-cc-wrapper:nth-child(5n + ${i + 1})::before { background: ${c}; }
.pp-cc-wrapper:nth-child(5n + ${i + 1})::after { background: linear-gradient(${[200, 155, 115, 245, 180][i]}deg, ${a} 0 50%, ${b} 50%); }
.pp-cc-wrapper:nth-child(5n + ${i + 1}) .pp-cc-name { color: ${k} !important; }
.pp-cc-wrapper:nth-child(5n + ${i + 1}) :is(.pp-cc-tokens-count, .profile-character-card-box) { color: ${k} !important; }`).join('\n')}
.profile-character-card-stack { position: absolute !important; z-index: 1; inset: 0; display: block !important; width: auto !important; height: auto !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; }
.profile-character-card-stack-link-component { position: static !important; display: block !important; }
.profile-character-card-creator-name-link { display: none !important; }
.profile-character-card-avatar-aspect-ratio { position: absolute !important; left: 9px; right: 9px; top: 24px; bottom: 30%; width: auto !important; height: auto !important; margin: 0 !important; overflow: hidden; background: linear-gradient(${INK}, ${INK}) 0 0 / 100% 84% no-repeat !important; border-radius: 0 !important; clip-path: polygon(0 0, 74% 0, 78% 14px, 100% 14px, 100% 110%, 0 110%); }
/* Бегущая строка вдоль скошенного края картинки: у соседей разные рисунок, скорость и направление */
.profile-character-card-avatar-aspect-ratio::before { content: "" !important; position: absolute !important; z-index: 2; left: -2%; bottom: -68px; display: block !important; width: 108%; height: 88px; padding: 0 !important; transform: rotate(-5.9deg); transform-origin: 0 28px; animation: ap-run 4s linear infinite; }
${TAPES.map((g, i) => `.pp-cc-wrapper:nth-child(6n + ${i + 1}) .profile-character-card-avatar-aspect-ratio::before { background: ${g}; animation-duration: ${[4.4, 5.6, 7, 5, 6.4, 8][i]}s;${i === 1 ? ' animation-name: ap-run-2;' : ''}${i % 2 ? '' : ' animation-direction: reverse;'} }`).join('\n')}
${TONES.map(([c, k], i) => `.pp-cc-wrapper:nth-child(5n + ${i + 1}) .profile-character-card-avatar-aspect-ratio::before { color: ${k}; background-color: ${c} !important; }`).join('\n')}
.pp-cc-avatar { position: absolute !important; inset: 0; width: 100% !important; max-width: none !important; height: 100% !important; object-fit: cover !important; object-position: 50% 12% !important; border-radius: 0 !important; clip-path: polygon(0 0, 100% 0, 100% calc(90% - 5px), 0 calc(100% - 14px)); transform: none !important; transition: transform .3s cubic-bezier(.2, 1.6, .5, 1) !important; }

/* Имя */
.profile-character-card-stack-link-component-box { position: absolute !important; z-index: 3; left: 14px; right: 14px; top: 71%; height: 15%; display: flex !important; align-items: center; justify-content: flex-start; box-sizing: border-box; margin: 0 !important; padding: 0 !important; }
.pp-cc-name { display: -webkit-box !important; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; width: 100% !important; max-width: 100%; padding: 0 !important; font: 900 24px/1 ${BODY} !important; letter-spacing: -.02em !important; text-align: left !important; text-transform: uppercase; text-shadow: none !important; white-space: normal !important; overflow-wrap: anywhere; transform: scaleY(1.28); }
/* Белая молния под именем: вылетает слева под курсором */
.profile-character-card-stack-link-component-box::before, .profile-character-card-stack-link-component-box::after { content: "" !important; position: absolute !important; z-index: -1; left: -30px; right: -44px; top: -10px; bottom: 1px; display: block !important; width: auto !important; height: auto !important; background: #ffffff !important; clip-path: polygon(0 5%, 86% 0, 83% 24%, 100% 34%, 85% 70%, 88% 88%, 0 100%, 5% 62%, 1% 57%); opacity: 1 !important; transform: scaleX(0); transform-origin: 0 50%; transition: transform .2s cubic-bezier(.2, 1.7, .5, 1); pointer-events: none; }
.profile-character-card-stack-link-component-box::before { z-index: -2; margin: 4px 0 -4px 4px; background: ${INK} !important; }

/* Чаты: ценник у нижнего края картинки. Токены над картинкой */
.profile-character-card-stats-box { position: absolute !important; z-index: 4; left: auto !important; right: 0 !important; top: auto !important; bottom: 31% !important; }
.pp-cc-ribbon { position: static !important; filter: none !important; }
.pp-cc-ribbon-wrap { padding: 7px 14px 7px 20px !important; font: 400 14px/1 ${TECH} !important; color: ${INK} !important; background: ${BONE} !important; border: 0 !important; border-radius: 0 !important; clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%) !important; }
.pp-cc-ribbon-wrap * { font-family: ${TECH} !important; }
.profile-character-card-box { position: absolute !important; z-index: 4; left: 13px; right: auto; top: 6px; bottom: auto; width: auto !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; background: none !important; border: 0 !important; }
.pp-cc-tokens-count { font: 400 11px/13px ${TECH} !important; }

/* Теги: наклонные ярлычки в две строки */
.pp-cc-tags { position: static !important; height: auto !important; max-height: none !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; }
.pp-cc-tags ul { position: static !important; display: flex !important; flex-wrap: wrap !important; justify-content: flex-start !important; gap: 3px !important; width: auto !important; height: auto !important; max-height: 43px !important; margin: 131.5% 32px 0 14px !important; padding: 0 !important; overflow: hidden !important; }
.pp-cc-tags-wrap { max-width: 100%; height: 20px; margin: 0 !important; line-height: 0; }
.pp-cc-tags-wrap > a { display: block; }
.pp-cc-tags-item { box-sizing: border-box; max-width: 100% !important; height: 20px !important; min-height: 0 !important; padding: 0 10px !important; overflow: hidden; font: 600 12px/20px ${BODY} !important; color: ${BONE} !important; background: ${INK} !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; white-space: nowrap; text-overflow: ellipsis; ${slab(5)} }
.pp-cc-tags-wrap a:hover .pp-cc-tags-item { color: ${INK} !important; background: #ffffff !important; }

/* Описание: реплика поверх картинки */
.profile-character-card-description-box { position: absolute !important; z-index: 5; left: -10px; right: -10px; top: auto; bottom: 37%; box-sizing: border-box; width: auto !important; height: auto !important; max-height: none !important; margin: 0 !important; padding: 24px 30px 26px !important; overflow: visible !important; pointer-events: none; opacity: 0; visibility: hidden; transform: translateY(14px) rotate(2deg) scale(.9); transition: transform .2s cubic-bezier(.2, 2, .5, 1), opacity .08s, visibility .08s; }
.profile-character-card-description-box::before, .profile-character-card-description-box::after { content: ""; position: absolute; z-index: -2; inset: 0; background: ${BONE}; }
.profile-character-card-description-box::after { z-index: -1; inset: 4px; background: ${INK}; }
${SAY.map((f, i) => `.pp-cc-wrapper:nth-child(3n + ${i + 1}) .profile-character-card-description-box::before, .pp-cc-wrapper:nth-child(3n + ${i + 1}) .profile-character-card-description-box::after { clip-path: ${f}; }`).join('\n')}
.pp-cc-description { max-height: 196px !important; margin: 0 !important; overflow: hidden !important; }
.pp-cc-description, .pp-cc-description * { font-size: 14px !important; line-height: 1.4 !important; color: ${BONE} !important; }
@media (hover: hover) and (min-width: 641px) {
  .pp-cc-wrapper:hover::after { opacity: 1; transform: none; }
  /* Тёмный контур отделяет карточку со взрывом от соседних */
  .pp-cc-wrapper:hover { filter: drop-shadow(4px 0 0 ${INK}) drop-shadow(-4px 0 0 ${INK}) drop-shadow(0 4px 0 ${INK}) drop-shadow(0 -4px 0 ${INK}); }
  .pp-cc-wrapper:hover .pp-cc-avatar { transform: scale(1.06) !important; }
  .pp-cc-wrapper:hover .profile-character-card-stack-link-component-box::before, .pp-cc-wrapper:hover .profile-character-card-stack-link-component-box::after { transform: none; }
  .pp-cc-wrapper:hover .pp-cc-name { color: ${INK} !important; }
  .pp-cc-wrapper:hover .profile-character-card-description-box { opacity: 1; visibility: visible; transform: rotate(-1deg); }
  .pp-cc-wrapper:nth-child(3n + 2):hover .profile-character-card-description-box { transform: rotate(1.5deg); }
${TONES.map(([, , , , e, f, k], i) => `  .pp-cc-wrapper:nth-child(5n + ${i + 1}) .profile-character-card-description-box::before { background: ${e}; }
  .pp-cc-wrapper:nth-child(5n + ${i + 1}) .profile-character-card-description-box::after { background: ${f}; }
  .pp-cc-wrapper:nth-child(5n + ${i + 1}) :is(.pp-cc-description, .pp-cc-description *) { color: ${k} !important; }`).join('\n')}
}
/* Без мыши описание стоит на картинке всегда, две строки */
@media (hover: none), (max-width: 640px) {
  .profile-character-card-description-box { z-index: 3; left: 9px; right: 9px; bottom: 33%; padding: 14px 12px 40px !important; opacity: 1; visibility: visible; transform: none; background: none; }
  /* Затемнение лежит внутри картинки и срезано вместе с ней, поэтому зазора снизу нет */
  .profile-character-card-avatar-aspect-ratio::after { content: ""; position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; height: 46%; background: linear-gradient(transparent, ${INK}eb 46%); clip-path: polygon(0 0, 100% 0, 100% calc(78% - 5px), 0 calc(100% - 14px)); }
  .profile-character-card-description-box::before, .profile-character-card-description-box::after { display: none !important; }
  .pp-cc-description { display: -webkit-box !important; max-height: 38px !important; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .pp-cc-description, .pp-cc-description * { font-size: 13px !important; }
}`;

  /* ---------- уведомления, фильтры, меню ----------
     У каждого окна рваный силуэт из двух слоёв (край и заливка) и жёсткая цветная тень. Тень через filter заодно удерживает слои внутри окна */
  const RAG = 'polygon(0 16px, 36% 5px, 38% 0, 100% 11px, calc(100% - 9px) 44%, 100% 46%, calc(100% - 5px) calc(100% - 18px), 64% calc(100% - 7px), 61% 100%, 7px calc(100% - 11px), 10px 62%, 0 60%)';
  const RAG2 = 'polygon(3px 0, 57% 9px, 59% 2px, calc(100% - 4px) 15px, 100% calc(100% - 9px), 46% calc(100% - 3px), 43% 100%, 0 calc(100% - 14px), 8px 52%, 1px 50%)';
  /* Окно уведомлений рваное сильнее остальных */
  const RIP = 'polygon(0 20px, 9% 14px, 8% 3px, 46% 12px, 47% 0, 71% 4px, 72% 13px, 100% 5px, calc(100% - 7px) 21%, 100% 23%, calc(100% - 12px) 47%, calc(100% - 3px) 49%, calc(100% - 8px) 76%, 100% 78%, calc(100% - 4px) calc(100% - 9px), 83% calc(100% - 13px), 81% 100%, 52% calc(100% - 10px), 50% calc(100% - 2px), 21% calc(100% - 11px), 19% calc(100% - 1px), 3px calc(100% - 7px), 11px 81%, 0 79%, 6px 55%, 0 53%, 9px 27%, 1px 25%)';
  const rag = (q, c, fill, sh, form = RAG) => `${q} { overflow: visible !important; background: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; filter: drop-shadow(9px 9px 0 ${sh}); animation: ap-drop .16s cubic-bezier(.2, 1.8, .5, 1); }
${q}::before, ${q}::after { content: "" !important; position: absolute; z-index: -2; inset: 0; display: block !important; width: auto !important; height: auto !important; background: ${c}; border: 0; border-radius: 0; clip-path: ${form}; opacity: 1; transform: none; pointer-events: none; }
${q}::after { z-index: -1; inset: 4px; background: ${fill}; }`;
  /* Полоса пункта: скошенная плашка, под курсором светлеет, получает цветной хвост и выезжает */
  const LANE = 'polygon(11px 0, 100% 5%, calc(100% - 9px) 100%, 0 94%)';
  const lane = `box-sizing: border-box; color: ${BONE} !important; background: ${INK} !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; clip-path: ${LANE}; transition: translate .14s cubic-bezier(.2, 2.2, .5, 1) !important;`;
  /* Теги в фильтрах: шесть силуэтов по кругу */
  const CHIPS = ['12px 0, 100% 0, calc(100% - 12px) 100%, 0 100%', '0 0, calc(100% - 15px) 0, 100% 15px, 100% 100%, 15px 100%, 0 calc(100% - 15px)', '0 14%, 100% 0, calc(100% - 7px) 84%, 9px 100%', '13px 0, calc(100% - 13px) 0, 100% 50%, calc(100% - 13px) 100%, 13px 100%, 0 50%', '0 0, 100% 0, calc(100% - 13px) 50%, 100% 100%, 0 100%, 8px 50%', '0 0, calc(100% - 13px) 0, 100% 100%, 13px 100%'];
  const lit = c => `color: ${INK} !important; background: linear-gradient(100deg, ${c} 0 24px, ${BONE} 24px) !important;`;
  const KEY = (bg, k) => `color: ${k} !important; background: ${bg} !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important;`;
  const SPIKE = 'polygon(8% 14%, 34% 18%, 44% 0, 56% 17%, 90% 6%, 82% 34%, 100% 47%, 84% 60%, 94% 92%, 62% 82%, 48% 100%, 38% 83%, 6% 94%, 17% 64%, 0 50%, 18% 38%)';
  /* Уведомление-коллаж: три рваных силуэта, у каждого цветной кант и своя заливка внутри, поэтому кант разной толщины */
  const NI = '.pp-top-bar-notifications-list .pp-top-bar-notifications-item';
  const TORN = [
    ['0 9%, 5% 5%, 4% 0, 43% 4%, 45% 11%, 71% 6%, 73% 0, 100% 8%, 96% 29%, 100% 32%, 97% 64%, 99% 95%, 75% 91%, 72% 100%, 46% 92%, 40% 98%, 3% 100%, 6% 82%, 0 79%, 3% 47%, 0 44%', '3% 10%, 40% 9%, 43% 16%, 72% 11%, 75% 5%, 96% 12%, 93% 32%, 97% 36%, 94% 61%, 96% 90%, 73% 85%, 69% 95%, 47% 86%, 6% 94%, 8% 78%, 3% 75%'],
    ['2% 0, 38% 6%, 41% 0, 66% 3%, 68% 10%, 97% 4%, 100% 26%, 95% 31%, 98% 68%, 94% 72%, 100% 100%, 62% 95%, 59% 89%, 30% 100%, 27% 94%, 0 96%, 4% 63%, 0 60%, 3% 24%, 0 20%', '4% 6%, 37% 12%, 42% 6%, 64% 8%, 67% 16%, 94% 10%, 96% 24%, 92% 29%, 95% 66%, 90% 71%, 95% 93%, 63% 90%, 60% 83%, 31% 94%, 3% 90%, 7% 60%, 3% 57%'],
    ['4% 6%, 0 0, 30% 2%, 33% 8%, 60% 0, 63% 6%, 92% 3%, 90% 10%, 100% 14%, 96% 48%, 100% 52%, 96% 90%, 80% 88%, 78% 97%, 50% 91%, 47% 100%, 8% 93%, 6% 100%, 1% 90%, 4% 70%, 0 66%, 5% 34%', '6% 10%, 31% 8%, 34% 14%, 60% 6%, 63% 12%, 88% 9%, 87% 15%, 96% 19%, 92% 46%, 96% 55%, 93% 84%, 77% 82%, 75% 91%, 51% 85%, 46% 94%, 5% 87%, 7% 68%, 4% 64%']];
  const FOTO = ['3% 6%, 100% 0, 95% 91%, 0 100%', '0 0, 94% 7%, 100% 100%, 5% 93%', '5% 0, 97% 5%, 100% 94%, 0 97%'], LEAN = [-6, 5, -3];
  /* Размер фотографии: ширина, высота, отступ текста */
  const mug = (w, h, pad) => `${NI} { min-height: ${h + 12}px; }
${NI} .pp-top-bar-notifications-item-avatar-section { width: ${w}px !important; height: ${h}px !important; }
${NI} .pp-top-bar-notifications-item-content-wrapper { margin-left: ${w + pad}px !important; }`;
  /* Предупреждающий знак 350 на 310: белый край неровной толщины, красное поле, на нём «!» клином и точкой */
  const SIGN = { back: [[104, 14], [203, 0], [350, 244], [0, 310]], red: [[117, 26], [190, 14], [327, 230], [22, 288]], bang: [[126, 33], [186, 23], [200, 206], [152, 212]], dot: [[139, 226], [204, 217], [213, 243], [135, 256]] };
  const grow = (L, k) => { const x = L.reduce((a, q) => a + q[0], 0) / 4, y = L.reduce((a, q) => a + q[1], 0) / 4; return L.map(q => [q[0] + Math.sign(q[0] - x) * k, q[1] + Math.sign(q[1] - y) * k]); };
  const poly = L => `polygon(${L.map(q => q.map(v => v && v + 'px').join(' ')).join(', ')})`;
  /* Полоса высотой h от y0: всё снаружи четырёхугольника залито, по градиенту на сторону */
  const around = (L, c, y0, h) => L.map((a, i) => { const b = L[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[1] - b[1]) / l, y = (b[0] - a[0]) / l, s = (a[0] - 175) * x + (a[1] - y0 - h / 2) * y + (350 * Math.abs(x) + h * Math.abs(y)) / 2; return `linear-gradient(${(Math.atan2(x, -y) * 180 / Math.PI).toFixed(2)}deg, ${c} ${s.toFixed(1)}px, transparent ${(s + .7).toFixed(1)}px) 0 ${y0}px / 350px ${h}px no-repeat`; }).join(', ');
  const mark = (L, y0, h) => `${around(grow(L, 6), RED, y0, h)}, ${around(L, INK, y0, h)}`;
  /* Плашка w на h, натянутая на четыре точки: буквы растут вместе с клином */
  const pull = (w, h, [a, b, c, d]) => { const X = a[0] - b[0] + c[0] - d[0], Y = a[1] - b[1] + c[1] - d[1], p = b[0] - c[0], q = d[0] - c[0], m = b[1] - c[1], n = d[1] - c[1], D = p * n - q * m, g = (X * n - q * Y) / D, k = (p * Y - X * m) / D, f = v => +v.toFixed(6); return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(f).join(', ')})`; };
  const WINDOWS = `
/* Меню профиля: полосы вразбежку на цветной подложке */
${rag('.pp-top-bar-app-menu-list', BONE, `${dots(INK + '38', 8)}, linear-gradient(165deg, ${PINK}, ${VIO})`, INK)}
.pp-top-bar-app-menu-list { box-sizing: border-box; width: 268px !important; padding: 26px 20px 28px 16px !important; }
.pp-top-bar-app-menu-list hr { display: none !important; }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item { ${lane} display: flex !important; align-items: center; width: calc(100% - 14px) !important; min-height: 36px !important; margin: 0 0 4px !important; padding: 0 18px 0 28px !important; font: 900 17px/36px ${BODY} !important; text-transform: uppercase; }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item:nth-of-type(even) { margin-left: 14px !important; }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item:hover { ${lit(CYAN)} translate: -10px 0; }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item:last-of-type { ${lit(ACID)} }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item:last-of-type:hover { background: ${ACID} !important; }

/* Options: предупреждающий знак, кнопки перечёркивают его лучами от кончика Options */
[class*="_positioner_"]:has(.pp-uc-options-menu-list) { position: absolute !important; z-index: 9; width: 350px !important; height: 0 !important; transform: none !important; }
.pp-uc-options-menu-list { position: relative; box-sizing: border-box; width: 350px !important; min-width: 0 !important; height: 310px !important; max-height: none !important; padding: 0 !important; overflow: visible !important; background: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; transform-origin: 34px 166px; filter: drop-shadow(-11px 9px 0 ${ACID}) drop-shadow(3px 0 0 ${BONE}) drop-shadow(-3px 0 0 ${BONE}) drop-shadow(0 3px 0 ${BONE}) drop-shadow(0 -3px 0 ${BONE}); animation: ap-bang .28s cubic-bezier(.2, 1.4, .5, 1); }
.pp-uc-options-menu-list::before, .pp-uc-options-menu-list::after { content: "" !important; position: absolute; z-index: 0; inset: 0; display: block !important; background: ${BONE}; clip-path: ${poly(SIGN.back)}; pointer-events: none; }
.pp-uc-options-menu-list::after { background: ${dots(INK + '38', 8)}, ${mark(SIGN.bang, 0, 214)}, ${mark(SIGN.dot, 214, 96)}, ${ACID}; clip-path: ${poly(SIGN.red)}; }
.pp-uc-options-menu-list .pp-uc-options-menu-item { position: absolute !important; z-index: 1; left: 0; top: 0; display: block !important; width: 300px !important; height: 44px !important; min-height: 0 !important; margin: 0 !important; padding: 0 22px 0 0 !important; color: ${BONE} !important; background: ${INK} !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; clip-path: none !important; font: 900 25px/44px ${BODY} !important; letter-spacing: 0; text-align: right !important; text-transform: uppercase; white-space: nowrap; transform-origin: 0 0; transform: ${pull(300, 44, [[34, 150], [303, 62], [328, 119], [34, 181]])}; }
.pp-uc-options-menu-list .pp-uc-options-menu-item:last-of-type { transform: ${pull(300, 44, [[38, 188], [311, 135], [336, 194], [38, 217]])}; }
.pp-uc-options-menu-list .pp-uc-options-menu-item:hover, .pp-uc-options-menu-list .pp-uc-options-menu-item:focus-visible { color: ${INK} !important; background: ${CYAN} !important; }

/* Сортировка: выбранный вариант светлый и выдвинут */
${rag('.react-select__menu', BONE, `${dots('#ffffff14', 8)}, ${COAL}`, PINK, RAG2)}
.react-select__menu { min-width: 224px !important; margin-top: 10px !important; padding: 20px 18px 24px 14px !important; }
.react-select__menu-list { max-height: none !important; overflow: visible !important; }
.react-select__menu .react-select__option { ${lane} width: calc(100% - 10px); margin: 0 0 5px 10px; padding: 0 16px 0 28px !important; font: 900 16px/36px ${BODY} !important; text-transform: uppercase; }
.react-select__menu .react-select__option--is-focused, .react-select__menu .react-select__option:hover { color: ${INK} !important; background: ${PINK} !important; translate: -5px 0; }
.react-select__menu .react-select__option--is-selected { ${lit(CYAN)} margin-left: 0; }

/* Уведомления: заголовок клином, сообщения рваным коллажем */
${rag('.pp-top-bar-notifications-popover', BONE, `${dots('#ffffff12', 9)}, linear-gradient(160deg, #4a1a52, #2a2350 50%, #1a1c38)`, PINK, RIP)}
.pp-top-bar-notifications-popover { box-sizing: border-box; width: 560px !important; max-width: calc(100vw - 24px) !important; padding: 24px 18px 30px !important; }
.pp-top-bar-notifications-popover-header { position: relative; box-sizing: border-box; height: 84px !important; margin: 0 0 10px !important; padding: 0 !important; overflow: hidden; background: ${dots('#00000024', 7)}, ${BONE} !important; border: 0 !important; box-shadow: none !important; clip-path: polygon(0 0, 100% 27%, 100% 73%, 5px 100%); }
.pp-top-bar-notifications-popover-title { position: absolute !important; left: 10px; top: 0; margin: 0 !important; font: 900 58px/84px ${BODY} !important; letter-spacing: -.03em !important; color: ${INK} !important; text-transform: uppercase; white-space: nowrap; transform: perspective(400px) rotateY(48deg) scaleY(1.2); transform-origin: 0 50%; }
.pp-top-bar-notifications-popover-actions { position: absolute !important; right: 10px; top: 25px; display: flex !important; gap: 3px !important; }
.pp-top-bar-notifications-popover-actions > button { display: flex !important; align-items: center; justify-content: center; width: 36px !important; min-width: 0 !important; height: 34px !important; padding: 0 !important; ${KEY(INK, BONE)} ${slab(8)} }
.pp-top-bar-notifications-popover-actions > button:hover { color: ${INK} !important; background: ${CYAN} !important; }
.pp-top-bar-notifications-popover-actions > button:last-child { color: ${INK} !important; background: ${RED} !important; }
.pp-top-bar-notifications-popover .pp-top-bar-notifications-view-all { display: block !important; width: max-content !important; white-space: nowrap; box-sizing: border-box; margin: 0 0 12px auto !important; padding: 0 26px !important; font: 900 16px/34px ${BODY} !important; text-align: right; text-transform: uppercase; ${KEY(ACID, INK)} clip-path: ${LANE}; }
.pp-top-bar-notifications-popover .pp-top-bar-notifications-view-all:hover { background: ${BONE} !important; }
.pp-top-bar-notifications-list { display: flex !important; flex-direction: column; gap: 8px; box-sizing: border-box; max-height: min(580px, calc(100vh - 270px)) !important; padding: 4px 8px 4px 4px !important; overflow-x: hidden !important; scrollbar-color: ${PINK} transparent; }
.pp-top-bar-notifications-list::-webkit-scrollbar { width: 6px; }
.pp-top-bar-notifications-list::-webkit-scrollbar-track { background: transparent !important; }
.pp-top-bar-notifications-list::-webkit-scrollbar-thumb { background: ${PINK} !important; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item { position: relative; flex: none; align-items: center !important; box-sizing: border-box; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: none !important; border: 0 !important; border-radius: 0 !important; transition: translate .14s cubic-bezier(.2, 2.2, .5, 1); }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item:hover { translate: 4px 0; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item::before, .pp-top-bar-notifications-list .pp-top-bar-notifications-item::after { content: ""; position: absolute; z-index: 0; inset: 0; display: block; background: ${VIO}; pointer-events: none; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item::after { background: linear-gradient(100deg, #20233f, ${INK} 70%); }
${NI}[data-read="false"]:nth-child(n)::before { background: linear-gradient(100deg, ${RED}, ${PINK}); }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item[data-read="false"]::after { background: linear-gradient(100deg, #4a1430, ${INK} 74%); }
${TORN.map(([o, n], i) => `${NI}:nth-child(3n + ${i + 1})::before { background: ${VIO}; clip-path: polygon(${o}); }
${NI}:nth-child(3n + ${i + 1})::after { clip-path: polygon(${n}); }
${NI}:nth-child(3n + ${i + 1}) .pp-top-bar-notifications-item-avatar { clip-path: polygon(${FOTO[i]}); transform: rotate(${LEAN[i]}deg); }
${NI}:nth-child(3n + ${i + 1}) .pp-top-bar-notifications-item-avatar img { clip-path: polygon(${FOTO[i]}); }`).join('\n')}
/* Фотография крупная, под наклоном, в рамке. Прочитанные чёрно-белые */
.pp-top-bar-notifications-list .pp-top-bar-notifications-item .pp-top-bar-notifications-item-avatar-section { position: absolute !important; z-index: 1; left: 2px; top: 50%; box-sizing: border-box; min-width: 0 !important; margin: 0 !important; padding: 0 !important; background: none !important; transform: translateY(-50%); }
${NI} .pp-top-bar-notifications-item-avatar-section { filter: drop-shadow(5px 6px 0 #0000008c); }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item .pp-top-bar-notifications-item-avatar { position: absolute !important; z-index: 1; inset: 0; display: block !important; width: auto !important; height: auto !important; background: ${BONE}; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item[data-read="false"] .pp-top-bar-notifications-item-avatar { background: ${ACID}; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item .pp-top-bar-notifications-item-avatar img { position: absolute; left: 6px; top: 6px; width: calc(100% - 12px) !important; max-width: none !important; height: calc(100% - 12px) !important; aspect-ratio: auto !important; object-fit: cover; object-position: 50% 6%; border: 0 !important; border-radius: 0 !important; filter: grayscale(1) contrast(1.15) brightness(1.15); transition: filter .14s; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item[data-read="false"] .pp-top-bar-notifications-item-avatar img, .pp-top-bar-notifications-list .pp-top-bar-notifications-item:hover .pp-top-bar-notifications-item-avatar img { filter: none; }
${mug(196, 172, 14)}
.pp-top-bar-notifications-list .pp-top-bar-notifications-item .pp-top-bar-notifications-item-content-wrapper { position: relative; z-index: 2; box-sizing: border-box; flex: 1 1 0; width: auto !important; min-width: 0; padding: 30px 34px 28px 0 !important; }
/* Непрочитанное видно по цвету фотографии, рамки и канта */
.pp-top-bar-notifications-list .pp-top-bar-notifications-item > [class*="_unreadIndicator_"] { display: none !important; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item .pp-top-bar-notifications-item-archive-section { z-index: 4; right: 14px; top: 16px; }
.pp-top-bar-notifications-item-body, .pp-top-bar-notifications-item-timestamp { color: ${BONE} !important; opacity: 1 !important; }
.pp-top-bar-notifications-item-timestamp { font: 400 12px/1.4 ${TECH} !important; }
.pp-top-bar-notifications-item-archive-section button:hover { color: ${ACID} !important; }

/* Фильтры: заголовок клином, теги полосами */
${rag('.pp-fl-modal', BONE, `${dots('#ffffff12', 9)}, linear-gradient(115deg, transparent 0 62%, #ffffff0d 62% 78%, transparent 78%), linear-gradient(150deg, #4a1a52, #2a2350 50%, #1a1c38)`, PINK)}
.pp-fl-modal { box-sizing: border-box; padding: 26px 26px 34px !important; }
.pp-fl-modal .pp-fl-modal-header { position: relative; display: block !important; box-sizing: border-box; width: 66%; height: 104px; margin: 0 0 12px !important; padding: 0 0 0 14px !important; overflow: hidden; font: 900 64px/104px ${BODY} !important; letter-spacing: -.03em !important; text-align: left; text-indent: 0; text-transform: uppercase; white-space: nowrap; color: ${INK} !important; background: ${dots('#00000024', 8)}, ${BONE} !important; border: 0 !important; clip-path: polygon(0 0, 100% 27%, 100% 73%, 7px 100%); }
.pp-fl-modal .pp-fl-modal-close { position: absolute !important; top: 24px !important; right: 26px !important; display: flex !important; align-items: center; justify-content: center; width: 66px !important; height: 62px !important; margin: 0 !important; ${KEY(PINK, INK)} clip-path: ${SPIKE}; transition: transform .14s cubic-bezier(.2, 2.2, .5, 1) !important; }
.pp-fl-modal .pp-fl-modal-close:hover { background: ${ACID} !important; transform: rotate(14deg) scale(1.1); }
.pp-fl-modal .pp-fl-modal-body { padding: 0 6px !important; }
.pp-fl-modal .pp-fl-tags-heading { width: max-content; margin: 0 0 8px !important; padding: 0 26px 0 14px !important; font: 900 18px/30px ${BODY} !important; text-transform: uppercase; color: ${INK} !important; background: ${CYAN}; ${slab(9)} }
.pp-fl-tags-container .pp-fl-tag-button { ${lane} height: 40px !important; margin: 5px 0 9px; padding: 0 26px !important; font-size: 16px !important; font-weight: 700 !important; }
${CHIPS.map((f, i) => { const q = `.pp-fl-tags-container div:nth-child(6n + ${i + 1}) > .pp-fl-tag > .pp-fl-tag-button`; return `${q} { clip-path: polygon(${f}); }
${q}:hover { color: ${INK} !important; background: ${CYAN} !important; }`; }).join('\n')}
.pp-fl-tags-container .pp-fl-tag > .pp-fl-tag-button:hover { color: ${INK} !important; background: ${PINK} !important; translate: 0 -3px; }
.pp-fl-modal .pp-fl-tags-container div > .pp-fl-tag > .pp-fl-tag-button[class*="_tagSelected_"] { color: ${INK} !important; background: ${ACID} !important; border: 0 !important; }
.pp-fl-tags-container [class*="_navigationButton_"], .pp-fl-tags-container .pp-fl-tags-expand, .pp-fl-tags-expand { ${KEY(PINK, INK)} width: 34px !important; height: 34px !important; ${slab(8)} }

@keyframes ap-bang { 0% { transform: scale(.2) rotate(-16deg); } 60% { transform: scale(1.06) rotate(4deg); } 100% { transform: none; } }
@keyframes ap-drop { from { opacity: 0; translate: 14px -16px; } }
`;

  /* ---------- шапка сайта: те же рубленые плашки ---------- */
  const BAR = `
/* Шапка сайта */
.pp-top-bar { background: ${INK} !important; border-bottom: 4px solid ${BONE} !important; }
.pp-top-bar-tabs { gap: 4px !important; }
.pp-top-bar-tabs a { padding: 8px 18px !important; font-size: 17px !important; font-weight: 900 !important; text-transform: uppercase; border-radius: 0 !important; ${slab(9)} }
.pp-top-bar-tabs a:hover { color: ${INK} !important; background: ${PINK} !important; }
.pp-top-bar-search { background: ${COAL} !important; border: 0 !important; ${slab(10)} }
.pp-top-bar-filter-button button { background: ${COAL} !important; border: 0 !important; }
.pp-top-bar-create-char { padding: 0 20px !important; color: ${INK} !important; background: ${ACID} !important; border: 0 !important; ${slab(11)} }
.pp-top-bar-create-char * { font-weight: 900 !important; color: ${INK} !important; }
.pp-top-bar-create-char:hover { background: ${CYAN} !important; }
/* Колокольчик: косая плашка в пару к «Create», цифра ярлычком над углом */
.pp-top-bar-notifications-button { z-index: 0; width: 54px !important; height: 34px !important; padding: 0 !important; background: none !important; border: 0 !important; border-radius: 0 !important; }
.pp-top-bar-notifications-button::before { content: ""; position: absolute; z-index: -1; inset: 0; background: ${CYAN}; ${slab(11)} transition: background .1s; }
.pp-top-bar-notifications-button .pp-top-bar-notifications-icon { width: 22px !important; height: 22px !important; color: ${INK} !important; transform-origin: 50% 10%; }
.pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -5px !important; right: -5px !important; min-width: 26px !important; height: 20px !important; padding: 0 7px !important; font: 400 12px/20px ${TECH} !important; color: ${INK} !important; background: ${PINK} !important; border-radius: 0 !important; ${slab(5)} }
.pp-top-bar-notifications-button:hover::before { background: ${ACID}; }
.pp-top-bar-notifications-button:hover .pp-top-bar-notifications-icon { animation: ap-bell .45s ease-in-out; }
.pp-top-bar-notifications-button:focus-visible { outline: 3px solid ${ACID} !important; outline-offset: 3px; }
/* Шапка телефона ниже: кнопка целиком внутри неё */
.pp-top-header .pp-top-bar-notifications-button { width: 48px !important; height: 30px !important; min-height: 0 !important; margin: 5px 0 !important; }
.pp-top-header .pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -4px !important; right: -2px !important; min-width: 22px !important; height: 16px !important; font-size: 11px !important; line-height: 16px !important; }
@keyframes ap-bell { 20%, 60% { transform: rotate(16deg); } 40%, 80% { transform: rotate(-16deg); } }
.pp-top-bar-app-menu .chakra-avatar, .pp-top-bar-app-menu img { border-radius: 0 !important; }
`;

  /* ---------- сцена ---------- */
  const css = JPSkin.skin({ page: `linear-gradient(115deg, transparent 0 8%, #7a4dff24 8% 17%, transparent 17% 58%, #7a4dff1f 58% 71%, transparent 71%), ${dots('#ffffff0d', 9)}, linear-gradient(${INK}, #1a1a3a)`, font: BODY, head: BODY, bg: COAL, pop: COAL, ink: BONE, line: '#5a5b68', mark: PINK, markInk: INK, edge: `2px solid ${BONE}`, r: '0', shade: '0 16px 40px #000000a6', dim: '#0009', cols: 4, gap: '30px' }) + `

.pp-page-background { filter: none !important; }

/* Блок профиля: фона сайта нет, из его частей видны подписчики, Follow и Options */
.profile-uc-background-flex { padding: 0 !important; overflow: visible !important; background: none !important; border: 0 !important; box-shadow: none !important; backdrop-filter: none !important; }
.pp-uc-background::before, .pp-uc-background::after, .pp-uc-avatar-container, .profile-info-stack-inner-flex, .profile-badges, .pp-uc-member-since { display: none !important; }
.profile-info-wrapper-box { padding: 0 !important; overflow: visible !important; }
.profile-info-stack { --u: 7px; position: relative; display: block !important; width: ${u(100)}; margin: 0 auto !important; }
.profile-info-stack .profile-info-hstack { position: absolute !important; z-index: 5; ${at(77.6, 12.6, 14, 3)} display: block !important; margin: 0 !important; padding: 0 !important; }
.profile-info-stack-inner { display: block !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; }
.pp-uc-followers-count { display: block !important; margin: 0 !important; font-size: 15px !important; line-height: ${u(3)} !important; white-space: nowrap; }
.pp-uc-followers-count, .pp-uc-followers-count * { color: ${BONE} !important; }
.pp-uc-followers-count span:first-child { font-family: ${TECH} !important; font-size: 19px; }
.profile-about-me ~ div { position: absolute !important; z-index: 6; margin: 0 !important; background: none !important; }
.profile-about-me ~ div > div { position: static !important; display: block !important; margin: 0 !important; }
.pp-uc-follow-flex { position: absolute !important; }
.pp-uc-follow-button, .profile-info-stack-inner > [class*="_btnPrimary_"] { box-sizing: border-box; width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; font: 900 22px/1 ${BODY} !important; letter-spacing: 0 !important; text-transform: uppercase; color: ${INK} !important; text-shadow: none !important; background: ${ACID} !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; transition: background .12s !important; }
.pp-uc-follow-button:hover, .profile-info-stack-inner > [class*="_btnPrimary_"]:hover { background: ${CYAN} !important; }
/* После подписки кнопка фиолетовая */
.pp-uc-follow-button[data-following="true"] { color: ${BONE} !important; background: ${VIO} !important; }
/* На своей странице вместо Follow стоит Edit profile */
.profile-info-stack-inner > [class*="_btnPrimary_"] { position: absolute !important; font-size: 18px !important; }
.pp-uc-options-menu { position: absolute !important; display: flex !important; justify-content: center; box-sizing: border-box; min-width: 0 !important; min-height: 0 !important; padding: 0 8px !important; font-size: 15px !important; color: ${BONE} !important; background: ${INK} !important; border: 0 !important; border-radius: 0 !important; }
.pp-uc-options-menu:hover { color: ${INK} !important; background: ${BONE} !important; }

.profile-about-me { width: 100% !important; overflow: visible !important; }
.bio-banner { max-width: none; padding: 0; overflow: visible; color: ${BONE}; font: 400 16px/1.45 ${BODY}; background: none; border: 0; border-radius: 0; box-shadow: none; }
.profile-about-me .bio-banner :is(h2, h3, p) { margin: 0; color: inherit; }
.profile-about-me .bio-banner a { color: inherit; text-decoration: none; }
.ap-stage { position: relative; height: ${u(50)}; }
/* Цветное поле от края до края, внизу оно уходит в темноту */
.ap-stage::before { content: ""; position: absolute; z-index: 0; left: -200vw; right: -200vw; top: ${u(-20)}; bottom: ${u(-3)}; background: ${dots(INK + '40', 10)}, linear-gradient(104deg, transparent 0 47%, #ffffff24 47% 52%, transparent 52% 54%, #ffffff17 54% 55.5%, transparent 55.5%), linear-gradient(#15151b00 58%, #171536c4 90%, #171536), linear-gradient(97deg, ${RED} calc(200vw + var(--u) * 6), #ff2470 calc(200vw + var(--u) * 26), #d31fc0 calc(200vw + var(--u) * 48), #7a2fe0 calc(200vw + var(--u) * 74), #4a2bb8 calc(200vw + var(--u) * 106)); clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }

/* Портрет: лаймовый взрыв, голубая тень и картинка в осколке */
.ap-hero { position: absolute; z-index: 3; ${at(44, 0, 30, 50)} }
.ap-hero::before, .ap-hero::after { content: ""; position: absolute; clip-path: ${SHARD}; }
.ap-hero::before { inset: ${u(-1.6)} ${u(-1.4)}; background: ${ACID}; animation: ap-snap 4s steps(1) infinite; }
.ap-hero::after { z-index: 1; inset: 0; background: ${CYAN}; transform: translate(${u(-0.9)}, ${u(0.5)}); }
.profile-about-me .ap-hero img { position: absolute; z-index: 2; left: 0; top: 0; display: block; width: 100%; max-width: none; height: 100%; object-fit: cover; object-position: 60% 0; border-radius: 0; clip-path: ${SHARD}; animation: ap-show 24s linear infinite; }
.profile-about-me .ap-hero img:nth-child(n + 2) { opacity: 0; }
${[2, 3, 4, 5, 6].map(i => `.profile-about-me .ap-hero img:nth-child(${i}), .ap-cast .bio-pick:nth-child(${i}) img, .ap-cast .bio-pick:nth-child(${i})::after { animation-delay: ${(i - 1) * 4 - 24}s; }`).join('\n')}

/* Меню веером: правый край плашек прямой и стоит вплотную к клину, слева зигзаг */
.ap-menu { position: absolute; z-index: 2; ${at(0, 4, 46, 46)} }
.ap-item summary { position: absolute; box-sizing: border-box; ${FAT} color: ${BONE}; }
.ap-menu::before { content: ""; position: absolute; z-index: -1; background: ${BONE}; clip-path: ${shape(seam(0, 0, 21.3), seam(4, 0, 21.3))}; }
.ap-item summary::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, ${INK} 71%, transparent 104%), ${dots('#6a6b7d', 6)}, ${INK}; }
.ap-item summary span { position: absolute; white-space: nowrap; transform-origin: 100% 50%; }
${FAN}
${[0, 1, 2, 3].map(i => `.ap-item:nth-child(${i + 1}) summary { clip-path: ${plank(i, -1)}; }
.ap-item:nth-child(${i + 1}) summary::before { clip-path: ${plank(i, 1)}; }
.ap-item:nth-child(${i + 1}) summary span { transform: skewY(${+(Math.atan((TILT[i] + TILT[i + 1]) / 2) * 180 / Math.PI).toFixed(1)}deg) scaleY(1.25); }`).join('\n')}
.ap-item summary:hover, .ap-item[open] summary { color: ${INK}; }
.ap-item summary:hover::before { background: ${CYAN}; }
.ap-item[open] summary { pointer-events: none; }
.ap-item[open] summary::before { background: linear-gradient(90deg, transparent 93.8%, ${CYAN} 93.8%), linear-gradient(105deg, ${CYAN} 27%, transparent 27.2%), ${ACID}; }
.ap-page h3 { position: absolute; overflow: hidden; background: linear-gradient(90deg, transparent 70%, ${BONE} 86%), ${dots('#00000024', 8)}, ${BONE}; clip-path: polygon(0 0, 100% 50%, 0 100%); animation: ap-wedge .22s cubic-bezier(.2, 1.4, .5, 1); transform-origin: 0 50%; }
.profile-about-me .ap-page h3 { color: ${INK}; }
.ap-page h3 span { position: absolute; top: 50%; ${FAT} letter-spacing: -.03em; white-space: nowrap; transform-origin: 0 50%; }
.ap-talk { position: absolute; z-index: 4; left: ${u(16)}; top: ${u(32.4)}; box-sizing: border-box; width: ${u(31)}; min-height: ${u(11)}; padding: ${u(2)} ${u(3.4)} ${u(2)} ${u(2.4)}; font-size: 17px; animation: ap-talk .24s cubic-bezier(.2, 1.8, .5, 1); }
.ap-talk::before, .ap-talk::after { content: ""; position: absolute; z-index: -2; inset: 0 ${u(-3.4)} 0 0; background: ${BONE}; clip-path: polygon(0 6%, 100% 0, 100% 100%, 3% 93%); }
.ap-talk::after { z-index: -1; inset: 4px ${u(-3.4)} 4px 4px; background: ${INK}; }

/* Карточка персонажа справа */
.ap-card { position: absolute; z-index: 2; ${at(71, 0, 29, 50)} }
.ap-card::before { content: ""; position: absolute; z-index: -1; left: 0; right: 0; top: ${u(-12)}; bottom: ${u(-3)}; background: ${COAL}; clip-path: polygon(28% 0, 100% 0, 72% 100%, 0 100%); }
.profile-about-me .ap-card h2 { position: absolute; left: ${u(7.4)}; top: ${u(2.4)}; width: ${u(14.6)}; max-height: ${u(9.6)}; overflow: hidden; font: 900 ${u(4.3)}/${u(4.8)} ${BODY}; letter-spacing: -.02em; text-transform: uppercase; overflow-wrap: anywhere; color: ${INK}; transform: skewX(-8deg); }
.ap-card h2 span { padding: 0 ${u(.8)}; background: ${BONE}; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
/* Полоски и ссылки наклонены так же, как лента ботов */
.profile-about-me .bio-banner .ap-stats { position: absolute; ${at(5.7, 16.6, 14.3, 11.4)} display: grid; gap: ${u(0.6)}; margin: 0; padding: 0; transform: skewX(-8deg); transform-origin: 0 0; }
.profile-about-me .ap-stats li { display: grid; grid-template-columns: ${u(4.8)} 1fr ${u(2)}; align-items: center; gap: ${u(0.7)}; margin: 0; padding: 0 ${u(0.8)}; font-size: max(12px, ${u(1.15)}); font-weight: 600; line-height: 1.1; background: ${INK}; }
.ap-stats em { font: 400 .92em/1 ${TECH}; text-align: right; }
.ap-bar { display: block; height: ${u(0.9)}; background: #4a4b57; }
.ap-bar b { display: block; height: 100%; background: ${PINK}; transform-origin: 0 50%; animation: ap-fill .7s cubic-bezier(.2, .9, .3, 1); }
.ap-stats li:nth-child(2) b b { background: ${ACID}; }
.ap-stats li:nth-child(3) b b { background: ${CYAN}; }
/* Кнопки ссылок: цветной край под курсором заливает всю кнопку */
.ap-links { position: absolute; ${at(4.6, 29.4, 13.7, 17.6)} display: grid; gap: ${u(0.7)}; transform: skewX(-8deg); transform-origin: 0 0; }
.ap-links a { position: relative; z-index: 0; display: grid; align-content: center; padding: 0 ${u(3.6)} 0 ${u(1.6)}; overflow: hidden; line-height: 1.12; background: ${INK}; transition: translate .16s cubic-bezier(.2, 2, .5, 1), color .1s; }
.ap-links a::before { content: ""; position: absolute; z-index: -1; inset: 0; background: ${PINK}; transform: scaleX(.05); transform-origin: 0 50%; transition: transform .2s cubic-bezier(.3, 1, .4, 1); }
.ap-links a:nth-child(2)::before { background: ${ACID}; }
.ap-links a:nth-child(3)::before { background: ${CYAN}; }
.ap-links a::after { content: ""; position: absolute; right: ${u(.9)}; top: 32%; width: ${u(2.5)}; height: 36%; background: currentColor; clip-path: ${CHEV}; transform: scaleX(-1); transition: translate .16s; }
.ap-links b { ${FAT} font-size: max(15px, ${u(1.7)}); }
.ap-links span { font-size: max(11px, ${u(1.02)}); opacity: .82; }
.profile-about-me .ap-links a:hover { color: ${INK}; translate: ${u(.5)} 0; }
.ap-links a:hover::before { transform: none; }
.ap-links a:hover::after { translate: ${u(.4)} 0; }

/* Лента ботов у правого края. Горит тот, чья очередь, вместе с портретом в центре */
.ap-cast { position: absolute; z-index: 4; ${at(94.3, -4, 9.2, 57)} box-sizing: border-box; display: grid; grid-template-rows: repeat(6, minmax(0, 1fr)); gap: ${u(.5)}; padding: ${u(4.2)} ${u(.5)} ${u(.6)}; background: #0c0c11; transform: skewX(-8deg); transform-origin: 0 ${u(4)}; }
.ap-cast .bio-pick { position: relative; display: block; overflow: hidden; background: ${INK}; }
.profile-about-me .ap-cast img { position: absolute; left: -12%; top: 0; width: 124%; max-width: none; height: 100%; object-fit: cover; object-position: 50% 8%; border-radius: 0; transform: skewX(8deg); filter: grayscale(.65) brightness(.52); animation: ap-lit 24s linear infinite; }
.ap-cast .bio-pick::before { content: ""; position: absolute; z-index: 2; right: 0; top: 0; width: 34%; height: 5px; background: ${PINK}; }
.ap-cast .bio-pick::after { content: ""; position: absolute; z-index: 3; inset: 0; background: linear-gradient(100deg, ${PINK}, ${CYAN}); clip-path: polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 4px 4px, 4px calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 4px, 4px 4px); opacity: 0; pointer-events: none; animation: ap-on 24s linear infinite; }
.profile-about-me .ap-cast .bio-pick:first-child img { filter: none; }
.ap-cast .bio-pick:first-child::after { opacity: 1; }
.ap-cast span { position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; display: block; padding: 16px 8px 6px 9px; background: linear-gradient(transparent, #0c0c11 62%); }
.ap-cast b { display: block; overflow: hidden; ${FAT} font-size: max(12px, ${u(1.05)}); line-height: 1.15; white-space: nowrap; text-overflow: ellipsis; }
.ap-cast small { display: block; font: 400 10px/1.2 ${TECH}; color: #c9c5bd; }
/* Портрет под курсором: его картинка встаёт в большую рамку, таймер смены не сбивается */
.profile-about-me:has(.ap-cast .bio-pick:hover) .ap-hero img { opacity: 0 !important; }
${[1, 2, 3, 4, 5, 6].map(i => `.profile-about-me:has(.ap-cast .bio-pick:nth-child(${i}):hover) .ap-hero img:nth-child(${i})`).join(', ')} { opacity: 1 !important; filter: none !important; transform: none !important; }
.profile-about-me .ap-cast:has(.bio-pick:hover) .bio-pick:not(:hover) img { filter: grayscale(.65) brightness(.52) !important; }
.ap-cast:has(.bio-pick:hover) .bio-pick:not(:hover)::after { opacity: 0 !important; }
.profile-about-me .ap-cast .bio-pick:hover img { filter: none !important; }
.ap-cast .bio-pick:hover::after { opacity: 1 !important; background: ${ACID}; }

/* Движение: рывками, как в комиксе */
@keyframes ap-snap { 0%, 100% { transform: none; } 34% { transform: rotate(2.5deg) scale(1.02, .99); } 67% { transform: rotate(-2deg) scale(.99, 1.03); } }
@keyframes ap-show { 0% { opacity: 1; filter: brightness(2.4) saturate(0); transform: translateX(3%); } .7% { filter: brightness(1.3); transform: translateX(-1.5%); } 1.4%, 16.66% { opacity: 1; filter: none; transform: none; } 16.67%, 100% { opacity: 0; } }
@keyframes ap-lit { 0%, 16.66% { filter: none; } 16.67%, 100% { filter: grayscale(.65) brightness(.52); } }
@keyframes ap-on { 0%, 16.66% { opacity: 1; } 16.67%, 100% { opacity: 0; } }
@keyframes ap-run { to { background-position: 84px 7px; } }
@keyframes ap-run-2 { to { background-position: 84px 4px, 84px 10px; } }
@keyframes ap-wedge { from { transform: scaleX(0); } }
@keyframes ap-talk { from { opacity: 0; transform: translateX(-24px) rotate(-3deg); } }
@keyframes ap-fill { from { transform: scaleX(0); } }

/* Вкладки, поиск и фильтры */
.pp-tabs-wrapper { gap: 6px; box-shadow: none !important; }
.pp-tabs-button { padding: 10px 28px !important; font-size: 20px !important; font-weight: 900 !important; letter-spacing: 0 !important; text-transform: uppercase !important; background: ${COAL} !important; border: 0 !important; border-radius: 0 !important; ${slab(12)} }
.pp-tabs-button[aria-selected=true] { color: ${INK} !important; background: ${PINK} !important; }
.pp-tabs-indicator { display: none !important; }

${JPSkin.pager(46, 6)}.profile-pagination-prev-hstack { filter: drop-shadow(-5px 5px 0 ${VIO}); }
.pp-pg-page-button, .pp-pg-dots { color: ${BONE} !important; background: ${COAL} !important; border-radius: 0 !important; font: 900 20px/1 ${BODY} !important; clip-path: polygon(9px 0, 100% 0, calc(100% - 9px) 100%, 0 100%); }
.pp-pg-page-button.pp-pg-page-button-active { min-width: 62px !important; height: 58px !important; color: ${INK} !important; background: ${ACID} !important; font-size: 30px !important; clip-path: polygon(7% 8%, 62% 0, 58% 12%, 100% 4%, 88% 58%, 95% 62%, 84% 100%, 34% 92%, 38% 84%, 0 96%, 10% 46%, 3% 42%); }
.pp-pg-prev-button, .pp-pg-next-button { width: 104px !important; color: ${INK} !important; background: ${PINK} !important; border-radius: 0 !important; }
.pp-pg-prev-button { clip-path: polygon(0 50%, 26% 0, 100% 10%, 90% 38%, 97% 44%, 88% 92%, 26% 100%); }
.pp-pg-next-button { clip-path: polygon(100% 50%, 74% 0, 12% 8%, 3% 56%, 10% 62%, 0 90%, 74% 100%); }
.pp-pg-prev-button svg, .pp-pg-next-button svg { display: none; }
.pp-pg-prev-button::before, .pp-pg-next-button::before { content: ""; width: 44px; height: 24px; background: currentColor; clip-path: ${CHEV}; transition: transform .16s cubic-bezier(.2, 1.7, .5, 1); }
.pp-pg-next-button::before { transform: scaleX(-1); }
@media (hover: hover) {
  .pp-pg-page-button:hover, .pp-pg-dots:hover { color: ${INK} !important; background: ${CYAN} !important; }
  .pp-pg-prev-button:hover, .pp-pg-next-button:hover { background: ${CYAN} !important; }
  .pp-pg-prev-button:hover::before { transform: translateX(-7px); }
  .pp-pg-next-button:hover::before { transform: translateX(7px) scaleX(-1); }
}

${BAR}
${WINDOWS}

${CARDS}
/* Скрипты: те же цветные пластины, что у ботов, с бегущей строкой над лицами */
.profile-public-scripts-grid { gap: 30px 26px !important; padding: 8px 0 48px; }
.profile-script-card { z-index: 0; display: flex !important; flex-direction: column; align-items: flex-start; min-height: 214px; padding: 52px 24px 30px 20px !important; background: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; transition: transform .16s cubic-bezier(.2, 2.4, .5, 1), filter .06s; }
.profile-script-card::before { content: ""; position: absolute; z-index: -1; inset: 0; clip-path: polygon(0 0, 58% 0, 62% 14px, 100% 14px, 100% calc(100% - 26px), calc(100% - 26px) 100%, 38% 100%, 34% calc(100% - 9px), 20px calc(100% - 9px), 0 calc(100% - 29px)); }
.profile-script-card::after { content: ""; position: absolute; z-index: -1; left: 0; right: 0; bottom: 84px; height: 24px; animation: ap-run 4s linear infinite; }
${TONES.map(([c, k], i) => `.profile-script-card:nth-child(5n + ${i + 1}) { color: ${k} !important; }
.profile-script-card:nth-child(5n + ${i + 1})::before { background: ${c}; }`).join('\n')}
${TAPES.map((g, i) => `.profile-script-card:nth-child(6n + ${i + 1})::after { background: ${g}; animation-duration: ${[4.4, 5.6, 7, 5, 6.4, 8][i]}s;${i === 1 ? ' animation-name: ap-run-2;' : ''}${i % 2 ? '' : ' animation-direction: reverse;'} }`).join('\n')}
.profile-script-card > span { position: absolute; left: 14px; top: 13px; padding: 0 16px !important; font: 400 13px/26px ${TECH} !important; text-transform: uppercase; color: ${BONE} !important; background: ${INK} !important; border-radius: 0 !important; ${slab(7)} }
.profile-script-card h3 { margin: 0 0 12px !important; font: 900 25px/1 ${BODY} !important; letter-spacing: -.02em !important; text-transform: uppercase; overflow-wrap: anywhere; transform: scaleY(1.22); transform-origin: 0 0; }
.profile-script-card p { margin: 0 0 40px !important; font: 400 12px/1.3 ${TECH} !important; opacity: 1; }
.profile-script-card > div:last-child { margin-top: auto; padding: 5px 20px 5px 14px; background: ${INK}; ${slab(9)} }
.profile-script-card img, .profile-script-card img ~ span { box-sizing: border-box; width: 42px !important; height: 38px !important; margin: 0 -3px 0 0 !important; border: 0 !important; border-radius: 0 !important; ${slab(8)} }
.profile-script-card img { object-fit: cover; object-position: 50% 10%; }
.profile-script-card img ~ span { font: 400 14px/38px ${TECH} !important; text-align: center; color: ${INK} !important; background: ${BONE} !important; }
@media (hover: hover) { .profile-script-card:hover { transform: translate(-5px, -5px); filter: drop-shadow(9px 9px 0 ${CYAN}); } .profile-script-card:nth-child(5n + 4):hover { filter: drop-shadow(9px 9px 0 ${PINK}); } }

/* Follow и Options над меню: белая подложка идёт вдоль края меню */
@media (min-width: 641px) {
  .ap-stage::after { content: ""; position: absolute; z-index: 1; ${at(...F3)} background: ${BONE}; clip-path: ${lean(ray(.76, -.6, TOP, 49), ray(.4, .6, LOW, 49), F3)}; }
  .profile-about-me ~ div { ${at(0, 0, 1, 1)} }
  [class*="_positioner_"]:has(.pp-uc-options-menu-list) { left: calc(${u(43)} - 34px) !important; top: max(8px, calc(${u(15.5)} - 166px)) !important; }
  .pp-uc-follow-flex { ${at(...F1)} ${tilt(F1[4])} }
  .pp-uc-follow-button { background: linear-gradient(102deg, ${ACID} 24%, transparent 24.2%), ${CYAN} !important; clip-path: ${lean(ray(.58, 1, MID), ray(.4, -1, LOW), F1)}; }
  .pp-uc-follow-button .pp-uc-follow-text { position: absolute; left: ${u(11)}; top: ${u(2.6)}; margin: 0; font: 900 ${u(5.4)}/${u(5.4)} ${BODY} !important; white-space: nowrap; transform: perspective(${u(32)}) rotateY(45deg) scaleX(1.5); transform-origin: 0 50%; }
  .profile-info-stack-inner > [class*="_btnPrimary_"] { left: ${u(-60.6)}; top: ${u(1)}; width: ${u(27)} !important; height: ${u(6.1)} !important; padding: 0 0 0 ${u(2)} !important; justify-content: flex-start !important; font-size: ${u(2.8)} !important; clip-path: polygon(0 0, 100% 40%, 100% 60%, 0 100%); ${tilt(.488)} }
  .pp-uc-options-menu { ${at(...F2)} width: ${u(F2[2])} !important; height: ${u(F2[3])} !important; justify-content: flex-start; padding: ${u(.7)} 0 0 ${u(12)} !important; gap: ${u(.5)} !important; font: 900 ${u(2.1)}/1 ${BODY} !important; text-transform: uppercase; clip-path: ${lean(ray(.76, 1, TOP), ray(.58, -1, MID), F2)}; ${tilt(F2[4])} }
  .pp-uc-follow-button[data-following="true"] { background: linear-gradient(102deg, ${ACID} 24%, transparent 24.2%), ${VIO} !important; }
  .pp-uc-follow-button:hover { color: ${INK} !important; background: ${BONE} !important; }
  .pp-uc-options-menu:hover { background: ${ACID} !important; }
}
/* Компьютер: сцена помещается в экран целиком */
@media (min-width: 1025px) { .profile-info-stack { --u: clamp(9px, min((100vw - 112px) / 100, (100vh - 96px) / 52), 19px); } }
@media (min-width: 641px) and (max-width: 1024px) {
  .profile-info-stack { --u: calc((100vw - 112px) / 100); }
  .pp-cc-list-container { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) !important; }
}
/* Небольшой планшет: карточка персонажа уходит под сцену в две колонки */
@media (min-width: 641px) and (max-width: 900px) {
  .profile-info-stack { --u: calc((100vw - 112px) / 75); width: 100%; }
  .ap-stage { height: calc(var(--u) * 50 + 200px); }
  .ap-card { left: 0; top: ${u(51.5)}; width: 100%; height: 180px; }
  .ap-card::before { top: 0; bottom: 0; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 26px), calc(100% - 26px) 100%, 0 100%); }
  .profile-about-me .ap-card h2 { left: 16px; top: 16px; width: auto; max-width: 30%; max-height: 46px; font-size: 26px; line-height: 46px; transform: none; }
  .profile-about-me .bio-banner .ap-stats { left: 16px; top: 76px; width: calc(50% - 24px); height: 88px; gap: 5px; transform: none; }
  .profile-about-me .ap-stats li { grid-template-columns: 64px 1fr 26px; gap: 8px; padding: 0 10px; }
  .ap-bar { height: 8px; }
  .ap-links { left: calc(50% + 8px); top: 16px; width: calc(50% - 24px); height: 148px; gap: 6px; transform: none; }
  .ap-links a { padding: 0 48px 0 28px; }
  .ap-cast { left: ${u(72)}; height: ${u(54.6)}; }
  .profile-info-stack .profile-info-hstack { left: auto; right: calc(50% + 12px); top: calc(var(--u) * 51.5 + 16px); width: auto; height: 46px; }
  .pp-uc-followers-count { line-height: 46px !important; }
}
/* Телефон: портрет сверху, под ним Follow, меню лестницей полос и карточка персонажа */
@media (max-width: 640px) {
  .profile-info-stack { --u: calc((100vw - 32px) / 100); }
  .ap-stage { height: auto; padding-top: ${u(150)}; padding-bottom: 26px; }
  .ap-stage::before { background: ${dots(INK + '40', 10)}, linear-gradient(104deg, transparent 0 47%, #ffffff24 47% 62%, transparent 62%), linear-gradient(170deg, ${RED} ${u(20)}, #ff2470 ${u(62)}, #d31fc0 ${u(105)}, ${VIO} ${u(155)}, #2f3aa8 ${u(215)}, #16264f ${u(290)}, ${INK}); }
  .ap-hero { ${at(1, 11, 82, 116)} }
  .ap-cast { ${at(82, 6, 24, 122)} grid-template-rows: repeat(6, minmax(0, 1fr)); gap: 5px; padding: 5px; transform-origin: 0 0; }
  .ap-cast span { padding: 12px 6px 4px 7px; }
  .ap-cast small { display: none; }
  .ap-card, .ap-menu { position: relative; left: auto; top: auto; width: 100%; height: auto; }
  .ap-card { position: static; }
  .ap-card::before { display: none; }
  .profile-about-me .ap-card h2 { z-index: 5; left: 4px; top: ${u(3)}; width: ${u(74)}; max-height: 96px; font-size: 38px; line-height: 48px; }
  .ap-card h2 span { padding: 2px 12px; }
  .profile-info-stack .profile-info-hstack { left: 0; top: ${u(118)}; width: auto; height: 34px; }
  .pp-uc-followers-count { padding: 0 14px !important; line-height: 34px !important; background: ${INK}; }
  .profile-about-me ~ div { left: 0; top: ${u(131)}; width: 100%; height: 48px; }
  .pp-uc-follow-flex { left: 0; top: 0; width: 62% !important; height: 100%; }
  .pp-uc-follow-button, .profile-info-stack-inner > [class*="_btnPrimary_"] { clip-path: polygon(0 0, 92% 10%, 89% 42%, 100% 48%, 95% 90%, 0 100%, 5% 60%, 1% 52%); }
  .pp-uc-options-menu { clip-path: polygon(0 10%, 100% 0, 97% 44%, 100% 52%, 96% 100%, 4% 90%, 8% 56%, 2% 48%); }
  [class*="_positioner_"]:has(.pp-uc-options-menu-list) { left: auto !important; right: 0 !important; top: -322px !important; }
  .pp-uc-options-menu-list { transform-origin: 100% 100%; }
  .pp-uc-options-menu { right: 0; top: 0; width: 36% !important; height: 100% !important; }
  .profile-info-stack-inner > [class*="_btnPrimary_"] { left: 0; top: ${u(13)}; width: ${u(62)} !important; height: 48px !important; }
  .ap-menu { display: grid; gap: ${u(3.4)}; }
  .ap-menu::before, .ap-page h3 { display: none; }
  .ap-item:nth-child(n) summary { position: relative; left: -16px; top: 0; display: block; width: calc(100% + 32px); height: ${u(15)}; color: ${BONE}; background: radial-gradient(circle, ${BONE}b3 1.4px, transparent 1.9px) 0 50% / 10px 10px repeat-x; clip-path: none; pointer-events: auto; }
  .ap-item:nth-child(n) summary::before { right: auto; clip-path: none; }
  .ap-item summary::before { background: radial-gradient(circle at 38px 50%, transparent 7px, #5a5b68 7.5px 9px, transparent 9.5px 14px, #5a5b68 14.5px 17px, transparent 17.5px), ${INK}; }
  .ap-item:nth-child(n) summary span { right: auto; top: 0; padding-right: ${u(23)}; font-size: ${u(7.4)}; line-height: ${u(15)}; text-align: right; transform: none; }
  .ap-item summary span::after { content: ""; position: absolute; right: ${u(6.6)}; top: 24%; width: ${u(14)}; height: 52%; background: currentColor; clip-path: ${CHEV}; }
  .ap-item summary::after { position: absolute; top: ${u(-.5)}; width: ${u(16)}; height: ${u(16)}; font: 900 ${u(5.4)}/${u(16)} ${BODY}; text-align: center; color: ${INK}; background: ${BONE}; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
${[88, 80, 72, 64].map((w, i) => `  .ap-item:nth-child(${i + 1}) summary::before, .ap-item:nth-child(${i + 1}) summary span { left: 0; box-sizing: border-box; width: calc(16px + ${u(w)}); }
  .ap-item:nth-child(${i + 1}) summary::after { content: "0${i + 1}"; left: calc(16px + ${u(w - 8)}); }`).join('\n')}
  .ap-item:nth-child(4) summary::before { background: ${INK}; }
  .ap-item:nth-child(n)[open] summary { color: ${INK}; }
  .ap-item:nth-child(n)[open] summary::before { background: ${ACID}; }
  .ap-item[open] summary::after { background: ${CYAN}; }
  .ap-talk { position: relative; left: auto; top: auto; width: 100%; min-height: 96px; margin-top: ${u(3)}; padding: 24px 40px 26px 24px; }
  .ap-talk::before, .ap-talk::after { right: 0; clip-path: polygon(0 6%, 91% 0, 93% 30%, 100% 24%, 95% 58%, 97% 100%, 3% 93%); }
  .ap-talk::after { right: 4px; }
  .profile-about-me .bio-banner .ap-stats { position: relative; left: auto; top: auto; width: 100%; height: auto; margin-top: 22px; gap: 6px; transform: none; }
  .profile-about-me .ap-stats li { grid-template-columns: 84px 1fr 32px; gap: 12px; padding: 0 14px; font-size: 17px; line-height: 40px; }
  .ap-bar { height: 10px; }
  .ap-links { position: static; width: 100%; height: auto; margin-top: 14px; gap: 6px; transform: none; }
  .ap-links a { min-height: 58px; padding: 0 56px 0 28px; }
  .ap-links a::after { right: 16px; width: 34px; }
  .ap-links b { font-size: 20px; }
  .ap-links span { font-size: 14px; }
  .pp-tabs-button { padding: 10px 20px !important; }
  .pp-pg-prev-button, .pp-pg-next-button { width: 70px !important; }
${mug(132, 160, 8)}
  ${NI} .pp-top-bar-notifications-item-content-wrapper { padding: 26px 26px 24px 0 !important; }
  .pp-top-bar-notifications-popover .pp-top-bar-notifications-list { max-height: calc(100vh - 320px) !important; }
  .pp-fl-modal { width: calc(100% - 30px) !important; }
  .pp-fl-modal .pp-fl-modal-header { font-size: 50px !important; }
  .pp-cc-list-container { grid-template-columns: minmax(0, 1fr) !important; gap: 34px !important; padding: 12px 6px 40px; }
}
@media (prefers-reduced-motion: reduce) { .ap-hero::before, .profile-character-card-avatar-aspect-ratio::before, .profile-about-me .ap-hero img, .profile-about-me .ap-cast img, .ap-cast .bio-pick::after, .ap-page h3, .ap-talk, .ap-bar b, .pp-top-bar-app-menu-list, .pp-uc-options-menu-list, .react-select__menu, .pp-top-bar-notifications-popover, .pp-fl-modal { animation: none; } }`;
  const thumb = `<svg viewBox="0 0 160 116" aria-hidden="true"><rect width="160" height="116" style="fill:${INK}"/><rect width="160" height="72" style="fill:${RED}"/><path d="M118 0h42v72h-52z" style="fill:${COAL}"/><path d="M0 14l30 5v8L0 24zM0 26l30 2.500v8L0 36zM0 38l30-.5v8L0 48zM0 50l30-3.500v8L0 61z" style="fill:${INK}"/><path d="M0 14l30 5v8L0 24zM32 10l40 23v5L33 60z" style="fill:${BONE}"/><path d="M36 20l8 4v24l-8 4zM47 26l6 3v14l-6 3zM56 31l5 2v6l-5 2z" style="fill:${INK}"/><path d="M69 14l9-5 2-9 5 7 15-3 8-4-2 8 6 6-4 18 3 16-2 21-10-2-6 5-20-2-6-13-4-8 7-14z" style="fill:${PINK}"/><path d="M73 17l9-5 3-5 4 4 14-3 3 14-3 14 2 28H76l1-24z" style="fill:${CYAN}"/><path d="M79 66q0-20 12-20t12 20z" style="fill:${INK}"/><circle cx="91" cy="35" r="9" style="fill:#ffe3d3"/><path d="M81 37q-2-14 10-14t10 14q-4-7-10-7t-10 7z" style="fill:${INK}"/><rect x="122" y="7" width="30" height="8" style="fill:${BONE}"/><path d="M119 22h34v4h-34zM119 29h26v4h-26zM119 36h20v4h-20z" style="fill:${RED}"/><path d="M118 58h36l-3 8h-36z" style="fill:${ACID}"/>${[RED, ACID, VIO, CYAN].map((c, i) => `<path d="M${6 + i * 38} 80h27l3 3h4v33h-34z" style="fill:${c}"/><path d="M${9 + i * 38} 84h22l3 3v18l-25 5z" style="fill:${COAL}"/>`).join('')}</svg>`;
  window.JPPunk = { name: 'Anime-punk', about: 'Экран выбора персонажа: меню веером, портрет в осколке, боты как игровые карточки', thumb, html, css, theme: { bg: INK, panel: COAL, text: BONE, accent: PINK, line: '#5a5b68', font: 'Roboto Condensed', radius: 0, pad: 0, gap: 0, width: 1400, image: '', cards: false, cols: 12, rowh: 0, full: true } };
})();
