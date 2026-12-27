/* Музыка в Bio бота: ссылка на файл, прослушивание, вид плеера. Сайт оставляет тег audio с прямой ссылкой, файл в сам код не положить. */
(function () {
  if (window.JPArea !== 'bio') return;
  const F = 'Lexend,sans-serif', NONE = /^(https:\/\/example\.com\/|$)/, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), st = { url: '', name: '', loop: true, look: 'card' };
  const tag = o => JPBioPlay.play(esc(o.url), o.loop), ph = 'https://placehold.co/200x200/3d414b/a9adb8?text=Picture', box = 'border:1px solid #ffffff2b;border-radius:12px;background:#ffffff0f;';
  const LOOK = {
    card: ['С обложкой', o => `<div style="display:flex;gap:14px;align-items:center;margin:0 0 14px;padding:12px;${box}"><div style="flex:none;width:76px;height:76px;border-radius:9px;background:url('${ph}') center/cover;"></div><div style="flex:1;min-width:0;"><p style="margin:0 0 8px;font:600 16px/1.3 ${F};color:#ece8f2;">${o.name}</p>${tag(o)}</div></div>`],
    line: ['Только плеер', o => `<div style="margin:0 0 14px;padding:6px 10px;border:1px solid #ffffff2b;border-radius:99px;background:#ffffff0f;">${tag(o)}</div>`],
    fold: ['Под раскрывашкой', o => `<details style="margin:0 0 14px;padding:0 16px;${box}"><summary style="padding:13px 0;cursor:pointer;font:600 16px/1.3 ${F};color:#ece8f2;">♫ ${o.name}</summary><div style="padding:0 0 14px;">${tag(o)}</div></details>`],
    tape: ['Кассета', o => JPBioPlay.tape(o.name, tag(o))]
  };
  /* Колонки больших стилей: у каждой свой корпус и рисунок, цвет меняется вместе с гаммой */
  const PACK = { fantasy: JPBioFantasy, silk: JPBioSilk, edo: JPBioEdo, codex: JPBioCodex, cryo: JPBioCryo, redline: JPBioRedline, noct: JPBioGothic, ...JPTrends.PACKS }, STYLE = Object.fromEntries(Object.entries(PACK).map(([k, b]) => ['s' + k, [b.NAME, o => JPBioStyle.wrap(() => b.SOUND(o.name, JPBioPlay.play(esc(o.url), o.loop, '#f0e2c4')), b.set)]]));
  /* Ссылки «поделиться» ведут на страницу, а не на файл. У Dropbox прямую можно получить из обычной */
  const direct = s => { const m = /https?:\/\/[^\s"'<>]+/i.exec(s || ''); if (!m) return ''; let u = m[0]; if (/^https?:\/\/(www\.)?dropbox\.com\//i.test(u)) u = u.replace(/^https?:\/\/(www\.)?dropbox\.com/i, 'https://dl.dropboxusercontent.com').replace(/([?&])(dl|raw)=\d(&|$)/i, (z, a, b, c) => (c ? a : '')); return u; };
  const PAGE = /(youtube\.com|youtu\.be|spotify\.com|soundcloud\.com|music\.apple\.com|music\.yandex|vk\.com|tiktok\.com|drive\.google\.com)/i;
  const list = R => [...R.querySelectorAll('audio')], root = () => JP.tpl(JP.S.html).content;
  /* Плеер, который правится: внутри выделенного блока, иначе первый в Bio */
  const nowIn = R => { const L = list(R), all = [...R.querySelectorAll('*')], s = JP.sel.length === 1 && JP.sel[0].bio !== undefined ? all[JP.sel[0].bio] : null; return (s && (s.localName === 'audio' ? s : L.find(a => s.contains(a)))) || L[0] || null; };
  const edit = f => { JP.change(S => { const t = JP.tpl(S.html), a = nowIn(t.content); if (a) f(a); S.html = t.innerHTML; }); JP.emit('state'); };
  let player = null, timer = 0;
  const hear = (u, note) => {
    if (player && player.dataset.u === u) { say(player, note); return player; } if (player) player.pause(); clearTimeout(timer); player = document.createElement('audio'); player.controls = true; player.preload = 'metadata'; player.dataset.u = u; player.className = 'soundtry'; const p = player;
    p._note = note; p._st = 'wait'; p.onloadedmetadata = () => { p._st = 'ok'; say(p); }; p.onerror = () => { p._st = 'bad'; say(p); }; p.src = u; say(p, note); return p;
  };
  const say = (p, note) => { if (note) p._note = note; const u = p.dataset.u; p._note.textContent = JPLang.t(PAGE.test(u) ? 'Это страница, а не файл. Нужна прямая ссылка на звук, обычно она кончается на .mp3, .ogg или .m4a.' : p._st === 'ok' ? /^http:/i.test(u) ? 'Файл играет, но адрес начинается с http://, и на сайте он может не включиться. Нужен https://' : 'Файл играет.' : p._st === 'bad' ? 'Файл не открылся. Проверьте, что ссылка ведёт на сам звук и открыта для всех.' : 'Проверяю файл…'); };
  function body() {
    const { h } = JP.ui, R = root(), a = nowIn(R), n = list(R).length, cur = a ? a.getAttribute('src') || '' : '', url = a && !NONE.test(cur) ? cur : a ? '' : st.url, note = h('p', { class: 'hint', role: 'status' }, 'Файл должен лежать в интернете: звук с компьютера в код Bio не вставить.');
    const inp = h('input', { type: 'text', id: 'soundUrl', value: url, placeholder: 'https://…/song.mp3', spellcheck: 'false', autocomplete: 'off' });
    const take = () => { const v = inp.value.trim(), u = direct(v); if (v && !u) return JP.toast('Нужна ссылка, которая начинается с https://'); if (u === url) return; if (a) edit(x => { x.setAttribute('preload', u ? 'metadata' : 'none'); x.setAttribute('src', u || 'https://example.com/song.mp3'); }); else { st.url = u; JP.drawPane('ready'); } };
    inp.onchange = take; inp.onpaste = () => setTimeout(take); inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); take(); } };
    const loop = h('input', { type: 'checkbox', id: 'soundLoop' }); loop.checked = a ? a.hasAttribute('loop') : st.loop; loop.onchange = () => { if (a) edit(x => x.toggleAttribute('loop', loop.checked)); else st.loop = loop.checked; };
    const name = h('input', { type: 'text', id: 'soundName', value: st.name, placeholder: 'Song title', autocomplete: 'off', maxlength: 80 }); name.oninput = () => { st.name = name.value; };
    const put = k => { const u = direct(inp.value) || (a ? cur : st.url); if (!u || NONE.test(u)) { JP.toast('Сначала вставьте ссылку на звук'); return inp.focus(); } JP.area.add((LOOK[k] || STYLE[k])[1]({ url: u, loop: loop.checked, name: esc(name.value.trim() || 'Song title') })); JP.emit('state'); };
    const tile = (k, [t, make]) => JPBioReady.tile(t, make({ url: '', loop: 0, name: 'Song title' }), () => put(k));
    return [h('div', { class: 'field tall' }, h('label', { for: 'soundUrl' }, 'Ссылка на звук'), inp), url && hear(url, note), note, h('label', { class: 'soundloop', for: 'soundLoop' }, loop, h('span', {}, 'Повторять по кругу')),
      a && h('button', { class: 'btn full', type: 'button', onclick: () => { JP.select({ bio: [...root().querySelectorAll('*')].indexOf(nowIn(root())) }); } }, 'Показать плеер на странице'), h('h4', {}, a ? 'Добавить ещё один плеер' : 'Поставить в Bio'), h('div', { class: 'field tall' }, h('label', { for: 'soundName' }, 'Название'), name), h('div', { class: 'biotiles' }, Object.entries(LOOK).map(([k, x]) => tile(k, x))), h('h4', {}, 'Колонки в больших стилях'), h('div', { class: 'biotiles' }, JPTrends.grouped(Object.entries(STYLE), x => x[0].slice(1)).flatMap(x => x[1]).map(([k, x]) => tile(k, x))), h('p', { class: 'hint' }, 'Сама музыка не включится: браузер ждёт, пока гость нажмёт кнопку.')];
  }
  /* В «Правке» щелчки ловит холст, поэтому у выделенного плеера своя кнопка. Музыка, включённая в «Просмотре», при возврате замолкает */
  const inDoc = () => (JP.doc ? [...JP.doc.querySelectorAll('#jp-bio audio')] : []), hush = but => inDoc().forEach(a => { if (a !== but) a.pause(); });
  const of = e => { if (e.localName === 'audio') return e; const L = e.querySelectorAll('audio'); return L.length === 1 ? L[0] : null; }, empty = a => NONE.test(a.getAttribute('src') || ''), ask = () => { JPPresets.show('sound'); setTimeout(() => { const i = document.querySelector('#soundUrl'); if (i) i.focus(); }, 60); };
  const flip = a => { if (empty(a)) return ask(); if (!a.paused) return a.pause(); hush(a); if (player) player.pause(); a.play().catch(() => JP.toast('Файл не открылся. Проверьте, что ссылка ведёт на сам звук и открыта для всех.')); };
  let mode = JP.UI.mode; const watch = () => { if (mode !== JP.UI.mode) { mode = JP.UI.mode; hush(); } }; JP.on('change', watch); JP.on('state', watch); JP.on('redraw', watch); document.querySelector('#modes').addEventListener('click', () => setTimeout(watch));
  JP.on('doc', d => { if (d && d.addEventListener) d.addEventListener('play', e => { if (e.target.localName !== 'audio') return; if (empty(e.target)) { e.target.pause(); JP.toast('У плеера пока нет вашей ссылки на звук. Вставьте её в разделе «Музыка»'); } else if (player) player.pause(); }, true); });
  window.JPBioSound = { of, empty, flip, body, has: () => list(root()).some(a => !NONE.test(a.getAttribute('src') || '')), direct, LOOK, STYLE };
})();
