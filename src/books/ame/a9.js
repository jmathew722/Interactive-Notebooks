import { noise } from '../../engine/draw2d.js';
import { BLUE, ORANGE } from './figs.js';
import { systemFig, mosfet } from './drawings.js';
import { thermFig, powerFig, fetFig } from './wiring.js';
import { step1, wave1, ntc } from './model.js';
const tau = { id: 'tau', label: 'Time constant', type: 'slider', min: 20, max: 80, step: 1, value: 45, fmt: (v) => v + ' s' }, dT = { id: 'dT', label: 'Full heating rise', type: 'slider', min: 10, max: 50, step: 1, value: 30, fmt: (v) => v + ' K' }, per = { id: 'P', label: 'Heater cycle', type: 'slider', min: 20, max: 200, step: 5, value: 60, fmt: (v) => v + ' s' };
const AIR = 295, o = (v) => ({ tau: v.tau, dT: v.dT, P: v.P, air: AIR, off: 250 });
const thermC = thermFig((T) => ntc(T + 273.15), (R) => 5 * 4700 / (4700 + R));
export const lessons = (open) => [open, { id: 'a9-r1', title: 'Theory: one lump of heat', pages: [[
  ['p', 'Heat a metal plate and it warms quickly at first, then more slowly, then hardly at all. One number, the time constant τ, describes the whole curve.'],
  ['eq', 'm c_p\\,\\frac{dT}{dt} = A h\\,(T_{Air} - T) + q', '(1)', 'heat stored is heat gained from the air plus the heater power, $q = iV$'],
  ['eq', 'Bi = \\frac{h L}{k} \\ll 1', '(2)', 'if this is small, the plate is one temperature all through'],
  ['eq2', ['\\tau\\,\\frac{dT}{dt} = T_{Air} - T + \\frac{q}{A h}', '(3)'], ['\\tau = \\frac{m c_p}{A h}', '(4)']],
  ['eq', 'T(t) = T_{max} + (T_0 - T_{max})\\exp\\left(\\frac{-t}{\\tau}\\right)', '(5)', 'heater on'],
  ['eq', 'T(t) = T_{Air} + (T_0 - T_{Air})\\exp\\left(\\frac{-t}{\\tau}\\right)', '(6)', 'heater off'],
  ['plot', { h: 470, tag: 'THEORY · as in the manual', spec: () => ({ x: { min: 0, max: 1000, step: 200, label: 'time, $t$ (s)' }, y: { min: 15, max: 60, step: 10, label: 'temperature, $T$ (°C)' }, solo: true, legend: 'tr', series: [{ name: 'equations (5) and (6)', c: '#111', f: (t) => step1(t, { tau: 100, dT: 30, air: 20, off: 500 }) }], vlines: [{ x: 500, c: '#111', solid: true, t: 'Heater OFF', al: 'right', at: 0.55 }, { x: 0, t: 'Heater ON', at: 0.08 }], hlines: [{ y: 50, t: '$T_{max}', at: 0.12 }, { y: 20, t: '$T_{Air}', at: 0.3 }] }), cap: '**Manual Fig. 1.** Warm-up, then cool-down: heater on at 0 s and off at 500 s.' }],
], [
  ['h', 'When the heater swings'],
  ['eq', '\\tau\\,\\frac{dT}{dt} = T_{Air} - T + \\frac{q_{max}}{2 A h}\\left[1 + \\sin(\\omega t)\\right]', '(7)'],
  ['eq', 'T(t) = \\frac{1}{2}(T_{max} + T_{Air}) + \\frac{1}{2}\\,\\frac{T_{max} - T_{Air}}{\\sqrt{1 + (\\omega\\tau)^{2}}}\\,\\sin(\\omega t + \\phi)', '(8)', 'once $t \\gg \\tau$'],
  ['eq2', ['\\phi = \\arctan(-\\omega\\tau)', '(9)'], ['\\Delta t = \\frac{\\arctan(-\\omega\\tau)}{\\omega}', '(10)']],
  ['p', 'The temperature follows the heater, but late and weakened. The same delay puts the hottest part of the day after noon, and the hottest weeks after midsummer.'],
  ['fig', { ...systemFig, cap: '**Manual Fig. 3.** The system: fan, duct and sample, read by an Arduino.' }],
  ['note', 'why', 'Check the lump assumption. The plate is 1/16 inch (1.6 mm) aluminum. With $h$ near 85 W/m²K and $k$ near 170 W/mK, the Biot number is about 0.0008. The plate really is one temperature.'],
  ['note', 'check', 'The caption of Fig. 1 cites equations (3) and (5). The curves are (5) and (6). The data collection section asks you to compare with (7) and (9). The solutions you need are (8) and (10).'],
]] }, { id: 'a9-r2', title: 'Part I: Response to a step', pages: [[
  ['h', 'Subsystem A: Thermistor'],
  ['fig', { ...thermC, cap: '**Manual Fig. 4.** The thermistor divider. Its resistance falls as it warms, so $V_{out}$ rises. (Resistance curve assumed: B = 3900 K.)' }],
  ['ctl', [{ id: 'T', label: 'Sample', type: 'slider', min: 15, max: 70, step: 1, value: 25, fmt: (v) => v + ' °C' }]],
  ['steps', ['Measure the aluminum plate and the real value of the 4.7 kΩ resistor.', 'Thermistor (black wires): about 10 kΩ at room temperature, falling as you hold it.', 'Build the divider with its output on A0. Put the pin and resistor value into the Thermistor template and upload.', 'Serial Monitor at 9600: time in s, temperature in K. Warm the plate in your hands. **Show the TA.**']],
], [
  ['h', 'Subsystem B: Supply, heater and fan'],
  ['fig', { ...powerFig, cap: '**Manual Fig. 5.** Power layout.' }],
  ['note', 'caution', 'The sample gets very hot if the heater stays on. Never put 12 V on the Arduino’s 5 V rail.'],
  ['steps', ['Kill switch off. Connect the 12 V supply to the left rails and join the grounds. Check 12 V with the DMM.', 'Measure the heater’s resistance $R_H$. Work out its power and the heat flux through the plate.', 'Wire up the fan and heater (red wires). Put the sample in the duct, bare side up, and cover it.', '**Record** $T_{Air}$ from the mercury thermometer. Start with the sample within 1° of it.', 'Clear the monitor, fan on, heater on. Wait at least 180 s for a steady $T_{max}$.', 'Unplug the heater, keep the fan on, and wait another 180 s.', 'Pull the USB cable, copy the data to a .txt file, plot it and show the TA.'], 5],
]] }, { id: 'a9-r3', title: 'Results: step response', pages: [[
  ['eq2', ['q = \\frac{V^{2}}{R_H}'], ['q^{\\prime\\prime} = \\frac{q}{A}'], 'heater power, and heat flux through the sample of area $A$'],
  ['plot', { h: 620, spec: (v) => { const n = noise(5), p = []; for (let t = 0; t <= 500; t += 2) p.push([t, step1(t, o(v)) + 0.15 * n()]); return { x: { min: 0, max: 500, step: 100, label: 'time, $t$ (s)' }, y: { min: 290, max: 350, step: 10, label: 'temperature, $T$ (K)' }, solo: true, series: [{ name: 'simulated data', c: BLUE, pts: p, w: 4 }], vlines: [{ x: v.tau, t: '63% at $\\tau$', at: 0.92 }], hlines: [{ y: AIR + v.dT, t: '$T_{max}', at: 0.88 }, { y: AIR + 0.632 * v.dT }] }; }, cap: '**Deliverable 1.** Step response: heater on at 0 s, off at 250 s.' }],
  ['ctl', [tau, dT]],
  ['note', 'expect', 'Read τ where the rise reaches 63% of the way to $T_{max}$. The cooling curve should give the same τ, since the fan is still on. By 4τ the change is 98% complete.'],
], [
  ['h', 'Part II: The MOSFET switch'],
  ['p', 'A MOSFET is a switch worked by a voltage. The Arduino flicks it on and off quickly and changes the share of time it is on, so the average heater power rises and falls as a sine wave.'],
  ['fig', { ...mosfet, cap: '**Manual Fig. 6 (a) and (b).** The MOSFET drives the heater. The LED shows how hard it is working.' }],
  ['note', 'why', 'The 10 kΩ resistor holds the gate at 0 V whenever pin 3 is not driving it, so the heater starts off. The LED sits beside the heater and lights whenever the heater is powered.'],
]] }, { id: 'a9-r4', title: 'Part II: An oscillating heater', pages: [[
  ['fig', { ...fetFig, cap: '**Manual Fig. 6 (c).** The MOSFET, LED and gate resistor join the board. The fan stays on +12 V and ground.' }],
  ['steps', ['Heater and supply off. Sketch the pin-out and build the circuit.', 'Supply on: the heater must stay **off**. If the plate warms, the circuit is wrong.', 'Move the gate wire from pin 3 to 5 V. LED on, temperature rises. Take it off 5 V: both fall. Put it back on pin 3.', 'Upload the Power Modulation code. The monitor shows time, PWM (0 to 255), power (W) and temperature (K).']],
], [
  ['steps', ['Find the driving frequency in the code’s comments and write it down.', 'Reset, clear the monitor, supply on. Run for at least 300 s, until the swings repeat.', 'Save the data, plot power and temperature, and show the TA.'], 5],
  ['plot', { h: 600, spec: (v) => { const q = wave1(o(v)), n = noise(9), a = q.pp / 2, pw = 8.5, p = [], r = a < 1.1 ? 2 : a < 2.75 ? 5 : a < 5.5 ? 10 : a < 11 ? 20 : 40; for (let i = 0; i <= 300; i++) { const t = 3 * v.P * i / 300; p.push([t, q.mean + a * Math.sin(q.w * t - q.phase) + 0.05 * n()]); } return { x: { min: 0, max: 3 * v.P, step: v.P / 2, label: 'time after reaching steady swings (s)' }, y: { min: -4, max: 12.5, step: 2, label: 'heater power, $q$ (W)', c: '#d00000' }, y2: { min: q.mean - r, max: q.mean + r, step: r / 2, label: 'temperature, $T$ (K)', f: (t) => t.toFixed(r % 4 ? 1 : 0) }, legend: 'tr', series: [{ name: 'heater power', c: '#e00000', f: (t) => pw / 2 * (1 + Math.sin(q.w * t)) }, { name: 'temperature', right: true, c: '#111', dash: [18, 10], pts: p }] }; }, cap: '**Deliverable 2, in the style of manual Fig. 2.** Three steady cycles. The manual asks for two axes here (yyaxis left and right).' }],
  ['ctl', [tau, dT, per]],
  ['note', 'expect', (v) => { const q = wave1(o(v)); return `Same frequency, smaller swing, late peak. With these settings the plate swings ${q.pp.toFixed(1)} K peak to peak and lags by ${q.lag.toFixed(1)} s, which is ${(q.phase * 180 / Math.PI).toFixed(0)}° of a cycle. The lag can never pass a quarter cycle (90°).`; }],
]] }, { id: 'a9-r5', title: 'What the A9 memo needs', pages: [[
  ['ctl', [tau, dT, per]],
  ['table', { cap: '**Deliverable 3.** Parameter table. The last column is worked out from the settings above.', head: ['Quantity', 'How', 'Yours', 'Example'], w: [2, 2.2, 0.9, 1.1], s: 31, rows: (v) => { const q = wave1(o(v)); return [['a. $T_{Air}$', 'thermometer', '', AIR + ' K'], ['b. $T_{max}$', 'end of the step', '', AIR + v.dT + ' K'], ['c. τ', '63% point, or a fit', '', v.tau + ' s'], ['d. ωτ', '$2\\pi f\\,\\tau$', '', q.wt.toFixed(2)], ['e. Time lag', 'peak to peak on the plot', '', 'near f'], ['f. Time lag, theory', 'equation (10)', '', q.lag.toFixed(1) + ' s'], ['g. Swing', 'highest − lowest', '', 'near h'], ['h. Swing, theory', '$(T_{max} − T_{Air}) / \\sqrt{1 + (ωτ)^2}$', '', q.pp.toFixed(2) + ' K']]; } }],
  ['p', 'Equation (10) gives a negative number, meaning the temperature comes later. Report the size of the lag and say which one is behind.'],
  ['h', 'Getting τ from data'],
  ['p', 'Plot $\\ln(T_{max} - T)$ against $t$ while heating. The slope is $−1/τ$. This uses all the points instead of one.'],
], [
  ['h', 'Checklist'],
  ['check', ['Temperature (K) against time for the step, both heating and cooling.', 'Power (W) and temperature (K) against time for 2 or 3 steady cycles. Leave out the start-up.', 'Continuous lines, not markers. Make clear which line uses which axis. Center both waves.', 'The parameter table, a to h.', 'Measured against theoretical time lag. Why might they differ?', 'Measured against theoretical swing.']],
  ['h', 'Why they may differ'],
  ['list', ['The heater, tape and insulation store heat too, so it is not one perfect lump.', 'The thermistor has its own small delay.', 'Steady state was not quite reached when you read $T_{max}$.', 'The fan speed, and so $h$, drifts a little.']],
  ['p', '**Equipment.** 12 V supply with kill switch, Arduino UNO, blower fan, breadboard, 2 × 2.5 × 1/16 inch aluminum sample with film heater and 10 kΩ NTC thermistor, N-channel MOSFET (TO-220), red LED, jumper wires, ruler, screwdriver, thermometer.'],
]] }];

