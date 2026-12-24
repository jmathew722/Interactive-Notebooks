import { INK, SOFT, BLUE, ORANGE, GREEN, RED, TEAL, GREY, TAN } from './figs.js';
import { pulse, map, fourbar, D2R } from './model.js';
const ds = { id: 'ds', label: 'Servo angle', type: 'slider', min: 45, max: 135, step: 1, value: 110, fmt: (v) => v + '°' }, joy = { id: 'j', label: 'Joystick', type: 'slider', min: 0, max: 1023, step: 1, value: 512, fmt: (v) => String(v) };
const HOME = 512, SMIN = 50, SHOME = 90;
const frame = (tilt) => ({ h: tilt ? 430 : 560, live: true, draw(P, W, h, v) {
  const ds = tilt ? 66 : v.ds, s = (ds - 90) * D2R, e = (fourbar(ds) || 0) * D2R, x = P.x; x.save(); if (tilt) { x.translate(190, 90); x.rotate(0.2); x.translate(-130, -110); }
  P.box(130, 180, 760, 14, { fill: '#e6dfc6' }); P.box(620, 180, 270, 14, { fill: '#c9bd92' }); P.box(140, 196, 170, 80, { fill: '#b9bcc2', r: 10 }); P.txt('servo', 162, 248, { s: 28 }); P.box(140, 148, 130, 32, { fill: '#48a9e6' }); P.txt('IMU', 205, 174, { al: 'center', s: 26, b: true }); P.circ(390, 226, 30, { fill: '#3a6fc0' }); P.circ(390, 226, 11, { fill: INK }); if (!tilt) P.txt('bushing at c.g.', 432, 240, { s: 28 });
  const ax = 280, ay = 236, L = 118, tx = ax + L * Math.sin(s), ty = ay - L * Math.cos(s); const hx = 900, hy = 187, hl = 110, bx = hx + hl * Math.sin(e), by = hy - hl * Math.cos(e) * 0.98; P.ln([[tx, ty], [bx, by]], { w: 5 }); P.ln([[ax, ay], [tx, ty]], { w: 16, c: '#8b9099' }); P.circ(ax, ay, 14, { fill: '#fff' }); P.circ(tx, ty, 7, { fill: '#fff' }); P.ln([[ax, ay - 20], [ax, ay - 160]], { dash: [9, 8], w: 2.5, c: SOFT }); P.txt('$\\delta_s', ax + (s >= 0 ? 14 : -52), ay - 146, { s: 34 });
  P.ln([[hx, hy], [bx, by]], { w: 10, c: '#8b9099' }); P.ln([[hx, hy], [hx + 170 * Math.cos(e), hy + 170 * Math.sin(e)]], { w: 16, c: '#a8996a' }); P.circ(hx, hy, 8, { fill: '#fff' }); P.circ(bx, by, 7, { fill: '#fff' }); P.ln([[hx + 12, hy], [hx + 200, hy]], { dash: [9, 8], w: 2.5, c: SOFT }); P.txt('$\\delta_e', hx + 200, hy + (e > 0 ? 44 : -16), { s: 34 }); if (!tilt) { P.txt('push rod', 600, 92, { al: 'center', s: 29 }); P.txt('elevator flap', 990, 300, { al: 'center', s: 29 }); } x.restore();
  if (tilt) { for (const y of [120, 190, 260]) P.arr(20, y, 120, y, { w: 6, c: BLUE }); P.txt('airflow', 20, 90, { s: 30, b: true }); P.ln([[600, 255], [910, 255]], { dash: [12, 9], w: 3 }); P.circ(616, 255, 180, { a0: 0, a1: 0.2, w: 3 }); P.txt('$\\theta', 818, 291, { s: 34 }); return; }
  P.box(130, 390, 470, 90, { fill: '#e6dfc6' }); P.box(146, 402, 130, 66, { fill: '#48a9e6' }); P.txt('IMU', 211, 446, { al: 'center', s: 26, b: true }); P.box(600, 330, 190, 210, { fill: '#c9bd92' }); P.box(800, 330, 110, 210, { fill: '#b5a878' }); P.txt('tail', 695, 446, { al: 'center', s: 28 }); P.txt('flap', 855, 446, { al: 'center', s: 28 }); P.ln([[300, 496], [840, 496]], { w: 5 }); P.ln([[390, 350], [390, 530]], { dash: [12, 9], w: 3 }); P.txt('pitch axis', 390, 340, { al: 'center', s: 27 }); P.txt('From above', 960, 446, { s: 29, b: true });
} });
const J = (v) => map(v.j, 0, HOME, SMIN, SHOME);
export const lessons = (open) => [open, { id: 'a11-r1', title: 'Parts I and II: Stick and signal', pages: [[
  ['p', 'Build a small fly-by-wire aircraft. A joystick tells an Arduino what the pilot wants, a servo moves the tail flap, and a motion sensor reports the pitch. There is no memo: the TA scores each part as it works.'],
  ['fig', { ...frame(false), cap: '**Manual Fig. 1.** Side and top views. The airframe tips about a bushing at its center of gravity. Move the servo below.' }],
  ['ctl', [ds]],
  ['h', 'Part I: Joystick'],
  ['table', { head: ['Joystick wire', 'Goes to'], rows: [['blue', '+5 V'], ['yellow', 'GND'], ['green', 'A0']] }],
  ['steps', ['Power the breadboard rails from the Arduino. Check 5 V.', 'Measure resistance between the joystick’s wires. The outer pair stays fixed and the middle one changes as you move the stick.', 'Wire it, put A0 into the template and upload.', 'Record the joystick’s **minimum, home and maximum** values. **Show the TA.** Leave it connected.']],
], [
  ['h', 'Part II: Servo signal'],
  ['p', 'A servo reads the **length** of a pulse. Arduino’s Servo library sends one pulse every 20 ms, from 544 µs for 0° to 2400 µs for 180°.'],
  ['fig', { h: 440, live: true, draw(P, W, h, v) { const q = pulse(v.ds) / 1000; P.scope(40, 0, W - 80, 410, { n: 1600, traces: [{ c: '#f2d13a', f: (t) => { const ms = t * 5 - 2; return ((ms % 20) + 20) % 20 < q ? 2.4 : -1.4; } }], cursors: [0.4, 0.4 + 4], notes: [['period 20.0 ms', 4.6, 7.3, '#ff9a4a', 'left'], [`pulse width ${(q * 1000).toFixed(0)} µs`, 0.4, 7.3, '#f2d13a'], ['5 ms per division', 9.7, 7.3, '#e8edf2', 'right']] }); }, cap: '**Expected scope view** for the servo angle set on the left (drawn from the library’s numbers, not a capture).' }],
  ['steps', ['Put 90 into the Servo Example and upload.', 'Scope CH1 to pin 9, black clip to ground. Press Autoset.', 'Cursors: measure the period from rising edge to rising edge.', 'Zoom in and measure the pulse width. Change 90 to 45 and measure again. **Show the TA**, then Default Setup.']],
  ['table', { cap: 'Expected pulses.', head: ['Servo angle', 'Width', 'Period', 'Share of time on'], rows: [45, 90, 135].map((a) => [`${a}°`, pulse(a).toFixed(0) + ' µs', '20 ms', (pulse(a) / 200).toFixed(1) + '%']) }],
  ['note', 'expect', 'Going from 90° to 45° shortens the pulse by about 0.46 ms. The period does not change.'],
]] }, { id: 'a11-r2', title: 'Parts III and IV: Moving the flap', pages: [[
  ['h', 'Part III: Servo and four-bar linkage'],
  ['table', { head: ['Servo wire', 'Goes to'], rows: [['brown', 'GND'], ['red', '+5 V'], ['orange', 'pin 9']] }],
  ['steps', ['Slide the 6 mm shaft through both bearings with the blue bushing between them. Fit the collars and tighten gently (2.5 mm key).', 'Wire the servo. Check every joint: servo, arm, push rod, flap.', 'Try angles between 45 and 135. Record the servo angle for **home** (flap level) and for the **maximum** and **minimum**, where the rod starts to bend or the linkage runs out. **Show the TA.**']],
  ['plot', { h: 560, tag: 'EXPECTED · example linkage, not yours', spec: (v) => ({ x: { min: 45, max: 135, step: 15, label: 'servo angle, $\\delta_s$ (degrees)' }, y: { min: -45, max: 45, step: 15, label: 'flap angle, $\\delta_e$ (degrees)' }, legend: 'tl', series: [{ name: 'four-bar linkage', c: BLUE, f: fourbar }, { name: 'if it were 1 to 1', c: SOFT, dash: [10, 10], w: 3, f: (a) => a - 90 }, { name: 'your setting', kind: 'dot', c: ORANGE, pts: [[v.ds, fourbar(v.ds)]] }] }), cap: 'The flap turns less than the servo because its arm is longer. Arm 2 cm and horn 2.6 cm, chosen for illustration.' }],
  ['ctl', [ds]],
], [
  ['h', 'Part IV: Design challenge 1'],
  ['p', 'Join the two programs so the stick moves the flap finely, and letting go returns it to level.'],
  ['eq', '\\delta_s = \\delta_{home} + \\frac{J - J_{home}}{J_{min} - J_{home}}\\,(\\delta_{min} - \\delta_{home})', '', 'what map(joy, joyMin, joyHome, servoMin, servoHome) works out: $J$ is the joystick value and $\\delta_s$ the servo angle'],
  ['ctl', [joy]],
  ['plot', { h: 560, tag: 'EXAMPLE · stick home 512, servo 50° to 90°', spec: (v) => ({ x: { min: 0, max: 1023, step: 256, label: 'joystick value (0 to 1023)' }, y: { min: 40, max: 140, step: 10, label: 'servo angle, $\\delta_s$ (degrees)' }, legend: 'tl', series: [{ name: 'map() output', c: BLUE, f: (q) => map(q, 0, HOME, SMIN, SHOME) }, { name: 'stick now', kind: 'dot', c: ORANGE, pts: [[v.j, J(v)]] }], vlines: [{ x: HOME, t: 'home', at: 0.9 }] }), cap: (v) => `Stick at ${v.j} gives a servo angle of ${J(v)}°.` }],
  ['note', 'tip', 'map() works in whole numbers and does not stop at its end points. Past home it simply carries on. Add constrain() so the servo can never go beyond the limits you recorded in Part III.'],
  ['note', 'expect', 'Whole degrees out means one servo step for about every 13 joystick counts here. The flap should sit still when you let go. If it trembles, average a few readings.'],
]] }, { id: 'a11-r3', title: 'Parts V and VI: Pitch and flight', pages: [[
  ['h', 'Part V: Motion sensor (IMU)'],
  ['fig', { ...frame(true), cap: '**Manual Fig. 2.** A flap tilted up makes the air push the tail down. The airframe turns nose up until the forces balance at a trim pitch θ.' }],
  ['table', { cap: 'BNO-055 wiring, I²C again.', head: ['IMU pin', 'Goes to'], rows: [['GND', 'GND'], ['Vin', '+5 V'], ['SDA', 'SDA'], ['SCL', 'SCL']] }],
  ['steps', ['Check the sensor is firm on the airframe’s small breadboard. Wire it with the long jumpers.', 'Install the BNO-055 libraries from the Adafruit guide. Load the course code.', 'Serial Monitor at **115200** baud: pitch, roll and yaw, with their rates.', 'Tip the airframe slowly. The angle that changes most is the pitch. Print only that one, in a single column. **Show the TA.**']],
], [
  ['h', 'Part VI: Design challenge 2'],
  ['p', 'Put it all together. Fly the pitch to **+10° or −10°, within 1°**, using the stick, while the monitor prints live data.'],
  ['ctl', [joy]],
  ['table', { cap: 'What a line of output should look like: joystick value, servo angle, pitch angle.', head: ['joystick', 'servo (°)', 'pitch (°)', 'on target?'], rows: (v) => { const s = J(v), e = Math.max(-40, Math.min(40, fourbar(Math.max(45, Math.min(135, s))))), p = -0.6 * e; return [[String(v.j), String(s), p.toFixed(1).replace('-', '−'), Math.abs(Math.abs(p) - 10) <= 1 ? '**yes**' : 'no']]; } }],
  ['p', 'The pitch here assumes 0.6° of pitch for each degree of flap, a made-up figure. Yours depends on the fan.'],
  ['list', ['All libraries at the top of the program.', 'Serial.begin(115200), and the monitor set to match.', 'Print the three values separated by commas and spaces.', 'The TA brings the blower when you are ready.']],
  ['h', 'Score sheet'],
  ['check', ['Joystick values, minimum, home and maximum.', 'Servo signal on the scope, period and pulse width.', 'Servo limits and home position recorded.', 'Challenge 1: stick controls flap, returns to level.', 'IMU prints pitch.', 'Challenge 2: ±10° held within 1°.', 'Clean-up: parts bagged, IMU left on the airframe, collars loosened half a turn, shaft out.']],
  ['p', '**Equipment.** Arduino UNO, small breadboard, jumper wires, joystick, slotted rail with pillow block bearings, 6 mm shaft and collars, airframe with servo and BNO-055, XPOWER P-80A blower.'],
]] }];
void GREEN; void RED; void TEAL; void GREY; void TAN;
