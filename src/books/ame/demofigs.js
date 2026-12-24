// Drawings used only on the Demo pages: what the demonstrations show that the handouts do not draw.
import { INK, RED, GREEN } from '../../engine/draw2d.js';
import { uno, bread, gauge, wire, meter } from './parts.js';
const N = null, MONO = '"Courier New", Courier, monospace', G = '#d7d8da', D = '#2b2c2f';
const cross = (P, x, y, r = 17) => { P.ln([[x - r, y - r], [x + r, y + r]], { c: '#c3221c', w: 7 }); P.ln([[x - r, y + r], [x + r, y - r]], { c: '#c3221c', w: 7 }); };
const tick = (P, x, y, r = 18) => P.ln([[x - r, y], [x - r / 4, y + r * 0.8], [x + r, y - r]], { c: '#15803d', w: 7 });
const mono = (P, t, x, y, s = 25, c = INK) => { const f = P.font; P.font = MONO; P.txt(t, x, y, { s, c, b: true }); P.font = f; };
const cable = (P, pts, c, w = 7) => { P.ln(pts, { c: '#0008', w: w + 3 }); P.ln(pts, { c, w }); };

/** A1: the triangle to measure, and the two sockets to use. */
export const rampSet = { h: 430, draw(P) {
  const a = [50, 340], b = [520, 214], th = Math.atan2(a[1] - b[1], b[0] - a[0]), n = [-Math.sin(th) * 34, -Math.cos(th) * 34]; P.ln([[20, 340], [600, 340]], { w: 4 }); for (let i = 0; i < 19; i++) P.ln([[30 + i * 30, 340], [18 + i * 30, 354]], { w: 1.6, c: '#777' });
  P.ln([a, b, [b[0], 340]], { fill: '#dff0df', c: N, close: true }); P.ln([a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], { fill: G, w: 3, close: true }); P.ln([a, b], { c: GREEN, w: 6 }); P.box(524, 214, 30, 126, { fill: '#c9b38a', w: 3 }); P.circ(250, 227, 20, { fill: '#aeb4bb', w: 3 });
  P.dim(50, 380, 520, 380, '$L', { bg: '#fbfaf6', c: GREEN, dy: 12 }); P.arr(580, 340, 580, 218, { two: true, c: GREEN, w: 3, s: 14 }); P.txt('$H', 594, 292, { c: GREEN, s: 36 }); P.txt('$\\theta', 176, 334, { s: 30 }); P.txt('Leave the beam’s own thickness out of $H$.', 20, 60, { s: 27 }); P.txt('Measure to the same face at both ends.', 20, 96, { s: 27 });
  P.box(780, 40, 330, 250, { fill: '#e9eaec', w: 3, r: 18 }); P.box(808, 64, 200, 150, { fill: '#cfe3f2', w: 2.5 }); P.txt('Pulse time', 908, 110, { al: 'center', s: 27 }); P.txt('_.___ s', 908, 160, { al: 'center', s: 36, b: true }); P.circ(1060, 110, 26, { fill: '#2fa84f', w: 2 }); P.ln([[1052, 96], [1052, 124], [1076, 110]], { fill: '#fff', c: N, close: true }); P.txt('LabQuest', 908, 256, { al: 'center', b: true, s: 28 });
  for (const [x, t, c] of [[806, 'DIG 1', 'A'], [900, 'DIG 2', 'B']]) { P.box(x, 276, 74, 32, { fill: '#fff', w: 3 }); P.txt(t, x + 37, 301, { al: 'center', s: 22, b: true }); P.ln([[x + 37, 308], [x + 37, 352]], { w: 5 }); P.box(x + 7, 352, 60, 44, { fill: '#26272a', c: N, r: 5 }); P.txt(c, x + 37, 384, { al: 'center', s: 29, c: '#fff', b: true }); } for (let i = 0; i < 3; i++) P.box(1002 + i * 34, 276, 28, 32, { fill: '#fff', w: 2.5 }); P.txt('CH 1 to 3', 1050, 344, { al: 'center', s: 25 }); cross(P, 1050, 384); P.txt('photogates', 880, 424, { al: 'center', s: 25 });
} };

