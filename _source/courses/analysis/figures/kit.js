// Extra symbols for the power system analysis drawings, on top of the shared ones in _source/figures/lib.js.
import { svg, t, l, p, c, r, arrow, coil, hcoil, rh, rv, zh, zv, gnd } from '../../../figures/lib.js';
export * from '../../../figures/lib.js';
const lab = (x, y, s, k = '', a = 'middle') => (s ? t(x, y, s, k, a) : '');
// Series elements between x1 and x2 on a line at y: resistor, capacitor, generic impedance block.
export const sr = (x1, x2, y, s = '', dy = -14) => { const m = (x1 + x2) / 2; return l(x1, y, m - 18, y) + rh(m - 18, y) + l(m + 18, y, x2, y) + lab(m, y + dy, s); };
export const sc = (x1, x2, y, s = '', dy = -20) => { const m = (x1 + x2) / 2; return l(x1, y, m - 4, y) + l(m + 4, y, x2, y) + l(m - 4, y - 13, m - 4, y + 13) + l(m + 4, y - 13, m + 4, y + 13) + lab(m, y + dy, s); };
export const sb = (x1, x2, y, s = '', w = 44, dy = -17) => { const m = (x1 + x2) / 2; return l(x1, y, m - w / 2, y) + r(m - w / 2, y - 10, w, 20, 'box') + l(m + w / 2, y, x2, y) + lab(m, y + dy, s); };
// The same between y1 and y2 on a vertical lead at x, label to the right (side 1) or left (side -1).
const vl = (x, y, s, side, off = 16) => lab(x + off * side, y + 5, s, '', side > 0 ? 'start' : 'end');
export const pr = (x, y1, y2, s = '', side = 1) => { const m = (y1 + y2) / 2; return l(x, y1, x, m - 18) + rv(x, m - 18) + l(x, m + 18, x, y2) + vl(x, m, s, side); };
export const pc = (x, y1, y2, s = '', side = 1) => { const m = (y1 + y2) / 2; return l(x, y1, x, m - 4) + l(x, m + 4, x, y2) + l(x - 13, m - 4, x + 13, m - 4) + l(x - 13, m + 4, x + 13, m + 4) + vl(x, m, s, side, 20); };
export const px = (x, y1, y2, s = '', side = 1, n = 3) => { const m = (y1 + y2) / 2, w = n * 6; return l(x, y1, x, m - w) + coil(x, m - w, n, 12) + l(x, m + w, x, y2) + vl(x, m, s, side); };
export const pb = (x, y1, y2, s = '', side = 1, h = 44) => { const m = (y1 + y2) / 2; return l(x, y1, x, m - h / 2) + r(x - 10, m - h / 2, 20, h, 'box') + l(x, m + h / 2, x, y2) + vl(x, m, s, side, 18); };
// Voltage source with a sine mark, and current source with an arrow up.
export const vs = (x, y1, y2, s = '', side = -1) => { const m = (y1 + y2) / 2; return l(x, y1, x, m - 17) + c(x, m, 17, 'box') + p(`M${x - 9} ${m}q4.5 -10 9 0t9 0`, 'thinx') + l(x, m + 17, x, y2) + vl(x, m, s, side, 24); };
export const is = (x, y1, y2, s = '', side = -1) => { const m = (y1 + y2) / 2; return l(x, y1, x, m - 17) + c(x, m, 17, 'box') + arrow(x, m + 11, x, m - 11, 'thinx') + l(x, m + 17, x, y2) + vl(x, m, s, side, 24); };
// One-line bus bar (vertical), with its name above.
export const bar = (x, y1, y2, s = '', k = '') => l(x, y1, x, y2, 'bus') + lab(x, y1 - 9, s, k);
export const hbar = (x1, x2, y, s = '', a = 'start') => l(x1, y, x2, y, 'bus') + lab(a === 'start' ? x1 : x2, y - 10, s, '', a);
export const node = (x, y, s = '', dx = 0, dy = -10) => c(x, y, 4, 'dot') + lab(x + dx, y + dy, s);
export const load = (x, y, s = '', d = 1, len = 42) => arrow(x, y, x, y + len * d) + lab(x, y + len * d + (d > 0 ? 18 : -8), s);
// Transformer as two coupled windings standing side by side, terminals at (x ± 12, y) and (x ± 12, y + 72).
export const windings = (x, y, dots = 1) => p(`M${x - 14} ${y}` + 'a6 6 0 0 1 0 12'.repeat(6)) + p(`M${x + 14} ${y}` + 'a6 6 0 0 0 0 12'.repeat(6)) + l(x - 3, y, x - 3, y + 72) + l(x + 3, y, x + 3, y + 72) + (dots ? c(x - 20, y + 4, 3, 'dot') + c(x + 20, y + 4, 3, 'dot') : '');
export const poly = (pts, k = 'ln') => p('M' + pts.map((q) => q.join(' ')).join('L'), k);
export const mlines = (x, y, arr, k = '', a = 'start', h = 20) => arr.map((s, i) => t(x, y + i * h, s, k, a)).join('');
// Text with a subscript, for SVG labels: sub('V', 'ab').
export const sub = (a, b, rest = '') => `${a}<tspan dy="4" font-size="11">${b}</tspan><tspan dy="-4">${rest || '&#8203;'}</tspan>`;
