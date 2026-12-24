import { svg, t, l, p, c, r, brk, curve, arrow, rad, ct, xf, gen, fault, zv, zh } from './lib.js';
export default {
  zones: ['Overlapping zones on a small system. Each boundary is set by the location of a current transformer, and each breaker lies inside two zones.', () => {
    const Z = [[18, 172, 'zone', 'Generator', 200], [128, 312, 'z2', 'Transformer', 214], [268, 402, 'z3', 'Bus', 28], [358, 612, 'zone', 'Line', 200], [568, 702, 'z3', 'Bus', 28]];
    return svg(750, 230, 'One-line diagram with overlapping protection zones', Z.map(([a, b, k], i) => r(a, i % 2 ? 42 : 52, b - a, i % 2 ? 136 : 116, k, 14)).join('') +
      arrow(66, 110, 740, 110) + gen(45, 110, 'G', 21) + xf(220, 110, 17) + l(335, 72, 335, 148, 'bus') + l(635, 72, 635, 148, 'bus') + [150, 290, 380, 590, 680].map((x) => brk(x, 110) + ct(x - 22, 110) + ct(x + 22, 110)).join('') +
      Z.map(([a, b, , n, y]) => t((a + b) / 2, y, n)).join(''));
  }],
  perunit: ['A 40 MVA, 138/34.5 kV bank with 8% reactance. The ohmic value depends on the side you stand on. The per-unit value does not.', () => svg(720, 210, 'Transformer impedance seen from both sides',
    l(60, 80, 320, 80) + l(402, 80, 660, 80) + c(346, 80, 26, 'nofill') + c(376, 80, 26, 'nofill') +
    t(170, 60, '138 kV') + t(550, 60, '34.5 kV') + t(170, 122, 'Z base = 476.1 Ω') + t(170, 148, '38.1 Ω', 'big') +
    t(550, 122, 'Z base = 29.8 Ω') + t(550, 148, '2.38 Ω', 'big') + t(361, 190, '0.08 pu on both sides', 'big z1x'))],

  direction: ['The 90°–60° connection for the phase-a unit. The polarizing voltage is V<sub>bc</sub>. The unit is most sensitive when I<sub>a</sub> lags its unity-power-factor position by 60°, and operates anywhere in the shaded half-plane.', () => {
    const O = [330, 170], R = 130, P = (d, k = R) => [O[0] + k * Math.cos(rad(d)), O[1] - k * Math.sin(rad(d))];
    // Van drawn vertical (90 deg): Vbc at 0 deg, maximum sensitivity at 30 deg.
    const a = P(120), b = P(-60);
    return svg(720, 330, 'Directional unit operating zone',
      p(`M${a.map(n => n.toFixed(1)).join(' ')}A${R} ${R} 0 0 1 ${b.map(n => n.toFixed(1)).join(' ')}Z`, 'fillz') +
      l(...P(120, 155), ...P(-60, 155), 'dash') + arrow(...O, ...P(90, 120)) + arrow(...O, ...P(0, 160)) + arrow(...O, ...P(30, 150), 'hot') +
      t(342, 28, 'Van, and Ia at unity power factor', '', 'start') + t(500, 176, 'Vbc (polarizing)', '', 'start') + t(470, 92, 'maximum sensitivity', 'hotx', 'start') + t(470, 112, 'Ia lagging 60°', 'hotx', 'start') +
      t(120, 200, 'does not operate') + t(415, 205, 'operates') + t(236, 60, 'zero-torque line', '', 'end'));
  }],

  sequence: ['How the sequence networks join for the four shunt faults. N is the zero-potential bus and F the fault point of each network. Only the positive-sequence network has a source.', () => {
    const net = (x, y, n, h = 78) => c(x, y, 3.5, 'dot') + (n === 1 ? l(x, y, x, y + 8) + c(x, y + 17, 9, 'nofill') + zv(x, y + 26, y + h, 'Z₁') : zv(x, y, y + h, n === 2 ? 'Z₂' : 'Z₀')) + c(x, y + h, 3.5, 'hotdot') + t(x - 9, y + (n === 1 ? 5 : 12), n === 1 ? 'N₁' : n === 2 ? 'N₂' : 'N₀', 'small', 'end') + t(x - 9, y + h - 2, 'F' + (n === 1 ? '₁' : n === 2 ? '₂' : '₀'), 'small hotx', 'end');
    const col = (x, name) => t(x, 24, name, 'big');
    return svg(720, 290, 'Sequence network interconnections',
      col(75, 'Three-phase') + net(60, 60, 1) + p('M60 60V48H112V150H60V138') +
      col(230, 'Phase to ground') + net(205, 60, 1, 68) + net(205, 128, 2, 60) + net(205, 188, 0, 60) + p('M205 60V44H265V262H205V248') +
      col(400, 'Phase to phase') + net(365, 72, 1) + net(440, 72, 2) + p('M365 72V54H440V72M365 150V168H440V150') +
      col(610, 'Two phases to ground') + net(530, 72, 1) + net(608, 72, 2) + net(686, 72, 0) + p('M530 72V54H686V72M608 54V72M530 150V168H686V150M608 150V168') + c(608, 54, 3, 'dot') + c(608, 168, 3, 'dot') +
      t(75, 200, 'shorted') + t(402, 200, 'parallel') + t(608, 200, 'all parallel') + t(230, 284, 'series'));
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

  pilot: ['Directional comparison blocking. For an external fault beyond bus H, relay G sees it forward, but relay H sees it behind and transmits a block.', () => svg(720, 240, 'Directional comparison blocking scheme',
    l(50, 125, 680, 125) + gen(50, 125) + gen(680, 125) + l(110, 80, 110, 170, 'bus') + l(510, 80, 510, 170, 'bus') + brk(140, 125) + brk(480, 125) + t(110, 193, 'G', 'big') + t(510, 193, 'H', 'big') +
    arrow(150, 92, 615, 92, 'z1l') + t(320, 82, 'forward trip element at G', 'z1x') + arrow(480, 158, 625, 158, 'z2l') + t(530, 178, 'carrier start at H, looks behind', 'z2x', 'start') + fault(580, 125, 'fault', 22, 'start', 10) + p('M480 48C400 28 230 28 150 48', 'dash') + p('M163 37L149 48L167 51') + t(315, 24, 'block signal', 'big'))],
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
