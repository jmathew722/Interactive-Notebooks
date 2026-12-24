// The wiring pictures of labs A7 to A10, laid out as in the handouts and drawn with the parts in parts.js.
import { uno, bread, boardSize, wire, band, lens, button, knob, lcd, gauge, plug, motor, fet, bead, dht11, lite, term } from './parts.js';
const GRN = '#25c552', YEL = '#ffe14a';

/** A7 Fig. 1: breadboard beside an upright UNO. */
export const unoFig = { h: 500, draw(P) {
  const b = bread(P, 90, 96, { s: 1.75, rows: 21, body: '#fff', on: [] }); P.box(90, 96, 375, 399, { w: 3 }); P.txt('Breadboard', 278, 76, { al: 'center', b: true, s: 34 });
  const p = uno(P, 660, 76, { s: 1.6, used: ['5V', 'GND'] }); P.txt('Arduino UNO Microcontroller', 830, 30, { al: 'center', b: true, s: 34 }); const v = p('5V'), g = p('GND'), r = b('R1', 0), k = b('R2', 0); wire(P, [v, [r[0], v[1]], [r[0], r[1] + 175]], 'red', 5); wire(P, [g, [k[0] + 34, g[1]], [k[0] + 34, g[1] + 24], [k[0], g[1] + 24], [k[0], k[1] + 193]], 'black', 5);
  P.txt('+5V', 560, v[1] - 14, { al: 'center', s: 29 }); P.txt('0V (GND)', 562, g[1] + 34, { al: 'center', s: 29 }); const a = p('A2'), d = p('4'); P.arr(588, a[1] + 8, a[0] - 16, a[1] + 8, { w: 4 }); P.txt('Analog', 580, a[1], { al: 'right', s: 29 }); P.txt('Inputs', 580, a[1] + 34, { al: 'right', s: 29 }); P.txt('A0 – A5', 580, a[1] + 68, { al: 'right', s: 29 });
  P.arr(1040, d[1], d[0] + 16, d[1], { w: 4 }); P.txt('Digital I/O', 1016, d[1] - 40, { s: 29 }); P.txt('0 – 13', 1050, d[1] + 12, { s: 29 });
} };

/** A7 Fig. 2: push button in, two LEDs out, with the two circuits beside it. */
export const flipFig = { h: 560, live: true, draw(P, W, h, v) {
  const s = 1.75, dn = v.b === 1, p = uno(P, 60, 118, { s: 1.65, used: ['5V', 'GND', '2', '7', '8'] }), b = bread(P, 418, 54, { s, rows: 27, on: ['a6', 'f4', 'f6', 'a13', 'a14', 'a19', 'a20', 'L1', 'L2'] });
  wire(P, [p('5V'), [40, p('5V')[1] - 14], [40, 34], [b('L1')[0], 34], b('L1', 0)], 'red'); wire(P, [p('GND'), [16, p('GND')[1] + 6], [16, 12], [b('L2')[0], 12], b('L2', 0)], 'black');
  wire(P, [b('L1', 4), b('f', 4)], 'red'); wire(P, [b('L2', 6), b('b', 6)], 'black'); band(P, b('c', 6), b('f', 6), '10k', s); button(P, b('h', 5)[0], b('h', 5)[1], s, dn);
  for (const [r, c, n, on] of [[13, GRN, '8', v.s === 0], [19, YEL, '7', v.s === 1]]) { band(P, b('L2', r), b('b', r), '220', s); lens(P, b('d', r), b('d', r + 1), 46 * s, 0, c, s, on); wire(P, [p(n), b('b', r + 1)], n === '8' ? 'green' : 'yellow'); }
  const q = b('j', 6), t = p('2'); wire(P, [q, [q[0] + 14, q[1]], [q[0] + 14, t[1]], t], 'orange');
  const X = 872, Y = 1036; term(P, X - 36, 74, '+5V'); P.ln([[X - 28, 74], [X, 74], [X, 148]]); P.dot(X, 156, true); P.dot(X, 206, true); P.ln(dn ? [[X, 164], [X, 198]] : [[X, 206], [X - 17, 164]], { w: 5 }); P.box(X - 28, 136, 56, 90, { w: 2.5 }); P.txt('Push', X + 40, 172, { s: 27 }); P.txt('Button', X + 40, 204, { s: 27 }); P.ln([[X, 214], [X, 270]]); P.dot(X, 270); P.ln([[X, 270], [X + 44, 270]]); P.dot(X + 52, 270, true); P.txt('Pin 2', X + 68, 280, { s: 27 }); P.res(X, 270, X, 436); P.txt('10 kΩ', X + 28, 364, { s: 27 }); P.gnd(X, 436);
  const lit = v.s === 0 ? GRN : YEL; term(P, Y - 36, 74, 'Pin 7 or 8'); P.ln([[Y - 28, 74], [Y, 74], [Y, 90]]); P.led(Y, 90, Y, 262, lit); P.txt('LED', Y + 62, 186, { s: 27 }); P.res(Y, 262, Y, 436); P.txt('220 Ω', Y + 26, 358, { s: 27 }); P.gnd(Y, 436); P.txt(`Pin 2 reads ${dn ? 'HIGH (5 V)' : 'LOW (0 V)'}`, 966, 520, { al: 'center', b: true, s: 28 });
} };

