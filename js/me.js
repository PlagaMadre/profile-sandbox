/* Свой профиль в превью: читает страницу, сохранённую из браузера, и подставляет ник, аватар, значки и ботов.
   Всё происходит в этом браузере. В код профиля эти данные не попадают. */
(function () {
  const { UI } = JP, KEY = 'jp-me-v1', ME = JP.me = { data: null, list: [] }; let own = null;
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.name && Array.isArray(d.bots)) { own = d; ME.list = [d]; } } catch (e) { /* нет сохранённого профиля */ }
  /* В области Bio бота стоит тот же профиль, что открыт в редакторе профиля */
  if (window.JPArea) try { const u = (JSON.parse(localStorage.getItem('jp-sandbox-v1')) || {}).UI || {}; UI.me = u.me !== false; UI.who = u.who || ''; } catch (e) { /* профиля ещё нет */ }
  if (UI.me === undefined) UI.me = true;
  /* ME.data — профиль, который сейчас в превью; пусто, когда показана заглушка */
  const apply = () => { ME.data = UI.me ? own : null; JPSite.setMe(ME.data); if (UI.cards > JPSite.max) UI.cards = JPSite.max; if (UI.card > UI.cards) UI.card = 0; };
  apply(); JPArt.wear();

  /* Загруженных профилей может быть несколько, и картинки весят много: все лежат в IndexedDB, а в localStorage только открытый, чтобы превью сразу открылось с ним */
  const base = () => new Promise((ok, no) => { const r = indexedDB.open('jp-people', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'name' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); });
  const ask = async (mode, fn) => { const d = await base(); try { return await new Promise((ok, no) => { const t = d.transaction('p', mode), r = fn(t.objectStore('p')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
  const store = d => ask('readwrite', s => s.put(d)).then(() => true, () => false);
  ME.keep = d => { store(d); if (d === own) local(d); };
  const local = d => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); return true; } catch (e) { try { localStorage.removeItem(KEY); } catch (x) { /* хранилище закрыто */ } return false; } };
  /* Показать профиль по нику; пустой ник — заглушка */
  ME.use = who => {
    const d = who && ME.list.find(x => x.name === who); let kept = true; if (d) { own = d; kept = local(d); UI.cards = Math.max(1, Math.min(34, d.bots.length || 6)); UI.card = 0; }
    UI.me = !!d; UI.who = d ? d.name : ''; UI.plus = !!(d && d.plus); apply(); JP.sel = []; JP.save(); JP.reload(); JP.emit('redraw'); label(); draw2(); return kept;
  };
  const label = () => { const b = JP.$('#openMe'); if (b) b.title = JPLang.t('Мои профили') + ': ' + (ME.data ? ME.data.name : '@Your_Name'); };
  ask('readonly', s => s.getAll()).then(L => {
    if (own && !L.some(x => x.name === own.name)) { own.t = own.t || Date.now(); L.push(own); store(own); }
    ME.list = L.map(x => (own && x.name === own.name ? own : x)).sort((a, b) => (a.t || 0) - (b.t || 0)); if (window.JPShelf) JPShelf.adopt(ME.list);
    const d = UI.me && UI.who && (!own || own.name !== UI.who) && ME.list.find(x => x.name === UI.who); if (d) { own = d; apply(); JP.reload(); }
    label(); if (JP.doc) JP.emit('redraw');
  }).catch(() => { /* IndexedDB закрыта: остаётся профиль из localStorage */ });

  /* ---------- файл .mhtml: страница и картинки в одном файле ---------- */
  const bytes = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  const latin = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return s; };
  function mhtml(raw) {
    const m = /boundary="?([^"\r\n;]+)"?/i.exec(raw.slice(0, 5000)); if (!m) return null; const pics = new Map(), css = new Map(); let html = '';
    raw.split('--' + m[1]).slice(1).forEach(part => {
      const k = /\r?\n\r?\n/.exec(part); if (!k) return; const head = part.slice(0, k.index).replace(/\r?\n[ \t]+/g, ' '), get = n => (new RegExp('^' + n + ':\\s*(.+?)\\s*$', 'im').exec(head) || [])[1] || '', type = get('Content-Type').split(';')[0].trim().toLowerCase(), enc = get('Content-Transfer-Encoding').toLowerCase(), body = part.slice(k.index + k[0].length);
      const read = () => { try { return bytes(enc === 'base64' ? atob(body.replace(/[^A-Za-z0-9+/=]/g, '')) : enc === 'quoted-printable' ? body.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (z, x) => String.fromCharCode(parseInt(x, 16))) : body); } catch (e) { return new Uint8Array(0); } };
      if (type === 'text/html') { const t = new TextDecoder('utf-8').decode(read()); if (!html || !/pp-uc-title/.test(html) && /pp-uc-title/.test(t)) html = t; } else if (/^image\//.test(type)) pics.set(get('Content-Location'), () => new Blob([read()], { type })); else if (type === 'text/css' && /^cid:/.test(get('Content-Location'))) css.set(get('Content-Location'), new TextDecoder('utf-8').decode(read()).replace(/^@charset[^;]*;\s*/i, ''));
    });
    /* Chrome выносит каждый <style> в отдельную часть файла: возвращаем на место */
    html = html.replace(/<link\b[^>]*\bhref="(cid:[^"]+)"[^>]*>/gi, (z, id) => (css.has(id) ? `<style>\n${css.get(id).replace(/<\/style/gi, '')}\n</style>` : z));
    return { html, pics };
  }

  /* ---------- картинки ---------- */
  const url = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  const TYPE = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif' };
  /* Большие картинки уменьшаются, чтобы профиль поместился в хранилище браузера */
  async function small(b, w) {
    if (!b.type) b = new Blob([b], { type: 'image/webp' }); if (b.size < 40000 || /svg/.test(b.type)) return url(b);
    try { const p = await createImageBitmap(b), z = Math.min(1, w / p.width), c = document.createElement('canvas'); c.width = Math.round(p.width * z); c.height = Math.round(p.height * z); c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .82); } catch (e) { return url(b); }
  }
  const baseOf = s => { const n = s.split(/[?#]/)[0].split('/').pop(); try { return decodeURIComponent(n); } catch (e) { return n; } };
  const quote = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* ---------- разбор страницы ---------- */
  const LOOK = ['.profile-info-stack > div:last-child', '.pp-page-background', '.pp-uc-background', '.profile-background-box-1', '.profile-background-box-2', '.profile-background-box-3', '.profile-info-stack', '.pp-uc-title', '.pp-uc-followers-count', '.pp-uc-member-since', '.pp-cc-wrapper', '.pp-cc-gradient-1', '.pp-cc-gradient-2', '.pp-cc-gradient-3', '.profile-character-card-stack', '.pp-cc-name', '.pp-cc-creator-name', '.pp-cc-tokens-count'];
  /* Карточки бывают разными: обычные, праздничные, со своими цветами. Вид каждой берётся с неё самой */
  const CARD = LOOK.filter(s => /cc-|character-card/.test(s)).concat('.profile-character-card-creator-name-link', '.pp-cc-star-line', '.pp-cc-star');
  const lookOf = (L, one) => L.map(s => [s, one(s)]).filter(([, e]) => e).map(([s, e]) => [s, [...e.classList].filter(c => /^(_[\w-]+|css-[a-z0-9]+)$/.test(c)), (e.getAttribute('style') || '').replace(/url\((?!\s*['"]?https:)[^)]*\)/gi, 'none').slice(0, 1500)]);
  /* Праздничные украшения карточки: сияние, ленты, гирлянда. Они лежат до стопки, в её конце и после неё */
  const decoOf = c => {
    const st = c.querySelector('.profile-character-card-stack'); if (!st) return null; const out = ['', '', ''], tk = st.querySelector(':scope > .profile-character-card-box');
    const take = (e, i) => { if (!/(^|\s)_\w+_1lzk6_\d+/.test(e.className)) return; const t = document.createElement('template'); t.content.append(document.importNode(e, true)); JPRules.cleanDom(t.content); t.content.querySelectorAll('style,script,a,button,input,form').forEach(x => x.remove()); t.content.querySelectorAll('img').forEach(x => /^https:/i.test(x.getAttribute('src') || '') || x.remove()); if (t.innerHTML.length < 20000) out[i] += t.innerHTML; };
    [...c.children].forEach(e => { if (e !== st && !/pp-cc-gradient-/.test(e.className)) take(e, e.compareDocumentPosition(st) & 4 ? 0 : 2); });
    if (tk) for (let e = tk.nextElementSibling; e; e = e.nextElementSibling) take(e, 1);
    return out.some(Boolean) ? out : null;
  };
  function page(html, pics) {
    const D = new DOMParser().parseFromString(html, 'text/html'), own = e => !e.closest('.pp-uc-about-me'), all = s => [...D.querySelectorAll(s)].filter(own), one = s => all(s)[0], txt = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
    const name = txt(one('.pp-uc-title')); if (!name) return null;
    const src = (e, kind) => { const s = e && (e.getAttribute('src') || ''); return s ? { s, kind } : null; };
    const bots = all('.pp-cc-list-container .pp-cc-wrapper').map(c => {
      const q = s => c.querySelector(s), t = document.createElement('template'), d = q('.pp-cc-description'); t.innerHTML = d ? d.innerHTML : ''; t.content.querySelectorAll('style,img,video,audio,picture,svg,link,meta,base,form,input,button').forEach(x => x.remove()); JPRules.cleanDom(t.content); t.content.querySelectorAll('[id],[class]').forEach(x => { x.removeAttribute('id'); x.removeAttribute('class'); }); t.content.querySelectorAll('a').forEach(x => x.setAttribute('href', '#'));
      const tags = [...c.querySelectorAll('.pp-cc-tags-item')].map(x => { const k = x.classList; return [k.contains('pp-tag-limitless') ? 'limitless' : k.contains('pp-cc-tags-custom') ? 'custom' : 'regular', ([...k].find(y => /^pp-tag-[\w-]+$/.test(y)) || 'pp-tag-').slice(7), txt(x), [...k].find(y => /^_sm[0-9A-F]{6}_\w+$/i.test(y)) || '']; });
      return { name: txt(q('.pp-cc-name')), chats: txt(q('.pp-cc-chats-count')) || '0', tokens: txt(q('.pp-cc-tokens-count')).replace(/\s*tokens?$/i, '') || '0', desc: t.innerHTML.length > 6000 ? '<p>' + t.content.textContent.slice(0, 600).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>' : t.innerHTML, tags, url: (/^https:\/\/(?:www\.)?janitorai\.com\/characters\/[^\s"'<>]+/.exec((q('a[href*="/characters/"]') || { getAttribute: () => '' }).getAttribute('href').replace(/^\/(?=characters)/, 'https://janitorai.com/')) || [''])[0], pub: txt(q('.pp-cc-public-chats-count')), look: lookOf(CARD, s => c.matches(s) ? c : q(s)), deco: decoOf(c), pic: src(q('.pp-cc-avatar'), 'bot') };
    }).filter(b => b.name);
    const about = D.querySelector('.pp-uc-about-me');
    /* CSS профиля бывает и вне Bio (Chrome в .mhtml собирает все стили в начале). Свой узнаём по классам из Bio и по частям профиля */
    const mine = about ? [...about.querySelectorAll('[class],[id]')].flatMap(e => [...e.classList].map(c => '.' + c).concat(e.id ? '#' + e.id : [])).filter(c => !/^\.(css-|chakra-|_|pp-|profile-|character-)/.test(c)).map(quote) : [], uses = mine.length ? new RegExp(`(?:${[...new Set(mine)].join('|')})(?![\\w-])`) : /$^/;
    const css = about && !about.querySelector('style') ? [...D.querySelectorAll('style')].filter(s => !s.id && !s.dataset.emotion).map(s => s.textContent.trim()).filter((s, i, L) => s && L.indexOf(s) === i && !/mailpoet|plus-badge-twinkle|data-sonner|\.cm-focused/.test(s) && (uses.test(s) || /\.(pp-(uc|cc|pg|page|top-bar|tabs)|profile-(page|uc|about|character)|character-card)/.test(s))).join('\n\n') : '';
    /* Фон и цвета из Customize profile (Janitor+): сайт хранит их не в коде Bio, а прямо на элементах */
    const look = lookOf(LOOK, one);
    return { look, html, pics, name, followers: txt(one('.pp-uc-followers-count')).replace(/\s*followers?$/i, '') || '0', since: txt(one('.pp-uc-member-since')), total: txt(one('.pp-pg-total-count')) || String(bots.length), plus: one('.pp-uc-title').classList.contains('plus-shiny-username'), badge: !!one('.profile-janitor-plus-box > *'), verified: !!one('.profile-verified-mark'),
      tabs: all('.pp-tabs-button').map(e => [(/^[\w-]+$/.exec(e.dataset.tab || '') || [txt(e).toLowerCase().replace(/\W+/g, '-')])[0], txt(e)]), gap: (/--page-gap:\s*(\d+px)/.exec((one('.profile-pagination-flex-outer') || { getAttribute: () => '' }).getAttribute('style') || '') || [])[1] || '', pages: all('.pp-pg-page-button, .pp-pg-dots').map(e => (e.classList.contains('pp-pg-page-button-active') ? '*' : '') + txt(e)), effect: src(one('.profile-background-effect-image'), 'media'), blend: (/mix-blend-mode:\s*([\w-]+)/.exec((one('.profile-background-effect-image') || { getAttribute: () => '' }).getAttribute('style') || '') || [])[1] || '', pic: src(one('.pp-uc-avatar'), 'ava'), badges: all('.profile-badge-img').map(e => ({ alt: (e.getAttribute('alt') || '').replace(/ badge$/, ''), pic: src(e, 'badge') })), bots, about, css };
  }

  /* Сохранённая страница любого вида: разметка и картинки */
  ME.unpack = async f => { const b = await f.arrayBuffer(), raw = latin(b); return /multipart\/related/i.test(raw.slice(0, 3000)) ? mhtml(raw) : { html: new TextDecoder('utf-8').decode(b), pics: new Map() }; }; ME.shrink = small;
  /* files — всё, что выбрал человек: страницы и картинки из папки рядом с ними */
  ME.isPage = (name, text) => /\.(mhtml|mht)$/i.test(name || '') || /^(From: |MIME-Version|Snapshot-Content)[\s\S]*multipart\/related/i.test(text.slice(0, 3000)) || /<html/i.test(text.slice(0, 3000)) && /class="[^"]*\bpp-uc-title\b/.test(text);
  async function read(files) {
    const pics = new Map(), pages = [];
    for (const f of files) {
      const ext = (/\.(\w+)$/.exec(f.name) || [])[1] || ''; if (TYPE[ext.toLowerCase()]) { pics.set(f.name, () => f.type ? f : new Blob([f], { type: TYPE[ext.toLowerCase()] })); continue; }
      if (!/^(html?|mhtml|mht)$/i.test(ext)) continue; const buf = await f.arrayBuffer();
      if (/^mht/i.test(ext)) { const m = mhtml(latin(buf)), p = m && page(m.html, m.pics); if (p) pages.push(p); } else { const p = page(new TextDecoder('utf-8').decode(buf), null); if (p) pages.push(p); }
    }
    return { pages, pics };
  }
  /* Где взять картинку: из файла, из выбранной папки или по прежнему адресу на JanitorAI */
  function find(p, pics, r) {
    if (!r) return null; const { s, kind } = r; if (/^data:/.test(s)) return { url: s }; const n = baseOf(s);
    if (p.pics) { const g = p.pics.get(s) || (k => k && p.pics.get(k))([...p.pics.keys()].find(k => baseOf(k) === n)); if (g) return { blob: g }; }
    if (pics.has(n)) return { blob: pics.get(n) }; if (/^https?:/.test(s)) return { url: s, net: true };
    const m = new RegExp('https://ella\\.janitorai\\.com/[^\\s"\'\\\\<>?&]*' + quote(n)).exec(p.html); return { url: m ? m[0] : `https://ella.janitorai.com/${{ bot: 'bot-avatars', ava: 'avatars', badge: 'events' }[kind] || 'media-approved'}/${encodeURIComponent(n)}`, net: true, gone: true };
  }
  const refs = r => r.pages.flatMap(p => [p.pic, ...p.badges.map(b => b.pic), ...p.bots.map(b => b.pic)].filter(Boolean).map(x => find(p, r.pics, x)));
  /* Код своего Bio: адреса картинок, которые браузер заменил на файлы, возвращаются обратно */
  function bio(p) {
    const a = p.about; if (!a || !a.innerHTML.trim()) return ''; const c = a.cloneNode(true); c.querySelectorAll('[src],[poster]').forEach(e => ['src', 'poster'].forEach(k => { const s = e.getAttribute(k); if (s && !/^(https?:|data:)/.test(s)) e.setAttribute(k, find({ ...p, pics: null }, new Map(), { s, kind: 'bio' }).url); })); /* браузер при сохранении дописал к ссылкам разделов полный адрес: #about снова становится коротким */
    c.querySelectorAll('a[href*="#"]').forEach(e => { const m = /^https?:\/\/(?:www\.)?janitorai\.com\/profiles\/[^#]*#(.+)$/.exec(e.getAttribute('href')); if (m && [...c.querySelectorAll('[id]')].some(x => x.id === m[1])) e.setAttribute('href', '#' + m[1]); });
    c.querySelectorAll('*').forEach(e => { [...e.classList].forEach(k => /^(chakra-[\w-]+|css-[\w-]+|_\w+_\w{5}_\d+)$/.test(k) && e.classList.remove(k)); if (e.getAttribute('class') === '') e.removeAttribute('class'); ['node', 'draggable', 'data-discover'].forEach(k => e.removeAttribute(k)); });
    return (p.css ? `<style>\n${p.css}\n</style>\n` : '') + c.innerHTML.trim();
  }
  async function build(r) {
    const net = (p, x) => { const q = x && find({ ...p, pics: null }, new Map(), x); return q && /^https:/.test(q.url) ? q.url : ''; };
    const P = r.pages[0], get = async (p, x, w) => { const q = find(p, r.pics, x); if (!q) return ''; return q.blob ? small(q.blob(), w) : q.url; }, seen = new Set(), bots = [];
    for (const p of r.pages) for (const b of p.bots) { const k = b.name + '|' + (b.pic ? baseOf(b.pic.s) : ''); if (seen.has(k) || p.name !== P.name) continue; seen.add(k); if (bots.length < 60) bots.push({ name: b.name, chats: b.chats, tokens: b.tokens, desc: b.desc, tags: b.tags, url: b.url, pub: b.pub, look: b.look, deco: b.deco, net: net(p, b.pic), img: await get(p, b.pic, 400) }); }
    /* Адрес картинки на самом JanitorAI: он нужен, когда бот попадает в код профиля */
    const badges = []; for (const b of P.badges) badges.push({ alt: b.alt, img: await get(P, b.pic, 96) });
    return { name: P.name, followers: P.followers, since: P.since, total: P.total, plus: P.plus, badge: P.badge, verified: P.verified, tabs: P.tabs, pages: P.pages, gap: P.gap, effect: P.effect ? { img: await get(P, P.effect, 1200), blend: P.blend } : null, look: P.look, avatar: await get(P, P.pic, 600), avatarNet: net(P, P.pic), badges, bots, bio: bio(P) };
  }

  /* ---------- окно ---------- */
  let dlg = null, cur = null, files = [];
  function draw() {
    const { h } = JP.ui, box = dlg.querySelector('.meout'), P = cur && cur.pages[0]; box.textContent = ''; dlg.querySelector('.mego').disabled = !P; dlg.querySelector('.medir').hidden = true;
    if (!cur) return; if (!P) { box.append(h('p', { class: 'mebad' }, 'В этом файле нет профиля JanitorAI. Нужна сохранённая страница самого профиля.')); return; }
    const L = refs(cur), gone = L.filter(x => x.gone).length, n = new Set(cur.pages.filter(p => p.name === P.name).flatMap(p => p.bots.map(b => b.name + (b.pic ? b.pic.s : '')))).size, code = bio(P);
    box.append(h('p', { class: 'mename' }, h('strong', {}, P.name)), h('p', {}, `Ботов: ${n}, значков: ${P.badges.length}, картинок: ${L.length}`));
    if (gone) { dlg.querySelector('.medir').hidden = false; box.append(h('p', {}, `Картинок рядом с файлом: ${gone}. Выберите папку, которую браузер сохранил вместе со страницей. Без неё картинки загрузятся с JanitorAI.`)); }
    if (code) { const c = h('input', { type: 'checkbox', id: 'mePut', checked: true }); box.append(h('label', { class: 'check' }, c, 'Открыть дизайн на холсте'), h('p', { class: 'hint' }, 'Он сохранится и в «Мои шаблоны», тексты появятся на вкладке «Заглушка». Прежний дизайн вернёт Ctrl+Z.')); if (!/<style/.test(code)) box.append(h('p', { class: 'hint' }, 'CSS этого Bio в файле не нашёлся. Возьмите его в настройках профиля на JanitorAI и вставьте на вкладку «All Code» внизу.')); }
  }
  async function take(list) { files = files.concat([...list]); const b = dlg.querySelector('.meout'); b.textContent = 'Читаю файл…'; try { cur = await read(files); } catch (e) { cur = { pages: [], pics: new Map() }; } draw(); }
  function make() {
    const { h } = JP.ui, pickF = h('input', { type: 'file', accept: '.mhtml,.mht,.html,.htm', multiple: true, hidden: true, id: 'meFile' }), pickD = h('input', { type: 'file', webkitdirectory: true, multiple: true, hidden: true, id: 'meDir' });
    pickF.onchange = () => { files = []; take(pickF.files).then(() => { pickF.value = ''; }); }; pickD.onchange = () => { take(pickD.files).then(() => { pickD.value = ''; }); };
    const ok = h('button', { class: 'btn main mego', type: 'button', disabled: true, onclick: async () => {
      ok.disabled = true; const pick = dlg.querySelector('#mePut'), wear = !!pick && pick.checked, d = await build(cur), i = ME.list.findIndex(x => x.name === d.name), old = ME.list[i];
      d.t = old ? old.t : Date.now(); if (d.bio) { d.texts = old && old.bio === d.bio && old.texts || await JP.saved.pull(d.bio); }
      if (i < 0) ME.list.push(d); else ME.list[i] = d; gone = gone.filter(g => g.d.name !== d.name); const safe = await store(d); dlg.close(); const put = !d.bio ? false : wear ? JPShelf.show(d.name, d.bio) : !!JPShelf.keep(d.name, d.bio, d.name), kept = ME.use(d.name) || safe; JP.tab('demo');
      JP.toast(!kept ? 'Профиль показан, но в хранилище браузера не поместился: после закрытия выберите файл снова' : !d.bio ? 'Ваш профиль в превью. Ботов можно вставить в Bio: «Добавить» → «Боты»' : put && wear ? 'Дизайн на холсте и в «Мои шаблоны», тексты лежат на вкладке «Заглушка»' : put ? 'Дизайн сохранён в «Мои шаблоны», тексты лежат на вкладке «Заглушка»' : 'Тексты лежат на вкладке «Заглушка», а дизайну не хватило места в «Мои шаблоны»');
    } }, 'Загрузить');
    dlg = h('dialog', { id: 'meDlg', 'aria-label': 'Загрузить профиль с JanitorAI' }, h('h2', {}, 'Загрузить профиль с JanitorAI'),
      h('ol', { class: 'mesteps' }, h('li', {}, 'Откройте свой профиль на JanitorAI, прокрутите до конца и нажмите Ctrl+S.'), h('li', {}, 'Тип файла: «Веб-страница, один файл» (.mhtml).'), h('li', {}, 'Выберите этот файл здесь. Если страниц с ботами несколько, сохраните каждую и выберите все сразу.')),
      h('p', { class: 'hint' }, 'Файл читает только ваш браузер. Из него берутся ник, аватар, значки, дата, подписчики, карточки ботов и Bio.'), h('div', { class: 'meout', role: 'status' }), pickF, pickD,
      h('div', { class: 'dlg-actions' }, h('button', { class: 'btn', type: 'button', onclick: () => pickF.click() }, 'Выбрать файл'), h('button', { class: 'btn medir', type: 'button', hidden: true, onclick: () => pickD.click() }, 'Выбрать папку'), h('span', { class: 'grow' }), h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Закрыть'), ok));
    dlg.unsaved = () => files.length && !(cur && !cur.pages[0]) ? 'Профиль ещё не загружен. Нажмите «Загрузить» или «Закрыть»' : ''; document.body.append(dlg);
  }
  ME.open = list => { if (!dlg) make(); cur = null; files = []; draw(); if (!dlg.open) dlg.showModal(); if (list) return take(list); };

  /* ---------- «Мои профили»: заглушка и всё, что загружено с JanitorAI ---------- */
  let box = null, gone = [];
  function draw2() {
    if (!box || !box.open) return; const { h } = JP.ui, L = ME.list.map(d => ({ d })), now = ME.data ? ME.data.name : ''; gone.forEach(g => L.splice(g.i, 0, g));
    const row = (who, pic, name, note, ...acts) => { const cur = who === now; return h('div', { class: 'shrow' + (cur ? ' cur' : ' pick'), title: cur ? null : 'Показать в превью', onclick: e => { if (cur || e.target.closest('.btn,.mini')) return; ME.use(who); const b = box.querySelector('.shrow.cur .shgo'); if (b) b.focus({ preventScroll: true }); } }, pic ? h('img', { class: 'meava', src: pic, alt: '', referrerpolicy: 'no-referrer' }) : h('i', { class: 'meava' }), h('div', { class: 'shname' }, h('button', { class: 'shgo', type: 'button', 'aria-current': cur ? 'true' : null }, h('span', { translate: 'no' }, name), h('small', {}, note))), cur && h('span', { class: 'shnow' }, 'сейчас в превью'), acts); };
    box.querySelector('.shlist').replaceChildren(row('', 'img/test/avatar.webp', '@Your_Name', 'Заглушка с примером ботов'), ...L.map(g => { const d = g.d; if (g.i !== undefined) return h('div', { class: 'shrow off' }, h('span', { class: 'grow' }, 'Удалён: ', h('span', { translate: 'no' }, d.name)), h('button', { class: 'btn small', onclick: () => { ME.list.splice(g.i, 0, d); gone = gone.filter(x => x !== g); store(d); if (g.was) ME.use(d.name); else { draw2(); JP.emit('redraw'); } } }, 'Вернуть'));
      return row(d.name, d.avatar, d.name, 'Ботов: ' + d.bots.length, h('button', { class: 'btn small', title: 'Выберите свежий файл страницы: профиль с этим ником обновится', onclick: () => ME.open() }, 'Обновить данные'), h('button', { class: 'mini', title: 'Удалить', 'aria-label': 'Удалить', onclick: () => {
        const i = ME.list.indexOf(d), was = ME.data === d; ME.list.splice(i, 1); gone.push({ d, i, was }); ask('readwrite', s => s.delete(d.name)).catch(() => {}); if (own === d) { own = null; local(null); } if (was) ME.use(''); else { draw2(); JP.emit('redraw'); }
      } }, '×')); }));
  }
  ME.people = () => {
    const { h } = JP.ui; if (!box) {
      box = h('dialog', { id: 'meList', 'aria-label': 'Мои профили' }, h('div', { class: 'dlg-head' }, h('h2', {}, 'Мои профили'), h('span', { class: 'grow' }), h('button', { class: 'btn', onclick: () => box.close() }, 'Закрыть')), h('p', { class: 'dlg-note' }, 'Чей ник, аватар, значки и боты стоят в превью. Дизайн при этом не меняется, он лежит в «Мои шаблоны».'), h('div', { class: 'shlist' }), h('div', { class: 'dlg-actions' }, h('button', { class: 'btn main', onclick: () => ME.open() }, 'Загрузить с JanitorAI')));
      box.addEventListener('close', () => { gone = []; }); document.body.append(box);
    }
    if (!box.open) box.showModal(); draw2();
  };
  JP.$('#openMe').onclick = ME.people; JP.on('state', () => label()); label();

  /* Раздел на вкладке «Заглушка» */
  ME.panel = () => {
    const { h, opts } = JP.ui; if (!ME.list.length) return [h('button', { class: 'btn full', onclick: () => ME.open() }, 'Загрузить с JanitorAI'), h('p', { class: 'hint' }, 'Ваши ник, аватар, значки и боты вместо примера, а тексты из Bio отдельным списком. Нужен файл со страницей профиля.'), JPArt.stub()];
    const s = h('select', { id: 'meWho', translate: 'no', 'aria-label': 'Чей профиль в превью' }, opts([['', JPLang.t('Заглушка') + ' @Your_Name'], ...ME.list.map(d => [d.name, d.name])], ME.data ? ME.data.name : '')); s.onchange = () => ME.use(s.value);
    return [s, h('button', { class: 'btn full', style: 'margin:8px 0 4px', onclick: ME.people }, 'Мои профили'), !ME.data && JPArt.stub()];
  };
})();
