/* Настоящие стили JanitorAI: только правила, которые касаются страницы профиля.
   Источник: таблицы стилей, на которые ссылается сохранённая страница janitor-profile-dom_stok.html.
   Не править руками: свои поправки для песочницы лежат в site.js (PATCH_CSS). */
window.JPReal = `
:root{--colour-black:#000;--colour-black-a05:#0000000d;--colour-black-a10:#0000001a;--colour-black-a15:#00000026;--colour-black-a20:#0003;--colour-black-a30:#0000004d;--colour-black-a40:#0006;--colour-white:#fff;--colour-white-a02:#ffffff05;--colour-white-a05:#ffffff0d;--colour-white-a08:#ffffff14;--colour-white-a10:#ffffff1a;--colour-white-a15:#ffffff26;--colour-white-a20:#fff3;--colour-white-a25:#ffffff40;--colour-white-a30:#ffffff4d;--colour-white-a40:#fff6;--colour-white-a50:#ffffff80;--colour-white-a60:#fff9;--colour-white-a70:#ffffffb3;--colour-white-a80:#fffc;--colour-white-a90:#ffffffe6;--colour-grey-900:#1c1c1e;--colour-grey-550:#313338;--colour-grey-500:#4c4e53;--colour-grey-400:#6e7179;--colour-grey-300:#93959c;--colour-pink-500:#f786f4;--colour-purple-500:#ae99ff;--colour-purple-500-a20:#ae99ff33;--colour-purple-500-a30:#ae99ff4d;--colour-purple-500-a50:#ae99ff80;--colour-purple-400:#c2b3ff;--colour-purple-300:#d7ccff;--colour-purple-200:#eae5ff;--colour-red-600:#dc2626;--colour-red-500:#ef4444;--colour-red-500-a50:#ef444480;--colour-red-400:#f87171;--colour-gold-300:#d4af37;--colour-blue-500:#0af;--colour-blue-400:#60a5fa;--colour-blue-300:#8cb4dc;--colour-cyan-400:#00f0ff;--bg-dark:var(--colour-grey-900);--bg-primary:var(--colour-grey-550);--text-primary:var(--colour-white);--text-accent-second:var(--colour-purple-500);--text-accent-second-light:var(--colour-purple-300);--text-muted:var(--colour-white-a70);--text-muted-lighter:var(--colour-white-a50);--border-primary:var(--colour-white-a10);--border-secondary:var(--colour-white-a08);--border-tertiary:var(--colour-white-a05);--border-color:var(--colour-white-a15);--border-purple-light:var(--colour-purple-500);--accent-primary:var(--colour-purple-500);--accent-primary-bright:var(--colour-purple-400);--button-secondary:var(--colour-grey-500);--white-100:var(--colour-white);--jn-font-cjk-sc:"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;--jn-font-cjk:var(--jn-font-cjk-sc)}
::-webkit-scrollbar{width:0.4em}
::-webkit-scrollbar-track{background-color:rgba(0, 0, 0, 0)}
::-webkit-scrollbar-thumb{background:var(--colour-white-a20);box-shadow:inset .05em .05em 0 var(--colour-black-a10), inset 0 -.05em 0 var(--colour-black-a05);border-radius:6px}
:root{--font-family-jura:"Jura", "Jura Fallback", monospace;--fontsize-body-md:1rem;--line-height-body-md:1.3125rem;--radius-5:5px;--radius-10:10px}
html,body{background-color:var(--colour-grey-550) !important}
html{scrollbar-gutter:stable}
@supports (padding:env(safe-area-inset-bottom)){
html{min-height:-webkit-fill-available;background-color:var(--colour-grey-550) !important}
body{min-height:-webkit-fill-available;padding-bottom:env(safe-area-inset-bottom);background-color:var(--colour-grey-550) !important}
}
@media only screen and (max-width:768px){
html{height:100%;overflow-x:hidden;background:var(--colour-grey-550) !important}
body{height:100%;position:relative;background:var(--colour-grey-550) !important}
#root{background:var(--colour-grey-550);min-height:-webkit-fill-available}
@supports (-webkit-touch-callout:none){
html{height:-webkit-fill-available}
body{height:-webkit-fill-available;background:var(--colour-grey-550) !important}
}
}
.glow-on-hover{color:var(--colour-grey-300);text-align:center;cursor:pointer;z-index:0;background:rgba(9, 20, 47, 0.196);border-width:medium;border-style:none;border-color:currentcolor;border-image:none;border-radius:10px;outline:none;justify-content:center;align-items:center;padding:1px 5px;font-family:Jura, "Jura Fallback", sans-serif;font-weight:700;display:flex;position:relative}
.glow-on-hover::before{content:"";z-index:-1;opacity:0;background:linear-gradient(10deg, rgb(65, 0, 119), rgb(111, 0, 255), rgb(101, 0, 251), rgb(91, 0, 249), rgb(21, 0, 255), rgb(170, 0, 255), rgb(255, 0, 195), rgb(118, 20, 255), rgb(91, 0, 249), rgb(65, 0, 119)) 0px 0px / 400% auto;border-radius:10px;width:calc(100% + 4px);height:calc(100% + 4px);transition:opacity 0.2s ease-in-out;position:absolute;top:-2px;left:-2px}
.glow-on-hover:active{color:rgba(0, 0, 0, 0)}
.glow-on-hover:active::after{background:var(--colour-grey-550)}
.glow-on-hover:hover::before{opacity:1}
.glow-on-hover::after{z-index:-1;content:"";background:var(--colour-grey-550);opacity:0;border-radius:10px;width:100%;height:100%;transition:0.3s ease-in-out;position:absolute;top:0px;left:0px}
.glow-on-hover:hover::after{opacity:1}
.Btn{color:rgb(255, 210, 119);cursor:pointer;background:linear-gradient(90deg, rgb(119, 83, 10), rgb(255, 210, 119), rgb(119, 83, 10), rgb(119, 83, 10), rgb(255, 210, 119), rgb(119, 83, 10)) 0px center / 250% auto;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;border-radius:10px;justify-content:center;align-items:center;height:40px;padding:0px 1rem;transition-duration:1s;display:flex;position:relative;overflow:hidden}
.Btn > span{position:relative}
.Btn::before{content:"";color:rgb(255, 210, 119);background-color:rgba(0, 0, 0, 0.843);background-size:200% auto;border-radius:8px;justify-content:center;align-items:center;width:calc(100% - 2px);height:90%;transition-duration:1s;display:flex;position:absolute}
.Btn:hover,.Btn:hover::before{background-position:100% center;transition-duration:1s}
.Btn:active{transform:scale(0.95)}
:root{--chakra-colors-transparent:transparent;--chakra-colors-white:#fff;--chakra-colors-whiteAlpha-100:#ffffff0f;--chakra-colors-whiteAlpha-200:#ffffff14;--chakra-colors-whiteAlpha-300:#ffffff29;--chakra-colors-whiteAlpha-400:#ffffff3d;--chakra-colors-whiteAlpha-700:#ffffffa3;--chakra-colors-whiteAlpha-800:#fffc;--chakra-colors-whiteAlpha-900:#ffffffeb;--chakra-colors-gray-800:#1a202c;--chakra-colors-blue-500:#3182ce;--chakra-colors-main:var(--accent-primary);--chakra-colors-mainBright:var(--accent-primary-bright);--chakra-colors-neutral-600:var(--bg-primary);--chakra-borders-none:0;--chakra-fonts-heading:"Jura", "Jura Fallback", var(--jn-font-cjk), sans-serif;--chakra-fonts-body:-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";--chakra-fontSizes-xs:.75rem;--chakra-fontSizes-sm:.875rem;--chakra-fontSizes-md:1rem;--chakra-fontSizes-2xl:1.5rem;--chakra-fontSizes-3xl:1.875rem;--chakra-fontWeights-medium:500;--chakra-fontWeights-semibold:600;--chakra-fontWeights-bold:700;--chakra-lineHeights-base:1.5;--chakra-radii-md:.375rem;--chakra-radii-lg:.5rem;--chakra-space-1:.25rem;--chakra-space-2:.5rem;--chakra-space-3:.75rem;--chakra-space-4:1rem;--chakra-space-5:1.25rem;--chakra-space-6:1.5rem;--chakra-space-8:2rem;--chakra-space-10:2.5rem;--chakra-space-12:3rem;--chakra-space-0-5:.125rem;--chakra-space-1-5:.375rem;--chakra-shadows-sm:0 1px 2px 0 #0000000d;--chakra-shadows-outline:0 0 0 3px #4299e199;--chakra-shadows-none:none;--chakra-shadows-dark-lg:#0000001a 0px 0px 0px 1px, #0003 0px 5px 10px, #0006 0px 15px 40px;--chakra-sizes-5:1.25rem;--chakra-sizes-10:2.5rem;--chakra-sizes-full:100%;--chakra-sizes-3xs:14rem;--chakra-transition-property-common:background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;--chakra-transition-easing-ease-out:cubic-bezier(0, 0, .2, 1);--chakra-transition-duration-fast:.15s;--chakra-transition-duration-normal:.2s}
html{text-size-adjust:100%;-webkit-font-smoothing:antialiased;text-rendering:optimizelegibility;touch-action:manipulation;font-family:system-ui, sans-serif;line-height:1.5}
body{font-feature-settings:"kern";min-height:100%;margin:0px;position:relative}
:where(*){box-sizing:border-box;overflow-wrap:break-word;border-style:solid;border-width:0px}
main{display:block}
hr{box-sizing:content-box;border-top-width:1px;height:0px;overflow:visible}
:where(pre, code, kbd, samp){font-family:SFMono-Regular, Menlo, Monaco, Consolas, monospace;font-size:1em}
a{color:inherit;text-decoration:inherit;background-color:rgba(0, 0, 0, 0)}
:where(b, strong){font-weight:700}
small{font-size:80%}
:where(sub, sup){vertical-align:baseline;font-size:75%;line-height:0;position:relative}
sub{bottom:-0.25em}
sup{top:-0.5em}
img{border-style:none}
:where(button, input, optgroup, select, textarea){margin:0px;font-family:inherit;font-size:100%;line-height:1.15}
:where(button, input){overflow:visible}
:where(button, select){text-transform:none}
input[type="search"]{appearance:textfield;outline-offset:-2px}
input[type="search"]::-webkit-search-decoration{appearance:none !important}
::-webkit-file-upload-button{appearance:button;font:inherit}
details{display:block}
summary{display:list-item}
[hidden]:not([data-jp-pop="menu"]){display:none !important}
:where(blockquote, dl, dd, h1, h2, h3, h4, h5, h6, hr, figure, p, pre){margin:0px}
button{background:0px 0px;padding:0px}
:where(ol, ul){margin:0px;padding:0px}
:where(button, [role="button"]){cursor:pointer}
table{border-collapse:collapse}
:where(h1, h2, h3, h4, h5, h6){font-size:inherit;font-weight:inherit}
:where(button, input, optgroup, select, textarea){line-height:inherit;color:inherit;padding:0px}
:where(img, svg, video, canvas, audio, iframe, embed, object){display:block}
:where(img, video){max-width:100%;height:auto}
@supports (height:-webkit-fill-available){
}
@supports (height:-moz-fill-available){
}
@supports (height:100dvh){
}
body{font-family:var(--chakra-fonts-body);color:var(--chakra-colors-chakra-body-text);background:var(--chakra-colors-chakra-body-bg);transition-property:background-color;transition-duration:var(--chakra-transition-duration-normal);line-height:var(--chakra-lineHeights-base)}
::-webkit-input-placeholder{color:var(--chakra-colors-chakra-placeholder-color)}
::placeholder{color:var(--chakra-colors-chakra-placeholder-color)}
::placeholder{color:var(--chakra-colors-chakra-placeholder-color)}
*,::before,::after{border-color:var(--chakra-colors-chakra-border-color)}
a{color:var(--chakra-colors-blue-500)}
a:hover{color:var(--chakra-colors-mainBright)}
._iconEnd_rgrbv_24{flex-shrink:0;align-self:center;margin-inline-start:0.5rem;display:inline-flex}
._trigger_jbe9x_1{color:var(--chakra-colors-main,var(--colour-blue-500));font:inherit;cursor:pointer;background:0px 0px;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;padding:0px;text-decoration:none}
._trigger_jbe9x_1:hover{text-decoration:underline}
._footer_iuvhl_1{color:var(--text-primary);font-size:14px;font-family:var(--chakra-fonts-heading,-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif);min-height:48px;padding:12px 16px}
._container_iuvhl_27{justify-content:space-between;align-items:center;max-width:1200px;min-height:24px;margin:0px auto;display:flex}
._brandText_iuvhl_36{flex:1 1 0%;margin:0px}
._brandText_iuvhl_36 strong{font-weight:700}
._linksContainer_iuvhl_54{color:var(--chakra-colors-main,var(--colour-blue-500));flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px;display:flex}
._link_iuvhl_54{color:var(--chakra-colors-main,var(--colour-blue-500));text-decoration:none}
._link_iuvhl_54:hover{text-decoration:underline}
._languageLink_iuvhl_73{color:var(--chakra-colors-main,var(--colour-blue-500));font:inherit;cursor:pointer;background:0px 0px;border:0px;align-items:center;gap:4px;padding:0px;display:inline-flex}
._languageLink_iuvhl_73:hover{text-decoration:underline}
._languageLink_iuvhl_73:focus-visible{outline-offset:2px;border-radius:2px;outline:solid 2px}
._separator_iuvhl_95{color:var(--text-primary);margin:0px}
@media (max-width:767px){
._container_iuvhl_27{text-align:center;flex-direction:column;gap:12px}
._brandText_iuvhl_36{text-align:center;margin-bottom:8px}
._linksContainer_iuvhl_54{justify-content:center}
}
@media (min-width:768px){
._brandText_iuvhl_36{text-align:left}
._linksContainer_iuvhl_54{justify-content:flex-end}
}
._nav_85eqn_1{--tabs-dur:.25s;--tabs-ease:cubic-bezier(.22, 1, .36, 1);background:var(--colour-black-a30);scrollbar-width:none;border-radius:6px;flex:0 1 auto;align-items:center;gap:2px;min-width:0px;padding:2px;display:inline-flex;position:relative;overflow-x:auto}
._nav_85eqn_1::-webkit-scrollbar{display:none}
._tab_85eqn_50{z-index:1;height:26px;color:var(--text-muted);white-space:nowrap;cursor:pointer;touch-action:manipulation;transition:color var(--tabs-dur) var(--tabs-ease);border-radius:4px;flex:0 0 auto;justify-content:center;align-items:center;padding:2px 8px;font-size:0.875rem;font-weight:500;text-decoration:none;display:inline-flex;position:relative}
._tab_85eqn_50:link,._tab_85eqn_50:visited{color:var(--text-muted);text-decoration:none}
._tab_85eqn_50:hover,._tab_85eqn_50:focus,._tab_85eqn_50:active{color:var(--colour-white);text-decoration:none}
._tab_85eqn_50:focus-visible{color:var(--colour-white);text-decoration:none}
._tab_85eqn_50:focus-visible{outline:2px solid var(--colour-pink-500);outline-offset:-2px}
@media (prefers-reduced-motion:reduce){
._tab_85eqn_50{transition:none !important}
}
._buttonLabel_bfs0j_34{pointer-events:none;flex:1 1 auto;min-width:0px}
._positioner_bfs0j_41{z-index:1}
._list_bfs0j_46{outline-offset:2px;--menu-shadow:var(--chakra-shadows-sm);color:var(--chakra-colors-white);min-width:var(--chakra-sizes-3xs);padding-top:var(--chakra-space-1);padding-bottom:var(--chakra-space-1);z-index:1;border-radius:var(--chakra-radii-lg);background:var(--chakra-colors-neutral-600);box-shadow:var(--menu-shadow);border:var(--chakra-borders-none);outline:rgba(0, 0, 0, 0) solid 2px}
.chakra-ui-dark ._list_bfs0j_46:not([data-theme]){--menu-shadow:var(--chakra-shadows-dark-lg)}
._buttonDesktop_1ot59_61{appearance:none;user-select:none;white-space:nowrap;vertical-align:middle;outline-offset:2px;border-radius:var(--chakra-radii-md);line-height:1.2;font-weight:var(--chakra-fontWeights-semibold);transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);font-size:var(--chakra-fontSizes-sm);color:var(--chakra-colors-whiteAlpha-800);padding-inline-start:var(--chakra-space-3);padding-inline-end:var(--chakra-space-3);outline:rgba(0, 0, 0, 0) solid 2px;justify-content:center;align-items:center;width:36px;min-width:36px;height:36px;padding:0px;display:inline-flex;position:relative}
._buttonDesktop_1ot59_61:disabled{opacity:0.4;cursor:not-allowed;box-shadow:var(--chakra-shadows-none)}
._buttonDesktop_1ot59_61:active{background:var(--chakra-colors-whiteAlpha-300)}
._buttonDesktop_1ot59_61:hover{background:var(--chakra-colors-whiteAlpha-100)}
._buttonDesktop_1ot59_61:hover > span > *{transform:scale(1.05)}
:is(._buttonDesktop_1ot59_61:focus-visible, ._buttonDesktop_1ot59_61[data-focus-visible]){outline:2px solid var(--white-100,white);outline-offset:2px}
._buttonDesktop_1ot59_61 > span > *{transition:transform 0.2s}
._positioner_1ot59_123{z-index:3000}
._listDesktop_1ot59_157{outline-offset:2px;--menu-shadow:var(--chakra-shadows-sm);color:var(--chakra-colors-white);border-radius:var(--chakra-radii-lg);background:var(--chakra-colors-neutral-600);box-shadow:var(--menu-shadow);z-index:3000;border:var(--chakra-borders-none);outline:rgba(0, 0, 0, 0) solid 2px;min-width:auto;max-width:none;max-height:none;padding-top:0px;padding-bottom:0px;overflow-y:visible}
.chakra-ui-dark ._listDesktop_1ot59_157:not([data-theme]){--menu-shadow:var(--chakra-shadows-dark-lg)}
._divider_1ot59_190{border-width:0px 0px 1px;border-image:none;border-color:inherit;opacity:0.1;border-style:solid;width:100%;margin:0px}
._avatarWrap_1g0km_3{display:inline-flex;position:relative}
._trigger_1g0km_34{transition:transform 0.3s}
._avatarPxPicture_1g0km_38{text-align:center;text-transform:uppercase;font-weight:var(--chakra-fontWeights-medium);background:var(--chakra-colors-transparent);font-size:var(--avatar-font-size);color:var(--chakra-colors-white);border-color:var(--avatar-border-color);vertical-align:top;--avatar-border-color:var(--chakra-colors-white);--avatar-font-size:calc(3rem / 2.5);border-radius:5px;flex-shrink:0;justify-content:center;align-items:center;width:36px;height:36px;display:inline-flex;position:relative}
.chakra-ui-dark ._avatarPxPicture_1g0km_38:not([data-theme]){--avatar-border-color:var(--chakra-colors-gray-800)}
._avatarPxPicture_1g0km_38 img{object-fit:cover;width:100%;height:100%}
._avatarImg_1g0km_272{object-fit:cover;border-radius:5px;width:100%;height:100%}
._notificationsContainer_ubrhm_2{display:inline-block;position:relative}
._notificationsButton_ubrhm_7{cursor:pointer;background:0px 0px;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;border-radius:8px;justify-content:center;align-items:center;min-width:40px;min-height:40px;padding:0.5rem;transition:0.2s;display:flex;position:relative}
._notificationsButton_ubrhm_7:hover{background:var(--colour-white-a10)}
._notificationsButton_ubrhm_7:active{background:var(--colour-white-a15);transform:scale(0.95)}
._notificationIcon_ubrhm_31{color:var(--colour-white-a70);font-size:20px;transition:color 0.2s}
._notificationsButton_ubrhm_7:hover ._notificationIcon_ubrhm_31{color:var(--colour-white-a90)}
._notificationsBadge_ubrhm_41{background:linear-gradient(135deg, var(--colour-red-400) 0%, var(--colour-red-500) 50%, var(--colour-red-600) 100%);color:var(--text-primary);text-align:center;min-width:22px;box-shadow:0 2px 8px var(--colour-red-500-a50), 0 1px 2px var(--colour-white-a20) inset;border:1px solid var(--border-color);border-radius:16px;padding:0.15rem 0.45rem;font-size:0.75rem;font-weight:700;line-height:1.2;position:absolute;top:2px;right:2px}
@media (prefers-reduced-motion:reduce){
._notificationsBadge_ubrhm_41,._notificationsButton_ubrhm_7{transition:none;animation:auto ease 0s 1 normal none running none}
}
._notificationsButton_ubrhm_7:focus-visible{outline:2px solid var(--colour-blue-400);outline-offset:2px}
._container_1cj8a_1{flex:0 0 auto;justify-content:flex-end;align-items:center;gap:12px;display:flex}
._createIcon_1cj8a_14{display:none}
@media (max-width:1023px){
._container_1cj8a_1{gap:0.5rem}
._createButton_1cj8a_23{justify-content:center;align-items:center;width:40px;min-height:40px;padding:0px;display:inline-flex}
._createIcon_1cj8a_14{display:block}
._createLabel_1cj8a_36{display:none}
}
._createButton_1cj8a_23:focus-visible{outline:2px solid var(--white-100,white);outline-offset:2px}
._createIcon_1cj8a_14{color:var(--colour-white-a70);font-size:16px;transition:color 0.2s}
._compact_a2d0l_1{flex:0 0 auto;justify-content:center;align-items:center;width:40px;height:40px;display:inline-flex;position:relative}
._compact_a2d0l_1 img{object-fit:contain;width:36px;height:36px;display:block}
._compact_a2d0l_1:focus-visible{outline:2px solid var(--colour-pink-500);outline-offset:3px}
._inputGroup_d8bkw_1{align-items:center;width:100%;display:flex;position:relative}
._leftElement_d8bkw_8{z-index:2;cursor:pointer;justify-content:center;align-items:center;width:2.5rem;height:2.25rem;display:flex;position:absolute;left:0px}
._searchIcon_d8bkw_21{color:var(--text-muted-lighter);display:flex}
._inputContainer_d8bkw_27{background-color:var(--colour-white-a05);border:1px solid var(--border-primary);width:100%;min-width:7.5rem;height:2.25rem;color:var(--colour-white-a80);font-family:inherit;font-size:var(--fontsize-body-md);font-weight:500;line-height:var(--line-height-body-md);border-radius:0.75rem;padding-left:2.5rem;padding-right:2.5rem;transition:border-color 0.15s, box-shadow 0.15s;position:relative}
._inputContainer_d8bkw_27 input::placeholder{color:var(--text-muted-lighter);opacity:1}
._inputContainer_d8bkw_27 input{color:var(--text-primary);font-size:inherit;font-weight:inherit;unicode-bidi:isolate;background:0px 0px;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;outline:none;width:100%;height:100%;padding-right:2.5rem;font-family:inherit}
._inputContainer_d8bkw_27 input::-webkit-search-cancel-button{appearance:none}
._rightElement_d8bkw_75{z-index:2;cursor:pointer;justify-content:center;align-items:center;width:2.5rem;height:2.25rem;display:flex;position:absolute;right:0px}
._rightElement_d8bkw_75:focus-visible{outline:2px solid var(--white-100,white);outline-offset:2px}
._shortcut_d8bkw_92{border:1px solid var(--border-color);min-width:2rem;height:1.375rem;color:var(--text-muted-lighter);white-space:nowrap;pointer-events:none;border-radius:0.375rem;justify-content:center;align-items:center;padding:0px 0.375rem;font-family:inherit;font-size:0.75rem;font-weight:500;line-height:1;display:inline-flex;position:absolute;right:0.625rem}
@media (min-width:768px){
._inputContainer_d8bkw_27{font-size:0.875rem}
}
@media (prefers-reduced-motion:reduce){
._inputContainer_d8bkw_27{transition:none}
}
._filterButton_d8bkw_164{display:none}
@media (max-width:767px){
._form_d8bkw_169{gap:0.625rem;margin-bottom:0.625rem;display:flex}
._form_d8bkw_169 > form{flex:1 1 0%;min-width:0px}
._filterButton_d8bkw_164{display:block}
}
.pp-top-bar-search-input-group,.pp-top-bar-search-icon,.pp-top-bar-search-input,.pp-top-bar-search-right{outline:none}
._container_15rvx_1{width:100%;min-width:0px}
.pp-top-bar-search-box{outline:none}
._header_1vqwy_1{z-index:3000;position:sticky;top:0px}
._bar_1vqwy_7{background:var(--bg-primary);width:100%;height:56px;box-shadow:0 4px 6px -1px var(--colour-black-a10), 0 2px 4px -2px var(--colour-black-a10);grid-template-columns:minmax(0px, 1fr) auto minmax(0px, 1fr);align-items:center;column-gap:1.5rem;padding:4px 3rem;display:grid}
._left_1vqwy_23{grid-column:1;justify-self:start;align-items:center;gap:1.5rem;min-width:0px;max-width:100%;display:flex}
._logoContainer_1vqwy_33{flex:0 0 auto;align-items:center;display:flex}
._searchInputContainer_1vqwy_39{grid-column:2;align-items:center;width:26rem;min-width:10rem;max-width:100%;display:flex}
._right_1vqwy_48{grid-column:3;justify-self:end;align-items:center;min-width:0px;display:flex}
._spacer_1vqwy_56{flex:0 0 auto;width:8px;display:none}
@media (max-width:1199px){
._bar_1vqwy_7{gap:1rem;padding-inline:1.5rem}
._left_1vqwy_23{gap:1rem}
._searchInputContainer_1vqwy_39{width:22rem}
}
@media (max-width:1023px){
._bar_1vqwy_7{gap:0.75rem;padding-inline:1rem}
._left_1vqwy_23{gap:0.75rem}
._searchInputContainer_1vqwy_39{width:18rem}
}
.pp-top-bar-search-spacer-top,.pp-top-bar-search-spacer-bottom,.pp-top-bar-outer,.pp-top-bar-inner,.pp-top-bar-left,.pp-top-bar-right{outline:none}
._wrapper_13xo6_1{flex-direction:column;min-height:100vh;display:flex}
._main_8e84q_1{padding-left:1rem;padding-right:1rem;padding-bottom:var(--padding-bottom,0);flex:1 1 0%;overflow-x:clip}
@media (min-width:768px){
._main_8e84q_1{padding-left:3rem;padding-right:3rem}
}
._customPadding_8e84q_16{padding-left:var(--padding-base,1rem);padding-right:var(--padding-base,1rem)}
@media (min-width:768px){
._customPadding_8e84q_16{padding-left:var(--padding-md,3rem);padding-right:var(--padding-md,3rem)}
}
._filterButton_1vsdv_1{cursor:pointer;border-radius:var(--radius-5);background:var(--colour-grey-500);border-width:medium;border-style:none;border-color:currentcolor;border-image:none;outline:none;justify-content:center;align-items:center;width:2rem;height:2rem;padding:0px;transition:background 0.2s, color 0.2s;display:flex}
._filterButton_1vsdv_1:hover{background:var(--colour-grey-400)}
._filterButton_1vsdv_1:focus-visible{outline:2px solid var(--white-100,white);outline-offset:2px}
@media (max-width:767px){
._filterButton_1vsdv_1{border-radius:var(--radius-10);width:2.5rem;height:2.5rem}
}
._characters_1t3jl_1{gap:var(--chakra-space-4);flex-direction:column;display:flex}
@media screen and (min-width:48em){
._characters_1t3jl_1{gap:var(--chakra-space-10)}
}
._background_1woac_1{opacity:1;--chakra-blur:var(--chakra-empty, );--chakra-brightness:var(--chakra-empty, );--chakra-contrast:var(--chakra-empty, );--chakra-grayscale:var(--chakra-empty, );--chakra-hue-rotate:var(--chakra-empty, );--chakra-invert:var(--chakra-empty, );--chakra-saturate:var(--chakra-empty, );--chakra-sepia:var(--chakra-empty, );--chakra-drop-shadow:var(--chakra-empty, );width:100vw;height:100vh;filter:var(--chakra-blur) var(--chakra-brightness) var(--chakra-contrast) var(--chakra-grayscale) var(--chakra-hue-rotate) var(--chakra-invert) var(--chakra-saturate) var(--chakra-sepia) var(--chakra-drop-shadow);background-image:url("");background-position:50% center;background-size:cover;position:fixed;top:0px;left:0px}
._card_107xt_1{text-align:left;width:auto;min-width:var(--chakra-sizes-full);max-width:var(--chakra-sizes-full);padding:var(--chakra-space-3);background:var(--colour-grey-900);align-items:start;gap:var(--chakra-space-4);border-radius:10px;flex-direction:column;height:fit-content;display:flex;position:relative}
._card_107xt_1:hover{box-shadow:var(--chakra-shadows-dark-lg)}
@media screen and (min-width:48em){
._card_107xt_1{min-width:36rem;max-width:40rem}
}
._wrapper_107xt_31{width:var(--chakra-sizes-full);position:relative}
._row_1mfc6_1{gap:var(--chakra-space-2);display:flex}
._label_1mfc6_6{font-family:Jura;font-weight:var(--chakra-fontWeights-bold)}
._aboutMe_1d653_2{padding:0px;font-size:var(--chakra-fontSizes-sm)}
@media screen and (min-width:30em){
._aboutMe_1d653_2{font-size:var(--chakra-fontSizes-md)}
}
._aboutMe_1d653_2 hr{margin-top:0px;margin-bottom:0px}
@media screen and (min-width:30em){
._aboutMe_1d653_2 hr{margin-top:0px;margin-bottom:0px}
}
._aboutMe_1d653_2:not(:empty){margin-top:var(--chakra-space-4)}
._badges_1v5iu_1{align-items:center;gap:var(--chakra-space-1-5);flex-flow:wrap;display:flex}
._badge_1v5iu_1{width:32px;height:32px}
._badgeImage_1v5iu_15{object-fit:contain;width:32px;height:32px;transition:transform 0.5s}
._badgeImage_1v5iu_15:hover{transform:scale(1.2)}
._container_tmqo1_1{position:relative}
._image_tmqo1_5{object-fit:cover;box-shadow:var(--chakra-shadows-dark-lg);border-radius:4px;width:120px;height:120px}
@media screen and (min-width:48em){
._image_tmqo1_5{width:150px;height:150px}
}
._infoStack_4wbmy_1{flex-direction:column;gap:0.5rem;display:flex}
._infoRow_4wbmy_7{align-items:center;gap:var(--chakra-space-2);flex-direction:row;display:flex}
._infoColumn_4wbmy_14{flex-direction:column;flex:1 1 0%;gap:0.5rem;min-width:0px;display:flex;overflow:hidden}
._titleRow_4wbmy_23{margin-right:var(--chakra-space-12);align-items:center;min-width:0px;display:flex;overflow:hidden}
._title_4wbmy_23{font-family:var(--chakra-fonts-heading);font-weight:var(--chakra-fontWeights-bold);font-size:var(--chakra-fontSizes-2xl);color:var(--colour-white);white-space:nowrap;text-overflow:ellipsis;flex-shrink:1;min-width:0px;line-height:1.33;overflow:hidden}
@media screen and (min-width:42rem){
._title_4wbmy_23{font-size:var(--chakra-fontSizes-3xl);line-height:1.2}
}
._badgeBox_4wbmy_51{position:relative;top:5px}
._followers_4wbmy_61{font-size:var(--chakra-fontSizes-md);color:var(--colour-white);font-family:Jura;font-weight:var(--chakra-fontWeights-bold)}
._memberSince_4wbmy_69{font-size:var(--chakra-fontSizes-sm);color:var(--colour-white);font-family:Jura;font-weight:var(--chakra-fontWeights-bold)}
._actions_4wbmy_227{width:var(--chakra-sizes-full);color:var(--colour-white)}
._actionsRow_4wbmy_232{align-items:center;gap:var(--chakra-space-2);margin-top:var(--chakra-space-5);flex-flow:wrap;display:flex}
@media screen and (min-width:30em){
._actionsRow_4wbmy_232{gap:var(--chakra-space-4)}
}
._button_4wbmy_247{appearance:none;user-select:none;white-space:nowrap;vertical-align:middle;outline-offset:2px;border-radius:var(--chakra-radii-md);line-height:1.2;font-weight:var(--chakra-fontWeights-semibold);transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);height:var(--chakra-sizes-10);min-width:var(--chakra-sizes-10);font-size:var(--chakra-fontSizes-md);background:var(--chakra-colors-whiteAlpha-200);color:var(--chakra-colors-whiteAlpha-900);outline:rgba(0, 0, 0, 0) solid 2px;justify-content:center;align-items:center;padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);display:inline-flex;position:relative}
:is(._button_4wbmy_247:focus-visible, ._button_4wbmy_247[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._button_4wbmy_247:disabled{opacity:0.4;cursor:not-allowed;box-shadow:var(--chakra-shadows-none)}
._button_4wbmy_247:hover{background:var(--chakra-colors-whiteAlpha-300)}
._button_4wbmy_247:hover:disabled{background:var(--chakra-colors-whiteAlpha-200)}
._button_4wbmy_247:active{background:var(--chakra-colors-whiteAlpha-400)}
._tint_4bjuh_1{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:rgba(0, 0, 0, 0.84);border-radius:8px;position:absolute;top:0px;left:0px;overflow:hidden}
._sheen_4bjuh_22{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:linear-gradient(141deg, rgba(26, 26, 36, 0.8) 12.3558%, rgba(26, 26, 36, 0.32) 36.8364%, rgba(51, 51, 61, 0.46) 80.13%, rgba(153, 153, 163, 0.14) 100%);border-radius:8px;position:absolute;top:0px;left:0px;overflow:hidden}
._tabs_1uckt_1{display:block;position:relative}
._tabList_1uckt_13{border-bottom-width:1px;border-bottom-style:solid;border-color:var(--colour-cyan-400);background:var(--bg-dark);scrollbar-width:none;flex-direction:row;justify-content:flex-start;width:max-content;max-width:100%;display:flex;position:relative;overflow:auto hidden}
@media screen and (min-width:48em){
._tabList_1uckt_13{max-width:none;overflow:visible}
}
._tabList_1uckt_13::-webkit-scrollbar{display:none}
._tab_1uckt_1{outline-offset:2px;transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);padding-top:var(--chakra-space-2);padding-bottom:var(--chakra-space-2);z-index:1;width:auto;min-width:88px;height:32px;font-family:Jura;font-weight:var(--chakra-fontWeights-medium);letter-spacing:1px;color:var(--chakra-colors-whiteAlpha-700);text-transform:uppercase;outline:rgba(0, 0, 0, 0) solid 2px;flex-shrink:0;justify-content:center;align-items:center;padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);font-size:14px;display:flex}
:is(._tab_1uckt_1:focus-visible, ._tab_1uckt_1[data-focus-visible]){z-index:1;box-shadow:var(--chakra-shadows-outline)}
._tab_1uckt_1:disabled{cursor:not-allowed;opacity:0.4}
@media screen and (min-width:48em){
._tab_1uckt_1{flex-shrink:1;width:140px;min-width:0px}
}
._tab_1uckt_1[aria-selected="true"]{color:var(--colour-cyan-400)}
._tab_1uckt_1:hover{color:var(--chakra-colors-white)}
._indicator_1uckt_105{background:var(--colour-cyan-400);height:2px;box-shadow:0 0 8px var(--colour-cyan-400);bottom:0px}
._panels_1uckt_112{margin-top:var(--chakra-space-4);width:100%}
._panel_1uckt_112{outline-offset:2px;outline:rgba(0, 0, 0, 0) solid 2px;padding:0px;font-family:unset}
._layout_1guh8_1{width:var(--chakra-sizes-full);gap:var(--chakra-space-8);flex-direction:column;display:flex}
@media screen and (min-width:48em){
._layout_1guh8_1{flex-direction:column}
}
@media screen and (min-width:62em){
._layout_1guh8_1{flex-direction:row}
}
._content_1guh8_20{text-align:left;width:var(--chakra-sizes-full);flex-grow:1;position:relative}
._center_rta4k_2{align-items:center;gap:var(--chakra-space-4);padding-top:var(--chakra-space-4);min-height:70vh;width:var(--chakra-sizes-full);flex-direction:column;display:flex}
@media screen and (min-width:48em){
._center_rta4k_2{padding-top:var(--chakra-space-6)}
}
._paginationRow_ju1m6_1{width:var(--chakra-sizes-full);justify-content:space-between;align-items:flex-end;display:flex}
._paginationBox_ju1m6_8{flex-shrink:0;width:auto}
._grid_aam2a_47{gap:var(--chakra-space-3);grid-template-columns:1fr 1fr;align-items:stretch;display:grid}
@media screen and (min-width:42rem){
._grid_aam2a_47{grid-template-columns:repeat(auto-fill, minmax(11rem, 1fr))}
}
._containerMd_1vh8e_9{z-index:1;gap:var(--chakra-space-10);flex-direction:column;display:flex}
._tag_fgxac_6{color:var(--colour-gold-300);border:1px solid var(--colour-gold-300);border-radius:var(--radius-5);cursor:pointer;height:2rem;min-height:2rem;box-shadow:none;white-space:nowrap;background:0px 0px;outline:none;justify-content:center;align-items:center;padding:0px 0.5rem;font-size:1rem;font-weight:500;transition:0.2s ease-in-out;display:flex;position:relative}
._tag_fgxac_6:hover{border-color:var(--colour-gold-300)}
._tag_fgxac_6:active{transform:scale(0.95)}
._tag_fgxac_6:focus-visible{outline:2px solid var(--colour-gold-300);outline-offset:2px}
@supports (color:color-mix(in srgb, var(--colour-black) 50%, var(--colour-white)) ){
._tag_fgxac_6{border:1px solid color-mix(in srgb, var(--colour-gold-300) 40%, transparent)}
._tag_fgxac_6:hover{border-color:color-mix(in srgb, var(--colour-gold-300) 60%, transparent);color:color-mix(in srgb, var(--colour-gold-300) 80%, white)}
}
._gradientLeft_3343k_19{background:linear-gradient(270deg, transparent 0%, var(--colour-grey-550) 50%, var(--colour-grey-550) 50%, var(--colour-grey-550) 100%);z-index:1;pointer-events:none;width:5rem;position:absolute;top:0px;bottom:0px;left:0px}
._gradientRight_3343k_36{background:linear-gradient(90deg, transparent 0%, var(--colour-grey-550) 50%, var(--colour-grey-550) 50%, var(--colour-grey-550) 100%);z-index:1;pointer-events:none;width:5rem;position:absolute;top:0px;bottom:0px;right:0px}
._navigationButton_3343k_104{border-radius:var(--radius-5);cursor:pointer;background:var(--button-secondary);z-index:2;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;outline:none;justify-content:center;align-items:center;width:2rem;height:2rem;padding:0.5rem;transition:background 0.2s, color 0.2s;display:flex;position:absolute;top:50%;transform:translateY(-50%)}
._navigationButton_3343k_104:hover{background:var(--colour-grey-400)}
._motionDiv_3343k_142{will-change:transform;flex-shrink:0}
@media (max-width:767px){
._gradientRight_3343k_36{width:1.375rem;right:-0.625rem}
._gradientLeft_3343k_19,._navigationButton_3343k_104{display:none}
}
:is(._navigationButton_3343k_104:focus-visible, ._expandButton_3343k_153:focus-visible){outline:2px solid var(--colour-pink-500);outline-offset:2px}
._button_1j6tj_2{appearance:none;user-select:none;white-space:nowrap;vertical-align:middle;outline-offset:2px;border-radius:var(--chakra-radii-md);line-height:1.2;font-weight:var(--chakra-fontWeights-semibold);transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);height:var(--chakra-sizes-10);min-width:var(--chakra-sizes-10);font-size:var(--chakra-fontSizes-md);border-width:1px;border-style:solid;border-image:none;border-color:var(--chakra-colors-whiteAlpha-300);color:var(--chakra-colors-white);outline:rgba(0, 0, 0, 0) solid 2px;justify-content:center;align-items:center;padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);display:inline-flex;position:relative}
:is(._button_1j6tj_2:focus-visible, ._button_1j6tj_2[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._button_1j6tj_2:disabled{opacity:0.4;cursor:not-allowed;box-shadow:var(--chakra-shadows-none)}
._button_1j6tj_2:hover{background:var(--chakra-colors-whiteAlpha-200)}
._button_1j6tj_2:hover:disabled{background:initial}
._button_1j6tj_2:active{background:var(--chakra-colors-whiteAlpha-300)}
._outerColumn_1r2py_2{gap:var(--chakra-space-2);flex-direction:column;justify-content:flex-end;display:flex}
._innerFirst_1r2py_16{gap:var(--chakra-space-2);flex-wrap:wrap;order:0;justify-content:flex-end;margin-left:0px;display:flex}
@media screen and (min-width:48em){
._innerFirst_1r2py_16{margin-left:var(--chakra-space-8)}
}
._search_1r2py_46{flex-grow:1;flex-shrink:0;justify-content:flex-end;display:flex}
@media screen and (min-width:48em){
._search_1r2py_46{flex-grow:0}
}
._orderLast_1r2py_59{flex-shrink:0;order:1;justify-content:flex-end;display:flex}
.default .react-select__control{z-index:10000;backdrop-filter:blur(10px);user-select:none;background-color:rgba(42, 42, 42, 0.8);border-color:rgb(74, 74, 74);width:auto;min-width:7.5rem;font-family:Jura, sans-serif}
.default .react-select__control:hover{cursor:pointer;border-color:rgb(106, 106, 106)}
@media only screen and (min-width:480px){
.transparent{width:auto;height:auto;font-family:Jura, sans-serif;font-weight:700}
}
.transparent .react-select__control{z-index:1000;backdrop-filter:blur(10px);background-color:rgba(42, 42, 42, 0.8);border-color:rgb(74, 74, 74);width:auto;font-family:Jura, sans-serif;transition:0.2s;box-shadow:none !important}
.transparent .react-select__control:hover{border-color:rgb(106, 106, 106)}
.transparent .react-select__control:focus{border-color:rgb(106, 106, 106) !important}
.transparent .react-select__menu{z-index:10000;backdrop-filter:blur(10px);background-color:rgba(42, 42, 42, 0.8);border:1px solid rgb(74, 74, 74);font-family:Jura, sans-serif;box-shadow:rgba(0, 0, 0, 0.1) 0px 4px 6px}
.transparent .react-select__option{color:rgb(204, 204, 204);z-index:10000;background-color:rgba(0, 0, 0, 0);border-bottom:1px solid rgba(74, 74, 74, 0.5)}
.transparent .react-select__option:last-child{border-bottom-width:medium;border-bottom-style:none;border-bottom-color:currentcolor}
.transparent .react-select__option:hover{cursor:pointer;background-color:rgba(58, 58, 58, 0.8)}
.transparent .react-select__option--is-focused{background-color:rgba(58, 58, 58, 0.8)}
.transparent .react-select__option--is-selected{color:rgb(255, 255, 255);background-color:rgba(84, 85, 90, 0.8)}
.transparent .react-select__single-value{color:rgb(255, 255, 255)}
.transparent .react-select__value-container{padding:2px 8px}
.transparent .react-select__dropdown-indicator{color:rgb(106, 106, 106)}
.transparent .react-select__dropdown-indicator:hover{color:rgb(138, 138, 138)}
@media only screen and (max-width:479px){
.transparent .react-select__control{min-height:32px;font-size:1rem}
.transparent .react-select__value-container{padding:0px 6px}
.transparent .react-select__indicator{padding:4px}
}
.transparent .react-select__control{backdrop-filter:none;border-radius:var(--chakra-radii-md);background:0px 0px;height:40px}
._ribbon_o3pc1_1{--f:10px;--r:0px;--t:10px;inset:var(--t) calc(-1 * var(--f)) auto auto;filter:drop-shadow(rgba(0, 0, 0, 0.5) 2px 3px 2px);position:absolute;overflow:hidden}
._content_o3pc1_11{padding:0 5px var(--f) calc(1px + var(--r));clip-path:polygon(0 0, 100% 0, 100% calc(100% - var(--f)), calc(100% - var(--f)) 100%, calc(100% - var(--f)) calc(100% - var(--f)), 0 calc(100% - var(--f)), var(--r) calc(50% - var(--f) / 2));box-shadow:0 calc(-1 * var(--f)) 0 inset #0005;background:rgba(132, 0, 255, 0.62);overflow:hidden}
._cornersClipped_o3pc1_40{border-top-right-radius:2px;border-bottom-right-radius:2px;overflow:hidden}
._contentRadius4_o3pc1_52{border-top-left-radius:4px;border-bottom-left-radius:4px}
._wrapperDefault_1lzk6_114{gap:var(--chakra-space-2);background:rgba(12, 11, 11, 0.84);border-radius:8px;flex-direction:column;min-width:160px;display:flex;position:relative}
._wrapperDefault_1lzk6_114:hover{box-shadow:var(--chakra-shadows-dark-lg)}
._overlayDefault_1lzk6_245{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:linear-gradient(141deg, rgba(255, 89, 211, 0.12) 12.3558%, rgba(68, 0, 255, 0.22) 36.8364%, rgba(37, 13, 80, 0.46) 80.13%, rgba(143, 91, 181, 0.22) 100%);border-radius:8px;position:absolute;overflow:hidden}
._tokensDefault_1lzk6_535{background:var(--chakra-colors-transparent);color:rgba(255, 255, 255, 0.6);letter-spacing:0.3px;opacity:0.8;text-shadow:rgba(0, 0, 0, 0.6) 0px 1px 1px;font-family:"Share Tech Mono", monospace;font-size:0.5rem;line-height:1}
@media screen and (min-width:30em){
._tokensDefault_1lzk6_535{letter-spacing:0.5px;font-size:0.6rem}
}
@media screen and (min-width:42rem){
._tokensDefault_1lzk6_535{letter-spacing:0.5px;font-size:0.7rem}
}
._nameDefault_1lzk6_649{font-size:13px;font-family:var(--chakra-fonts-heading);font-weight:var(--chakra-fontWeights-bold);color:rgb(247, 134, 244);text-overflow:ellipsis;white-space:nowrap;align-items:center;overflow:hidden}
._creatorLinkDefault_1lzk6_896{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:var(--chakra-colors-main);font-size:var(--chakra-fontSizes-xs);font-weight:var(--chakra-fontWeights-bold);outline:rgba(0, 0, 0, 0) solid 2px;align-items:center;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);text-decoration:none;display:inline-flex;overflow:hidden}
._creatorLinkDefault_1lzk6_896:hover{text-decoration:underline}
:is(._creatorLinkDefault_1lzk6_896:focus-visible, ._creatorLinkDefault_1lzk6_896[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._starLineDefault_1lzk6_983{width:80%;margin-top:var(--chakra-space-3);margin-bottom:var(--chakra-space-3);border-top:1px solid rgb(175, 149, 230);position:relative}
._starDefault_1lzk6_1055{pointer-events:none;position:absolute;top:-38px;right:-45px}
._gradientBackdrop_1lzk6_1063{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:rgba(12, 11, 11, 0.84);border-radius:8px;position:absolute;overflow:hidden}
._stack_1lzk6_1073{gap:var(--chakra-space-2);width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);border-radius:8px;flex-direction:column;display:flex;position:relative}
._nameRow_1lzk6_1083{padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);padding-top:var(--chakra-space-2);padding-bottom:var(--chakra-space-2)}
._statsBox_1lzk6_1090{right:0px;top:var(--chakra-space-10);z-index:1;position:absolute}
._chats_1lzk6_1097{align-items:center;gap:var(--chakra-space-1);font-size:13px;font-weight:var(--chakra-fontWeights-bold);color:var(--chakra-colors-white);white-space:nowrap;flex-direction:row;padding-top:0px;padding-bottom:0px;padding-right:0px;font-family:Jura;display:flex}
._avatarRatio_1lzk6_1129{position:relative;overflow:hidden}
._avatarRatio_1lzk6_1129 > :not(style){justify-content:center;align-items:center;width:100%;height:100%;display:flex;position:absolute;inset:0px;overflow:hidden}
._avatarRatio_1lzk6_1129 > img{object-fit:cover}
._avatarRatio_1lzk6_1129::before{content:"";height:0px;padding-bottom:100%;display:block}
._avatar_1lzk6_1129{object-fit:cover;object-position:center top;border-radius:5px;position:relative}
._creatorName_1lzk6_1167{white-space:nowrap;text-overflow:ellipsis;width:auto;display:inline-block;overflow:hidden}
._descriptionBox_1lzk6_1209{padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2)}
._descriptionMarkdown_1lzk6_1215 hr{margin-top:0;margin-bottom:0}
._descriptionMarkdown_1lzk6_1215 p:not(:last-of-type){margin-bottom:var(--chakra-space-2);line-height:150%}
._descriptionMarkdown_1lzk6_1215{padding:0px;margin-top:calc(var(--chakra-space-1) * -1);color:rgb(215, 207, 239);font-size:0.7rem}
._tags_1lzk6_1240{margin-bottom:var(--chakra-space-4);padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2)}
._tagsList_1lzk6_1246{gap:var(--chakra-space-1);flex-wrap:wrap;padding:0px;list-style-type:none;display:flex}
._tagsItemLimitless_1lzk6_1254{align-items:flex-start;margin-top:4px;display:flex}
._tagsItem_1lzk6_1254{align-items:flex-start;display:flex}
._limitlessTag_1lzk6_1265{max-width:100%;font-weight:var(--chakra-fontWeights-medium);outline-offset:2px;--tag-bg:var(--badge-bg);--tag-shadow:var(--badge-shadow);box-shadow:var(--tag-shadow);min-height:var(--tag-min-height);min-width:var(--tag-min-width);line-height:1.2;font-size:var(--tag-font-size);--tag-min-height:var(--chakra-sizes-5);--tag-min-width:var(--chakra-sizes-5);--tag-font-size:var(--chakra-fontSizes-xs);--tag-padding-inline:var(--chakra-space-2);height:var(--chakra-sizes-5);color:rgb(230, 215, 255);vertical-align:middle;padding-top:0px;background:linear-gradient(135deg, rgba(139, 69, 255, 0.15) 0%, rgba(75, 0, 130, 0.2) 100%);border:1px solid rgba(139, 69, 255, 0.3);border-radius:10px;outline:rgba(0, 0, 0, 0) solid 2px;justify-content:center;align-items:center;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);display:inline-flex}
:is(._limitlessTag_1lzk6_1265:focus-visible, ._limitlessTag_1lzk6_1265[data-focus-visible]){--tag-shadow:var(--chakra-shadows-outline)}
._tokensBox_1lzk6_1305{padding-bottom:var(--chakra-space-0-5);justify-content:center;align-items:center;display:flex;position:absolute;bottom:0px;left:0px;right:0px}
._link_1sxu6_1{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:inherit;outline:rgba(0, 0, 0, 0) solid 2px;text-decoration:none}
:is(._link_1sxu6_1:focus-visible, ._link_1sxu6_1[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._link_1sxu6_1:hover{text-decoration:none}
._smB0C4DE_1sxu6_75{max-width:100%;font-weight:var(--chakra-fontWeights-medium);outline-offset:2px;--tag-bg:var(--badge-bg);--tag-shadow:var(--badge-shadow);background:var(--tag-bg);box-shadow:var(--tag-shadow);border-radius:var(--chakra-radii-md);min-height:var(--tag-min-height);min-width:var(--tag-min-width);line-height:1.2;font-size:var(--tag-font-size);--tag-min-height:var(--chakra-sizes-5);--tag-min-width:var(--chakra-sizes-5);--tag-font-size:var(--chakra-fontSizes-xs);--tag-padding-inline:var(--chakra-space-2);outline:rgba(0, 0, 0, 0) solid 2px;padding-inline-start:var(--tag-padding-inline);padding-inline-end:var(--tag-padding-inline);display:inline-flex}
._smB0C4DE_1sxu6_75{color:rgb(176, 196, 222)}
._smB0C4DE_1sxu6_75{transition:0.2s ease-in-out}
._smB0C4DE_1sxu6_75{border:1px solid rgba(176, 196, 222, 0.333)}
._smB0C4DE_1sxu6_75{vertical-align:middle;align-items:center}
:is(._smFF6B6B_1sxu6_50:focus-visible, ._smFF6B6B_1sxu6_50[data-focus-visible], ._smFF85A1_1sxu6_51:focus-visible, ._smFF85A1_1sxu6_51[data-focus-visible], ._sm4ECDC4_1sxu6_52:focus-visible, ._sm4ECDC4_1sxu6_52[data-focus-visible], ._sm45B7D1_1sxu6_53:focus-visible, ._sm45B7D1_1sxu6_53[data-focus-visible], ._smFFA07A_1sxu6_54:focus-visible, ._smFFA07A_1sxu6_54[data-focus-visible], ._sm98D8C8_1sxu6_55:focus-visible, ._sm98D8C8_1sxu6_55[data-focus-visible], ._smF7DC6F_1sxu6_56:focus-visible, ._smF7DC6F_1sxu6_56[data-focus-visible], ._smBB8FCE_1sxu6_57:focus-visible, ._smBB8FCE_1sxu6_57[data-focus-visible], ._sm66CDAA_1sxu6_58:focus-visible, ._sm66CDAA_1sxu6_58[data-focus-visible], ._smFFB347_1sxu6_59:focus-visible, ._smFFB347_1sxu6_59[data-focus-visible], ._sm87CEFA_1sxu6_60:focus-visible, ._sm87CEFA_1sxu6_60[data-focus-visible], ._smDDA0DD_1sxu6_61:focus-visible, ._smDDA0DD_1sxu6_61[data-focus-visible], ._sm90EE90_1sxu6_62:focus-visible, ._sm90EE90_1sxu6_62[data-focus-visible], ._smFFA500_1sxu6_63:focus-visible, ._smFFA500_1sxu6_63[data-focus-visible], ._sm20B2AA_1sxu6_64:focus-visible, ._sm20B2AA_1sxu6_64[data-focus-visible], ._sm778899_1sxu6_65:focus-visible, ._sm778899_1sxu6_65[data-focus-visible], ._smFFDAB9_1sxu6_66:focus-visible, ._smFFDAB9_1sxu6_66[data-focus-visible], ._sm00CED1_1sxu6_67:focus-visible, ._sm00CED1_1sxu6_67[data-focus-visible], ._smFF69B4_1sxu6_68:focus-visible, ._smFF69B4_1sxu6_68[data-focus-visible], ._sm8FBC8F_1sxu6_69:focus-visible, ._sm8FBC8F_1sxu6_69[data-focus-visible], ._smBA55D3_1sxu6_70:focus-visible, ._smBA55D3_1sxu6_70[data-focus-visible], ._smF08080_1sxu6_71:focus-visible, ._smF08080_1sxu6_71[data-focus-visible], ._smAFEEEE_1sxu6_72:focus-visible, ._smAFEEEE_1sxu6_72[data-focus-visible], ._smD8BFD8_1sxu6_73:focus-visible, ._smD8BFD8_1sxu6_73[data-focus-visible], ._smFFE4B5_1sxu6_74:focus-visible, ._smFFE4B5_1sxu6_74[data-focus-visible], ._smB0C4DE_1sxu6_75:focus-visible, ._smB0C4DE_1sxu6_75[data-focus-visible], ._sm32CD32_1sxu6_76:focus-visible, ._sm32CD32_1sxu6_76[data-focus-visible], ._smFFD700_1sxu6_77:focus-visible, ._smFFD700_1sxu6_77[data-focus-visible], ._sm48D1CC_1sxu6_78:focus-visible, ._sm48D1CC_1sxu6_78[data-focus-visible], ._smC71585_1sxu6_79:focus-visible, ._smC71585_1sxu6_79[data-focus-visible], ._smF0E68C_1sxu6_80:focus-visible, ._smF0E68C_1sxu6_80[data-focus-visible]){--tag-shadow:var(--chakra-shadows-outline)}
._smB0C4DE_1sxu6_75:hover{background:var(--chakra-colors-whiteAlpha-100)}
._smB0C4DE_1sxu6_75:hover{border:1px solid rgb(176, 196, 222)}
._link_19u64_1{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:inherit;outline:rgba(0, 0, 0, 0) solid 2px;text-decoration:none}
:is(._link_19u64_1:focus-visible, ._link_19u64_1[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._link_19u64_1:hover{text-decoration:none}
._tagSm_19u64_50{max-width:100%;font-weight:var(--chakra-fontWeights-medium);outline-offset:2px;--tag-bg:var(--badge-bg);--tag-shadow:var(--badge-shadow);background:var(--tag-bg);box-shadow:var(--tag-shadow);border-radius:var(--chakra-radii-md);min-height:var(--tag-min-height);min-width:var(--tag-min-width);line-height:1.2;font-size:var(--tag-font-size);--tag-min-height:var(--chakra-sizes-5);--tag-min-width:var(--chakra-sizes-5);--tag-font-size:var(--chakra-fontSizes-xs);--tag-padding-inline:var(--chakra-space-2);color:var(--text-accent-second-light);border:1px solid var(--colour-white-a30);vertical-align:middle;outline:rgba(0, 0, 0, 0) solid 2px;align-items:center;padding-inline-start:var(--tag-padding-inline);padding-inline-end:var(--tag-padding-inline);transition:0.2s ease-in-out;display:inline-flex}
:is(._tagSm_19u64_50:focus-visible, ._tagSm_19u64_50[data-focus-visible]){--tag-shadow:var(--chakra-shadows-outline)}
._tagSm_19u64_50:hover{background:var(--chakra-colors-whiteAlpha-100);border:1px solid var(--border-purple-light)}
._wrapper_1tafp_1{color:inherit;align-items:center;text-decoration:none;display:inline-flex}
._wrapper_1tafp_1{padding-left:0.25rem}
._root_l8p4e_1{align-items:center;display:inline-flex;position:relative}
._wrapper_lg2d8_47{display:inline-block}
:root{--font-family-jura:Jura, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"}
._outer_1jhaa_48{flex-direction:column;align-items:flex-start;gap:1rem;display:flex}
@media (min-width:768px){
._outer_1jhaa_48{flex-direction:row;align-items:center}
}
._prevNextGroup_1jhaa_62{align-items:center;gap:8px;display:flex}
._pagesContainer_1jhaa_68{align-items:center;gap:var(--page-gap,8px);scrollbar-width:none;max-width:100vw;display:flex;overflow:auto hidden}
._pagesContainer_1jhaa_68::-webkit-scrollbar{display:none}
._navButton_1jhaa_84{width:28px;min-width:28px;height:28px;min-height:28px;color:var(--colour-white-a90);cursor:pointer;background:0px 0px;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;border-radius:9999px;justify-content:center;align-items:center;transition:background-color 0.2s, opacity 0.2s;display:inline-flex}
._navButton_1jhaa_84:hover{background:rgba(161, 161, 161, 0.15)}
._navButton_1jhaa_84:disabled{opacity:0.4;cursor:not-allowed}
._pageButton_1jhaa_112{font-family:var(--font-family-jura);color:var(--colour-white-a90);cursor:pointer;background:0px 0px;border-width:medium;border-style:none;border-color:currentcolor;border-image:none;border-radius:16px;padding:2px 8px;line-height:1.6;transition:background 0.2s, color 0.2s}
._pageButton_1jhaa_112:hover{background:rgba(161, 161, 161, 0.2)}
._pageButtonActive_1jhaa_130{background:rgba(161, 161, 161, 0.47)}
@media (max-width:768px){
._pagesContainer_1jhaa_68{gap:var(--page-gap,6px);max-width:100%}
._pageButton_1jhaa_112{padding:2px 6px}
}
@media (prefers-reduced-motion:reduce){
._pageButton_1jhaa_112{transition:none}
}
.Btn2-purple{background:linear-gradient(180deg, var(--colour-white-a10) 0%, var(--colour-white-a05) 50%, var(--colour-black-a05) 100%);border-bottom-color:var(--border-secondary);width:auto;min-width:fit-content;height:auto;min-height:32px;box-shadow:0 2px 8px var(--colour-black-a20), 0 1px 2px var(--colour-black-a15), inset 0 1px 1px var(--colour-white-a15), inset 0 -1px 1px var(--colour-black-a05);color:var(--text-primary);text-shadow:0 1px 2px var(--colour-black-a40);cursor:default;white-space:nowrap;border-radius:16px;justify-content:center;align-items:center;padding:0px 14px;display:flex;position:relative;overflow:visible}
@media (max-width:768px){
.Btn2-purple{border-radius:14px;min-height:28px;padding:0px 11px}
}
@media (max-width:480px){
.Btn2-purple{border-radius:12px;min-height:26px;padding:0px 9px}
}
.Btn2-purple > *{z-index:1;position:relative}
.Btn2-purple::before{display:none}
.Btn2-purple:hover{color:var(--colour-white-a80)}
.pp-pg-total{flex-wrap:nowrap}
.pp-pg-total-count{flex-shrink:0;font-weight:600}
@media (max-width:768px){
.pp-pg-total-count{font-size:13px}
}
@media (max-width:480px){
.pp-pg-total-count{font-size:12px}
}
.pp-pg-total-text{text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0px;overflow:hidden}
@media (max-width:768px){
.pp-pg-total-text{font-size:13px}
}
@media (max-width:480px){
.pp-pg-total-text{font-size:12px}
}
._container_xsmp2_57{align-items:center;gap:var(--chakra-space-1);font-family:Jura;font-size:16px;display:flex}
._item_xsmp2_67{align-items:center;gap:var(--chakra-space-1);display:flex}
._searchInput_11rk0_1{color:var(--text-accent-second);background:0px 0px;font:1em / 1.5 Hind, sans-serif;transition:0.3s}
._searchInput_11rk0_1:hover,._searchInput_11rk0_1:focus{border:1px solid var(--border-purple-light);box-shadow:0 0 0 1px var(--border-purple-light);outline:none}
._input_11rk0_18{width:100%;height:var(--input-height);font-size:var(--input-font-size);border-radius:var(--input-border-radius);outline-offset:2px;appearance:none;min-width:0px;transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);--input-font-size:var(--chakra-fontSizes-md);--input-padding:var(--chakra-space-4);--input-border-radius:var(--chakra-radii-md);--input-height:var(--chakra-sizes-10);border-width:1px;border-style:solid;border-image:none;border-color:inherit;background:inherit;color:var(--chakra-colors-white);max-width:var(--chakra-sizes-full);outline:rgba(0, 0, 0, 0) solid 2px;padding-inline-start:var(--input-padding);padding-inline-end:var(--input-padding);position:relative}
._input_11rk0_18:disabled{opacity:0.4;cursor:not-allowed}
._input_11rk0_18:hover{border-color:var(--chakra-colors-whiteAlpha-400)}
:is(._input_11rk0_18:focus-visible, ._input_11rk0_18[data-focus-visible]){z-index:1;border-color:rgb(99, 179, 237);box-shadow:rgb(99, 179, 237) 0px 0px 0px 1px}
._groupMd_12bsb_14{isolation:isolate;--input-font-size:var(--chakra-fontSizes-md);--input-padding:var(--chakra-space-4);--input-border-radius:var(--chakra-radii-md);--input-height:var(--chakra-sizes-10);width:100%;display:flex;position:relative}
._notificationItem_di476_2{border-bottom:1px solid var(--border-tertiary);flex-direction:row;justify-content:space-between;align-items:flex-start;width:100%;padding:0px;transition:background-color 0.15s;display:flex;position:relative}
._notificationItem_di476_2:hover{background:var(--colour-white-a02)}
._notificationItem_di476_2:first-child{margin-top:0px}
._avatarSection_di476_42{justify-content:center;align-items:center;min-width:68px;padding:0.75rem 0.6rem;display:flex;position:relative}
._avatarContainer_di476_51{justify-content:center;align-items:center;transition:transform 0.15s;display:flex;position:relative}
._characterAvatar_di476_67{object-fit:cover;width:48px;height:max-content;box-shadow:0 1px 0 var(--colour-white-a20) inset, 0 -1px 0 var(--colour-black-a20) inset, 0 3px 10px var(--colour-black-a40), 0 0 0 2px var(--colour-white-a08);border-top-color:var(--border-primary);border-radius:14px;transition:0.2s cubic-bezier(0.34, 1.56, 0.64, 1)}
._notificationItem_di476_2:hover ._characterAvatar_di476_67{box-shadow:0 4px 16px var(--colour-purple-500-a30), 0 0 0 2px var(--colour-purple-500-a20);transform:scale(1.05)}
._contentWrapper_di476_115{cursor:pointer;border-radius:0px;flex-grow:1;align-items:flex-start;gap:0.7rem;width:100%;padding:0.85rem 0.9rem;transition:background-color 0.15s;display:flex;position:relative}
._contentWrapper_di476_115:hover{background:var(--colour-white-a02)}
._content_di476_115{flex-direction:column;flex:1 1 0%;gap:0.3rem;min-width:0px;display:flex;position:relative}
._subject_di476_146{color:var(--colour-white);word-break:break-word;letter-spacing:-0.01em;font-size:0.9rem;font-weight:600;line-height:1.45}
._highlightCharacter_di476_164{color:var(--colour-blue-300);font-weight:600}
._highlightCharacterBody_di476_174{color:rgba(139, 195, 255, 0.85);font-weight:500}
._body_di476_179{color:var(--colour-white-a80);-webkit-line-clamp:3;word-break:break-word;letter-spacing:0.01em;-webkit-box-orient:vertical;font-size:0.85rem;line-height:1.5;display:-webkit-box;overflow:hidden}
._timestamp_di476_193{color:var(--colour-white-a60);font-size:0.75rem;font-weight:500}
._archiveSection_di476_200{z-index:1;opacity:0;justify-content:flex-end;align-items:center;padding:0.6rem 0.5rem;transition:opacity 0.15s;display:flex;position:absolute;top:0px;right:0px}
._notificationItem_di476_2:hover ._archiveSection_di476_200{opacity:1}
._archiveButton_di476_217{background:linear-gradient(180deg, var(--colour-white-a10) 0%, var(--colour-black-a40) 100%);border-top-color:var(--colour-white-a20);color:var(--colour-white-a70);cursor:pointer;backdrop-filter:blur(12px);box-shadow:0 1px 0 var(--colour-white-a15) inset, 0 3px 10px var(--colour-black-a40);border-radius:12px;justify-content:center;align-items:center;padding:0.42rem;font-size:0.82rem;transition:0.2s cubic-bezier(0.34, 1.56, 0.64, 1);display:flex}
._archiveButton_di476_217:hover{background:linear-gradient(180deg, var(--colour-purple-500-a30) 0%, var(--colour-purple-500-a20) 100%);color:var(--colour-purple-200);box-shadow:0 1px 0 var(--colour-white-a25) inset, 0 4px 14px var(--colour-purple-500-a50), 0 0 18px var(--colour-purple-500-a20);transform:scale(1.08)}
@media (max-width:480px){
._notificationItem_di476_2{padding:0px}
._avatarSection_di476_42{min-width:58px;padding:0.65rem 0.5rem}
._characterAvatar_di476_67{border-radius:5px;width:42px;height:max-content}
._contentWrapper_di476_115{gap:0.6rem;padding:0.7rem 0.75rem}
._subject_di476_146{font-size:0.85rem;line-height:1.4}
._body_di476_179{-webkit-line-clamp:2;font-size:0.8rem;line-height:1.45}
._timestamp_di476_193{font-size:0.7rem}
._archiveSection_di476_200{padding:0.45rem 0.35rem}
._archiveButton_di476_217{padding:0.35rem;font-size:0.75rem}
}
@media (prefers-reduced-motion:reduce){
._notificationItem_di476_2,._archiveButton_di476_217,._avatarContainer_di476_51{transition:none}
}
._contentWrapper_di476_115:focus-visible{outline:2px solid var(--colour-blue-400);outline-offset:1px;border-radius:6px}
._archiveButton_di476_217:focus-visible{outline:1px solid var(--colour-white-a40);outline-offset:1px}
/* варианты Janitor+ (Customize profile), из страницы, сохранённой 23.12.2026 */
._backgroundImage_1woac_27 { background-image: var(--pp-page-bg-image); width: 100vw; height: 100vh; opacity: var(--pp-page-bg-opacity); --chakra-blur: blur(var(--pp-page-bg-blur)); --chakra-brightness: var(--chakra-empty, ); --chakra-contrast: var(--chakra-empty, ); --chakra-grayscale: var(--chakra-empty, ); --chakra-hue-rotate: var(--chakra-empty, ); --chakra-invert: var(--chakra-empty, ); --chakra-saturate: var(--chakra-empty, ); --chakra-sepia: var(--chakra-empty, ); --chakra-drop-shadow: var(--chakra-empty, ); filter: var(--chakra-blur) var(--chakra-brightness) var(--chakra-contrast) var(--chakra-grayscale) var(--chakra-hue-rotate) var(--chakra-invert) var(--chakra-saturate) var(--chakra-sepia) var(--chakra-drop-shadow); background-position: 50% center; background-size: cover; position: fixed; top: 0px; left: 0px; }
._cardCustom_107xt_36 { text-align: left; width: auto; min-width: var(--chakra-sizes-full); max-width: var(--chakra-sizes-full); padding: var(--chakra-space-3); background: var(--pp-card-bg); align-items: start; gap: var(--chakra-space-4); border-radius: 10px; flex-direction: column; height: fit-content; display: flex; position: relative; }
._cardCustom_107xt_36:hover, ._cardCustom_107xt_36[data-hover] { box-shadow: var(--chakra-shadows-dark-lg); }
@media screen and (min-width: 48em) {._cardCustom_107xt_36 { min-width: 36rem; max-width: 40rem; }}
._titleCustom_4wbmy_506 { font-family: var(--chakra-fonts-heading); font-weight: var(--chakra-fontWeights-bold); font-size: var(--chakra-fontSizes-2xl); color: var(--pp-text-color); white-space: nowrap; text-overflow: ellipsis; flex-shrink: 1; min-width: 0px; line-height: 1.33; overflow: hidden; }
@media screen and (min-width: 42rem) {._titleCustom_4wbmy_506 { font-size: var(--chakra-fontSizes-3xl); line-height: 1.2; }}
._followersCustom_4wbmy_526 { font-size: var(--chakra-fontSizes-md); color: var(--pp-text-color); font-family: Jura; font-weight: var(--chakra-fontWeights-bold); }
._memberSinceCustom_4wbmy_534 { font-size: var(--chakra-fontSizes-sm); color: var(--pp-text-color); font-family: Jura; font-weight: var(--chakra-fontWeights-bold); }
._aboutFormCustom_4wbmy_542 { width: 100%; color: var(--pp-text-color); position: relative; }
._actionsCustom_4wbmy_548 { width: var(--chakra-sizes-full); color: var(--pp-text-color); }
._tintCustom_4bjuh_40 { width: var(--chakra-sizes-full); height: var(--chakra-sizes-full); pointer-events: none; background: var(--pp-card-tint); border-radius: 8px; position: absolute; top: 0px; left: 0px; overflow: hidden; }
._sheenCustom_4bjuh_52 { width: var(--chakra-sizes-full); height: var(--chakra-sizes-full); pointer-events: none; background: var(--pp-card-sheen); border-radius: 8px; position: absolute; top: 0px; left: 0px; overflow: hidden; }
/* окно уведомлений, оттуда же */
._notificationsPopover_ubrhm_80 { background: var(--bg-primary); border-top-color: var(--border-color); border-left-color: var(--border-primary); width: 380px; max-width: 90vw; box-shadow: 0 1px 0 0 var(--colour-white-a15) inset, 0 2px 8px var(--colour-white-a08) inset, 0 8px 32px var(--colour-grey-950-a60), 0 20px 60px var(--colour-black-a40); z-index: 9999; border-radius: 28px; animation: 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) 0s 1 normal none running _slideIn_ubrhm_1; position: absolute; top: calc(100% + 8px); right: 0px; overflow: hidden; }
._notificationsPopover_ubrhm_80::before { content: ""; background: linear-gradient(180deg, var(--colour-white-a08) 0%, transparent 100%); pointer-events: none; border-radius: 28px 28px 0px 0px; height: 50%; position: absolute; top: 0px; left: 0px; right: 0px; }
._popoverHeader_ubrhm_131 { border-bottom: 1px solid var(--colour-black-a30); background: linear-gradient(180deg, var(--colour-white-a05) 0%, var(--colour-white-a02) 100%); box-shadow: 0 1px 0 var(--colour-white-a08), 0 2px 4px var(--colour-black-a10); justify-content: space-between; align-items: center; padding: 0.85rem 1.2rem; display: flex; position: relative; }
._popoverTitle_ubrhm_148 { color: var(--colour-white-a90); letter-spacing: -0.015em; margin: 0px; font-size: 0.9rem; font-weight: 600; }
._headerActions_ubrhm_156 { align-items: center; gap: 2px; display: flex; }
._markAllReadButton_ubrhm_162, ._closeButton_ubrhm_163 { background: linear-gradient(180deg, var(--colour-white-a08) 0%, var(--colour-white-a02) 100%); border-top-color: var(--border-color); border-left-color: var(--border-primary); color: var(--colour-white-a70); cursor: pointer; width: 28px; height: 28px; box-shadow: 0 1px 0 var(--colour-white-a10) inset, 0 2px 6px var(--colour-black-a30); border-radius: 14px; justify-content: center; align-items: center; padding: 0.35rem; font-size: 1.1rem; transition: 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); display: flex; }
._closeButton_ubrhm_163:hover { background: linear-gradient(180deg, var(--colour-white-a15) 0%, var(--colour-white-a08) 100%); color: var(--colour-white-a95); box-shadow: 0 1px 0 var(--colour-white-a15) inset, 0 3px 10px var(--colour-black-a30), 0 0 12px var(--colour-white-a10); transform: scale(1.05); }
._markAllReadButton_ubrhm_162:hover { background: linear-gradient(180deg, var(--colour-green-500-a30) 0%, var(--colour-green-500-a10) 100%); color: var(--text-success); box-shadow: 0 1px 0 var(--colour-white-a20) inset, 0 3px 12px var(--colour-green-500-a30), 0 0 16px var(--colour-green-500-a30); transform: scale(1.05); }
._viewAllLink_ubrhm_216 { color: var(--colour-white-a70); border-bottom: 1px solid var(--colour-black-a30); background: var(--colour-white-a02); padding: 0.5rem 1.2rem; font-size: 0.8rem; text-decoration: none; transition: 0.2s; display: block; }
._viewAllLink_ubrhm_216:hover { color: var(--colour-white-a95); background: var(--colour-white-a05); }
._notificationsList_ubrhm_233 { max-height: 450px; padding: 0px; overflow-y: auto; }
._notificationsList_ubrhm_233::-webkit-scrollbar { width: 5px; }
._notificationsList_ubrhm_233::-webkit-scrollbar-track { background: var(--colour-white-a02); }
._notificationsList_ubrhm_233::-webkit-scrollbar-thumb { background: var(--colour-white-a15); border-radius: 3px; }
._notificationsList_ubrhm_233::-webkit-scrollbar-thumb:hover { background: var(--colour-white-a25); }
@media (max-width: 768px) {._notificationsPopover_ubrhm_80 { z-index: 10000; width: auto; max-width: none; position: fixed; left: 1rem; right: 1rem; transform: none; }}
@media (max-width: 480px) {._notificationsPopover_ubrhm_80 { z-index: 10000; width: auto; max-width: none; position: fixed; left: 0.5rem; right: 0.5rem; transform: none; }}
._closeButton_ubrhm_163:focus-visible { outline: 1px solid var(--colour-white-a50); outline-offset: 1px; }
._deleteAllButton_ubrhm_635 { background: linear-gradient(180deg, var(--colour-white-a08) 0%, var(--colour-white-a02) 100%); border-top-color: var(--border-color); border-left-color: var(--border-primary); color: var(--colour-white-a70); cursor: pointer; width: 28px; height: 28px; box-shadow: 0 1px 0 var(--colour-white-a10) inset, 0 2px 6px var(--colour-black-a30); border-radius: 14px; justify-content: center; align-items: center; padding: 0.35rem; font-size: 1.1rem; transition: 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); display: flex; }
._deleteAllButton_ubrhm_635:hover { background: linear-gradient(180deg, var(--colour-red-500-a30) 0%, var(--colour-red-500-a30) 100%); color: var(--text-error-light); box-shadow: 0 1px 0 var(--colour-white-a20) inset, 0 3px 12px var(--colour-red-500-a50), 0 0 16px var(--colour-red-500-a30); transform: scale(1.05); }
._unreadIndicator_di476_23 { background: linear-gradient(180deg, var(--colour-pink-500) 0%, var(--colour-pink-500) 50%, var(--scripts-theme-wine-light) 100%); width: 3px; height: 100%; box-shadow: 0 0 8px var(--colour-pink-500-a50), 0 0 16px var(--colour-pink-500-a30); border-radius: 0px 2px 2px 0px; position: absolute; top: 0px; left: 0px; }
._userAvatar_di476_82 { object-fit: cover; width: 30px; height: 30px; box-shadow: 0 1px 0 var(--colour-white-a25) inset, 0 -1px 0 var(--colour-black-a20) inset, 0 4px 14px var(--colour-black-a50), 0 0 0 2px var(--colour-white-a10); border-top-color: var(--border-color); border-radius: 12px; transition: 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); position: absolute; bottom: -12px; right: -3px; }
._notificationItem_di476_2:hover ._userAvatar_di476_82 { box-shadow: 0 4px 18px var(--colour-pink-500-a40), 0 0 0 2px #f886f459; transform: scale(1.08); }
._contentWrapperUnread_di476_132 { background: var(--bg-primary); padding-left: 1.1rem; }
._subjectUnread_di476_155 { font-weight: 650; }
._highlightUsername_di476_159 { color: var(--text-accent); font-weight: 700; }
._highlightUsernameBody_di476_169 { color: var(--colour-pink-500); font-weight: 600; }
@media (max-width: 480px) {._userAvatar_di476_82 { width: 26px; height: 26px; bottom: -20px; right: -2px; }._contentWrapperUnread_di476_132 { padding-left: 0.95rem; }}
._moderationNotification_di476_333 { background: var(--bg-primary); border-left: 3px solid var(--colour-red-500-a50); }
._moderationNotification_di476_333:hover { background: var(--bg-primary); }
._moderationIndicator_di476_342 { background: linear-gradient(180deg, var(--colour-red-400) 0%, var(--colour-red-500) 50%, var(--colour-red-600) 100%); width: 3px; height: 100%; box-shadow: 0 0 8px var(--colour-red-500-a50), 0 0 16px var(--colour-red-500-a30); border-radius: 0px 2px 2px 0px; position: absolute; top: 0px; left: 0px; }
._moderationSubject_di476_360 { color: var(--text-error-light); }
._moderationBody_di476_364 { color: var(--colour-white-a90); font-weight: 500; }
._moderationNotes_di476_369 { background: var(--colour-red-500-a30); border-left: 2px solid var(--color-error-primary); color: var(--colour-white-a90); border-radius: 4px; margin-top: 0.5rem; padding: 0.5rem; font-size: 0.8rem; line-height: 1.5; }
._moderationNotes_di476_369 strong { color: var(--text-error-light); font-weight: 600; }
._verificationNotification_di476_385 { background: var(--bg-primary); border-left: 3px solid rgba(34, 197, 94, 0.6); }
._verificationNotification_di476_385:hover { background: var(--bg-primary); }
._verificationIndicator_di476_394 { background: linear-gradient(180deg, var(--scripts-theme-mint-light) 0%, var(--scripts-theme-forest-light) 50%, var(--colour-green-500) 100%); width: 3px; height: 100%; box-shadow: 0 0 8px #22c55e99, 0 0 16px var(--colour-green-500-a30); border-radius: 0px 2px 2px 0px; position: absolute; top: 0px; left: 0px; }
._verificationSubject_di476_412 { color: var(--text-success); }
._verificationBody_di476_416 { color: var(--colour-white-a90); font-weight: 500; }
._announcementNotification_di476_422 { background: var(--bg-primary); border-left: 3px solid var(--colour-blurple-500-a40); }
._announcementNotification_di476_422:hover { background: var(--bg-primary); }
._announcementIndicator_di476_431 { background: linear-gradient(180deg, var(--colour-blue-400) 0%, var(--colour-blurple-400) 50%, var(--colour-blurple-500) 100%); width: 3px; height: 100%; box-shadow: 0 0 8px var(--colour-blurple-500-a40), 0 0 16px var(--colour-blurple-500-a40); border-radius: 0px 2px 2px 0px; position: absolute; top: 0px; left: 0px; }
._announcementSubject_di476_449 { color: var(--text-info); }
._announcementBody_di476_453 { color: var(--colour-white-a90); font-weight: 500; }

:root{--chakra-fontSizes-4xl:2.25rem;--chakra-fontSizes-xl:1.25rem;--color-error-primary:var(--colour-red-500);--colour-black-a50:#00000080;--colour-blurple-400:#667eea;--colour-blurple-500:#5865f2;--colour-blurple-500-a40:#5865f266;--colour-green-500:#38a169;--colour-green-500-a10:#38a1691a;--colour-green-500-a30:#38a1694d;--colour-green-lime:#37ff00;--colour-grey-950-a60:#12121299;--colour-pink-500-a30:#f786f44d;--colour-pink-500-a40:#f786f466;--colour-pink-500-a50:#f786f480;--colour-purple-badge:#8400ff;--colour-purple-vivid:#a0f;--colour-red-500-a30:#ef44444d;--colour-white-a95:#fffffff2;--scripts-theme-forest-light:#22c55e;--scripts-theme-mint-light:#4ade80;--scripts-theme-wine-light:#a855f7;--text-accent:var(--colour-pink-500);--text-error-light:var(--colour-red-400);--text-info:var(--colour-blue-400);--text-success:var(--colour-green-500)}
/* Со страниц @SEPHA и @yourhighness08 (24.12.2026): метки всех цветов, праздничные карточки, эффект фона, листалка */
:where(._alignedImages_1d653_47 :is(p, h1, h2, h3, h4, h5, h6):is([style*="text-align: center"], [style*="text-align:center"])) > img{margin-left: auto; margin-right: auto;}
:where(._alignedImages_1d653_47 :is(p, h1, h2, h3, h4, h5, h6):is([style*="text-align: right"], [style*="text-align:right"])) > img{margin-left: auto;}
._headingLg_ngro7_15{font-family: var(--chakra-fonts-heading); font-weight: var(--chakra-fontWeights-bold); font-size: var(--chakra-fontSizes-2xl); line-height: 1.33;}
@media screen and (min-width: 42rem){._headingLg_ngro7_15{font-size: var(--chakra-fontSizes-3xl); line-height: 1.2;}}
._headingMd_ngro7_29{font-family: var(--chakra-fonts-heading); font-weight: var(--chakra-fontWeights-bold); font-size: var(--chakra-fontSizes-xl); line-height: 1.2;}
._effect_4bjuh_13{object-fit: cover; width: var(--chakra-sizes-full); height: var(--chakra-sizes-full); pointer-events: none; border-radius: 8px; position: absolute;}
.dark .react-select__indicator-separator, .colored .react-select__indicator-separator, .transparent .react-select__indicator-separator, .react-select__menu-portal .react-select__indicator-separator{background-color: rgb(74, 74, 74);}
._wrapperHolidays2025_1lzk6_33{gap: var(--chakra-space-2); background: rgba(12, 11, 11, 0.84); border-radius: 8px; flex-direction: column; min-width: 160px; display: flex; position: relative;}
._wrapperHolidays2025_1lzk6_33:hover, ._wrapperHolidays2025_1lzk6_33[data-hover]{box-shadow: rgba(47, 83, 128, 0.15) 0px 8px 24px, rgba(47, 83, 128, 0.1) 0px 4px 8px, rgba(255, 255, 255, 0.3) 0px 0px 0px 1px;}
._wrapperValentines_1lzk6_66{gap: var(--chakra-space-2); background: rgba(12, 11, 11, 0.84); border-radius: 8px; flex-direction: column; min-width: 160px; display: flex; position: relative;}
._wrapperValentines_1lzk6_66:hover, ._wrapperValentines_1lzk6_66[data-hover]{box-shadow: rgba(160, 40, 70, 0.35) 0px 6px 20px, rgba(200, 80, 120, 0.2) 0px 0px 0px 1px;}
._wrapperHalloween_1lzk6_113, ._wrapperDefault_1lzk6_114{gap: var(--chakra-space-2); background: rgba(12, 11, 11, 0.84); border-radius: 8px; flex-direction: column; min-width: 160px; display: flex; position: relative;}
._wrapperHalloween_1lzk6_113:hover, ._wrapperHalloween_1lzk6_113[data-hover], ._wrapperDefault_1lzk6_114:hover, ._wrapperDefault_1lzk6_114[data-hover]{box-shadow: var(--chakra-shadows-dark-lg);}
._overlayHolidays2025_1lzk6_148{width: var(--chakra-sizes-full); height: var(--chakra-sizes-full); pointer-events: none; background: linear-gradient(165deg, rgba(240, 245, 252, 0.2) 0%, rgba(235, 242, 250, 0.15) 25%, rgba(248, 250, 255, 0.18) 50%, rgba(230, 238, 250, 0.12) 100%); border-radius: 8px; position: absolute; overflow: hidden;}
._overlayValentines_1lzk6_181{width: var(--chakra-sizes-full); height: var(--chakra-sizes-full); pointer-events: none; background: linear-gradient(145deg, rgba(160, 30, 70, 0.35) 0%, rgba(130, 25, 60, 0.4) 30%, rgba(100, 15, 50, 0.45) 60%, rgba(60, 8, 35, 0.5) 100%); border-radius: 8px; position: absolute; overflow: hidden;}
._overlayHalloween_1lzk6_229{width: var(--chakra-sizes-full); height: var(--chakra-sizes-full); pointer-events: none; background: linear-gradient(141deg, rgba(192, 192, 192, 0.12) 12.3558%, rgba(128, 128, 128, 0.22) 36.8364%, rgba(32, 32, 32, 0.46) 80.13%, rgba(64, 64, 64, 0.22) 100%); border-radius: 8px; position: absolute; overflow: hidden;}
._tokensSpringFever_1lzk6_384, ._tokensHolidays2025_1lzk6_385{background: var(--chakra-colors-transparent); color: rgb(255, 255, 255); letter-spacing: 0.3px; opacity: 0.8; font-family: Inter, -apple-system, sans-serif; font-size: 0.5rem; line-height: 1;}
@media screen and (min-width: 30em){._tokensSpringFever_1lzk6_384, ._tokensHolidays2025_1lzk6_385{letter-spacing: 0.5px; font-size: 0.6rem;}}
@media screen and (min-width: 42rem){._tokensSpringFever_1lzk6_384, ._tokensHolidays2025_1lzk6_385{letter-spacing: 0.5px; font-size: 0.7rem;}}
._tokensValentines_1lzk6_437{background: var(--chakra-colors-transparent); color: rgba(255, 200, 215, 0.85); letter-spacing: 0.3px; opacity: 0.8; text-shadow: rgba(0, 0, 0, 0.25) 0px 1px 3px; font-family: Inter, sans-serif; font-size: 0.5rem; line-height: 1;}
@media screen and (min-width: 30em){._tokensValentines_1lzk6_437{letter-spacing: 0.5px; font-size: 0.6rem;}}
@media screen and (min-width: 42rem){._tokensValentines_1lzk6_437{letter-spacing: 0.5px; font-size: 0.7rem;}}
._tokensHalloween_1lzk6_512{background: var(--chakra-colors-transparent); letter-spacing: 0.3px; opacity: 0.8; font-family: "Share Tech Mono", monospace; font-size: 0.5rem; line-height: 1;}
@media screen and (min-width: 30em){._tokensHalloween_1lzk6_512{letter-spacing: 0.5px; font-size: 0.6rem;}}
@media screen and (min-width: 42rem){._tokensHalloween_1lzk6_512{letter-spacing: 0.5px; font-size: 0.7rem;}}
._nameHolidays2025_1lzk6_573{font-family: Besley, Baskerville, Georgia, Cambria, "Times New Roman", Times, serif; font-size: 14px; font-weight: var(--chakra-fontWeights-bold); color: rgb(240, 245, 252); text-overflow: ellipsis; white-space: nowrap; letter-spacing: 0.02em; text-shadow: rgba(47, 83, 128, 0.1) 0px 1px 2px; align-items: center; overflow: hidden;}
._nameValentines_1lzk6_600{font-family: Fraunces, serif; font-size: 15px; font-weight: var(--chakra-fontWeights-bold); color: rgb(255, 122, 162); text-overflow: ellipsis; white-space: nowrap; letter-spacing: 0.03em; text-shadow: rgba(255, 120, 160, 0.4) 0px 0px 8px, rgba(0, 0, 0, 0.3) 0px 1px 2px; align-items: center; overflow: hidden;}
._nameHalloween_1lzk6_640{font-weight: var(--chakra-fontWeights-bold); color: rgb(255, 140, 0); text-overflow: ellipsis; white-space: nowrap; align-items: center; overflow: hidden;}
._creatorLinkHolidays2025_1lzk6_695{transition-property: var(--chakra-transition-property-common); transition-duration: var(--chakra-transition-duration-fast); transition-timing-function: var(--chakra-transition-easing-ease-out); cursor: pointer; outline-offset: 2px; color: rgb(240, 245, 252); font-size: var(--chakra-fontSizes-sm); font-weight: var(--chakra-fontWeights-bold); letter-spacing: 0.02em; text-shadow: rgba(47, 83, 128, 0.1) 0px 1px 2px; opacity: 1; outline: 2px solid rgba(0, 0, 0, 0); align-items: center; padding-inline-start: var(--chakra-space-2); padding-inline-end: var(--chakra-space-2); font-family: Besley, Baskerville, Georgia, Cambria, "Times New Roman", Times, serif; text-decoration: none; display: inline-flex; overflow: hidden;}
:is(._creatorLinkHolidays2025_1lzk6_695:focus-visible, ._creatorLinkHolidays2025_1lzk6_695[data-focus-visible]){box-shadow: var(--chakra-shadows-outline);}
._creatorLinkHolidays2025_1lzk6_695:hover, ._creatorLinkHolidays2025_1lzk6_695[data-hover]{opacity: 1; text-shadow: rgba(47, 83, 128, 0.15) 0px 1px 2px;}
._creatorLinkValentines_1lzk6_764{transition-property: var(--chakra-transition-property-common); transition-duration: var(--chakra-transition-duration-fast); transition-timing-function: var(--chakra-transition-easing-ease-out); cursor: pointer; outline-offset: 2px; color: rgb(255, 122, 162); font-size: var(--chakra-fontSizes-sm); font-weight: var(--chakra-fontWeights-bold); letter-spacing: 0.03em; text-shadow: rgba(255, 120, 160, 0.4) 0px 0px 8px, rgba(0, 0, 0, 0.3) 0px 1px 2px; opacity: 0.95; outline: 2px solid rgba(0, 0, 0, 0); align-items: center; padding-inline-start: var(--chakra-space-2); padding-inline-end: var(--chakra-space-2); font-family: Fraunces, serif; text-decoration: none; display: inline-flex; overflow: hidden;}
:is(._creatorLinkValentines_1lzk6_764:focus-visible, ._creatorLinkValentines_1lzk6_764[data-focus-visible]){box-shadow: var(--chakra-shadows-outline);}
._creatorLinkValentines_1lzk6_764:hover, ._creatorLinkValentines_1lzk6_764[data-hover]{opacity: 1; text-shadow: rgba(200, 80, 120, 0.35) 0px 1px 6px;}
._creatorLinkHalloween_1lzk6_865{transition-property: var(--chakra-transition-property-common); transition-duration: var(--chakra-transition-duration-fast); transition-timing-function: var(--chakra-transition-easing-ease-out); cursor: pointer; outline-offset: 2px; color: rgb(255, 140, 0); font-size: var(--chakra-fontSizes-xs); font-weight: var(--chakra-fontWeights-bold); outline: 2px solid rgba(0, 0, 0, 0); align-items: center; padding-inline-start: var(--chakra-space-2); padding-inline-end: var(--chakra-space-2); font-family: inherit; text-decoration: none; display: inline-flex; overflow: hidden;}
._creatorLinkHalloween_1lzk6_865:hover, ._creatorLinkHalloween_1lzk6_865[data-hover]{text-decoration: underline;}
:is(._creatorLinkHalloween_1lzk6_865:focus-visible, ._creatorLinkHalloween_1lzk6_865[data-focus-visible]){box-shadow: var(--chakra-shadows-outline);}
._starLineHolidays2025_1lzk6_935{width: 80%; margin-top: var(--chakra-space-3); margin-bottom: var(--chakra-space-3); border-top: 1px solid rgba(200, 210, 230, 0.4); position: relative;}
._starLineValentines_1lzk6_951{width: 80%; margin-top: var(--chakra-space-3); margin-bottom: var(--chakra-space-3); border-top: 1px solid rgba(200, 100, 130, 0.35); position: relative;}
._starLineHalloween_1lzk6_975{width: 80%; margin-top: var(--chakra-space-3); margin-bottom: var(--chakra-space-3); border-top: 1px solid rgba(128, 128, 128, 0.6); position: relative;}
._starHolidays2025_1lzk6_1001{pointer-events: none; filter: brightness(0) saturate() invert(90%) sepia(10%) saturate(200%) hue-rotate(180deg) brightness(105%); position: absolute; top: -38px; right: -45px;}
._starValentines_1lzk6_1019{pointer-events: none; filter: brightness(0) saturate() invert(55%) sepia(50%) saturate(600%) hue-rotate(310deg) brightness(95%) contrast(95%); position: absolute; top: -38px; right: -45px;}
._starHalloween_1lzk6_1046{pointer-events: none; filter: brightness(0) saturate() invert(66%) sepia(18%) saturate(6120%) hue-rotate(360deg) brightness(103%) contrast(104%); position: absolute; top: -38px; right: -45px;}
._publicChats_1lzk6_1113{align-items: center; gap: var(--chakra-space-0-5); font-size: 13px; font-weight: var(--chakra-fontWeights-bold); color: var(--chakra-colors-white); flex-direction: row; margin-left: 0px; padding-top: 0px; padding-bottom: 0px; padding-right: 0px; font-family: Jura; display: flex;}
._eventBadge_1lzk6_1631{bottom: var(--chakra-space-2); right: var(--chakra-space-2); z-index: 100; position: absolute;}
._holidaysWash_1lzk6_1675{z-index: 0; background: linear-gradient(rgba(240, 245, 252, 0.12) 0%, rgba(230, 238, 250, 0.08) 33%, rgba(245, 248, 255, 0.1) 100%); border-radius: 8px; position: absolute; inset: 0px;}
._holidaysInnerGlow_1lzk6_1691{z-index: 0; pointer-events: none; border-radius: 8px; position: absolute; inset: 0px; box-shadow: rgba(255, 255, 255, 0.3) 0px -0.5em 1em -0.5em inset, rgba(245, 248, 255, 0.4) -0.5em -0.5em 0.5em -0.5em inset;}
._holidaysTopLine_1lzk6_1705{z-index: 2; background: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(255, 255, 255, 0.8) 50%, rgba(0, 0, 0, 0) 100%); border-radius: 8px 8px 0px 0px; height: 1px; position: absolute; top: 0px; left: 10%; right: 10%;}
._holidaysOuterGlow_1lzk6_1721{z-index: -1; pointer-events: none; opacity: 0.4; background: radial-gradient(at 50% 100%, rgba(200, 220, 250, 0.5) 0%, rgba(0, 0, 0, 0) 60%); border-radius: 10px; position: absolute; inset: -2px;}
._valentinesGlow_1lzk6_1806{opacity: 0.2; z-index: 0; background: radial-gradient(70% 40% at 10% 90%, rgba(200, 50, 90, 0.25) 0%, rgba(0, 0, 0, 0) 50%), radial-gradient(50% 30% at 90% 15%, rgba(160, 30, 70, 0.2) 0%, rgba(0, 0, 0, 0) 50%); border-radius: 8px; position: absolute; inset: 0px;}
._valentinesTopGlow_1lzk6_1828{opacity: 0.12; z-index: 0; background: radial-gradient(circle at 50% 0px, rgba(255, 120, 150, 0.15) 0%, rgba(0, 0, 0, 0) 35%); border-radius: 8px; position: absolute; inset: 0px;}
._valentinesTopLine_1lzk6_1844{z-index: 2; background: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(255, 140, 160, 0.4) 50%, rgba(0, 0, 0, 0) 100%); border-radius: 8px 8px 0px 0px; height: 1px; position: absolute; top: 0px; left: 15%; right: 15%;}
._valentinesOuterGlow_1lzk6_1860{z-index: -1; pointer-events: none; opacity: 0.25; background: radial-gradient(at 50% 100%, rgba(200, 80, 120, 0.4) 0%, rgba(0, 0, 0, 0) 55%); border-radius: 9px; position: absolute; inset: -1px;}
._halloweenBadge_1lzk6_1942{bottom: var(--chakra-space-2); right: var(--chakra-space-2); z-index: 2; font-size: 1.2em; position: absolute;}
._mark_ova68_2{padding-left: var(--chakra-space-1); z-index: 2; display: inline-flex; position: relative;}
._dotsButton_1jhaa_134{font-family: var(--font-family-jura); color: var(--colour-white-a90); cursor: pointer; background: 0px 0px; border-width: medium; border-style: none; border-color: currentcolor; border-image: none; border-radius: 16px; padding: 0px 8px; transition: background 0.2s;}
._dotsButton_1jhaa_134:hover{background: rgba(161, 161, 161, 0.2);}

:root{--jn-font-body:"Inter", "Inter Fallback", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif}
/* Окно фильтра, меню Options и вкладка Chats: разметка и классы живого сайта (24.12.2026) */
:root{--chakra-colors-blackAlpha-100:#0000000f;--chakra-colors-blackAlpha-200:#00000014;--chakra-colors-blackAlpha-300:#00000029;--chakra-colors-gray-100:#edf2f7;--chakra-colors-gray-200:#e2e8f0;--chakra-fontSizes-lg:1.125rem;--chakra-shadows-lg:0 10px 15px -3px #0000001a, 0 4px 6px -2px #0000000d;--chakra-sizes-8:2rem;--chakra-sizes-xl:36rem;--chakra-space-7:1.75rem;--chakra-transition-duration-ultra-fast:50ms;--chakra-transition-easing-ease-in:cubic-bezier(.4, 0, 1, 1);--chakra-transition-property-background:background-color, background-image, background-position;--chakra-vh:100vh;--chakra-zIndices-modal:1400;--colour-grey-50:#fafafa;--colour-grey-700:#252629}
._overlay_16du6_9{background: var(--chakra-colors-blackAlpha-300); width: 100vw; height: 100vh; z-index: var(--chakra-zIndices-modal); position: fixed; top: 0px; left: 0px;}
._dialogXlCentered_16du6_114{outline-offset: 2px; border-radius: var(--chakra-radii-md); width: 100%; color: inherit; margin-top: auto; margin-bottom: auto; z-index: var(--chakra-zIndices-modal); --modal-bg: var(--chakra-colors-white); --modal-shadow: var(--chakra-shadows-lg); background: var(--chakra-colors-neutral-600); box-shadow: var(--modal-shadow); max-width: var(--chakra-sizes-xl); font-size: var(--chakra-fontSizes-xl); padding-inline-start: var(--chakra-space-6); padding-inline-end: var(--chakra-space-6); outline: 2px solid rgba(0, 0, 0, 0); flex-direction: column; margin-inline: auto; padding-top: 0px; padding-bottom: 0px; display: flex; position: relative;}
._closeIcon_16du6_484{color: currentcolor; vertical-align: middle; flex-shrink: 0; width: 1em; height: 1em; line-height: 1em; display: inline-block;}
._menuItem_4wbmy_309{color: inherit; user-select: none; text-align: start; outline-offset: 2px; width: 100%; transition-property: var(--chakra-transition-property-background); transition-duration: var(--chakra-transition-duration-ultra-fast); transition-timing-function: var(--chakra-transition-easing-ease-in); background: var(--chakra-colors-neutral-600); font-size: var(--chakra-fontSizes-lg); padding-top: 0px; padding-bottom: 0px; outline: 2px solid rgba(0, 0, 0, 0); flex: 0 0 auto; align-items: center; padding-inline-start: var(--chakra-space-4); padding-inline-end: var(--chakra-space-4); text-decoration: none; display: flex;}
._menuItem_4wbmy_309:focus, ._menuItem_4wbmy_309[data-focus]{--menu-bg: var(--chakra-colors-gray-100);}
._menuItem_4wbmy_309:active, ._menuItem_4wbmy_309[data-active]{--menu-bg: var(--chakra-colors-gray-200);}
._menuItem_4wbmy_309[aria-expanded="true"], ._menuItem_4wbmy_309[data-expanded]{--menu-bg: var(--chakra-colors-gray-100);}
._menuItem_4wbmy_309:disabled, ._menuItem_4wbmy_309[disabled], ._menuItem_4wbmy_309[aria-disabled="true"], ._menuItem_4wbmy_309[data-disabled]{opacity: 0.4; cursor: not-allowed;}
._menuItem_4wbmy_309:hover, ._menuItem_4wbmy_309[data-hover]{background: var(--colour-grey-700);}
._container_fgxac_1{align-items: center; display: flex;}
._container_3343k_1{align-items: flex-start; gap: 0.375rem; margin-bottom: 1.2rem; padding-top: 0.5rem; padding-right: 0px; display: flex;}
@media (max-width: 767px){._container_3343k_1{margin-top: 0.625rem; margin-bottom: 1rem; margin-left: calc(var(--padding-base,1rem) * -1); gap: 0.375rem; margin-right: 0px; padding-top: 0px;}}
._panel_3kdry_8{gap: var(--chakra-space-8); flex-direction: column; display: flex;}
._heading_3kdry_21{font-size: var(--chakra-fontSizes-xl); text-align: left; margin-bottom: var(--chakra-space-4); line-height: 1.2; font-family: var(--jn-font-body); font-weight: 600;}
._modalContainer_1j6tj_138{width: 100vw; height: var(--chakra-vh); overscroll-behavior-y: none; z-index: 3500; justify-content: center; align-items: center; display: flex; position: fixed; top: 0px; left: 0px; overflow: auto;}
._modalHeader_1j6tj_152{padding-inline-start: var(--chakra-space-6); padding-inline-end: var(--chakra-space-6); padding-top: var(--chakra-space-8); padding-bottom: var(--chakra-space-2); font-weight: var(--chakra-fontWeights-semibold); flex: 0 1 0%; font-family: Jura; font-size: x-large;}
._modalClose_1j6tj_164{outline-offset: 2px; width: var(--close-button-size); height: var(--close-button-size); border-radius: var(--chakra-radii-md); transition-property: var(--chakra-transition-property-common); transition-duration: var(--chakra-transition-duration-normal); background: var(--close-button-bg); --close-button-size: var(--chakra-sizes-8); font-size: var(--chakra-fontSizes-xs); top: var(--chakra-space-2); right: var(--chakra-space-3); margin-top: var(--chakra-space-7); margin-right: var(--chakra-space-7); outline: 2px solid rgba(0, 0, 0, 0); flex-shrink: 0; justify-content: center; align-items: center; display: flex; position: absolute;}
._modalClose_1j6tj_164:disabled, ._modalClose_1j6tj_164[disabled], ._modalClose_1j6tj_164[aria-disabled="true"], ._modalClose_1j6tj_164[data-disabled]{opacity: 0.4; cursor: not-allowed; box-shadow: var(--chakra-shadows-none);}
._modalClose_1j6tj_164:hover, ._modalClose_1j6tj_164[data-hover]{--close-button-bg: var(--chakra-colors-blackAlpha-100);}
._modalClose_1j6tj_164:active, ._modalClose_1j6tj_164[data-active]{--close-button-bg: var(--chakra-colors-blackAlpha-200);}
:is(._modalClose_1j6tj_164:focus-visible, ._modalClose_1j6tj_164[data-focus-visible]){box-shadow: var(--chakra-shadows-outline);}
._modalBody_1j6tj_228{padding-inline-start: var(--chakra-space-6); padding-inline-end: var(--chakra-space-6); padding-top: var(--chakra-space-2); padding-bottom: var(--chakra-space-6); flex: 1 1 0%;}
._container_lixs0_1{flex-direction:column;width:100%;max-width:480px;height:100%;margin:0 auto;display:flex;position:relative}
._card_lixs0_11{background:var(--bg-primary);border:1px solid var(--border-secondary);cursor:pointer;border-radius:12px;flex-direction:column;flex:1 1 0%;width:100%;min-height:0;margin:0;padding:14px;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;transition:border-color .18s,transform 80ms,box-shadow .18s;display:flex;position:relative}
._card_lixs0_11:hover{border-color:var(--border-color)}
._title_lixs0_62{color:var(--text-primary);-webkit-line-clamp:2;letter-spacing:-.015em;word-break:break-word;-webkit-box-orient:vertical;margin:0;padding-right:32px;font-size:1.02rem;font-weight:700;line-height:1.2;display:-webkit-box;overflow:hidden}
._charRow_lixs0_78{align-items:center;gap:8px;min-width:0;margin-top:6px;display:flex}
._charAvatar_lixs0_86{box-shadow:inset 0 0 0 1px var(--colour-white-a10);object-fit:cover;border-radius:8px;flex-shrink:0;width:36px;height:36px}
._charLabel_lixs0_106{flex-direction:column;justify-content:center;gap:2px;min-width:0;display:flex}
._charPrefix_lixs0_114{color:var(--colour-white-a40);letter-spacing:.08em;text-transform:uppercase;flex-shrink:0;font-size:.62rem;font-weight:600}
._charName_lixs0_123{color:var(--colour-white-a80);letter-spacing:-.005em;text-overflow:ellipsis;white-space:nowrap;font-size:.85rem;font-weight:600;overflow:hidden}
._description_lixs0_133{color:var(--colour-white-a70);-webkit-line-clamp:3;text-wrap:pretty;word-break:break-word;-webkit-box-orient:vertical;margin:8px 0 0;font-size:.85rem;line-height:1.4;display:-webkit-box;overflow:hidden}
._stats_lixs0_147{color:var(--colour-white-a50);font-variant-numeric:tabular-nums;flex-wrap:nowrap;align-items:center;min-width:0;margin-top:10px;font-size:.72rem;display:flex;overflow:hidden}
._publisher_lixs0_159{color:var(--colour-white-a80);text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;align-items:center;gap:2px;min-width:0;font-size:.74rem;font-weight:600;text-decoration:none;display:inline-flex;overflow:hidden}
._publisherAvatar_lixs0_174{box-shadow:inset 0 0 0 1px var(--colour-white-a10);object-fit:cover;border-radius:50%;flex-shrink:0;width:22px;height:22px;margin-right:5px}
._publisher_lixs0_159:hover{color:var(--text-primary);text-decoration:underline}
._dot_lixs0_189{color:var(--colour-white-a25);flex-shrink:0;margin:0 6px}
._stat_lixs0_55{color:var(--colour-white-a60);white-space:nowrap;flex-shrink:0;align-items:center;gap:3px;display:inline-flex}
._container_17w5h_1{flex-direction:column;gap:1rem;display:flex}
._grid_17w5h_7{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));grid-auto-rows:1fr;gap:1rem;margin:0;display:grid}
._sortTabs_17w5h_22{gap:6px;display:flex}
._sortTab_17w5h_22{border:1px solid var(--border-secondary);color:var(--colour-grey-400);cursor:pointer;letter-spacing:.06em;text-transform:uppercase;background:0 0;border-radius:6px;padding:5px 12px;font-size:.72rem;font-weight:700;transition:color .15s,background .15s,border-color .15s}
._sortTab_17w5h_22:hover{background:var(--colour-white-a05);color:var(--colour-grey-50)}
._sortTabActive_17w5h_49{background:var(--colour-purple-500-a20);border-color:var(--colour-purple-500-a30);color:var(--colour-purple-200)}
@media (max-width:1200px){._grid_17w5h_7{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}}
@media (max-width:768px){._grid_17w5h_7{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}}
@media (max-width:480px){._grid_17w5h_7{grid-template-columns:1fr;gap:.75rem}}
/* Праздничные карточки и галочка: с живой страницы, декабрь 2026 */
._color_chats_o3pc1_19{background:#ff00c39e}
._ribbon_bottomRight_o3pc1_23{inset:auto calc(-1 * var(--f)) var(--t) auto}
._content_bottomRight_o3pc1_27{padding:var(--f) 5px 0 calc(1px + var(--r));clip-path:polygon(0 var(--f), calc(100% - var(--f)) var(--f), calc(100% - var(--f)) 0, 100% var(--f), 100% 100%, 0 100%, var(--r) calc(50% + var(--f) / 2));box-shadow:0 var(--f) 0 inset #0005}
._corners_o3pc1_34{border-top-right-radius:1px;border-bottom-right-radius:1px}
._contentRadius1_o3pc1_47{border-top-left-radius:1px;border-bottom-left-radius:1px}
._wrapperSpringFever_1lzk6_15:hover,._wrapperSpringFever_1lzk6_15[data-hover]{box-shadow:0 8px 24px #4a1a2e33,0 4px 8px #4a1a2e26,0 0 0 1px #db709333}
._wrapperReddit_1lzk6_51{gap:var(--chakra-space-2);background:#0c0b0bd6;border-radius:8px;flex-direction:column;min-width:160px;display:flex;position:relative}
._wrapperReddit_1lzk6_51:hover,._wrapperReddit_1lzk6_51[data-hover]{box-shadow:0 8px 24px #40e0d066}
._wrapperMatrix2025_1lzk6_83{gap:var(--chakra-space-2);background:#0c0b0bd6;border-radius:8px;flex-direction:column;min-width:160px;display:flex;position:relative}
._wrapperMatrix2025_1lzk6_83:hover,._wrapperMatrix2025_1lzk6_83[data-hover]{box-shadow:0 0 10px #00ff0084}
._wrapperChristmas_1lzk6_98{gap:var(--chakra-space-2);background:#0c0b0bd6;border-radius:8px;flex-direction:column;min-width:160px;display:flex;position:relative}
._wrapperChristmas_1lzk6_98:hover,._wrapperChristmas_1lzk6_98[data-hover]{box-shadow:0 0 10px #ff0000c3}
._overlaySpringFever_1lzk6_132{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:linear-gradient(165deg,#4a1a2e26 0%,#8fbc8f1a 25%,#db70931f 50%,#8fbc8f14 100%);border-radius:8px;position:absolute;overflow:hidden}
._overlayReddit_1lzk6_164{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:linear-gradient(141deg,#87ceeb26 0%,#40e0d033 25%,#ffdab940 50%,#ffa07a4d 75%,#f4a46059 100%);border-radius:8px;position:absolute;overflow:hidden}
._overlayMatrix2025_1lzk6_197{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:linear-gradient(141deg,#00ff001f 12.36%,#00640038 36.84%,#00320075 80.13%,#00960038 100%);border-radius:8px;position:absolute;overflow:hidden}
._overlayChristmas_1lzk6_213{width:var(--chakra-sizes-full);height:var(--chakra-sizes-full);pointer-events:none;background:linear-gradient(141deg,#c006 12.36%,#99000080 36.84%,#6009 60%,#330000b3 100%);border-radius:8px;position:absolute;overflow:hidden}
._tokensReddit_1lzk6_412{background:var(--chakra-colors-transparent);color:#fffffff2;letter-spacing:.3px;opacity:.8;text-shadow:0 0 4px #40e0d066;font-family:Quicksand,sans-serif;font-size:.5rem;line-height:1}
@media screen and (min-width:30em){._tokensReddit_1lzk6_412{letter-spacing:.5px;font-size:.6rem}}
@media screen and (min-width:42rem){._tokensReddit_1lzk6_412{letter-spacing:.5px;font-size:.7rem}}
._tokensMatrix2025_1lzk6_462{background:var(--chakra-colors-transparent);color:#0f0;letter-spacing:.3px;opacity:.8;text-shadow:0 0 5px #0f0;font-family:VT323,monospace;font-size:.5rem;line-height:1}
@media screen and (min-width:30em){._tokensMatrix2025_1lzk6_462{letter-spacing:.5px;font-size:.6rem}}
@media screen and (min-width:42rem){._tokensMatrix2025_1lzk6_462{letter-spacing:.5px;font-size:.7rem}}
._tokensChristmas_1lzk6_487{background:var(--chakra-colors-transparent);color:red;letter-spacing:.3px;opacity:.8;text-shadow:0 0 5px red;font-family:Share Tech Mono,monospace;font-size:.5rem;line-height:1}
@media screen and (min-width:30em){._tokensChristmas_1lzk6_487{letter-spacing:.5px;font-size:.6rem}}
@media screen and (min-width:42rem){._tokensChristmas_1lzk6_487{letter-spacing:.5px;font-size:.7rem}}
._nameSpringFever_1lzk6_561{font-family:Fraunces,Georgia,serif;font-weight:var(--chakra-fontWeights-bold);color:#f0e6eb;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.02em;text-shadow:0 1px 2px #4a1a2e1a;align-items:center;overflow:hidden}
._nameReddit_1lzk6_587{font-family:Quicksand,sans-serif;font-size:14px;font-weight:var(--chakra-fontWeights-bold);color:#40e0d0;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.5px;text-shadow:0 1px 3px #40e0d04d;align-items:center;overflow:hidden}
._nameMatrix2025_1lzk6_615{font-family:VT323,monospace;font-size:16px;font-weight:var(--chakra-fontWeights-bold);color:#0f0;text-overflow:ellipsis;white-space:nowrap;letter-spacing:2px;text-shadow:0 0 5px #0f0;text-transform:uppercase;align-items:center;overflow:hidden}
._nameChristmas_1lzk6_629{font-family:Berkshire Swash,cursive;font-size:16px;font-weight:var(--chakra-fontWeights-bold);color:red;text-overflow:ellipsis;white-space:nowrap;align-items:center;overflow:hidden}
._creatorLinkSpringFever_1lzk6_661{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:#f0e6eb;font-size:var(--chakra-fontSizes-xs);font-weight:var(--chakra-fontWeights-bold);letter-spacing:.02em;text-shadow:0 1px 2px #4a1a2e1a;opacity:1;outline:2px solid #0000;align-items:center;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);font-family:Fraunces,Georgia,serif;-webkit-text-decoration:none;text-decoration:none;display:inline-flex;overflow:hidden}
:is(._creatorLinkSpringFever_1lzk6_661:focus-visible,._creatorLinkSpringFever_1lzk6_661[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._creatorLinkSpringFever_1lzk6_661:hover,._creatorLinkSpringFever_1lzk6_661[data-hover]{opacity:1;text-shadow:0 1px 2px #4a1a2e26}
._creatorLinkReddit_1lzk6_730{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:#40e0d0;font-size:var(--chakra-fontSizes-sm);font-weight:var(--chakra-fontWeights-bold);letter-spacing:.5px;text-shadow:0 1px 3px #40e0d04d;opacity:.98;outline:2px solid #0000;align-items:center;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);font-family:Quicksand,sans-serif;-webkit-text-decoration:none;text-decoration:none;display:inline-flex;overflow:hidden}
:is(._creatorLinkReddit_1lzk6_730:focus-visible,._creatorLinkReddit_1lzk6_730[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._creatorLinkReddit_1lzk6_730:hover,._creatorLinkReddit_1lzk6_730[data-hover]{opacity:1;text-shadow:0 0 12px #40e0d080}
._creatorLinkMatrix2025_1lzk6_800{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:#0f0;font-size:var(--chakra-fontSizes-sm);font-weight:var(--chakra-fontWeights-bold);letter-spacing:2px;text-shadow:0 0 5px #0f0;opacity:1;outline:2px solid #0000;align-items:center;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);font-family:VT323,monospace;-webkit-text-decoration:none;text-decoration:none;display:inline-flex;overflow:hidden}
:is(._creatorLinkMatrix2025_1lzk6_800:focus-visible,._creatorLinkMatrix2025_1lzk6_800[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._creatorLinkMatrix2025_1lzk6_800:hover,._creatorLinkMatrix2025_1lzk6_800[data-hover]{opacity:1;text-shadow:0 0 5px #0f0}
._creatorLinkChristmas_1lzk6_834{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:red;font-size:var(--chakra-fontSizes-sm);font-weight:var(--chakra-fontWeights-bold);outline:2px solid #0000;align-items:center;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);font-family:Berkshire Swash,cursive;-webkit-text-decoration:none;text-decoration:none;display:inline-flex;overflow:hidden}
._creatorLinkChristmas_1lzk6_834:hover,._creatorLinkChristmas_1lzk6_834[data-hover]{-webkit-text-decoration:underline;text-decoration:underline}
:is(._creatorLinkChristmas_1lzk6_834:focus-visible,._creatorLinkChristmas_1lzk6_834[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._starLineSpringFever_1lzk6_927{width:80%;margin-top:var(--chakra-space-3);margin-bottom:var(--chakra-space-3);border-top:1px solid #db709366;position:relative}
._starLineReddit_1lzk6_943{width:80%;margin-top:var(--chakra-space-3);margin-bottom:var(--chakra-space-3);border-top:1px solid #40e0d099;position:relative}
._starLineMatrix2025_1lzk6_959{width:80%;margin-top:var(--chakra-space-3);margin-bottom:var(--chakra-space-3);border-top:1px solid #0f0;position:relative}
._starLineChristmas_1lzk6_967{width:80%;margin-top:var(--chakra-space-3);margin-bottom:var(--chakra-space-3);border-top:1px solid red;position:relative}
._starSpringFever_1lzk6_992{pointer-events:none;filter:brightness(0)saturate()invert(60%)sepia(20%)saturate(600%)hue-rotate(300deg)brightness(105%);position:absolute;top:-38px;right:-45px}
._starReddit_1lzk6_1010{pointer-events:none;filter:brightness(0)saturate()invert(75%)sepia(31%)saturate(1045%)hue-rotate(127deg)brightness(98%)contrast(97%);position:absolute;top:-38px;right:-45px}
._starMatrix2025_1lzk6_1028{pointer-events:none;filter:brightness(0)saturate()invert(73%)sepia(78%)saturate(1654%)hue-rotate(86deg)brightness(128%)contrast(108%);position:absolute;top:-38px;right:-45px}
._starChristmas_1lzk6_1037{pointer-events:none;filter:brightness(0)saturate()invert(12%)sepia()saturate(6449%)hue-rotate()brightness(132%)contrast(124%);position:absolute;top:-38px;right:-45px}
._springFeverWash_1lzk6_1601{z-index:0;background:linear-gradient(#4a1a2e26 0%,#8fbc8f14 50%,#db70931a 100%);border-radius:8px;position:absolute;inset:0}
._springFeverInnerGlow_1lzk6_1617{z-index:0;pointer-events:none;border-radius:8px;position:absolute;inset:0;box-shadow:inset 0 -.5em 1em -.5em #db709333,inset -.5em -.5em .5em -.5em #8fbc8f4d}
._springFeverBadgeText_1lzk6_1638{font-size:var(--chakra-fontSizes-sm)}
._springFeverTopLine_1lzk6_1642{z-index:2;background:linear-gradient(90deg,#0000 0%,#db709399 50%,#0000 100%);border-radius:8px 8px 0 0;height:1px;position:absolute;top:0;left:10%;right:10%}
._springFeverOuterGlow_1lzk6_1658{z-index:-1;pointer-events:none;opacity:.3;background:radial-gradient(at 50% 100%,#db709366 0%,#0000 60%);border-radius:10px;position:absolute;inset:-2px}
._redditStripes_1lzk6_1738{opacity:.12;z-index:0;background:repeating-linear-gradient(90deg,#40e0d01a 0 20px,#0000 20px 40px);border-radius:8px;position:absolute;inset:0}
._redditSandGlow_1lzk6_1756{opacity:.08;z-index:0;background:radial-gradient(circle at 20% 80%,#ffdfba33 0%,#0000 40%);border-radius:8px;position:absolute;inset:0}
._redditSkyGlow_1lzk6_1772{opacity:.06;z-index:0;background:radial-gradient(circle at 80% 20%,#87ceeb26 0%,#0000 50%);border-radius:8px;position:absolute;inset:0}
._redditPalm_1lzk6_1788{bottom:var(--chakra-space-10);left:var(--chakra-space-2);opacity:.3;font-size:1.5em;position:absolute;transform:rotate(-15deg)}
._redditShell_1lzk6_1797{bottom:var(--chakra-space-8);right:var(--chakra-space-10);opacity:.25;font-size:1.2em;position:absolute;transform:rotate(10deg)}
._matrixScanlines_1lzk6_1877{opacity:.1;z-index:0;background:repeating-linear-gradient(0deg,#0000,#0f03 2px,#0000 4px);border-radius:8px;position:absolute;inset:0}
._matrixColumns_1lzk6_1894{opacity:.05;z-index:0;background:repeating-linear-gradient(90deg,#0000,#0f03 2px,#0000 4px);border-radius:8px;position:absolute;inset:0}
._matrixBadge_1lzk6_1911{bottom:var(--chakra-space-1);right:var(--chakra-space-1);z-index:100;color:#0f0;text-shadow:0 0 3px #0f0;background:#0c0b0b;border:1px solid #00ff004d;border-radius:3px;padding:0 3px;font-family:Courier New,monospace;font-size:.8em;position:absolute;box-shadow:0 0 10px #00ff001a}
._christmasLights_1lzk6_1927{bottom:var(--chakra-space-1);z-index:2;height:22px;position:absolute;left:0;right:0;overflow:hidden}
._christmasLightsImage_1lzk6_1937{width:var(--chakra-sizes-full);position:absolute}
._linkDisabled_1sxu6_25{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:inherit;pointer-events:none;outline:2px solid #0000;-webkit-text-decoration:none;text-decoration:none}
:is(._linkDisabled_1sxu6_25:focus-visible,._linkDisabled_1sxu6_25[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._linkDisabled_1sxu6_25:hover,._linkDisabled_1sxu6_25[data-hover]{-webkit-text-decoration:none;text-decoration:none}
._linkDisabled_19u64_25{transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-fast);transition-timing-function:var(--chakra-transition-easing-ease-out);cursor:pointer;outline-offset:2px;color:inherit;pointer-events:none;outline:2px solid #0000;-webkit-text-decoration:none;text-decoration:none}
:is(._linkDisabled_19u64_25:focus-visible,._linkDisabled_19u64_25[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._linkDisabled_19u64_25:hover,._linkDisabled_19u64_25[data-hover]{-webkit-text-decoration:none;text-decoration:none}
/* Телефон, гостевые кнопки, подсказка Follow: сняты с сайта 24.12.2026 */
.glow-logo{color:var(--colour-purple-600);text-align:center;z-index:0;outline:none;justify-content:center;align-items:center;padding:0 10px;transition:all .3s;display:flex;position:relative}
.glow-logo:hover,.glow-logo:focus{color:var(--colour-purple-500);text-shadow:0 0 15px var(--colour-purple-500)}
.glow-logo:active{transform:translateY(1px)}
.glow-logo.expanded:before,.glow-logo.expanded:after{border-radius:8px 8px 0 0!important}
@media only screen and (max-width:480px){.glow-logo{padding:0 8px;font-size:11px}.glow-logo:before{animation:none;top:-2px;left:-2px}}
._iconStartFlush_rgrbv_16{flex-shrink:0;align-self:center;margin-inline-end:0;display:inline-flex}
._footerMobile_iuvhl_22{padding-top:80px;padding-bottom:50px}
._buttonLabel_bfs0j_34{pointer-events:none;flex:auto;min-width:0}
._buttonMobile_1ot59_1{-webkit-appearance:none;appearance:none;-webkit-user-select:none;user-select:none;white-space:nowrap;vertical-align:middle;outline-offset:2px;line-height:1.2;font-weight:var(--chakra-fontWeights-semibold);transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);height:var(--chakra-sizes-10);min-width:var(--chakra-sizes-10);font-size:var(--chakra-fontSizes-md);color:var(--chakra-colors-whiteAlpha-900);padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);padding:var(--chakra-space-1);border-radius:5px;outline:2px solid #0000;justify-content:center;align-items:center;transition:all .3s;display:inline-flex;position:relative;transform:scale(1)}
._buttonMobile_1ot59_1:disabled,._buttonMobile_1ot59_1[disabled],._buttonMobile_1ot59_1[aria-disabled=true],._buttonMobile_1ot59_1[data-disabled]{opacity:.4;cursor:not-allowed;box-shadow:var(--chakra-shadows-none)}
._buttonMobile_1ot59_1:active,._buttonMobile_1ot59_1[data-active]{background:var(--chakra-colors-whiteAlpha-300)}
._buttonMobile_1ot59_1:hover,._buttonMobile_1ot59_1[data-hover]{background:0 0}
._buttonMobile_1ot59_1:hover>span>*,._buttonMobile_1ot59_1[data-hover]>span>*{transform:scale(1.1)}
:is(._buttonMobile_1ot59_1:focus-visible,._buttonMobile_1ot59_1[data-focus-visible]){outline:2px solid var(--white-100,white);outline-offset:2px}
._listMobile_1ot59_127{outline-offset:2px;--menu-bg:#fff;--menu-shadow:var(--chakra-shadows-sm);color:var(--chakra-colors-white);border-radius:var(--chakra-radii-lg);background:var(--chakra-colors-neutral-600);box-shadow:var(--menu-shadow);z-index:3000;border-width:1px;border:var(--chakra-borders-none);outline:2px solid #0000;min-width:200px;max-width:85vw;max-height:70vh;margin-top:-8px;margin-right:8px;padding-top:0;padding-bottom:0;overflow-y:auto}
.chakra-ui-dark ._listMobile_1ot59_127:not([data-theme]),[data-theme=dark] ._listMobile_1ot59_127:not([data-theme]),._listMobile_1ot59_127[data-theme=dark]{--menu-bg:var(--chakra-colors-gray-700);--menu-shadow:var(--chakra-shadows-dark-lg)}
._avatarXsPicture_1g0km_76{text-align:center;text-transform:uppercase;font-weight:var(--chakra-fontWeights-medium);background:var(--chakra-colors-transparent);font-size:var(--avatar-font-size);color:var(--chakra-colors-white);border-color:var(--avatar-border-color);vertical-align:top;width:var(--avatar-size);height:var(--avatar-size);--avatar-border-color:var(--chakra-colors-white);--avatar-size:1.5rem;--avatar-font-size:calc(1.5rem / 2.5);border-radius:5px;flex-shrink:0;justify-content:center;align-items:center;display:inline-flex;position:relative}
._avatarXsPicture_1g0km_76:not([data-loaded]){--avatar-bg:var(--chakra-colors-gray-400)}
.chakra-ui-dark ._avatarXsPicture_1g0km_76:not([data-theme]),[data-theme=dark] ._avatarXsPicture_1g0km_76:not([data-theme]),._avatarXsPicture_1g0km_76[data-theme=dark]{--avatar-border-color:var(--chakra-colors-gray-800)}
._avatarXsPicture_1g0km_76 img{object-fit:cover;width:100%;height:100%}
._panelDesktop_1bagz_1{align-items:center;gap:var(--chakra-space-3);min-width:17rem;margin-left:var(--chakra-space-12);margin-right:calc(var(--chakra-space-12) * -1);justify-content:flex-end;display:flex}
._authLinkDesktop_1bagz_11{font-weight:var(--chakra-fontWeights-bold);box-shadow:var(--chakra-shadows-lg);color:var(--chakra-colors-brand);align-items:center;gap:var(--chakra-space-3);padding-inline-start:var(--chakra-space-5);padding-inline-end:var(--chakra-space-5);padding-top:var(--chakra-space-2);padding-bottom:var(--chakra-space-2);font-family:Jura}
._authLinkDesktop_1bagz_11:hover,._authLinkDesktop_1bagz_11[data-hover]{box-shadow:var(--chakra-shadows-none)}
._discordBox_1bagz_30{margin-right:var(--chakra-space-4);padding:0;right:0}
._panelMobile_1bagz_36{align-items:center;gap:var(--chakra-space-2);display:flex}
._authLinkMobile_1bagz_42{font-weight:var(--chakra-fontWeights-bold);color:var(--chakra-colors-main);padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);padding-top:var(--chakra-space-1);padding-bottom:var(--chakra-space-1)}
._navWeb_xi1tg_13{-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 -1px 10px var(--colour-black-a10);z-index:1001;padding-bottom:env(safe-area-inset-bottom,0px);background:#3133395e;position:fixed;bottom:0;left:0;right:0}
._containerWeb_xi1tg_34{padding-top:var(--chakra-space-1);padding-bottom:var(--chakra-space-1);justify-content:space-around;align-items:flex-start;display:flex}
._itemWeb_xi1tg_62{flex-direction:column;justify-content:center;align-items:center;min-height:44px;margin-bottom:0;transition:all .3s;display:flex;position:relative;transform:none}
._itemWebSelected_xi1tg_74{flex-direction:column;justify-content:center;align-items:center;min-height:44px;margin-bottom:0;transition:all .3s;display:flex;position:relative;transform:translateY(-2px)}
._itemIcon_xi1tg_86{color:var(--chakra-colors-gray-400);width:var(--chakra-sizes-6);height:var(--chakra-sizes-6);z-index:1;flex-shrink:0;line-height:1em;transition:all .1s;display:inline-block}
._itemIconSelected_xi1tg_97{color:var(--chakra-colors-main);width:var(--chakra-sizes-6);height:var(--chakra-sizes-6);z-index:1;flex-shrink:0;line-height:1em;transition:all .1s;display:inline-block}
._userMenuSlotWeb_xi1tg_125{flex-direction:column;flex:1;align-items:center;min-width:0;display:flex}
._userMenuWeb_xi1tg_141{width:var(--chakra-sizes-full);justify-content:center;align-items:center;height:44px;display:flex}
._userMenuWeb_xi1tg_141>button{width:100%;height:44px;padding:0}
._userMenuWeb_xi1tg_141>button>span{justify-content:center;align-items:center;display:flex}
._headerWeb_z2e90_10{z-index:2000;background:var(--chakra-colors-transparent);padding-top:0;position:sticky;top:0}
._barWeb_z2e90_33{box-shadow:var(--chakra-shadows-lg);width:var(--chakra-sizes-full);background:#3133395e;align-items:center;display:flex}
._titleSlot_z2e90_49{text-align:center;min-width:0;flex:1;padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2)}
._titleClip_z2e90_57{text-overflow:ellipsis;width:100%;overflow:hidden}
._actions_z2e90_63{padding-right:var(--chakra-space-1);flex-shrink:0;justify-content:flex-end;display:flex}
._button_1xt8t_1{-webkit-appearance:none;appearance:none;-webkit-user-select:none;user-select:none;white-space:nowrap;vertical-align:middle;outline-offset:2px;border-radius:var(--chakra-radii-md);line-height:1.2;font-weight:var(--chakra-fontWeights-semibold);transition-property:var(--chakra-transition-property-common);transition-duration:var(--chakra-transition-duration-normal);height:var(--chakra-sizes-10);min-width:var(--chakra-sizes-10);font-size:var(--chakra-fontSizes-md);color:var(--chakra-colors-whiteAlpha-900);outline:2px solid #0000;justify-content:center;align-items:center;padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);font-family:Jura;display:inline-flex;position:relative}
:is(._button_1xt8t_1:focus-visible,._button_1xt8t_1[data-focus-visible]){box-shadow:var(--chakra-shadows-outline)}
._button_1xt8t_1:disabled,._button_1xt8t_1[disabled],._button_1xt8t_1[aria-disabled=true],._button_1xt8t_1[data-disabled]{opacity:.4;cursor:not-allowed;box-shadow:var(--chakra-shadows-none)}
._button_1xt8t_1:hover,._button_1xt8t_1[data-hover],._button_1xt8t_1:active,._button_1xt8t_1[data-active]{background:0 0}
._button_1xt8t_1:focus,._button_1xt8t_1[data-focus]{box-shadow:var(--chakra-shadows-none);background:0 0}
._label_1xt8t_59{font-size:var(--chakra-fontSizes-sm);margin-left:-5px}
._slot_1lb3z_1{padding-left:var(--chakra-space-2);flex-shrink:0}
._button_1cqwc_3{color:var(--colour-white-a70);cursor:pointer;background:0 0;border:none;border-radius:8px;justify-content:center;align-items:center;padding:.5rem;transition:all .2s;display:flex}
._icon_1cqwc_16{font-size:24px}
._button_1cqwc_3:hover{color:var(--colour-white-a90);background:var(--colour-white-a10)}
._button_1cqwc_3:active{background:var(--colour-white-a15);transform:scale(.95)}
._button_1cqwc_3:focus-visible{outline:2px solid var(--colour-pink-500);outline-offset:2px}
._title_gj7qh_1{text-overflow:ellipsis;-webkit-line-clamp:var(--chakra-line-clamp);--chakra-line-clamp:1;font-family:Jura;font-size:var(--chakra-fontSizes-sm);-webkit-box-orient:vertical;width:100%;display:-webkit-box;overflow:hidden}
._tooltip_1mfc6_13{background:var(--tooltip-bg);color:var(--tooltip-fg);--tooltip-bg:var(--chakra-colors-gray-700);--tooltip-fg:var(--chakra-colors-whiteAlpha-900);--popper-arrow-bg:var(--tooltip-bg);padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);padding-top:var(--chakra-space-0-5);padding-bottom:var(--chakra-space-0-5);border-radius:var(--chakra-radii-sm);font-weight:var(--chakra-fontWeights-bold);font-size:var(--chakra-fontSizes-sm);box-shadow:var(--chakra-shadows-md);max-width:var(--chakra-sizes-xs);z-index:10000;font-family:Arial}
.chakra-ui-dark ._tooltip_1mfc6_13:not([data-theme]),[data-theme=dark] ._tooltip_1mfc6_13:not([data-theme]),._tooltip_1mfc6_13[data-theme=dark]{--tooltip-bg:var(--chakra-colors-gray-300);--tooltip-fg:var(--chakra-colors-gray-900)}
._tooltipFollowing_1mfc6_40{background:var(--chakra-colors-red-500);color:var(--tooltip-fg);--tooltip-bg:var(--chakra-colors-gray-700);--tooltip-fg:var(--chakra-colors-whiteAlpha-900);--popper-arrow-bg:var(--chakra-colors-red-500);padding-inline-start:var(--chakra-space-2);padding-inline-end:var(--chakra-space-2);padding-top:var(--chakra-space-0-5);padding-bottom:var(--chakra-space-0-5);border-radius:var(--chakra-radii-sm);font-weight:var(--chakra-fontWeights-bold);font-size:var(--chakra-fontSizes-sm);box-shadow:var(--chakra-shadows-md);max-width:var(--chakra-sizes-xs);z-index:10000;font-family:Arial}
.chakra-ui-dark ._tooltipFollowing_1mfc6_40:not([data-theme]),[data-theme=dark] ._tooltipFollowing_1mfc6_40:not([data-theme]),._tooltipFollowing_1mfc6_40[data-theme=dark]{--tooltip-bg:var(--chakra-colors-gray-300);--tooltip-fg:var(--chakra-colors-gray-900)}
._divider_3343k_147{color:var(--colour-white-a30);-webkit-user-select:none;user-select:none;padding:0 .25rem}
@media (max-width:767px){._expanded_3343k_14 ._motionDiv_3343k_142{margin-bottom:.25rem}}
:root{--colour-purple-600:#8273bf;--chakra-colors-gray-700:#2d3748;--chakra-colors-gray-400:#a0aec0;--chakra-colors-brand:var(--brand-primary);--chakra-sizes-6:1.5rem;--chakra-radii-sm:.125rem;--chakra-shadows-md:0 4px 6px -1px #0000001a, 0 2px 4px -1px #0000000f;--chakra-sizes-xs:20rem;--chakra-colors-gray-300:#cbd5e0;--chakra-colors-gray-900:#171923;--chakra-colors-red-500:#e53e3e}
._containerBase_1vh8e_2{z-index:1;gap:var(--chakra-space-4);flex-direction:column;display:flex}
._linkMobileWhite_w5u3i_1{-webkit-user-select:none;user-select:none;text-align:start;outline-offset:2px;transition-property:var(--chakra-transition-property-background);transition-duration:var(--chakra-transition-duration-ultra-fast);transition-timing-function:var(--chakra-transition-easing-ease-in);background:var(--chakra-colors-neutral-600);padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);padding-top:var(--chakra-space-2-5);padding-bottom:var(--chakra-space-2-5);color:var(--chakra-colors-white);background-color:var(--chakra-colors-transparent);align-items:center;gap:var(--chakra-space-3);outline:2px solid #0000;flex:none;width:auto;min-height:44px;font-family:Jura;font-size:18px;font-style:normal;font-weight:400;line-height:24px;-webkit-text-decoration:none;text-decoration:none;transition:all .2s;display:flex}
._linkMobileWhite_w5u3i_1:hover,._linkMobileWhite_w5u3i_1[data-hover],._linkMobileWhite_w5u3i_1:focus,._linkMobileWhite_w5u3i_1[data-focus]{background-color:var(--chakra-colors-transparent)}
._linkMobileBrand_w5u3i_82{-webkit-user-select:none;user-select:none;text-align:start;outline-offset:2px;transition-property:var(--chakra-transition-property-background);transition-duration:var(--chakra-transition-duration-ultra-fast);transition-timing-function:var(--chakra-transition-easing-ease-in);background:var(--chakra-colors-neutral-600);padding-inline-start:var(--chakra-space-4);padding-inline-end:var(--chakra-space-4);padding-top:var(--chakra-space-2-5);padding-bottom:var(--chakra-space-2-5);color:var(--chakra-colors-brand);background-color:var(--chakra-colors-transparent);align-items:center;gap:var(--chakra-space-3);outline:2px solid #0000;flex:none;width:auto;min-height:44px;font-family:Jura;font-size:18px;font-style:normal;font-weight:400;line-height:24px;-webkit-text-decoration:none;text-decoration:none;transition:all .2s;display:flex}
._linkMobileBrand_w5u3i_82:hover,._linkMobileBrand_w5u3i_82[data-hover],._linkMobileBrand_w5u3i_82:focus,._linkMobileBrand_w5u3i_82[data-focus]{background-color:var(--chakra-colors-transparent)}
`;