/** A2: one battery on four meter ranges. */
export const ranges = { h: 380, draw(P) {
  [['600 V', '2', 'whole volts only'], ['20 V', '1.56', 'two decimals'], ['2 V', '1.560', 'best choice'], ['200 mV', 'OL', 'over the limit']].forEach(([d, r, t], i) => { const X = 58 + i * 286; meter(P, X, 8, r, d); P.txt(t, X + 85, 302, { al: 'center', s: 28, b: i === 2 }); if (i === 2) tick(P, X + 85, 344); else if (i === 3) cross(P, X + 85, 344); }); P.arr(150, 336, 600, 336, { w: 3 }); P.txt('smaller range, finer reading', 376, 368, { al: 'center', s: 25 });
} };

/** A3: three leads in three rows, 5 V only, and the bench meter between pins 2 and 3. */
export const sensorBench = { h: 560, draw(P) {
  const b = bread(P, 430, 230, { s: 1.75, rows: 16, on: ['a4', 'a8', 'a12', 'L1', 'L2', 'e4', 'e8', 'e12'] }), t = gauge(P, 170, 290, 1.9), c = ['purple', 'blue', 'green'], r = [4, 8, 12];
  t.slice(0, 3).forEach((p, i) => { const e = b('a', r[i]), y = 250 - i * 22, x = 400 - i * 20; wire(P, [p, [p[0], y], [x, y], [x, e[1]], e], c[i], 6); }); ['1', '2', '3', '4'].forEach((q, i) => P.txt(q, t[i][0], 306, { al: 'center', s: 19, b: true, c: '#fff' })); P.txt('A', 200, 334, { s: 25, c: '#fff' }); P.txt('B', 200, 398, { s: 25, c: '#fff' }); P.txt('Pin 4 stays empty', 170, 544, { al: 'center', s: 26 });
  wire(P, [b('L1', 2), b('b', 4)], 'red', 6); wire(P, [b('L2', 9), b('b', 8)], 'black', 6);
  P.txt('+5 V only', b('L1')[0] - 84, 196, { s: 28, b: true, c: '#b3171a' }); P.arr(b('L1')[0], 206, b('L1')[0], 244, { c: '#b3171a', w: 4 }); P.txt('GND', b('L2')[0] + 16, 222, { s: 25, b: true });
  P.box(620, 14, 500, 154, { fill: '#ebe9e2', w: 3, r: 10 }); P.box(642, 34, 290, 112, { fill: '#0c1a2c', c: '#555', w: 2 }); P.txt('3.001', 830, 108, { al: 'right', s: 58, c: '#ffe89a', b: true }); P.txt('V DC', 846, 108, { s: 28, c: '#ffe89a' }); P.txt('Keysight DMM', 1026, 62, { al: 'center', s: 26, b: true }); P.circ(990, 112, 14, { fill: '#111', w: 3 }); P.circ(1060, 112, 14, { fill: '#c3221c', w: 3 });
  const v = b('e', 12), g = b('e', 8); cable(P, [[1060, 124], [1060, 470], [v[0] + 40, 470], v], '#cf1b1f'); cable(P, [[990, 124], [990, 400], [g[0] + 40, 400], g], '#2c2c2e'); P.txt('pin 3: output', 850, 506, { s: 26 }); P.txt('pin 2: ground', 815, 384, { s: 25 });
} };