/** A7 Figs. 4 and 5: display, knob and UNO, with the pressure sensor added when sensor is set. Board on its side, holes counted from the left. */
export const lcdFig = (sensor, lines) => ({ h: 664, live: true, draw(P, W, h, v) {
  const s = 1.3, rows = 62, X = (W - boardSize(rows, s)[1]) / 2, Y = 322, c0 = 24, k = c0 - 8, half = (q, i) => q + (rows - 1 - i), on = ['L1', 'L2', k - 1, k, k + 1].concat(Array.from({ length: 16 }, (_, i) => c0 + i)).map((q) => (typeof q === 'number' ? half('f', q) : q));
  const at = bread(P, X, Y, { s, rows, rot: 90, on }), b = (c, i) => at(c, rows - 1 - i), p = uno(P, 456, 42, { s: 1.25, rot: 90, used: ['5V', 'GND', '7', '8', '9', '10', '11', '12', 'GND3', sensor && 'A0'] }), v5 = p('5V'), g = p('GND');
  const [r, q] = [b('L1', 60), b('L2', 61)]; wire(P, [v5, [v5[0], 24], [r[0], 24], r], 'red', 5); wire(P, [g, [g[0], 10], [q[0], 10], q], 'black', 5); wire(P, [p('GND3'), b('L2', c0 + 22)], 'black', 5);
  const G = (i, c, n) => wire(P, [n ? p(n) : b(c === 'red' ? 'L1' : 'L2', i), b('f', i)], c, 5);
  for (const [i, c] of [[0, 'black'], [1, 'red'], [4, 'black'], [14, 'red'], [15, 'black']]) G(c0 + i, c); G(c0 + 3, 'green', '7'); G(c0 + 5, 'yellow', '8'); ['9', '10', '11', '12'].forEach((n, i) => G(c0 + 10 + i, 'blue', n));
  lcd(P, b('j', c0), s, lines(v)); knob(P, b('f', k), s); const a = b('L2', k - 4), e = b('L1', k + 4), m = b('g', k - 1), n = b('g', k + 1); wire(P, [a, [a[0], m[1]], m], 'black', 5); wire(P, [e, [e[0], n[1]], n], 'red', 5); wire(P, [b('h', k), b('h', c0 + 2)], 'orange', 5);
  P.txt('Knob', b('L1', k)[0] - 4, 312, { al: 'center', s: 26 }); P.txt('LCD display', 440, 646, { al: 'right', s: 28, b: true });
  if (sensor) { const t = gauge(P, 268, 74, 1.25), u = b('L1', 2), w = b('L2', 1), a0 = p('A0'); wire(P, [t[0], [t[0][0], 40], [u[0], 40], u], 'purple', 5); wire(P, [t[1], [t[1][0], 22], [w[0], 22], w], 'blue', 5); wire(P, [t[2], [t[2][0], 14], [a0[0], 14], a0], 'green', 5); P.txt('Pressure', 1070, 120, { s: 27, al: 'center' }); P.txt('sensor pins:', 1070, 152, { s: 27, al: 'center' }); ['1 purple +5V', '2 blue GND', '3 green A0'].forEach((z, i) => P.txt(z, 1070, 190 + i * 32, { s: 25, al: 'center' })); }
} });

