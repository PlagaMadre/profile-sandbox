/* «Шаблоны и пресеты» для Bio бота: готовые шаблоны, пустые каркасы, подложки и варианты частей.
   Всё записано стилями в тегах, наложение через grid, раскрывашки через details: это сайт сохраняет.
   Тексты нейтральные, картинки стоят заглушками по ссылке. */
(function () {
  if (window.JPArea !== 'bio') return;
  const h = (...a) => JP.ui.h(...a), B = JPBio, img = (w, ht, bg, fg, t = 'Picture') => `<img src="https://placehold.co/${w}x${ht}/${bg}/${fg}?text=${t}" style="display:block;width:100%;">`;
  const LINK = 'https://janitorai.com';

  /* ---------- готовые шаблоны ---------- */
  /* Дело: бумага в папке, машинка, штамп */
  const file = (() => {
    const T = "'Special Elite',monospace", ink = '#2b2620', red = '#a3271d', row = (a, b) => `<div style="padding:7px 0;border-bottom:1px dotted #8c7f66;color:#6d614c;">${a}</div><div style="padding:7px 0;border-bottom:1px dotted #8c7f66;">${b}</div>`;
    const item = (n, t, open) => `<details${open ? ' open' : ''} style="margin:0 0 10px;border:1px solid #b9a982;background:#f6efdd;"><summary style="padding:11px 14px;cursor:pointer;font-size:16px;color:${ink};">${n}</summary><div style="padding:0 14px 14px;font-size:15px;line-height:1.6;">${t}</div></details>`;
    return `<div style="padding:14px 12px 16px;background:#c8a86b;font-family:${T};color:${ink};"><div style="display:inline-block;padding:7px 18px 6px;border-radius:8px 8px 0 0;background:#dcc08a;font-size:14px;">File 000</div><div style="padding:22px clamp(14px,4vw,28px) 24px;background:#efe6cf;box-shadow:0 2px 10px #00000055;">
<div style="display:flex;flex-wrap:wrap;gap:12px 16px;align-items:flex-start;margin:0 0 18px;"><div style="flex:1 1 200px;min-width:0;"><h2 style="margin:0;font:400 clamp(26px,7vw,40px)/1.1 ${T};color:${ink};">Character name</h2><p style="margin:6px 0 0;font-size:15px;line-height:1.4;color:#6d614c;">Who this is, in one line</p></div><div style="flex:none;padding:6px 12px 3px;border:3px double ${red};font-size:clamp(14px,3.4vw,20px);line-height:1.2;color:${red};opacity:.75;transform:rotate(9deg);">Open</div></div>
<div style="display:flex;flex-wrap:wrap;gap:20px;margin:0 0 20px;"><div style="flex:1 1 180px;min-width:0;"><div style="padding:9px 9px 26px;background:#fffdf6;box-shadow:0 2px 6px #00000040;transform:rotate(-2deg);display:grid;">${img(500, 600, 'b8ab8e', '5b5140')}</div></div><div style="flex:1.5 1 230px;min-width:0;display:grid;grid-template-columns:minmax(74px,auto) minmax(0,1fr);gap:0 14px;align-content:start;font-size:15px;line-height:1.4;">${row('Age', '27')}${row('Work', 'What they do')}${row('Place', 'Where they live')}${row('Seen', 'Where you met')}</div></div>
<p style="margin:0 0 18px;font-size:16px;line-height:1.65;">Your text. Tell what happened before the story starts. Two or three sentences are enough.</p>
${item('Scene one', 'Your text about the first scene.', 1)}${item('Scene two', 'Your text about the second scene.')}${item('Notes for the player', 'Your text: what to know before the chat.')}
<div style="margin:18px 0 0;text-align:right;"><a href="${LINK}" style="font-size:15px;color:${red};">Link 1</a></div></div></div>`;
  })();

  /* Афиша: крупные буквы на красном, список ролей */
  const bill = (() => {
    const BIG = "'Abril Fatface',serif", TXT = "'DM Sans',sans-serif", red = '#d8361f', cream = '#fff3dc', night = '#17110f';
    const cast = (a, b) => `<div style="display:flex;align-items:baseline;gap:10px;padding:9px 0;"><span style="flex:none;max-width:48%;">${a}</span><span style="flex:1;border-bottom:2px dotted #fff3dc66;"></span><span style="flex:none;max-width:48%;text-align:right;">${b}</span></div>`;
    const act = (n, t, open) => `<details name="bill"${open ? ' open' : ''} style="border-top:2px solid ${night};"><summary style="padding:14px 2px;cursor:pointer;font:400 clamp(20px,5.4vw,28px)/1.15 ${BIG};color:${night};">${n}</summary><p style="margin:0;padding:0 2px 18px;font:400 16px/1.6 ${TXT};color:${night};">${t}</p></details>`;
    return `<div style="background:${red};color:${cream};font:400 16px/1.6 ${TXT};"><div style="padding:26px 20px 14px;text-align:center;"><p style="margin:0 0 8px;font:500 15px/1.3 ${TXT};">Your line above the title</p><h2 style="margin:0;font:400 clamp(44px,14vw,92px)/.92 ${BIG};color:${cream};">Character<br>name</h2></div>
<div style="display:grid;"><div style="grid-area:1/1;display:grid;">${img(900, 760, '7d1d10', 'e79a7f')}</div><div style="grid-area:1/1;align-self:end;justify-self:start;max-width:78%;padding:12px 18px;background:${night};font:400 clamp(18px,4.6vw,24px)/1.3 ${BIG};color:${cream};">A line the character would say.</div></div>
<div style="padding:24px 20px;background:${night};">${cast('Character', 'who they are')}${cast('You', 'who you play')}${cast('Place', 'where it happens')}</div>
<div style="padding:22px 20px 8px;background:${cream};color:${night};"><p style="margin:0 0 18px;font:400 17px/1.65 ${TXT};color:${night};">Your text. The first two sentences decide whether someone starts the chat.</p>${act('First act', 'Your text about the first scene.', 1)}${act('Second act', 'Your text about the second scene.')}${act('Third act', 'Your text about the third scene.')}</div>
<div style="padding:20px;text-align:center;"><a href="${LINK}" style="display:inline-block;padding:12px 30px;background:${cream};font:700 16px/1.2 ${TXT};color:${red};text-decoration:none;">Link 1</a></div></div>`;
  })();

  /* Мессенджер: чат с персонажем */
  const chat = (() => {
    const F = 'Lexend,sans-serif', me = '#2f7d6b', her = '#ffffff', ink = '#17302b', msg = (t, mine, time) => `<div style="justify-self:${mine ? 'end' : 'start'};max-width:80%;padding:9px 14px 7px;border-radius:${mine ? '18px 18px 5px 18px' : '18px 18px 18px 5px'};background:${mine ? me : her};color:${mine ? '#fff' : ink};">${t}<div style="margin-top:2px;font-size:12px;text-align:right;opacity:.7;">${time}</div></div>`;
    const day = t => `<div style="justify-self:center;padding:4px 12px;border-radius:999px;background:#17302b22;font-size:13px;color:${ink};">${t}</div>`;
    const th = (n, s, t) => `<details name="chats" style="border-top:1px solid #dfe9e6;"><summary style="padding:13px 0;cursor:pointer;color:${ink};font-weight:600;">${n}</summary><div style="padding:0 0 14px;color:#4d655f;">${t}</div></details>`;
    return `<div style="overflow:hidden;border-radius:18px;background:#cfe3dc;font:400 15px/1.5 ${F};color:${ink};"><div style="display:flex;align-items:center;gap:12px;padding:12px 16px;background:#fff;"><div style="flex:none;width:52px;height:52px;overflow:hidden;border-radius:50%;">${img(120, 120, '2f7d6b', 'd6efe8', 'Pic')}</div><div style="flex:1;min-width:0;"><h2 style="margin:0;font:600 18px/1.25 ${F};color:${ink};">Character name</h2><div style="font-size:14px;color:${me};">online</div></div></div>
<div style="display:grid;gap:9px;padding:18px 14px;">${day('Today')}${msg('Your text. The character writes first.', 0, '21:04')}${msg('Your answer.', 1, '21:06')}<div style="justify-self:start;width:72%;padding:6px;border-radius:18px 18px 18px 5px;background:#fff;">${img(600, 420, 'a9cfc3', '2f7d6b')}<div style="padding:7px 8px 3px;">A picture with a caption.</div></div>${msg('One more message, a longer one, so the player hears how the character talks.', 0, '21:09')}</div>
<div style="padding:8px 16px 14px;background:#fff;"><p style="margin:10px 0 14px;color:#4d655f;">Your text. Who this character is and how you know each other.</p>${th('First chat', '', 'Your text about the first scene.')}${th('Second chat', '', 'Your text about the second scene.')}${th('Good to know', '', 'Your text: age, limits, notes.')}<div style="margin:8px 0 0;padding:12px 18px;border-radius:999px;background:#eaf2ef;color:#4d655f;">Message</div></div></div>`;
  })();

  /* Карты: три арки на ночном синем */
  const cards = (() => {
    const N = "'Cinzel Decorative',serif", T = 'Cardo,serif', gold = '#e6c27a', pale = '#e9e4f5', card = (n, i) => `<div style="min-width:0;padding:clamp(4px,1.2vw,8px);border:1px solid ${gold};border-radius:120px 120px 10px 10px;background:#1b2350;"><div style="display:grid;overflow:hidden;border-radius:112px 112px 4px 4px;">${img(400, 600, '2a3470', 'e6c27a')}</div><p style="margin:10px 0 4px;text-align:center;font:400 17px/1.25 ${T};color:${gold};">${n}</p></div>`;
    const more = (n, t, open) => `<details${open ? ' open' : ''} style="margin:0 0 10px;padding:0 18px;border:1px solid #e6c27a66;border-radius:10px;background:#141a3f;"><summary style="padding:13px 0;cursor:pointer;font:700 18px/1.3 ${T};color:${gold};">${n}</summary><p style="margin:0 0 16px;font:400 17px/1.6 ${T};color:${pale};">${t}</p></details>`;
    return `<div style="padding:8px;background:#0e1230;"><div style="padding:30px clamp(12px,4vw,26px) 26px;border:1px solid #e6c27a88;border-radius:14px;background:radial-gradient(circle at 12% 7%,#fff 0 1px,transparent 1.5px),radial-gradient(circle at 86% 12%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 71% 4%,#ffffffb0 0 1px,transparent 1.5px),radial-gradient(circle at 30% 14%,#ffffffb0 0 1px,transparent 1.5px),radial-gradient(ellipse at 50% 0,#2c3680,transparent 62%);">
<div style="width:54px;height:54px;margin:0 auto 14px;border-radius:50%;box-shadow:inset -13px 5px 0 0 ${gold};"></div><h2 style="margin:0;text-align:center;font:700 clamp(28px,8vw,48px)/1.1 ${N};color:${gold};">Character name</h2><p style="margin:12px auto 26px;max-width:440px;text-align:center;font:italic 400 19px/1.5 ${T};color:${pale};">A line the character would say.</p>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,2vw,12px);margin:0 0 26px;">${card('Before', 1)}${card('Now', 2)}${card('After', 3)}</div><p style="margin:0 0 22px;font:400 18px/1.65 ${T};color:${pale};">Your text. Each card can stand for a scene, a side of the character or a choice.</p>
${more('First card', 'Your text about the first card.', 1)}${more('Second card', 'Your text about the second card.')}${more('Third card', 'Your text about the third card.')}<div style="margin:22px 0 0;text-align:center;"><a href="${LINK}" style="font:700 17px/1.3 ${T};color:${gold};">Link 1</a></div></div></div>`;
  })();

  /* ---------- пустые каркасы: серые, только раскладка ---------- */
  const F = 'Lexend,sans-serif', P1 = '#24262c', P2 = '#33363e', LN = '#4a4e59', TX = '#e4e6eb', DIM = '#a9adb8', gray = (w, ht) => img(w, ht, '3d414b', 'a9adb8'), wrap = s => `<div style="padding:clamp(14px,4vw,24px);border-radius:12px;background:${P1};font:400 16px/1.6 ${F};color:${TX};">${s}</div>`;
  const hh = (t, c = 'center') => `<h2 style="margin:0 0 14px;text-align:${c};font:600 clamp(26px,7vw,38px)/1.15 ${F};color:${TX};">${t}</h2>`, para = t => `<p style="margin:0 0 16px;">${t}</p>`, sub = t => `<h3 style="margin:22px 0 12px;font:600 20px/1.3 ${F};color:${TX};">${t}</h3>`;
  const links = `<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:20px 0 0;">${[1, 2].map(n => `<a href="${LINK}" style="padding:10px 22px;border:1px solid ${LN};border-radius:8px;background:${P2};color:${TX};text-decoration:none;">Link ${n}</a>`).join('')}</div>`;
  const grid = L => `<div style="display:grid;grid-template-columns:minmax(80px,auto) minmax(0,1fr);gap:8px 16px;align-content:start;">${L.map(([a, b]) => `<div style="color:${DIM};">${a}</div><div>${b}</div>`).join('')}</div>`, fold = (n, name, open) => `<details${name ? ` name="${name}"` : ''}${open ? ' open' : ''} style="margin:0 0 8px;padding:0 16px;border:1px solid ${LN};border-radius:8px;background:${P2};"><summary style="padding:12px 0;cursor:pointer;font-weight:600;color:${TX};">${n}</summary><p style="margin:0 0 14px;">Your text</p></details>`;
  const column = wrap(hh('Title') + `<div style="margin:0 0 16px;">${gray(800, 450)}</div>` + para('Your text') + sub('Subtitle') + para('Your text') + links);
  const cover = wrap(`<div style="display:grid;margin:0 0 18px;overflow:hidden;border-radius:8px;"><div style="grid-area:1/1;display:grid;">${gray(800, 520)}</div><div style="grid-area:1/1;align-self:end;padding:60px 18px 14px;background:linear-gradient(transparent,#0c0d10e0);">${hh('Title', 'left')}</div></div><div style="display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;"><div style="flex:1 1 170px;min-width:0;">${gray(500, 640)}</div><div style="flex:1.5 1 230px;min-width:0;">${grid([['Label', 'Your text'], ['Label', 'Your text'], ['Label', 'Your text']])}</div></div>` + sub('Subtitle') + para('Your text'));
  const tabs = wrap(hh('Title') + para('Your text') + fold('Tab 1', 'tabs', 1) + fold('Tab 2', 'tabs') + fold('Tab 3', 'tabs') + links);
  const scenes = wrap(hh('Title') + para('Your text') + `<div style="display:flex;flex-wrap:wrap;gap:12px;">${[1, 2, 3, 4].map(n => `<div style="flex:1 1 210px;min-width:0;border:1px solid ${LN};border-radius:8px;overflow:hidden;background:${P2};">${gray(500, 300)}<div style="padding:12px 14px;"><p style="margin:0 0 4px;font-weight:600;">Scene ${n}</p><p style="margin:0;color:${DIM};">Your text</p></div></div>`).join('')}</div>` + sub('Subtitle') + fold('Question') + fold('Question'));

  const DONE = { file: ['Дело', 'Бумага, штамп и фото на полях', file, '#c8a86b', '#efe6cf', '#a3271d'], bill: ['Афиша', 'Огромное имя, роли и акты', bill, '#d8361f', '#fff3dc', '#17110f'], chat: ['Переписка', 'Мессенджер: персонаж пишет первым', chat, '#cfe3dc', '#ffffff', '#2f7d6b'], cards: ['Три карты', 'Ночное небо, арки и золото', cards, '#0e1230', '#2c3680', '#e6c27a'] };
  const BARE = { column: ['Одна колонка', 'Заголовок, картинка, текст, ссылки', column], cover: ['Обложка и анкета', 'Имя на картинке, ниже портрет и сведения', cover], tabs: ['Вкладки', 'Открыта всегда одна, остальные свёрнуты', tabs], scenes: ['Сцены карточками', 'Четыре карточки и вопросы', scenes] }, ALL = { ...DONE, ...BARE }, map = f => Object.fromEntries(Object.entries(ALL).map(([k, x]) => [k, f(x)]));
  const sketch = ([, , , a = P1, b = P2, c = LN]) => `<svg viewBox="0 0 160 116"><rect width="160" height="116" fill="${a}"/><rect x="34" y="12" width="92" height="12" rx="3" fill="${c}"/><rect x="14" y="34" width="132" height="44" rx="4" fill="${b}"/><rect x="14" y="88" width="132" height="6" rx="3" fill="${b}"/><rect x="14" y="100" width="90" height="6" rx="3" fill="${b}"/></svg>`;
  /* Полка шаблонов общая: она спрашивает список у JPProfiles */
  Object.assign(JPProfiles, { LIST: map(x => ({ name: x[0] })), ABOUT: map(x => x[1]), THUMB: map(sketch), GROUPS: [['Готовые шаблоны', Object.keys(DONE)], ['Пустые каркасы', Object.keys(BARE)]], make: k => Object.assign(JP.blank(), { html: B.mini(ALL[k][2]) }) });

  /* ---------- подложка: оформляет самый внешний блок ---------- */
  const NONE = ['background', 'background-color', 'border', 'outline', 'outline-offset', 'box-shadow', 'border-radius', 'padding'], pad = 'clamp(16px,4.5vw,30px)';
  const UNDER = {
    plain: ['Ночь', { background: '#14121b', 'border-radius': '14px', padding: pad }], dusk: ['Закат', { background: 'linear-gradient(170deg,#2b1744,#6b2346 58%,#b4492f)', 'border-radius': '14px', padding: pad }],
    frame: ['Двойная рамка', { background: '#15110f', border: '1px solid #c39b5a', outline: '1px solid #c39b5a88', 'outline-offset': '-8px', padding: 'clamp(20px,5.5vw,34px)' }], stars: ['Звёзды', { background: 'radial-gradient(circle at 20px 30px,#fff 0 1px,transparent 1.5px) 0 0/130px 150px,radial-gradient(circle at 90px 110px,#ffffffa0 0 1px,transparent 1.5px) 0 0/170px 190px,linear-gradient(#0b1030,#1c1840)', 'border-radius': '14px', padding: pad }],
    grid: ['Клетка', { background: 'linear-gradient(#ffffff12 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#ffffff12 1px,transparent 1px) 0 0/24px 24px,#17242b', padding: pad }], scan: ['Старый экран', { background: 'repeating-linear-gradient(0deg,#00000059 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,#12301d,#050b07)', 'box-shadow': 'inset 0 0 50px #000000b0', 'border-radius': '10px', padding: pad }],
    glow: ['Свечение по краю', { background: '#120d1c', border: '1px solid #b98cff', 'box-shadow': 'inset 0 0 26px #b98cff66', 'border-radius': '16px', padding: pad }], pic: ['Картинка с затемнением', { background: "linear-gradient(#0b0a10b8,#0b0a10d9),url('https://placehold.co/900x1400/3a2f55/8d7bb5?text=Picture') center/cover no-repeat", 'border-radius': '14px', padding: pad }]
  };
  const css = o => Object.entries(o).map(([k, v]) => k + ':' + v).join(';').replace(/"/g, '&quot;');
  /* Самый внешний блок. Если Bio лежит россыпью, вокруг него ставится один общий */
  const rootOf = R => (R.children.length === 1 && R.firstElementChild.localName === 'div' && ![...R.childNodes].some(n => n.nodeType === 3 && n.data.trim()) ? R.firstElementChild : null);
  const underNow = () => { const r = rootOf(JP.tpl(JP.S.html).content); return r ? Object.keys(UNDER).find(k => Object.entries(UNDER[k][1]).every(([p, v]) => B.getCss(r, p) === v)) || '' : ''; };
  const wearUnder = k => {
    if (!JP.S.html.trim()) return JP.toast('Сначала добавьте блок или откройте шаблон'); const o = k ? UNDER[k][1] : {};
    JP.change(S => { const t = JP.tpl(S.html), R = t.content; let r = rootOf(R); if (!r) { r = document.createElement('div'); r.append(...R.childNodes); R.append(r); JP.sel = JP.sel.map(d => (d.bio === undefined ? d : { bio: d.bio + 1 })); } NONE.forEach(p => B.setCss(r, p, '')); Object.entries(o).forEach(([p, v]) => B.setCss(r, p, v)); S.html = t.innerHTML; }); JP.emit('state'); JP.area.look();
  };

  /* ---------- варианты частей ---------- */
  const PARTS = {
    heads: ['Заголовки', [
      ['Золотая линия', `<div style="margin:0 0 16px;text-align:center;"><h2 style="margin:0;font:600 clamp(28px,8vw,44px)/1.1 Cinzel,serif;color:#e6c27a;">Title</h2><div style="width:60%;height:1px;margin:12px auto 0;background:linear-gradient(90deg,transparent,#e6c27a,transparent);"></div></div>`],
      ['Плашка', `<h2 style="margin:0 0 16px;padding:12px 18px;background:#d8361f;font:400 clamp(26px,7vw,40px)/1.1 'Abril Fatface',serif;color:#fff3dc;">Title</h2>`],
      ['Неон', `<h2 style="margin:0 0 16px;text-align:center;font:400 clamp(26px,7.5vw,42px)/1.15 Monoton,sans-serif;color:#ffe3f7;text-shadow:0 0 6px #ff5cc8,0 0 22px #ff5cc8;">Title</h2>`],
      ['Терминал', `<h2 style="margin:0 0 16px;padding:0 0 6px;border-bottom:2px dashed #2f8f56;font:400 clamp(28px,8vw,42px)/1 VT323,monospace;color:#8dffb0;">&gt; Title_</h2>`],
      ['От руки', `<h2 style="margin:0 0 16px;font:700 clamp(34px,10vw,56px)/1 Caveat,cursive;color:#ffd9a8;transform:rotate(-2deg);">Title</h2>`]
    ]],
    lines: ['Разделители', [
      ['Ромб', `<div style="display:flex;align-items:center;gap:14px;margin:22px 0;"><div style="flex:1;height:1px;background:linear-gradient(90deg,transparent,#e6c27a);"></div><div style="width:9px;height:9px;background:#e6c27a;transform:rotate(45deg);"></div><div style="flex:1;height:1px;background:linear-gradient(90deg,#e6c27a,transparent);"></div></div>`],
      ['Пунктир', `<div style="margin:22px 0;border-top:3px dotted #8fb7ff;"></div>`],
      ['Волна', `<div style="height:14px;margin:22px 0;background:radial-gradient(circle at 12px -4px,transparent 11px,#ff9db8 12px 14px,transparent 15px) 0 0/24px 14px repeat-x;"></div>`],
      ['Полосы', `<div style="height:14px;margin:22px 0;background:repeating-linear-gradient(135deg,#f5b82e 0 12px,#17110f 12px 24px);"></div>`]
    ]],
    folds: ['Раскрывашки', [
      ['Папка', `<details style="margin:0 0 14px;"><summary style="display:inline-block;padding:9px 18px;border-radius:9px 9px 0 0;background:#dcc08a;cursor:pointer;font:400 16px/1.3 'Special Elite',monospace;color:#2b2620;">Open the file</summary><div style="padding:16px 18px;background:#efe6cf;font:400 16px/1.6 'Special Elite',monospace;color:#2b2620;">Your text</div></details>`],
      ['Стекло', `<details style="margin:0 0 14px;padding:0 18px;border:1px solid #ffffff40;border-radius:16px;background:linear-gradient(135deg,#ffffff2b,#ffffff0d);"><summary style="padding:14px 0;cursor:pointer;font:600 17px/1.3 Lexend,sans-serif;color:#fff;">Open me</summary><p style="margin:0 0 16px;font:400 16px/1.6 Lexend,sans-serif;color:#ffffffd9;">Your text</p></details>`],
      ['Команда', `<details style="margin:0 0 14px;padding:0 14px;border:2px solid #2f8f56;background:#07130b;"><summary style="padding:9px 0;cursor:pointer;font:400 22px/1.2 VT323,monospace;color:#8dffb0;">run scene.txt</summary><p style="margin:0 0 12px;font:400 20px/1.3 VT323,monospace;color:#c9ffd9;">Your text</p></details>`],
      ['Вопрос и ответ', `<details style="margin:0 0 14px;border-top:1px solid #ffffff40;border-bottom:1px solid #ffffff40;"><summary style="padding:14px 0;cursor:pointer;font:italic 600 20px/1.3 Fraunces,serif;color:#f3e9ff;">A question?</summary><p style="margin:0 0 16px;font:400 17px/1.6 'Crimson Text',serif;color:#dcd2ea;">Your answer</p></details>`]
    ]],
    facts: ['Анкеты', [
      ['Точки до края', `<div style="margin:0 0 14px;font:400 16px/1.5 'DM Sans',sans-serif;color:#f1ece4;">${[['Age', '27'], ['Height', 'Your text'], ['Work', 'Your text']].map(([a, b]) => `<div style="display:flex;align-items:baseline;gap:10px;padding:6px 0;"><span style="color:#c7b8a4;">${a}</span><span style="flex:1;border-bottom:2px dotted #ffffff45;"></span><span>${b}</span></div>`).join('')}</div>`],
      ['Плитки', `<div style="display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px;">${[['27', 'Age'], ['178', 'Height'], ['A+', 'Blood']].map(([a, b]) => `<div style="flex:1 1 90px;min-width:0;padding:14px 8px;border-radius:12px;background:#ffffff14;text-align:center;"><div style="font:700 28px/1.1 Montserrat,sans-serif;color:#ffcf8a;">${a}</div><div style="font:400 14px/1.4 Montserrat,sans-serif;color:#e6dfd4;">${b}</div></div>`).join('')}</div>`],
      ['Шкалы', `<div style="display:grid;gap:12px;margin:0 0 14px;font:500 15px/1.3 Jura,sans-serif;color:#d7f3ff;">${[['Trust', 20], ['Patience', 45], ['Anger', 85]].map(([a, n]) => `<div><div style="margin:0 0 5px;">${a}</div><div style="height:8px;border-radius:8px;background:#ffffff1f;"><div style="width:${n}%;height:8px;border-radius:8px;background:linear-gradient(90deg,#3fb7e8,#a8f0ff);"></div></div></div>`).join('')}</div>`]
    ]],
    talks: ['Реплики и письма', [
      ['Пузыри', `<div style="display:grid;gap:9px;margin:0 0 14px;font:400 15px/1.5 Lexend,sans-serif;"><div style="justify-self:start;max-width:80%;padding:10px 15px;border-radius:18px 18px 18px 5px;background:#fff;color:#17302b;">Your text</div><div style="justify-self:end;max-width:80%;padding:10px 15px;border-radius:18px 18px 5px 18px;background:#2f7d6b;color:#fff;">Your answer</div></div>`],
      ['Письмо', `<div style="margin:0 0 14px;padding:22px 24px;background:repeating-linear-gradient(#fbf6e6 0 31px,#b9cbe0 31px 32px);font:400 23px/32px Caveat,cursive;color:#27324d;"><p style="margin:0;">Your letter goes here.</p><p style="margin:0;text-align:right;">Name</p></div>`],
      ['Большая цитата', `<div style="margin:0 0 14px;text-align:center;"><div style="height:44px;font:400 88px/1 'Abril Fatface',serif;color:#e4572e;">“</div><p style="margin:0;font:italic 400 clamp(21px,5.6vw,28px)/1.35 Fraunces,serif;color:#f7ead9;">A line the character would say.</p></div>`],
      ['Титры', `<div style="margin:0 0 14px;padding:16px 14px;background:#000;text-align:center;font:500 18px/1.45 'DM Sans',sans-serif;color:#ffe45c;">Name: a line in the subtitles.</div>`]
    ]],
    links: ['Кнопки', [
      ['Наклейка', `<div style="margin:16px 0;text-align:center;"><a href="${LINK}" style="display:inline-block;padding:11px 24px;background:#ffe45c;font:700 17px/1.2 'DM Sans',sans-serif;color:#17110f;text-decoration:none;transform:rotate(-2deg);box-shadow:5px 5px 0 #17110f;">Link 1</a></div>`],
      ['Контур', `<div style="margin:16px 0;text-align:center;"><a href="${LINK}" style="display:inline-block;padding:11px 28px;border:1px solid #e6c27a;font:600 16px/1.2 Cinzel,serif;color:#e6c27a;text-decoration:none;">Link 1</a></div>`],
      ['Два в ряд', `<div style="display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;">${[1, 2].map(n => `<a href="${LINK}" style="flex:1 1 130px;padding:13px 12px;border-radius:12px;background:#ffffff1a;text-align:center;font:600 15px/1.2 Lexend,sans-serif;color:#fff;text-decoration:none;">Link ${n}</a>`).join('')}</div>`]
    ]]
  };

  /* ---------- плитки: вид собран отдельно от стилей песочницы ---------- */
  let fonts = null; const font = () => { if (!fonts) document.head.append(fonts = h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Caveat:wght@400;700&family=Cinzel:wght@600&family=Crimson+Text&family=DM+Sans:wght@400;500;700&family=Fraunces:ital,wght@0,400;1,400;1,600&family=Jura:wght@500&family=Lexend:wght@400;600&family=Monoton&family=Montserrat:wght@400;700&family=Special+Elite&family=VT323&display=swap' })); };
  const mini = (html, bg) => { font(); const s = h('span', { class: 'biomini', 'aria-hidden': 'true' }); s.attachShadow({ mode: 'open' }).innerHTML = `<div inert style="box-sizing:border-box;width:100%;zoom:.5;padding:${bg ? 0 : '14px 16px 0'};background:#1b1724;line-height:1.5;color:#eee;">${html}</div>`; return s; };
  const tile = (n, html, go, on, bg) => h('button', { class: 'biotile', type: 'button', 'aria-pressed': on === undefined ? null : String(on), onclick: go }, mini(html, bg), h('span', {}, n));
  const under = () => { const now = underNow(); return [h('p', { class: 'hint' }, 'Меняет самый внешний блок Bio. Цвет текста остаётся прежним.'), h('div', { class: 'biotiles two2' }, Object.entries(UNDER).map(([k, [n, o]]) => tile(n, `<div style="height:104px;box-sizing:border-box;${css(o)}"></div>`, () => wearUnder(k), now === k, true))), h('button', { class: 'btn full', type: 'button', onclick: () => wearUnder('') }, 'Убрать подложку')]; };
  const part = (t, own, body) => ({ t, own, body });
  window.JPBioReady = {
    ALL, UNDER, PARTS,
    P: { under: part('Фон и рамка', () => !!underNow(), under), ...Object.fromEntries(Object.entries(PARTS).map(([k, [t, L]]) => [k, part(t, () => false, () => [h('div', { class: 'biotiles' }, L.map(([n, html]) => tile(n, html, () => JP.area.add(html))))])])) },
    HOME: { whole: ['Bio целиком', []], under: ['Подложка', ['under']], parts: ['Части', Object.keys(PARTS)] }, OPEN: ['under', 'heads', 'lines']
  };
})();