/** A4: every cable on the bench. */
export const benchCables = { h: 600, draw(P) {
  P.box(20, 20, 400, 200, { fill: '#e4e6ea', w: 3, r: 10 }); P.box(40, 42, 210, 120, { fill: '#0b1830', c: '#555', w: 2 }); P.txt('Sine', 56, 76, { s: 25, c: '#8fd0ff' }); P.txt('20.000 kHz', 56, 110, { s: 27, c: '#fff' }); P.txt('10.0 Vpp', 56, 144, { s: 27, c: '#fff' }); P.txt('Function generator', 220, 208, { al: 'center', b: true, s: 27 });
  P.circ(300, 120, 17, { fill: '#c9ccd1', w: 3 }); P.txt('TTL', 300, 82, { al: 'center', s: 24 }); cross(P, 300, 120, 15); P.circ(376, 120, 17, { fill: '#c9ccd1', w: 3 }); P.txt('Output', 370, 82, { al: 'center', s: 24 }); P.box(352, 128, 48, 22, { fill: '#9da2a9', w: 2.5, r: 4 }); P.txt('T', 376, 146, { al: 'center', s: 21, b: true });
  P.box(640, 20, 490, 250, { fill: '#e4e6ea', w: 3, r: 10 }); P.box(660, 40, 290, 176, { fill: '#000', c: '#555', w: 2 }); P.curve((q) => [660 + q, 128 - 62 * Math.sin(q / 46)], 0, 290, 200, { c: '#ffe93b', w: 4 }); P.curve((q) => [660 + q, 128 - 16 * Math.sin(q / 46 - 1.32)], 0, 290, 200, { c: '#3fd4e8', w: 4 }); P.txt('Oscilloscope', 800, 254, { al: 'center', b: true, s: 27 });
  for (const [x, t, c] of [[1000, 'CH1', '#ffe93b'], [1080, 'CH2', '#3fd4e8']]) { P.circ(x, 190, 18, { fill: c, w: 3 }); P.txt(t, x, 154, { al: 'center', s: 25, b: true }); }
  cable(P, [[376, 150], [376, 300], [1000, 300], [1000, 208]], '#2d2f33', 9); P.txt('short cable: input to CH1', 690, 332, { al: 'center', s: 26 }); cable(P, [[360, 150], [360, 392], [470, 392]], '#2d2f33', 9);
  const x = 640; P.ln([[x, 372], [x, 392]]); P.res(x, 384, x, 478); P.ln([[x, 478], [x, 504]]); P.dot(x, 490); P.cap(x, 496, x, 566); P.txt('1 kΩ', x + 34, 440, { s: 28 }); P.txt('0.033 µF', x + 44, 546, { s: 28 }); P.dot(x, 372, true); P.dot(x, 572, true);
  cable(P, [[470, 392], [520, 372], [x - 10, 372]], '#cf1b1f'); cable(P, [[470, 392], [510, 572], [x - 10, 572]], '#2c2c2e'); P.txt('red: signal', 402, 360, { s: 25, c: '#b3171a' }); P.txt('black: ground', 318, 520, { s: 25 });
  cable(P, [[1080, 208], [1080, 490], [980, 490]], '#2d2f33', 9); cable(P, [[980, 490], [x + 10, 490]], '#cf1b1f'); cable(P, [[980, 490], [930, 582], [x + 10, 582]], '#2c2c2e'); P.txt('output to CH2', 860, 474, { s: 26 });
} };

/** A5: keep the light sensor on the lamp's axis at every height. */
export const onAxis = { h: 440, draw(P) {
  const jack = (x, y, off, c) => { const X = x + off; P.box(X - 70, y, 140, 12, { fill: '#8b8f96', w: 2.5 }); P.ln([[X - 60, y + 12], [X + 60, 400]], { w: 5 }); P.ln([[X + 60, y + 12], [X - 60, 400]], { w: 5 }); P.box(X - 76, 398, 152, 14, { fill: '#8b8f96', w: 2.5 }); P.box(X - 24, y - 26, 48, 26, { fill: '#2c2d30', w: 2 }); P.circ(X, y - 26, 16, { fill: '#fff', w: 2.5, a0: Math.PI, a1: 0 }); P.circ(X, y - 27, 4, { fill: c, c: N }); };
  for (const [x, ok] of [[250, 1], [800, 0]]) { const g = P.x.createLinearGradient(0, 70, 0, 400); g.addColorStop(0, '#ffe27acc'); g.addColorStop(1, '#ffe27a22'); P.ln([[x - 40, 74], [x + 40, 74], [x + 150, 400], [x - 150, 400]], { fill: g, c: N, close: true }); P.ln([[x - 46, 74], [x + 46, 74], [x + 26, 22], [x - 26, 22]], { fill: '#55585e', w: 3, close: true }); P.ln([[x, 76], [x, 396]], { dash: [10, 9], w: 2.5, c: '#a06b00' }); jack(x, 260, ok ? 0 : 104, ok ? '#15803d' : '#c3221c'); (ok ? tick : cross)(P, x - 200, 60, 24); }
  P.arr(424, 74, 424, 232, { two: true, w: 3, s: 14 }); P.txt('$r', 440, 164, { s: 36 }); P.txt('centered: only the', 440, 300, { s: 27 }); P.txt('distance changes', 440, 334, { s: 27 }); P.txt('off to the side:', 972, 116, { s: 27 }); P.txt('two things', 972, 150, { s: 27 }); P.txt('change at once', 972, 184, { s: 27 });
} };

