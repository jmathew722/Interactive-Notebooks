// Lab hardware drawn the way the handouts picture it: boards seen from above, coloured jumper wires, real-looking parts.
// Everything here is our own drawing. Parts that others plug into return a function that gives the page position of a pin or hole.
export const WIRE = { red: '#cf1b1f', black: '#2c2c2e', green: '#1fb43a', yellow: '#ffe81a', blue: '#2f7fe0', orange: '#f07012', purple: '#9b4fb0', white: '#ffffff' };
const EDGE = { red: '#7d0f12', black: '#000', green: '#0f6e22', yellow: '#b39b00', blue: '#1a4c8c', orange: '#9b4300', purple: '#5d2a6c', white: '#8b8b8b' };
export const SANS = 'Arial, Helvetica, "Liberation Sans", sans-serif';
export const BANDS = { '220': ['#c22', '#c22', '#7a4a1e', '#c9a227'], '1k': ['#7a4a1e', '#111', '#c22', '#c9a227'], '4.7k': ['#e8c91c', '#7b3fa0', '#c22', '#c9a227'], '10k': ['#7a4a1e', '#111', '#e8731a', '#c9a227'] };

/** Colour bands of any resistor, gold last. */
export const bandsOf = (ohm) => { const C = ['#111', '#7a4a1e', '#c22', '#e8731a', '#e8c91c', '#1f9d3a', '#2f6fd0', '#7b3fa0', '#888', '#fff'], e = Math.floor(Math.log10(ohm) + 1e-9) - 1, n = Math.round(ohm / 10 ** e); return [C[Math.floor(n / 10)], C[n % 10], C[e], '#c9a227']; };

/** Draws in a part's own units, turned by rot (0, 90, 180 or -90) with its top left corner at X, Y. Returns local -> page. */
function place(P, X, Y, s, rot, w, h, draw) {
  const x = P.x; x.save();
  if (rot === 90) { x.translate(X + s * h, Y); x.rotate(Math.PI / 2); } else if (rot === -90) { x.translate(X, Y + s * w); x.rotate(-Math.PI / 2); } else if (rot === 180) { x.translate(X + s * w, Y + s * h); x.rotate(Math.PI); } else x.translate(X, Y);
  x.scale(s, s); draw(x); x.restore();
  return (u, v) => (rot === 90 ? [X + s * (h - v), Y + s * u] : rot === -90 ? [X + s * v, Y + s * (w - u)] : rot === 180 ? [X + s * (w - u), Y + s * (h - v)] : [X + s * u, Y + s * v]);
}
const N = null, tag = (x, t, u, v, z = 7, al = 'left', rot = 0, c = '#fff', b = '') => { x.save(); x.translate(u, v); x.rotate(rot); x.font = `${b} ${z}px ${SANS}`; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(t, 0, 0); x.restore(); };

/** A jumper wire through a list of points. */
export function wire(P, pts, c, w = 6) { P.ln(pts, { c: EDGE[c], w: w + 2.5 }); P.ln(pts, { c: WIRE[c], w }); for (const p of [pts[0], pts.at(-1)]) P.circ(p[0], p[1], w * 0.55, { c: N, fill: EDGE[c] }); }

