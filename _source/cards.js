// Course cards on the landing page. A course without a url is shown as in preparation.
import { svg, t, l, p, c, r, brk, arrow, gen, dev, ct, xf, bolt, res, gnd, boxt } from './figures/lib.js';

const protection = svg(400, 210, 'A one-line diagram with a fault, a current transformer and a relay',
  l(40, 85, 372, 85) + gen(40, 85, 'G', 17) + xf(98, 85, 13) + l(140, 50, 140, 120, 'bus') + brk(170, 85) + ct(208, 85) + l(208, 90, 208, 131, 'sec') + dev(208, 150, '21') +
  p('M189 150H170V93', 'dash') + arrow(228, 68, 282, 68, 'hot') + bolt(300, 85) + l(345, 50, 345, 120, 'bus') + arrow(345, 85, 378, 85));

const practical = svg(400, 210, 'System A and System B relays, each with its own trip coil',
  [[35, 'System A'], [215, 'System B']].map(([x, n], i) => r(x, 28, 150, 76, 'box', 5) + r(x + 14, 42, 66, 22, 'zone', 2) + [0, 1, 2, 3].map((k) => c(x + 98 + k * 12, 53, 3.5, k === i + 1 ? 'hotdot' : 'z1f')).join('') + t(x + 75, 90, n) + l(x + 75, 104, x + 75, 128) + l(x + 63, 128, x + 87, 128) + l(x + 63, 137, x + 87, 137) + l(x + 75, 137, x + 75, 152) + c(x + 75, 166, 14, 'box') + t(x + 75, 171, 'TC' + (i + 1), 'small') + l(x + 75, 180, x + 75, 194)).join('') + l(35, 194, 365, 194, 'bus') + l(35, 16, 365, 16, 'bus') + [110, 290].map((x) => l(x, 16, x, 28)).join(''));

const automation = svg(400, 210, 'A control center connected to a station network of relays',
  boxt(130, 18, 140, 34, ['control center'], 'box') + p('M200 52V88', 'z2l') + r(120, 88, 160, 30, 'zone', 4) + [0, 1, 2, 3, 4, 5].map((k) => r(134 + k * 23, 97, 14, 12, 'box', 1)).join('') +
  [60, 153, 247, 340].map((x, i) => p(`M${141 + i * 39} 118V${i === 0 || i === 3 ? 134 : 144}H${x}V156`, 'sec') + dev(x, 174, ['21', '50', '87', '25'][i], 18)).join('') +
  [12, 20, 28].map((q) => p(`M${318 + q * 0.5} ${50 - q * 0.8}a${q} ${q} 0 0 1 0 ${q * 1.6}`, 'z2l')).join('') + c(312, 50, 3.5, 'dot') + p('M312 50V103H280', 'z2l') + p('M120 103H60V35H130', 'dash'));

const analysis = svg(400, 210, 'A three-bus network with voltages, and a swing curve',
  gen(38, 60, 'G', 16) + l(54, 60, 90, 60) + l(90, 34, 90, 100, 'bus') + l(90, 48, 300, 48) + l(300, 34, 300, 100, 'bus') + l(90, 86, 118, 86) + l(118, 86, 165, 150) + l(300, 86, 272, 86) + l(272, 86, 225, 150) + l(165, 150, 165, 160) + l(225, 150, 225, 160) + l(148, 160, 242, 160, 'bus') +
  arrow(165, 48, 225, 48, 'z1l') + arrow(195, 160, 195, 194) + t(195, 38, 'P + jQ', 'z1x') + l(300, 60, 336, 60) + gen(352, 60, 'G', 16) + p('M290 192C304 192 308 130 322 130S336 180 348 180S360 150 370 152', 'z2l') + t(300, 128, 'δ', 'z2x'));

export default [
  { id: 'protection', url: 'protection/', art: protection, title: 'Power System Protection', meta: '17 chapters, 16 lectures, 13 solved-problem videos',
    text: 'The full theory: faults, relay inputs, and the protection of generators, transformers, buses, motors and lines, with an exam for every subject.' },
  { id: 'practical', url: 'practical/', art: practical, title: 'Practical Protection Applications', meta: '8 lessons, 8 lectures, 69 drawings',
    text: 'How real stations are protected: single-line, AC, DC and control drawings and settings for lines, buses, banks and generators, with System A and System B relays.' },
  { id: 'automation', url: 'automation/', art: automation, title: 'Power System Automation and Telecommunications', meta: '14 chapters, 14 lectures, 54 worked examples',
    text: 'How a grid is measured, controlled and connected: station networks, DNP3 and IEC 61850, fiber, radio and carrier channels, precise time, control centers and security.' },
  { id: 'analysis', url: 'analysis/', art: analysis, title: 'Power System Analysis', meta: '20 chapters, 146 worked examples, 207 solved problems',
    text: 'How a grid is calculated: per unit, transformers, machines and lines, power flow, faults, economic operation, state estimation, stability, voltage collapse and FACTS.' },
];
