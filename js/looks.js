/* Готовые виды для частей сайта: окно уведомлений и шапка профиля (аватар, ник, подписчики, бейджи, дата, кнопки).
   Каждый вид: base — правила для всех экранов, mobile — поправки для телефона. Всё пишется в обычные правки, поэтому любую часть потом можно менять мышкой. */
(function () {
  const { UI } = JP;
  const N = '.pp-top-bar-notifications-', POP = N + 'popover', LIST = N + 'list', IT = N + 'item', AVS = IT + '-avatar-section', IMG = IT + '-avatar img', CW = IT + '-content-wrapper', CT = IT + '-content', SU = IT + '-subject', BO = IT + '-body', TI = IT + '-timestamp', HD = N + 'popover-header', TT = N + 'popover-title', ALL = N + 'view-all';
  const glass = 'rgba(136, 136, 136, 0.16)', thin = 'rgba(136, 136, 136, 0.4)', col = { display: 'flex', 'flex-direction': 'column' };
  const sq = (n, r) => ({ width: n + 'px', height: n + 'px', 'max-width': 'none', 'object-fit': 'cover', 'border-radius': r });
  const NOTIF = {
    cards: { t: 'Карточки', base: { [LIST]: { ...col, gap: '8px', padding: '10px' }, [IT]: { 'background-color': glass, border: `1px solid ${thin}`, 'border-radius': '12px', overflow: 'hidden', 'flex-shrink': '0' } } },
    chat: { t: 'Сообщения', base: { [LIST]: { ...col, gap: '10px', padding: '12px' }, [IT]: { border: '0', 'flex-shrink': '0' }, [AVS]: { 'align-items': 'flex-end', 'min-width': '0', padding: '0 8px 0 0' }, [IMG]: sq(34, '50%'), [CW]: { 'background-color': glass, 'border-radius': '14px 14px 14px 2px', padding: '10px 12px' } } },
    line: { t: 'Коротко', base: { [IT]: { 'align-items': 'center' }, [AVS]: { 'min-width': '0', 'flex-shrink': '0', padding: '6px 4px 6px 12px' }, [IMG]: sq(26, '50%'), [CW]: { 'min-width': '0', padding: '8px 40px 8px 8px' }, [CT]: { 'min-width': '0', 'flex-direction': 'row', 'align-items': 'baseline', gap: '8px' }, [SU]: { flex: '1', 'min-width': '0', 'white-space': 'nowrap', overflow: 'hidden', 'text-overflow': 'ellipsis', 'font-size': '13px' }, [BO]: { display: 'none' }, [TI]: { 'white-space': 'nowrap', 'font-size': '11px' } } },
    big: { t: 'Крупные картинки', base: { [LIST]: { ...col, gap: '10px', padding: '12px' }, [IT]: { border: `1px solid ${thin}`, 'border-radius': '10px', overflow: 'hidden', 'align-items': 'stretch', 'flex-shrink': '0' }, [AVS]: { padding: '0', 'min-width': '0', 'align-items': 'stretch' }, [IT + '-avatar']: { 'align-items': 'stretch' }, [IMG]: { width: '92px', height: '100%', 'min-height': '112px', 'max-width': 'none', 'object-fit': 'cover', 'border-radius': '0' }, [CW]: { 'align-items': 'center' } } },
    tiles: { t: 'Плитка', base: { [LIST]: { display: 'grid', 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', gap: '10px', padding: '12px' }, [IT]: { ...col, 'justify-content': 'flex-start', 'align-items': 'stretch', border: `1px solid ${thin}`, 'border-radius': '10px', overflow: 'hidden' }, [AVS]: { padding: '0', 'min-width': '0' }, [IT + '-avatar']: { width: '100%' }, [IMG]: { width: '100%', height: '96px', 'max-width': 'none', 'object-fit': 'cover', 'object-position': '50% 20%', 'border-radius': '0' }, [CW]: { padding: '8px 10px 10px' }, [SU]: { 'font-size': '13px' }, [BO]: { 'font-size': '12px' } } },
    time: { t: 'Лента времени', base: { [LIST]: { padding: '12px 14px 12px 18px' }, [IT]: { border: '0', 'border-left': `2px solid ${thin}`, 'padding-bottom': '6px' }, [AVS]: { 'min-width': '0', padding: '4px 4px 0 0', 'margin-left': '-17px' }, [IMG]: sq(32, '50%'), [CT]: col, [CW]: { padding: '4px 34px 10px 6px' }, [TI]: { order: '-1', 'font-size': '11px', 'letter-spacing': '0.04em' } } },
    ticket: { t: 'Билеты', base: { [POP]: { 'border-radius': '4px' }, [LIST]: { ...col, gap: '8px', padding: '10px' }, [IT]: { border: '1px dashed currentColor', 'border-radius': '2px', 'flex-shrink': '0' }, [AVS]: { 'border-right': '1px dashed currentColor' }, [IMG]: sq(44, '2px'), [TT]: { 'letter-spacing': '0.06em' } } },
    hard: { t: 'Рамка с тенью', base: { [POP]: { 'border-radius': '0', border: '2px solid currentColor', 'box-shadow': '6px 6px 0 rgba(0, 0, 0, 0.55)' }, [HD]: { 'border-bottom': '2px solid currentColor' }, [ALL]: { 'border-bottom': '2px solid currentColor' }, [LIST]: { 'border-radius': '0' }, [IT]: { 'border-bottom': `2px solid ${thin}`, 'border-radius': '0' }, [IMG]: sq(48, '0') } }
  };

  const CARD = '.profile-uc-background-flex', ST = '.profile-info-stack', ROW = '.profile-info-hstack', BOX = '.pp-uc-avatar-container', AV = '.pp-uc-avatar', IN = '.profile-info-stack-inner', TR = '.profile-info-stack-inner-flex', BIO = '.pp-uc-about-me', ACT = '.profile-info-stack > [class*="_actions_"]', ACR = '.profile-info-stack > [class*="_actions_"] > [class*="_actionsRow_"]', BG = '.profile-badges', TL = '.pp-uc-title', FO = '.pp-uc-followers-count', SI = '.pp-uc-member-since';
  /* ник не обрезается, а место под карандаш сайта справа остаётся только там, где ник слева */
  const free = { [TR]: { 'margin-right': '0', 'flex-wrap': 'wrap', overflow: 'visible' }, [TL]: { 'overflow-wrap': 'anywhere', 'white-space': 'normal' }, [BG]: { 'flex-wrap': 'wrap' } };
  const mid = { [IN]: { 'align-items': 'center', 'text-align': 'center', width: '100%', flex: '0 0 auto' }, [BG]: { 'flex-wrap': 'wrap', 'justify-content': 'center' }, [ACR]: { 'justify-content': 'center' } };
  const mix = (...L) => { const r = {}; L.forEach(m => Object.entries(m).forEach(([s, d]) => r[s] = { ...r[s], ...d })); return r; };
  const wide = { width: '100%', 'max-width': 'none', height: 'auto', 'object-fit': 'cover' };
  const HEAD = {
    center: { t: 'По центру', base: mix(free, mid, { [ROW]: { 'flex-direction': 'column' }, [TR]: { 'justify-content': 'center' }, [AV]: { 'border-radius': '50%' } }) },
    right: { t: 'Аватар справа', base: mix(free, { [ROW]: { 'flex-direction': 'row-reverse' } }) },
    cover: { t: 'Портрет на всю ширину', base: mix(free, { [ROW]: { 'flex-direction': 'column', 'align-items': 'stretch' }, [BOX]: { width: '100%' }, [AV]: { ...wide, 'aspect-ratio': '16 / 9', 'object-position': '50% 25%' }, [IN]: { flex: '0 0 auto' } }), mobile: { [AV]: { 'aspect-ratio': '4 / 3' } } },
    poster: { t: 'Ник на портрете', dye: 1, base: mix(free, { [ROW]: { display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' }, [BOX]: { 'grid-area': '1 / 1', width: '100%', overflow: 'hidden', 'border-radius': '6px' }, [AV]: { ...wide, 'aspect-ratio': '4 / 3', 'object-position': '50% 20%' }, [IN]: { 'grid-area': '1 / 1', 'align-self': 'end', 'z-index': '1', padding: '16px', position: 'relative' } }), mobile: { [AV]: { 'aspect-ratio': '1 / 1' } } },
    two: { t: 'Две колонки', base: mix(free, mid, { [ST]: { display: 'grid', 'grid-template-columns': 'minmax(130px, 34%) minmax(0, 1fr)', 'grid-template-rows': 'auto 1fr', gap: '10px 18px', 'align-items': 'start' }, [ROW]: { 'grid-column': '1', 'grid-row': '1', 'flex-direction': 'column' }, [BOX]: { width: '100%' }, [AV]: { ...wide, 'aspect-ratio': '1 / 1' }, [TR]: { 'justify-content': 'center' }, [TL]: { 'font-size': '22px', 'line-height': '1.2' }, [ACT]: { 'grid-column': '1', 'grid-row': '2' }, [ACR]: { 'margin-top': '4px', gap: '8px' }, [BIO]: { 'grid-column': '2', 'grid-row': '1 / span 2', 'min-width': '0' } }), mobile: { [ST]: { display: 'flex', 'align-items': 'stretch' }, [AV]: { width: '140px', margin: '0 auto' } } },
    line: { t: 'Одной строкой', base: mix(free, { [AV]: { width: '64px', height: '64px', 'border-radius': '50%' }, [IN]: { 'flex-direction': 'row', 'flex-wrap': 'wrap', 'align-items': 'center', gap: '4px 14px' }, [TL]: { 'font-size': '22px', 'line-height': '1.2' }, [TR]: { 'flex-basis': '100%' }, [FO]: { 'font-size': '14px' }, [SI]: { 'font-size': '13px' } }) },
    act: { t: 'Кнопки над Bio', base: mix(free, { [ACT]: { order: '1' }, [ACR]: { 'margin-top': '4px' }, [BIO]: { order: '2' } }) },
    foot: { t: 'Bio сверху', base: mix(free, { [BIO]: { order: '1' }, [ROW]: { order: '2', 'border-top': `1px solid ${thin}`, 'padding-top': '14px' }, [ACT]: { order: '3' }, [AV]: { width: '96px', height: '96px' } }) }
  };

  /* Теги карточки: что происходит, когда на карточку навели. На телефоне наведения нет, там теги видны всегда */
  const TG = '.pp-cc-tags', W = '.pp-cc-wrapper', HOV = `${W}:hover ${TG}`, ROWL = '.pp-cc-list-container', soft = { transition: 'all 0.45s ease' }, seen = { opacity: '1', transform: 'none', 'max-height': 'none', overflow: 'visible' };
  const back = { [TG]: { ...seen, position: 'static', width: 'auto', height: 'auto', order: '0', margin: '0 0 16px', padding: '0' }, [HOV]: seen };
  const TAGS = {
    side: { t: 'Сбоку, из-за обложки', base: { [ROWL]: { display: 'flex', gap: '16px', width: '0', 'min-width': '100%', 'box-sizing': 'border-box', 'overflow-x': 'auto', padding: '10px 246px 24px 10px' }, [W]: { 'flex-shrink': '0', width: '220px', transition: 'margin 0.45s ease' }, [W + ':hover']: { 'margin-right': '226px' }, '.profile-character-card-avatar-aspect-ratio': { 'z-index': '1' }, '.profile-character-card-stats-box': { 'z-index': '2' }, [TG]: { position: 'absolute', top: '44px', left: '100%', width: '222px', height: 'auto', margin: '0', padding: '0 0 0 30px', opacity: '0', transform: 'translateX(-100%)', ...soft }, [HOV]: { opacity: '1', transform: 'none' } },
      mobile: { ...back, [ROWL]: { display: 'grid', width: 'auto', 'min-width': '0', 'overflow-x': 'visible', padding: '0' }, [W]: { width: 'auto' }, [W + ':hover']: { 'margin-right': '0' } } },
    under: { t: 'Вниз из-под обложки', base: { [W + ':hover']: { 'z-index': '5' }, '.profile-character-card-stack-link-component': { position: 'relative', 'z-index': '3' }, '.profile-character-card-creator-name-link': { order: '2' }, '.profile-character-card-description-box': { order: '2' }, '.pp-cc-star-line': { order: '2' }, '.profile-character-card-box': { order: '2' }, [TG]: { order: '1', position: 'relative', 'z-index': '2', height: '0', margin: '0', overflow: 'visible', opacity: '0', transform: 'translateY(-90px)', ...soft }, [HOV]: { opacity: '1', transform: 'translateY(8px)' }, [TG + ' > ul']: { padding: '10px', 'background-color': 'rgba(12, 12, 14, 0.92)', 'border-radius': '10px' } }, mobile: { ...back, [TG + ' > ul']: { padding: '0 8px', 'background-color': 'transparent' } } },
    roll: { t: 'Раскрываются', base: { [TG]: { 'max-height': '0', overflow: 'hidden', opacity: '0', ...soft }, [HOV]: { 'max-height': '300px', opacity: '1' } }, mobile: { [TG]: seen, [HOV]: seen } },
    fade: { t: 'Проявляются', base: { [TG]: { opacity: '0', ...soft }, [HOV]: { opacity: '1' } }, mobile: { [TG]: { opacity: '1' }, [HOV]: { opacity: '1' } } }
  };
  /* Окно фильтров */
  const M = '.chakra-modal__content', MH = '.chakra-modal__header', MT = '.pp-fl-tag-button', MA = '.pp-fl-tags-scroll-wrapper > [class*="_gradient"]', MB = '.pp-fl-tags-expand', MN = '.pp-fl-tags-scroll-right', ML = '.pp-fl-tags-scroll-left', MG = '.pp-fl-tags-heading';
  const modal = (box, ink, tag, btn) => ({ [M]: { color: ink, ...box }, [MH]: { color: ink }, [MG]: { color: ink }, [MT]: tag, [MA]: { display: 'none' }, [MB]: btn, [MN]: btn, [ML]: btn });
  /* Варианты вёрстки: где стоит окно и как внутри лежат теги. Цвета берутся у профиля */
  const all = '.pp-fl-tags-scroll', FT = '.pp-fl-tag', DIV = '.pp-fl-tags-divider', FBODY = '.pp-fl-modal-body', FWR = '.pp-fl-tags-container';
  const lay = (box, cloud, more) => mix({ [M]: { color: '{text}', 'background-color': '{bg}', border: '1px solid {line}', ...box }, [MH]: { color: '{text}' }, [MG]: { color: '{text}' }, [MT]: { color: '{text}', 'background-color': '{panel}', border: '1px solid {line}' }, '.pp-fl-tag-button.pp-fl-tag-selected': { color: '{on}', 'background-color': '{accent}' }, [MA]: { display: 'none' }, [MB]: { display: 'none' }, [MN]: { display: 'none' }, [ML]: { display: 'none' }, [all]: { display: 'flex', 'flex-wrap': 'wrap', gap: '8px', 'overflow-x': 'hidden', 'overflow-y': 'auto', ...cloud }, [FWR]: { width: '100%' } }, more || {});
  const cells = n => ({ [DIV]: { display: 'none' }, [FT]: { width: '100%' }, [MT]: { width: '100%', 'justify-content': 'flex-start' }, [all]: { display: 'grid', 'grid-template-columns': `repeat(${n}, minmax(0, 1fr))`, 'align-content': 'start' } });
  const big = { width: '100%', 'max-width': '100%' }, shade = '0 0 60px rgba(0, 0, 0, 0.5)';
  const FILTER = {
    right: { t: 'Панель справа', base: lay({ margin: '0 0 0 auto', width: '400px', 'max-width': '100%', height: '100vh', 'max-height': '100vh', 'border-radius': '0', 'box-shadow': shade }, { 'max-height': 'calc(100vh - 150px)' }), mobile: { [M]: { width: '86%' } } },
    left: { t: 'Панель слева', base: lay({ margin: '0 auto 0 0', width: '400px', 'max-width': '100%', height: '100vh', 'max-height': '100vh', 'border-radius': '0', 'box-shadow': shade }, { 'max-height': 'calc(100vh - 150px)' }), mobile: { [M]: { width: '86%' } } },
    sheet: { t: 'Лист снизу', base: lay({ ...big, margin: 'auto 0 0', 'border-radius': '24px 24px 0 0', 'box-shadow': shade }, { 'max-height': '38vh', 'justify-content': 'center' }, { [MH]: { 'text-align': 'center' }, [MG]: { display: 'none' } }) },
    top: { t: 'Полоса сверху', base: mix(lay({ ...big, margin: '0 0 auto', 'border-radius': '0 0 18px 18px', display: 'grid', 'grid-template-columns': '130px minmax(0, 1fr)', padding: '0 56px 0 20px', 'box-shadow': shade }, { 'max-height': '30vh' }), { [MH]: { padding: '26px 0 20px' }, [MG]: { display: 'none' }, [FBODY]: { padding: '16px 0 20px' } }), mobile: { [M]: { 'grid-template-columns': 'minmax(0, 1fr)' }, [MH]: { padding: '18px 0 0' } } },
    cells: { t: 'Сетка в колонки', base: mix(lay({ width: '860px', 'max-width': '94%', 'border-radius': '14px' }, { 'max-height': '56vh' }), cells(4)), mobile: { [all]: { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))' } } },
    list: { t: 'Список', base: mix(lay({ width: '320px', 'max-width': '90%', 'border-radius': '14px' }, { 'max-height': '60vh' }), cells(1), { [all]: { gap: '0' }, [MT]: { border: '0', 'border-bottom': '1px solid {line}', 'border-radius': '0', 'background-color': 'transparent', height: '38px' } }) },
    split: { t: 'Заголовок сбоку', base: mix(lay({ width: '820px', 'max-width': '94%', 'border-radius': '14px', overflow: 'hidden', padding: '0', display: 'grid', 'grid-template-columns': '200px minmax(0, 1fr)' }, { 'max-height': '52vh' }), { [MH]: { padding: '30px 24px', 'background-color': '{accent}', color: '{on}', 'font-size': '26px' }, [MG]: { display: 'none' }, [FBODY]: { padding: '52px 24px 24px' } }), mobile: { [M]: { 'grid-template-columns': 'minmax(0, 1fr)' }, [MH]: { padding: '16px 20px' }, '.pp-fl-modal-close': { color: '{on}' }, [FBODY]: { padding: '16px' } } },
    corner: { t: 'Окошко у воронки', base: lay({ width: '440px', 'max-width': '94%', margin: '150px 40px auto auto', 'border-radius': '12px', padding: '0 6px', 'box-shadow': shade }, { 'max-height': '260px', gap: '6px' }, { [MH]: { 'font-size': '16px', padding: '14px 14px 4px' }, [MG]: { display: 'none' }, [FBODY]: { padding: '8px 14px 14px' } }), mobile: { [M]: { margin: '90px auto auto' } } },
    full: { t: 'На весь экран', base: lay({ ...big, height: '100vh', 'max-height': '100vh', margin: '0', 'border-radius': '0', border: '0', 'justify-content': 'center', 'align-items': 'center' }, { 'max-height': '70vh', 'justify-content': 'center', gap: '12px' }, { [MH]: { 'font-size': '40px', 'text-align': 'center' }, [MG]: { display: 'none' }, [FBODY]: { flex: '0 0 auto', width: '100%', 'max-width': '900px' } }) },
    glass: { t: 'Матовое стекло', old: 1, base: modal({ 'background-color': 'rgba(40, 42, 50, 0.72)', 'backdrop-filter': 'blur(18px)', border: '1px solid rgba(255, 255, 255, 0.18)', 'border-radius': '18px' }, '#ffffff', { color: '#ffffff', 'background-color': 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.18)', 'border-radius': '9px' }, { color: '#ffffff', 'background-color': '#4b4e5c', 'border-radius': '9px' }) },
    paper: { t: 'Светлая бумага', old: 1, base: modal({ 'background-color': '#f3efe6', border: '1px solid #cfc6b2', 'border-radius': '6px' }, '#2b2620', { color: '#2b2620', 'background-color': '#ffffff', border: '1px solid #cfc6b2', 'border-radius': '5px' }, { color: '#2b2620', 'background-color': '#e2dac8', 'border-radius': '5px' }) },
    hard: { t: 'Рамка с тенью', old: 1, base: modal({ 'background-color': '#1d1d1f', border: '3px solid #ffffff', 'border-radius': '0', 'box-shadow': '8px 8px 0 rgba(0, 0, 0, 0.6)' }, '#ffffff', { color: '#ffffff', 'background-color': '#1d1d1f', border: '2px solid #ffffff', 'border-radius': '0' }, { color: '#1d1d1f', 'background-color': '#ffffff', 'border-radius': '0' }) },
    round: { t: 'Мягкие пилюли', old: 1, base: modal({ 'background-color': '#26272d', border: '0', 'border-radius': '30px' }, '#f4f4f6', { color: '#f4f4f6', 'background-color': '#3a3c46', border: '0', 'border-radius': '20px' }, { color: '#f4f4f6', 'background-color': '#50525f', 'border-radius': '20px' }) }
  };
  /* Кнопки Follow и Options. Цвета берутся из темы профиля, поэтому меняются вместе с ней */
  const FB = '.pp-uc-follow-button', OB = '.pp-uc-options-menu', INK = { color: 'inherit' };
  const pair = (both, f, o, hov) => { const flat = { 'background-image': 'none', 'clip-path': 'none', 'text-shadow': 'none' }; return { base: { [FB]: { ...flat, ...both, ...f }, [OB]: { ...flat, ...both, ...o }, [FB + '::before']: { display: 'none' }, [FB + ' *']: INK, [OB + ' *']: INK, [FB + ':hover']: hov, [OB + ':hover']: hov } }; };
  const A = '{accent}', B0 = '{bg}', T0 = '{text}';
  const BTN = {
    fill: { t: 'Заливка', ...pair({ 'border-radius': '8px', border: `1px solid ${A}`, 'box-shadow': 'none' }, { 'background-color': A, color: '{on}' }, { 'background-color': 'transparent', color: T0 }, { filter: 'brightness(1.15)' }) },
    pill: { t: 'Пилюли', ...pair({ 'border-radius': '999px', border: '0', 'box-shadow': 'none' }, { 'background-color': A, color: '{on}' }, { 'background-color': glass, color: T0 }, { transform: 'translateY(-2px)' }) },
    line: { t: 'Контур', ...pair({ 'border-radius': '6px', 'background-color': 'transparent', 'box-shadow': 'none' }, { border: `2px solid ${A}`, color: A }, { border: `2px solid ${thin}`, color: T0 }, { 'box-shadow': `inset 0 0 0 2px ${A}` }) },
    hard: { t: 'Рамка с тенью', ...pair({ 'border-radius': '0', border: `2px solid ${T0}`, 'box-shadow': `4px 4px 0 ${T0}` }, { 'background-color': A, color: '{on}' }, { 'background-color': B0, color: T0 }, { transform: 'translate(3px, 3px)', 'box-shadow': `1px 1px 0 ${T0}` }) },
    neon: { t: 'Неон', ...pair({ 'border-radius': '6px', 'background-color': 'transparent', border: `1.5px solid ${A}`, 'box-shadow': `0 0 12px ${A}, inset 0 0 8px ${A}` }, { color: T0, 'text-shadow': `0 0 8px ${A}` }, { color: T0, 'text-shadow': `0 0 8px ${A}` }, { 'box-shadow': `0 0 24px ${A}, inset 0 0 14px ${A}` }) },
    glass: { t: 'Стекло', ...pair({ 'border-radius': '14px', border: `1px solid ${thin}`, 'background-color': glass, 'backdrop-filter': 'blur(10px)', 'box-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.35)', color: T0 }, {}, {}, { 'background-color': thin }) },
    key: { t: 'Клавиша', ...pair({ 'border-radius': '8px', border: '0', 'box-shadow': `inset 0 -4px 0 rgba(0, 0, 0, 0.35)` }, { 'background-color': A, color: '{on}' }, { 'background-color': thin, color: T0 }, { transform: 'translateY(2px)', 'box-shadow': 'inset 0 -1px 0 rgba(0, 0, 0, 0.35)' }) },
    text: { t: 'С чертой', ...pair({ 'border-radius': '0', border: '0', 'background-color': 'transparent', 'box-shadow': 'none' }, { 'border-bottom': `2px solid ${A}`, color: A }, { 'border-bottom': `2px solid ${thin}`, color: T0 }, { filter: 'brightness(1.25)' }) }
  };
  /* {accent} и другие роли превращаются в цвета этого профиля */
  const dyed = m => {
    const D = JP.doc, C = s => { const e = D.querySelector(s); return e ? D.defaultView.getComputedStyle(e) : {}; }, F = JPFlat, hex = v => { const c = v && F.read(v); return c && c.a > .5 ? F.hexOf(c) : ''; }, t = JP.S.pal ? JP.S.pal.c : JP.S.theme || {}, live = JP.S.theme && JPSkins.has(JP.S.html);
    const v = { panel: hex(t.panel) || '#2a2a30', line: hex(t.line) || '#4a4a55', bg: hex(C('.profile-uc-background-flex').backgroundColor) || hex(t.bg) || '#1c1c1e', text: hex(C('.pp-uc-followers-count').color) || hex(t.text) || '#ffffff', accent: hex(t.accent) || hex(C('.pp-uc-title').color) || '#ae99ff' }; v.on = F.lab(F.read(v.accent))[0] > .62 ? '#141414' : '#ffffff';
    const say = x => x.replace(/\{(\w+)\}/g, (q, k) => live && k !== 'on' ? `var(--bio-${k}, ${v[k]})` : v[k]); return Object.fromEntries(Object.entries(m).map(([s, d]) => [s, Object.fromEntries(Object.entries(d).map(([p, x]) => [p, say(x)]))]));
  };
  /* Поиск, воронка и сортировка одной строкой */
  const FI = '.profile-filters-flex-inner', FH = '.profile-filters-flex-inner-hassearchfilter', FN = '.pp-fl-search-input', FF = '.pp-fl-filter-button', FOR = '.profile-filters-flex-inner-onorderchanged', FC = FOR + ' .react-select__control';
  const bare = { 'background-color': 'transparent', 'background-image': 'none', border: '0', 'box-shadow': 'none' }, together = (box, more = {}) => ({ base: mix({ '.profile-filters-flex-outer': { width: '100%' }, [FI]: { display: 'flex', 'flex-flow': 'row nowrap', 'align-items': 'center', gap: '4px', width: '100%', 'max-width': '640px', margin: '0 auto', 'box-sizing': 'border-box', ...box }, [FH]: { flex: '1 1 0', width: 'auto', 'min-width': '0', 'max-width': 'none', margin: '0' }, [FN]: { ...bare, color: '{text}' }, [FF]: { ...bare, flex: 'none', margin: '0', color: '{accent}' }, [FOR]: { flex: '0 0 auto', width: 'auto', margin: '0' }, [FC]: { ...bare, 'min-width': '118px', cursor: 'pointer' }, [FOR + ' .react-select__single-value']: { color: '{text}' }, [FOR + ' .react-select__indicator']: { color: '{accent}' }, [FOR + ' .react-select__indicator-separator']: { display: 'none' } }, more), mobile: { [FC]: { 'min-width': '96px' } } });
  const FIND = {
    pill: { t: 'Пилюля', ...together({ padding: '6px 14px', 'background-color': '{panel}', border: '1px solid {line}', 'border-radius': '999px' }) },
    plate: { t: 'Плашка', ...together({ 'max-width': 'none', padding: '10px 14px', 'background-color': '{panel}', border: '1px solid {line}', 'border-radius': '12px' }, { [FF]: { 'border-left': '1px solid {line}', 'border-right': '1px solid {line}', 'border-radius': '0' } }) },
    line: { t: 'Линия', ...together({ padding: '4px 0', 'background-color': 'transparent', 'border-bottom': '2px solid {accent}', 'border-radius': '0' }) },
    fill: { t: 'Цветная воронка', ...together({ padding: '6px 6px 6px 14px', 'background-color': '{panel}', border: '2px solid {accent}', 'border-radius': '14px' }, { [FF]: { order: '3', 'background-color': '{accent}', color: '{on}', 'border-radius': '9px' } }) },
    stick: { t: 'Прилипает сверху', ...together({ position: 'sticky', top: '76px', 'z-index': '20', padding: '6px 14px', 'background-color': '{panel}', border: '1px solid {line}', 'border-radius': '14px', 'box-shadow': '0 10px 30px rgba(0, 0, 0, 0.4)' }, { '.profile-filters-flex-outer': { display: 'contents' }, '.character-list-pagination-flex': { display: 'contents' } }) }
  };
  const SETS = { find: [FIND, FI], btn: [BTN, FB], notif: JPForms.SETS.notif, head: [HEAD, CARD], tags: JPForms.SETS.tags, filter: [FILTER, M] }, MARK = '--jp-look';
  /* Уведомления и теги собирает forms.js. Старые списки значений нужны, чтобы убрать вид, поставленный прежней версией */
  const WAS = { notif: [NOTIF, POP], tags: [TAGS, TG] }, isForm = k => !!WAS[k];
  const FADE = BOX + '::after';
  const readInk = () => { const d = JP.doc, F = JPFlat, c = d && d.querySelector(TL), t = c && F.read(d.defaultView.getComputedStyle(c).color); return t && F.lab(t)[0] < .5 ? '#ffffff' : '#0c0b0b'; };
  const now = k => { if (isForm(k)) { const f = JPForms.read(UI.scope, k) || JPForms.read('base', k); return f ? f.id : ''; } const s = SETS[k][1], m = JP.S.visual; const v = (m[UI.scope][s] || {})[MARK] || (m.base[s] || {})[MARK]; return (v || '').replace(/"/g, ''); };
  const at = (sc, fn) => { const was = UI.scope; UI.scope = sc; try { fn(); } finally { UI.scope = was; } };
  const phone = x => mix(x.base, x.mobile || {});
  /* Снимает прежний вид: убирает только те значения, которые он сам поставил */
  function drop(k) {
    const [set, mark] = WAS[k] || SETS[k];
    (UI.scope === 'base' ? ['base', 'pc', 'tablet', 'mobile'] : [UI.scope]).forEach(sc => at(sc, () => {
      const m = JP.S.visual[sc], id = ((m[mark] || {})[MARK] || '').replace(/"/g, '');
      /* нет прежнего вида — нечего и снимать: похожие значения на тегах поставила раскладка карточки */
      if (WAS[k] && !id) return;
      Object.values(id && set[id] ? { x: set[id] } : set).forEach(x => [x.base, x.mobile || {}].forEach(o => Object.entries(o).forEach(([s, d]) => { const r = m[s]; if (r) JP.put(s, Object.fromEntries(Object.entries(d).filter(([p, v]) => r[p] === v || /btn|filter|find/.test(k) && id).map(([p]) => [p, '']))); })));
      if (k === 'head' && m[FADE]) JP.put(FADE, { content: '', position: '', inset: '', background: '', 'border-radius': '', 'pointer-events': '' });
      JP.put(mark, { [MARK]: '' }); if (k === 'tags') JP.cardGrid.tagsBack();
    }));
  }
  /* «Открытие и закрытие» самих тегов и готовый вид спорят за одни свойства: остаётся то, что выбрали последним */
  const calm = () => { const F = JPFx.REVEAL_PROPS; Object.keys(JP.S.visual).forEach(sc => at(sc, () => Object.keys(JP.S.visual[sc]).filter(s => /\.pp-cc-tags(?![\w-])/.test(s)).forEach(s => { const r = JP.S.visual[sc][s]; if (sc === 'mobile' ? r['--jp-open'] : r['--jp-open'] || /:hover/.test(s)) JP.put(s, Object.fromEntries(F.map(p => [p, '']))); }))); at('base', JP.cardGrid.tagsBack); };
  function form(k, id) {
    if (k === 'tags' && UI.scope !== 'base') return at('base', () => form(k, id));
    JP.snap(); drop(k); replace(k); JPForms.write(k, ''); if (k === 'tags') { calm(); if (id === 'side' && (JP.S.visual.base[ROWL] || {})['--jp-list']) at('base', () => Object.entries(JPFx.LIST_PROPS).forEach(([s, P]) => JP.put(s, Object.fromEntries(P.map(p => [p, '']))))); }
    if (id) { JP.render(); if (k === 'notif') { const was = JP.pop; JP.pop = 'notif'; JP.mark(); JPForms.write(k, id, JPForms.measure(k)); JP.pop = was; JP.mark(); } else { const v = JPForms.gauge(id); if (v) JPForms.write(k, id, v); } }
    JP.refresh(); JP.emit('redraw');
  }
  /* Вид тегов из прежних версий рассчитан на обычную карточку: на своей раскладке он заменяется нынешним с тем же названием */
  const renew = () => { const m = JP.S.visual.base[TG], id = m && (m[MARK] || '').replace(/"/g, ''); if (!id || !TAGS[id]) return; at('base', () => { drop('tags'); JPForms.write('tags', id, { mark: '#f786f4', ink: '#ffffff', dark: true, card: 240 }); }); };
  /* Где искать части, сдвинутые мышкой: щелчок по плитке, даже по нынешней, возвращает их на место */
  const PLACE = { head: '.profile-uc-background-flex', btn: '.pp-uc-follow-button, .pp-uc-options-menu', find: '.profile-filters-flex-outer, ' + FI, tags: '.pp-cc-tags', notif: '[data-jp-pop=notif]', filter: '[data-jp-pop=filter]' };
  const replace = k => JP.settle(PLACE[k]);
  function use(k, id) {
    if (isForm(k)) return form(k, id);
    const [set, mark] = SETS[k]; let x = set[id]; JP.snap(); drop(k); replace(k);
    if (x) {
      if (/btn|filter|find/.test(k)) x = { ...x, base: dyed(x.base), mobile: x.mobile && dyed(x.mobile) };
      const sc = UI.scope, lay = (s, o) => at(s, () => Object.entries(o).forEach(([a, d]) => JP.put(a, d)));
      if (sc === 'mobile') lay(sc, phone(x)); else { lay(sc, x.base); if (x.mobile && sc !== 'pc') lay('mobile', x.mobile); }
      JP.put(mark, { [MARK]: `"${id}"` });
      if (x.dye) { JP.render(); const c = readInk(); JP.put(FADE, { content: '""', position: 'absolute', inset: '0', background: `linear-gradient(${c}00 25%, ${c}d9 85%)`, 'border-radius': 'inherit', 'pointer-events': 'none' }); }
    }
    JP.refresh(); JP.emit('redraw');
  }
  const tiles = k => { const { h, icon } = JP.ui, on = now(k); return h('div', { class: 'tpls' }, h('button', { class: 'tpl', 'aria-pressed': !on, onclick: () => use(k, '') }, icon(JPIcon.look(k, '')), 'Как на сайте'), Object.entries(SETS[k][0]).filter(([id, x]) => !x.old || id === on).map(([id, x]) => h('button', { class: 'tpl', 'aria-pressed': on === id, onclick: () => use(k, id) }, icon(JPIcon.look(k, id)), x.t))); };
  /* Вид выбрали раньше, чем поставили «Смену цвета»: его цвета подключаются к теме, чтобы меняться вместе с ней */
  const live = () => ['btn', 'filter', 'find'].forEach(k => ['base', 'pc', 'mobile'].forEach(sc => { const m = JP.S.visual[sc], id = ((m[SETS[k][1]] || {})[MARK] || '').replace(/"/g, ''), x = SETS[k][0][id]; if (!x) return; Object.entries(dyed(sc === 'mobile' ? phone(x) : x.base)).forEach(([s, d]) => Object.entries(d).forEach(([p, v]) => { if (/var\(--bio-/.test(v) && m[s] && m[s][p]) at(sc, () => JP.put(s, { [p]: v })); })); }));
  JP.looks = { live, tiles, use, now, SETS, renew }; JPForms.start();
})();
