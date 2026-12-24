/* Простые фигуры для Bio. Каждая — обычный блок: её можно красить, тянуть, поворачивать и класть внутрь другие блоки.
   Углы вырезаны через clip-path, круглые — через скругление, поэтому сайт их не трогает. */
(function () {
  const n1 = v => +v.toFixed(1), poly = P => `polygon(${P.map(p => `${n1(p[0])}% ${n1(p[1])}%`).join(', ')})`;
  /* Правильная фигура из n углов, растянутая на весь блок. inner — глубина лучей у звезды */
  const regular = (n, turn = 0, inner = 0) => { const m = inner ? n * 2 : n, P = Array.from({ length: m }, (_, i) => { const a = (turn + i * 360 / m) * Math.PI / 180, r = inner && i % 2 ? inner : 1; return [Math.sin(a) * r, -Math.cos(a) * r]; }), lim = k => [Math.min(...P.map(p => p[k])), Math.max(...P.map(p => p[k]))], X = lim(0), Y = lim(1); return P.map(p => [(p[0] - X[0]) / (X[1] - X[0]) * 100, (p[1] - Y[0]) / (Y[1] - Y[0]) * 100]); };
  const heart = Array.from({ length: 36 }, (_, i) => { const t = i * Math.PI / 18; return [50 + 50 * Math.sin(t) ** 3, (12 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 29 * 100]; }).map(p => p.map(v => Math.max(0, Math.min(100, v))));
  /* ключ: [название, пропорции (0 — во всю ячейку), ширина, углы или скругление] */
  const LIST = {
    rect: ['Прямоугольник', 0, 0, '0'], round: ['Скруглённый прямоугольник', 0, 0, '28px'], square: ['Квадрат', '1', 160, '0'], circle: ['Круг', '1', 160, '50%'], oval: ['Овал', '8 / 5', 220, '50%'], pill: ['Капсула', '3', 220, '999px'], half: ['Полукруг', '2', 220, '999px 999px 0 0'], quarter: ['Четверть круга', '1', 160, '100% 0 0 0'], ring: ['Кольцо', '1', 160, '50%'],
    tri: ['Треугольник', '8 / 7', 180, [[50, 0], [100, 100], [0, 100]]], corner: ['Прямой треугольник', '1', 160, [[0, 0], [100, 100], [0, 100]]], diamond: ['Ромб', '1', 160, [[50, 0], [100, 50], [50, 100], [0, 50]]], para: ['Параллелограмм', '2', 220, [[25, 0], [100, 0], [75, 100], [0, 100]]], trap: ['Трапеция', '2', 220, [[22, 0], [78, 0], [100, 100], [0, 100]]],
    penta: ['Пятиугольник', '1', 160, regular(5)], hexa: ['Шестиугольник', '8 / 7', 180, regular(6, 30)], octa: ['Восьмиугольник', '1', 160, regular(8, 22.5)], star: ['Звезда', '1', 160, regular(5, 0, .42)], burst: ['Звезда с лучами', '1', 160, regular(12, 0, .78)], heart: ['Сердце', '8 / 7', 170, heart],
    cross: ['Крест', '1', 160, [[33, 0], [67, 0], [67, 33], [100, 33], [100, 67], [67, 67], [67, 100], [33, 100], [33, 67], [0, 67], [0, 33], [33, 33]]], arrow: ['Стрелка', '2', 220, [[0, 28], [60, 28], [60, 0], [100, 50], [60, 100], [60, 72], [0, 72]]], chevron: ['Уголок', '1', 140, [[0, 0], [55, 0], [100, 50], [55, 100], [0, 100], [45, 50]]], bubble: ['Реплика', '3 / 2', 210, [[0, 0], [100, 0], [100, 76], [42, 76], [20, 100], [22, 76], [0, 76]]]
  };
  const KEYS = Object.keys(LIST), cls = k => 'bio-' + (k === 'half' ? 'halfcircle' : k);
  const css = k => {
    const [, ratio, w, f] = LIST[k], cut = Array.isArray(f), s = [];
    s.push('box-sizing: border-box'); if (ratio) s.push(`width: ${w}px`, 'max-width: 100%', `aspect-ratio: ${ratio}`, 'justify-self: center', `padding: ${({ tri: [34, 22, 4], star: [20, 24], heart: [14, 16, 24], bubble: [6, 8, 22], corner: [40, 40, 4, 6], chevron: [10, 8, 10, 40] }[k] || [10, 14]).map(v => Math.round(v * w / 100) + 'px').join(' ')}`, 'align-content: center', 'text-align: center'); else s.push('width: 100%', 'min-height: 120px', 'padding: 14px');
    if (k === 'ring') s.push('border: 24px solid var(--bio-accent)'); else s.push('color: var(--bio-bg)', 'background: var(--bio-accent)'); s.push(cut ? `clip-path: ${poly(f)}` : `border-radius: ${f}`);
    return `.${cls(k)} { ${s.join('; ')}; }`;
  };
  Object.assign(JPBanner.BLOCKS, Object.fromEntries(KEYS.map(k => [k, [LIST[k][0], `<div class="${cls(k)}${LIST[k][1] ? '' : ' bio-half'}"></div>`, css(k)]])));
  const icon = k => {
    const [, ratio, , f] = LIST[k], [a, b] = ratio ? ratio.split('/').map(Number) : [16, 10], q = a / (b || 1), W = Math.min(22, 20 * q), H = W / q, x = 14 - W / 2, y = 14 - H / 2, fill = 'style="fill:var(--ic-acc)"', at = (px, py) => `${n1(x + px * W / 100)} ${n1(y + py * H / 100)}`; let s;
    if (Array.isArray(f)) s = `<path d="M${f.map(p => at(p[0], p[1])).join('L')}z" ${fill}/>`;
    else if (k === 'ring') s = '<circle cx="14" cy="14" r="8.500" style="fill:none;stroke:var(--ic-acc);stroke-width:3.500"/>';
    else if (k === 'circle' || k === 'oval') s = `<ellipse cx="14" cy="14" rx="${W / 2}" ry="${H / 2}" ${fill}/>`;
    else if (k === 'half') s = `<path d="M${at(0, 100)}a${W / 2} ${W / 2} 0 0 1 ${W} 0z" ${fill}/>`;
    else if (k === 'quarter') s = `<path d="M${at(0, 100)}a${W} ${W} 0 0 1 ${W} ${-W}v${W}z" ${fill}/>`;
    else s = `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${k === 'pill' ? H / 2 : k === 'round' ? 4 : 0}" ${fill}/>`;
    return `<svg viewBox="0 0 28 28" aria-hidden="true">${s}</svg>`;
  };
  window.JPShapes = { LIST, KEYS, icon };
})();
