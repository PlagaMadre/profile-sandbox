/* ============================================================
   ПРАВИЛА СТРОГОЙ ФИЛЬТРАЦИИ — можно править под себя.
   JanitorAI не публикует список того, что вырезает. Поэтому:
     level 'cut'   — почти наверняка вырежется (стандарт любого санитайзера);
     level 'risk'  — может не сработать, проверьте на сайте;
     level 'error' — ошибка в коде;
     level 'info'  — подсказка.
   ============================================================ */
(function () {
  /* Правило ждёт щелчка: элемент есть, просто сейчас он закрыт или не отмечен */
  const asleep = sel => { try { return !!JP.doc.querySelector(JPCss.bare(sel).replace(/\[open\]|\.pp-fl-tag-selected/g, '')); } catch (e) { return false; } };
  const R = window.JPRules = {
    /* Вид ссылки на картинку. ok — проверенная медиатека Janitor, site — картинка самого сайта, typo — адрес Janitor с ошибкой, other — чужой сайт, '' — не ссылка.
       Смотрим только на вид адреса: открылась ли картинка, видно по ней самой */
    media: u => { const s = (u || '').trim(); if (!/^https?:\/\//i.test(s)) return ''; if (/^https:\/\/ella\.janitorai\.com\/media-approved\/[\w-]{8,}\.(webp|png|jpe?g|gif|avif)(\?[^\s]*)?$/.test(s)) return 'ok'; if (/^https:\/\/ella\.janitorai\.com\/(bot-avatars|avatars|profile-avatar-approved|events|hotlink-ok)\/[^\s"'<>]+\.(webp|png|jpe?g|gif|avif|svg)(\?[^\s]*)?$/.test(s)) return 'site'; return /^https?:\/\/ella\.janitorai\.com(\/|$)/i.test(s) ? 'typo' : 'other'; },
    /* удаляются вместе с содержимым */
    dropTags: ['script', 'iframe', 'object', 'embed', 'applet', 'link', 'meta', 'base', 'frame', 'frameset', 'noscript', 'template', 'title'],
    /* тег удаляется, содержимое остаётся */
    unwrapTags: ['form', 'input', 'button', 'select', 'option', 'textarea', 'html', 'head', 'body', 'dialog'],
    /* поведение не подтверждено */
    riskTags: ['svg', 'math', 'video', 'audio', 'source', 'canvas', 'picture', 'marquee', 'map', 'area', 'slot', 'portal'],
    okTags: 'a abbr b big blockquote br center cite code dd del details dfn div dl dt em figcaption figure font h1 h2 h3 h4 h5 h6 header footer section article aside main nav hr i img ins kbd label li mark ol p pre q rp rt ruby s samp small span strike strong style sub summary sup table tbody td tfoot th thead time tr tt u ul var wbr'.split(' '),
    cssCut: [
      { at: '@import', msg: '@import: внешние стили и шрифты на сайте отключены', confirmed: true },
      { at: '@font-face', msg: '@font-face: свои шрифты на сайте отключены', confirmed: true },
      { value: /url\(/i, msg: 'картинки и рисунки через url() сайт вырезает вместе со всей строкой. Картинку вставляйте в Bio блоком, узор рисуйте градиентом', confirmed: true },
      { at: '@property', msg: '@property: сайт это вырезает' },
      { value: /expression\s*\(/i, msg: 'expression(): исполняемый код' },
      { value: /(java|vb)script\s*:/i, msg: 'javascript: внутри CSS' },
      { prop: /^(behavior|-moz-binding)$/, msg: 'свойство запускает код' }
    ],
    cssRisk: [
      { prop: /^(scroll-(snap|margin|padding|behavior)|offset-(path|distance|rotate|anchor)|overflow-clip-margin|mask-composite)/, value: /./, msg: 'это свойство сайт вырезает, замены у него нет' }
    ]
  };
  const bad = v => /^\s*(java|vb)script:/i.test(v.replace(/[\s\u0000-\u001f]/g, '')) || /^\s*data:text\/html/i.test(v);

  /* Удаляет запрещённое из дерева. Возвращает то же дерево. */
  R.cleanDom = root => {
    root.querySelectorAll('*').forEach(el => {
      const t = el.localName;
      if (R.dropTags.includes(t)) return el.remove();
      [...el.attributes].forEach(a => { if (/^on/i.test(a.name) || a.name === 'srcdoc' || (/^(href|src|action|xlink:href|poster)$/i.test(a.name) && bad(a.value))) el.removeAttribute(a.name); });
      if (R.unwrapTags.includes(t)) el.replaceWith(...el.childNodes);
    });
    return root;
  };
  const cutSpan = (css, parsed) => {
    const spans = [];
    parsed.ats.forEach(a => { if (a.end && R.cssCut.some(r => r.at === a.name)) spans.push([a.start, a.end]); });
    parsed.rules.forEach(r => r.decls.forEach(d => { if (R.cssCut.some(c => !c.at && (!c.prop || c.prop.test(d.prop)) && (!c.value || c.value.test(d.value)))) spans.push([d.start, d.end]); }));
    return spans.sort((a, b) => b[0] - a[0]);
  };
  const clean = css => { cutSpan(css, JPCss.parse(css)).forEach(([a, b]) => css = css.slice(0, a) + css.slice(b)); return css; };
  /* tail — то, что дописано в конец (правки мышкой). Пока их тянут, начало не меняется, и чистить его каждый раз заново незачем.
     Делить можно, только если начало закончено: без ошибок, незакрытых скобок и url( */
  let was = ['', '', false]; R.cleanCss = (css, tail) => {
    if (!tail) return clean(css); if (was[0] !== css) { const low = css.toLowerCase(); was = [css, clean(css), !JPCss.parse(css).errors.length && low.lastIndexOf('url(') <= low.lastIndexOf(')')]; }
    return was[2] ? was[1] + '\n\n' + clean(tail) : clean(css + '\n\n' + tail);
  };

  R.lintHtml = html => {
    const out = [], line = JPCss.lineIndex(html), stack = [];
    const add = (level, pos, msg) => out.push({ level, where: 'html', line: line(pos), msg });
    const src = html.replace(/<!--[\s\S]*?(-->|$)/g, m => m.replace(/[^\n]/g, ' '));
    const VOID = /^(br|hr|img|input|link|meta|base|source|embed|wbr|area|frame|col|track)$/, OPT = /^(p|li|td|tr|th|dt|dd|tbody|thead|option)$/;
    const re = /<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi; let m;
    while ((m = re.exec(src))) {
      const t = m[2].toLowerCase(), at = m.index;
      if (m[1]) {
        const k = stack.map(s => s.t).lastIndexOf(t);
        if (k < 0) { if (!VOID.test(t)) add('error', at, `Лишний закрывающий тег </${t}>`); }
        else { stack.splice(k).slice(1).forEach(s => { if (!OPT.test(s.t)) add('error', s.at, `Тег <${s.t}> не закрыт`); }); }
        continue;
      }
      if (t === 'script' || t === 'style') { const e = src.toLowerCase().indexOf('</' + t, at); re.lastIndex = e < 0 ? src.length : e; stack.push({ t, at }); }
      else if (!VOID.test(t) && !/\/\s*$/.test(m[3])) stack.push({ t, at });
      if (R.dropTags.includes(t)) add('cut', at, `Тег <${t}> будет удалён вместе с содержимым`);
      else if (R.unwrapTags.includes(t)) add('cut', at, `Тег <${t}> будет удалён, его текст останется`);
      else if (R.riskTags.includes(t) || !R.okTags.includes(t)) add('risk', at, `Тег <${t}>: неизвестно, пропустит ли его сайт`);
      const ar = /([^\s=\/"'>]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g; let a;
      while ((a = ar.exec(m[3]))) {
        const n = a[1].toLowerCase(), v = a[2].replace(/^["']|["']$/g, '');
        if (/^on/.test(n)) add('cut', at, `Атрибут ${n} запускает скрипт и будет удалён`);
        else if (/^(href|src)$/.test(n)) {
          if (bad(v)) add('cut', at, `Ссылка «${v.slice(0, 30)}» будет удалена`);
          else if (t === 'img' && /^(data:|img\/)/i.test(v)) add('risk', at, 'Картинка-заглушка: замените её ссылкой на свою картинку (https://…)');
          else if (/^(file:|[a-z]:\\)/i.test(v)) add('error', at, 'Ссылка ведёт на файл вашего компьютера, другие его не увидят');
        } else if (n === 'style') {
          v.split(';').forEach(d => { const k = d.indexOf(':'); if (k < 0) return; const p = d.slice(0, k).trim(), val = d.slice(k + 1).trim(); if (/url\(/i.test(val)) add('risk', at, 'url() в style: сайт, скорее всего, вырежет'); R.cssRisk.forEach(r => { if ((!r.prop || r.prop.test(p)) && r.value.test(val)) add('risk', at, r.msg); }); });
        }
      }
    }
    stack.forEach(s => { if (!OPT.test(s.t)) add('error', s.at, `Тег <${s.t}> не закрыт`); });
    return out;
  };

  /* Эти классы предлагает конструктор Janitor, но в профиле их нет (сверено 24.12.2026) */
  const RARE = /\.pp-(fl-(privacy|custom-tag)|top-bar-(notifications-modal|logo-(sub-)?name)|mnb-item-active)/;
  const HASH = /\.(css-[a-z0-9]{5,8}(?:-\w+)?|_[a-zA-Z]\w*_[a-z0-9]{5}_\d+)(?![\w-])/g;
  /* Для класса-хеша ищет постоянный класс, который стоит ровно на тех же элементах */
  function stableFor(cls, doc) {
    const els = [...doc.querySelectorAll('.' + CSS.escape(cls))];
    if (!els.length) {
      const m = /^(_[a-zA-Z]\w*?_)[a-z0-9]{5}_\d+$/.exec(cls);
      return m && doc.querySelector(`[class*="${m[1]}"]`) ? `[class*="${m[1]}"]` : null;
    }
    return [...els[0].classList].filter(c => /^(pp-|profile-|character)/.test(c)).map(c => '.' + c).find(s => { const all = doc.querySelectorAll(s); return all.length === els.length && els.every(e => e.matches(s)); }) || null;
  }

  /* Прячут саму кнопку или пункт меню, а не значок внутри неё: свой значок вместо точек — обычное дело */
  const hidesBlock = s => !/::?(before|after)/.test(s) && /options-menu|block-button|report/i.test(s.trim().split(/[\s>+~]+(?![^(]*\))/).pop());
  R.lintCss = (css, doc) => {
    const p = JPCss.parse(css), out = [], once = new Map();
    const add = (level, line, msg, extra) => out.push(Object.assign({ level, where: 'css', line, msg }, extra));
    const group = (key, level, line, msg, extra) => { const o = once.get(key); if (o) { o.count++; return; } const it = Object.assign({ level, where: 'css', line, msg, count: 1 }, extra); once.set(key, it); out.push(it); };
    p.errors.forEach(e => add('error', e.line, e.msg));
    p.ats.forEach(a => { if (a.name === '@container') add('risk', a.line, '@container: сайт это вырезает, используйте @media'); });
    p.ats.forEach(a => R.cssCut.forEach(r => { if (r.at === a.name) add('cut', a.line, r.msg); }));
    const fonts = new Set(JPSite.SITE_FONTS.concat(JPSite.MORE_FONTS, JPSite.SAFE_FONTS).map(f => f.toLowerCase()));
    const generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|inherit|initial|unset|revert|ui-.*|var\(.*)$/;
    p.rules.forEach(r => {
      r.decls.forEach(d => {
        R.cssCut.forEach(c => { if (!c.at && (!c.prop || c.prop.test(d.prop)) && (!c.value || c.value.test(d.value))) add('cut', d.line, `${d.prop}: ${c.msg}`); });
        R.cssRisk.forEach(c => { if ((!c.prop || c.prop.test(d.prop)) && c.value.test(d.value)) add('risk', d.line, c.msg); });
        if (!d.prop.startsWith('--') && !/^(-moz-|-ms-|-o-)/.test(d.prop) && !/^(behavior)$/.test(d.prop)) {
          if (!d.value) add('error', d.line, `У свойства ${d.prop} нет значения`);
          else if (!CSS.supports(d.prop, d.value) && !CSS.supports(d.prop.replace(/^-webkit-/, ''), d.value)) add('error', d.line, CSS.supports(d.prop, 'inherit') ? `Неверное значение: ${d.prop}: ${d.value.slice(0, 40)}` : `Неизвестное свойство ${d.prop}`);
        }
        if (d.prop === 'font-family') {
          const f = JPCss.splitSel(d.value)[0].replace(/["']/g, '').trim();
          if (f && !generic.test(f.toLowerCase()) && !fonts.has(f.toLowerCase())) group('f:' + f, 'info', d.line, `Шрифт «${f}» есть не у всех: у части зрителей будет запасной`);
        }
        if (JPCss.splitSel(r.selector).some(hidesBlock) && ((d.prop === 'display' && d.value === 'none') || (d.prop === 'visibility' && d.value === 'hidden') || (d.prop === 'opacity' && parseFloat(d.value) === 0) || (d.prop === 'pointer-events' && d.value === 'none')))
          add('risk', d.line, 'Нельзя прятать кнопку, через которую вас блокируют: правила JanitorAI это запрещают, за такое отключают CSS');
      });
      JPCss.splitSel(r.selector).forEach(sel => {
        if (!sel) return add('error', r.line, 'Лишняя запятая в селекторе: правило не сработает');
        const hashes = sel.match(HASH) || [];
        let found = null;
        try { found = doc && doc.querySelector(JPCss.bare(sel)); } catch (e) { /* :has(:target) без состояния пустеет, поэтому верный ли селектор, решает его полный вид */ try { found = doc.querySelector(sel); } catch (e2) { return add('error', r.line, `Ошибка в селекторе «${sel.slice(0, 60)}»`); } }
        hashes.forEach(h => {
          const c = h.slice(1), fix = doc && stableFor(c, doc), here = doc && doc.querySelector(h);
          group('h:' + c, 'info', r.line, here ? `${h} — технический класс, он меняется при обновлениях сайта` : `${h} — в макете такого класса нет: он устарел или появляется позже, например у подсказок. Профилю это не вредит`, fix ? { fix: { from: h, to: fix } } : {});
        });
        if (!found && !hashes.length && doc && !/\.pp-tag-[\w-]+/.test(sel)) {
          const typo = /(^|[\s,>+~])(css-[a-z0-9]{5,8}|(?:pp|profile)-[\w-]+)/.exec(sel);
          typo ? add('error', r.line, `Перед «${typo[2]}» пропущена точка`) : window.JPLive && JPLive.spare(doc, JPCss.bare(sel)) ? 0 : /\[open\]|tag-selected/.test(sel) && asleep(sel) ? 0 : RARE.test(sel) ? group('n:' + sel, 'info', r.line, `«${sel.slice(0, 70)}» — есть в списке Janitor, но на странице профиля сайт его не показывает`) : group('u:' + sel, 'info', r.line, `«${sel.slice(0, 70)}» — в макете такого элемента нет, проверить нельзя`);
        }
      });
    });
    return out;
  };
})();
