import { svg, ctu, t, l, p, c, brk, gen, xf, bolt, fault, boxt, plot, arrow, zh, hcoil } from './lib.js';
export default {
  wyedelta: ['The same load drawn as wye and as delta. Equal terminal behavior requires each delta branch to be three times each wye branch.', () => {
    const z = (x1, y1, x2, y2, s, ox, oy) => { const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return l(x1, y1, x2, y2) + `<g transform="translate(${mx} ${my}) rotate(${a})"><rect x="-24" y="-3" width="48" height="6" style="fill:var(--panel)"/>${hcoil(-24, 0, 4, 12)}</g>` + t(mx + ox, my + oy + 5, s); };
    return svg(720, 250, 'Wye and delta connected impedances',
      l(40, 40, 180, 40) + z(180, 40, 180, 130, 'Zy', 28, 0) + z(180, 130, 90, 205, 'Zy', -20, -18) + z(180, 130, 270, 205, 'Zy', 22, -18) + l(40, 205, 90, 205) + l(270, 205, 270, 225) + l(40, 225, 270, 225) + c(180, 130, 4, 'dot') + t(196, 128, 'N', '', 'start') + arrow(60, 40, 100, 40, 'hot') + t(80, 28, 'IL', 'hotx') +
      l(390, 40, 540, 40) + z(540, 40, 450, 195, 'ZΔ = 3Zy', -52, -8) + z(540, 40, 630, 195, 'ZΔ', 32, -8) + z(450, 195, 630, 195, 'ZΔ', 0, -20) + l(390, 195, 450, 195) + l(630, 195, 630, 225) + l(390, 225, 630, 225) + arrow(410, 40, 450, 40, 'hot') + t(430, 28, 'IL', 'hotx') + c(540, 40, 4, 'dot') + c(450, 195, 4, 'dot') + c(630, 195, 4, 'dot') + [30, 380].map((x) => t(x, 45, 'a') + t(x, x < 100 ? 208 : 198, 'b') + t(x, 232, 'c')).join('') + t(585, 70, 'IL/√3', 'hotx', 'start'));
  }],
  gendecay: ['Current from a generator into a three-phase fault at its terminals, in multiples of rated current, for the machine of Example 2.5. The DC component is left out.', () => {
    const f = (T) => 1 / 1.75 + (1 / 0.24 - 1 / 1.75) * Math.exp(-T / 60) + (1 / 0.15 - 1 / 0.24) * Math.exp(-T / 2.1);
    const g = plot({ x0: 0, x1: 120, y0: 0, y1: 7, H: 220, xt: [0, 6, 30, 60, 90, 120], yt: [0, 1, 2, 3, 4, 5, 6, 7], xl: 'cycles after the fault', yl: 'multiples of rated current' });
    return svg(720, 300, 'Generator fault current decay', g.frame + g.line(f, 0, 120, 'hot') + l(g.x(0), g.y(1), g.x(120), g.y(1), 'dash') + t(g.x(118), g.y(1) + 17, 'rated current', '', 'end') + t(g.x(7), g.y(5.9), 'subtransient', '', 'start') + t(g.x(32), g.y(3.3), 'transient', '', 'start') + t(g.x(92), g.y(2.2), 'toward synchronous', '', 'start'));
  }],
  pusystem: ['The example system, and the single per-unit circuit that replaces it. The transformers have become plain reactances.', () => svg(720, 280, 'One-line diagram and per-unit circuit',
    gen(60, 70) + l(78, 70, 160, 70) + xf(180, 70) + l(203, 70, 480, 70) + xf(502, 70) + l(525, 70, 620, 70) + l(620, 40, 620, 100, 'bus') + l(130, 45, 130, 95, 'bus') + l(620, 70, 660, 70) + fault(660, 70, 'fault', 36) +
    t(60, 118, '60 MVA') + t(60, 136, '15%') + t(182, 118, '80 MVA') + t(182, 136, '10%') + t(340, 58, '138 kV line, 20 Ω') + t(502, 118, '30 MVA') + t(502, 136, '9%') + t(620, 30, '13.8 kV') +
    c(60, 215, 18, 'nofill') + t(60, 220, '1.0') + zh(78, 215, 215, 'j0.250') + zh(215, 325, 215, 'j0.125') + zh(325, 435, 215, 'j0.105') + zh(435, 540, 215, 'j0.300') + arrow(540, 215, 600, 215, 'hot') + p('M600 215V260H60V233') + t(612, 220, '1.282 pu', 'hotx', 'start'))],
};