/** A8 Fig. 2: the DHT11 on a breadboard, read by pin 2. */
export const dhtFig = { h: 650, draw(P) {
  const s = 1.6, b = bread(P, 200, 114, { s, rows: 26, mirror: true, on: ['f21', 'f22', 'f23', 'R1', 'R2'] }), p = uno(P, 730, 66, { s: 1.62, used: ['5V', 'GND', '2'] }); P.txt('Arduino UNO Microcontroller', 880, 24, { al: 'center', b: true, s: 32 }); P.txt('DHT11', 40, 180, { b: true, s: 32 }); P.txt('Sensor', 40, 214, { b: true, s: 32 });
  const [r, d, g] = dht11(P, 46, 232, 1.5); for (const [q, row, c] of [[g, 21, 'black'], [d, 22, 'green'], [r, 23, 'red']]) { const e = b('f', row); wire(P, [q, [q[0], e[1]], e], c); }
  const a = b('R2', 9), z = b('R1', 10); wire(P, [p('5V'), a], 'red'); wire(P, [p('GND'), z], 'black'); P.txt('+5V', 640, a[1] - 6, { s: 28, al: 'center' }); P.txt('GND', 640, z[1] + 38, { s: 28, al: 'center' });
  const o = p('2'), y = b('j', 22); wire(P, [y, [1100, y[1]], [1100, o[1]], o], 'green'); P.txt('data', 650, y[1] + 34, { s: 28, al: 'center' }); wire(P, [b('j', 21), b('R1', 19)], 'black'); wire(P, [b('j', 23), b('R2', 24)], 'red');
  const f = b('g', 22), k = b('R1', 25); wire(P, [f, [f[0], 592]], 'green'); wire(P, [[k[0], k[1] - 10], [k[0], 592]], 'black'); P.txt('“flags” to connect data', 480, 618, { al: 'center', b: true, s: 27 }); P.txt('signal to oscilloscope', 480, 646, { al: 'center', b: true, s: 27 }); P.txt('SCL', 1056, p('SCL')[1] + 4, { s: 25, b: true }); P.txt('SDA', 1056, p('SDA')[1] + 17, { s: 25, b: true });
} };

/** A8 Fig. 5: LIDAR-Lite with two pull-up resistors. */
export const liteFig = { h: 520, draw(P) {
  const s = 1.55, b = bread(P, 392, 96, { s, rows: 25, on: ['f6', 'f8', 'L2', 'R1'] }), p = uno(P, 14, 112, { s: 1.5, used: ['SCL', 'SDA', 'GND3'] }), L = lite(P, 972, 100, 1.55); P.txt('Arduino UNO', 150, 64, { al: 'center', b: true, s: 31 }); P.txt('LIDAR-lite v3', 1022, 72, { al: 'center', b: true, s: 31 });
  const g = b('L2', 1), v = b('R1', 1); wire(P, [[g[0], 74], g], 'black'); wire(P, [[v[0], 74], v], 'red'); P.txt('Breadboard', g[0], 28, { al: 'center', s: 27 }); P.txt('GND', g[0], 60, { al: 'center', s: 27 }); P.txt('Breadboard', v[0], 28, { al: 'center', s: 27 }); P.txt('+5V', v[0], 60, { al: 'center', s: 27 });
  const at = (q, c, row, m) => { const e = b(c, row); return [q, [m, q[1]], [m, e[1]], e]; }; wire(P, [L[0], [b('L2', 4)[0], b('L2', 4)[1]]], 'black'); band(P, b('h', 6), b('R1', 6), '4.7k', s); band(P, b('h', 8), b('R1', 8), '4.7k', s); wire(P, [L[1], [b('g', 6)[0], L[1][1]], b('g', 6)], 'blue'); wire(P, [L[2], [840, L[2][1]], [840, b('g', 10)[1]], [b('g', 10)[0], b('g', 10)[1]], b('g', 8)], 'green'); wire(P, [L[5], [872, L[5][1]], [872, b('R1', 13)[1]], b('R1', 13)], 'red');
  wire(P, at(p('SDA'), 'f', 6, 470), 'blue'); wire(P, at(p('SCL'), 'f', 8, 496), 'green'); wire(P, [p('GND3'), b('L2', 12)], 'black'); P.arr(884, 440, b('R1', 8)[0] - 14, b('R1', 8)[1] + 12, { w: 3.5 }); P.txt('4.7 kΩ pull-up', 990, 456, { al: 'center', s: 28 }); P.txt('resistors', 990, 490, { al: 'center', s: 28 });
} };

