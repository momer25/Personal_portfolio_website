import { svg, ctu, t, l, p, c, r, brk, arrow, gen, xf, xfv, dev, ct, ctv, gnd, bolt, fault, boxt } from './lib.js';

export default {
  faultmix: ['Approximate share of each fault type on overhead systems, using the middle of the usual ranges.', () => svg(720, 210, 'Bar chart of fault types',
    [['Phase to ground', 75], ['Two phases to ground', 13.5], ['Phase to phase', 9], ['Three-phase', 2.5]].map(([n, v], i) => t(190, 41 + i * 46, n, '', 'end') + r(200, 20 + i * 46, v * 5.6, 32, i ? 'zone' : 'hotc') + t(210 + v * 5.6, 41 + i * 46, v + '%', '', 'start')).join(''))],

  relaychain: ['The functions inside any relay. Each block may be a spring and a disk, an amplifier, or a few lines of code.', () => svg(720, 130, 'Relay functional blocks',
    t(48, 60, 'CT, VT') + t(48, 78, 'or sensor') + arrow(88, 65, 118, 65) + boxt(120, 35, 130, 60, ['Sense'], 'z2') + arrow(250, 65, 278, 65) + boxt(280, 35, 130, 60, ['Compare', 'and decide'], 'zone') + arrow(410, 65, 438, 65) + boxt(440, 35, 110, 60, ['Time delay', '(if any)'], 'zone') + arrow(550, 65, 578, 65) + boxt(580, 35, 120, 60, ['Output', 'and target'], 'z3'))],

  acdc: ['Left, the AC side: a CT and a VT feed the relay. Right, the DC side: the relay contact, the trip coil and the breaker auxiliary contact in series across the station battery.', () => svg(720, 350, 'AC and DC connections of a protective relay',
    l(40, 50, 330, 50, 'bus') + t(60, 36, 'Bus') + arrow(120, 50, 120, 320) + brk(120, 100) + t(104, 105, '52', '', 'end') + t(134, 318, 'line', '', 'start') +
    ctv(120, 170) + t(108, 175, 'CT', '', 'end') + p('M125 160H215M125 180H215', 'sec') + l(180, 180, 180, 210, 'sec') + gnd(180, 210) +
    l(290, 50, 290, 80) + c(290, 92, 12, 'box') + c(290, 107, 12, 'box') + c(290, 92, 12, 'nofill') + t(309, 104, 'VT', '', 'start') + l(290, 119, 290, 145, 'sec') + boxt(215, 145, 110, 50, ['relay'], 'relay') + t(180, 262, 'AC circuit', 'big') +
    l(420, 40, 690, 40, 'bus') + t(405, 46, '+', 'big', 'end') + l(420, 310, 690, 310, 'bus') + t(405, 316, '−', 'big', 'end') + t(690, 180, '125 V', '', 'end') +
    l(530, 40, 530, 85) + l(519, 85, 541, 85) + l(519, 94, 541, 94) + l(530, 94, 530, 140) + t(510, 94, 'relay contact', '', 'end') +
    p('M530 62H600V85M600 94V122H530') + l(589, 85, 611, 85) + l(589, 94, 611, 94) + t(618, 94, 'CS seal-in', '', 'start') + c(530, 62, 3, 'dot') + c(530, 122, 3, 'dot') + boxt(505, 140, 50, 28, ['CS']) + l(530, 168, 530, 195) + boxt(500, 195, 60, 32, ['52T'], 'hotc') + t(570, 216, 'trip coil', 'hotx', 'start') +
    l(530, 227, 530, 260) + l(519, 260, 541, 260) + l(519, 269, 541, 269) + t(510, 270, '52a', '', 'end') + l(530, 269, 530, 310) + t(555, 342, 'DC circuit', 'big'))],
  depsec: ['Two contacts in series favor security. Two in parallel favor dependability.', () => {
    const k = (x, y) => l(x, y - 11, x, y + 11) + l(x + 10, y - 11, x + 10, y + 11);
    return svg(720, 170, 'Series and parallel trip contacts',
      l(30, 80, 110, 80) + k(110, 80) + l(120, 80, 190, 80) + k(190, 80) + l(200, 80, 250, 80) + boxt(250, 62, 60, 36, ['trip']) + t(115, 55, 'A') + t(195, 55, 'B') + t(170, 135, 'Both must operate: secure', 'big') +
      l(390, 80, 440, 80) + p('M440 80V50H500M440 80V110H500M510 50H570V80M510 110H570V80') + k(500, 50) + k(500, 110) + l(570, 80, 610, 80) + boxt(610, 62, 60, 36, ['trip']) + t(505, 28, 'A') + t(505, 92, 'B') + t(530, 155, 'Either one trips: dependable', 'big'));
  }],

  selectivity: ['Primary and backup. For the fault shown, relay 3 is primary. Relay 2 also sees it and waits. Relay 1 waits longer still.', () => svg(720, 210, 'Primary and backup relays on a radial system',
    gen(50, 100) + arrow(68, 100, 665, 100) + t(674, 105, 'load', '', 'start') + [130, 300, 470].map((x, i) => l(x, 70, x, 130, 'bus') + brk(x + 28, 100) + t(x + 28, 76, '52-' + (i + 1))).join('') + fault(600, 100) +
    r(158, 148, 442, 12, 'z3') + t(160, 180, 'relay 1: 0.9 s', 'z3x', 'start') + r(328, 148, 272, 12, 'z2') + t(330, 180, 'relay 2: 0.6 s', 'z2x', 'start') + r(498, 148, 102, 12, 'zone') + t(500, 180, 'relay 3: 0.3 s', 'z1x', 'start'))],
  overlap: ['How CT position creates the overlap. Each zone ends at the CT that feeds its relay (dashed). Left, a dead-tank breaker with CTs on both sides. Right, a live-tank breaker with both CTs in one column. The shaded strip is in both zones.', () => {
    const side = (x, bx, c1, c2, name) => r(x + c1, 40, c2 - c1, 112, 'fillz') + l(x, 95, x + 310, 95) + brk(x + bx, 95) + t(x + bx, 78, '52') + ct(x + c1, 95) + ct(x + c2, 95) + l(x + c2, 95, x + c2, 55, 'dash') + l(x + c1, 100, x + c1, 137, 'dash') +
      arrow(x + c2, 55, x + 8, 55, 'z2l') + t(x + 40, 38, 'zone X', 'z2x', 'start') + arrow(x + c1, 137, x + 302, 137, 'z3l') + t(x + 262, 162, 'zone Y', 'z3x') + t(x + 155, 198, name, 'big');
    return svg(720, 215, 'Overlapping zones for two breaker types', side(20, 155, 110, 200, 'Dead tank') + side(390, 95, 155, 215, 'Live tank'));
  }],
};
