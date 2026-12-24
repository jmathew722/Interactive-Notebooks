import { INK, SOFT, BLUE, ORANGE, GREEN, RED, TEAL, GREY, TAN, breadboard, breadCap, ledFig, sensorPin } from './figs.js';
import { sensor, pitot, INH2O } from './model.js';
const dig = ['5V', 'GND', '~3', 'pin 2'];
const board = { h: 440, draw(P) {
  P.box(470, 40, 330, 360, { fill: '#2b8a93', r: 16 }); P.box(520, 22, 70, 60, { fill: '#c9ccd1' }); P.txt('USB', 555, 12, { al: 'center', s: 26 }); P.box(690, 26, 60, 50, { fill: '#3b3f49' }); P.txt('Arduino UNO', 635, 150, { al: 'center', s: 36, b: true, c: '#fff' }); P.box(560, 250, 150, 44, { fill: '#23262c' }); P.txt('ATmega328P', 635, 281, { al: 'center', s: 22, c: '#fff' });
  P.box(474, 170, 26, 90, { fill: '#23262c' }); P.box(474, 280, 26, 100, { fill: '#23262c' }); P.box(770, 100, 26, 280, { fill: '#23262c' });
  P.ln([[474, 195], [300, 195], [300, 100]], { c: '#c8402e', w: 6 }); P.ln([[474, 225], [250, 225], [250, 100]], { c: INK, w: 6 }); P.txt('+5 V', 320, 184, { s: 29 }); P.txt('0 V (GND)', 320, 262, { s: 29 }); P.box(150, 40, 190, 62, { fill: '#f4f0e6', r: 6 }); P.txt('breadboard', 245, 82, { al: 'center', s: 28 });
  P.arr(300, 340, 466, 330); P.txt('Analog inputs', 290, 336, { al: 'right', s: 30, b: true }); P.txt('A0 to A5', 290, 372, { al: 'right', s: 30 }); P.arr(960, 240, 804, 240); P.txt('Digital in/out', 970, 236, { s: 30, b: true }); P.txt('0 to 13', 970, 272, { s: 30 });
} };
const flip = { h: 420, live: true, draw(P, W, h, v) {
  const on = v.b === 1; P.txt('Button', 230, 36, { al: 'center', b: true }); P.dot(230, 62, true); P.txt('+5 V', 170, 72, { al: 'right' }); P.ln([[230, 70], [230, 110]]); P.dot(230, 118, true); P.dot(230, 178, true); P.ln(on ? [[230, 118], [230, 178]] : [[230, 178], [196, 120]], { w: 6 }); P.box(180, 98, 100, 100, { c: SOFT, w: 2.5, dash: [8, 7] }); P.ln([[230, 186], [230, 230]]); P.dot(230, 230); P.arr(230, 230, 370, 230, { c: on ? '#c8402e' : INK }); P.txt(`pin 2 reads ${on ? 'HIGH, 5 V' : 'LOW, 0 V'}`, 384, 240, { b: true }); P.res(230, 230, 230, 350); P.txt('10 kΩ', 180, 300, { al: 'right' }); P.gnd(230, 350);
  [['Green LED', 'pin 8', v.s === 0, '#2fae5b'], ['Yellow LED', 'pin 7', v.s === 1, '#f2c62d']].forEach(([n, p, l, c], i) => { const X = 850 + i * 220; P.txt(n, X, 36, { al: 'center', b: true }); P.dot(X, 62, true); P.txt(p, X - 20, 74, { al: 'right', s: 28 }); if (l) P.circ(X, 145, 52, { fill: c + '55', c: null }); P.led(X, 70, X, 220, l ? c : '#fff'); P.res(X, 220, X, 350); P.txt('220 Ω', X - 26, 296, { al: 'right', s: 27 }); P.gnd(X, 350); });
} };
const b1 = { id: 'b', label: 'Button', type: 'choice', options: ['released', 'pressed'], value: 0 }, st = { id: 's', label: 'Stored state', type: 'choice', options: ['0', '1'], value: 0 };
const press = { id: 'p', label: 'Pressure', type: 'slider', min: 0, max: 249, step: 1, value: 140, fmt: (v) => v + ' Pa' }, unit = { id: 'u', label: 'Units', type: 'choice', options: ['Pa and m/s', 'in. H₂O and mph'], value: 0 };
const lcdW = (P, y, withS) => { const parts = { u: { x: 60, y, w: 250, title: 'Arduino UNO', fill: TEAL, right: ['5V', 'GND', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', withS ? 'A0' : null].filter(Boolean) }, l: { x: 760, y, w: 340, title: 'LCD display', fill: '#cfe3c0', left: ['VDD, A', 'VSS, RW, K', 'RS', 'E', 'D4', 'D5', 'D6', 'D7'] } }; const c = ['#c8402e', INK, BLUE, '#7a4bc0', '#d9a400', GREEN, ORANGE, '#4a7fb0']; P.wiring(parts, ['5V', 'GND', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'].map((q, i) => ['u.' + q, 'l.' + parts.l.left[i], c[i]])); };
const lcd = (v) => { const u = pitot(v.p); return v.u ? [`P: ${(v.p / INH2O).toFixed(3)} inH2O`, `u: ${(u * 2.23694).toFixed(1)} mph`] : [`P: ${v.p.toFixed(1)} Pa`, `u: ${u.toFixed(1)} m/s`]; };
const screen = (P, X, Y, w, h, L) => { P.box(X, Y, w, h, { fill: '#3e7d3a', r: 8 }); P.box(X + 24, Y + 24, w - 48, h - 48, { fill: '#b9d84a', r: 4 }); L.forEach((t, i) => { P.x.save(); P.x.font = `600 ${h * 0.2}px "Courier New", monospace`; P.x.fillStyle = '#24330f'; P.x.fillText(t, X + 44, Y + h * 0.44 + i * h * 0.27); P.x.restore(); }); };
export const lessons = (open) => [open, { id: 'a7-r1', title: 'Part I: Digital flip-flop', pages: [[
  ['p', 'A microcontroller is a small computer on one chip. By the end of this lab an Arduino reads the pressure sensor from A3, works out airspeed and shows both on a screen. There is no memo: the TA scores each part as you finish it.'],
  ['fig', { ...board, cap: '**Manual Fig. 1.** The Arduino UNO beside a breadboard.' }],
  ['table', { head: ['Feature', 'What it does'], w: [1, 3.2], s: 32, rows: [['Analog in', 'A0 to A5. A 10-bit converter turns 0 to 5 V into 0 to 1023.'], ['Digital in/out', 'Pins 0 to 13, each LOW (0 V) or HIGH (5 V). Pins marked ~ can send a 500 Hz PWM wave whose average acts like an analog output.'], ['+5 V', 'Powers small parts. It gives little current, so watch for voltage droop.'], ['USB', 'Carries code, data and power.']] }],
  ['note', 'check', 'The manual says digitalRead() is HIGH above 1.5 V. Arduino’s reference says HIGH above **3.0 V** and LOW below 1.5 V on a 5 V board. In between, the answer is not guaranteed. That is why the 10 kΩ pull-down matters.'],
], [
  ['fig', { ...flip, cap: '**Manual Fig. 2.** Button in, LEDs out. The resistor pulls pin 2 down to 0 V when the button is up.' }],
  ['ctl', [b1, st]],
  ['h', 'Condensed procedure'],
  ['steps', ['Run +5 V and GND from the Arduino to the breadboard rails. Check for 5 V.', 'Wire the button with a 10 kΩ pull-down. The DMM should read 5 V pressed and 0 V released. Take that point to pin 2.', 'Green LED and 220 Ω to pin 8. Yellow LED and 220 Ω to pin 7. Short legs toward ground.', 'Open the Part I template. Replace each *** with pin numbers and with HIGH or LOW.', 'Tools > Board and Port, then check and upload. Open the Serial Monitor at 9600 baud.', '**Show the TA:** each press swaps the LEDs and prints the new state.', 'Remove the LEDs and 220 Ω resistors. Keep the button.']],
  ['note', 'why', 'Step 7 matters. The display in Part III needs pins 7 and 8.'],
]] }, { id: 'a7-r2', title: 'Part II: Measuring pressure', pages: [[
  ['p', 'Connect the A3 pressure sensor and let the Arduino turn its voltage into pressure and airspeed, using **your** calibration constants $a$ and $b$.'],
  ['fig', { ...sensorPin, h: 380, cap: '**Manual Fig. 3.** The sensor pin-out again. Unplug the USB cable before wiring it.' }],
  ['table', { head: ['Sensor wire', 'Goes to'], rows: [['purple', '+5 V on breadboard'], ['blue', 'GND on breadboard'], ['green', 'A0 on the Arduino']] }],
  ['steps', ['Power off, wire, check, power on. Wrong wiring destroys the sensor.', 'Open the Part II template and fill in $a$ and $b$ from A3. Save, check, upload.', 'Line up the nozzle and Pitot probe, within 1 cm.', 'Open the Serial Monitor and turn the needle valve. **Show the TA** sensible values.', 'Leave the sensor and tubes connected for the later parts.']],
], [
  ['h', 'From count to airspeed'],
  ['ctl', [press]],
  ['table', { cap: 'What the code does with one reading, using the sensor’s nominal $a$ and $b$.', head: ['Step', 'Formula', 'Value'], w: [1.5, 2, 1.2], rows: (v) => { const V = sensor.V(v.p), n = Math.floor(V / 5 * 1024), V2 = n * 5 / 1023, P = sensor.a * V2 + sensor.b; return [['Sensor voltage', 'from the air', V.toFixed(3) + ' V'], ['analogRead(A0)', 'whole number', String(n)], ['Back to volts', '$\\frac{5}{1023}\\,N$, with $N$ the count', V2.toFixed(3) + ' V'], ['Pressure', '$a V_{out} + b$', P.toFixed(1) + ' Pa'], ['Airspeed', '$\\sqrt{2\\,\\Delta P/\\rho_A}$', pitot(P).toFixed(1) + ' m/s']]; } }],
  ['plot', { h: 520, spec: (v) => ({ x: { min: 0, max: 250, step: 50, label: 'pressure (Pa)' }, y: { min: 0, max: 24, step: 4, label: 'airspeed (m/s)' }, legend: 'br', solo: true, series: [{ name: 'Bernoulli', c: BLUE, f: pitot }, { name: 'your setting', kind: 'dot', c: ORANGE, pts: [[v.p, pitot(v.p)]] }] }), tag: 'EXPECTED · from the equation', cap: 'Airspeed goes as the square root of pressure, so low speeds are the hardest to measure.' }],
  ['note', 'expect', 'One count is 4.9 mV, or about 0.6 Pa here. With no flow the reading flickers by a count or two. Because of the square root, 0.6 Pa already prints as 1 m/s.'],
  ['note', 'check', 'Part II calls the analogRead() result an 8-bit integer. The converter is 10-bit, as the overview says: 0 to 1023.'],
]] }, { id: 'a7-r3', title: 'Parts III and IV: A display', pages: [[
  ['p', 'First make the screen say “Hello World!”. Then have it show live pressure and airspeed.'],
  ['fig', { h: 510, draw(P) { lcdW(P, 10); P.box(400, 420 + 40, 0, 0, { c: null }); }, cap: '**Manual Fig. 4.** LCD wiring. D0 to D3 on the display stay empty.' }],
  ['table', { cap: 'All 16 display pins.', head: ['LCD pin', 'To', 'LCD pin', 'To'], s: 31, rows: [['VSS, RW, K', 'GND', 'D4', 'pin 9'], ['VDD, A', '+5 V', 'D5', 'pin 10'], ['V0', 'middle of the 10 kΩ knob', 'D6', 'pin 11'], ['RS', 'pin 7', 'D7', 'pin 12'], ['E', 'pin 8', 'D0 to D3', 'nothing']] }],
  ['steps', ['USB unplugged: plug in the display and the knob. The knob’s outer pins go to GND and +5 V.', 'Wire the table above. Check it, then plug USB in.', 'Upload “Part III – Hello World!”. Turn the knob until text appears. If the screen is blank, wiggle the knob. **Show the TA.**']],
], [
  ['h', 'Part IV: Avionics interface'],
  ['fig', { h: 480, live: true, draw(P, W, h, v) { P.wiring({ s: { x: 30, y: 60, w: 250, title: 'Pressure sensor', fill: GREY, right: ['+5 V', 'GND', 'signal'] }, u: { x: 450, y: 20, w: 260, title: 'Arduino UNO', fill: TEAL, left: ['5V', 'GND', 'A0'], right: ['D7', 'D8', 'D9 to D12'] }, l: { x: 860, y: 20, w: 270, title: 'LCD', fill: '#cfe3c0', left: ['RS', 'E', 'D4 to D7'] } }, [['s.+5 V', 'u.5V', '#7a4bc0'], ['s.GND', 'u.GND', BLUE, 25], ['s.signal', 'u.A0', GREEN, 50], ['u.D7', 'l.RS', BLUE], ['u.D8', 'l.E', '#7a4bc0', 20], ['u.D9 to D12', 'l.D4 to D7', ORANGE, 40]]); screen(P, 330, 290, 500, 170, lcd(v)); }, cap: '**Manual Fig. 5.** The sensor joins the display circuit. The screen below shows what yours should print.' }],
  ['ctl', [press, unit]],
  ['steps', ['Leave the display wired and check the sensor is still on A0.', 'Fill in $a$ and $b$ in the Part IV template and upload.', 'Line up the nozzle and probe. Turn the valve and compare the screen with your memo. **Show the TA.**']],
  ['note', 'check', 'Part IV points back to A4 for the probe and the values. The pressure lab was **A3**.'],
]] }, { id: 'a7-r4', title: 'Part V: Design challenge', pages: [[
  ['p', 'Combine Parts I and IV. The button switches the display between Pa with m/s and in. H₂O with mph. It is worth 3 of the 20 points.'],
  ['table', { head: ['To convert', 'Multiply by'], rows: [['Pa to in. H₂O', '0.004015'], ['m/s to mph', '2.237']] }],
  ['h', 'One way to build the code'],
  ['list', ['Keep a variable for the unit choice, as in the flip-flop.', 'On each loop, read the button. If it is HIGH, flip the choice.', 'Read the sensor and calculate pressure and airspeed in SI.', 'Make new variables for the converted values. Leave the originals alone.', 'if (choice) print one pair of units, else print the other.', 'End the loop with a half-second delay. The button must be held about that long for the change to show.']],
  ['note', 'tip', 'Clear the display, or print a few spaces after each number. Otherwise a digit from a longer old value stays on the screen.'],
  ['h', 'Clean-up'],
  ['p', 'Take the circuit apart and bag the parts. Unplug USB. Leave the tubes on the sensor, and the probe and nozzle in their clamps.'],
], [
  ['h', 'Score sheet'],
  ['check', ['Part I: LEDs swap on each press.', 'Part II: pressure and airspeed in the Serial Monitor.', 'Part III: message on the display.', 'Part IV: live pressure and airspeed on the display.', 'Part V: the button changes the units.', 'Bench returned to its first state.']],
  ['fig', { ...breadboard(430), cap: breadCap('Fig. 6 (Appendix B)') }],
  ['fig', { ...ledFig, h: 270, cap: '**Appendix C.** LED legs and symbol.' }],
  ['p', '**Equipment.** Arduino UNO and USB cable; small breadboard, jumper wires, push button, yellow and green LEDs, 10 kΩ potentiometer, LCD display; pressure sensor 1 INCH-D-4V; Pitot probe; rotameter and nozzle; stand with two clamps.'],
]] }];
void dig; void RED; void TAN;
