/* Готовый профиль «Hypercute»: портрет в круге, вокруг него мягкие блобы, на телефоне они становятся брелоками.
   Все размеры композиции считаются в --u: сотая доля её ширины. Меняется --u, и всё вокруг растёт вместе */
(function () {
  const f2 = n => +n.toFixed(2), u = n => `calc(var(--u) * ${f2(n)})`;
  /* Мягкая фигура: натянутая на круги [x, y, r] плёнка. Возвращает рамку и вырез в процентах */
  const film = (L, n = 36) => {
    const P = L.flatMap(([x, y, r]) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const side = Q => { const H = []; Q.forEach(p => { while (H.length > 1) { const a = H[H.length - 2], b = H[H.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-6) break; H.pop(); } H.push(p); }); return H.slice(0, -1); };
    const H = side(P).concat(side(P.slice().reverse())), X = H.map(p => p[0]), Y = H.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y;
    return { x, y, w, h, clip: (B = { x, y, w, h }) => H.map(p => `${f2((p[0] - B.x) / B.w * 100)}% ${f2((p[1] - B.y) / B.h * 100)}%`) };
  };
  const at = (x, y, w, h) => `left: ${u(x)}; top: ${u(y)}; width: ${u(w)}; height: ${u(h)};`;
  const FACE = [63.5, 51.2, 35.7];
  /* Лепесток: голова [x, y, r], хвост уходит под портрет; t — сдвиг надписи от середины головы */
  const PSHADOW = (t, a) => `drop-shadow(5px 12px 13px ${fade(t.glow, a)})`;
  const petal = (n, T, [x, y, r], t) => {
    const dx = FACE[0] - x, dy = FACE[1] - y, d = Math.hypot(dx, dy), k = 26 / d, B = film([[x, y, r], [x + dx * k, y + dy * k, 5]]);
    return `.hc-p${n} { ${at(B.x, B.y, B.w, B.h)} color: ${T.deep}; filter: ${PSHADOW(T, .48)}; animation-name: hc-hop${n}; transform-origin: ${u(FACE[0] - B.x)} ${u(FACE[1] - B.y)}; }
.hc-p${n}::before { background: ${flesh(T, x - B.x, y - B.y, r)}; clip-path: polygon(${B.clip().join(', ')}); }
.hc-p${n} .hc-kao { background: ${BLUSH(T)}; }
.hc-fact:hover .hc-p${n} { filter: ${PSHADOW(T, .66)} brightness(1.04); }
@keyframes hc-hop${n} { 0%, 100% { transform: rotate(-2deg); } 22% { transform: rotate(2.5deg); } 44% { transform: rotate(-1deg); } 50% { transform: translate(${u(dx / d)}, ${u(dy / d)}) scale(1.03, .97); } 58% { transform: translate(${u(-dx / d * 3)}, ${u(-dy / d * 3)}) scale(.98, 1.03); } 66% { transform: translate(0, 0) scale(1.02, .98); } 72% { transform: rotate(0deg); } 86% { transform: rotate(2deg); } }
.hc-p${n} span { left: ${u(x + t[0] - B.x)}; top: ${u(y + t[1] - B.y)}; }`;
  };
  const INFO = film([[15.8, 82.7, 15.6], [25.6, 83.6, 15.4], [38, 71, 4]]), DROP = film([[13, 24, 13], [13, 3.5, 3]]);
  const ink = '#3d3459', BLUSH = t => ['0', '100%'].map(x => `radial-gradient(closest-side, ${blend(t.core, '#f0715f', .45)}, transparent) ${x} 78% / 15px 11px no-repeat`).join(', ');
  /* Объём с подповерхностным светом. Ядро насыщенное и лежит глубоко, край тонкий и светлый, снизу справа свет выходит наружу.
     cx, cy, r: круг, по которому лепится объём */
  const flesh = (t, cx, cy, r, k = 1) => { const p = (a, b) => `${u(cx + r * a)} ${u(cy + r * b * k)}`, e = (a, b = a) => k === 1 ? `circle ${u(r * a)}` : `${u(r * a)} ${u(r * b * k)}`; return `radial-gradient(${e(.3, .24)} at ${p(-.42, -.58)}, #ffffffd9, #ffffff59 45%, transparent), radial-gradient(${e(1.05)} at ${p(-.16, -1.02)}, #ffffffc7, #ffffff4d 50%, transparent), radial-gradient(${e(1.16)} at ${p(-.17, -.2)}, transparent 72%, ${t.rim} 101%), radial-gradient(${e(.86)} at ${p(.06, .26)}, ${t.core}, transparent), radial-gradient(${e(1)} at ${p(0, 0)}, ${t.mid} 45%, ${t.edge} 92%)`; };
  /* Цвета пишутся готовыми значениями, без переменных: сайт и экспорт принимают их одинаково */
  const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), fade = (c, a) => `rgba(${hex(c).join(', ')}, ${a})`, blend = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v * k + hex(b)[i] * (1 - k)).toString(16).padStart(2, '0')).join('');
  const tone = (core, mid, edge, rim, deep, glow) => ({ core, mid, edge, rim, deep, glow });
  const TONE = {
    /* Персик, песок, шалфей, голубой, василёк и сиреневый: приглушённые, свет внутри тёплый */
    rose: tone('#d999c9', '#e8bcdc', '#efc6d4', '#fdeef4', '#521d47', '#cf8fc4'), sun: tone('#f99c80', '#fbbd9f', '#f9d0a6', '#fff3e0', '#5f230d', '#f2946f'), sky: tone('#8ba5de', '#a8c1e8', '#93cde2', '#e6f7f4', '#1a2759', '#7896d7'), honey: tone('#f7c68f', '#fbdcb6', '#f5dfb9', '#fffaec', '#553210', '#eab27c'), mint: tone('#b3ccb8', '#d2dcc9', '#cfe3d6', '#fafcf0', '#29402f', '#9dbba4'),
    /* Тихие тона для кнопок сайта, мелких тегов и мест, где много текста */
    milk: tone('#ece2f3', '#faf5f8', '#fdf4f2', '#ffffff', ink, '#b3a0cc'), petal: tone('#f0c9e2', '#f7deed', '#fae5ea', '#ffffff', '#4f2045', '#d6a0c8'), drop: tone('#bdd6ee', '#d9e7f5', '#d8eff3', '#ffffff', '#1f3059', '#94b8dc'), wax: tone('#fad9b0', '#fce9cf', '#fbecd6', '#ffffff', '#553413', '#ecbd8c'), plum: tone('#cbc6ea', '#dfdcf3', '#ebdff0', '#ffffff', '#32305f', '#a3a2d6')
  };
  /* То же для фигур со скруглением: край лепят внутренние тени */
  const plump = (t, d, imp = '') => `background: radial-gradient(58% 70% at 52% 74%, ${t.core}, transparent), linear-gradient(${t.mid}, ${t.edge})${imp}; box-shadow: inset 0 ${f2(d * .7)}px ${f2(d * 1.3)}px #ffffffb0, inset ${f2(-d * .4)}px ${f2(-d * .4)}px ${f2(d * .9)}px ${t.rim}, ${f2(d * .3)}px ${f2(d * .8)}px ${f2(d * 1.7)}px ${fade(t.glow, .34)}${imp};`, HARD = ' !important';
  /* ---------- карточка бота ----------
     Нечётная: капля остриём вниз, теги веером сверху. Чётная: остриём вверх, теги снизу. Размеры в процентах от карточки 771 на 1017 */
  const CW = 771, CH = 1017, pc = (v, all) => f2(v / all * 100) + '%', put = (x, y, w, h) => `left: ${pc(x, CW)}; top: ${pc(y, CH)}; width: ${pc(w, CW)}; height: ${pc(h, CH)};`;
  /* Круглое донышко и узкая макушка */
  const DOWN = film([[428, 486, 252], [493, 950, 67]], 60), UP = film([[371, 70, 70], [377, 512, 252]], 60);
  const LEAF = { w: 218, h: 80 };
  /* Блик: штрих и точка, единый вырез */
  /* Блик: мягкий мазок вдоль края и точка под ним. x, y — середина, w, h — размер, a — наклон */
  const shine = (B, x, y, w, h, a) => `left: ${pc(x - w / 2 - B.x, B.w)}; top: ${pc(y - h / 2 - B.y, B.h)}; width: ${pc(w, B.w)} !important; height: ${pc(h, B.h)} !important; transform: rotate(${a}deg);`;
  /* Место колбаски: ближний конец [x, y], поворот, l — лежит слева от него, r — справа. Первые теги встают в середину веера */
  const leaf = (pre, n, x, y, a, side) => { const w = LEAF.w, h = LEAF.h, L = side === 'l', me = Array(n).fill(TAG).join(' ~ '); return `${pre}${me} { ${put(L ? x - w : x, y - h / 2, w, h)} display: block !important; padding: 0 ${pc(12, CW)} !important; ${plump(LEAVES[n - 1], 5)} border-radius: 99px; transform: rotate(${a}deg); transform-origin: ${L ? 100 : 0}% 50%; }`; };
  const TAG = '.pp-cc-tags-wrap:not(:has(.pp-tag-limitless, .pp-tag-deaddove))', EVEN = '.pp-cc-wrapper:nth-child(even) ', CARD = '.pp-cc-wrapper';
  const FAN = [[355, 232, 74, 'l'], [460, 224, -83, 'r'], [262, 281, 51, 'l'], [560, 257, -60, 'r'], [195, 362, 28, 'l']], FAN2 = [[423, 772, 80, 'r'], [318, 769, -77, 'l'], [521, 733, 57, 'r'], [222, 726, -54, 'l'], [596, 660, 34, 'r']];
  const LEAVES = [tone('#ec7fbe', '#f7a6d5', '#fbb4cc', '#ffeef6', ink, '#e27fb8'), tone('#6c98f0', '#93bcf9', '#84d5ee', '#e9faff', ink, '#6f97e6'), tone('#ff8a6b', '#ffae8d', '#ffcb92', '#fff2e0', ink, '#f48a6c'), tone('#9a80ea', '#bca7f6', '#ddb0f1', '#f7efff', ink, '#9a86de'), tone('#ffb94f', '#ffd381', '#ffe49f', '#fffaea', ink, '#efb25a')];
  /* Капля: цвет у картинки, цвет тела, цвет у края, свет внутри. Нечётные смотрят остриём вниз, чётные вверх */
  const DROPS = [['#e3a5d2', '#e0a3d2', '#eeb4cb', '#f98f7c'], ['#8fa9e2', '#90abe3', '#9cc4ea', '#82cbe2'], ['#9ad3b4', '#9bd6b9', '#c3e6b4', '#f3e58e'], ['#b7a0ea', '#b8a2ec', '#d3b0ee', '#f3a9d4'], ['#f7bd7c', '#f8bf80', '#fbd59a', '#ff9d7c'], ['#f09abf', '#f29dc1', '#f8b8bd', '#ffc58f']];
  const wash = ([a, b, c, g], up) => up ? `radial-gradient(48% 15% at 50% 99%, #ffffffa6, transparent), radial-gradient(40% 22% at 52% 82%, ${g}, transparent), linear-gradient(97deg, #ffffff3d, transparent 26% 74%, #ffffff66), linear-gradient(transparent 44%, ${a}b3 60%, ${b} 72%, ${c} 100%)` : `radial-gradient(34% 20% at 57% 84%, ${g}, transparent), linear-gradient(97deg, #ffffff3d, transparent 26% 74%, #ffffff66), linear-gradient(transparent 38%, ${a}b3 54%, ${b} 66%, ${c} 100%)`;
  const RED = tone('#d5503f', '#e9796a', '#ef9580', '#ffdccd', '#ffffff', '#d5503f'), SEA = tone('#2f6170', '#4d8492', '#6ba3ab', '#c4e6e3', '#ffffff', '#2f6170'), TONE_AQUA = tone('#8fd3d6', '#b5e4e2', '#bfe9e2', '#f2fffb', '#123f4a', '#67b7d7');
  const CARDS = `/* Карточки ботов: капли с картинкой */
.pp-cc-list-container { gap: 14px 0 !important; padding-bottom: 40px; }
.pp-cc-wrapper { position: relative; box-sizing: border-box; width: auto !important; min-width: 0 !important; height: auto !important; margin: 0 -3% !important; aspect-ratio: ${CW} / ${CH}; background: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; overflow: visible !important; backdrop-filter: none !important; pointer-events: none; }
.pp-cc-wrapper:nth-child(even) { top: 24px; }
/* Мышь ловят только сами блобы, а не пустые углы карточки: соседние карточки не мешают друг другу */
.profile-character-card-avatar-aspect-ratio, .profile-character-card-stack-link-component-box, .profile-character-card-stats-box, .pp-cc-tags-wrap { pointer-events: auto; }
.pp-cc-wrapper:hover, .pp-cc-wrapper:focus-within { z-index: 30; }
.profile-character-card-stack { position: absolute !important; inset: 0; display: block !important; width: auto !important; height: auto !important; padding: 0 !important; margin: 0 !important; overflow: visible !important; animation: hc-sway 7s ease-in-out infinite; }
.pp-cc-wrapper:nth-child(even) .profile-character-card-stack { animation-delay: -3.5s; }
.pp-cc-wrapper:nth-child(3n) .profile-character-card-stack { animation-delay: -1.8s; }
.pp-cc-wrapper:hover .profile-character-card-stack { animation-play-state: paused; }
.profile-character-card-creator-name-link { display: none !important; }
.profile-character-card-stack-link-component { position: absolute !important; inset: 0; display: block !important; filter: drop-shadow(5px 14px 14px #c98bb559); transition: transform .5s cubic-bezier(.3, 2.2, .5, 1); }
.pp-cc-wrapper:hover .profile-character-card-stack-link-component { transform: scale(1.03, .985); }
${EVEN}.profile-character-card-stack-link-component { filter: drop-shadow(5px 14px 14px #6f9fd059); }

/* Картинка: низ растворяется в цвете, край светится */
.profile-character-card-avatar-aspect-ratio { position: absolute !important; ${put(DOWN.x, DOWN.y, DOWN.w, DOWN.h)} margin: 0 !important; overflow: hidden; border-radius: 0; clip-path: polygon(${DOWN.clip().join(', ')}); }
${EVEN}.profile-character-card-avatar-aspect-ratio { ${put(UP.x, UP.y, UP.w, UP.h)} clip-path: polygon(${UP.clip().join(', ')}); }
.pp-cc-avatar { position: absolute !important; inset: 0; width: 100% !important; max-width: none !important; height: 78% !important; object-fit: cover !important; object-position: 50% 12% !important; border-radius: 0 !important; transform: none !important; }
.profile-character-card-avatar-aspect-ratio::before { content: "" !important; position: absolute; z-index: 2; display: block !important; padding: 0 !important; background: radial-gradient(50% 36% at 50% 36%, #ffffffd9, #ffffff8c 55%, transparent), radial-gradient(38% 7% at 50% 90%, #ffffffd9 40%, transparent); ${shine(DOWN, 226, 318, 17, 112, 45)} }
${EVEN}.profile-character-card-avatar-aspect-ratio::before { ${shine(UP, 303, 138, 15, 104, 21)} }
.profile-character-card-avatar-aspect-ratio::after { content: ""; position: absolute; z-index: 1; inset: 0; }
/* Цвета капель идут по кругу: шесть штук */
${DROPS.map((c, i) => `${CARD}:nth-child(6n + ${i + 1}) .profile-character-card-avatar-aspect-ratio::after { background: ${wash(c, i % 2)}; }`).join('\n')}

/* Имя и рожица. Рожицу выбирают теги: 18+ вместе с Dead Dove злится, один 18+ ехидничает, без них веселится */
.profile-character-card-stack-link-component-box { position: absolute !important; z-index: 3; ${put(283, 640, 350, 300)} display: flex !important; flex-direction: column; align-items: center; justify-content: flex-start; gap: 5px; box-sizing: border-box; padding: 0 !important; margin: 0 !important; color: #521d47; }
${EVEN}.profile-character-card-stack-link-component-box { ${put(205, 575, 400, 200)} color: #1a2759; }
.pp-cc-name { display: -webkit-box !important; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; box-sizing: border-box; width: auto !important; max-width: 94%; padding: 0 !important; font-size: 16px !important; font-weight: 400 !important; line-height: 1.12 !important; text-align: center !important; white-space: normal !important; overflow-wrap: anywhere; color: inherit !important; text-shadow: 0 1px 6px #ffffff80 !important; }
.profile-character-card-stack-link-component-box::after { content: "≧◡≦"; font: 700 24px/1.1 Arial, "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif; white-space: nowrap; animation: hc-blink 5s infinite; }
.pp-cc-wrapper:has(.pp-tag-limitless) .profile-character-card-stack-link-component-box::after { content: "¬‿¬"; }
.pp-cc-wrapper:has(.pp-tag-deaddove) .profile-character-card-stack-link-component-box::after { content: "ò.ó"; }
.pp-cc-wrapper:has(.pp-tag-limitless):has(.pp-tag-deaddove) .profile-character-card-stack-link-component-box::after { content: "ಠ益ಠ"; }

/* Сообщения и токены */
.profile-character-card-stats-box { position: absolute !important; z-index: 4; left: ${pc(40, CW)}; top: ${pc(411, CH)} !important; right: auto !important; bottom: auto !important; }
${EVEN}.profile-character-card-stats-box { left: ${pc(70, CW)}; top: ${pc(300, CH)} !important; }
.pp-cc-ribbon { position: static !important; filter: none !important; }
.pp-cc-ribbon-wrap { padding: 7px 15px !important; font-size: 15px !important; color: ${TONE_AQUA.deep} !important; ${plump(TONE_AQUA, 5, HARD)} border: 0 !important; border-radius: 17px !important; clip-path: none !important; }
.profile-character-card-box { position: absolute !important; z-index: 4; left: ${pc(58, CW)}; top: ${pc(505, CH)}; right: auto; bottom: auto; width: auto !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 3px 11px !important; ${plump(TONE.milk, 3, HARD)} border-radius: 12px; }
${EVEN}.profile-character-card-box { left: auto; right: ${pc(90, CW)}; top: ${pc(395, CH)}; }
.pp-cc-tokens-count { font-size: 11px !important; line-height: 16px !important; color: ${ink} !important; }

/* Теги: веер колбасок, помещается пять */
.pp-cc-tags { position: absolute !important; inset: 0; height: auto !important; max-height: none !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; }
.pp-cc-tags ul { position: static !important; display: block !important; height: 100% !important; max-height: none !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; }
.pp-cc-tags-wrap { position: absolute !important; z-index: 2; display: none !important; box-sizing: border-box; margin: 0 !important; transition: translate .5s cubic-bezier(.3, 2.2, .5, 1); }
.pp-cc-tags-wrap > a { display: flex !important; align-items: center; justify-content: center; width: 100%; height: 100%; text-decoration: none !important; }
.pp-cc-tags-item { display: -webkit-box !important; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; box-sizing: border-box; width: auto !important; max-width: 100% !important; height: auto !important; min-height: 0 !important; padding: 0 !important; font-size: 12.5px !important; font-weight: 600 !important; line-height: 1.05 !important; text-align: center; white-space: normal !important; overflow-wrap: anywhere; color: ${ink} !important; background: none !important; border: 0 !important; box-shadow: none !important; }
${FAN.map((p, i) => leaf('', i + 1, ...p)).join('\n')}
${FAN2.map((p, i) => leaf(EVEN, i + 1, ...p)).join('\n')}
${Array(6).fill(TAG).join(' ~ ')}, ${EVEN}${Array(6).fill(TAG).join(' ~ ')} { display: none !important; }
.pp-cc-wrapper:hover .pp-cc-tags-wrap { translate: 0 -4px; }
${EVEN.replace(' ', ':hover ')}.pp-cc-tags-wrap { translate: 0 4px; }

/* Кружки 18+ и DD */
.pp-cc-tags-wrap:has(.pp-tag-limitless), .pp-cc-tags-wrap:has(.pp-tag-deaddove) { z-index: 5; display: block !important; border-radius: 50%; }
.pp-cc-tags-wrap:has(.pp-tag-limitless) { ${put(588, 275, 175, 175)} ${plump(RED, 8)} }
.pp-cc-tags-wrap:has(.pp-tag-deaddove) { ${put(612, 462, 116, 116)} ${plump(SEA, 6)} }
${EVEN}.pp-cc-tags-wrap:has(.pp-tag-limitless) { ${put(72, 400, 165, 165)} }
${EVEN}.pp-cc-tags-wrap:has(.pp-tag-deaddove) { ${put(98, 578, 112, 112)} }
.pp-cc-tags-item:is(.pp-tag-limitless, .pp-tag-deaddove) { display: flex !important; align-items: center; justify-content: center; width: 100% !important; height: 100% !important; font-size: 0 !important; }
.pp-cc-tags-item.pp-tag-limitless::after, .pp-cc-tags-item.pp-tag-deaddove::after { font: 400 25px/1 Jua, "Montserrat Alternates", sans-serif; color: #ffffff; text-shadow: 0 1px 4px #00000040; }
.pp-cc-tags-item.pp-tag-limitless::after { content: "18+"; }
.pp-cc-tags-item.pp-tag-deaddove::after { content: "DD"; font-size: 18px; }

/* Описание: облачко у рожицы, поверх всех блобов. Мышь его не чувствует, поэтому оно не залипает */
.profile-character-card-description-box { position: absolute !important; z-index: 20; left: 6%; right: 6%; bottom: ${pc(CH - 664, CH)}; box-sizing: border-box; width: auto !important; height: auto !important; max-height: none !important; margin: 0 !important; padding: 14px 18px !important; overflow: visible !important; ${plump(TONE.milk, 8)} border-radius: 24px; pointer-events: none; opacity: 0; visibility: hidden; transform: translateY(12px) scale(.8); transform-origin: 56% 100%; transition: transform .35s cubic-bezier(.3, 1.9, .5, 1), opacity .15s, visibility .15s; }
${EVEN}.profile-character-card-description-box { bottom: ${pc(CH - 628, CH)}; transform-origin: 50% 100%; }
.profile-character-card-description-box::after { content: ""; position: absolute; left: 56%; bottom: -7px; width: 18px; height: 18px; margin-left: -9px; background: #f7f0f6; border-radius: 4px; transform: rotate(45deg); }
${EVEN}.profile-character-card-description-box::after { left: 50%; }
.pp-cc-description { position: relative; z-index: 1; max-height: 270px !important; margin: 0 !important; overflow: hidden !important; }
.pp-cc-description, .pp-cc-description * { font-size: 13px !important; line-height: 1.5 !important; color: #4a4167 !important; }
@media (hover: hover) and (min-width: 641px) { .pp-cc-wrapper:hover .profile-character-card-description-box { opacity: 1; visibility: visible; transform: none; } }`;
  /* На сенсорном экране курсора нет, а нажатие открывает бота: короткое описание стоит в свободном углу всегда */
  const corner = `  .profile-character-card-description-box, ${EVEN}.profile-character-card-description-box { opacity: 1; visibility: visible; transform: none; padding: 9px 12px !important; border-radius: 18px; }
  .profile-character-card-description-box { left: 0; right: 57%; top: ${pc(735, CH)}; bottom: auto; }
  ${EVEN}.profile-character-card-description-box { left: 64%; right: 0; top: ${pc(30, CH)}; bottom: auto; }
  .profile-character-card-description-box::after { left: auto; right: -5px; top: 60%; bottom: auto; width: 13px; height: 13px; }
  ${EVEN}.profile-character-card-description-box::after { left: -5px; right: auto; margin: 0; }
  .pp-cc-description { display: -webkit-box !important; max-height: 84px !important; -webkit-line-clamp: 5; -webkit-box-orient: vertical; }
  .pp-cc-description, .pp-cc-description * { font-size: 12px !important; line-height: 1.38 !important; }`;
  const CARDS_TOUCH = `/* Планшет: описание в углу */
@media (hover: none) {
${corner}
}
/* Телефон: капли идут одной цепочкой, влево и вправо */
@media (max-width: 640px) {
${corner}
  .pp-cc-list-container { display: flex !important; flex-direction: column; gap: 0 !important; }
  .pp-cc-wrapper { align-self: flex-start; width: 90% !important; margin: 0 0 -4% !important; }
  .pp-cc-wrapper:nth-child(even) { top: 0; align-self: flex-end; }
}`;
  const more = (kao, t, body, o) => `<details class="hc-more" name="hc-more"${o ? ' open' : ''}><summary><b class="hc-kao">${kao}</b>${t}</summary><div class="hc-bubble">${body}</div></details>`;
  /* Лепесток и его облачко: на компьютере облачко появляется под курсором, на телефоне по нажатию */
  const fact = (n, kao, t, say) => `<div class="hc-fact"><div class="hc-petal hc-p${n}"><details class="hc-ask" name="hc-ask"><summary><span><b class="hc-kao">${kao}</b>${t}</span></summary></details></div><div class="hc-say hc-s${n}"><p>${say}</p></div></div>`;
  const html = `<div class="bio-banner">
  <div class="hc-stage">
    ${fact(1, '◕‿◕', 'I love', 'Tea, rain and very long books.')}
    ${fact(2, '≧◡≦', 'Right now', 'I am writing a story about a lighthouse.')}
    ${fact(3, '•ω•', 'Fun fact', 'My cactus has a name. It is Gerald.')}
    <div class="hc-info"><h3>Hi there! <b class="hc-kao">ʕ•ᴥ•ʔ</b></h3><p>I write soft stories with happy endings. Come in and stay a while.</p></div>
    <div class="hc-face"><img src="img/portrait.webp" alt="Portrait"></div>
    <div class="hc-tags"><span>Fluff</span><span>Slow burn</span><span>Comedy</span></div>
    <div class="hc-name"><h2>Your name</h2></div>
  </div>
  <div class="hc-row">
    ${more('^ω^', 'News', '<p>A new bot is live. The next one comes out on Friday.</p>', 1)}
    ${more('ò.ó', 'Rules', '<p>Ask before you translate my bots. Please do not repost them. Fan art is always welcome.</p>')}
    ${more('◕ω◕', 'Links', '<p class="hc-links"><a href="https://discord.com">Discord</a><a href="https://ko-fi.com">Ko-fi</a><a href="https://x.com">X</a></p>')}
  </div>
</div>`;
  /* ---------- круговое меню вместо шапки ----------
     Само меню собирает js/header.js, здесь только краски и рожицы. По центру оно сдвинуто вправо ровно настолько, чтобы не задевать теги у портрета */
  const drop = t => `color: ${t.deep} !important; ${plump(t, 8, HARD)} border: 3px solid #ffffff !important;`;
  const ring = { paint: [TONE.rose, TONE.sun, TONE.mint, TONE.sky, tone('#b29ae6', '#cbb9f2', '#e2c5f0', '#f8f1ff', '#33255f', '#a48fd8')].map(drop), hub: drop(TONE.milk), halo: ['#fffafc', '#fffafcd9', '#fffafc00'], faces: ['^ω^', '♡‿♡', '✧ω✧'], face: 'font: 400 17px/1.1 Lexend, sans-serif !important;', dot: RED.mid, shift: 'max(50%, 31.7% + 334px)', idle: true };

  /* ---------- уведомления, фильтры, сортировка ---------- */
  const ROUND = (t, d) => `display: flex !important; align-items: center; justify-content: center; width: ${d}px !important; min-width: 0 !important; height: ${d}px !important; padding: 0 !important; color: ${t.deep} !important; ${plump(t, 4, HARD)} border: 0 !important; border-radius: 50% !important`;
  /* Пункт любого выпадающего меню */
  const PILL = ':is(.react-select__menu .react-select__option, .pp-uc-options-menu-list .pp-uc-options-menu-item, .pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item)';
  const WINDOWS = `
/* Уведомления: каждое отдельным блобом */
.pp-top-bar-notifications-popover { box-sizing: border-box; padding: 6px 12px 12px !important; background: linear-gradient(160deg, #fff6f8, #f6effc 55%, #eaf5fb) !important; border: 3px solid #ffffff !important; border-radius: 34px !important; box-shadow: 0 18px 44px #b48fc466 !important; }
.pp-top-bar-notifications-popover-header { padding: 10px 8px 8px 12px !important; background: none !important; border: 0 !important; box-shadow: none !important; }
.pp-top-bar-notifications-popover-title { font: 400 20px/1.2 Jua, "Montserrat Alternates", sans-serif !important; }
.pp-top-bar-notifications-popover-title::after { content: " •ω•"; }
.pp-top-bar-notifications-popover-actions { gap: 7px !important; }
.pp-top-bar-notifications-popover-actions > button { ${ROUND(TONE.milk, 32)}; }
.pp-top-bar-notifications-popover-actions > button:first-child { ${ROUND(TONE.rose, 32)}; }
.pp-top-bar-notifications-popover-actions > button:last-child { ${ROUND(TONE.plum, 32)}; }
.pp-top-bar-notifications-view-all { display: block !important; margin: 0 4px 10px !important; padding: 7px 14px !important; font-size: 14px !important; font-weight: 600 !important; text-align: center; color: ${ink} !important; ${plump(LEAVES[2], 4, HARD)} border: 0 !important; border-radius: 18px !important; }
.pp-top-bar-notifications-list { display: flex !important; flex-direction: column; gap: 9px; box-sizing: border-box; padding: 2px 4px 6px !important; border-radius: 24px; scrollbar-color: #cbb9e6 transparent; }
.pp-top-bar-notifications-list::-webkit-scrollbar { width: 6px; }
.pp-top-bar-notifications-list::-webkit-scrollbar-track { background: transparent !important; }
.pp-top-bar-notifications-list::-webkit-scrollbar-thumb { background: #cbb9e6 !important; border-radius: 3px; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item { flex: none; align-items: center !important; box-sizing: border-box; padding: 4px 4px 4px 12px !important; border: 0 !important; border-radius: 26px !important; box-shadow: inset 0 3px 7px #ffffffcc, inset -2px -2px 5px #ffffff, 1px 3px 8px #b48fc42e !important; }
${LEAVES.map((t, i) => `.pp-top-bar-notifications-list .pp-top-bar-notifications-item:nth-child(5n + ${i + 1}) { background: linear-gradient(${blend(t.mid, '#ffffff', .3)}, ${blend(t.edge, '#ffffff', .45)}) !important; box-shadow: inset 0 3px 6px #ffffffb0, inset -2px -2px 4px #ffffff, 1px 3px 8px ${fade(t.glow, .3)} !important; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item[data-read="false"]:nth-child(5n + ${i + 1}) { ${plump(t, 5, HARD)} }`).join('\n')}
.pp-top-bar-notifications-item-avatar img { width: 46px !important; height: 46px !important; aspect-ratio: 1 !important; object-fit: cover; object-position: 50% 15%; border: 3px solid #ffffff !important; border-radius: 50% !important; }
.pp-top-bar-notifications-list .pp-top-bar-notifications-item > [class*="_unreadIndicator_"] { left: 6px !important; top: 8px !important; bottom: auto !important; width: 12px !important; height: 12px !important; background: ${RED.mid} !important; border: 2px solid #ffffff; border-radius: 50% !important; box-shadow: none !important; }
.pp-top-bar-notifications-item-body, .pp-top-bar-notifications-item-timestamp { color: ${ink} !important; opacity: 1 !important; }

/* Фильтры: теги яркими колбасками */
.pp-fl-modal { background: radial-gradient(70% 90% at 6% 0, #ffe3d6, transparent), radial-gradient(60% 90% at 100% 100%, #d8ecfa, transparent), linear-gradient(#fff8fb, #f8effb) !important; border: 3px solid #ffffff !important; border-radius: 40px !important; box-shadow: 0 20px 54px #b48fc466 !important; }
.pp-fl-modal-header { font: 400 25px/1.2 Jua, "Montserrat Alternates", sans-serif !important; background: none !important; border: 0 !important; }
.pp-fl-modal-header::after { content: " ≧◡≦"; }
.pp-fl-modal .pp-fl-modal-close { ${ROUND(TONE.rose, 38)}; }
.pp-fl-tags-heading { font-size: 18px !important; }
.pp-fl-tags-container .pp-fl-tag-button { height: 36px !important; margin: 5px 1px 9px; padding: 0 16px !important; font-weight: 600 !important; color: ${ink} !important; border: 0 !important; border-radius: 18px !important; transition: transform .3s cubic-bezier(.3, 2.2, .5, 1) !important; }
${LEAVES.map((t, i) => `.pp-fl-tags-container div:nth-child(5n + ${i + 1}) > .pp-fl-tag > .pp-fl-tag-button { ${plump(t, 4, HARD)} }`).join('\n')}
.pp-fl-tags-container .pp-fl-tag > .pp-fl-tag-button:hover { transform: translateY(-2px) scale(1.04); }
.pp-fl-modal .pp-fl-tags-container div > .pp-fl-tag > .pp-fl-tag-button[class*="_tagSelected_"] { color: #ffffff !important; background: linear-gradient(#7d82bd, #5a5fa3) !important; box-shadow: inset 0 0 0 2px #ffffff, 1px 4px 10px #6166ab73 !important; }
.pp-fl-tags-container [class*="_tagSelected_"]::before { content: "✓ "; white-space: pre; }
.pp-fl-tags-container [class*="_navigationButton_"], .pp-fl-tags-container .pp-fl-tags-expand, .pp-fl-tags-expand { ${ROUND(TONE.milk, 34)}; }

/* Сортировка, Options и меню пользователя: то же окно и те же колбаски, что в фильтрах */
.react-select__menu, .pp-top-bar-app-menu-list, .pp-uc-options-menu-list, .pp-top-bar-notifications-popover { box-sizing: border-box; background: radial-gradient(70% 90% at 6% 0, #ffe3d6, transparent), radial-gradient(60% 90% at 100% 100%, #d8ecfa, transparent), linear-gradient(#fff8fb, #f8effb) !important; border: 3px solid #ffffff !important; border-radius: 34px !important; box-shadow: 0 20px 54px #b48fc466 !important; }
.react-select__menu, .pp-top-bar-app-menu-list, .pp-uc-options-menu-list { padding: 12px !important; }
.react-select__menu-list { max-height: none !important; overflow: visible !important; }
${PILL} { display: flex !important; align-items: center; box-sizing: border-box; width: 100% !important; min-height: 36px; margin: 0 0 8px !important; padding: 0 16px !important; font-size: 15px !important; font-weight: 600 !important; line-height: 1.2 !important; white-space: nowrap; color: ${ink} !important; border: 0 !important; border-radius: 18px !important; transition: transform .3s cubic-bezier(.3, 2.2, .5, 1) !important; }
${PILL}:last-child { margin-bottom: 0 !important; }
${LEAVES.map((t, i) => `${PILL}:nth-child(5n + ${i + 1}) { ${plump(t, 4, HARD)} }`).join('\n')}
${PILL}:is(:hover, .react-select__option--is-focused) { color: ${ink} !important; transform: translateY(-2px) scale(1.03); }
${PILL}:focus-visible { outline: 3px solid #6166ab !important; outline-offset: 1px; }
.react-select__menu .react-select__option.react-select__option--is-selected:nth-child(n) { color: #ffffff !important; background: linear-gradient(#7d82bd, #5a5fa3) !important; box-shadow: inset 0 0 0 2px #ffffff, 1px 4px 10px #6166ab73 !important; }
.react-select__option--is-selected::before { content: "✓ "; white-space: pre; }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item { gap: 12px !important; }
.pp-top-bar-app-menu-list .pp-top-bar-app-menu-list-item:hover path[fill="white"] { fill: ${ink} !important; }
.pp-top-bar-app-menu-list hr { display: none !important; }
`;

  const css = JPSkin.skin({ page: 'radial-gradient(circle at 8% 12%, #ffd9c4 0, transparent 38%), radial-gradient(circle at 92% 6%, #c5e9f6 0, transparent 42%), radial-gradient(circle at 78% 62%, #f6d3ea 0, transparent 46%), radial-gradient(circle at 18% 88%, #d3dbfa 0, transparent 46%), #fff7f3', font: 'Lexend, "Montserrat Alternates", sans-serif', head: 'Jua, "Montserrat Alternates", sans-serif', bg: '#ffffffb8', pop: '#fffafc', ink, line: '#e7d9ee', mark: '#6166ab', markInk: '#ffffff', edge: '1px solid #ffffff', r: '20px', shade: '0 16px 40px #b48fc455', dim: '#6b5a8f66', cols: 3 }) + `

/* Фон страницы без размытия по краям */
.pp-page-background { filter: none !important; }

/* Карточка профиля: фона нет, из частей сайта видны подписчики, Follow и Options */
.profile-uc-background-flex { padding: 0 !important; overflow: visible !important; background: none !important; border: 0 !important; box-shadow: none !important; backdrop-filter: none !important; }
.pp-uc-background::before, .pp-uc-background::after, .pp-uc-avatar-container, .profile-info-stack-inner-flex, .profile-badges, .pp-uc-member-since { display: none !important; }
.profile-info-wrapper-box { padding: 0 !important; overflow: visible !important; }
.profile-info-stack { --u: 5.8px; position: relative; display: block !important; width: ${u(100)}; margin: 0 auto !important; }
.profile-info-stack .profile-info-hstack { position: absolute !important; z-index: 5; ${at(41, 87, 33, 16.4)} display: block !important; box-sizing: border-box; margin: 0 !important; padding: ${u(1.3)} 0 0 !important; background: radial-gradient(60% 60% at 52% 70%, #4b4f87, transparent), linear-gradient(150deg, #7d82bd, #676ba6); border-radius: 24px; box-shadow: inset 0 5px 10px #ffffff38, inset -5px -5px 12px #d6c9ee73, 5px 13px 24px #7378b559; }
.profile-info-stack-inner { display: block !important; margin: 0 !important; padding: 0 !important; }
.pp-uc-followers-count { display: block !important; margin: 0 !important; font-size: 15px !important; line-height: ${u(5)} !important; text-align: center !important; white-space: nowrap; }
.pp-uc-followers-count, .pp-uc-followers-count * { color: #ffffff !important; }
.pp-uc-followers-count span:first-child { font-family: Jua, "Montserrat Alternates", sans-serif !important; font-size: 20px; }
.profile-about-me ~ div { position: absolute !important; z-index: 6; ${at(41, 87, 33, 16.4)} margin: 0 !important; background: none !important; }
.profile-about-me ~ div > div { position: static !important; display: block !important; margin: 0 !important; }
.pp-uc-follow-flex { position: absolute !important; right: 10px; bottom: 10px; left: 10px; width: auto !important; }
.pp-uc-follow-button { box-sizing: border-box; width: 100% !important; height: 40px !important; padding: 0 !important; font-size: 17px !important; letter-spacing: .02em !important; color: ${TONE.sun.deep} !important; text-shadow: none !important; ${plump(TONE.sun, 5, HARD)} border: 0 !important; border-radius: 20px !important; transition: transform .3s cubic-bezier(.3, 2.2, .5, 1); }
.pp-uc-follow-button:hover { transform: scale(1.04, .96); }
/* На своей странице вместо Follow стоит Edit profile */
.profile-info-stack-inner > [class*="_btnPrimary_"] { position: absolute !important; right: 10px; bottom: 10px; left: 10px; box-sizing: border-box; width: auto !important; height: 40px !important; margin: 0 !important; padding: 0 !important; font: 400 17px/1 Jua, "Montserrat Alternates", sans-serif !important; color: ${TONE.sun.deep} !important; text-shadow: none !important; ${plump(TONE.sun, 5, HARD)} border: 0 !important; border-radius: 20px !important; }
.pp-uc-options-menu { position: absolute !important; left: calc(100% + var(--u) * 1.4); top: 0; box-sizing: border-box; width: auto !important; min-width: 0 !important; height: 30px !important; min-height: 0 !important; padding: 0 12px !important; font-size: 14px !important; color: ${TONE.plum.deep} !important; ${plump(TONE.plum, 4, HARD)} border: 0 !important; border-radius: 15px !important; transition: transform .3s cubic-bezier(.3, 2.2, .5, 1); }
.pp-uc-options-menu:hover { transform: scale(1.05, .96); }

/* Композиция Bio */
.profile-about-me { width: 100% !important; overflow: visible !important; }
.bio-banner { padding: 0; overflow: visible; color: ${ink}; font-size: 15px; line-height: 1.5; background: none; border: 0; border-radius: 0; box-shadow: none; }
.profile-about-me .bio-banner :is(h2, h3, p) { margin: 0; color: inherit; font-weight: 400; }
.profile-about-me .bio-banner :is(h2, h3) { font-family: Jua, "Montserrat Alternates", sans-serif; }
.hc-stage { position: relative; height: ${u(104)}; }

/* Портрет */
.hc-face { position: absolute; z-index: 2; ${at(FACE[0] - FACE[2], FACE[1] - FACE[2], FACE[2] * 2, FACE[2] * 2)} animation: hc-float 6s ease-in-out infinite; }
.profile-about-me .hc-face img { display: block; box-sizing: border-box; width: 100%; max-width: none; height: 100%; object-fit: cover; object-position: 50% 0; border: ${u(1)} solid #ffffff; border-radius: 50%; box-shadow: 0 18px 40px #a880c44d; }

/* Теги: веер маленьких блобов справа сверху */
.hc-tags span { position: absolute; z-index: 3; padding: 0 13px; font: 400 15px/28px Jua, "Montserrat Alternates", sans-serif; white-space: nowrap; color: ${TONE.honey.deep}; ${plump(TONE.honey, 4)} border-radius: 14px; transform-origin: 0 50%; animation: hc-tick 2.8s ease-in-out infinite; }
.hc-tags span:nth-child(1) { left: ${u(77.5)}; top: ${u(17)}; transform: rotate(-46deg); }
.hc-tags span:nth-child(2) { left: ${u(83)}; top: ${u(22.8)}; transform: rotate(-27deg); color: ${TONE.rose.deep}; ${plump(TONE.rose, 4)} animation-delay: -.9s; }
.hc-tags span:nth-child(3) { left: ${u(86.5)}; top: ${u(29.5)}; transform: rotate(-10deg); color: ${TONE.sky.deep}; ${plump(TONE.sky, 4)} animation-delay: -1.8s; }

/* Лепестки с фактами: покачиваются и по очереди подпрыгивают */
.hc-petal { position: absolute; z-index: 1; animation: hc-hop1 7s ease-in-out infinite; }
.hc-petal::before { content: ""; position: absolute; inset: 0; }
.hc-petal span { position: absolute; width: max-content; max-width: ${u(21)}; font: 400 max(15px, ${u(3.1)})/1.1 Jua, "Montserrat Alternates", sans-serif; text-align: center; transform: translate(-50%, -50%); }
/* Личико: каомодзи обычным текстом, под ним румянец. Меняется двойным щелчком */
.hc-kao { display: block; font: 700 1em/1.1 Arial, "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif; letter-spacing: 0; white-space: nowrap; animation: hc-blink 5s infinite; }
.hc-petal .hc-kao { width: max-content; margin: 0 auto 4px; padding: 0 9px; font-size: max(20px, ${u(4.1)}); }
.profile-about-me .hc-info .hc-kao { display: inline-block; font-size: .8em; }
.hc-more .hc-kao { margin-bottom: 3px; font-size: 17px; }
${petal(1, TONE.rose, [31.1, 16.1, 12.5], [-.8, -.4])}
.hc-p1 { animation-delay: -.6s; }
${petal(2, TONE.sun, [60, 12.7, 12.7], [0, -4])}
${petal(3, TONE.sky, [18.5, 40.3, 12.3], [-1, 0])}
.hc-p3 { animation-delay: -1.2s; }

.hc-ask, .hc-ask summary { position: absolute; inset: 0; }
/* Облачко с фактом */
.hc-say { position: absolute; z-index: 8; box-sizing: border-box; width: max(150px, ${u(30)}); padding: 11px 16px; font-size: 14px; line-height: 1.4; ${plump(TONE.milk, 8)} border-radius: 22px; opacity: 0; visibility: hidden; transform: scale(.7); transform-origin: 0 50%; transition: transform .4s cubic-bezier(.3, 2, .5, 1), opacity .2s, visibility .2s; }
.hc-say::before { content: ""; position: absolute; left: -7px; top: 50%; width: 16px; height: 16px; margin-top: -8px; background: #fbf5ff; border-radius: 3px; transform: rotate(45deg); }
.hc-s1 { left: ${u(43)}; top: ${u(10)}; }
.hc-s2 { left: ${u(71)}; top: ${u(2)}; }
.hc-s3 { left: ${u(30)}; top: ${u(35)}; }
.hc-fact:has(.hc-ask[open]) .hc-say { opacity: 1; visibility: visible; transform: none; }
@media (hover: hover) { .hc-fact:hover .hc-say { opacity: 1; visibility: visible; transform: none; } .hc-fact:hover .hc-say { z-index: 9; } }

/* Большой блоб с текстом */
.hc-info { position: absolute; z-index: 1; ${at(INFO.x, INFO.y, INFO.w, INFO.h)} box-sizing: border-box; padding: ${u(6)} ${u(9.6)} 0 ${u(4.2)}; font-size: max(13px, ${u(2.45)}); line-height: 1.42; color: ${TONE.honey.deep}; filter: drop-shadow(5px 14px 16px ${fade(TONE.honey.glow, .45)}); transform-origin: 40% 100%; animation: hc-jelly 5s ease-in-out infinite; }
.hc-info::before { content: ""; position: absolute; z-index: -1; inset: 0; background: ${flesh(TONE.honey, INFO.w * .49, INFO.h * .5, INFO.w * .51, .8)}; clip-path: polygon(${INFO.clip().join(', ')}); }
.profile-about-me .hc-info h3 { margin-bottom: 4px; font-size: max(18px, ${u(4.2)}); line-height: 1.1; white-space: nowrap; }

/* Плашка с именем: рядом с ней стоит Options */
.hc-name { position: absolute; z-index: 3; ${at(50, 78.6, 48.5, 15.6)} box-sizing: border-box; padding: 0 ${u(3)}; ${plump(TONE.milk, 8)} border-radius: 24px; }
.profile-about-me .hc-name h2 { overflow: hidden; font-size: max(20px, ${u(4.6)}); line-height: ${u(8.4)}; white-space: nowrap; text-overflow: ellipsis; }

/* Средние блобы: новости, правила, ссылки. Открыт один, текст под ними */
.hc-row { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 22px; padding-bottom: 104px; }
.hc-more summary { display: grid; justify-items: center; align-content: center; height: 66px; font: 400 18px/1 Jua, "Montserrat Alternates", sans-serif; border-radius: 38% 46% 40% 48% / 62% 50% 66% 48%; animation: hc-jelly 4.6s ease-in-out infinite; transition: filter .2s; }
.hc-more:nth-child(1) summary { color: ${TONE.mint.deep}; ${plump(TONE.mint, 9)} }
.hc-more:nth-child(2) summary { color: ${TONE.rose.deep}; ${plump(TONE.rose, 9)} border-radius: 47% 38% 46% 40% / 50% 64% 48% 62%; animation-delay: -1.5s; }
.hc-more:nth-child(3) summary { color: ${TONE.sky.deep}; ${plump(TONE.sky, 9)} border-radius: 40% 44% 50% 38% / 58% 60% 46% 60%; animation-delay: -3s; }
.hc-more summary:hover { filter: brightness(1.04) saturate(1.15); }
.hc-more[open] summary { outline: 3px solid #ffffff; outline-offset: 2px; }
.hc-bubble { position: absolute; right: 0; bottom: 0; left: 0; display: grid; align-content: center; box-sizing: border-box; height: 90px; padding: 12px 22px; overflow: auto; ${plump(TONE.milk, 9)} border-radius: 26px; animation: hc-pop .45s cubic-bezier(.3, 1.8, .5, 1); }
.hc-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.profile-about-me .hc-links a { padding: 7px 18px; color: ${TONE.plum.deep}; text-decoration: none; ${plump(TONE.plum, 4)} border-radius: 20px; transition: transform .3s cubic-bezier(.3, 2.2, .5, 1); }
.profile-about-me .hc-links a:nth-child(2) { color: ${TONE.petal.deep}; ${plump(TONE.petal, 4)} }
.profile-about-me .hc-links a:nth-child(3) { color: ${TONE.drop.deep}; ${plump(TONE.drop, 4)} }
.profile-about-me .hc-links a:hover { transform: translateY(-3px); }

/* Движение */
@keyframes hc-float { 50% { transform: translateY(-6px); } }
@keyframes hc-tick { 50% { translate: 4px -4px; } }
@keyframes hc-jelly { 0%, 100% { transform: rotate(-1deg) scale(1, 1); } 30% { transform: rotate(.6deg) scale(1.02, .975); } 60% { transform: rotate(1deg) scale(.985, 1.02); } }
@keyframes hc-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.12); } }
@keyframes hc-swing { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
@keyframes hc-sway { 0%, 100% { transform: rotate(-.9deg); } 50% { transform: translateY(-5px) rotate(.9deg); } }
@keyframes hc-pop { from { opacity: 0; transform: translateY(-10px) scale(.94); } }

/* Вкладки, поиск и фильтры */
.pp-tabs-wrapper { gap: 8px; box-shadow: none !important; }
.pp-tabs-button { padding: 8px 20px !important; font-size: 18px !important; font-weight: 400 !important; letter-spacing: 0 !important; text-transform: none !important; background: transparent !important; border: 0 !important; border-radius: 20px !important; }
.pp-tabs-button[aria-selected=true] { color: ${TONE.plum.deep} !important; ${plump(TONE.plum, 6, HARD)} }
.pp-tabs-indicator { display: none !important; }
.pp-pg-total { font-size: 14px !important; }
.pp-pg-total, .pp-fl-search-input, .pp-fl-filter-button, .react-select__control, .pp-top-bar-search, .pp-top-bar-create-char { ${plump(TONE.milk, 4, HARD)} border: 0 !important; }
.pp-top-bar-search-input .pp-top-bar-search, .pp-top-bar-filter-button button { background: transparent !important; border: 0 !important; box-shadow: none !important; }
${JPSkin.pager(46, 8)}.pp-pg-page-button, .pp-pg-dots { color: ${ink} !important; font-family: Jua, "Montserrat Alternates", sans-serif !important; ${plump(TONE.milk, 4, HARD)} border-radius: 50% 46% 52% 48% !important; transition: transform .2s cubic-bezier(.3, 1.7, .5, 1); }
.pp-pg-page-button.pp-pg-page-button-active { min-width: 58px !important; height: 56px !important; font-size: 24px !important; color: ${TONE.plum.deep} !important; ${plump(TONE.plum, 6, HARD)} }
.pp-pg-prev-button, .pp-pg-next-button { width: 62px !important; transition: transform .2s cubic-bezier(.3, 1.7, .5, 1); }
.pp-pg-prev-button { color: ${TONE.rose.deep} !important; ${plump(TONE.rose, 6, HARD)} border-radius: 60% 42% 42% 60% / 50% !important; }
.pp-pg-next-button { color: ${TONE.sky.deep} !important; ${plump(TONE.sky, 6, HARD)} border-radius: 42% 60% 60% 42% / 50% !important; }
@media (hover: hover) { .pp-pg-page-button:hover, .pp-pg-dots:hover, .pp-pg-prev-button:hover, .pp-pg-next-button:hover { transform: translateY(-3px) scale(1.06, .97); } }

${WINDOWS}

${CARDS}
/* Скрипты: желейные блобы с рожицей. Цвета и лица идут по кругу */
.profile-public-scripts-grid { gap: 34px 26px !important; padding: 18px 4px 48px; }
.profile-script-card { z-index: 0; min-height: 174px; padding: 34px 128px 22px 28px !important; border: 0 !important; transition: transform .5s cubic-bezier(.3, 2.2, .5, 1); }
.profile-script-card::before { content: ""; position: absolute; z-index: -1; right: 16px; top: 50%; width: 102px; height: 98px; margin-top: -49px; border-radius: 48% 52% 46% 54% / 54% 48% 52% 46%; animation: hc-jelly 5s ease-in-out infinite; }
.profile-script-card::after { content: "≧◡≦"; position: absolute; right: 16px; top: 50%; width: 102px; margin-top: -15px; font: 700 24px/30px Arial, "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif; text-align: center; white-space: nowrap; animation: hc-blink 5s infinite; }
${[['honey', 'petal', '≧◡≦', '46px 62px 50px 66px / 58px 48px 64px 50px'], ['sky', 'plum', '•ᴗ•', '64px 48px 62px 46px / 50px 62px 48px 60px'], ['rose', 'sun', '^ω^', '50px 60px 44px 62px / 62px 46px 60px 52px'], ['mint', 'drop', '◕‿◕', '62px 46px 58px 50px / 48px 60px 50px 64px'], ['plum', 'rose', '¬‿¬', '48px 64px 52px 58px / 60px 50px 62px 46px'], ['petal', 'honey', '˘ᵕ˘', '60px 50px 64px 48px / 46px 64px 52px 58px']].map(([a, b, kao, r], i) => `.profile-script-card:nth-child(6n + ${i + 1}) { color: ${TONE[a].deep} !important; ${plump(TONE[a], 11, HARD)} border-radius: ${r} !important; }
.profile-script-card:nth-child(6n + ${i + 1})::before { ${plump(TONE[b], 9)} animation-delay: ${f2(-.8 * i)}s; }
.profile-script-card:nth-child(6n + ${i + 1})::after { content: "${kao}"; color: ${TONE[b].deep}; animation-delay: ${f2(-.7 * i)}s; }
.profile-script-card:nth-child(6n + ${i + 1}) > span { color: ${TONE[b].deep} !important; ${plump(TONE[b], 5, HARD)} }`).join('\n')}
.profile-script-card > span { position: absolute; left: 24px; top: -13px; padding: 5px 16px !important; font: 400 15px/20px Jua, "Montserrat Alternates", sans-serif !important; border-radius: 16px !important; }
.profile-script-card h3 { margin: 0 0 3px !important; font: 400 21px/1.15 Jua, "Montserrat Alternates", sans-serif !important; overflow-wrap: anywhere; }
.profile-script-card p { margin: 0 0 12px !important; font-size: 13px !important; line-height: 1.3 !important; opacity: .8; }
.profile-script-card img, .profile-script-card img ~ span { box-sizing: border-box; width: 40px !important; height: 40px !important; margin: 0 -9px 0 0 !important; border: 3px solid #ffffff !important; border-radius: 50% 46% 52% 48% !important; }
.profile-script-card img { object-fit: cover; object-position: 50% 10%; }
.profile-script-card img ~ span { font: 400 14px/34px Jua, "Montserrat Alternates", sans-serif !important; text-align: center; color: ${TONE.plum.deep} !important; ${plump(TONE.milk, 4, HARD)} }
@media (hover: hover) { .profile-script-card:hover { transform: translateY(-5px) scale(1.02, .985); } }

/* Колокольчик на телефоне: блоб, цифра на краю и не закрывает значок */
.pp-top-header .pp-top-bar-notifications-button { width: 34px !important; min-width: 0 !important; height: 32px !important; min-height: 0 !important; margin: 5px 4px 3px !important; padding: 0 !important; ${plump(TONE.plum, 5, HARD)} border: 0 !important; border-radius: 50% 46% 52% 48% !important; }
.pp-top-header .pp-top-bar-notifications-button .pp-top-bar-notifications-badge { top: -3px !important; right: -4px !important; min-width: 16px !important; height: 16px !important; padding: 0 4px !important; font-size: 10px !important; line-height: 16px !important; color: #ffffff !important; background: ${RED.core} !important; }
/* Компьютер: композиция слева и едет следом, боты справа */
@media (min-width: 1025px) {
  .profile-page-flex { flex-direction: row !important; align-items: flex-start !important; gap: 40px !important; }
  .profile-info-stack { --u: clamp(4.3px, min(.4vw, (100vh - 300px) / 104), 6.6px); }
  .profile-uc-background-flex { position: sticky !important; top: 76px !important; flex: none !important; width: auto !important; }
  .profile-page-container-flex-box { flex: 1 1 0 !important; width: auto !important; }
  .pp-cc-list-container { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)) !important; }
}

/* Телефон: лепестки висят на браслете из бусин, блоб с текстом становится биркой на шнурке */
@media (min-width: 641px) and (max-width: 1024px) { .pp-cc-list-container { grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)) !important; } }
@media (max-width: 640px) {
  .profile-info-stack { --u: calc((100vw - 32px) / 100); }
  .hc-stage { height: auto; padding-top: ${u(154)}; }
  .hc-face { ${at(6, 2, 62, 62)} }
  .hc-tags span:nth-child(1) { left: ${u(60)}; top: ${u(9)}; transform: rotate(-24deg); }
  .hc-tags span:nth-child(2) { left: ${u(66)}; top: ${u(20)}; transform: rotate(-12deg); }
  .hc-tags span:nth-child(3) { left: ${u(68)}; top: ${u(31)}; transform: rotate(-2deg); }
  .hc-say { left: ${u(3)}; top: ${u(111)}; width: ${u(94)}; text-align: center; transform: translateY(-100%) scale(.7); transform-origin: 50% 0; }
  .hc-say::before { top: auto; bottom: -6px; margin: 0 0 0 -8px; background: #f3e9fd; }
  .hc-s1::before { left: 16%; }
  .hc-s2::before { left: 50%; }
  .hc-s3::before { left: 84%; }
  .hc-fact:has(.hc-ask[open]) .hc-say, .hc-fact:hover .hc-say { transform: translateY(-100%); }
  .hc-name { ${at(24, 56, 72, 23)} padding: 0 ${u(5)}; }
  .profile-about-me .hc-name h2 { font-size: 24px; line-height: ${u(12.5)}; }
  .profile-about-me ~ div, .profile-info-stack .profile-info-hstack { ${at(4, 68.5, 50, 27)} }
  .pp-uc-followers-count { line-height: ${u(9)} !important; }
  .hc-stage::before { content: ""; position: absolute; z-index: 1; ${at(-4, 82, 108, 33)} box-sizing: border-box; border: 9px dotted #ffffff; border-radius: 50%; clip-path: inset(56% 0 0 0); filter: drop-shadow(0 2px 2px #a880c480); }
  .hc-petal { width: ${u(DROP.w)}; height: ${u(DROP.h)}; transform-origin: 50% 0; animation: hc-swing 3.6s ease-in-out infinite; }
${[TONE.rose, TONE.sun, TONE.sky].map((t, i) => `  .hc-p${i + 1}::before { background: ${flesh(t, 13, 24 - DROP.y, 13)}; }`).join('\n')}
  .hc-p1::before, .hc-p2::before, .hc-p3::before { clip-path: polygon(${DROP.clip().join(', ')}); }
  /* Колечко, на котором висит брелок */
  .hc-petal::after { content: ""; position: absolute; left: 50%; top: -11px; box-sizing: border-box; width: 18px; height: 18px; margin-left: -9px; border: 3px solid #cdb6ea; border-radius: 50%; }
  .hc-petal span { left: 50%; top: ${u(24)}; max-width: ${u(24)}; font-size: 16px; }
  .hc-p1, .hc-p2, .hc-p3 { transform-origin: 50% 0; animation-name: hc-swing; }
  .hc-p1 { left: ${u(5)}; top: ${u(112)}; }
  .hc-p2 { left: ${u(37)}; top: ${u(117)}; animation-delay: -1.3s; }
  .hc-p3 { left: ${u(69)}; top: ${u(112)}; animation-delay: -2.4s; }
  .hc-info { position: relative; left: auto; top: auto; width: 100%; height: auto; margin-top: 34px; padding: 40px 26px 26px; font-size: 16px; text-align: center; transform-origin: 50% 0; animation: hc-tag 5s ease-in-out infinite; }
  .hc-info::before { ${plump(TONE.honey, 12)} border-radius: 26px 92px 34px 34px; clip-path: none; }
  /* Дырочка с кольцом и петелька шнурка */
  .hc-info::after { content: ""; position: absolute; left: 14px; top: -27px; width: 34px; height: 60px; background: radial-gradient(circle at 17px 45px, #9a6c45 4.5px, #ffffff 5px 8px, transparent 8.5px), radial-gradient(14px 25px at 17px 25px, transparent 86%, #8fb6dc 88% 98%, transparent); }
  @keyframes hc-tag { 0%, 100% { transform: rotate(-1.4deg); } 50% { transform: rotate(1.4deg); } }
  /* Средние блобы нанизаны на общий шнурок */
  .hc-row { margin-top: 30px; padding-bottom: 122px; }
  .hc-row::before { content: ""; position: absolute; left: -16px; right: -16px; top: 31px; border-top: 3px solid #cdb6ea; }
  .hc-more summary { position: relative; }
  .hc-bubble { height: 106px; padding: 12px 18px; text-align: center; }
}
${CARDS_TOUCH}
@media (prefers-reduced-motion: reduce) { .hc-face, .hc-tags span, .hc-petal, .hc-petal span::before, .hc-info, .hc-more summary, .hc-bubble, .hc-kao, .profile-character-card-stack, .profile-character-card-stack-link-component-box::after { animation: none; } }`;
  /* ---------- миниатюра ---------- */
  const o = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${f}"/>`, S = .64, X = 6, Y = 18, blob = (L, f) => { const B = film(L), c = B.clip().map(p => { const [a, b] = p.split(' ').map(parseFloat); return `${f2(X + (B.x + a / 100 * B.w) * S)} ${f2(Y + (B.y + b / 100 * B.h) * S)}`; }); return `<path d="M${c.join('L')}z" style="fill:${f}"/>`; };
  const tail = ([x, y, r]) => [[x, y, r], [x + (FACE[0] - x) * .55, y + (FACE[1] - y) * .55, 5]], box = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:${f}"/>`, eyes = (x, y) => o(x - 2.2, y, .9, ink) + o(x + 2.2, y, .9, ink);
  const thumb = `<svg viewBox="0 0 160 116" aria-hidden="true">${box(0, 0, 160, 116, 0, '#fff0ee')}${o(150, 10, 40, '#dff1f8')}${o(120, 100, 40, '#f9e0ef')}${box(0, 0, 160, 7, 0, '#ffffff')}${o(9, 3.5, 1.8, '#6166ab')}${blob(tail([31.1, 16.1, 12.5]), '#e2b0d6')}${blob(tail([60, 12.7, 12.7]), '#fab596')}${blob(tail([18.5, 40.3, 12.3]), '#98b9e4')}${eyes(25.500, 27)}${eyes(44.500, 22.500)}${eyes(17, 43)}${blob([[15.8, 82.7, 15.6], [25.6, 83.6, 15.4], [38, 71, 4]], '#f9d6a8')}<path d="M10 66h11M10 70h17M10 74h15" style="fill:none;stroke:${ink};stroke-width:1.4"/>${o(46.600, 50.800, 23.500, '#fff')}${o(46.600, 50.800, 22, '#cdb9ee')}<path d="M31 66q2-14 15.600-14t15.600 14q-6 7-15.600 7t-15.600-7z" style="fill:${ink}"/>${o(46.600, 45, 8, '#ffe3d3')}<path d="M37.500 46q-1-12 9-12t9 12q-3-6-9-6t-9 6z" style="fill:${ink}"/>${box(38, 68.500, 31, 10, 4, '#ffffff')}${box(32, 74, 21, 11, 4, '#676ba6')}${box(35, 79, 15, 3.600, 1.800, '#ffc7a6')}${box(6, 91, 19, 9, 4.500, '#cfdcca')}${box(28, 91, 19, 9, 4.500, '#e6bcdc')}${box(50, 91, 19, 9, 4.500, '#a8c4e8')}${box(6, 103, 63, 9, 4, '#ffffff')}${[0, 1, 2, 3, 4, 5].map(i => { const x = 78 + i % 3 * 26, y = 18 + (i > 2 ? 49 : 0); return box(x, y, 23, 45, 5, '#ffffff') + box(x + 2, y + 2, 19, 22, 4, ['#ffc9b0', '#bfe3f4', '#e6c3ef', '#c6ecd9', '#ffd9e5', '#cfd8fa'][i]) + box(x + 3, y + 28, 13, 2.4, 1.200, ink) + box(x + 3, y + 34, 7, 4, 2, '#ffd3e0') + box(x + 11.500, y + 34, 8, 4, 2, '#d3ebff'); }).join('')}</svg>`;
  window.JPCute = { name: 'Hypercute', about: 'Мягкие блобы вокруг портрета, на телефоне они висят брелоками', thumb, html, css, ring, head: { at: 'ring', spot: 'c' }, theme: { bg: '#fff7f3', panel: '#ffffffc7', text: ink, accent: '#6166ab', line: '#e7d9ee', font: 'Lexend', radius: 26, pad: 0, gap: 0, width: 1400, image: '', cards: false, cols: 12, rowh: 0, full: true } };
})();