/** The thermistor corner shared by A9 Figs. 4, 5 and 6(c). r is its first row. */
const warm = (P, b, p, s, r, pins, lead = 40) => { bead(P, b('f', r), b('f', r + 2), lead * s, s); band(P, b('h', r + 2), b('h', r + 6), '4.7k', s); wire(P, [b('j', r), b('R1', r - 1)], 'red', 5); wire(P, [b('j', r + 6), b('R2', r + 6)], 'black', 5); wire(P, [b('j', r + 2), p('A0')], 'yellow', 5); const [v, g] = [p('5V'), p('GND')], [x5, xg] = pins, t = b('R1', 0), k = b('R2', 0); wire(P, [v, [x5, v[1]], [x5, 16], [t[0], 16], t], 'red', 5); wire(P, [g, [xg, g[1]], [xg, 30], [k[0], 30], k], 'black', 5); };
const node = (r) => ['f' + r, 'f' + (r + 2), 'f' + (r + 6), 'R1', 'R2'];
const supply = (P, b, s, t) => { const a = b('L1', 0), z = b('L2', 0), m = plug(P, (a[0] + z[0]) / 2, 2, 0.96); wire(P, [m[0], a], 'red', 5); wire(P, [m[1], z], 'black', 5); P.txt(t, a[0] + 50, 44, { s: 27 }); P.txt('Power Supply', a[0] + 50, 76, { s: 27 }); wire(P, [b('L2', 2), b('R2', 2)], 'black', 5); };
const out = (P, b, r, x) => { const q = b('L2', r), k = b('L1', r + 1); wire(P, [q, [x, q[1]]], 'black', 5); wire(P, [k, [x, k[1]]], 'red', 5); P.txt('To Fan', x - 4, q[1] - 16, { s: 28 }); };

