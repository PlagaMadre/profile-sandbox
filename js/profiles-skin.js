/* Общее для готовых профилей: раскладка страницы, шапка, меню, фильтры, вкладки, списки и окна.
   Каждый профиль в profiles.js добавляет к этому свой характер. */
(function () {
  /* o: page фон · font/head шрифты · bg/ink/line/mark цвета · edge рамка · r скругление · pop окна · cols колонок · side ширина профиля сбоку */
  const skin = o => {
    const box = `background: ${o.bg} !important; color: ${o.ink} !important; border: ${o.edge} !important; border-radius: ${o.r} !important; box-shadow: none !important;`;
    const pop = `background: ${o.pop || o.bg} !important; color: ${o.ink} !important; border: ${o.edge} !important; border-radius: ${o.r} !important; box-shadow: ${o.shade || '0 14px 40px #000a'} !important; backdrop-filter: none !important;`;
    return `/* Страница */
.pp-page-background { background: ${o.page} !important; }
.profile-background-box-1, .profile-background-box-2, .profile-background-box-3 { display: none !important; }
.profile-uc-background-flex, .profile-page-container-flex-box { position: relative !important; top: auto !important; box-sizing: border-box; width: 100% !important; min-width: 0 !important; max-width: none !important; }
.profile-info-wrapper-box { width: 100% !important; }
.pp-uc-background::before, .pp-uc-background::after, .profile-info-stack::before, .profile-info-hstack::after, .profile-page-container-flex-box::before, .profile-page-container-flex-box::after, .pp-cc-wrapper::before { box-sizing: border-box; }
.profile-about-me { margin: 0 !important; font-family: ${o.font}; }
.profile-about-me img { margin: 0; }
.profile-info-stack-inner { font-family: ${o.font} !important; }
.pp-uc-title { color: ${o.title || o.ink} !important; font-family: ${o.head || o.font} !important; }
.pp-uc-title, .pp-cc-creator-name { -webkit-text-fill-color: currentColor !important; }
.pp-uc-followers-count, .pp-uc-followers-count *, .pp-uc-member-since { color: ${o.ink} !important; font-family: ${o.font} !important; }
.pp-uc-follow-button::before, .pp-uc-follow-button::after { display: none !important; }
.pp-uc-follow-button *, .pp-uc-options-menu * { color: inherit !important; font-family: ${o.head || o.font} !important; }
@media (min-width: 1025px) {
${o.side ? `  .profile-page-flex { flex-direction: row !important; align-items: flex-start !important; gap: 24px !important; }
  .profile-uc-background-flex { flex: none !important; width: ${o.side} !important; }
  .profile-page-container-flex-box { flex: 1 1 0 !important; width: auto !important; }` : `  .profile-page-flex { flex-direction: column !important; align-items: stretch !important; gap: ${o.gap || '36px'} !important; }`}
  .pp-cc-list-container { grid-template-columns: repeat(${o.cols}, minmax(0, 1fr)) !important; }
}
@media (max-width: 1024px) {
  .profile-page-flex { flex-direction: column !important; align-items: stretch !important; gap: 24px !important; }
}

/* Шапка сайта */
.pp-top-bar { background: ${o.bar || o.bg} !important; border-bottom: ${o.barEdge || o.edge} !important; box-shadow: none !important; }
.pp-top-bar-tabs { background: transparent !important; }
.pp-top-bar-tabs a, .pp-top-bar-create-char, .pp-top-bar-create-char * { color: ${o.barInk || o.ink} !important; font-family: ${o.head || o.font} !important; }
.pp-top-bar-tabs a:hover { color: ${o.mark} !important; }
.pp-top-bar-search, .pp-top-bar-filter-button button { ${box} }
.pp-top-bar-search input { color: ${o.ink} !important; font-family: ${o.font} !important; }
.pp-top-bar-search input::placeholder { color: ${o.ink} !important; opacity: .65; }
.pp-top-bar-filter-button g { stroke: ${o.ink} !important; opacity: 1; }
.pp-top-bar-search-icon *, .pp-top-bar-search-icon, .pp-top-bar-search-shortcut { color: ${o.ink} !important; border-color: ${o.line} !important; }
.pp-top-bar-create-char { ${box} }
.pp-top-bar-create-char::before, .pp-top-bar-create-char::after { display: none !important; }
.pp-top-bar-notifications-icon { color: ${o.barInk || o.ink} !important; }
.pp-top-bar-notifications-badge { color: ${o.markInk} !important; background: ${o.mark} !important; border: 0 !important; box-shadow: none !important; }
.pp-top-bar-app-menu img { border-radius: ${o.r} !important; }

/* Меню, уведомления, списки и фильтр сайта */
.pp-top-bar-notifications-popover, .pp-top-bar-app-menu-list, .pp-uc-options-menu-list, .react-select__menu, .chakra-modal__content { ${pop} }
.pp-top-bar-notifications-popover::before { display: none !important; }
.pp-top-bar-notifications-popover *, .pp-top-bar-app-menu-list *, .pp-uc-options-menu-list *, .react-select__menu * { font-family: ${o.font} !important; }
.pp-top-bar-notifications-popover *, .pp-top-bar-app-menu-list-item, .pp-uc-options-menu-item, .react-select__option, .chakra-modal__header, .chakra-modal__close-btn, .pp-fl-tags-heading { color: ${o.ink} !important; }
/* Пункты меню: своего фона нет, строка во всю ширину */
.pp-uc-options-menu-list, .react-select__menu { box-sizing: border-box; padding: 6px !important; }
.react-select__menu-list { padding: 0 !important; }
.react-select__menu { left: auto !important; right: 0 !important; width: max-content !important; min-width: 100% !important; }
.react-select__option { white-space: nowrap; }
.pp-uc-options-menu-item, .pp-top-bar-app-menu-list-item, .react-select__option { box-sizing: border-box; width: 100%; background: transparent !important; }
.pp-uc-options-menu-item, .react-select__option { padding: 9px 12px !important; font-size: 15px !important; line-height: 1.3 !important; text-align: left !important; border-radius: calc(${parseFloat(o.r) ? o.r : '0px'} / 2) !important; }
.pp-top-bar-app-menu-list-item { font-size: 16px !important; }
/* Уведомления: вместо тёмной подложки сайта новое слегка подкрашено */
.pp-top-bar-notifications-item-content-wrapper { padding-right: 44px !important; background: transparent !important; }
.pp-top-bar-notifications-item[data-read="false"] { background: color-mix(in srgb, ${o.mark} 14%, transparent) !important; }
.pp-top-bar-notifications-item > [class*="_unreadIndicator_"] { background: ${o.mark} !important; }
.pp-top-bar-notifications-item-archive-section button { background: transparent !important; box-shadow: none !important; }
.pp-top-bar-notifications-item-avatar img { box-shadow: none !important; }
.react-select__option--is-focused { background: color-mix(in srgb, ${o.mark} 28%, transparent) !important; }
.pp-top-bar-app-menu-list-item path[fill="white"] { fill: ${o.ink} !important; }
.pp-top-bar-app-menu-list-item:hover path[fill="white"] { fill: ${o.markInk} !important; }
.pp-top-bar-app-menu-list-item:hover, .pp-uc-options-menu-item:hover, .react-select__option--is-selected { color: ${o.markInk} !important; background: ${o.mark} !important; }
.chakra-modal__header, .pp-fl-tags-heading { font-family: ${o.head || o.font} !important; }
.chakra-modal__content [class*="_tag_"] { color: ${o.ink} !important; border-color: ${o.line} !important; border-radius: ${o.r} !important; font-family: ${o.font} !important; }
.chakra-modal__content [class*="_tag_"] { font-size: 15px !important; text-shadow: none !important; box-shadow: none !important; }
.chakra-modal__content [class*="_tag_"]:hover { background: color-mix(in srgb, ${o.mark} 22%, transparent) !important; }
.chakra-modal__content [class*="_tagSelected_"], .chakra-modal__content [class*="_tagSelected_"]:hover { color: ${o.markInk} !important; background: ${o.mark} !important; border-color: ${o.mark} !important; border-width: 1px !important; font-weight: 600 !important; }
.chakra-modal__content [class*="_divider_"] { color: ${o.line} !important; }
.pp-fl-tags-container [class*="_gradient"] { display: none !important; }
.pp-fl-tags-container [class*="_navigationButton_"], .pp-fl-tags-expand { color: ${o.ink} !important; background: ${o.bg} !important; border: 1px solid ${o.line} !important; border-radius: ${o.r} !important; }
.pp-fl-tags-container [class*="_navigationButton_"]:hover, .pp-fl-tags-expand:hover { color: ${o.markInk} !important; background: ${o.mark} !important; }

/* Вкладки, поиск, страницы */
.profile-page-container-flex-box { font-family: ${o.font}; color: ${o.ink}; }
.pp-tabs-wrapper { background: transparent !important; border: 0 !important; }
.pp-tabs-button { color: ${o.ink} !important; font-family: ${o.head || o.font} !important; }
.pp-pg-total, .pp-fl-search-input, .pp-fl-filter-button, .react-select__control { ${box} }
.pp-pg-total *, .pp-fl-filter-button *, .react-select__control * { color: ${o.ink} !important; font-family: ${o.font} !important; }
.react-select__indicator-separator { background: ${o.line} !important; }
.pp-fl-search-input::placeholder { color: ${o.ink} !important; opacity: .65; }
.pp-pg-page-button, .pp-pg-prev-button, .pp-pg-next-button { color: ${o.ink} !important; font-family: ${o.font} !important; }
.pp-pg-page-button-active { color: ${o.markInk} !important; background: ${o.mark} !important; border-radius: ${o.r} !important; }

/* Карточки ботов: общее */
.pp-cc-gradient-1, .pp-cc-gradient-2, .pp-cc-gradient-3, .pp-cc-star-line { display: none !important; }
.pp-cc-name { font-family: ${o.head || o.font} !important; }
.pp-cc-description, .pp-cc-description *, .pp-cc-creator-name, .pp-cc-tokens-count, .pp-cc-tags-item { font-family: ${o.font} !important; }
.pp-cc-tags { margin-bottom: 26px !important; }
.pp-cc-tags-item { text-shadow: none !important; background: transparent !important; border-radius: ${o.r} !important; }
.pp-cc-ribbon-wrap { box-shadow: none !important; }
.pp-cc-ribbon-wrap * { color: inherit !important; font-family: ${o.font} !important; }

/* Вкладка Scripts: общее */
.profile-public-scripts-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, ${o.script || '290px'}), 1fr)) !important; gap: 24px !important; }
.profile-script-card { position: relative; box-sizing: border-box; min-width: 0; color: ${o.ink} !important; font-family: ${o.font} !important; }
.profile-script-card h3 { margin: 10px 0 6px !important; color: inherit !important; font-family: ${o.head || o.font} !important; line-height: 1.2 !important; }
.profile-script-card p { margin: 0 0 14px !important; color: inherit !important; opacity: .75; font-family: ${o.font} !important; }
.profile-script-card > span { font-family: ${o.font} !important; color: ${o.markInk} !important; background: ${o.mark} !important; border: 0 !important; border-radius: ${o.r} !important; }
.profile-script-card img { border: 2px solid ${o.line} !important; }
.profile-script-card img ~ span { color: ${o.markInk} !important; background: ${o.mark} !important; }

/* Подвал и меню на телефоне */
.pp-footer { font-family: ${o.font} !important; color: ${o.barInk || o.ink} !important; background: ${o.bar || o.bg} !important; border-top: ${o.barEdge || o.edge} !important; }
.pp-footer * { color: ${o.barInk || o.ink} !important; font-family: ${o.font} !important; }
.pp-mnb-wrapper { background: ${o.bar || o.bg} !important; border-top: ${o.barEdge || o.edge} !important; }
.pp-mnb-item, .pp-top-header :is(a, button, p) { color: ${o.barInk || o.ink} !important; }

/* Вкладки, списки и окна внутри Bio */
.bio-banner summary { list-style: none; cursor: pointer; }
.bio-banner summary::-webkit-details-marker { display: none; }
.pf-tabs { position: relative; }
.pf-tab[open] > summary { pointer-events: none; }
.pf-panel { position: absolute; box-sizing: border-box; overflow: auto; }
.pf-pick { position: relative; }
.pf-pick > div { position: absolute; z-index: 20; left: 0; right: 0; top: calc(100% + 4px); }
.profile-about-me .pf-pick > div a { display: block; text-decoration: none; }
.pf-pop > div { position: absolute; z-index: 31; left: 50%; top: 50%; box-sizing: border-box; width: min(560px, 92%); max-height: 92%; overflow: auto; transform: translate(-50%, -50%); animation: pf-in .25s ease-out; }
.pf-pop[open] > summary::before { content: ""; position: absolute; inset: 0; z-index: 30; background: ${o.dim || '#000b'}; cursor: zoom-out; }
@media (max-width: 1024px) { .pf-pop > div { top: auto; max-height: 70vh; transform: translate(-50%, -60%); } }
@keyframes pf-in { from { opacity: 0; transform: scale(.94); } }
.bio-banner :is(h1, h2, h3, h4, h5) { font-family: inherit; }
.profile-about-me .bio-banner :is(h3, h4, h5, p, ul) { margin: 0; }
.profile-about-me .bio-banner ul { padding: 0; list-style: none; }`;
  };

  /* Карточка-постер: картинка во всю карточку, описание и теги выезжают при наведении */
  const poster = (ratio, shade) => `
.pp-cc-wrapper { aspect-ratio: ${ratio}; min-width: 0 !important; overflow: hidden !important; }
.profile-character-card-stack { height: 100%; justify-content: flex-end; gap: 5px !important; padding-bottom: 22px; box-sizing: border-box; }
.profile-character-card-stack-link-component { display: contents !important; }
.profile-character-card-avatar-aspect-ratio { position: absolute !important; inset: 0; order: -1; }
.profile-character-card-avatar-aspect-ratio::before { display: none !important; }
.profile-character-card-avatar-aspect-ratio::after { content: ""; position: absolute; inset: 0; background: ${shade}; }
.pp-cc-avatar { height: 100% !important; object-position: 50% 12%; border-radius: 0 !important; transition: transform .45s, filter .3s; }
.pp-cc-wrapper:hover .pp-cc-avatar { transform: scale(1.06); }
.profile-character-card-stack-link-component-box, .profile-character-card-creator-name-link, .profile-character-card-description-box, .pp-cc-tags { position: relative; z-index: 1; }
.profile-character-card-stack-link-component-box { padding: 0 12px !important; }
.pp-cc-name { white-space: normal !important; display: -webkit-box !important; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.15 !important; }
.profile-character-card-stats-box { top: 0; z-index: 3 !important; }
.profile-character-card-description-box, .pp-cc-tags { max-height: 0; margin: 0 !important; opacity: 0; overflow: hidden; transition: max-height .35s, opacity .25s; }
.pp-cc-wrapper:is(:hover, :focus-within) .profile-character-card-description-box { max-height: 104px; opacity: 1; }
.pp-cc-wrapper:is(:hover, :focus-within) .pp-cc-tags { max-height: 400px; opacity: 1; }
@media (hover: none) {
  .profile-character-card-description-box { max-height: 52px; opacity: 1; }
}`;
  const phone = more => `
@media (max-width: 640px) {
  .bio-banner > * { grid-column: 1 / -1 !important; }
  .pp-cc-tags-item { max-width: 100%; box-sizing: border-box; padding-inline: 5px !important; overflow: hidden; text-overflow: ellipsis; font-size: 11px !important; }
${more}
}`;
  /* Номера страниц: общая раскладка, вид каждый профиль задаёт сам. s: размер кнопки, gap: шаг */
  const pager = (s, gap) => `/* Номера страниц: по центру под карточками, кнопки под палец */
.characters-list-container-flex > .profile-pagination-flex-outer { align-items: center !important; justify-content: center !important; width: 100% !important; margin: 34px 0 10px !important; }
.profile-pagination-prev-hstack { justify-content: center; max-width: 100%; gap: ${gap + 6}px !important; }
.profile-pagination-flex-inner { flex-wrap: wrap; justify-content: center; gap: ${gap}px !important; overflow: visible !important; }
.pp-pg-page-button, .pp-pg-dots, .pp-pg-prev-button, .pp-pg-next-button { box-sizing: border-box; display: inline-flex !important; flex: none; align-items: center; justify-content: center; min-width: ${s}px !important; height: ${s}px !important; padding: 0 10px !important; font-size: 17px !important; line-height: 1 !important; }
.pp-pg-prev-button, .pp-pg-next-button { width: ${s}px !important; padding: 0 !important; }
`;
  window.JPSkin = { skin, poster, phone, pager };
})();