const PW = 200, PH = 257, STEP = 9.5, LEFT = { '': 105, IOREF: 114.5, RESET: 124, '3V3': 133.5, '5V': 143, GND: 152.5, GND2: 162, VIN: 171.5 }, RIGHT = {};
for (let i = 0; i < 6; i++) LEFT['A' + i] = 190.5 + i * STEP;
for (let i = 0; i < 8; i++) RIGHT[i] = 238 - i * STEP;
['8', '9', '10', '11', '12', '13', 'GND3', 'AREF', 'SDA', 'SCL'].forEach((n, i) => (RIGHT[n] = 156 - i * STEP));
/** Arduino UNO, 200 x 257 units, sockets left and right when upright. used: pins to mark green. */
export function uno(P, X, Y, { s = 1.6, rot = 0, used = [] } = {}) {
  const at = place(P, X, Y, s, rot, PW, PH, (x) => {
    P.ln([[4, 0], [186, 0], [200, 14], [200, 238], [190, 248], [190, 257], [70, 257], [60, 250], [4, 250], [0, 246], [0, 4]], { fill: '#13759b', c: '#0b4f6b', w: 1.6, close: true });
    P.box(10, -12, 30, 62, { fill: '#26272a', c: '#0c0c0d', w: 1, r: 2 }); P.box(10, -12, 30, 14, { fill: '#38393d', c: N, r: 2 }); // power jack
    P.box(122, -22, 44, 58, { fill: '#c9cbce', c: '#8b8d91', w: 1.2 }); P.box(128, -22, 32, 40, { fill: '#dcdee0', c: N }); // USB
    P.box(174, 8, 24, 24, { fill: '#f1f1f1', c: '#b9b9b9', w: 1 }); P.circ(186, 20, 6.5, { fill: '#a32a24', c: '#701713', w: 1 }); tag(x, 'RESET', 170, 20, 6, 'center', -Math.PI / 2);
    P.box(52, 20, 26, 20, { fill: '#2f3033', c: N }); for (const q of [55, 63, 71]) P.box(q, 40, 4, 6, { fill: '#c9cbce', c: N }); P.box(60, 13, 10, 7, { fill: '#c9cbce', c: N });
    for (const v of [72, 100]) { P.circ(34, v, 12.5, { fill: '#f6f6f6', c: '#a9abad', w: 1 }); P.x.beginPath(); P.x.arc(34, v, 12.5, 0.2, Math.PI - 0.2); P.x.fillStyle = '#26272a'; P.x.fill(); }
    P.box(50, 110, 21, 142, { fill: '#2b2c2f', c: '#111', w: 1 }); P.circ(60, 115, 3, { fill: '#17181a', c: N }); // the long chip
    P.box(121, 68, 18, 18, { fill: '#2b2c2f', c: N }); // USB chip
    for (const [u, v] of [[8, 54], [190, 58], [28, 246], [132, 246]]) P.circ(u, v, 5.4, { fill: '#fbfaf6', c: '#0b4f6b', w: 1 });
    for (const [u, v, a, b] of [[166, 58, 2, 3], [93, 232, 3, 2]]) { P.box(u - 2, v - 2, a * 9.5 + 2, b * 9.5 + 2, { fill: '#232427', c: N }); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) P.box(u + 1.5 + i * 9.5, v + 1.5 + j * 9.5, 4, 4, { fill: '#c9a94d', c: N }); }
    tag(x, 'ICSP', 105, 226, 6.5, 'center'); for (const [t, v] of [['TX', 98], ['RX', 112]]) { P.box(127, v - 3, 9, 6, { fill: '#f4e9b8', c: N }); tag(x, t, 122, v, 6, 'right'); } P.box(152, 95, 9, 6, { fill: '#f4e9b8', c: N }); tag(x, 'L', 149, 98, 6, 'right'); P.box(136, 212, 7, 10, { fill: '#b9f08c', c: N }); tag(x, 'ON', 140, 228, 6, 'center');
    for (const v of [137, 155]) P.circ(147, v, 8.6, { c: '#fff', w: 3.4 }); tag(x, '+', 147, 137, 11, 'center', 0, '#fff', 700); tag(x, '−', 147, 155, 11, 'center', 0, '#fff', 700); tag(x, 'Arduino', 129, 146, 11, 'center', Math.PI / 2, '#fff', 700); P.box(137, 171, 20, 38, { c: '#fff', w: 1.6, r: 9 }); tag(x, 'UNO', 147.5, 190, 12.5, 'center', Math.PI / 2, '#fff', 700);
    const strip = (u, a, b) => P.box(u - 5, a - 5, 10, b - a + 10, { fill: '#1d1e20', c: N }); strip(8, 105, 171.5); strip(8, 190.5, 238); strip(192, 70.5, 156); strip(192, 171.5, 238);
    const hole = (u, v, n) => P.box(u - 2.2, v - 2.2, 4.4, 4.4, { fill: used.includes(n) ? '#39d353' : '#5b5d61', c: N });
    for (const n in LEFT) { hole(8, LEFT[n], n); tag(x, n.replace('GND2', 'GND'), 15.5, LEFT[n] + 0.5, 6.6); } for (const n in RIGHT) { hole(192, RIGHT[n], n); if (n !== 'SDA' && n !== 'SCL') tag(x, { 0: 'RX←0', 1: 'TX→1', 3: '~3', 5: '~5', 6: '~6', 9: '~9', 10: '~10', 11: '~11', GND3: 'GND' }[n] ?? n, 184.5, RIGHT[n] + 0.5, 6.6, 'right'); }
    tag(x, 'POWER', 41, 146, 6.5, 'center', Math.PI / 2); tag(x, 'ANALOG IN', 36, 215, 6.5, 'center', Math.PI / 2); tag(x, 'DIGITAL (PWM~)', 164, 190, 6.5, 'center', Math.PI / 2);
  });
  return (n) => (n in LEFT ? at(8, LEFT[n]) : at(192, RIGHT[n]));
}

