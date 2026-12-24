import { svg, t, l, p, c, r, brk, arrow, gen, xf, dev, ct, gnd, bolt, boxt } from './lib.js';

export default {
  faultmix: ['Approximate share of each fault type on overhead systems, using the middle of the usual ranges.', () => svg(720, 210, 'Bar chart of fault types',
    [['Phase to ground', 75], ['Two phases to ground', 13.5], ['Phase to phase', 9], ['Three-phase', 2.5]].map(([n, v], i) => t(190, 41 + i * 46, n, '', 'end') + r(200, 20 + i * 46, v * 5.6, 32, i ? 'zone' : 'hotc') + t(210 + v * 5.6, 41 + i * 46, v + '%', '', 'start')).join(''))],

  relaychain: ['The functions inside any relay. Each block may be a spring and a disk, an amplifier, or a few lines of code.', () => svg(720, 130, 'Relay functional blocks',
    t(48, 60, 'CT, VT') + t(48, 78, 'or sensor') + arrow(88, 65, 118, 65) + boxt(120, 35, 130, 60, ['Sense'], 'z2') + arrow(250, 65, 278, 65) + boxt(280, 35, 130, 60, ['Compare', 'and decide'], 'zone') + arrow(410, 65, 438, 65) + boxt(440, 35, 110, 60, ['Time delay', '(if any)'], 'zone') + arrow(550, 65, 578, 65) + boxt(580, 35, 120, 60, ['Output', 'and target'], 'z3'))],

  tripcircuit: ['Left, the AC side: a CT and a VT feed the relay. Right, the DC side: the relay contact, trip coil and breaker auxiliary contact in series across the station battery.', () => svg(720, 330, 'AC and DC connections of a protective relay',
    l(40, 50, 330, 50, 'bus') + t(60, 38, 'Bus') + l(120, 50, 120, 300) + r(110, 95, 20, 20, 'box') + t(100, 110, '52', '', 'end') +
    p('M111 160A5 5 0 0 0 111 172A5 5 0 0 0 111 184', 'thinx') + l(111, 160, 230, 160, 'thinx') + t(98, 177, 'CT', '', 'end') + arrow(120, 285, 120, 305) + t(134, 300, 'line', '', 'start') +
    l(280, 50, 280, 85) + c(280, 95, 10, 'nofill') + c(280, 109, 10, 'nofill') + t(298, 107, 'VT', '', 'start') + l(280, 119, 280, 142) + boxt(230, 142, 100, 50, ['Relay'], 'z2') +
    l(420, 40, 680, 40) + t(410, 45, '+', 'big', 'end') + l(420, 300, 680, 300) + t(410, 305, '−', 'big', 'end') + t(690, 175, '125 V', '', 'end') +
    l(530, 40, 530, 75) + l(520, 75, 540, 75) + l(520, 85, 540, 85) + t(512, 84, 'relay contact', 'hotx', 'end') + l(530, 85, 530, 135) +
    p('M530 55H590V72M580 72H600M580 82H600M590 82V120H530') + t(608, 82, 'CS seal-in', '', 'start') + boxt(505, 135, 50, 28, ['CS']) + l(530, 163, 530, 190) + boxt(500, 190, 60, 32, ['52T'], 'hotc') + t(570, 211, 'trip coil', '', 'start') + l(530, 222, 530, 250) + l(520, 250, 540, 250) + l(520, 260, 540, 260) + t(512, 260, '52a', '', 'end') + l(530, 260, 530, 300))],

  depsec: ['Two contacts in series favor security. Two in parallel favor dependability.', () => {
    const k = (x, y) => l(x, y - 11, x, y + 11) + l(x + 10, y - 11, x + 10, y + 11);
    return svg(720, 170, 'Series and parallel trip contacts',
      l(30, 80, 110, 80) + k(110, 80) + l(120, 80, 190, 80) + k(190, 80) + l(200, 80, 250, 80) + boxt(250, 62, 60, 36, ['trip']) + t(115, 55, 'A') + t(195, 55, 'B') + t(170, 135, 'Both must operate: secure', 'big') +
      l(390, 80, 440, 80) + p('M440 80V50H500M440 80V110H500M510 50H570V80M510 110H570V80') + k(500, 50) + k(500, 110) + l(570, 80, 610, 80) + boxt(610, 62, 60, 36, ['trip']) + t(505, 28, 'A') + t(528, 104, 'B') + t(530, 155, 'Either one trips: dependable', 'big'));
  }],

  selectivity: ['Primary and backup. For the fault shown, relay 3 is primary. Relay 2 also sees it and waits. Relay 1 waits longer still.', () => svg(720, 210, 'Primary and backup relays on a radial system',
    gen(50, 100) + l(68, 100, 650, 100) + [130, 300, 470].map((x, i) => l(x, 70, x, 130, 'bus') + brk(x + 28, 100) + t(x + 28, 76, '52-' + (i + 1))).join('') + bolt(600, 104) + t(600, 72, 'fault', 'hotx') +
    r(145, 148, 480, 12, 'z3') + t(150, 180, 'relay 1: 0.9 s', '', 'start') + r(315, 148, 310, 12, 'z2') + t(320, 180, 'relay 2: 0.6 s', '', 'start') + r(485, 148, 140, 12, 'hotc') + t(490, 180, 'relay 3: 0.3 s', 'hotx', 'start'))],

  overlap: ['How CT position creates the overlap. Left, a dead-tank breaker with CTs on both sides. Right, a live-tank breaker with both CTs in one column. The shaded strip is in both zones.', () => {
    const side = (x, bx, c1, c2, name) => r(x + Math.min(c1, c2), 40, Math.abs(c2 - c1), 110, 'fillhot') + l(x, 95, x + 310, 95) + brk(x + bx, 95) + t(x + bx, 78, '52') + ct(x + c1, 95) + ct(x + c2, 95) +
      arrow(x + Math.max(c1, c2), 55, x + 8, 55, 'z2l') + t(x + 40, 38, 'zone X', 'z2x', 'start') + arrow(x + Math.min(c1, c2), 135, x + 302, 135, 'z3l') + t(x + 262, 160, 'zone Y', 'z3x') + t(x + 155, 195, name, 'big');
    return svg(720, 215, 'Overlapping zones for two breaker types', side(20, 155, 115, 195, 'Dead tank') + side(390, 110, 160, 205, 'Live tank'));
  }],
};
