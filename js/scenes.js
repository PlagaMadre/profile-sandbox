/* «Сразу красиво»: крупные эффекты одним нажатием. Хранятся одной отметкой --jp-scene, правила собираются при каждой сборке.
   Рисуем только там, где ни один шаблон не рисует сам: слои обёртки карточки и страницы. Поэтому эффекты встают на любой профиль. */
(function () {
  const { rules, mix } = JPForms, MARK = '--jp-scene', AT = '.profile-page-flex';
  const LISTS = '.pp-cc-list-container', CARD = '.pp-cc-wrapper', HOV = CARD + ':hover', ST = '.profile-character-card-stack', COVER = '.profile-character-card-avatar-aspect-ratio', PIC = '.profile-character-card-avatar-aspect-ratio img', NICK = '.pp-uc-title', SKY = AT + '::before';
  const layer = more => 'content: ""; display: block; position: absolute; z-index: 6; inset: 0; pointer-events: none; border-radius: inherit; ' + more;
  const sky = more => [[AT, 'position: relative; z-index: 0'], [SKY, 'content: ""; display: block; position: fixed; z-index: -1; inset: 0; pointer-events: none; ' + more]];
  /* Соседние по кругу оттенки к выбранному цвету */
  const turn = (hex, deg) => { const t = JPFlat.read(hex) || { r: 255, g: 89, b: 211 }, r = t.r / 255, g = t.g / 255, b = t.b / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n; let h = !d ? 0 : x === r ? (g - b) / d % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; h = ((h * 60 + deg) % 360 + 360) % 360; const s = Math.max(.6, x ? d / x : 0), v = Math.max(.85, x), f = k => { const q = (k + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(q, 4 - q, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(5) + f(3) + f(1); };

  const TILT = ['@keyframes js-tilt', 'from { transform: perspective(700px) rotateX(7deg) rotateY(-11deg); } to { transform: perspective(700px) rotateX(-6deg) rotateY(11deg); }'];
  /* Тёмный вариант цвета: для ника на светлой странице */
  const deep = hex => { const t = JPFlat.read(hex); return '#' + [t.r, t.g, t.b].map(x => Math.round(x * .42).toString(16).padStart(2, '0')).join(''); };
  /* css(c, o): c — цвет, o.also(анимация) — добавить её к выходу карточек, чтобы выход не проигрывался заново */
  const SCENES = {
    card: ['Карточка под курсором', {
      holo: { t: 'Голограмма', css: (c, o) => [[`${ST}::after`, layer(`opacity: 0; mix-blend-mode: hard-light; background: repeating-linear-gradient(115deg, transparent 0 5px, rgba(255, 255, 255, .16) 5px 6px), linear-gradient(115deg, transparent 20%, #ff5fd2 34%, #ffe45c 42%, #5cffb1 50%, #5cc8ff 58%, #b77cff 66%, transparent 80%) 0% 0% / 260% 260%; transition: opacity .35s ease`)], [`${HOV} ${ST}::after`, 'opacity: .5; animation: js-foil 2.6s ease-in-out infinite alternate'], [`${HOV} ${ST}`, 'animation: js-tilt 3s ease-in-out infinite alternate'], [`${HOV}`, `z-index: 5`], ['@keyframes js-foil', 'from { background-position: 0% 0%; } to { background-position: 100% 100%; }'], TILT] },
      focus: { t: 'Прожектор', css: c => [[ST, 'transition: filter .45s ease, transform .45s ease'], [`${LISTS}:has(${HOV}) ${CARD}:not(:hover) ${ST}`, 'filter: grayscale(1) brightness(.38) blur(1.5px); transform: scale(.96)'], [`${HOV} ${ST}`, `filter: drop-shadow(0 0 26px ${mix(c, 75)}) brightness(1.08)`]] },
      glitch: { t: 'Глитч', css: (c, o) => [[`${ST}::after`, layer(`opacity: 0; mix-blend-mode: screen; background: repeating-linear-gradient(0deg, rgba(255, 255, 255, .13) 0 1px, transparent 1px 4px), linear-gradient(90deg, ${mix(c, 60)}, transparent 30% 70%, ${mix(turn(c, 180), 60)})`)], [`${HOV} ${ST}::after`, 'opacity: 1; animation: js-slip .9s steps(1) infinite'], [`${HOV} ${COVER}`, 'animation: js-cut .9s steps(1) infinite'], ['@keyframes js-slip', '0%, 100% { transform: none; } 12% { transform: translateX(10px); } 20% { transform: translateX(-12px) scaleY(1.03); } 28% { transform: none; } 70% { transform: translateX(7px); } 76% { transform: translateX(-5px); } 80% { transform: none; }'], ['@keyframes js-cut', '0%, 100% { clip-path: inset(0); transform: none; } 10% { clip-path: polygon(0 0, 100% 0, 100% 22%, 94% 22%, 94% 34%, 100% 34%, 100% 100%, 5% 100%, 5% 61%, 0 61%); transform: translateX(-6px); } 18% { clip-path: polygon(0 0, 93% 0, 93% 48%, 100% 48%, 100% 100%, 0 100%, 0 80%, 7% 80%, 7% 66%, 0 66%); transform: translateX(7px) skewX(-3deg); } 26% { clip-path: inset(0); transform: none; } 72% { clip-path: polygon(0 0, 100% 0, 100% 70%, 92% 70%, 92% 82%, 100% 82%, 100% 100%, 0 100%); transform: translateX(4px); } 78% { clip-path: inset(0); transform: none; }']] },
      fire: { t: 'Огонь по кругу', css: c => { const a = c, b = turn(c, -40), g = (x, y) => `box-shadow: ${x}px ${y}px 26px 2px ${a}, ${-x}px ${-y}px 26px 2px ${b};`; return [[HOV, 'z-index: 5; overflow: visible'], [`${ST}::before`, 'content: ""; display: block; position: absolute; z-index: -1; inset: 0; pointer-events: none; border-radius: inherit; opacity: 0; transition: opacity .3s ease'], [`${HOV} ${ST}::before`, 'opacity: 1; animation: js-orbit 1.8s linear infinite'], ['@keyframes js-orbit', `0%, 100% { ${g(0, -13)} } 25% { ${g(13, 0)} } 50% { ${g(0, 13)} } 75% { ${g(-13, 0)} }`]]; } },
      shade: { t: 'Из тени', css: c => [[PIC, 'transition: filter .5s ease, transform .9s cubic-bezier(.2, .8, .2, 1)'], [`${CARD}:not(:hover) ${PIC}`, 'filter: grayscale(1) contrast(1.5) brightness(.32)'], [`${HOV} ${PIC}`, 'filter: none; transform: scale(1.08)'], [`${ST}::after`, layer(`opacity: 0; background: radial-gradient(circle at 50% 35%, #ffffff, ${mix(c, 80)} 35%, transparent 70%)`)], [`${HOV} ${ST}::after`, 'animation: js-flash .7s ease-out'], ['@keyframes js-flash', '0% { opacity: .95; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.25); }']] }
    }],
    sky: ['Фон страницы', {
      aurora: { t: 'Северное сияние', css: c => { const a = mix(c, 55), b = mix(turn(c, -35), 48), d = mix(turn(c, -75), 45); return [...sky(`inset: -20%; filter: blur(40px); background: radial-gradient(42% 34% at 22% 28%, ${a}, transparent 70%), radial-gradient(38% 42% at 78% 22%, ${b}, transparent 70%), radial-gradient(46% 36% at 60% 82%, ${d}, transparent 70%); animation: js-aurora 16s ease-in-out infinite alternate`), ['@keyframes js-aurora', '0% { transform: translate(-6%, -4%) rotate(0deg) scale(1); } 50% { transform: translate(7%, 5%) rotate(14deg) scale(1.18); } 100% { transform: translate(-3%, 8%) rotate(-10deg) scale(1.06); }']]; } },
      synth: { t: 'Неоновая сетка', css: c => [...sky(`inset: 52% -60% -30%; background: linear-gradient(to bottom, transparent, ${mix(c, 22)}), repeating-linear-gradient(90deg, ${c} 0 2px, transparent 2px 80px), repeating-linear-gradient(0deg, ${c} 0 2px, transparent 2px 80px); -webkit-mask-image: linear-gradient(to bottom, transparent, #000 45%); mask-image: linear-gradient(to bottom, transparent, #000 45%); transform: perspective(420px) rotateX(62deg); transform-origin: 50% 0; animation: js-road 2.4s linear infinite`), [`${AT}::after`, `content: ""; display: block; position: fixed; z-index: -1; left: 0; right: 0; top: 52%; height: 180px; margin-top: -120px; pointer-events: none; background: radial-gradient(50% 50% at 50% 60%, ${mix(c, 55)}, transparent)`], ['@keyframes js-road', 'from { background-position: 0 0, 0 0, 0 0; } to { background-position: 0 0, 0 0, 0 80px; }']] },
      rays: { t: 'Лучи', css: c => [...sky(`inset: auto; left: 50%; top: 0; width: 260vmax; height: 260vmax; margin: -130vmax 0 0 -130vmax; background: repeating-conic-gradient(${mix(c, 26)} 0deg 7deg, transparent 11deg 22deg, ${mix(turn(c, -30), 22)} 26deg 31deg, transparent 35deg 45deg); -webkit-mask-image: radial-gradient(closest-side, #000, transparent 85%); mask-image: radial-gradient(closest-side, #000, transparent 85%); animation: js-rays 90s linear infinite`), ['@keyframes js-rays', 'to { transform: rotate(360deg); }']] },
      embers: { t: 'Угольки', css: c => { const dot = (x, y, r, k) => `radial-gradient(circle at ${x}px ${y}px, ${k} ${r}px, ${mix(c, 45)} ${r + 1}px, transparent ${r * 4}px)`; return [...sky(`background-image: ${[[40, 60, 2, '#fff3d6'], [150, 210, 1.5, c], [90, 330, 2.4, turn(c, 25)], [210, 420, 1.2, '#fff3d6'], [260, 130, 1.8, turn(c, -20)]].map(q => dot(...q)).join(', ')}, linear-gradient(to top, ${mix(c, 38)}, transparent 45%); background-size: 230px 480px, 310px 480px, 270px 480px, 350px 480px, 390px 480px, 100% 100%; animation: js-embers 9s linear infinite`), ['@keyframes js-embers', 'from { background-position: 0 0, 0 0, 0 0, 0 0, 0 0, 0 0; } to { background-position: 60px -480px, -40px -960px, 30px -480px, -60px -960px, 50px -480px, 0 0; }']]; } }
    }],
    come: ['Выход карточек', {
      deal: { t: 'Раздача карт', from: 'opacity: 0; transform: translate(-60vw, 50vh) rotate(-50deg);', sec: .75, ease: 'cubic-bezier(.2, .9, .25, 1)' },
      deep: { t: 'Из глубины', from: 'opacity: 0; transform: perspective(700px) translateZ(-900px) rotateX(55deg);', sec: .9, ease: 'cubic-bezier(.15, .9, .3, 1.15)' },
      door: { t: 'Двери открываются', from: 'opacity: 0; transform: perspective(900px) rotateY(-100deg);', sec: .85, ease: 'cubic-bezier(.3, .8, .3, 1)' }
    }]
  };

  /* ---------- эффекты для текста ----------
     Отметка --jp-text лежит у самого текста: вид, цвет и «pale», если надпись тёмная. clip — буквы залиты фоном,
     поэтому такой вид не ставится туда, где фон уже занят (кнопки, плашки). Тени в em: растут вместе с буквами. */
  const TM = '--jp-text', ink = (c, o) => o.pale ? deep(c) : '#ffffff', kin = '; color: inherit; -webkit-text-fill-color: inherit; background: none';
  const fill = (g, size, run) => [`color: transparent; -webkit-text-fill-color: transparent; text-shadow: none; background: linear-gradient(${g}) 0% 50% / ${size} 100%; -webkit-background-clip: text; background-clip: text; animation: ${run}`, 'text-shadow: none' + kin];
  const lit = (col, sh, run) => [`color: ${col}; -webkit-text-fill-color: ${col}; ${sh}; animation: ${run}`, 'color: inherit; -webkit-text-fill-color: inherit; text-shadow: inherit'];
  const TEXT = {
    neon: { t: 'Неоновая трубка', css: (c, o) => lit(ink(c, o), 'text-shadow: ' + (o.pale ? `0 0 .07em ${c}, 0 0 .45em ${c}, 0 0 .9em ${mix(c, 70)}` : `0 0 .18em #ffffff, 0 0 .5em ${c}, 0 0 1.1em ${c}, 0 0 2em ${c}`), 'js-tube 5s linear infinite') },
    metal: { t: 'Жидкий металл', clip: 1, css: (c, o) => { const q = x => o.pale ? deep(x) : x, w = o.pale ? turn(c, 0) : '#ffffff'; return fill(`100deg, ${q(turn(c, -25))} 0%, ${w} 18%, ${q(c)} 34%, ${q(turn(c, 40))} 50%, ${w} 66%, ${q(turn(c, -25))} 100%`, '300%', 'js-pour 5s linear infinite'); } },
    split: { t: 'Сбой сигнала', css: c => [`--tx: ${c}; --tx2: ${turn(c, 180)}; text-shadow: .07em 0 0 ${c}~; animation: js-split 2.4s steps(1) infinite`, 'text-shadow: inherit'] },
    flame: { t: 'Пламя', css: (c, o) => lit(ink(c, o), `--tx: ${c}; --tx2: ${turn(c, -30)}; text-shadow: 0 0 .15em #ffe08a, 0 -.2em .3em ${c}~`, 'js-flame 1.4s ease-in-out infinite alternate') },
    solid: { t: 'Объёмные буквы', css: (c, o) => lit(ink(c, o), `--tx: ${o.pale ? c : turn(c, 0)}; --tx2: ${o.pale ? mix(c, 45) : deep(c)}; text-shadow: .06em .06em 0 ${c}~`, 'js-solid 3.5s ease-in-out infinite alternate') },
    hollow: { t: 'Пустой контур', css: (c, o) => { const k = o.pale ? deep(c) : c; return [`--tx: ${mix(k, 70)}; color: ${mix(k, 14)}; -webkit-text-fill-color: ${mix(k, 14)}; -webkit-text-stroke: max(1px, .035em) ${k}; text-shadow: none~; animation: js-hollow 2.6s ease-in-out infinite alternate`, 'color: inherit; -webkit-text-fill-color: inherit; text-shadow: inherit']; } },
    rainbow: { t: 'Радуга', clip: 1, css: (c, o) => fill('90deg, ' + [0, 60, 120, 180, 240, 300, 360].map(d => o.pale ? deep(turn(c, d)) : turn(c, d)).join(', '), '200%', 'js-rainbow 6s linear infinite') },
    gleam: { t: 'Блик по буквам', clip: 1, css: (c, o) => { const k = o.pale ? deep(c) : c, w = o.pale ? c : '#ffffff'; return fill(`100deg, ${k} 0% 42%, ${w} 50%, ${k} 58% 100%`, '300%', 'js-pour 4s linear infinite reverse'); } },
    echo: { t: 'Эхо', css: c => [`--tx: ${mix(c, 60)}; --tx2: ${mix(turn(c, 60), 50)}; text-shadow: none~; animation: js-echo 3s ease-in-out infinite`, 'text-shadow: inherit'] },
    type: { t: 'Печатная машинка', css: (c, o) => { const k = o.pale ? deep(c) : c; return [`color: ${k}; -webkit-text-fill-color: ${k}; animation: js-type 7s steps(1) infinite`, 'color: inherit; -webkit-text-fill-color: inherit']; } }
  };
  const TKF = (() => {
    const s = (x, y) => `text-shadow: ${x}em ${y}em 0 var(--tx), ${-x}em ${-y}em 0 var(--tx2);`, side = k => 'text-shadow: ' + [1, 2, 3, 4, 5].map(n => `${(k * n * .03).toFixed(2)}em ${(n * .03).toFixed(2)}em 0 var(--tx${n > 3 ? 2 : ''})`).join(', ') + ';';
    const fire = (a, b, d) => `text-shadow: 0 0 .12em #fff3c4, ${a}em -.12em .18em #ffcf4a, ${b}em -.3em .32em var(--tx), ${d}em -.55em .5em var(--tx2);`, N = 16;
    return {
      'js-tube': '0%, 7%, 11%, 46%, 50%, 100% { opacity: 1; } 8%, 10% { opacity: .35; } 48% { opacity: .55; }', 'js-pour': 'from { background-position: 0% 50%; } to { background-position: 150% 50%; }', 'js-rainbow': 'from { background-position: 0% 50%; } to { background-position: 200% 50%; }',
      'js-split': `0%, 100% { ${s(.07, 0)} transform: none; } 6% { ${s(-.22, .04)} transform: translateX(3px) skewX(-8deg); } 10% { ${s(.18, -.07)} transform: translateX(-4px); } 14% { ${s(.07, 0)} transform: none; } 58% { ${s(-.11, .07)} transform: skewX(12deg); } 62% { ${s(.07, 0)} transform: none; }`,
      'js-flame': `0% { ${fire(.03, -.06, .1)} } 35% { ${fire(-.05, .08, -.06)} } 70% { ${fire(.06, .02, -.12)} } 100% { ${fire(-.03, -.09, .05)} }`, 'js-solid': `from { ${side(-1)} } to { ${side(1)} }`,
      'js-hollow': 'from { text-shadow: 0 0 0 transparent; } to { text-shadow: 0 0 .5em var(--tx); }', 'js-echo': '0%, 100% { text-shadow: 0 0 0 transparent, 0 0 0 transparent; } 50% { text-shadow: .28em .12em 0 var(--tx), -.28em -.12em 0 var(--tx2); }',
      'js-type': Array.from({ length: N + 1 }, (_, i) => `${Math.round(i * 40 / N * 10) / 10}% { clip-path: inset(-.4em ${Math.round((1 - i / N) * 1000) / 10}% -.4em 0); }`).join(' ') + ' 100% { clip-path: inset(-.4em 0 -.4em 0); }'
    };
  })();
  const PLACES = [[NICK, 'Ник'], ['.pp-uc-followers-count', 'Подписчики'], ['.pp-uc-member-since', 'Дата регистрации'], ['.pp-cc-name', 'Имена ботов'], ['.pp-cc-creator-name', 'Имя автора на карточках'], ['.pp-cc-description', 'Описания ботов']];
  let spot = NICK;
  const parse = v => { const o = { id: '', c: '', pale: false }; (v || '').replace(/"/g, '').split(' ').forEach(x => { if (TEXT[x]) o.id = x; else if (x === 'pale') o.pale = true; else if (/^c=#[0-9a-f]{6}$/i.test(x)) o.c = x.slice(2); }); return o.id ? o : null; };
  /* Все надписи с эффектом. Раньше эффект был только у ника и лежал в общей отметке: такие профили читаются как прежде */
  const texts = () => { const L = {}; Object.entries(JP.S.visual.base || {}).forEach(([s, r]) => { const o = parse(r[TM]); if (o) L[s] = o; }); const r = read(); if (r.old && !L[NICK]) L[NICK] = { id: r.old, c: r.c, pale: r.pale }; return L; };
  const inBase = fn => { const was = JP.UI.scope; JP.UI.scope = 'base'; try { fn(); } finally { JP.UI.scope = was; } };
  const setText = (s, o) => inBase(() => { const r = read(); if (r.old) save(r); JP.put(s, { [TM]: o ? `"${[o.id, o.pale && 'pale', 'c=' + o.c].filter(Boolean).join(' ')}"` : '' }); });
  function textRules() {
    const L = Object.entries(texts()), out = [], kf = {};
    L.forEach(([s, o]) => {
      let [me, kids] = TEXT[o.id].css(o.c, o); const names = s === '.pp-cc-name' && JPExtras.nameSec(), mine = ((JP.S.visual.base || {})[s] || {}).animation, more = names ? `jl-name ${names}s ease-in-out 0s infinite alternate both` : mine && mine !== 'none' ? mine : '';
      me.replace(/animation: (js-[a-z]+)/, (m, k) => { kf['@keyframes ' + k] = TKF[k]; }); if (more) me = me.replace(/animation: [^;]+/, m => `${m}, ${more}`);
      out.push([s, (s === NICK ? 'overflow: visible; ' : '') + me], [s + ' *', (s === NICK ? 'overflow: visible; ' : '') + kids]);
    });
    return { out, kf, sel: L.map(x => x[0]) };
  }
  /* Надпись, выбранная на холсте: короткий текст, а не целая колонка с картинками */
  const picked = () => { const e = JP.sel.length === 1 && !JP.pseudo && JP.els()[0]; if (!e || /^(img|input|textarea|video|iframe|svg|br|hr)$/.test(e.localName) || !e.textContent.trim()) return null; return [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !e.querySelector('img, details, input') && e.children.length < 4 && e.textContent.length < 400 ? e : null; };
  function textBox(el) {
    const { h, field, opts } = JP.ui, d = el && JP.sel[0], have = PLACES.filter(p => JP.doc.querySelector(p[0])); if (!el && !have.some(p => p[0] === spot)) spot = (have[0] || [NICK])[0];
    const key = () => el ? JP.peekBase0(d) : spot, L = texts(), now = L[key()], e = el || JP.doc.querySelector(spot), st = e && JP.doc.defaultView.getComputedStyle(e), out = [h('h4', {}, 'Эффекты для текста')]; if (!e) return [];
    const busy = !(now && TEXT[now.id].clip) && (st.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(st.backgroundColor));
    const use = id => { JP.snap(); if (now && now.id === id) setText(key(), null); else { const t = JPFlat.read(st.color), o = now ? { ...now } : { c: read().c || own(), pale: !!t && JPFlat.lab(t)[0] < .5 }; o.id = id; setText(el ? JP.ownSel(d) : spot, o); } JP.refresh(); JP.emit('redraw'); };
    if (!el) { const S = h('select', { id: 'txw' }, opts(have.map(([s, t]) => [s, JPLang.t(t) + (L[s] ? ' •' : '')]), spot)); S.onchange = () => { spot = S.value; JP.emit('redraw'); }; out.push(h('div', { class: 'field' }, h('label', { for: 'txw' }, 'Где'), S)); }
    out.push(h('div', { class: 'tpls scs' }, Object.entries(TEXT).filter(([, x]) => !(x.clip && busy)).map(([id, x]) => h('button', { type: 'button', class: 'tpl', 'aria-pressed': !!now && now.id === id, onclick: () => use(id) }, h('span', { class: `sc sc-text sc-${id}`, 'aria-hidden': 'true' }, h('i', {}, 'Aa')), x.t))));
    if (now) out.push(field({ l: 'Цвет эффекта', t: 'color', solid: 1, p: 'tc' }, { get: () => (texts()[key()] || now).c, isSet: () => false, reset() {}, set: (f, v) => { const t = JPFlat.read(v), o = texts()[key()]; if (!t || !o) return; JP.snap('text'); setText(key(), { ...o, c: JPFlat.hexOf(t) }); JP.refresh(); } }));
    out.push(h('p', { class: 'hint' }, busy ? 'У этой надписи свой фон, поэтому виды с заливкой букв сюда не ставятся.' : el ? 'Повторное нажатие убирает эффект.' : 'Другую надпись, в том числе в Bio, выберите на холсте: эти же эффекты появятся для неё.')); return out;
  }

  const read = () => { const v = ((JP.S.visual.base || {})[AT] || {})[MARK], o = { on: {}, c: '', pale: false, old: '' }; if (!v) return o; v.replace(/"/g, '').split(' ').forEach(x => { const m = /^c=(#[0-9a-f]{6})$/i.exec(x), [g, id] = x.split(':'); if (m) o.c = m[1]; else if (x === 'pale') o.pale = true; else if (g === 'nick' && TEXT[id]) o.old = id; else if (SCENES[g] && SCENES[g][1][id]) o.on[g] = id; }); return o; };
  const save = o => { const L = Object.entries(o.on).filter(x => x[1]).map(x => x.join(':')); JP.UI.scope = 'base'; if (o.old && !parse((JP.S.visual.base[NICK] || {})[TM])) JP.put(NICK, { [TM]: `"${[o.old, o.pale && 'pale', 'c=' + o.c].filter(Boolean).join(' ')}"` }); JP.put(AT, { [MARK]: L.length ? `"${[...L, o.pale && 'pale', 'c=' + o.c].filter(Boolean).join(' ')}"` : '' }); };
  const put = o => { const was = JP.UI.scope; try { save(o); } finally { JP.UI.scope = was; } JP.refresh(); };
  /* Цвет по умолчанию берём у шаблона */
  const own = () => { const was = JP.pop; let c; try { JP.pop = 'notif'; JP.mark(); c = JPForms.measure('notif').mark; } catch (e) { c = ''; } JP.pop = was; JP.mark(); return c || '#ff59d3'; };
  function build() {
    const { on, c, pale } = read(), T = textRules(); if (!Object.keys(on).length && !T.sel.length) return '';
    const E = on.come && SCENES.come[1][on.come], ent = E ? `js-come ${E.sec}s ${E.ease} backwards` : '', o = { pale }, get = g => on[g] ? SCENES[g][1][on[g]].css(c, o) : [];
    const kf = { ...T.kf }, hold = L => L.filter(([s, d]) => { if (s[0] !== '@') return true; kf[s] = d; return false; }), ind = t => t.replace(/^(?=.)/gm, '  ');
    const all = hold([...get('sky'), ...T.out, ...(E ? [[CARD, 'animation: ' + ent], ...Array.from({ length: 11 }, (_, i) => [`${CARD}:nth-child(${i + 2})`, `animation-delay: ${Math.round((i + 1) * 7) / 100}s`])] : [])]), card = hold(get('card'));
    if (E) kf['@keyframes js-come'] = `from { ${E.from} }`;
    /* на телефоне курсора нет: карточки там остаются обычными */
    return [...Object.entries(kf).map(([s, d]) => `${s} { ${d} }`), all.length && rules(all), card.length && `@media (min-width: 769px) {\n${ind(rules(card))}\n}`, `@media (prefers-reduced-motion: reduce) {\n  #root ${SKY}, ${T.sel.map(s => `#root ${s}, `).join('')}#root ${CARD}, #root ${ST}, #root ${ST}::after { animation: none !important; }\n}`].filter(Boolean).join('\n');
  }

  function panel() {
    const { h, field } = JP.ui, now = read(), any = Object.keys(now.on).length, out = []; const word = picked(); if (JP.sel.length) return word ? textBox(word) : [];
    const use = (g, id) => { JP.snap(); const o = read(); if (!o.c) o.c = own(); o.on[g] = o.on[g] === id ? '' : id; put(o); JP.emit('redraw'); };
    out.push(h('h4', {}, 'Сразу красиво'), h('p', { class: 'hint' }, 'Нажмите на эффект, и он встанет на место. Из каждого ряда берётся один, ряды складываются. Повторное нажатие убирает.'));
    Object.entries(SCENES).forEach(([g, [t, L]]) => out.push(h('p', { class: 'scname' }, t), h('div', { class: 'tpls scs' }, Object.entries(L).map(([id, x]) => h('button', { type: 'button', class: 'tpl', 'aria-pressed': now.on[g] === id, onclick: () => use(g, id) }, h('span', { class: `sc sc-${g} sc-${id}`, 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), x.t)))));
    if (any) out.push(field({ l: 'Цвет эффектов', t: 'color', solid: 1, p: 'c' }, { get: () => read().c, isSet: () => false, reset() {}, set: (f, v) => { const t = JPFlat.read(v); if (!t) return; JP.snap('scene'); put({ ...read(), c: JPFlat.hexOf(t) }); } }), h('div', { class: 'two', style: 'margin:8px 0 18px' }, h('button', { type: 'button', class: 'btn small', onclick: () => document.querySelector('#modes [data-mode=view]').click() }, 'Посмотреть'), h('button', { type: 'button', class: 'btn small', onclick: () => { JP.snap(); put({ on: {}, c: '' }); JP.emit('redraw'); } }, 'Убрать все')));
    out.push(...textBox(null)); return out;
  }
  window.JPScenes = { SCENES, TEXT, TM, parse, texts, MARK, AT, read, build, panel };
})();