const COL = { L1: 12, L2: 22, a: 52, b: 62, c: 72, d: 82, e: 92, f: 122, g: 132, h: 142, i: 152, j: 162, R1: 192, R2: 202 };
export const boardSize = (rows, s) => [214 * s, (18 + rows * 10) * s];
/** A plug-in breadboard. Holes are named by column (a to j, or L1 L2 R1 R2 for the rails) and row from 0. on: rows (or 'a3' style halves) to show in green. mirror puts the red line on the outside right. */
export function bread(P, X, Y, { s = 1.6, rows = 30, rot = 0, on = [], mirror, body = '#d9d9d9' } = {}) {
  const H = 18 + rows * 10, live = new Set(on), at = place(P, X, Y, s, rot, 214, H, (x) => {
    P.box(0, 0, 214, H, { fill: body, c: '#b5b5b5', w: 1.2, r: 2 }); P.box(101, 0, 12, H, { fill: '#c6c6c6', c: N }); for (const q of [36, 178]) P.ln([[q, 0], [q, H]], { c: '#c2c2c2', w: 1 });
    for (const q of [0, 180]) { P.ln([[q + 5, 6], [q + 5, H - 6]], { c: mirror ? '#2b46c8' : '#e0322c', w: 1.8 }); P.ln([[q + 29, 6], [q + 29, H - 6]], { c: mirror ? '#e0322c' : '#2b46c8', w: 1.8 }); }
    for (let r = 0; r < rows; r++) for (const c in COL) { const rail = c.length > 1; if (rail && r % 6 === 5) continue; const lit = live.has(c) || live.has((c <= 'e' ? 'a' : 'f') + r) && !rail; P.box(COL[c] - 2, 14 + r * 10 - 2, 4, 4, { fill: lit ? '#2fb52f' : '#3a3a3a', c: N }); }
    for (let r = 4; r < rows; r += 5) { tag(x, String(r + 1), 43, 14 + r * 10, 6, 'center', 0, '#8d8d8d'); tag(x, String(r + 1), 171, 14 + r * 10, 6, 'center', 0, '#8d8d8d'); } for (const c in COL) if (c.length < 2) tag(x, c, COL[c], 5, 6, 'center', 0, '#8d8d8d');
  });
  return (c, r) => at(COL[c], 14 + r * 10);
}
/** Resistor with colour bands between two holes. */
export function band(P, a, b, val, s = 1.6) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = P.x; x.save(); x.translate(a[0], a[1]); x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); P.ln([[0, 0], [L, 0]], { c: '#8f8f8f', w: 1.8 * s }); const w = Math.min(24 * s, L * 0.72), q = (L - w) / 2, h = 7 * s; P.box(q, -h / 2, w, h, { fill: '#dcbf8f', c: '#9c8457', w: 0.7 * s, r: 2.4 * s });
  P.box(q, -h * 0.6, 5 * s, h * 1.2, { fill: '#dcbf8f', c: N, r: 2 * s }); P.box(q + w - 5 * s, -h * 0.6, 5 * s, h * 1.2, { fill: '#dcbf8f', c: N, r: 2 * s }); (Array.isArray(val) ? val : BANDS[val]).forEach((c, i) => P.box(q + w * [0.12, 0.32, 0.5, 0.78][i], -h * (i % 3 ? 0.5 : 0.6), w * 0.09, h * (i % 3 ? 1 : 1.2), { fill: c, c: N })); x.restore();
}
/** LED lying on its side: legs start at two holes and the lens points along dir (radians). */
export function lens(P, a, b, len, dir, c, s = 1.6, lit) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = Math.cos(dir), v = Math.sin(dir), t = [m[0] + len * u, m[1] + len * v], x = P.x; for (const p of [a, b]) P.ln([p, [p[0] + len * u, p[1] + len * v]], { c: '#8f8f8f', w: 1.7 * s });
  if (lit) { const g = x.createRadialGradient(t[0] + 10 * s * u, t[1] + 10 * s * v, 2, t[0] + 10 * s * u, t[1] + 10 * s * v, 34 * s); g.addColorStop(0, c); g.addColorStop(1, c + '00'); P.circ(t[0] + 10 * s * u, t[1] + 10 * s * v, 34 * s, { fill: g, c: N }); }
  x.save(); x.translate(t[0], t[1]); x.rotate(dir); x.globalAlpha = 0.93; P.box(0, -8.5 * s, 4 * s, 17 * s, { fill: c, c: '#0004', w: 1 }); P.box(3 * s, -7 * s, 18 * s, 14 * s, { fill: c, c: '#0005', w: 1, r: [0, 7 * s, 7 * s, 0] }); x.globalAlpha = 0.55; P.box(7 * s, -4.6 * s, 9 * s, 3 * s, { fill: '#fff', c: N, r: 1.5 * s }); x.restore();
}
export function button(P, X, Y, s = 1.6, down) { for (const q of [-9, 9]) for (const r of [-12, 12]) P.box(X + (q - 1.5) * s, Y + (r - 2) * s, 3 * s, 4 * s, { fill: '#b8b8b8', c: N }); P.box(X - 11 * s, Y - 11 * s, 22 * s, 22 * s, { fill: '#8f9194', c: '#5d5f62', w: 1.2, r: 2 * s }); P.circ(X, Y, (down ? 6 : 7) * s, { fill: down ? '#111' : '#3b3c3f', c: '#1b1b1c', w: down ? 3 : 1.2 }); }
/** Turning knob seen from its side, over three holes. */
export function knob(P, [X, Y], s = 1.6) { for (const q of [-10, 0, 10]) P.ln([[X + q * s, Y], [X + q * s, Y - 14 * s]], { c: '#a9a9a9', w: 2 * s }); P.box(X - 19 * s, Y - 48 * s, 38 * s, 38 * s, { fill: '#a7a8aa', c: '#707174', w: 1.2, r: 3 * s }); for (const [q, r] of [[-15, -44], [15, -44], [-15, -14], [15, -14]]) P.circ(X + q * s, Y + r * s, 2 * s, { fill: '#6b6c6f', c: N }); P.box(X - 11 * s, Y - 52 * s, 22 * s, 32 * s, { fill: '#58595c', c: N, r: 9 * s }); P.box(X - 8 * s, Y - 82 * s, 16 * s, 56 * s, { fill: '#1f2022', c: N, r: 7 * s }); P.box(X - 2 * s, Y - 78 * s, 3 * s, 38 * s, { fill: '#46474a', c: N, r: 1.5 * s }); }
/** Two-line LCD, 16 pins along its top edge; [X, Y] is pin 1. */
export function lcd(P, [X, Y], s = 1.6, lines = []) {
  const x = P.x, L = X - 35 * s, W = 220 * s, T = Y - 6 * s; P.box(L, T, W, 96 * s, { fill: '#1f7a33', c: '#125020', w: 1.4 }); for (let i = 0; i < 16; i++) { P.box(X + i * 10 * s - 3 * s, Y - 4 * s, 6 * s, 8 * s, { fill: '#c9b36a', c: N, r: 1.5 * s }); P.circ(X + i * 10 * s, Y, 1.6 * s, { fill: '#444', c: N }); }
  for (const [q, r] of [[8, 9], [212, 9], [8, 88], [212, 88]]) P.circ(L + q * s, T + r * s, 5 * s, { fill: '#d5d5d5', c: '#777', w: 1 }); P.box(L + 10 * s, T + 17 * s, W - 20 * s, 66 * s, { fill: '#1b1b1c', c: N, r: 3 * s }); P.box(L + 21 * s, T + 26 * s, W - 42 * s, 48 * s, { fill: '#2d2f2d', c: '#0b0b0b', w: 2 });
  const cw = 10.6 * s, x0 = L + 25.5 * s; for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { P.box(x0 + i * cw, T + (31 + r * 20) * s, cw - 1.2 * s, 17 * s, { fill: '#363936', c: N }); const ch = lines[r]?.[i]; if (ch) { x.save(); x.font = `700 ${14.5 * s}px "Courier New", Courier, monospace`; x.fillStyle = '#c8f05a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, x0 + (i + 0.45) * cw, T + (40 + r * 20) * s); x.restore(); } }
}
/** Differential pressure sensor with its pins up. Returns the tops of pins 1 to 4. */
export function gauge(P, X, Y, s = 1.6) { for (const q of [-46, 46]) { P.circ(X + q * s, Y + 32 * s, 12 * s, { fill: '#77797c', c: '#3c3d40', w: 2 }); P.circ(X + q * s, Y + 32 * s, 6 * s, { fill: '#fbfaf6', c: '#3c3d40', w: 1.5 }); } const pin = [-15, -5, 5, 15].map((q) => [X + q * s, Y - 12 * s]); for (const p of pin) P.box(p[0] - 2 * s, p[1], 4 * s, 16 * s, { fill: '#c9a23c', c: N }); P.box(X - 36 * s, Y, 72 * s, 112 * s, { fill: '#77797c', c: '#3c3d40', w: 2, r: 9 * s }); P.circ(X - 27 * s, Y + 9 * s, 3 * s, { fill: '#222', c: N }); for (const r of [18, 52]) { P.circ(X, Y + r * s, 9.5 * s, { fill: '#2a2b2d', c: '#111', w: 1.5 }); P.circ(X, Y + r * s, 4.5 * s, { fill: '#050505', c: N }); } return pin; }
/** 12 V or 5 V plug with a green screw terminal at the bottom. Returns its + and - terminals. */
export function plug(P, X, Y, s = 1.6) { P.box(X - 9 * s, Y, 18 * s, 26 * s, { fill: '#3a3b3e', c: '#1b1b1c', w: 1.2, r: 3 * s }); for (let i = 0; i < 5; i++) P.box(X - (9 + i * 1.8) * s, Y + (22 + i * 7) * s, (18 + i * 3.6) * s, 5.5 * s, { fill: '#303134', c: '#1b1b1c', w: 1, r: 1.5 * s }); P.box(X - 20 * s, Y + 56 * s, 40 * s, 34 * s, { fill: '#303134', c: '#1b1b1c', w: 1.2, r: 3 * s }); tag(P.x, '+', X - 8 * s, Y + 72 * s, 13 * s, 'center', 0, '#9a9b9e'); tag(P.x, '−', X + 8 * s, Y + 72 * s, 13 * s, 'center', 0, '#9a9b9e'); P.box(X - 15 * s, Y + 90 * s, 30 * s, 17 * s, { fill: '#1fae54', c: '#0e6b31', w: 1.2 }); for (const q of [-7.5, 7.5]) { P.circ(X + q * s, Y + 97 * s, 5 * s, { fill: '#dedede', c: '#777', w: 1 }); P.ln([[X + (q - 3) * s, Y + 97 * s], [X + (q + 3) * s, Y + 97 * s]], { c: '#777', w: 1.4 }); P.ln([[X + q * s, Y + 94 * s], [X + q * s, Y + 100 * s]], { c: '#777', w: 1.4 }); } return [[X - 7.5 * s, Y + 107 * s], [X + 7.5 * s, Y + 107 * s]]; }
/** Gearmotor with encoder. rot 0: shaft left, leads right. rot -90 or 90 turn it. Returns the ends of its six leads. */
export const LEADS = ['white', 'blue', 'green', 'yellow', 'black', 'red'];
export function motor(P, X, Y, { s = 1.6, rot = 0 } = {}) {
  const at = place(P, X, Y, s, rot, 122, 64, () => { P.box(0, 28, 20, 8, { fill: '#9a9b9e', c: '#555', w: 1 }); P.box(14, 2, 90, 60, { fill: '#6d6f72', c: '#333', w: 1.6, r: 8 }); P.box(38, 42, 64, 17, { fill: '#7f8184', c: N, r: 4 }); for (const v of [3, 24, 38, 56]) P.box(29, v, 3, 7, { fill: '#1b1b1c', c: N }); P.box(96, 1, 9, 62, { fill: '#ffee1a', c: '#b3a400', w: 1 }); P.box(105, 18, 9, 28, { fill: '#161617', c: N }); P.box(105, 4, 7, 12, { fill: '#ececec', c: '#aaa', w: 1 }); });
  return LEADS.map((c, i) => ({ c, from: at(112, 6 + i * 2.2 + (i > 3 ? 12 : 0)) }));
}
/** TO-220 transistor lying on the board, legs to the right. Returns its three legs, 1 at the bottom of the picture. */
export function fet(P, X, Y, s = 1.6) { P.box(X, Y, 18 * s, 34 * s, { fill: '#c4c6c9', c: '#7d7f82', w: 1.2 }); P.circ(X + 8 * s, Y + 17 * s, 5 * s, { fill: '#fbfaf6', c: '#7d7f82', w: 1.2 }); P.box(X + 17 * s, Y, 27 * s, 34 * s, { fill: '#232426', c: '#000', w: 1.2 }); return [27, 17, 7].map((q) => { P.box(X + 44 * s, Y + (q - 1.3) * s, 16 * s, 2.6 * s, { fill: '#b9bbbe', c: N }); return [X + 60 * s, Y + q * s]; }); }
export function bead(P, a, b, len, s = 1.6) { const X = (a[0] + b[0]) / 2 - len, Y = (a[1] + b[1]) / 2; P.ln([a, [X, a[1]], [X, b[1]], b], { c: '#8f8f8f', w: 1.8 * s }); P.circ(X - 2 * s, Y, 8.5 * s, { fill: '#4b4c4f', c: '#262628', w: 1.4 }); }
/** DHT11 module. Returns +, OUT, -. */
export function dht11(P, X, Y, s = 1.6) { P.box(X, Y + 60 * s, 56 * s, 50 * s, { fill: '#17181a', c: N, r: 2 }); P.box(X, Y, 56 * s, 72 * s, { fill: '#2d93d6', c: '#1a6296', w: 1.4, r: 3 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) P.box(X + (6 + i * 9.4) * s, Y + (5 + j * 9.4) * s, 6.4 * s, 6.4 * s, { fill: '#1f78b4', c: N, r: 1 }); P.circ(X + 28 * s, Y + 85 * s, 7 * s, { fill: '#f4f4f4', c: '#888', w: 1.5 }); tag(P.x, '+', X + 14 * s, Y + 100 * s, 9 * s, 'center'); tag(P.x, 'OUT', X + 28 * s, Y + 100 * s, 7 * s, 'center'); tag(P.x, '−', X + 42 * s, Y + 100 * s, 9 * s, 'center'); return [14, 28, 42].map((q) => { P.box(X + (q - 1.6) * s, Y + 106 * s, 3.2 * s, 24 * s, { fill: '#c9b36a', c: N }); return [X + q * s, Y + 130 * s]; }); }
/** LIDAR-Lite with its lead on the left. Returns six lead ends, top to bottom. */
export function lite(P, X, Y, s = 1.6) { for (const [q, r] of [[-7, 24], [74, 24], [-7, 112], [74, 112]]) { P.circ(X + q * s, Y + r * s, 8 * s, { fill: '#2a2b2d', c: '#111', w: 1.4 }); P.circ(X + q * s, Y + r * s, 3.6 * s, { fill: '#fbfaf6', c: N }); } P.box(X, Y, 66 * s, 136 * s, { fill: '#2a2b2d', c: '#0b0b0b', w: 1.6, r: 2 }); for (const r of [28, 106]) { P.circ(X + 33 * s, Y + r * s, 25 * s, { fill: '#151516', c: '#4a4b4e', w: 2.5 }); P.circ(X + 33 * s, Y + r * s, 19 * s, { fill: '#060607', c: '#2d2e30', w: 2 }); P.circ(X + 26 * s, Y + (r - 7) * s, 4 * s, { fill: '#3a3c44', c: N }); } P.circ(X + 33 * s, Y + 67 * s, 2.4 * s, { fill: '#777', c: N }); return [50, 57, 64, 71, 78, 85].map((r) => { P.ln([[X - 14 * s, Y + r * s], [X, Y + r * s]], { c: '#444', w: 1.4 * s }); return [X - 14 * s, Y + r * s]; }); }
/** Light blue block arrow used for airflow. */
export const flow = (P, X, Y, L = 110, t = 16, c = '#b7dde8') => P.ln([[X, Y - t / 2], [X + L - t, Y - t / 2], [X + L - t, Y - t * 1.05], [X + L, Y], [X + L - t, Y + t * 1.05], [X + L - t, Y + t / 2], [X, Y + t / 2]], { fill: c, w: 2, close: true });
/** Photogate, clock or switch label in a schematic: open terminal with its name. */
export const term = (P, X, Y, t, o = {}) => { P.dot(X, Y, true); P.txt(t, X + (o.dx ?? 0), Y + (o.dy ?? -20), { al: o.al ?? 'center', s: o.s ?? 28 }); };
/** Bulb drawn with a coil, as in the A2 handout. */
export function coil(P, X, Y, r = 46, on = true) { P.circ(X, Y, r, { fill: on ? '#fff3b8' : '#fff', w: 3.5 }); const p = [[X, Y - r]]; for (let i = 0; i <= 60; i++) { const t = i / 60; p.push([X + 13 * Math.sin(t * Math.PI * 6), Y - r * 0.62 + r * 1.24 * t + 9 * (1 - Math.cos(t * Math.PI * 6)) * 0.5 * (t < 0.95 ? 1 : 0)]); } p.push([X, Y + r]); P.ln(p, { w: 3 }); }

/** The lab's Tektronix screen: record bar, cursor read-out, scale boxes and a measurement table around an 10 x 8 grid. */
export function tek(P, X, Y, W, H, o) {
  const x = P.x, C1 = '#ffe93b', C2 = '#3fd4e8', g = { x: X + 14, y: Y + 44, w: W - 28, h: H - (o.rows ? 196 : 104) }, dx = g.w / 10, dy = g.h / 8, t = (s, u, v, c = '#e9edf2', z = 22, al = 'left', b) => P.txt(s, u, v, { s: z, c, al, b });
  P.box(X, Y, W, H, { fill: '#0a0c10', c: '#2c3036', r: 8 }); t('Tek', X + 18, Y + 30, '#8ec4f0', 24, 'left', true); P.box(X + 70, Y + 9, 58, 26, { fill: '#2f8f3c', c: N, r: 4 }); t('Run', X + 99, Y + 30, '#fff', 20, 'center', true); const m = X + W / 2; P.box(m - 230, Y + 18, 460, 8, { fill: '#5b626c', c: N }); P.box(m - 60, Y + 12, 120, 20, { c: '#d7dbe0', w: 2 }); t(o.state ?? 'Trig’d', X + W - 18, Y + 30, '#7fe08a', 22, 'right', true);
  P.box(g.x, g.y, g.w, g.h, { fill: '#000', c: '#59616b', w: 2 }); for (let i = 1; i < 10; i++) P.ln([[g.x + i * dx, g.y], [g.x + i * dx, g.y + g.h]], { c: i === 5 ? '#59616b' : '#252a30', w: 1.6 }); for (let i = 1; i < 8; i++) P.ln([[g.x, g.y + i * dy], [g.x + g.w, g.y + i * dy]], { c: i === 4 ? '#59616b' : '#252a30', w: 1.6 });
  P.ln([[m - 11, g.y - 2], [m + 11, g.y - 2], [m, g.y + 16]], { fill: '#ff9d2e', c: N, close: true }); x.save(); x.beginPath(); x.rect(g.x, g.y, g.w, g.h); x.clip();
  for (const q of o.traces) P.curve((u) => [g.x + u * dx, g.y + g.h / 2 - q.f(u) * dy], 0, 10, q.n ?? o.n ?? 400, { c: q.c ?? C1, w: 4.5 }); (o.cursors ?? []).forEach((u, i) => P.ln([[g.x + u * dx, g.y], [g.x + u * dx, g.y + g.h]], { c: '#ffe93b', w: 2, dash: i ? [10, 7] : undefined })); x.restore();
  (o.cursors ?? []).forEach((u, i) => { P.ln([[g.x + u * dx - 13, g.y], [g.x + u * dx + 13, g.y], [g.x + u * dx + 13, g.y + 22], [g.x + u * dx, g.y + 32], [g.x + u * dx - 13, g.y + 22]], { fill: '#ff9d2e', c: N, close: true }); t('ab'[i], g.x + u * dx, g.y + 21, '#000', 21, 'center', true); });
  (o.zero ?? o.traces.map(() => 0)).forEach((z, i) => { const v = g.y + g.h / 2 - z * dy + (i ? 14 : 0), c = i ? C2 : C1; P.ln([[g.x, v - 11], [g.x + 18, v - 11], [g.x + 28, v], [g.x + 18, v + 11], [g.x, v + 11]], { fill: c, c: N, close: true }); t(String(i + 1), g.x + 11, v + 7, '#000', 19, 'center', true); });
  if (o.read) { const n = o.read.length, bw = o.readW ?? 316, bx = o.readX ?? g.x + g.w - bw - 12, by = g.y + 12; P.box(bx, by, bw, n * 27 + 12, { fill: '#0a0c10', c: '#8b939d', w: 1.6 }); o.read.forEach((r, i) => { t(r[0], bx + 12, by + 28 + i * 27, '#ff9d2e', 21, 'left', true); t(r[1], bx + bw * 0.56, by + 28 + i * 27, '#e9edf2', 21, 'right'); if (r[2]) t(r[2], bx + bw - 12, by + 28 + i * 27, '#e9edf2', 21, 'right'); }); }
  const by = g.y + g.h + 8; let u = g.x; (o.ch ?? []).forEach((q, i) => { P.box(u, by, 30, 38, { fill: i ? C2 : C1, c: N, r: 3 }); t(String(i + 1), u + 15, by + 28, '#000', 23, 'center', true); t(q, u + 40, by + 28, i ? C2 : C1, 22); u += 190; }); if (o.time) { P.box(m - 74, by, 222, 38, { c: '#59616b', w: 1.6, r: 3 }); t(o.time, m + 37, by + 28, '#e9edf2', 22, 'center'); } if (o.trig) { P.box(g.x + g.w - 250, by, 250, 38, { c: '#59616b', w: 1.6, r: 3 }); t(o.trig, g.x + g.w - 125, by + 28, C1, 22, 'center'); }
  if (o.rows) { const ty = by + 66; (o.head ?? ['', 'Value']).forEach((h, i) => i && t(h, g.x + 250 + i * 132, ty, '#aab2bc', 20, 'right')); o.rows.forEach((r, i) => { r.forEach((q, j) => t(q, j ? g.x + 250 + j * 132 : g.x + 14, ty + 27 + i * 26, i ? C2 : C1, 21, j ? 'right' : 'left')); }); }
}

/** The orange handheld meter. Returns its three sockets: 10 A, COM, and volts / ohms / mA. */
export function meter(P, X, Y, read, dial, s = 1) {
  P.box(X, Y, 170 * s, 258 * s, { fill: '#f2871d', c: '#8f4a08', w: 3, r: 18 * s }); P.box(X + 12 * s, Y + 12 * s, 146 * s, 234 * s, { fill: '#26272a', c: N, r: 12 * s }); P.box(X + 24 * s, Y + 24 * s, 122 * s, 54 * s, { fill: '#cbd5bd', c: '#6b7462', w: 2, r: 4 }); P.txt(read, X + 138 * s, Y + 63 * s, { al: 'right', s: 32 * s, b: true });
  P.circ(X + 85 * s, Y + 146 * s, 38 * s, { fill: '#46484c', c: '#111', w: 2 }); P.ln([[X + 85 * s, Y + 146 * s], [X + 85 * s, Y + 112 * s]], { c: '#fff', w: 5 * s }); P.txt(dial, X + 85 * s, Y + 102 * s, { al: 'center', s: 22 * s, c: '#fff', b: true });
  return [36, 85, 134].map((q, i) => { P.txt(['10A', 'COM', 'VΩmA'][i], X + q * s, Y + 242 * s, { al: 'center', s: 15 * s, c: '#fff' }); P.circ(X + q * s, Y + 212 * s, 12 * s, { fill: '#0b0b0b', c: ['#e2322c', '#9a9b9e', '#e2322c'][i], w: 4 * s }); return [X + q * s, Y + 212 * s]; });
}
