/* Цельные виды уведомлений и тегов. Вид хранится одной отметкой --jp-form, а правила собираются при каждой сборке:
   сначала снимается раскладка шаблона, потом ставится своя, поэтому вид одинаково встаёт на любой шаблон и убирается без следа.
   В записи свойств «~» в конце значит «без !important»: такие свойства меняет анимация. */
(function () {
  const rule = (sel, decl) => `${sel.split('|').map(s => '#root ' + s.trim()).join(',\n')} { ${decl.split(';').map(d => d.trim()).filter(Boolean).map(d => d.endsWith('~') ? d.slice(0, -1) + ';' : d + ' !important;').join(' ')} }`;
  const css = L => L.map(([s, d]) => s[0] === '@' ? `${s} { ${d} }` : rule(s, d)).join('\n');
  /* Теги: место и движение сильнее любой раскладки карточки (в том числе своей, по ячейкам), а цвета и рамки по-прежнему можно менять мышкой */
  const PAINT = /^(color|background|background-color|background-image|border|border-(color|radius|width|style)|text-shadow|box-shadow|font[\w-]*|letter-spacing|text-transform)\s*:/;
  const strong = L => L.map(([s, d]) => { if (s[0] === '@') return `${s} { ${d} }`; const P = d.split(';').map(x => x.trim()).filter(Boolean), soft = P.filter(x => PAINT.test(x)), hard = P.filter(x => !PAINT.test(x)); return [soft.length && rule(s, soft.join(';')), hard.length && rule(s, hard.join(';')).replace(/#root /g, '#root#root ')].filter(Boolean).join('\n'); }).join('\n');
  const mix = (c, p) => `color-mix(in srgb, ${c} ${p}%, transparent)`;

  /* ================= Уведомления ================= */
  const N = '.pp-top-bar-notifications-', POP = N + 'popover', LIST = N + 'list', IT = N + 'item', NEW = IT + ':is([data-read="false"], :has(> [class*="_unreadIndicator"]))', HV = IT + ':hover', AVS = IT + '-avatar-section', AV = IT + '-avatar', IMG = AV + ' img', CW = IT + '-content-wrapper', CT = IT + '-content', SU = IT + '-subject', BO = IT + '-body', TI = IT + '-timestamp', BIN = IT + '-archive-section', BAR = IT + ' > span';
  const M = 'var(--nt)', ON = 'var(--nt-on)', BG = 'var(--nt-bg)', soft = 'rgba(136, 136, 136, 0.14)', thin = 'rgba(136, 136, 136, 0.38)';
  const pic = (n, r = '50%') => [IMG, `width: ${n}px; height: ${n}px; border-radius: ${r}`];
  const wall = [[AVS, 'position: absolute; inset: 0; width: 100%; padding: 0'], [AV, 'width: 100%; height: 100%'], [IMG, 'width: 100%; height: 100%; object-position: 50% 22%; transition: transform .6s ease, filter .4s ease'], [HV + ' ' + AVS.slice(0) + ' img', 'transform: scale(1.09)']];
  const label = (at, more = '') => [[NEW + ' > span', `display: block; inset: ${at}; width: auto; height: auto; padding: 2px 9px; font-size: 11px; font-weight: 700; line-height: 18px; color: ${ON}; background: ${M}; border-radius: 10px; ${more}`], [NEW + ' > span::after', 'content: "New"']];
  const pulse = ['@keyframes jl-pulse', '0% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.7); opacity: 0; }'];
  /* Общая основа: раскладка шаблона снята, полосы непрочитанного нет — каждый вид отмечает новое по-своему */
  const BASE = v => [
    [POP, `--nt: ${v.mark}; --nt-on: ${v.on}; --nt-bg: ${v.bg}`],
    [LIST, 'display: flex; flex-direction: column; gap: 0; padding: 0; box-sizing: border-box'],
    [LIST + '::-webkit-scrollbar', 'width: 5px'], [LIST + '::-webkit-scrollbar-track', 'background: transparent'], [LIST + '::-webkit-scrollbar-thumb', `background: ${thin}; border-radius: 3px`],
    [IT, 'position: relative; box-sizing: border-box; display: flex; flex-shrink: 0; align-items: center; min-height: 0; margin: 0; padding: 0; background: transparent; border: 0; border-radius: 0; box-shadow: none; overflow: hidden; transition: transform .3s ease, box-shadow .3s ease, background-color .3s ease'],
    [NEW, 'background: transparent'],
    [AVS, 'position: relative; inset: auto; display: flex; flex-shrink: 0; align-items: center; width: auto; min-width: 0; height: auto; margin: 0; padding: 0; background: transparent; border: 0'], [AVS + '::after', 'display: none'],
    [AV, 'position: relative; display: block; width: auto; height: auto; margin: 0; border-radius: 0'],
    [IMG, 'display: block; max-width: none; min-height: 0; margin: 0; object-fit: cover; object-position: 50% 16%; border: 0; box-shadow: none; transform: none'],
    [CW, 'position: relative; z-index: 1; display: flex; flex: 1; align-items: center; min-width: 0; margin: 0; padding: 12px 46px 12px 12px; background: transparent; border: 0; text-shadow: none'],
    [CT, 'display: flex; flex-direction: column; gap: 3px; min-width: 0; width: 100%'],
    [SU, 'font-size: 13.5px; line-height: 1.35; font-weight: 500; overflow-wrap: anywhere'], [NEW + ' ' + SU, 'font-weight: 700'], [BO, 'font-size: 12.5px; line-height: 1.35; overflow-wrap: anywhere'], [TI, 'font-size: 11.5px; line-height: 1.3; opacity: .72'],
    [BAR, 'display: none; box-shadow: none'], [BIN, 'position: absolute; z-index: 3; top: 8px; right: 8px; left: auto; bottom: auto; margin: 0; padding: 0']
  ];
  const NOTIF = {
    cards: { t: 'Карточки', css: () => [[LIST, 'gap: 9px; padding: 12px'], [IT, `padding-left: 12px; background-color: ${soft}; border: 1px solid ${thin}; border-radius: 16px`], pic(46, '12px'), [HV, 'transform: translateX(5px)'],
      [NEW, `background-color: ${mix(M, 16)}; border-color: ${M}; box-shadow: 0 6px 22px ${mix(M, 28)}`], [NEW + ' > span', `display: block; inset: auto 16px 16px auto; width: 9px; height: 9px; background: ${M}; border-radius: 50%`], [NEW + ' > span::after', `content: ""; position: absolute; inset: 0; background: ${M}; border-radius: 50%; animation: jl-pulse 1.6s ease-out infinite`], pulse] },
    chat: { t: 'Сообщения', css: () => [[LIST, 'gap: 12px; padding: 14px 12px'], [IT, 'align-items: flex-end; overflow: visible'], [AVS, 'align-self: flex-end; padding: 0 10px 0 0'], pic(38), [CW, `background: ${soft}; border-radius: 18px 18px 18px 4px; transition: transform .3s ease`], [HV + ' ' + CW, 'transform: translateX(4px)'],
      [NEW + ' ' + CW, `background: ${M}`], [`${NEW} ${CT} *`, `color: ${ON}`], [NEW + ' ' + TI, 'opacity: .85'], [NEW + ' ' + BIN + ' button', `color: ${ON}; background: transparent; box-shadow: none`], [NEW + ' > span', `display: block; z-index: 2; inset: auto auto 0 27px; width: 11px; height: 11px; box-sizing: content-box; background: ${M}; border: 2px solid ${BG}; border-radius: 50%`]] },
    line: { t: 'Коротко', css: () => [[LIST, 'padding: 6px 0'], [AVS, 'padding: 7px 0 7px 26px'], pic(28), [HV, `background-color: ${soft}`], [CW, 'padding: 7px 44px 7px 10px'], [CT, 'flex-direction: row; align-items: baseline; gap: 10px'], [SU, 'flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 13px'], [BO, 'display: none'], [TI, 'flex: none; white-space: nowrap'], [BIN, 'top: 50%; transform: translateY(-50%)'],
      [NEW + ' > span', `display: block; inset: calc(50% - 4px) auto auto 10px; width: 8px; height: 8px; background: ${M}; border-radius: 50%; box-shadow: 0 0 0 4px ${mix(M, 25)}`]] },
    big: { t: 'Афиши', css: () => [[LIST, 'gap: 10px; padding: 12px'], [IT, 'min-height: 124px; background: #101014; border-radius: 16px'], ...wall, [AVS + '::after', 'content: ""; display: block; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(12, 12, 16, 0.94) 18%, rgba(12, 12, 16, 0.62) 55%, rgba(12, 12, 16, 0.08))'], [CW, 'padding: 14px 34% 14px 18px'], [`${CT} *`, 'color: #ffffff'],
      [NEW, `box-shadow: 0 0 0 2px ${M}`], ...label('auto 12px 12px auto')] },
    tiles: { t: 'Плитка', css: () => [[LIST, 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 12px'], [IT, 'align-items: flex-end; min-height: 188px; background: #101014; border-radius: 14px'], ...wall, [AVS + '::after', 'content: ""; display: block; position: absolute; inset: 0; background: linear-gradient(transparent 22%, rgba(12, 12, 16, 0.92) 78%)'], [CW, 'padding: 12px; transition: transform .35s ease'], [HV + ' ' + CW, 'transform: translateY(-6px)'], [`${CT} *`, 'color: #ffffff'], [SU, 'font-size: 13px'], [BO, 'display: none'],
      [NEW, `box-shadow: 0 0 0 2px ${M}`], ...label('10px auto auto 10px')] },
    time: { t: 'Лента времени', css: () => [[LIST, 'padding: 12px 12px 12px 14px'], [IT, 'align-items: flex-start; padding-bottom: 6px; overflow: visible'], [IT + '::before', `content: ""; display: block; position: absolute; left: 18px; top: 0; bottom: 0; width: 2px; background: ${thin}`], [NEW + '::before', `background: linear-gradient(${M}, ${mix(M, 20)}); box-shadow: 0 0 10px ${M}`], [AVS, 'z-index: 1; align-self: flex-start; padding: 8px 0 0'], [IMG, `box-sizing: border-box; width: 38px; height: 38px; border: 3px solid ${BG}; border-radius: 50%`], [CW, 'padding: 8px 44px 12px 14px'], [TI, 'order: -1'], [NEW + ' ' + TI, `color: ${v0}; opacity: 1; font-weight: 700`],
      [NEW + ' > span', `display: block; z-index: 0; inset: 8px auto auto 0; width: 38px; height: 38px; box-sizing: border-box; background: transparent; border: 2px solid ${M}; border-radius: 50%; animation: jl-pulse 1.8s ease-out infinite`], pulse] },
    ticket: { t: 'Билеты', css: () => { const cut = 'radial-gradient(circle at 92px 0, transparent 8px, #000 8.5px) 0 0 / 100% 51% no-repeat, radial-gradient(circle at 92px 100%, transparent 8px, #000 8.5px) 0 100% / 100% 51% no-repeat'; return [[LIST, 'gap: 10px; padding: 12px'], [IT, `align-items: stretch; min-height: 104px; background: ${soft}; border-radius: 10px; -webkit-mask: ${cut}; mask: ${cut}`], [AVS, `width: 92px; border-right: 2px dashed ${thin}`], [AV, 'width: 100%; height: 100%'], [IMG, 'position: absolute; width: 100%; height: 100%'], [CW, 'padding: 12px 46px 12px 16px'], [HV, 'transform: translateY(-3px)'],
      [NEW, `background: ${mix(M, 26)}`], [NEW + ' > span', `display: block; inset: auto 12px 12px auto; width: auto; height: auto; padding: 1px 7px; font-size: 13px; font-weight: 800; line-height: 17px; color: ${v0}; background: transparent; border: 2px solid ${v0}; border-radius: 4px; transform: rotate(-9deg)`], [NEW + ' > span::after', 'content: "New"']]; } },
    hard: { t: 'Рамка с тенью', css: () => [[POP, 'border-radius: 0; border: 3px solid currentColor'], [POP + '::before', 'border-radius: 0'], [LIST, 'gap: 14px; padding: 14px 20px 18px 14px'], [IT, 'padding-left: 12px; border: 2px solid currentColor; box-shadow: 4px 4px 0 currentColor; overflow: visible'], [HV, 'transform: translate(-3px, -3px); box-shadow: 7px 7px 0 currentColor'], [IMG, 'box-sizing: border-box; width: 52px; height: 52px; border: 2px solid currentColor; border-radius: 0'], [NEW, `background: ${M}`], [`${NEW} ${CT} *`, `color: ${ON}`], [NEW + ' ' + TI, 'opacity: 1']] },
    neon: { t: 'Бегущий огонь', css: () => [[LIST, 'gap: 11px; padding: 14px'], [IT, `border-radius: 16px; background: ${soft}`], [AVS + '|' + CW, 'z-index: 2'], [AVS, 'padding-left: 14px'], pic(46), [HV, `box-shadow: 0 0 24px ${mix(M, 40)}`],
      [NEW + '::before', `content: ""; display: block; position: absolute; left: 50%; top: 50%; width: 560px; height: 560px; margin: -280px 0 0 -280px; background: conic-gradient(transparent 0 58%, ${M} 78%, #ffffff 86%, ${M} 92%, transparent); animation: jl-spin 3.2s linear infinite`], [NEW + '::after', `content: ""; display: block; position: absolute; inset: 2px; background: ${BG}; border-radius: 14px`], [NEW, `box-shadow: 0 0 20px ${mix(M, 38)}; background: ${mix(M, 30)}`], ['@keyframes jl-spin', 'to { transform: rotate(360deg); }']] },
    deck: { t: 'Колода', css: () => [[LIST, 'padding: 18px 16px 58px'], [SU + '|' + BO, 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis'], [IT, `min-height: 108px; margin-bottom: -36px; padding-left: 14px; align-items: flex-start; background: ${BG}; border: 1px solid ${thin}; border-radius: 18px; box-shadow: 0 -10px 24px rgba(0, 0, 0, 0.28)`], [AVS, 'align-self: flex-start; padding-top: 14px'], pic(44, '12px'), [HV, 'transform: translateY(-8px) rotate(-1deg)'], [HV + ' ~ ' + IT, 'transform: translateY(38px)'],
      [NEW, `background: linear-gradient(${mix(M, 34)}, transparent 70%), ${BG}; border-color: ${M}`], ...label('-1px auto auto 24px', 'border-radius: 0 0 8px 8px')] }
  };
  const v0 = 'var(--nt-ink)';

  /* ================= Теги карточки ================= */
  const W = '.pp-cc-wrapper', OPEN = W + ':is(:hover, :focus-within)', TG = '.pp-cc-tags', UL = TG + ' > ul', LI = TG + ' .pp-cc-tags-wrap', PILL = TG + ' .pp-cc-tags-item', ROW = '.pp-cc-list-container', COVER = '.profile-character-card-avatar-aspect-ratio', STAT = '.profile-character-card-stats-box', NAME = '.profile-character-card-stack-link-component-box', DESC = '.profile-character-card-description-box';
  const spring = 'cubic-bezier(.2, 1.5, .4, 1)', one = v => v.stamp ? LI + ':not(:has(.pp-tag-limitless))' : LI;
  /* Теги появляются друг за другом */
  const queue = (sel, step) => Array.from({ length: 12 }, (_, i) => [`${OPEN} ${sel}:nth-child(${i + 1})`, `transition-delay: ${(i * step).toFixed(3)}s; animation-delay: ${(i * step).toFixed(3)}s`]);
  const fly = (sel, from, step = .05, ease = spring, t = .5) => [[sel, `${from}; transition: transform ${t}s ${ease}, opacity ${t * .6}s ease, filter ${t}s ease`], [`${OPEN} ${sel}`, 'opacity: 1; transform: none; filter: none'], ...queue(sel, step)];
  /* Печать и штамп Limitless на своих местах мешали бы: в выезжающих видах это обычный тег */
  const plain = v => v.stamp ? [[LI, 'position: static; margin: 0; transform: none'], [TG + ' .pp-tag-limitless', 'display: inline-block; width: auto; height: auto; padding: 3px 10px; font-size: 12px; font-weight: 600; line-height: 1.35; font-style: normal; letter-spacing: 0; text-transform: none; background: transparent; border: 1px solid currentColor; border-radius: 10px; filter: none']] : [];
  const free = v => [[OPEN, 'z-index: 60'], [UL, 'display: flex; flex-wrap: wrap; gap: 6px; box-sizing: border-box; width: 100%; height: auto; max-height: none; margin: 0; padding: 0; overflow: visible; opacity: 1'], [TG, 'grid-area: auto; display: block; transform: none'], ...(v.tok ? [[DESC, 'margin-bottom: 26px']] : []), ...plain(v)];
  /* Где лежит обложка: доли карточки измерены, когда выбирали вид */
  const box = v => v.wide ? 'left: 0; top: 0; width: 100%; height: 100%' : v.poster ? `left: ${v.x}%; top: 5%; width: ${v.w}%; height: 48%` : `left: ${v.x}%; top: ${v.y}px; width: ${v.w}%; height: auto; aspect-ratio: ${v.r}`;
  const out = [W, 'overflow: visible'];
  const over = v => [...free(v), [TG, `position: absolute; z-index: 6; right: auto; bottom: auto; ${box(v)}; box-sizing: border-box; max-width: none; max-height: none; min-width: 0; margin: 0; border-radius: ${(v.wide ? v.crad : v.rad) || 0}; padding: 12px; overflow: hidden; pointer-events: none; display: flex; opacity: 1`], ...(v.wide ? [] : [[STAT, 'z-index: 7']]), ...(v.dip ? [[NAME, 'z-index: 7']] : []), [PILL, 'color: #ffffff; background: rgba(12, 12, 16, 0.62); border-color: rgba(255, 255, 255, 0.4); text-shadow: none']];
  /* Обложка на всю карточку или сбоку: лоток выезжает внутри неё, от верхнего края или снизу */
  const tray = v => { const up = !v.wide, shut = up ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)'; return [...free(v), ...(v.wide ? [] : [[STAT, 'z-index: 7']]),
    [TG, `position: absolute; z-index: 6; inset: ${up ? '0 0 auto 0' : 'auto 0 0 0'}; width: auto; max-width: none; min-width: 0; height: auto; max-height: 100%; box-sizing: border-box; margin: 0; padding: ${up ? '44px 12px 16px' : '14px 12px'}; overflow: hidden; opacity: 1; background: ${v.tray}; border-radius: ${v.crad || 0}; clip-path: ${shut}; transition: clip-path .45s cubic-bezier(.3, .9, .3, 1)`], [`${OPEN} ${TG}`, 'clip-path: inset(0)'], [UL, 'justify-content: center'], ...fly(LI, `opacity: 0; transform: translateY(${up ? -34 : 34}px)`, .035)]; };
  const EDGE = 'linear-gradient(90deg, transparent, #000 14px, #000 calc(100% - 14px), transparent)';
  const TAGS = {
    side: { t: 'Сбоку, из-за обложки', css: v => v.lean ? fly(one(v), 'opacity: 0; transform: translateX(-150px) scale(.5)') : v.cut ? [...over(v), [TG, 'align-items: center; background: rgba(12, 12, 16, 0.5); transition: background-color .4s ease'], [UL, 'justify-content: center'], ...fly(LI, 'opacity: 0; transform: translateX(-190px) rotate(-8deg) scale(.6)')] : [...free(v), out,
      [ROW, 'display: flex; flex-wrap: nowrap; gap: 20px; width: 0; min-width: 100%; box-sizing: border-box; padding: 30px 270px 34px 14px; overflow-x: auto; overflow-y: hidden'], [ROW + '::-webkit-scrollbar', 'height: 6px'], [ROW + '::-webkit-scrollbar-track', 'background: transparent'], [ROW + '::-webkit-scrollbar-thumb', 'background: rgba(136, 136, 136, 0.5); border-radius: 3px'],
      [W, `flex: 0 0 auto; width: ${v.card}px; margin-right: 0; transition: margin .5s cubic-bezier(.3, .9, .3, 1), transform .4s ease`], [OPEN, 'margin-right: 246px'],
      /* левый край срезан по краю карточки: теги выходят из-за неё при любой раскладке */
      [TG, 'position: absolute; z-index: 1; inset: 24px auto auto 100%; width: 250px; max-width: none; height: auto; max-height: none; min-width: 0; box-sizing: border-box; margin: 0; padding: 0 0 0 26px; overflow: visible; opacity: 1; clip-path: inset(-40px -40px -40px 0)'], [UL, 'justify-content: flex-start'],
      ...fly(LI, 'opacity: 0; transform: translateX(-190px) rotate(-8deg) scale(.6)')] },
    under: { t: 'Лоток под обложкой', css: v => v.lean ? fly(one(v), 'opacity: 0; transform: translateY(-40px)') : v.wide || v.poster || v.cut ? tray(v) : [...free(v), out,
      [TG, `position: absolute; z-index: 6; left: ${v.x}%; right: auto; bottom: auto; top: ${v.y2}px; margin: ${v.h}% 0 0; width: ${v.w}%; max-width: none; min-width: 0; height: auto; max-height: none; box-sizing: border-box; padding: 14px 12px; overflow: visible; opacity: 1; background: ${v.tray}; border-radius: 0 0 14px 14px; box-shadow: 0 18px 34px rgba(0, 0, 0, 0.35); clip-path: inset(0 0 100% 0); transition: clip-path .45s cubic-bezier(.3, .9, .3, 1)`], [`${OPEN} ${TG}`, 'clip-path: inset(0 -40px -50px -40px)'], [UL, 'justify-content: center'], ...fly(LI, 'opacity: 0; transform: translateY(-34px)', .035)] },
    fan: { t: 'Веером по обложке', css: v => v.lean ? fly(one(v), 'opacity: 0; transform: translateY(70px) rotate(-40deg) scale(.2)') : [...over(v), [TG, `align-items: flex-end; background: linear-gradient(${v.wide ? 'rgba(8, 8, 12, 0.7), rgba(8, 8, 12, 0.88)' : 'transparent, rgba(8, 8, 12, 0.72)'}); background-size: 100% 0%; background-repeat: no-repeat; background-position: 0 100%; transition: background-size .4s ease`], [`${OPEN} ${TG}`, 'background-size: 100% 100%'], [UL, 'justify-content: center'],
      ...fly(LI, 'opacity: 0; transform: translateY(90px) rotate(-50deg) scale(.2)', .055), [LI + ':nth-child(even)', 'transform: translateY(90px) rotate(50deg) scale(.2)'], [`${OPEN} ${LI}:nth-child(n)`, 'transform: none']] },
    glass: { t: 'Матовое стекло', css: v => v.lean ? fly(one(v), 'opacity: 0; filter: blur(8px); transform: translateY(24px)') : [...over(v), [TG, 'align-items: center; background: rgba(18, 18, 26, 0.42); backdrop-filter: blur(9px) saturate(1.4); -webkit-backdrop-filter: blur(9px) saturate(1.4); clip-path: inset(100% 0 0 0); transition: clip-path .5s cubic-bezier(.3, .9, .3, 1)'], [`${OPEN} ${TG}`, 'clip-path: inset(0)'], [UL, 'justify-content: center'], ...fly(LI, 'opacity: 0; transform: translateY(40px)', .04)] },
    /* Одна строка, которая едет от края до края и обратно. left считается от ширины места, translateX — от длины строки: вместе они дают ровно весь путь */
    ticker: { t: 'Бегущая строка', all: 1, css: v => [...plain(v), [TG, `${v.lean ? '' : 'width: auto; align-self: stretch; justify-self: stretch; '}min-width: 0; max-width: 100%; height: auto; max-height: none; box-sizing: border-box; overflow: hidden; opacity: 1; -webkit-mask-image: ${EDGE}; mask-image: ${EDGE}`],
      [UL, `position: relative; left: 0~; display: flex; flex-wrap: nowrap; justify-content: flex-start; gap: 6px; box-sizing: border-box; width: max-content; min-width: 100%; max-width: none; height: auto; max-height: none; margin: 0; padding: 2px 14px; overflow: visible; opacity: 1; transform: none~; animation: jl-run ${v.sec || 8}s ease-in-out infinite alternate`],
      [LI, 'flex: none'], [PILL, 'white-space: nowrap; overflow-wrap: normal'], [TG + ':hover > ul', 'animation-play-state: paused'], ['@keyframes jl-run', '0%, 8% { left: 0; transform: translateX(0); } 92%, 100% { left: 100%; transform: translateX(-100%); }']] },
    roll: { t: 'Перекидное табло', css: v => fly(one(v), 'opacity: .45; transform: perspective(300px) rotateX(-82deg)', .07, 'cubic-bezier(.3, 1.8, .5, 1)', .45) },
    fade: { t: 'Из тумана', css: v => fly(one(v), 'opacity: .4; transform: scale(.94); filter: blur(5px)', .05, 'ease', .5) },
    neon: { t: 'Неоновая вывеска', css: v => { const P = v.stamp ? TG + ' .pp-cc-tags-item:not(.pp-tag-limitless)' : PILL, sel = one(v); return [[P, `color: ${v.ink}; background: transparent; border: 1px solid ${mix(v.mark, 60)}; transition: box-shadow .2s, color .2s`], [sel, 'opacity: .38~'], [`${OPEN} ${sel}`, 'opacity: 1~; animation: jl-neon .7s steps(1) both'], ...queue(sel, .09),
      [`${OPEN} ${P}`, `color: ${v.dark ? '#ffffff' : v.ink}; border-color: ${v.mark}; box-shadow: 0 0 12px ${mix(v.mark, 70)}, inset 0 0 9px ${mix(v.mark, 45)}${v.dark ? `; text-shadow: 0 0 9px ${v.mark}` : ''}`], ['@keyframes jl-neon', '0% { opacity: .38; } 12% { opacity: 1; } 24% { opacity: .3; } 40% { opacity: 1; } 52% { opacity: .5; } 62%, 100% { opacity: 1; }']]; } }
  };

  /* ---------- замеры: цвета и размеры шаблона, на который ставят вид ---------- */
  const solid = c => { const t = JPFlat.read(c); return t && t.a > .5 ? t : null; }, light = t => JPFlat.lab(t)[0] > .66, hex = t => '#' + [t.r, t.g, t.b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  function measure(k, card, away) {
    const d = JP.doc, V = d.defaultView, cs = e => V.getComputedStyle(e), q = (s, r = d) => r.querySelector(s), bad = q(N + 'badge'), bio = q('.bio-banner'), grey = t => Math.max(t.r, t.g, t.b) - Math.min(t.r, t.g, t.b) < 24;
    /* цвет отметки: значок у колокольчика, а если он серый — акцент баннера */
    let m = bad && solid(cs(bad).backgroundColor); const ac = bio && solid(cs(bio).getPropertyValue('--bio-accent').trim() || 'transparent'); if ((!m || grey(m)) && ac && !grey(ac)) m = ac; m = m || JPFlat.read('#f786f4'); const mark = hex(m);
    if (k === 'notif') { const t = q(N + 'popover-title'), p = q(POP), ink = t && JPFlat.read(cs(t).color), b = p && solid(cs(p).backgroundColor), dark = b ? !light(b) : ink ? light(ink) : true; return { mark, on: light(m) ? '#17151a' : '#ffffff', bg: b ? hex(b) : dark ? '#1f2024' : '#fbf6ec', ink: dark === light(m) ? mark : dark ? '#ffffff' : '#1c1a17' }; }
    const c = card || q(W), a = c && q(COVER, c), s = a && a.offsetParent, tag = c && [...c.querySelectorAll('.pp-cc-tags-item')].find(e => !e.matches('.pp-tag-limitless')) || q('.pp-cc-tags-item'), own = q(TG, c) || q(TG); if (!a || !s || !tag || !own) return null; const stack = q('.profile-character-card-stack', c), rad = e => { const g = cs(e); return ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(x => Math.round(parseFloat(g[`border${x}Radius`]) || 0) + 'px').join(' '); }, cut = [c, stack].some(e => e && cs(e).clipPath !== 'none'), hid = cs(own).display === 'none', lean = cs(own).position === 'absolute', inl = own.style.display;
    /* В этих видах теги уходят из потока, и части карточки сдвигаются: меряем уже без них */
    if (away && !lean) own.style.setProperty('display', 'none', 'important'); try {
    const nm = q(NAME, c), box = q('.profile-character-card-box', c), top = a.offsetTop, low = top + a.offsetHeight, nt = nm ? nm.offsetTop : low, dip = !!nm && nm.offsetParent === s && a.offsetHeight <= c.offsetHeight * .85 && nt > top + 40 && nt < low, H = dip ? nt - top : a.offsetHeight;
    const ink = JPFlat.read(cs(tag).color), dark = !ink || light(ink), w = s.offsetWidth || 1, h = c.offsetHeight || 1, st = [...d.querySelectorAll('.pp-cc-tags-wrap')].find(e => e.querySelector('.pp-tag-limitless')), n = x => Math.round(x * 10) / 10;
    return { cut, hid, rad: rad(a), crad: rad(c), mark, dark, ink: ink ? hex(ink) : '#ffffff', tray: dark ? 'rgba(20, 19, 25, 0.94)' : 'rgba(252, 247, 236, 0.96)', stamp: !!st && cs(st).position === 'absolute', lean, poster: a.offsetHeight > h * .85, wide: a.offsetWidth < w * .6, x: n(a.offsetLeft / w * 100), w: n(a.offsetWidth / w * 100), y: top, y2: top + (dip ? Math.max(0, nt + nm.offsetHeight - low) : 0), h: n(a.offsetHeight / w * 100), dip, r: Math.round(a.offsetWidth / H * 100) / 100, tok: !!box && cs(box).position === 'absolute' && a.offsetHeight <= h * .85 && a.offsetWidth >= w * .6, card: Math.max(200, Math.min(420, c.offsetWidth)) };
    } finally { own.style.display = inl; }
  }

  const SETS = { notif: [NOTIF, POP], tags: [TAGS, TG] }, FORM = '--jp-form';
  /* Теги видны по наведению только на широком экране, поэтому и мерить карточку надо на нём, даже если открыт телефон */
  const broad = go => { const f = JP.doc.defaultView.frameElement, w = f && f.getBoundingClientRect().width && f.offsetWidth; if (!f || w > 1024) return go(); const was = f.style.cssText; f.style.setProperty('width', '1280px', 'important'); f.style.setProperty('max-width', 'none', 'important'); f.style.setProperty('min-width', '1280px', 'important'); try { return go(); } finally { f.style.cssText = was; } };
  const read = (sc, k) => { const v = ((JP.S.visual[sc] || {})[SETS[k][1]] || {})[FORM]; if (!v) return null; try { const o = JSON.parse(decodeURIComponent(v.replace(/^"|"$/g, ''))); return SETS[k][0][o.id] ? o : null; } catch (e) { return null; } };
  const write = (k, id, v) => JP.put(SETS[k][1], { [FORM]: id ? `"${encodeURIComponent(JSON.stringify({ id, ...v }))}"` : '' });
  const indent = t => t.replace(/^(?=.)/gm, '  '), wrap = (q, t) => `@media ${q} {\n${indent(t)}\n}`;
  const tagCss = (id, v) => [...(v.hid ? [[TG, 'display: block; grid-column: 1 / -1; max-height: none']] : []), ...TAGS[id].css(v)];
  /* Карточка со своей раскладкой («только карточка № 3») получает свои размеры */
  const solo = (n, L) => { const one = `${W}:nth-child(${n})`; return L.filter(([s]) => s[0] === '@' || !s.startsWith(ROW)).map(([s, d]) => s[0] === '@' ? [s, d] : [s.split('|').map(x => x.startsWith(W) ? one + x.slice(W.length) : one + ' ' + x).join('|'), d]); };
  /* Своя раскладка поверх шаблона, у которого карточка раскрывается по-своему: снимается раздвигание соседей, высота, спрятанные части и штамп Limitless.
     Правила обычной силы, поэтому любую часть по-прежнему можно двигать мышкой */
  const STACK = '.profile-character-card-stack', AUTH = '.profile-character-card-creator-name-link', TOK = '.profile-character-card-box', HOT = String.raw`\.pp-cc-wrapper:(?:is\([^)]*hover[^)]*\)|hover)\s*(?:,[^{}]*)?\{[^}]*?`, STAMP = /pp-cc-tags-wrap:has\(\.pp-tag-limitless\)[^{}]*\{[^}]*position:\s*absolute/;
  const lays = () => Object.entries(JP.S.visual.base).filter(([s, d]) => d['--jp-lay'] && s.endsWith(STACK)).map(([s]) => +(/nth-child\((\d+)\)/.exec(s) || [])[1] || 0);
  function house() {
    const L = lays(), t = JP.S.css; if (!L.length) return ''; const all = [], wide = [], one = LI + ':has(.pp-tag-limitless)';
    if (STAMP.test(t)) all.push(...plain({ stamp: 1 }).map(([s, d]) => [s === LI ? one : s, d]));
    if (new RegExp(HOT + 'margin-right').test(t)) { const lap = /\.pp-cc-wrapper\s*\{[^}]*margin-right:\s*-/.test(t); wide.push([W, 'height: auto'], [OPEN, `margin-right: ${lap ? '24px' : '0'}`], [STACK, `position: relative; left: auto; top: auto; width: 100%${lap ? '; background-color: var(--bio-bg)' : ''}`], [[NAME, AUTH, DESC, TG, TOK].join('|'), 'width: auto; visibility: visible; transform: none'], [[NAME, AUTH, TOK].join('|'), 'opacity: 1']); }
    const put = R => (L.includes(0) ? [R] : L.map(n => solo(n, R))).map(css).join('\n');
    return [all.length && put(all), wide.length && wrap('(min-width: 641px)', put(wide))].filter(Boolean).join('\n');
  }
  /* Раскладку карточки могут поменять и после выбора вида: тогда размеры снимаются заново, а вид остаётся */
  let mute = false, seen = null, late = 0, last = 0;
  const cards = () => { const V = JP.S.visual.base, L = new Set(); Object.keys(V).forEach(s => { const m = /pp-cc-wrapper:nth-child\((\d+)\)/.exec(s); if (m) L.add(+m[1]); }); return [...L]; };
  const OUT = new Set(['side', 'under', 'fan', 'glass']);
  const gauge = id => broad(() => { const all = [...JP.doc.querySelectorAll(W)], own = cards().filter(n => all[n - 1]), first = all.find((c, i) => !own.includes(i + 1)), v = measure('tags', first, OUT.has(id)); if (!v) return null; const o = {}; own.forEach(n => { const x = measure('tags', all[n - 1], OUT.has(id)); if (x && JSON.stringify(x) !== JSON.stringify(v)) o[n] = x; }); return Object.keys(o).length ? { ...v, own: o } : v; });
  const keyNow = () => JSON.stringify([JP.S.visual, JP.S.css, JP.S.theme, JP.S.pal]);
  function sync() {
    clearTimeout(late); late = 0; if (mute || !JP.doc || !JP.doc.querySelector(W)) return; if (lays().length) JP.looks.renew(); const F = ['base', 'tablet'].filter(sc => read(sc, 'tags')); if (!F.length) { seen = null; return; } if (seen === keyNow()) return;
    mute = true; let v = null; try { JP.render(); v = gauge(read(F[0], 'tags').id); } finally { mute = false; }
    if (v) F.forEach(sc => { const was = JP.UI.scope, { id, sec } = read(sc, 'tags'); JP.UI.scope = sc; try { write('tags', id, sec ? { ...v, sec } : v); } finally { JP.UI.scope = was; } }); seen = keyNow(); last = Date.now(); JP.render();
  }
  /* Собранный код: у телефона и планшета может быть свой вид, тогда общий на них не действует */
  function build() {
    const out = [], kf = {}, take = L => L.filter(([s, d]) => { if (s[0] !== '@') return true; kf[s] = d; return false; });
    Object.keys(SETS).forEach(k => {
      const F = { base: read('base', k), pc: k === 'tags' ? null : read('pc', k), tablet: read('tablet', k), mobile: read('mobile', k) }, make = o => css(take([...(k === 'notif' ? [...BASE(o), [POP, `--nt-ink: ${o.ink}`]] : []), ...SETS[k][0][o.id].css(o)])), pills = o => [strong(take(tagCss(o.id, o))), ...Object.entries(o.own || {}).map(([n, v]) => strong(take(solo(n, tagCss(o.id, v)))))].join('\n');
      /* на телефоне нет курсора: теги там остаются такими, как в шаблоне */
      if (k === 'tags') { if (mute) return; ['base', 'tablet'].forEach(sc => { if (F[sc] && TAGS[F[sc].id].all && !F.tablet) out.push(pills(F[sc])); else if (F[sc]) out.push(wrap(sc === 'base' ? `(min-width: ${F.tablet ? 1025 : 769}px)` : '(min-width: 769px) and (max-width: 1024px)', pills(F[sc]))); }); return; }
      const lo = F.tablet ? 1025 : F.mobile ? 769 : 0; if (F.pc) out.push(wrap('(min-width: 1025px)', make(F.pc)));
      if (F.base && !(F.pc && lo === 1025)) { const q = [lo && `(min-width: ${lo}px)`, F.pc && '(max-width: 1024px)'].filter(Boolean).join(' and '); out.push(q ? wrap(q, make(F.base)) : make(F.base)); }
      if (F.tablet) out.push(wrap((F.mobile ? '(min-width: 769px) and ' : '') + '(max-width: 1024px)', make(F.tablet))); if (F.mobile) out.push(wrap('(max-width: 768px)', make(F.mobile)));
    });
    const h = house(); if (h) out.unshift(h);
    if (!out.length) return ''; const names = Object.entries(kf);
    return [...names.map(([s, d]) => `${s} { ${d} }`), ...out, names.length && `@media (prefers-reduced-motion: reduce) {\n  #root ${IT}, #root ${IT} *, #root ${IT}::before, #root ${IT} *::after, #root ${TG} * { animation: none !important; }\n}`].filter(Boolean).join('\n');
  }
  /* Цвет непрочитанных: меняется один, подписи на нём остаются читаемыми */
  const tint = c => { const sc = read(JP.UI.scope, 'notif') ? JP.UI.scope : 'base', o = read(sc, 'notif'), t = JPFlat.read(c); if (!o || !t) return; const b = JPFlat.read(o.bg), dark = !light(b), { id, ...v } = o, was = JP.UI.scope; JP.UI.scope = sc; write('notif', id, { ...v, mark: hex(t), on: light(t) ? '#17151a' : '#ffffff', ink: dark === light(t) ? hex(t) : dark ? '#ffffff' : '#1c1a17' }); JP.UI.scope = was; JP.refresh(); };
  /* Одна настройка вида тегов поверх замеров: они обновляются сами, а выбор человека остаётся */
  const tune = o => { const f = read('base', 'tags'); if (!f) return; const { id, ...v } = f, was = JP.UI.scope; JP.UI.scope = 'base'; write('tags', id, { ...v, ...o }); JP.UI.scope = was; JP.refresh(); };
  window.JPForms = { tune, rules: css, mix, tint, broad, SETS, FORM, read, write, measure, gauge, lays, sync, build };
  /* Включается из looks.js: здесь основы песочницы ещё не загружены */
  JPForms.start = () => {
    const refresh0 = JP.refresh; JP.refresh = () => { if (Date.now() - last > 250) sync(); else if (!mute && !late) late = setTimeout(() => { const s = seen; sync(); if (seen !== s) JP.save(); }, 260); refresh0(); };
    JP.on('doc', () => setTimeout(() => { sync(); JP.save(); }, 60));
  };
})();