/** A6: current through the 10 A socket, voltage with the pointed probes, tape on the battery. */
export const bulbMeters = { h: 560, draw(P) {
  P.box(30, 30, 260, 150, { fill: '#2f6fb5', w: 3, r: 14 }); P.box(56, 50, 130, 60, { fill: '#cbd5bd', w: 2 }); P.txt('12.0 V', 121, 90, { al: 'center', s: 30, b: true }); P.txt('Charge controller', 160, 22, { al: 'center', b: true, s: 27 }); for (let i = 0; i < 6; i++) { P.box(46 + i * 40, 128, 32, 36, { fill: '#1fae54', c: '#0e6b31', w: 2 }); P.txt(i % 2 ? '−' : '+', 62 + i * 40, 156, { al: 'center', s: 26, b: true, c: '#fff' }); } P.txt('panel', 82, 206, { al: 'center', s: 22 }); P.txt('battery', 162, 226, { al: 'center', s: 22 });
  const j = meter(P, 400, 30, '0.52', '10 A'), k = meter(P, 960, 250, '12.0', '20 V');
  const L = [700, 400]; const g = P.x.createRadialGradient(L[0], L[1] + 60, 20, L[0], L[1] + 60, 110); g.addColorStop(0, '#fff18a'); g.addColorStop(1, '#fff18a00'); P.circ(L[0], L[1] + 60, 110, { fill: g, c: N }); P.box(L[0] - 48, L[1] - 56, 96, 60, { fill: '#f3f1ea', w: 3, r: 6 }); P.ln([[L[0] - 60, L[1] + 4], [L[0] + 60, L[1] + 4]], { w: 6, c: '#777' }); P.ln([[L[0] - 60, L[1] + 4], [L[0] - 90, 548]], { w: 5, c: '#777' }); P.ln([[L[0] + 60, L[1] + 4], [L[0] + 90, 548]], { w: 5, c: '#777' }); P.circ(L[0], L[1] + 56, 48, { fill: '#fffbd6', w: 3 }); for (const q of [-26, 26]) P.circ(L[0] + q, L[1] - 58, 8, { fill: '#d9b24a', w: 2 }); P.txt('LED bulb, upside', 700, 258, { al: 'center', s: 25 }); P.txt('down in a stand', 700, 288, { al: 'center', s: 25 });
  cable(P, [[222, 164], [222, 300], [j[0][0], 300], j[0]], '#cf1b1f'); cable(P, [j[1], [j[1][0], 336], [600, 336], [674, 336]], '#cf1b1f'); cable(P, [[262, 164], [262, 372], [560, 372], [560, 322], [726, 322], [726, 340]], '#2c2c2e'); P.txt('Red lead in the', 588, 116, { s: 25 }); P.txt('left socket, 10A', 588, 146, { s: 25, b: true });
  cable(P, [k[2], [1094, 540], [900, 540], [900, 316], [690, 330]], '#cf1b1f', 5); cable(P, [k[1], [1045, 524], [880, 524], [880, 350], [738, 346]], '#2c2c2e', 5); P.txt('pointed probes', 1045, 200, { al: 'center', s: 25 }); P.txt('touch the bulb’s screws', 1010, 232, { al: 'center', s: 25 });
  P.box(40, 420, 250, 120, { fill: '#26272a', w: 3, r: 6 }); P.txt('12 V lead acid', 165, 496, { al: 'center', s: 27, c: '#fff', b: true }); for (const x of [84, 246]) { P.box(x - 12, 398, 24, 24, { fill: '#b9bbbe', w: 2 }); P.box(x - 30, 392, 60, 34, { fill: '#f0d04acc', c: '#9a7d10', w: 2, r: 4 }); } P.txt('tape over both terminals', 300, 420, { s: 25, b: true });
} };

