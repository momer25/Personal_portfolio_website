import { svg, t, l, p, c, r, brk, curve, arrow, rad } from './lib.js';
export default {
  zones: ['Overlapping zones on a small system. Each boundary is set by current transformer location, and each breaker lies inside two zones.', () => svg(720, 220, 'One-line diagram with overlapping protection zones',
    r(20, 50, 150, 110, 'zone', 14) + r(132, 38, 168, 134, 'z2', 14) + r(262, 50, 86, 110, 'z3', 14) + r(310, 62, 282, 86, 'zone', 14) + r(554, 50, 90, 110, 'z3', 14) +
    l(80, 105, 690, 105) + c(60, 105, 22, 'box') + t(60, 111, 'G') + brk(150, 105) +
    c(208, 105, 16, 'nofill') + c(228, 105, 16, 'nofill') + brk(281, 105) + l(304, 72, 304, 138, 'bus') + brk(329, 105) + brk(573, 105) + l(600, 72, 600, 138, 'bus') + brk(627, 105) +
    t(82, 185, 'Generator') + t(216, 195, 'Transformer') + t(304, 28, 'Bus') + t(450, 185, 'Line') + t(600, 28, 'Bus'))],

  perunit: ['A 40 MVA, 138/34.5 kV bank with 8% reactance. The ohmic value depends on the side you stand on. The per-unit value does not.', () => svg(720, 210, 'Transformer impedance seen from both sides',
    l(60, 80, 330, 80) + l(390, 80, 660, 80) + c(346, 80, 26, 'nofill') + c(376, 80, 26, 'nofill') +
    t(170, 60, '138 kV') + t(550, 60, '34.5 kV') + t(170, 122, 'Z base = 476.1 Ω') + t(170, 148, '38.1 Ω', 'big') +
    t(550, 122, 'Z base = 29.8 Ω') + t(550, 148, '2.38 Ω', 'big') + t(361, 190, '0.08 pu on both sides', 'big hotx'))],

  direction: ['The 90°–60° connection for the phase-a unit. The polarizing voltage is V<sub>bc</sub>. The unit is most sensitive when I<sub>a</sub> lags its unity-power-factor position by 60°, and operates anywhere in the shaded half-plane.', () => {
    const O = [330, 170], R = 130, P = (d, k = R) => [O[0] + k * Math.cos(rad(d)), O[1] - k * Math.sin(rad(d))];
    // Van drawn vertical (90 deg): Vbc at 0 deg, maximum sensitivity at 30 deg.
    const a = P(120), b = P(-60);
    return svg(720, 330, 'Directional unit operating zone',
      p(`M${a.map(n => n.toFixed(1)).join(' ')}A${R} ${R} 0 0 1 ${b.map(n => n.toFixed(1)).join(' ')}Z`, 'fillz') +
      l(...P(120, 155), ...P(-60, 155), 'dash') + arrow(...O, ...P(90, 120)) + arrow(...O, ...P(0, 160)) + arrow(...O, ...P(30, 150), 'hot') +
      t(342, 28, 'Van, and Ia at unity power factor', '', 'start') + t(500, 176, 'Vbc (polarizing)', '', 'start') + t(470, 92, 'maximum sensitivity', 'hotx', 'start') + t(470, 112, 'Ia lagging 60°', 'hotx', 'start') +
      t(120, 200, 'does not operate') + t(400, 240, 'operates') + t(236, 60, 'zero-torque line', '', 'end'));
  }],

  sequence: ['How the sequence networks join for the four shunt faults. Each box is the reduced network seen from the fault. Only the positive-sequence network has a source.', () => {
    const net = (x, y, n) => r(x, y, 56, 34, n === 1 ? 'zone' : n === 2 ? 'z2' : 'z3', 4) + t(x + 28, y + 22, 'Z' + n);
    const col = (x, name) => t(x + 60, 24, name, 'big');
    return svg(720, 250, 'Sequence network interconnections',
      col(10, 'Three-phase') + net(42, 60, 1) + p('M70 60V46H130V124H70V94') +
      col(185, 'Phase to ground') + net(195, 50, 1) + net(195, 110, 2) + net(195, 170, 0) + p('M223 84V110M223 144V170M223 204V222H285V38H223V50') +
      col(365, 'Phase to phase') + net(372, 90, 1) + net(446, 90, 2) + p('M400 90V66H474V90M400 124V148H474V124') +
      col(556, 'Two phases to ground') + net(526, 90, 1) + net(590, 90, 2) + net(654, 90, 0) + p('M554 90V66H682V90M618 66V90M554 124V148H682V124M618 148V124') +
      t(70, 180, 'shorted') + t(438, 180, 'parallel') + t(618, 180, 'all parallel') + t(310, 180, 'series', '', 'start'));
  }],

  ct: ['Secondary current from a CT fed with a fully offset fault current, X/R = 15 at 60 Hz. The dashed curve is what a perfect CT would deliver. The solid curve comes from a simple saturating-core model.', () => {
    // Ideal core up to a flux limit, resistive burden: dlambda/dt = i*R while unsaturated.
    const w = 2 * Math.PI * 60, tau = 15 / w, N = 3000, T = 0.1, dt = T / N, lim = 4.5 / w;
    let lam = 0; const ideal = [], act = [];
    for (let k = 0; k <= N; k++) {
      const s = k * dt, i = Math.exp(-s / tau) - Math.cos(w * s);
      let n = lam + i * dt, o = i;
      if (n > lim) { n = lim; o = 0; } else if (n < -lim) { n = -lim; o = 0; }
      lam = n;
      if (k % 6 === 0) { ideal.push([s, i]); act.push([s, o]); }
    }
    const path = (d) => d.map(([s, i], k) => `${k ? 'L' : 'M'}${(50 + s / T * 640).toFixed(1)} ${(165 - i * 65).toFixed(1)}`).join('');
    return svg(720, 270, 'Current transformer saturation waveform', l(50, 165, 695, 165, 'thin') + l(50, 20, 50, 240, 'thin') +
      p(path(ideal), 'dash') + p(path(act), 'hot') + t(695, 262, 'time, 0 to 100 ms', '', 'end') + t(60, 262, 'secondary current', '', 'start'));
  }],

  mho: ['Three mho zones on the R–X diagram, with the protected line and the next line. Load sits near the R axis, away from zones 1 and 2.', () => {
    const O = [230, 290], k = 2.0, A = 75;
    const Z = (m, d) => [O[0] + m * k * Math.cos(rad(d)), O[1] - m * k * Math.sin(rad(d))];
    const mho = (m, cl) => c(...Z(m / 2, A).map(n => +n.toFixed(1)), m * k / 2, cl);
    return svg(720, 350, 'Mho distance zones', mho(130, 'z3') + mho(82, 'z2') + mho(52, 'zone') +
      arrow(60, 290, 640, 290, 'thin') + arrow(230, 335, 230, 15, 'thin') + l(...O, ...Z(62, A), 'bus') + l(...Z(62, A), ...Z(118, A), 'dash') + c(...Z(62, A), 5, 'dot') +
      p(`M${Z(125, 25).join(' ')}L${Z(195, 25).join(' ')}A390 390 0 0 1 ${Z(195, -8).join(' ')}L${Z(125, -8).join(' ')}A250 250 0 0 0 ${Z(125, 25).join(' ')}Z`, 'load') +
      t(545, 262, 'load') + t(650, 295, 'R', '', 'start') + t(230, 12, 'X') + t(Z(62, A)[0] + 175, Z(62, A)[1] - 30, 'remote bus', '', 'start') + l(Z(62, A)[0] + 170, Z(62, A)[1] - 32, Z(62, A)[0] + 8, Z(62, A)[1] - 2, 'thin') +
      t(150, 270, 'zone 1', '', 'end') + t(128, 200, 'zone 2', '', 'end') + t(115, 100, 'zone 3', '', 'end') + l(155, 266, 196, 258, 'thin') + l(133, 196, 184, 190, 'thin') + l(120, 96, 142, 110, 'thin'));
  }],

  ground: ['Voltages to ground before and after a solid phase-a ground on an ungrounded system. The triangle keeps its shape and only its position relative to ground moves.', () => {
    const tri = (x, y, s, gx, gy, title) => {
      const a = [x, y - s], b = [x + s * 0.866, y + s / 2], d = [x - s * 0.866, y + s / 2];
      return p(`M${a.join(' ')}L${b.join(' ')}L${d.join(' ')}Z`) + [a, b, d].map(q => Math.hypot(q[0] - gx, q[1] - gy) > 5 ? arrow(gx, gy, ...q, 'hot') : '').join('') + c(gx, gy, 5, 'dot') +
        t(a[0], a[1] - 10, 'a') + t(b[0] + 12, b[1] + 14, 'b') + t(d[0] - 12, d[1] + 14, 'c') + t(x, y + s / 2 + 44, title, 'big');
    };
    return svg(720, 270, 'Neutral shift for a ground on an ungrounded system', tri(190, 130, 95, 190, 130, 'Normal: 1.0 to ground on every phase') + tri(530, 130, 95, 530, 35, 'Phase a grounded: b and c at 1.73') + t(190, 160, 'ground') + t(544, 32, 'ground', '', 'start'));
  }],

  lof: ['Loss-of-field protection with two offset mho circles, for X<sub>d</sub> = 1.8 and X′<sub>d</sub> = 0.25 pu. After losing field, impedance moves from load into the circles.', () => {
    const O = [330, 50], k = 118, off = 0.125;
    const cir = (d, cl) => c(O[0], +(O[1] + (off + d / 2) * k).toFixed(1), +(d / 2 * k).toFixed(1), cl);
    return svg(720, 310, 'Loss of field characteristic', cir(1.8, 'z2') + cir(1.0, 'zone') + arrow(120, 50, 620, 50, 'thin') + l(330, 10, 330, 300, 'thin') +
      p('M520 22C560 70 500 150 372 156', 'hot') + p('M384 148L371 156L385 163', 'hot') + c(520, 22, 5, 'dot') + t(532, 22, 'load before the event', '', 'start') + t(545, 120, 'field lost', 'hotx', 'start') +
      t(630, 55, 'R', '', 'start') + t(330, 8, '') + t(316, 24, '+X', '', 'end') + t(316, 298, '−X', '', 'end') + t(214, 240, 'diameter Xd', '', 'end') + t(214, 262, 'delayed', '', 'end') + t(200, 100, 'diameter 1.0 pu', '', 'end') + t(200, 120, 'fast', '', 'end') + l(206, 100, 277, 116, 'thin'));
  }],

  slope: ['A dual-slope percentage differential characteristic. More through current demands more differential current before tripping.', () => svg(720, 300, 'Percentage differential characteristic',
    p('M80 215H190L390 165L610 40V25H80Z', 'fillz') + arrow(80, 255, 660, 255, 'thin') + arrow(80, 255, 80, 15, 'thin') + p('M80 215H190L390 165L610 40', 'hot') +
    t(250, 100, 'trip', 'big') + t(480, 200, 'restrain', 'big') + t(135, 235, 'pickup') + t(300, 212, 'slope 1') + t(530, 120, 'slope 2', '', 'start') + t(655, 280, 'restraint current', '', 'end') + t(92, 20, 'operating current', '', 'start'))],

  bus: ['Breaker-and-a-half arrangement. Each pair of circuits shares the center breaker. A fault on bus 1 opens only the top row, and every circuit stays in service.', () => svg(720, 320, 'Breaker and a half bus',
    l(90, 30, 630, 30, 'bus') + l(90, 290, 630, 290, 'bus') + t(80, 35, 'Bus 1', '', 'end') + t(80, 295, 'Bus 2', '', 'end') +
    [200, 360, 520].map((x, i) => l(x, 30, x, 290) + brk(x, 70) + brk(x, 160) + brk(x, 250) + arrow(x, 115, x + 62, 115) + arrow(x, 205, x + 62, 205) + t(x + 74, 120, 'L' + (2 * i + 1), '', 'start') + t(x + 74, 210, 'L' + (2 * i + 2), '', 'start')).join('') +
    r(150, 12, 420, 74, 'zone', 10) + t(582, 72, 'bus 1 zone', '', 'start'))],

  motor: ['Where the overcurrent curve must fit: above the starting current, below the thermal limit. When no gap is left, impedance or speed supervision is needed.', () => {
    const X = (i) => 80 + i * 72, Y = (s) => 270 - (Math.log10(s) + 1) * 62;
    return svg(720, 310, 'Motor starting and protection curves', arrow(80, 270, 660, 270, 'thin') + arrow(80, 270, 80, 15, 'thin') +
      [0.1, 1, 10, 100, 1000].map(v => t(70, Y(v) + 5, v, '', 'end')).join('') + [1, 2, 3, 4, 5, 6, 7].map(v => t(X(v), 288, v)).join('') +
      p(curve(i => [X(i), Y(12 * 36 / (i * i))], 6.6, 1.25), 'z2l') + p(curve(i => [X(i), Y(9.5 * 36 / (i * i))], 6.6, 1.2) , 'hot') +
      p(`M${X(6)} ${Y(0.1)}V${Y(4)}C${X(5.9)} ${Y(6)} ${X(4)} ${Y(6.6)} ${X(1)} ${Y(7)}V${Y(1000)}`) +
      t(X(2.6), Y(120), 'thermal limit', '', 'start') + t(X(1.7), Y(38), 'relay', 'hotx', 'end') + t(X(3.2), Y(3.2), 'starting current') + t(655, 306, 'current, multiples of full load', '', 'end') + t(92, 20, 'seconds', '', 'start'));
  }],

  coord: ['The feeder example computed with the IEEE very inverse equation. At 3000 A the breaker relay operates 0.30 s after the recloser.', () => {
    const X = (i) => 80 + (Math.log10(i) - 2) * 270, Y = (s) => 240 - (Math.log10(s) + 1) * 88;
    const vi = (pu, td) => (i) => { const m = i / pu; return td * (19.61 / (m * m - 1) + 0.491); };
    const R = vi(480, 0.4969), M = 3000 / 200, D = vi(200, 0.2 / (19.61 / (M * M - 1) + 0.491));
    const pl = (f, a) => curve(e => { const i = 10 ** e; return [X(i), Math.max(15, Y(f(i)))]; }, Math.log10(a), Math.log10(10000));
    return svg(720, 290, 'Time overcurrent coordination', [0.1, 1, 10, 100].slice(0, 3).map(v => l(80, Y(v), 640, Y(v), 'thin') + t(70, Y(v) + 5, v, '', 'end')).join('') + [100, 1000, 10000].map(v => l(X(v), 15, X(v), 240, 'thin') + t(X(v), 260, v)).join('') +
      p(pl(D, 232)) + p(pl(R, 560), 'hot') + l(X(3000), Y(0.2), X(3000), Y(0.5), 'bus') + l(X(3000), Y(0.2), X(3000), 240, 'dash') + t(X(3000) - 10, Y(0.27), '0.30 s', '', 'end') +
      t(X(300), Y(1.5), 'recloser', '', 'end') + t(X(1000) + 12, Y(4.4), 'breaker relay', 'hotx', 'start') + t(640, 282, 'fault current, A', '', 'end') + t(92, 12, 'seconds', '', 'start'));
  }],

  pilot: ['Directional comparison blocking. For an external fault beyond bus H, relay G sees it forward, but relay H sees it behind and transmits a block.', () => svg(720, 230, 'Directional comparison blocking scheme',
    l(60, 120, 660, 120) + l(110, 75, 110, 165, 'bus') + l(520, 75, 520, 165, 'bus') + brk(140, 120) + brk(490, 120) + t(110, 188, 'G') + t(520, 188, 'H') +
    arrow(150, 88, 610, 88, 'z2l') + t(330, 78, 'forward trip element at G') + arrow(480, 152, 620, 152, 'z3l') + t(540, 212, 'carrier start at H (looks behind)') +
    p('M585 104L572 124L588 122L576 142', 'hot') + t(604, 114, 'fault', 'hotx', 'start') + p('M480 40C400 14 230 14 150 40', 'dash') + p('M162 30L149 41L166 43') + t(315, 38, 'block', 'big'))],

  equalarea: ['Equal-area criterion. The rotor gains energy (A1) while the fault reduces output and gives it back (A2) after clearing. The system is stable if A2 can match A1.', () => {
    const X = (d) => 80 + d * 3.1, Y = (q) => 250 - q * 105, Pm = 1.0;
    const pre = (d) => 2 * Math.sin(rad(d)), post = (d) => 1.6 * Math.sin(rad(d)), flt = (d) => 0.6 * Math.sin(rad(d));
    const d0 = 30, dc = 62;
    // Peak angle where decelerating area equals accelerating area.
    const A1 = Pm * rad(dc - d0) + 0.6 * (Math.cos(rad(dc)) - Math.cos(rad(d0)));
    let A2 = 0, dm = dc; while (A2 < A1 && dm < 140) { A2 += (post(dm) - Pm) * rad(0.1); dm += 0.1; }
    const cv = (f, a, b) => curve(d => [X(d), Y(f(d))], a, b);
    return svg(720, 300, 'Equal area criterion', p(cv(flt, d0, dc) + `L${X(dc)} ${Y(Pm)}L${X(d0)} ${Y(Pm)}Z`, 'fillhot') + p(cv(post, dc, dm) + `L${X(dm)} ${Y(Pm)}L${X(dc)} ${Y(Pm)}Z`, 'fillz') +
      arrow(80, 250, 670, 250, 'thin') + arrow(80, 250, 80, 15, 'thin') + p(cv(pre, 0, 180)) + p(cv(post, 0, 180), 'z2l') + p(cv(flt, 0, 180), 'hot') + l(80, Y(Pm), 640, Y(Pm), 'dash') +
      t(X(45), Y(0.68), 'A1') + t(X((dc + dm) / 2), Y(1.22), 'A2') + t(X(118), Y(1.85), 'before fault', '', 'start') + t(X(158), Y(1.16), 'after clearing', '', 'start') + l(X(157), Y(1.2), X(134), Y(1.17), 'thin') + t(X(120), Y(0.6), 'during fault', 'hotx', 'start') + t(650, Y(Pm) + 5, 'Pm', '', 'start') + t(665, 274, 'angle δ, 0 to 180°', '', 'end') + t(92, 20, 'power', '', 'start'));
  }],

  digital: ['The path of a measurement through a digital relay, from CT and VT secondaries to the trip contact.', () => {
    const b = [['Input', 'transformers'], ['Low-pass', 'filter'], ['Sample and', 'A/D'], ['Digital', 'filter'], ['Protection', 'elements'], ['Logic and', 'outputs']];
    return svg(720, 150, 'Digital relay signal path', b.map(([a, d], i) => { const x = 14 + i * 118; return r(x, 40, 98, 62, i < 2 ? 'z2' : i < 4 ? 'zone' : 'z3', 6) + t(x + 49, 67, a) + t(x + 49, 87, d) + (i < 5 ? arrow(x + 98, 71, x + 116, 71) : ''); }).join('') + t(122, 130, 'analog') + t(358, 130, 'numbers') + t(594, 130, 'decisions'));
  }],

  loadability: ['Checking a mho element against the load point of PRC-023. The larger circle would operate on emergency load. The smaller one would not.', () => {
    const O = [150, 280], k = 1.95, P = (m, d) => [+(O[0] + m * k * Math.cos(rad(d))).toFixed(1), +(O[1] - m * k * Math.sin(rad(d))).toFixed(1)];
    const Zl = 75.25, ok = Zl * 0.88 / Math.cos(rad(50)), bad = 132;
    const L = P(Zl, 30);
    return svg(720, 330, 'Relay loadability', c(...P(bad / 2, 80), bad * k / 2, 'hotc') + c(...P(ok / 2, 80), +(ok * k / 2).toFixed(1), 'zone') + arrow(20, 280, 620, 280, 'thin') + arrow(150, 325, 150, 10, 'thin') + l(...O, ...P(150, 30), 'dash') + c(...L, 7, 'dot') +
      t(L[0] + 22, L[1] + 14, '150% of rating, 0.85 pu voltage, 30°', '', 'start') + t(425, 118, '30° load line', '', 'start') + t(300, 40, 'trips on load', 'hotx', 'start') + t(178, 190, 'complies', '', 'start') + t(630, 285, 'R', '', 'start') + t(138, 20, 'X'));
  }],
};