/** A9 Fig. 4: thermistor circuit and its wiring. R and V give the live numbers. */
export const thermFig = (R, V) => ({ h: 520, live: true, draw(P, W, h, v) {
  const s = 1.5, X = 190; P.txt('+5V', X, 40, { al: 'center', s: 28 }); P.ln([[X, 52], [X, 80]]); P.circ(X, 140, 38, { w: 3 }); P.res(X, 70, X, 210); P.txt('T', X - 27, 148, { al: 'center', s: 18 }); P.txt('10 kΩ NTC', X - 52, 134, { al: 'right', s: 26 }); P.txt('Thermistor', X - 52, 164, { al: 'right', s: 26 }); P.dot(X, 236); P.ln([[X, 210], [X, 262]]); P.ln([[X, 236], [X + 78, 236]]); P.txt('$V_{out}', X + 88, 246, { s: 32 }); P.res(X, 262, X, 386); P.txt('$R_2$ = 4.7 kΩ', X - 30, 332, { al: 'right', s: 25 }); P.gnd(X, 386);
  const q = R(v.T), u = V(q); P.txt(`${v.T.toFixed(0)} °C: R = ${(q / 1000).toFixed(1)} kΩ`, 10, 462, { s: 26, b: true }); P.txt(`Vout = ${u.toFixed(2)} V, A0 reads ${Math.floor(u / 5 * 1024)}`, 10, 498, { s: 26, b: true });
  const b = bread(P, 404, 52, { s, rows: 28, on: node(18) }), p = uno(P, 830, 96, { s: 1.55, used: ['5V', 'GND', 'A0'] }); warm(P, b, p, s, 18, [786, 770]);
} });
/** A9 Fig. 5: 12 V on the left rails, 5 V on the right rails, one ground. */
export const powerFig = { h: 600, draw(P) {
  const s = 1.32, b = bread(P, 330, 122, { s, rows: 30, on: node(18).concat('L1', 'L2') }), p = uno(P, 806, 132, { s: 1.5, used: ['5V', 'GND', 'A0'] }); warm(P, b, p, s, 18, [756, 738]); supply(P, b, s, '12V DC'); out(P, b, 11, 190);
  for (const c of ['L1', 'L2']) { const q = b(c, 28); wire(P, [q, [q[0] - 4, 566]], 'red', 5); } P.txt('To Heater', 312, 590, { al: 'right', s: 28 });
} };
/** A9 Fig. 6(c): the MOSFET circuit on the same board. */
export const fetFig = { h: 640, draw(P) {
  const s = 1.4, X = 330, Y = 122, b = bread(P, X, Y, { s, rows: 30, on: node(20).concat('L1', 'L2', 'a4', 'a7', 'a8', 'a9') }), p = uno(P, 800, 140, { s: 1.52, used: ['5V', 'GND', 'A0', '3'] }); P.txt('(c)', 20, 40, { b: true, s: 32 }); warm(P, b, p, s, 20, [762, 744], 20); supply(P, b, s, '12V DC');
  const a = b('L1', 4), k = b('b', 4), lx = b('a', 0)[0] + 6; P.ln([a, [lx - 8, Y + 16], [lx - 8, Y - 2]], { c: '#8f8f8f', w: 2.5 }); P.ln([k, [lx + 8, Y + 26], [lx + 8, Y - 2]], { c: '#8f8f8f', w: 2.5 }); lens(P, [lx - 8, Y], [lx + 8, Y], 2, -Math.PI / 2, '#e2322c', s); band(P, b('d', 4), b('d', 8), '1k', s); fet(P, X + 12 * s, Y + 80 * s, s);
  wire(P, [b('e', 7), b('R2', 7)], 'black', 5); band(P, b('e', 9), b('R2', 9), '10k', s); const g = b('d', 9), t = p('3'); wire(P, [g, [g[0], 582], [1134, 582], [1134, t[1]], t], 'blue', 5); out(P, b, 14, 190);
  const u = b('L1', 28), d = b('c', 8); wire(P, [u, [u[0] + 22, 604]], 'red', 5); wire(P, [d, [d[0] - 16, 604]], 'red', 5); P.txt('To Heater', u[0] + 50, 634, { al: 'center', s: 28 });
} };