/** A7: the sensor straight onto the UNO, as the demo tests it. */
export const direct = { h: 470, draw(P) {
  const p = uno(P, 520, 62, { s: 1.6, used: ['5V', 'GND', 'A0'] }), t = gauge(P, 180, 170, 1.5), v = p('5V'), g = p('GND'), a = p('A0'); wire(P, [t[0], [t[0][0], 60], [440, 60], [440, v[1]], v], 'purple', 6); wire(P, [t[1], [t[1][0], 90], [410, 90], [410, g[1]], g], 'blue', 6); wire(P, [t[2], [t[2][0], 120], [380, 120], [380, a[1]], a], 'green', 6); P.txt('5V', 486, v[1] - 10, { al: 'right', s: 24 }); P.txt('GND', 486, g[1] + 28, { al: 'right', s: 24 }); P.txt('A0', 486, a[1] + 30, { al: 'right', s: 24 }); P.txt('Sensor from A3', 180, 384, { al: 'center', b: true, s: 28 });
  P.box(930, 120, 210, 140, { fill: D, w: 3, r: 8 }); P.box(944, 134, 182, 112, { fill: '#fff', c: N }); P.txt('199 Pa', 1035, 180, { al: 'center', s: 27, b: true }); P.txt('17.8 m/s', 1035, 218, { al: 'center', s: 27, b: true }); P.ln([[910, 282], [930, 260], [1140, 260], [1156, 282]], { fill: '#b9bcc2', w: 3, close: true }); P.txt('Serial Monitor', 1035, 324, { al: 'center', s: 27 }); P.ln([[744, 62], [744, 26], [900, 26], [900, 200], [930, 200]], { c: '#3a6fb5', w: 7 }); P.txt('USB', 830, 18, { al: 'center', s: 24 });
} };

/** A7: the three parts of every sketch, and what repeats. */
export const skeleton = { h: 580, draw(P) {
  const row = (y, h, t, s, c, code) => { P.box(20, y, 1080, h, { fill: c, w: 3, r: 10 }); P.txt(t, 44, y + 44, { b: true, s: 30 }); s.forEach((q, i) => P.txt(q, 44, y + 80 + i * 32, { s: 25 })); code.forEach((q, i) => mono(P, q, 330, y + 42 + i * 35)); };
  row(10, 130, 'Variables', ['one copy of each'], '#e9f1fb', ['int pin = A0;', 'float a = 124.5, b = -275;   // yours from A3', 'float V, P, u, rho = 1.25;']); row(160, 104, 'setup()', ['runs once'], '#fdf3d9', ['void setup() { Serial.begin(9600); }']);
  row(284, 286, 'loop()', ['repeats until', 'the power goes off'], '#e6f4e8', ['void loop() {', '  V = analogRead(pin) * 5.0 / 1023;', '  P = a * V + b;            // calibration', '  u = sqrt(2 * P / rho);    // Bernoulli', '  Serial.print(P); Serial.print(", ");', '  Serial.println(u);        // new line', '  delay(500); }']); P.ln([[1100, 550], [1136, 550], [1136, 316], [1112, 316]], { c: GREEN, w: 5 }); P.head(1126, 316, 1100, 316, GREEN, 20);
} };

/** A8: four leads, 3.3 V, and the right part in the water. */
export const fourLeads = { h: 520, draw(P) {
  const p = uno(P, 150, 90, { s: 1.6, used: ['3V3', 'GND', 'SCL', 'SDA'] }), X = 700, y = [150, 194, 238, 282], q = [X, 0]; P.box(X, 116, 190, 230, { fill: '#c9202a', c: '#7d0f12', w: 3, r: 10 }); P.txt('MCP9600', X + 95, 332, { al: 'center', s: 24, c: '#fff', b: true }); ['GND', '3V3', 'SDA', 'SCL'].forEach((t, i) => { P.circ(X + 14, y[i], 8, { fill: '#e8c95a', c: '#8a6d10', w: 2 }); P.txt(t, X + 32, y[i] + 8, { s: 23, c: '#fff', b: true }); });
  const c = p('SCL'), d = p('SDA'), g = p('GND'), v = p('3V3'); wire(P, [c, [c[0] + 50, c[1]], [c[0] + 50, y[3]], [q[0] + 14, y[3]]], 'purple', 6); wire(P, [d, [d[0] + 84, d[1]], [d[0] + 84, y[2]], [q[0] + 14, y[2]]], 'blue', 6); wire(P, [v, [96, v[1]], [96, 60], [650, 60], [650, y[1]], [q[0] + 14, y[1]]], 'red', 6); wire(P, [g, [60, g[1]], [60, 20], [676, 20], [676, y[0]], [q[0] + 14, y[0]]], 'black', 6); P.txt('3.3 V, not 5 V', 560, 90, { al: 'center', s: 26, b: true, c: '#b3171a' });
  P.box(X + 190, 178, 48, 60, { fill: '#f1cf2f', c: '#9a7d10', w: 2.5, r: 4 }); P.ln([[X + 238, 208], [X + 300, 208], [X + 330, 250], [X + 330, 430]], { c: '#c8a413', w: 7 }); P.ln([[X + 330, 400], [X + 330, 456]], { c: '#9aa0a8', w: 9 }); P.box(X + 252, 354, 156, 140, { fill: '#cfe8f588', w: 3, r: 6 }); for (const [a, b] of [[270, 366], [346, 372], [292, 392], [362, 408]]) P.box(X + a, b, 30, 26, { fill: '#ffffffcc', c: '#8fb4c8', w: 2, r: 4 }); P.txt('ice water', X + 330, 516, { al: 'center', s: 25 }); P.txt('only the tip gets wet', X + 236, 440, { al: 'right', s: 26 });
} };

