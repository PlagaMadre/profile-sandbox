/* Разбор CSS с номерами строк. Нужен, чтобы находить ошибки и расставлять разделители. */
(function () {
  function lineIndex(text) {
    const starts = [0];
    for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
    return pos => { let a = 0, b = starts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; starts[m] <= pos ? a = m : b = m - 1; } return a + 1; };
  }

  /* Куски без особых знаков проходим разом, а не по букве */
  const PLAIN = /[^"'/]+/y, INQ = /[^"'\\\n]+/y, WORDS = /[^"'\\(){};,]+/y;
  /* Заменяет комментарии пробелами: позиции и строки не сдвигаются. */
  function maskComments(css, errors) {
    let out = '', i = 0, q = null;
    while (i < css.length) {
      const run = q ? INQ : PLAIN; run.lastIndex = i; if (run.test(css)) { out += css.slice(i, run.lastIndex); i = run.lastIndex; if (i >= css.length) break; }
      const c = css[i];
      if (q) { out += c; if (c === '\\') { out += css[i + 1] || ''; i += 2; continue; } if (c === q || c === '\n') q = null; i++; continue; }
      if (c === '"' || c === "'") { q = c; out += c; i++; continue; }
      if (c === '/' && css[i + 1] === '*') {
        let e = css.indexOf('*/', i + 2);
        if (e < 0) { errors.push({ pos: i, msg: 'Комментарий /* не закрыт: весь код после него не работает' }); e = css.length; } else e += 2;
        out += css.slice(i, e).replace(/[^\n]/g, ' '); i = e; continue;
      }
      out += c; i++;
    }
    return out;
  }

  function parse(css) {
    const raw = [], rules = [], ats = [], src = maskComments(css, raw), line = lineIndex(css);
    let i = 0; const n = src.length;
    const err = (pos, msg) => raw.push({ pos, msg });
    /* читает до одного из стоп-символов на нулевом уровне скобок */
    function until(stops) {
      const s = i; let par = 0;
      while (i < n) {
        WORDS.lastIndex = i; if (WORDS.test(src)) { i = WORDS.lastIndex; if (i >= n) break; }
        const c = src[i];
        if (c === '"' || c === "'") { i++; while (i < n && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') i++; i++; } i++; continue; }
        if (c === '\\') { i += 2; continue; }
        if (c === '(') { if (/url$/i.test(src.slice(Math.max(0, i - 3), i)) && !/^\s*["']/.test(src.slice(i + 1, i + 6))) { const e = src.indexOf(')', i); if (e > 0) { i = e + 1; continue; } } par++; }
        else if (c === ')') par = Math.max(0, par - 1);
        else if (c === '}' || c === '{' ? stops.includes(c) : !par && stops.includes(c)) break;
        i++;
      }
      return { text: src.slice(s, i), start: s };
    }
    const lead = p => p.start + (p.text.length - p.text.trimStart().length);

    function decls(parent, media) {
      const rule = { selector: parent.sel, media, start: parent.start, line: line(parent.start), decls: [] };
      rules.push(rule);
      while (i < n) {
        const p = until([';', '{', '}']), t = p.text.trim(), at = lead(p);
        if (src[i] === '{') {
          i++;
          if (t.startsWith('@')) { nest(t, media, parent, at); continue; }
          if (/^[\w-]+\s*:\s/.test(t) && !/^[\w-]+:(hover|focus|active|before|after|not|is|has|nth)/.test(t)) err(at, 'Похоже, здесь пропущена ; или } — правило перед этой строкой не закрыто');
          decls({ sel: t.includes('&') ? t.replace(/&/g, parent.sel) : parent.sel + ' ' + t, start: at }, media); continue;
        }
        if (t) {
          const m = /^([-\w]+)\s*:\s*([\s\S]*)$/.exec(t);
          const semi = src[i] === ';';
          if (!m) err(at, `Непонятная строка «${t.slice(0, 50)}» — браузер её пропустит`);
          else rule.decls.push({ prop: m[1].startsWith('--') ? m[1] : m[1].toLowerCase(), value: m[2].replace(/\s*!\s*important\s*$/i, '').trim(), important: /!\s*important\s*$/i.test(m[2]), start: at, end: i + (semi ? 1 : 0), line: line(at) });
        }
        if (src[i] === ';') { i++; continue; }
        if (src[i] === '}') { i++; rule.end = i; return; }
      }
      rule.end = n; err(parent.start, `У блока «${parent.sel.slice(0, 40)}» нет закрывающей }`);
    }
    function nest(prelude, media, parent, at) {
      const name = prelude.split(/[\s(]/)[0].toLowerCase(), start = i;
      if (/keyframes$/.test(name) || ['@font-face', '@property', '@page', '@counter-style'].includes(name)) {
        let d = 1; while (i < n && d) { if (src[i] === '{') d++; if (src[i] === '}') d--; i++; }
        ats.push({ name, prelude, start: at, end: i, line: line(start - 1), body: src.slice(start, i - 1) }); return;
      }
      const m = media ? media + ' / ' + prelude : prelude;
      ats.push({ name, prelude, line: line(start - 1), container: true, start: at });
      if (parent) decls({ sel: parent.sel, start }, m); else block(m, start);
    }
    function block(media, openPos) {
      while (i < n) {
        const p = until(['{', '}', ';']), t = p.text.trim(), at = lead(p);
        const c = src[i];
        if (c === '{') { i++; if (!t) err(at, 'Перед { нет селектора'); t.startsWith('@') ? nest(t, media, null, at) : decls({ sel: t, start: at }, media); }
        else if (c === ';') { i++; if (t.startsWith('@')) ats.push({ name: t.split(/\s/)[0].toLowerCase(), prelude: t, start: at, end: i, line: line(at) }); else if (t) err(at, `Код вне правила: «${t.slice(0, 40)}»`); }
        else if (c === '}') {
          i++;
          if (media !== null && media !== undefined && openPos !== undefined) { if (t) err(at, `Лишний текст «${t.slice(0, 40)}»`); return; }
          err(i - 1, 'Лишняя } — следующее за ней правило браузер выбросит целиком');
        } else if (t) err(at, `Код вне правила: «${t.slice(0, 40)}»`);
      }
      if (openPos !== undefined) err(openPos, `У блока «${media}» нет закрывающей }`);
    }
    block(null);
    return { rules, ats, errors: raw.map(e => ({ line: line(e.pos), msg: e.msg })), masked: src };
  }

  /* Делит список селекторов по запятым верхнего уровня */
  function splitSel(s) {
    const out = []; let d = 0, b = 0, q = null;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c;
      else if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--;
      else if (c === ',' && !d) { out.push(s.slice(b, i).trim()); b = i + 1; }
    }
    out.push(s.slice(b).trim()); return out;
  }
  /* Убирает состояния и псевдоэлементы, чтобы проверить, есть ли элемент на странице */
  const bare = s => {
    let r = s.replace(/\[(?:data-following|data-selected|aria-selected|aria-expanded|data-state)[^\]]*\]/g, '').replace(/::?(?:-webkit-|-moz-|-ms-)[\w-]+/g, '').replace(/::?(?:before|after|placeholder|selection|marker|first-letter|first-line|backdrop)\b/g, '').replace(/:(?:hover|focus-within|focus-visible|focus|active|visited|checked|disabled|target)\b/g, '');
    r = r.replace(/([>+~\s])\s*$/, '').trim().replace(/([>+~])\s*(?=[>+~])/g, '$1 *');
    return r || '*';
  };
  /* Один и тот же текст за правку разбирают несколько раз: последние разборы хранятся. Готовый разбор только читают, менять его нельзя */
  const memo = new Map(), once = css => { let p = memo.get(css); if (p) memo.delete(css); else { p = parse(css); if (memo.size > 7) memo.delete(memo.keys().next().value); } memo.set(css, p); return p; };
  /* Текст закончен: всё закрыто, и то, что допишут следом, браузер прочтёт отдельно. При любом сомнении false */
  const TOK = /\/\*[\s\S]*?\*\/|"(?:[^"\\\n\r\f]|\\[\s\S])*"|'(?:[^'\\\n\r\f]|\\[\s\S])*'|\\[\s\S]|[^"'\\/()[\]{}]+|[/()[\]{}]/y, PAIR = { ')': '(', ']': '[', '}': '{' };
  let ended = ['', true]; const whole = css => {
    if (ended[0] === css) return ended[1]; const open = []; let i = 0, ok = !/url\(\s*(?!["'\s])|@namespace/i.test(css);
    while (ok && i < css.length) { TOK.lastIndex = i; const m = TOK.exec(css); if (!m) { ok = false; break; } const c = m[0]; if (c === '/' && css[i + 1] === '*') ok = false; else if (c === '(' || c === '[' || c === '{') open.push(c); else if (PAIR[c] && open.pop() !== PAIR[c]) ok = false; i = TOK.lastIndex; }
    ok = ok && !open.length && !once(css).errors.length; ended = [css, ok]; return ok;
  };
  window.JPCss = { parse: once, whole, splitSel, bare, lineIndex };
})();
