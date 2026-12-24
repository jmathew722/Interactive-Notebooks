// Figures used by more than one lab, all redrawn.
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../../engine/draw2d.js';
export { INK, SOFT, RED, BLUE, ORANGE, GREEN };
export const TEAL = '#b9dfe3', TAN = '#e9dcbc', GREY = '#dcd8ce', SKY = '#cfe0f5';
export const breadboard = (h = 620) => ({ h, draw(P, W) {
  const X = 330, w = 520, k = (h - 40) / 20; P.box(X, 6, w, h - 12, { fill: '#f4f0e6', r: 12 });
  const bus = [X + 36, X + 66, X + w - 66, X + w - 36], colL = [0, 1, 2, 3, 4].map((i) => X + 118 + i * 26), colR = [0, 1, 2, 3, 4].map((i) => X + 298 + i * 26);
  bus.forEach((q, i) => P.ln([[q - 14, 20], [q - 14, h - 20]], { c: i % 2 ? '#3a62b8' : '#c8402e', w: 3 })); P.box(X + w / 2 - 14, 18, 28, h - 36, { c: null, fill: '#e2dccb' });
  for (let r = 0; r < 20; r++) for (const q of [...bus, ...colL, ...colR]) P.box(q - 4, 24 + r * k, 9, 9, { c: null, fill: '#3b3f49' });
  P.box(colL[0] - 13, 24 + 6 * k - 8, 132, 25, { c: BLUE, w: 5, r: 5 }); P.box(bus[2] - 11, 16, 23, h - 34, { c: '#c8402e', w: 5, r: 5 });
  P.txt('Any 5 holes in a row', 20, 24 + 6 * k - 12, { s: 29, b: true }); P.txt('are joined together.', 20, 24 + 6 * k + 24, { s: 29 }); P.arr(292, 24 + 6 * k + 4, colL[0] - 20, 24 + 6 * k + 4, { c: BLUE });
  P.txt('Next row, or across', 40, 24 + 11 * k, { s: 29 }); P.txt('the gap: not joined.', 40, 24 + 11 * k + 36, { s: 29 });
  P.txt('The whole column', 890, h * 0.4, { s: 29, b: true }); P.txt('(a bus bar, 50 holes)', 890, h * 0.4 + 36, { s: 29 }); P.txt('is joined together.', 890, h * 0.4 + 72, { s: 29 }); P.arr(884, h * 0.4 + 24, bus[2] + 18, h * 0.4 + 24, { c: '#c8402e' });
} });
export const breadCap = (n) => `**Manual ${n}.** Inside the breadboard. Rows of 5 carry signals; the long columns carry power and ground.`;
export const sensorPin = { h: 400, draw(P) {
  P.box(330, 110, 300, 250, { fill: '#e8e6e0', r: 26 }); for (const q of [306, 654]) { P.circ(q, 230, 26, { fill: '#e8e6e0' }); P.circ(q, 230, 11, { fill: '#fff' }); }
  ['1', '2', '3', '4'].forEach((t, i) => { const X = 405 + i * 50; P.box(X - 6, 46, 12, 66, { fill: '#c9b36a', w: 2.5 }); P.txt(t, X, 34, { s: 30, al: 'center', b: true }); }); P.circ(362, 140, 8, { fill: RED, c: null }); P.txt('pin 1 mark', 104, 150, { s: 28 }); P.arr(254, 142, 350, 140, { w: 2.5, s: 13 });
  for (const [y, t] of [[185, 'Port A'], [290, 'Port B']]) { P.circ(480, y, 24, { fill: '#fff' }); P.circ(480, y, 9); P.txt(t, 514, y + 10, { s: 27 }); }
  [['1', 'supply, +5 V'], ['2', 'ground'], ['3', '$V_{out}, the signal'], ['4', 'not connected']].forEach(([a, b], i) => { P.txt(a, 760, 140 + i * 56, { s: 34, b: true, c: RED }); P.txt(b[0] === '$' ? '$V_{out}' : b, 800, 140 + i * 56, { s: 33 }); if (b[0] === '$') P.txt(', the signal', 868, 140 + i * 56, { s: 33 }); });
} };
export const ledFig = { h: 280, draw(P) { // a real LED and its symbol
  P.box(290, 30, 74, 86, { fill: '#e5533d', r: 36 }); P.box(283, 96, 88, 22, { fill: '#e5533d', r: 4 }); P.ln([[308, 118], [308, 262]], { c: '#77736a', w: 7 }); P.ln([[346, 118], [346, 222]], { c: '#77736a', w: 7 }); P.txt('long leg: anode (+)', 270, 240, { s: 29, al: 'right' }); P.txt('short leg, flat edge:', 390, 170, { s: 29 }); P.txt('cathode (−)', 390, 206, { s: 29 });
  P.led(800, 150, 1000, 150); P.txt('+', 776, 162, { s: 40, al: 'center', b: true }); P.txt('−', 1028, 162, { s: 40, al: 'center', b: true }); P.txt('current flows this way', 900, 230, { s: 29, al: 'center' }); P.arr(820, 250, 980, 250, { w: 3 });
} };
export const dmm = (v, d = 2) => v.toFixed(d);
export const pct = (a, b) => (100 * (a - b) / b).toFixed(1).replace('-', '−') + '%';
