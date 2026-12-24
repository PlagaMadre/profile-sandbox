/* Блоки для Bio бота. Только то, что сайт сохраняет: стили в теге, наложение через grid, раскрывашки details,
   движение shine из стилей самого сайта. Тексты нейтральные, цвета задаются здесь же и меняются в «Цвета в коде». */
(function () {
  const INK = '#ece8f2', SOFT = '#b9b0c9', ACC = '#c9a2ff', CARD = '#ffffff0f', LINE = '#ffffff2b';
  const ph = (w, h) => `https://placehold.co/${w}x${h}/2a2140/8d7bb5?text=Image`;
  const t = 'font:400 16px/1.6 Lexend,sans-serif;color:' + INK;
  const chip = s => `<span style="display:inline-block;padding:5px 12px;border:1px solid ${LINE};border-radius:999px;font:500 13px/1.3 Lexend,sans-serif;color:${INK};">${s}</span>`;
  const fact = (a, b) => `<div style="color:${SOFT};">${a}</div><div>${b}</div>`;
  const tab = (n, name, text, open) => `<details name="tabs"${open ? ' open' : ''} style="border-top:1px solid ${LINE};"><summary style="padding:12px 4px;cursor:pointer;font:600 16px/1.3 Lexend,sans-serif;color:${ACC};">${name}</summary><div style="padding:0 4px 14px;">${text}</div></details>`;
  const B = [
    ['Основа', [
      ['wrap', 'Подложка', 'M3 4h18v16H3zM7 9h10M7 13h10', `<div style="padding:24px 20px;border-radius:12px;background:#161020;${t};"><p style="margin:0;">Put the other blocks inside this panel.</p></div>`],
      ['title', 'Заголовок', 'M6 5v14M18 5v14M6 12h12', `<h2 style="margin:0 0 12px;font:700 clamp(28px,8vw,44px)/1.1 Fraunces,serif;color:${INK};text-align:center;">Name</h2>`],
      ['text', 'Текст', 'M4 6h16M4 10h16M4 14h16M4 18h10', `<p style="margin:0 0 14px;${t};">Tell the story here. Two or three sentences are easier to read than one long wall of text.</p>`],
      ['line', 'Линия', 'M3 12h18', `<div style="height:1px;margin:20px 0;background:linear-gradient(90deg,transparent,${ACC},transparent);"></div>`],
      ['link', 'Кнопка-ссылка', 'M4 8h16v8H4zM9 12h6', `<div style="margin:16px 0;text-align:center;"><a href="https://janitorai.com" style="display:inline-block;padding:11px 24px;border-radius:999px;background:${ACC};font:600 15px/1.2 Lexend,sans-serif;color:#1a1026;text-decoration:none;">More bots</a></div>`],
      ['quote', 'Цитата', 'M6 7h4v5c0 3-1 4-3 5M14 7h4v5c0 3-1 4-3 5', `<blockquote style="margin:16px 0;padding:6px 0 6px 18px;border-left:3px solid ${ACC};font:italic 400 19px/1.5 Fraunces,serif;color:${INK};">A line the character would say.</blockquote>`]
    ]],
    ['Картинки', [
      ['img', 'Картинка', 'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M15.500 9h.01', `<div style="margin:0 0 14px;"><img src="${ph(800, 450)}" style="display:block;width:100%;"></div>`],
      ['cap', 'Подпись поверх', 'M3 4h18v16H3zM6 16h12', `<div style="display:grid;margin:0 0 14px;border-radius:12px;overflow:hidden;"><div style="grid-area:1/1;"><img src="${ph(800, 500)}" style="display:block;width:100%;"></div><div style="grid-area:1/1;align-self:end;padding:48px 18px 16px;background:linear-gradient(transparent,#0d0816e6);font:600 22px/1.25 Fraunces,serif;color:${INK};">Caption over the picture</div></div>`],
      ['side', 'Картинка и текст', 'M3 5h7v14H3zM14 7h7M14 11h7M14 15h5', `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin:0 0 14px;"><div style="flex:1 1 180px;min-width:0;"><img src="${ph(500, 640)}" style="display:block;width:100%;"></div><div style="flex:1.4 1 220px;min-width:0;${t};">Text next to the picture. On a phone it moves below.</div></div>`],
      ['row', 'Ряд картинок', 'M3 6h5v12H3zM10 6h4v12h-4zM16 6h5v12h-5z', `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 14px;">${[1, 2, 3].map(() => `<div><img src="${ph(400, 520)}" style="display:block;width:100%;"></div>`).join('')}</div>`]
    ]],
    ['Сведения', [
      ['chips', 'Метки', 'M3 7h8v5H3zM13 7h8v5h-8zM3 15h11v5H3z', `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 14px;">${['Label', 'Another label', 'One more'].map(chip).join('')}</div>`],
      ['facts', 'Анкета', 'M4 6h5M13 6h7M4 12h5M13 12h7M4 18h5M13 18h7', `<div style="display:grid;grid-template-columns:minmax(80px,auto) minmax(0,1fr);gap:8px 16px;margin:0 0 14px;padding:16px;border:1px solid ${LINE};border-radius:12px;font:400 15px/1.5 Lexend,sans-serif;color:${INK};">${fact('Age', '27')}${fact('Role', 'Who this character is')}${fact('Setting', 'Where it happens')}</div>`],
      ['cols', 'Две колонки', 'M3 5h8v14H3zM13 5h8v14h-8z', `<div style="display:flex;flex-wrap:wrap;gap:12px;margin:0 0 14px;">${['First', 'Second'].map(n => `<div style="flex:1 1 200px;min-width:0;padding:16px;border-radius:12px;background:${CARD};${t};"><p style="margin:0 0 6px;font-weight:600;color:${ACC};">${n}</p><p style="margin:0;">Short text.</p></div>`).join('')}</div>`],
      ['chat', 'Диалог', 'M3 5h12v7H8l-3 3v-3H3zM17 10h4v7h-2v3l-3-3h-5v-2', `<div style="display:grid;gap:10px;margin:0 0 14px;font:400 15px/1.5 Lexend,sans-serif;"><div style="justify-self:start;max-width:82%;padding:10px 14px;border-radius:4px 16px 16px 16px;background:${CARD};color:${INK};">You came back.</div><div style="justify-self:end;max-width:82%;padding:10px 14px;border-radius:16px 4px 16px 16px;background:${ACC};color:#1a1026;">I said I would.</div></div>`]
    ]],
    ['Живое', [
      ['spoil', 'Раскрывашка', 'M4 6h16v5H4zM8 15l4 4 4-4', `<details style="margin:0 0 14px;padding:0 16px;border:1px solid ${LINE};border-radius:12px;background:${CARD};${t};"><summary style="padding:13px 0;cursor:pointer;font-weight:600;color:${ACC};">Open me</summary><div style="padding:0 0 14px;">Hidden text.</div></details>`],
      ['tabs', 'Вкладки', 'M3 6h6v4H3zM10 6h5v4h-5zM3 10h18v9H3z', `<div style="margin:0 0 14px;border-bottom:1px solid ${LINE};${t};">${tab(1, 'First scene', 'Opening one tab closes the others.', 1)}${tab(2, 'Second scene', 'Text of the second scene.')}${tab(3, 'Third scene', 'Text of the third scene.')}</div>`],
      ['shine', 'Блик', 'M4 5h16v14H4zM9 19l5-14M13 19l5-14', `<div style="display:grid;margin:0 0 14px;border-radius:12px;overflow:hidden;background:#241836;"><div style="grid-area:1/1;padding:18px;text-align:center;font:600 20px/1.3 Lexend,sans-serif;color:${INK};">Light runs over this plate</div><div style="grid-area:1/1;pointer-events:none;background:linear-gradient(100deg,transparent 35%,#ffffff40 50%,transparent 65%);animation:shine 3.5s ease-in-out infinite;"></div></div>`]
    ]]
  ];
  window.JPBioBlocks = B;
})();
