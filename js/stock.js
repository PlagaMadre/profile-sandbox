/* Готовое содержимое контейнеров: внутри сразу стоят блоки в сетке, их можно двигать, менять и убирать.
   Здесь же «Закладки книги» — переключатель листов, как у Журнала: высота листа равна его содержимому. */
(function () {
  const LINE = '1px solid var(--bio-line)', B = 'var(--bio-radius)', R = k => JPBanner.BLOCKS[k][1], pic = t => `<div class="bio-image"><img src="${JPBanner.stub(400, 300, t || 'Picture')}" alt=""></div>`;
  const wide = s => s.replace(/class="([^"]*)"/, 'class="$1 bio-wide"'), grid = (...L) => `<div class="bio-grid">${L.join('')}</div>`, title = t => `<div class="bio-title">${t}</div>`, text = t => `<div class="bio-text">${t}</div>`, col = (...L) => `<div class="bio-col">${L.join('')}</div>`;
  const list = (t, L) => `<div class="bio-panel"><div class="bio-panel-title">${t}</div><ul class="bio-list">${L.map(x => `<li>${x}</li>`).join('')}</ul></div>`, links = L => `<div class="bio-links">${L.map(([t, u]) => `<a class="bio-link" href="${u}">${t}</a>`).join('')}</div>`;
  const DO = () => list('Please do', ['Send ideas for new bots', 'Show me your fan art', 'Report mistakes']), DONT = () => list('Please don’t', ['Repost my bots', 'Translate without asking', 'Argue in the comments']), WHERE = [['Discord', 'https://discord.com'], ['Ko-fi', 'https://ko-fi.com']];
  const about = () => grid(col(title('About me'), text('Tell people who you are, what you write and how often new bots come out.')), pic(), wide(R('stats'))), rules = () => grid(DO(), DONT()), bots = () => grid(wide(title('Start with these')), wide(JPBots.shelf(3, 'bio-bot-over', ['pic', 'name', 'go']))), find = () => grid(wide(text('Write to me here, I read everything.')), wide(links(WHERE)), wide('<div class="bio-quote">“Thank you for every message.”</div>'));
  const sheets = (box, one, body, L) => `<div class="${box}">${L.map(([t, s], i) => `<details class="${one}" name="bio-tabs-1"${i ? '' : ' open'}><summary>${t}</summary><div class="${body}">${s}</div></details>`).join('')}</div>`;
  const win = (t, s) => `<div class="bio-win"><div class="bio-win-bar">${t}</div><div class="bio-win-body">${s}</div></div>`;
  const drop = { bots: () => JPBots.picks(4) + '<a href="https://janitorai.com">All my bots</a>', links: () => WHERE.concat([['My bots', 'https://janitorai.com']]).map(([t, u]) => `<a href="${u}">${t}</a>`).join(''), grid: () => grid(pic(), col(title('News'), text('A new series starts next week.')), wide(links(WHERE))) };

  Object.assign(JPBanner.BLOCKS, {
    marks: ['Закладки книги', sheets('bio-marks', 'bio-mark', 'bio-mark-body', [['One', 'First page.'], ['Two', 'Second page.']]), `.bio-marks { position: relative; box-sizing: border-box; padding-top: 42px; }
.bio-mark > summary { position: absolute; top: 4px; box-sizing: border-box; height: 38px; padding: 0 10px; overflow: hidden; line-height: 38px; text-align: center; text-overflow: ellipsis; white-space: nowrap; list-style: none; cursor: pointer; font-size: 14px; font-weight: 700; color: var(--bio-bg); background: var(--bio-accent); border-radius: 8px 8px 0 0; }
.bio-mark > summary::-webkit-details-marker { display: none; }
.bio-mark:nth-child(3n + 2) > summary { background: linear-gradient(rgba(0, 0, 0, .16), rgba(0, 0, 0, .16)), var(--bio-accent); }
.bio-mark:nth-child(3n) > summary { background: linear-gradient(rgba(0, 0, 0, .3), rgba(0, 0, 0, .3)), var(--bio-accent); }
.bio-mark:not([open]) > summary:hover { filter: brightness(1.12); }
.bio-mark[open] > summary { z-index: 1; top: 0; height: 43px; line-height: 42px; color: var(--bio-text); background: var(--bio-panel); border: ${LINE}; border-bottom: 0; pointer-events: none; }
.bio-mark-body { box-sizing: border-box; padding: 18px; font-size: 14px; line-height: 1.5; background: var(--bio-panel); border: ${LINE}; border-radius: ${B}; }
@media (max-width: 480px) {
  .bio-mark > summary { padding: 0 5px; font-size: 13px; }
  .bio-mark-body { padding: 12px; }
}`]
  });
  Object.assign(JPBlocks.MOD, {
    'bio-tabs-tall': '.bio-tabs-tall { height: 380px; }',
    'bio-drop-tall': '.bio-drop-tall > .bio-drop-list { max-height: 340px; }',
    'bio-marks-book': `.bio-marks-book > .bio-mark > .bio-mark-body { box-shadow: 0 4px 0 -1px var(--bio-panel), 0 4px 0 var(--bio-line), 0 8px 0 -1px var(--bio-panel), 0 8px 0 var(--bio-line), 0 18px 30px rgba(0, 0, 0, .4); }\n@media (min-width: 481px) {\n  .bio-marks-book > .bio-mark > .bio-mark-body { padding: 24px; background: linear-gradient(90deg, transparent 43%, rgba(0, 0, 0, .3) 50%, transparent 57%), var(--bio-panel); }\n  .bio-marks-book > .bio-mark > .bio-mark-body > .bio-grid { column-gap: 48px; }\n}`
  });
  Object.assign(JPBlocks.NAMES, { 'bio-mark': 'Закладка', 'bio-mark-body': 'Лист закладки', 'bio-pick': 'Бот в списке' });
  /* Ширина закладок зависит от их числа, поэтому правила пишутся под те количества, что есть в Bio */
  const css = html => {
    if (!/bio-marks/.test(html)) return ''; const t = document.createElement('template'); t.innerHTML = html; const N = [...new Set([...t.content.querySelectorAll('.bio-marks')].map(m => m.querySelectorAll(':scope > .bio-mark').length))].filter(Boolean).sort((a, b) => a - b), pc = v => +(v * 100).toFixed(3) + '%';
    return '\n\n/* Места закладок */\n' + N.flatMap(n => Array.from({ length: n }, (_, i) => `.bio-mark:nth-child(${i + 1}):nth-last-child(${n - i}) > summary { left: calc(${pc(i / n)} + 2px); width: calc(${pc(1 / n)} - 4px); }`)).join('\n');
  };
  const FILL = {
    grid: () => grid(pic(), col(title('About me'), text('Tell people who you are and what you write.')), wide(links(WHERE))),
    row: () => `<div class="bio-row">${R('head')}${R('tags')}</div>`,
    col: () => col(title('News'), text('A new series starts next week. Tell people what to expect.'), links(WHERE)),
    spoiler: () => `<details class="bio-spoiler"><summary>Rules and warnings</summary><div class="bio-spoiler-body">${rules()}</div></details>`,
    drop: () => `<details class="bio-drop bio-drop-tall"><summary>Choose a bot</summary><div class="bio-drop-list">${drop.bots()}</div></details>`,
    tabs: () => sheets('bio-tabs bio-tabs-tall', 'bio-tab', 'bio-tab-body', [['About', about()], ['Bots', bots()], ['Rules', rules()]]),
    marks: () => sheets('bio-marks bio-marks-book', 'bio-mark', 'bio-mark-body', [['About', about()], ['Bots', bots()], ['Rules', rules()], ['Links', find()]]),
    win: () => win('news.txt', grid(pic(), col(title('What is new'), text('Put news, plans or a short story here.')), wide(links(WHERE)))),
    window: () => `<details class="bio-window"><summary>Open the window</summary>${win('about.txt', about())}</details>`
  };
  window.JPStock = { css, drop, html: k => FILL[k] && FILL[k](), sheet: s => grid(wide(title(s)), text('Write something here.'), pic()) };
})();
