// Original diagrams, drawn as SVG. Colours come from course.css classes:
// .ln line, .thin, .hot tripping quantity, .zone zone 1, .z2, .z3, .fillz shaded area, .lbl text.
export const svg = (w, h, title, body) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${body}</svg>`;
export const t = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" class="lbl ${c}" text-anchor="${a}">${s}</text>`;
export const l = (x1, y1, x2, y2, c = 'ln') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
export const p = (d, c = 'ln') => `<path d="${d}" class="${c}"/>`;
export const c = (x, y, r, k = 'ln') => `<circle cx="${x}" cy="${y}" r="${r}" class="${k}"/>`;
export const r = (x, y, w, h, k = 'ln', q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" class="${k}"/>`;
export const brk = (x, y) => r(x - 8, y - 8, 16, 16, 'box');
export const curve = (f, a, b, n = 80) => Array.from({ length: n + 1 }, (_, i) => {
  const [x, y] = f(a + (b - a) * i / n);
  return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join('');
export const arrow = (x1, y1, x2, y2, k = 'ln') => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 10;
  const q = (d) => `${(x2 - h * Math.cos(a + d)).toFixed(1)} ${(y2 - h * Math.sin(a + d)).toFixed(1)}`;
  return l(x1, y1, x2, y2, k) + p(`M${q(0.4)}L${x2} ${y2}L${q(-0.4)}`, k);
};
export const rad = (d) => d * Math.PI / 180;


// One-line symbols. xf: transformer centred on x. gen: source circle. dev: relay bubble. ct: current transformer loop on a horizontal line.
export const xf = (x, y, k = 14) => c(x - k * 0.6, y, k, 'box') + c(x + k * 0.6, y, k, 'box') + c(x - k * 0.6, y, k, 'nofill');
export const xfv = (x, y, k = 14) => c(x, y - k * 0.6, k, 'box') + c(x, y + k * 0.6, k, 'box') + c(x, y - k * 0.6, k, 'nofill');
export const gen = (x, y, s = 'G', k = 18) => c(x, y, k, 'box') + t(x, y + 5, s);
export const dev = (x, y, s, k = 19) => c(x, y, k, 'relay') + t(x, y + 5, s, s.length > 3 ? 'small relx' : 'relx');
// CTs touch the conductor. Secondary leads (class sec) start at the feet, (x ± 10, y + 5), or at the middle, (x, y + 5), in a one-line view.
export const ct = (x, y) => p(`M${x - 10} ${y + 5}a5 5 0 0 1 10 0a5 5 0 0 1 10 0`);
// The same opening upward, for relays drawn above the line: feet at (x ± 10, y − 5), middle at (x, y − 5).
export const ctu = (x, y) => p(`M${x - 10} ${y - 5}a5 5 0 0 0 10 0a5 5 0 0 0 10 0`);
// The same on a vertical conductor at x. d = 1 opens to the right, −1 to the left: feet at (x + 5d, y ± 10), middle at (x + 5d, y).
export const ctv = (x, y, d = 1) => p(`M${x + 5 * d} ${y - 10}a5 5 0 0 ${d > 0 ? 0 : 1} 0 10a5 5 0 0 ${d > 0 ? 0 : 1} 0 10`);
export const gnd = (x, y) => l(x, y, x, y + 8) + l(x - 10, y + 8, x + 10, y + 8) + l(x - 6, y + 12, x + 6, y + 12) + l(x - 2.5, y + 16, x + 2.5, y + 16);
export const res = (x, y, h = 34) => r(x - 6, y, 12, h, 'box');
export const coil = (x, y, n = 4, d = 10) => p(`M${x} ${y}` + Array.from({ length: n }, () => `a${d / 2} ${d / 2} 0 0 1 0 ${d}`).join(''));
export const hcoil = (x, y, n = 4, d = 12) => p(`M${x} ${y}` + Array.from({ length: n }, () => `a${d / 2} ${d / 2} 0 0 1 ${d} 0`).join(''));
// Series impedance: a coil centred between x1 and x2 on a line at y, with its label above. zv is the same on a vertical lead.
export const zh = (x1, x2, y, s = '', n = 4, dy = -13) => { const m = (x1 + x2) / 2, w = n * 6; return l(x1, y, m - w, y) + hcoil(m - w, y, n, 12) + l(m + w, y, x2, y) + (s ? t(m, y + dy, s) : ''); };
export const zv = (x, y1, y2, s = '', n = 3) => { const m = (y1 + y2) / 2, w = n * 6; return l(x, y1, x, m - w) + coil(x, m - w, n, 12) + l(x, m + w, x, y2) + (s ? t(x + 13, m + 5, s, '', 'start') : ''); };
// Resistors as zigzags, 36 long: rh from (x, y) to the right, rv from (x, y) down.
export const rh = (x, y, k = 'ln') => p(`M${x} ${y}l3 -7l6 14l6 -14l6 14l6 -14l6 14l3 -7`, k);
export const rv = (x, y, k = 'ln') => p(`M${x} ${y}l7 3l-14 6l14 6l-14 6l14 6l-14 6l7 3`, k);
export const cap = (x, y) => l(x - 11, y, x + 11, y) + l(x - 11, y + 6, x + 11, y + 6);
// Every fault is this red bolt, placed on the conductor, with a red label.
export const bolt = (x, y) => p(`M${x + 5} ${y - 20}L${x - 9} ${y + 2}H${x - 1}L${x - 6} ${y + 18}L${x + 9} ${y - 6}H${x + 1}Z`, 'bolt');
export const fault = (x, y, s = 'fault', dy = -28, a = 'middle', dx = 0) => bolt(x, y) + t(x + dx, y + dy, s, 'hotx', a);
// Wye and delta marks. The wye neutral lead ends at (x, y + 14).
export const wye = (x, y, grounded) => p(`M${x - 10} ${y - 9}L${x} ${y}L${x + 10} ${y - 9}M${x} ${y}V${y + 12}`) + (grounded ? gnd(x, y + 12) : '');
export const delta = (x, y, k = 10) => p(`M${x} ${y - k}L${x + k} ${y + k * 0.75}H${x - k}Z`);
export const boxt = (x, y, w, h, lines, k = 'box') => r(x, y, w, h, k, 4) + [].concat(lines).map((s, i, a) => t(x + w / 2, y + h / 2 + 5 + (i - (a.length - 1) / 2) * 18, s)).join('');
// Polar helper: point at magnitude m, angle d (degrees) from an origin with scale k.
export const pol = (o, k, m, d) => [+(o[0] + m * k * Math.cos(rad(d))).toFixed(1), +(o[1] - m * k * Math.sin(rad(d))).toFixed(1)];
export const phasor = (o, k, m, d, s = '', cls = 'ln', off = 15) => { const q = pol(o, k, m, d), e = pol(q, 1, off, d); return arrow(...o, ...q, cls) + (s ? t(e[0], e[1] + 5, s, cls === 'hot' ? 'hotx' : '') : ''); };
// Plot frame. x and y map data to pixels; log scales with lx, ly.
export const plot = ({ x0, x1, y0, y1, lx, ly, X = 70, Y = 20, W = 580, H = 250, xt = [], yt = [], xl = '', yl = '', grid = true }) => {
  const f = (v, a, b, g) => g ? (Math.log10(v) - Math.log10(a)) / (Math.log10(b) - Math.log10(a)) : (v - a) / (b - a);
  const x = (v) => +(X + W * f(v, x0, x1, lx)).toFixed(1), y = (v) => +(Y + H * (1 - f(v, y0, y1, ly))).toFixed(1);
  const lab = (v) => String(v).replace('-', '−');
  const frame = (grid ? xt.map((v) => l(x(v), Y, x(v), Y + H, 'grid')).join('') + yt.map((v) => l(X, y(v), X + W, y(v), 'grid')).join('') : '') +
    l(X, Y + H, X + W, Y + H, 'thin') + l(X, Y, X, Y + H, 'thin') + xt.map((v) => t(x(v), Y + H + 18, lab(v))).join('') + yt.map((v) => t(X - 8, y(v) + 5, lab(v), '', 'end')).join('') +
    t(X + W, Y + H + 38, xl, '', 'end') + t(X + 4, Y - 6, yl, '', 'start');
  const line = (g, a, b, k = 'ln', n = 120) => { const la = lx ? Math.log10(a) : a, lb = lx ? Math.log10(b) : b; return p(curve((u) => { const v = lx ? 10 ** u : u; return [x(v), y(Math.min(Math.max(g(v), Math.min(y0, y1)), Math.max(y0, y1)))]; }, la, lb, n), k); };
  return { x, y, frame, line };
};
