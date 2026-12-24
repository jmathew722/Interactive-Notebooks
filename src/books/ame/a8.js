import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, BLUE, ORANGE } from './figs.js';
import { typeK, lidarFig } from './drawings.js';
import { tek } from './parts.js';
import { dhtFig, liteFig } from './wiring.js';
import { G, bounce } from './model.js';
const BITS = '0011010100', serial = { h: 520, draw(P) { // the Matlab-style figure of the handout
  const x0 = 110, x1 = 1130, X = (t) => x0 + (t + 2) * (x1 - x0) / 104, sq = (f, y0, c) => { const p = []; for (let t = 0; t <= 100; t += 0.25) p.push([X(t), y0 - 90 * f(t)]); P.ln(p, { c, w: 4 }); }; P.box(x0, 10, x1 - x0, 410, { fill: '#fff', w: 2.5 }); for (let i = 0; i <= 10; i++) { for (const [a, b] of [[420, 409], [10, 21]]) P.ln([[X(i * 10), a], [X(i * 10), b]], { w: 2.5 }); P.txt(String(i * 10), X(i * 10), 452, { al: 'center', s: 27 }); if (i < 10) { P.txt(BITS[i], X(i * 10 + 5), 244, { al: 'center', b: true, s: 34 }); if (i) P.ln([[X(i * 10), 60], [X(i * 10), 400]], { c: '#9a9a9a', w: 1.8, dash: [5, 7] }); } }
  sq((t) => (t % 10 < 5 && t < 100 ? 1 : 0), 180, INK); sq((t) => +BITS[Math.min(9, Math.floor(t / 10))], 390, '#0000e0'); for (const [y, t, c] of [[180, 'Clock Signal', INK], [390, 'Data Signal', '#0000e0']]) { P.txt(t, X(50), y - 112, { al: 'center', b: true, s: 30, c, bg: '#fff' }); P.txt('3V', x0 - 12, y - 80, { al: 'right', s: 27 }); P.txt('0V', x0 - 12, y + 9, { al: 'right', s: 27 }); } P.txt('time (µs)', X(50), 500, { al: 'center', s: 30 });
} };
const H = { id: 'h', label: 'Drop height', type: 'slider', min: 0.4, max: 1.2, step: 0.05, value: 0.8, fmt: (v) => v.toFixed(2) + ' m' }, Eb = { id: 'e', label: 'Bounciness', type: 'slider', min: 0.5, max: 0.9, step: 0.01, value: 0.78, fmt: (v) => v.toFixed(2) }, Ns = { id: 'n', label: 'Sensor noise', type: 'slider', min: 0, max: 2.5, step: 0.1, value: 1, fmt: (v) => v.toFixed(1) + ' cm' };
const T0 = 0.6, run = (v) => { const n = noise(77), p = []; for (let t = 0; t < 4; t += 1 / 75) p.push([t, bounce(v.h, v.e, t, T0) + n() * v.n / 100]); return p; };
export function one(v) { const p = run(v), a = T0 + Math.sqrt(2 * v.h / G), d = 2 * v.e * Math.sqrt(2 * G * v.h) / G, q = p.filter((k) => k[0] > a + 0.02 && k[0] < a + d - 0.02).map((k) => [k[0] - a, k[1]]), f = polyfit(q, 2); return { q, f, d, g: -2 * f.c[2], dg: 2 * f.ci[2] }; }
const bits = '00110100';
export const lessons = (open) => [open, { id: 'a8-r1', title: 'Part I: Humidity and temperature', pages: [[
  ['p', 'An analog sensor gives a voltage that you must calibrate and digitize. A digital sensor does that itself and sends you the number as a string of pulses.'],
  ['fig', { ...serial, cap: '**Manual Fig. 1.** A serial packet. Each rising edge of the clock starts a new bit. This one reads 0011010100.' }],
  ['table', { head: ['Type', 'Clock', 'In this lab'], w: [1.2, 1.7, 1.6], rows: [['Asynchronous', 'inside each device, no extra wire', 'DHT11 (Part I)'], ['Synchronous (I²C)', 'shared on the SCL wire, data on SDA', 'MCP9600 and LIDAR (Parts II, III)']] }],
  ['fig', { ...dhtFig, cap: '**Manual Fig. 2.** DHT11 wiring. The UNO’s SCL and SDA pins are used later. Keep the breadboard’s own power **off**.' }],
], [
  ['h', 'Condensed procedure'],
  ['steps', ['Wire the DHT11 to 5 V, GND and pin 2. Check the 5 V rail.', 'Sketch > Include Library > Add ZIP: add DHT.zip. “Already exists” is fine.', 'Upload the DHT11 example. Open the Serial Monitor at 9600 baud.', 'Cup your hand around the sensor for a minute and watch both numbers rise.', 'Put scope CH1 on the data line. Settings: AC coupling, 2 V and 200 µs per division, edge trigger, rising, about 1 V.', '**Show the TA** the pulse train, which repeats about every 3 s. Then press Default Setup.']],
  ['fig', { h: 480, draw(P, W) { const seg = []; let t = 0.3; const add = (d, l) => { seg.push([t, l]); t += d; seg.push([t, l]); }; add(0.4, 1); add(0.4, 0); add(0.4, 1); for (const b of bits + bits) { add(0.25, 0); add(b === '1' ? 0.35 : 0.13, 1); } add(0.25, 0); add(9, 1); tek(P, 60, 0, W - 120, 470, { n: 1600, traces: [{ f: (q) => { let l = 1; for (let i = 0; i < seg.length; i += 2) if (q >= seg[i][0] && q < seg[i + 1][0]) l = seg[i][1]; return l ? 1.1 : -1.4; } }], zero: [-1.4], ch: ['2.00 V'], time: '200 µs / div', trig: '1  ↓  2.00 V' }); }, cap: '**Expected scope view** (sketch of the start of a packet, not a capture). A short high pulse is a 0 and a long one is a 1.' }],
  ['note', 'expect', 'Room values first, then a slow climb over a minute. The datasheet quotes about ±2 °C and ±5% humidity, so do not expect it to match a good thermometer. A full packet is 40 bits: humidity, temperature and a check sum.'],
]] }, { id: 'a8-r2', title: 'Part II: Thermocouple', pages: [[
  ['p', 'Join two different metals and warm the joint. A small voltage appears between the cool ends. This is the Seebeck effect, and it works over a very wide range of temperature.'],
  ['fig', { ...typeK, cap: '**Manual Fig. 3.** A type K thermocouple and its amplifier chip.' }],
  ['eq', '\\Delta V_1 = -S_1\\,(T_{hot} - T_{cold})', '(1)'],
  ['eq', '\\Delta V_2 = -S_2\\,(T_{hot} - T_{cold})', '(2)'],
  ['eq', 'V_{out} = (S_2 - S_1)(T_{hot} - T_{cold})', '(3)', 'alumel $S_1 = -17.3$ µV/°C, chromel $S_2 = 21.7$ µV/°C'],
  ['eq', 'T_{hot} = T_{cold} + \\frac{V_{out}}{40\\ \\mu\\mathrm{V}/^{\\circ}\\mathrm{C}}', '(4)'],
  ['note', 'check', 'The two values given add up to 39.0 µV/°C, and equation (4) rounds that to 40. For a 25 °C difference the rounding is worth about 0.6 °C. The MCP9600 does its own calculation, so your printed values are not affected.'],
], [
  ['h', 'Condensed procedure'],
  ['steps', ['From SparkFun’s page for part 16294, download the MCP9600 library and add it to the IDE.', 'Wire four leads: GND to GND, 3V3 to **3.3 V**, SCL to SCL, SDA to SDA. Sketch and label them.', 'Open Example1_BasicReadings, choose the port and upload. Set the Serial Monitor to **115200** baud and press reset.', 'Hold the tip in your hand. Is the value sensible?', 'Compare room temperature with the mercury thermometer. Then measure ice water.', '**Show the TA.** Unplug the board but leave the thermocouple in it.']],
  ['table', { cap: '**Deliverable 1.** Accuracy check. Fill in your readings.', head: ['Condition', 'MCP9600', 'Standard', 'Expected'], w: [1.4, 1, 1.4, 1.5], rows: [['Room air', '', 'mercury thermometer', 'within 1 or 2 °C'], ['Ice water', '', '0 °C', '0 to 2 °C'], ['Tip in hand', '', 'none', '30 to 36 °C']] }],
  ['ctl', [{ id: 'dT', label: 'Tip temperature', type: 'slider', min: 0, max: 200, step: 1, value: 34, fmt: (v) => v + ' °C' }]],
  ['p', (v) => `With the cold junction at 22 °C, the wires make about **${(0.039 * (v.dT - 22)).toFixed(2).replace('-', '−')} mV**. That is far too small for the Arduino, whose steps are 4.9 mV. Hence the amplifier.`],
  ['note', 'expect', 'Ice water should read close to 0 °C if you stir it and keep the tip off the ice and the glass.'],
]] }, { id: 'a8-r3', title: 'Part III: LIDAR and a bouncing ball', pages: [[
  ['p', 'A LIDAR times a flash of infrared light out and back. Cars use it to see. Here it hangs over the bench edge and watches a ball bounce, 75 times a second.'],
  ['fig', { ...lidarFig, cap: '**Manual Fig. 4.** Left: the echo time gives distance. Right: the sensor measures $r$ down to the top of the ball.' }],
  ['eq2', ['r = \\frac{c\\,\\Delta t}{2}'], ['h(t) = h_0 - D - r(t)'], 'distance from the echo time, with $c = 2.99\\times 10^{8}$ m/s; then the height of the bottom of the ball'],
  ['p', 'Light covers 1 m and back in only 6.7 ns.'],
  ['fig', { ...liteFig, cap: '**Manual Fig. 5.** LIDAR wiring, redrawn.' }],
], [
  ['note', 'caution', 'Do not look into the LIDAR. Its laser is infrared: you cannot see it, but it can still harm your eyes.'],
  ['h', 'Condensed procedure'],
  ['steps', ['Clamp the sensor pointing down over the bench edge.', 'Add the LIDAR-Lite v3 library (SparkFun part 14032) and open the course’s data acquisition code.', 'Wire Fig. 5. Use the breadboard’s 5 V supply and join the grounds. Sketch and label it.', 'Upload. Serial Monitor at 9600. Each reset records 8 s at about 75 Hz: time in ms, distance in cm.', 'Check a distance with a tape measure. Record $h_0$ and the ball’s diameter $D$.', 'Hold the ball under the sensor, air hole up. Partner presses reset. When data appears, pull both hands away sideways.', 'If it bounces off to the side, clear and try again.', 'Copy the newest run into a .txt file and plot it for the TA: a row of parabolas. Email it to both partners.', 'Take the circuit apart, delete the library download and return the ball.']],
  ['p', '**Appendix A, another way to save.** Open PuTTY, choose Serial, type the COM port, 9600 baud. Under Logging pick “Printable output” and a file name, then Open.'],
]] }, { id: 'a8-r4', title: 'Results: height and gravity', pages: [[
  ['plot', { h: 600, spec: (v) => ({ x: { min: 0, max: 4, step: 0.5, label: 'time, $t$ (s)' }, y: { min: 0, max: 1.4, step: 0.2, label: 'height, $h$ (m)' }, solo: true, series: [{ name: 'simulated LIDAR data', c: BLUE, pts: run(v), w: 3.5 }] }), cap: '**Deliverable 2.** Height of a bouncing ball. It hangs still, falls, then makes smaller and smaller parabolas.' }],
  ['ctl', [H, Eb, Ns]],
  ['table', { cap: 'What each bounce does, with no noise.', head: ['Bounce', 'Peak height', 'Time in the air'], rows: (v) => [1, 2, 3].map((k) => { const h = v.h * v.e ** (2 * k); return [String(k), (h * 100).toFixed(0) + ' cm', (2 * Math.sqrt(2 * h / G)).toFixed(2) + ' s']; }) }],
  ['note', 'why', 'Each bounce keeps the same share of speed, so height falls by that share squared. Bounciness 0.78 keeps 61% of the height.'],
], [
  ['plot', { h: 560, spec: (v) => { const o = one(v), top = Math.max(...o.q.map((p) => p[1])); return { x: { min: 0, max: Math.ceil(o.d * 10) / 10, step: 0.1, label: 'time since the first bounce (s)' }, y: { min: 0, max: Math.ceil(top * 1.3 * 10) / 10, step: top > 0.5 ? 0.2 : 0.1, label: 'height, $h$ (m)' }, series: [{ name: 'simulated data', kind: 'dot', c: BLUE, pts: o.q }, { name: 'quadratic fit', c: ORANGE, f: o.f.f, to: Math.min(o.d, Math.ceil(o.d * 10) / 10) }] }; }, cap: (v) => { const o = one(v); return `**Deliverable 3.** One parabola with a quadratic fit: g = ${o.g.toFixed(2)} ± ${Math.max(0.01, o.dg).toFixed(2)} m/s².`; } }],
  ['eq', 'h(t) = h_1 + v_1 t - \\frac{1}{2}\\,g\\,t^{2} \\qquad\\Rightarrow\\qquad g = -2\\,p_1'],
  ['note', 'expect', 'A value near 9.8 m/s², often closer than A1. There is no ramp angle to get wrong and no rolling, and one bounce gives dozens of points. Air drag and the sensor’s ±2.5 cm accuracy are the main limits. A steady offset does not matter, since only the curve’s bend counts.'],
  ['check', ['Table of temperatures against the two standards.', 'Plot of $h$ against $t$ for the whole run.', 'One cropped parabola: points for data, smooth line for the fit, $g$ in the caption.', 'Which gave the better $g$, this or Galileo’s ramp? Include the equation for one bounce.']],
  ['p', '**Equipment.** Arduino UNO, breadboard, jumper wires, BNC cable with minigrabbers, DHT11, MCP9600 board, 1/16 inch type K thermocouple, LIDAR-Lite v3, stand and 3-finger clamp, tape measure, ball, DMM, thermometer, ice water.'],
]] }];