/** A9: MOSFET legs and the shared ground. */
export const legs = { h: 470, draw(P) {
  P.box(150, 26, 150, 60, { fill: '#c4c6c9', w: 3 }); P.circ(225, 54, 17, { fill: '#fbfaf6', w: 3 }); P.box(142, 84, 166, 120, { fill: '#232426', w: 3, r: 4 }); P.txt('label side', 225, 154, { al: 'center', s: 26, c: '#fff' }); [['1', 'Gate', 'pin 3 and 10 kΩ to ground', '#2f7fe0'], ['2', 'Drain', 'heater, and 1 kΩ with the LED', '#cf1b1f'], ['3', 'Source', 'ground', '#2c2c2e']].forEach(([n, t, w, c], i) => { const x = 175 + i * 50, y = 306 + i * 58; P.box(x - 7, 204, 14, 46, { fill: '#b9bbbe', w: 2 }); P.ln([[x, 250], [x, y], [350, y]], { c, w: 6 }); P.circ(372, y, 19, { fill: '#fff', w: 3, c }); P.txt(n, 372, y + 10, { al: 'center', s: 27, b: true }); P.txt(t, 404, y + 10, { s: 29, b: true }); P.txt(w, 524, y + 10, { s: 27 }); });
  for (const [x, t, u] of [[560, '12 V side', 'supply, fan, heater'], [870, '5 V side', 'Arduino, thermistor']]) { P.txt(t, x + 100, 34, { al: 'center', b: true, s: 28 }); P.txt(u, x + 100, 66, { al: 'center', s: 25 }); P.ln([[x + 50, 86], [x + 50, 190]], { c: '#cf1b1f', w: 7 }); P.ln([[x + 150, 86], [x + 150, 190]], { c: '#2f7fe0', w: 7 }); P.txt('+', x + 26, 134, { s: 32, c: '#cf1b1f', b: true }); P.txt('−', x + 164, 134, { s: 32, c: '#2f7fe0', b: true }); } wire(P, [[710, 178], [710, 214], [1020, 214], [1020, 178]], 'black', 8); P.txt('one jumper joins the two grounds', 865, 246, { al: 'center', s: 26, b: true });
} };

/** A9: what is switched when in the step test. */
export const sequence = { h: 430, draw(P) {
  const x0 = 170, x1 = 1110, X = (t) => x0 + (x1 - x0) * t / 420, T = (t) => (t < 30 ? 0 : t < 220 ? 1 - Math.exp(-(t - 30) / 45) : (1 - Math.exp(-190 / 45)) * Math.exp(-(t - 220) / 45)); for (const t of [30, 220, 410]) P.ln([[X(t), 14], [X(t), 380]], { c: '#8a8a8a', w: 2, dash: [6, 8] });
  P.txt('Fan', 150, 58, { al: 'right', s: 29, b: true }); P.ln([[x0, 68], [X(12), 68], [X(12), 28], [x1, 28]], { c: '#1f5fc4', w: 5 }); P.txt('on for the whole test', X(300), 62, { al: 'center', s: 25 }); P.txt('Heater', 150, 140, { al: 'right', s: 29, b: true }); P.ln([[x0, 152], [X(30), 152], [X(30), 108], [X(220), 108], [X(220), 152], [x1, 152]], { c: '#cf1b1f', w: 5 }); P.txt('plugged in', X(125), 140, { al: 'center', s: 25 }); P.txt('red wires pulled out', X(315), 140, { al: 'center', s: 25 }); P.txt('Plate', 150, 270, { al: 'right', s: 29, b: true }); P.txt('temperature', 150, 302, { al: 'right', s: 24 }); P.curve((t) => [X(t), 366 - 170 * T(t)], 0, 420, 300, { w: 5 }); P.ln([[x0, 380], [x1, 380]], { w: 3 }); P.dim(X(30), 402, X(220), 402, 'at least 180 s', { bg: '#fbfaf6', s: 25, dy: 9 }); P.dim(X(220), 402, X(410), 402, 'about 180 s more', { bg: '#fbfaf6', s: 25, dy: 9 });
} };