/** A10 Fig. 2: encoder leads to the UNO, motor leads shorted. */
export const encFig = { h: 500, draw(P) {
  const s = 1.75, p = uno(P, 640, 84, { s, rot: -90, used: ['8', '9', '5V', 'GND2'] }), m = motor(P, 14, 196, { s: 1.95 }), E = (i) => [330, 192 + i * 27]; m.forEach(({ c, from }, i) => wire(P, [from, [from[0] + 26, from[1] + (E(i)[1] - from[1]) * 0.15], E(i)], c, 4));
  const y = p('8'), w = p('9'), v = p('5V'), g = p('GND2'); wire(P, [E(0), [500, 176], [500, 42], [w[0], 42], w], 'white'); wire(P, [E(3), [466, 262], [466, 20], [y[0], 20], y], 'yellow'); wire(P, [E(1), [560, 206], [560, 456], [v[0], 456], v], 'blue'); wire(P, [E(2), [532, 236], [532, 484], [g[0], 484], g], 'green');
  P.curve((q) => [330 + 96 * Math.sin(q), 327 + (E(5)[1] - E(4)[1]) / 2 * -Math.cos(q) - 13.5], 0, Math.PI, 30, { c: '#7d0f12', w: 8 }); P.curve((q) => [330 + 96 * Math.sin(q), 327 - 13.5 - 13.5 * Math.cos(q)], 0, Math.PI, 30, { c: '#cf1b1f', w: 5.5 }); P.txt('Motor leads joined', 300, 390, { al: 'center', s: 27 }); P.txt('(shorted)', 300, 422, { al: 'center', s: 27 });
} };
/** A10 Fig. 3: motor driver board between the UNO, the supply and the motor. */
export const cytron = { h: 700, draw(P) {
  const p = uno(P, 640, 54, { s: 1.5, rot: 90, used: ['5V', 'GND2', '3', '4', '8', '9', 'GND3'] }), m = motor(P, 96, 50, { s: 1.6, rot: 90 }), y0 = 276, D = Object.fromEntries(m.map(({ c, from }, i) => { const e = [96 + (5 - i) * 21, y0 + (i === 0 ? 0 : 0)]; wire(P, [from, [from[0], from[1] + 8], e], c, 4); return [c, e]; }));
  const v = p('5V'), g = p('GND2'), w8 = p('8'), w9 = p('9'), B = [[404, 490], [404, 528], [404, 582], [404, 620]]; wire(P, [D.blue, [D.blue[0], 336], [252, 336], [252, 14], [v[0], 14], v], 'blue', 5); wire(P, [D.green, [D.green[0], 352], [272, 352], [272, 32], [g[0], 32], g], 'green', 5); wire(P, [D.white, [D.white[0], 372], [w9[0], 372], w9], 'white', 5); wire(P, [D.yellow, [D.yellow[0], 390], [w8[0], 390], w8], 'yellow', 5);
  P.box(420, 450, 470, 214, { fill: '#050505' }); P.txt('Cytron Motor Driver Board', 706, 484, { al: 'center', b: true, s: 29, c: '#fff' }); P.box(372, 470, 50, 170, { fill: '#1d9e3a', c: '#0d5a1e', w: 2 }); for (const q of B) P.box(q[0] - 13, q[1] - 10, 26, 20, { fill: '#4b6e50', c: '#0d5a1e', w: 1.5 }); [['+ DC', 498], ['−  Power IN', 536], ['Motor', 588], ['Power OUT', 624]].forEach(([t, q]) => P.txt(t, 436, q, { s: 26, c: '#fff' }));
  const pl = plug(P, 400, 178, 1.25); P.txt('5V DC', 440, 204, { s: 28 }); P.txt('Power Supply', 440, 238, { s: 28 }); wire(P, [pl[0], [342, 420], [342, B[0][1]], B[0]], 'red', 5); wire(P, [pl[1], [358, 430], [358, B[1][1]], B[1]], 'black', 5); wire(P, [D.black, [D.black[0], B[2][1]], B[2]], 'black', 5); wire(P, [D.red, [D.red[0], B[3][1]], B[3]], 'red', 5);
  P.box(858, 538, 40, 106, { fill: '#ececec', c: '#aaa', w: 2 }); const H = [[878, 558], [878, 591], [878, 624]]; ['DIR', 'PWM', 'GND'].forEach((t, i) => P.txt(t, 846, H[i][1] + 9, { al: 'right', s: 27, c: '#fff' })); const d = p('4'), q = p('3'), k = p('GND3'); wire(P, [d, [d[0], 412], [1010, 412], [1010, H[0][1]], H[0]], 'orange', 5); wire(P, [q, [q[0], 430], [984, 430], [984, 591], H[1]], 'purple', 5); wire(P, [k, [k[0], 352], [1080, 352], [1080, H[2][1]], H[2]], 'black', 5);
  P.txt('Encoder wires stay as in Fig. 2.', 655, 692, { al: 'center', s: 25 });
} };