/** A10: where the pendulum must hang when reset is pressed. */
export const resetZero = { h: 420, draw(P) {
  const pen = (x, a, t, ok) => { P.box(x - 60, 40, 120, 22, { fill: '#8b8f96', w: 2.5 }); const q = [x + 190 * Math.sin(a), 96 + 190 * Math.cos(a)]; P.ln([[x, 96], [x, 330]], { dash: [9, 9], w: 2, c: '#888' }); P.ln([[x, 96], q], { w: 10, c: '#2f6fb5' }); P.circ(x, 96, 26, { fill: '#2f6fb5', w: 3 }); P.circ(x, 96, 10, { fill: '#ddd', w: 2 }); P.circ(...q, 28, { fill: '#d9b24a', w: 3 }); t.forEach((s, i) => P.txt(s, x, 360 + i * 32, { al: 'center', s: 26 })); (ok ? tick : cross)(P, x - 130, 60, 22); };
  pen(230, 0, ['hanging still, press reset:', 'straight down reads 0°'], 1); pen(720, Math.PI / 2, ['held up, press reset:', 'straight down reads −90°'], 0); P.txt('0°', 268, 296, { s: 28, b: true }); P.txt('“0°”', 944, 104, { s: 28, b: true, c: RED }); P.txt('“−90°”', 742, 320, { s: 28, b: true, c: RED });
} };

/** A11: the path of the signal from the pilot's hand to the pitch reading. */
export const signalPath = { h: 470, draw(P) {
  const b = (x, y, w, t, u, f) => { P.box(x, y, w, 116, { fill: f, w: 3, r: 10 }); P.txt(t, x + w / 2, y + 48, { al: 'center', b: true, s: 28 }); P.txt(u, x + w / 2, y + 86, { al: 'center', s: 24 }); }, Q = [[10, 'Joystick', '0 to 5 V', '#e9f1fb'], [306, 'Arduino', 'map() to an angle', '#d6eef0'], [602, 'Servo', 'angle $\\delta_s$', '#e4e5e8'], [898, 'Elevator', 'angle $\\delta_e$', '#e0dac0']];
  Q.forEach(([x, t, u, f], i) => { b(x, 60, 250, t, u, f); if (i) P.arr(x - 44, 118, x - 2, 118, { w: 4 }); }); ['pin A0', 'pin 9', 'four bars'].forEach((t, i) => P.txt(t, 283 + i * 296, 42, { al: 'center', s: 25, c: '#1f5fc4', b: true }));
  b(898, 300, 250, 'Airframe', 'pitch angle θ', '#e0dac0'); b(602, 300, 250, 'BNO-055 IMU', 'measures θ', '#cfe0f5'); b(306, 300, 250, 'Arduino', 'reads and prints', '#d6eef0'); b(10, 300, 250, 'Serial Monitor', '115200 baud', '#fff'); P.arr(1023, 178, 1023, 296, { w: 4 }); P.txt('air pushes', 1006, 232, { al: 'right', s: 25 }); P.txt('on the flap', 1006, 262, { al: 'right', s: 25 }); for (const x of [896, 600, 304]) P.arr(x, 358, x - 42, 358, { w: 4 }); P.txt('SDA, SCL', 579, 446, { al: 'center', s: 25, c: '#1f5fc4', b: true }); P.txt('USB', 283, 446, { al: 'center', s: 25, c: '#1f5fc4', b: true });
  P.arr(135, 298, 135, 180, { w: 4, dash: [12, 9] }); P.txt('the pilot reads θ', 152, 232, { s: 25 }); P.txt('and moves the stick', 152, 262, { s: 25 });
} };
