// Lectures 5 to 8: calibration, capacitors, alternating current and filters.
import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { rcFig, typeK } from '../ame/drawings.js';
import { chapter, labFigure, sl, ch } from './kit.js';
import * as F from './figs1.js'; import * as F2 from './figs2.js'; import * as S from './scenes1.js'; import * as M from './model.js';
const PART = 'signals', TAU = M.TAU, DEG = 180 / Math.PI;

// ---------- Lecture 5
const cal = (() => { const n = noise(12); return [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((h) => [2.25 + 2 * h + 0.03 * n(), h * M.INH2O]); })(), calFit = polyfit(cal, 1);
const two = [[0.9, 0], [3.4, 100]], twoF = (V) => (V - 0.9) * 40;
const vq = sl('vq', 'New reading', 2.25, 4.25, 0.05, 3, (v) => v.toFixed(2) + ' V'), tq = sl('tq', 'Temperature', 0, 100, 1, 25, (v) => v + ' °C');
const c5 = chapter(5, { label: 'A3.1', part: 'transducers', title: 'Analog Sensor Calibration', read: 'Chapter 9', lab: 'Lab A3, and again in lab A7',
  about: ['An analog sensor puts out a voltage, because computers and microcontrollers are good at reading voltages. On its own that voltage tells you nothing. **Calibration** finds the rule that turns it into the real quantity.', 'You compare the sensor with something you trust, at several points, and fit a line.'],
  learn: ['How to calibrate a pressure sensor against a manometer.', 'Multi-point and two-point calibration.', 'Why ice water and boiling water are standards.', 'How an RTD and a thermistor differ.'],
  idea: 'Put the sensor and a standard on the same input. Plot the standard against the voltage. The fit is your calibration.' },
labFigure('A3', { caption: 'One air jet feeds the manometer and the sensor at once', body: ['The Pitot-static probe feeds two devices at the same time: the manometer you trust and the sensor you want to calibrate.', 'Each flow setting gives one pair of numbers: a voltage and a pressure.'] }), [
  { title: 'Calibrating the pressure sensor', what: 'Set-up in parallel, steps, line of best fit', pages: [[
    ['p', 'The sensor has two ports and puts out a voltage that is linear in the pressure difference $p_1 - p_2$. We like lengths. Your Arduino likes voltages.'],
    ['fig', { ...F.parallelFig, cap: 'Connected **in parallel**: T connectors send the same two pressures to both devices.' }],
    ['steps', ['Air leaves the nozzle and hits the Pitot-static probe.', 'Change the flow rate. That changes the air speed, which changes the stagnation pressure.', 'In your lab notebook write two columns: sensor voltage, and manometer pressure in inches of water.', 'Change inches of water to pascals (1 in. = 249 Pa).', 'Plot pressure against voltage and fit a first-order polynomial.', '**Keep the two constants.** You need them again in lab A7.']],
    ['eq', '\\Delta p = a\\,V_{out} + b', '', 'the calibration formula'],
    ['note', 'tip', 'If one point is far off the line, go back and check it while the set-up is still on the bench.'],
  ], [
    ['ctl', [vq]],
    ['plot', { h: 620, spec: (v) => ({ x: { min: 2, max: 4.5, step: 0.5, label: 'sensor output, $V_{out}$ (V)' }, y: { min: 0, max: 280, step: 40, label: 'manometer pressure, $\\Delta p$ (Pa)' }, legend: 'tl', series: [{ name: 'measured pairs', kind: 'dot', c: BLUE, pts: cal }, { name: 'line of best fit', c: ORANGE, f: calFit.f }, { name: 'new reading', kind: 'dot', mark: 'sq', c: GREEN, pts: [[v.vq, calFit.f(v.vq)]] }], vlines: [{ x: v.vq, c: GREEN }] }), cap: (v) => `**Multi-point calibration.** Here $a$ = ${calFit.c[1].toFixed(0)} Pa/V and $b$ = ${calFit.c[0].toFixed(0).replace('-', '−')} Pa. A reading of ${v.vq.toFixed(2)} V means ${calFit.f(v.vq).toFixed(0)} Pa.` }],
    ['p', '**Least squares** picks the line that makes the sum of the squared distances to the points as small as possible. It will not pass through every point, and it should not.'],
    ['h', 'What happens to it later'],
    ['fig', { ...F.chain([['Voltage', 'from sensor'], ['Calibration', '$a V + b$', '#fbefcf'], ['Bernoulli', '$\\sqrt{2\\Delta p/\\rho}$', '#e2f1ea'], ['Display', 'Pa and m/s', '#efeae0']], 140), cap: 'In lab A7 the Arduino does this in real time, with your $a$ and $b$ in the code. So A3 and A7 are one experiment in two parts.' }],
    ['p', 'The same lab also compares air speed with flow rate, $u = Q/A$, from the last lecture.'],
  ]] },
  { title: 'Calibrating temperature', what: 'Two-point calibration, RTD, thermistor', pages: [[
    ['h', 'Two-point calibration'],
    ['p', 'Two points define a line, so a linear sensor needs at least two. The line then goes exactly through both. For temperature the two standards are free:'],
    ['fig', { ...F.beakers, cap: 'A beaker of ice **and** water stays at 0 °C until the ice is gone. Boiling water stays at 100 °C.' }],
    ['eq', 'T = \\frac{100\\ ^{\\circ}\\mathrm{C}}{V_2 - V_1}\\,(V - V_1)', '', 'the line through $(V_1, 0\\ ^{\\circ}\\mathrm{C})$ and $(V_2, 100\\ ^{\\circ}\\mathrm{C})$'],
    ['plot', { h: 480, tag: 'EXAMPLE · invented sensor', spec: () => ({ x: { min: 0, max: 4, step: 0.5, label: 'sensor output (V)' }, y: { min: -20, max: 120, step: 20, label: 'temperature (°C)' }, series: [{ c: ORANGE, f: twoF, from: 0.5, to: 3.8 }, { kind: 'dot', c: BLUE, pts: two }], notes: [{ x: 1.0, y: -8, t: 'ice water' }, { x: 3.3, y: 104, t: 'boiling water', al: 'right' }] }), cap: 'Celsius makes this easy, because the two standards sit at 0 and 100. In kelvin they are 273 and 373.' }],
  ], [
    ['h', 'Two kinds of temperature-dependent resistor'],
    ['ctl', [tq]],
    ['plot', { h: 520, tag: 'TYPICAL · platinum Pt100 and 10 kΩ NTC', spec: (v) => ({ x: { min: 0, max: 100, step: 20, label: 'temperature (°C)' }, y: { min: 80, max: 150, step: 10, label: 'RTD (Ω)', c: BLUE }, y2: { min: 0, max: 35, step: 5, label: 'thermistor (kΩ)', c: RED }, legend: 'tc', series: [{ name: 'RTD: up with $T$', c: BLUE, f: M.rtd }, { name: 'thermistor: down with $T$', c: RED, right: true, f: (t) => M.ntc(t) / 1000 }, { kind: 'dot', c: BLUE, pts: [[v.tq, M.rtd(v.tq)]] }, { kind: 'dot', c: RED, right: true, pts: [[v.tq, M.ntc(v.tq) / 1000]] }] }), cap: (v) => `At ${v.tq} °C: RTD ${M.rtd(v.tq).toFixed(1)} Ω, thermistor ${(M.ntc(v.tq) / 1000).toFixed(1)} kΩ.` }],
    ['table', { head: ['', 'RTD', 'Thermistor'], w: [1, 2, 2], rows: [['Made of', 'metal, usually thin platinum wire', 'ceramic or semiconductor'], ['Hotter means', 'more resistance', 'less resistance'], ['Shape', 'nearly a straight line', 'strongly curved'], ['Seen in', 'the light bulb filament of lab A2, whose resistance rose as it glowed', 'lab A9'], ['Read with', 'a voltage divider', 'a voltage divider']] }],
    ['p', 'RTD stands for resistance temperature detector. The thermistor follows the **Steinhart equation**, with three constants $A$, $B$ and $C$ for each part:'],
    ['eq', '\\frac{1}{T} = A + B\\ln R + C\\,(\\ln R)^{3}', '', '$T$ in kelvin'],
    ['note', 'key', 'Linear sensor: two points are enough, more are better. Ice water 0 °C, boiling water 100 °C. RTD goes up, thermistor goes down.'],
  ]] },
]);

// ---------- Lecture 6
const pg = sl('g', 'Gap', 0.5, 3, 0.1, 1, (v) => v.toFixed(1) + ' mm'), pA = sl('A', 'Plate area', 20, 200, 5, 100, (v) => v + ' cm²'), pk = ch('k', 'Between the plates', ['air, κ = 1', 'water, κ = 80', 'plastic, κ = 3']), dp = sl('dp', 'Pressure $p_1 - p_2$', -1, 1, 0.05, 0.5, (v) => v.toFixed(2)); dp.label = 'Pressure';
const Rk = sl('R', 'R', 1, 100, 1, 47, (v) => v + ' kΩ'), Ck = sl('C', 'C', 1, 100, 1, 47, (v) => v + ' µF');
const c6 = chapter(6, { label: 'A4.0', part: PART, title: 'Capacitors', read: 'Chapters 7, 9 and 21', lab: 'Lab A4, and lab A9 for time constants',
  about: ['A capacitor is two metal plates with an insulator between them. It stores charge and energy. The pressure sensor of lab A3 is one.', 'Charge it through a resistor and you meet the most important idea of the lecture: the **time constant**.'],
  learn: ['How charge, voltage and capacitance are related.', 'What sets the capacitance of two parallel plates.', 'How a capacitive pressure sensor works.', 'The charging equation, and why one time constant means 63%.'],
  idea: 'After one time constant you are 63% of the way to steady state. It works for charge, for heat, for everything first order.' },
{ build: S.capacitor, caption: 'A supply, a switch, a resistor and a parallel plate capacitor', instruct: 'Throw the switch. Then change R and C.', controls: [sl('R', 'R', 10, 100, 1, 47, (v) => v + ' kΩ'), sl('C', 'C', 10, 100, 1, 47, (v) => v + ' µF')], body: ['Close the switch. Charge rushes onto the plates, quickly at first. As the plates fill, they push back and the flow slows down.', 'In the end the capacitor’s voltage equals the supply’s, and nothing moves.'],
  eq: { tex: 'q(t) = C\\,V_{DC}\\left(1 - e^{-t/\\tau}\\right), \\quad \\tau = RC', say: 'charge on the plates after the switch closes' }, words: [['capacitance', 'Charge stored per volt, in farads.'], ['time constant', '$\\tau$, the time to get 63% of the way.']],
  predict: { q: 'After two time constants the capacitor is…', options: ['126% full', '86% full', '100% full'], answer: 1, why: '86%. The first time constant covers 63%. The second covers 63% of what was left, 0.63 × 0.37 = 0.23. Together that is 0.86.' },
  challenge: { text: 'Make a circuit with a time constant of exactly 1.0 s.' }, notes: ['5 V supply, ideal parts.', 'The plates are drawn much larger than in a real capacitor.'], actions: [{ label: 'Charge', do: (f) => f.go(1) }, { label: 'Discharge', do: (f) => f.go(0) }],
  tour: [{ say: 'Close the switch: charge pours in.', dur: 4.4, cam: [0, 2.4, 0, 0, 0.2, 11], do: (f) => f.go(1) }, { say: 'Fast at first, then slower and slower.', dur: 4, cam: [1.9, 3.4, -0.5, 0, 0.14, 8.5] }, { say: 'Open it to ground and it drains the same way.', dur: 4.4, cam: [0, 2.6, 0, 0, 0.2, 12], do: (f) => f.go(0) }] }, [
  { title: 'What a capacitor is', what: 'Plates, dielectric, units, pressure sensor', pages: [[
    ['p', 'Apply a voltage and one plate becomes negative, the other positive. The charges attract each other but cannot cross the insulator, which is called the **dielectric**. So they stay, and energy stays with them.'],
    ['eq2', ['Q = C\\,V'], ['V = \\frac{Q}{C}'], '$Q$ is static charge in coulombs. Moving charge would be current.'],
    ['fig', { ...F.plateFig, cap: 'A parallel plate capacitor. Change it and watch the charge it holds.' }],
    ['ctl', [pg, pA, pk]],
    ['eq', 'C = \\frac{\\kappa\\,\\varepsilon_0\\,A}{h}', '', '$\\varepsilon_0 = 8.854\\times10^{-12}$ F/m, κ: dielectric constant, $A$: plate area, $h$: gap'],
  ], [
    ['list', ['**Bigger plates** hold more charge.', '**Closer plates** hold more, because the opposite charges pull harder on each other.', '**A better dielectric** holds more. Air and vacuum have κ = 1, water has 80.']],
    ['note', 'fix', 'The lecture says many plastics have κ close to 100. Common plastics are about 2 to 10. Values of 100 and more belong to special ceramics.'],
    ['table', { cap: 'The unit is the farad, after Michael Faraday. One farad is huge; the lab uses small ones.', head: ['Prefix', 'Symbol', 'Farads'], rows: [['micro', 'µF', '$10^{-6}$'], ['nano', 'nF', '$10^{-9}$'], ['pico', 'pF', '$10^{-12}$']] }],
    ['h', 'Used as a pressure sensor'],
    ['fig', { ...F.diaphragm, cap: 'The sensor of lab A3. If $p_2$ were larger, the diaphragm would bulge the other way and $h$ would grow.' }],
    ['ctl', [dp]],
    ['p', 'For small movements each step is close to linear, so voltage is linear in pressure. That is why a straight line works as a calibration.'],
  ]] },
  { title: 'Charging and the time constant', what: 'Loop rule, differential equation, 63%', pages: [[
    ['fig', { ...F.chargeRC, cap: 'A DC supply charges a capacitor through a resistor. The capacitor starts empty.' }],
    ['p', 'Current is charge per time, $I = dq/dt$. The voltage on the capacitor is $q/C$. The loop rule gives'],
    ['eq', 'V_{DC} - R\\,\\frac{dq}{dt} - \\frac{q}{C} = 0 \\quad\\Rightarrow\\quad RC\\,\\frac{dq}{dt} + q = C\\,V_{DC}'],
    ['p', 'This is a **differential equation**: it holds a function and its derivative together. It is **first order** because the highest derivative is the first. Mass times acceleration brings in second derivatives, and those come in lab A10.'],
    ['eq', 'q(t) = C\\,V_{DC}\\left(1 - e^{-t/\\tau}\\right) \\qquad \\tau = RC', '', 'ohms times farads gives seconds'],
    ['note', 'exam', 'This is the most important part of the lecture. You need it for lab A4, for lab A9 and for the written final: **at $t = \\tau$ you are 63% of the way to steady state.**'],
  ], [
    ['ctl', [Rk, Ck]],
    ['plot', { h: 560, tag: 'THEORY · 5 V supply', spec: (v) => { const t = v.R * v.C / 1000, m = [0.5, 1, 2, 5, 10, 20, 50].find((q) => q >= 4.2 * t) ?? 50, y = (q) => 5 * (1 - Math.exp(-q / t)); return { x: { min: 0, max: m, step: m / 5, label: 'time (s)' }, y: { min: 0, max: 6, step: 1, label: 'capacitor voltage, $q/C$ (V)' }, series: [{ c: BLUE, f: y }, { kind: 'dot', c: ORANGE, pts: [1, 2, 3].filter((k) => k * t < m).map((k) => [k * t, y(k * t)]) }], hlines: [{ y: 5, t: 'steady state', at: 0.02 }], vlines: [{ x: t, t: `$\\tau$ = ${t < 1 ? t.toFixed(2) : t.toFixed(1)} s`, at: 0.85 }] }; }, cap: 'The dots are at one, two and three time constants: 63%, 86% and 95%.' }],
    ['eq', '1 - e^{-1} = 0.63', '', 'the 63% is pure math; the physics cancels out'],
    ['table', { head: ['After', '1τ', '2τ', '3τ', '4τ', '5τ'], w: [1.2, 1, 1, 1, 1, 1], rows: [['of the way', ...[1, 2, 3, 4, 5].map((k) => (100 * (1 - Math.exp(-k))).toFixed(1) + '%')]] }],
    ['h', 'The same curve everywhere'],
    ['list', ['**Heat.** In lab A9 a sample warms up, or cools to the air temperature, with a thermal time constant.', '**Motion.** A falling object nears terminal velocity with a momentum time constant.']],
    ['p', 'Next lecture: what the circuit does when the voltage never stops swinging.'],
    ['note', 'key', '$Q = CV$. $C = \\kappa\\varepsilon_0 A/h$. $\\tau = RC$. One τ is 63%, and each further τ covers 63% of what is left.'],
  ]] },
]);

// ---------- Lecture 7
const Vp = sl('Vp', 'Peak', 1, 10, 0.5, 5, (v) => v.toFixed(1) + ' V'), fq = sl('fq', 'Frequency', 10, 120, 5, 60, (v) => v + ' Hz'), phi = sl('phi', 'Phase φ', -90, 90, 5, 60, (v) => v + '°'), fk = sl('fk', 'Frequency', 2, 9, 0.5, 5, (v) => v.toFixed(1) + ' kHz'), dtq = sl('dt', 'Time shift', 5, 45, 1, 27, (v) => v + ' µs');
const c7 = chapter(7, { label: 'A4.1', part: PART, title: 'AC Electronics', read: 'Chapter 11', lab: 'Lab A4, filters and the oscilloscope',
  about: ['So far every voltage was constant: **direct current**, DC. The power in your walls swings between plus and minus 60 times a second: **alternating current**, AC.', 'This lecture gives you the words for a sine wave (amplitude, frequency, phase) and what happens when one is applied to a capacitor.'],
  learn: ['Why power grids and electric cars use AC.', 'Period, frequency in hertz and angular frequency.', 'Peak, peak-to-peak and RMS amplitude.', 'What phase means, and “ELI the ICE man”.'],
  idea: 'Current and voltage swing at the same frequency, but not always at the same moment. The gap is the phase, φ = ωΔt.' },
{ build: S.acWave, caption: 'Two arrows turning together, and the waves they draw', instruct: 'Pick a part and see which wave comes first.', controls: [ch('el', 'Part', ['resistor', 'inductor', 'capacitor'], 0), sl('A', 'Peak', 0.4, 1.2, 0.05, 0.7, (v) => (v * 170).toFixed(0) + ' V')], body: ['A sine wave is the height of a turning arrow. The red arrow is the voltage and the blue one is the current. They turn at the same rate.', 'In a capacitor the current arrow runs a quarter turn ahead. In an inductor it trails by a quarter turn.'],
  eq: { tex: 'V(t) = |V|\\sin(\\omega t) \\qquad I(t) = |I|\\sin(\\omega t + \\phi)', say: 'the bars mean amplitude, how tall the wave is' }, words: [['RMS', 'Root mean square: peak ÷ √2 for a sine wave.'], ['phase', 'The angle between the two arrows.']],
  predict: { q: 'A wall outlet is 120 V RMS. Its voltage peaks at about…', options: ['85 V', '120 V', '170 V'], answer: 2, why: 'About 170 V. RMS is the peak divided by √2, so the peak is 120 × 1.414 = 170 V. Peak to peak that is 340 V.' },
  challenge: { text: 'Find the part and the peak that make current lead, with 120 V RMS.' }, notes: ['Slowed down from 60 turns a second to about one every three.', 'Current and voltage have different units, so their heights cannot be compared.'], actions: [{ label: 'Resistor', do: (f, a) => a.set('el', 0) }, { label: 'Inductor', do: (f, a) => a.set('el', 1) }, { label: 'Capacitor', do: (f, a) => a.set('el', 2) }],
  tour: [{ say: 'Resistor: both arrows point the same way.', dur: 4, cam: [-1, 2.8, 0, 0, 0.16, 12], do: (f, a) => a.set('el', 0) }, { say: 'Inductor: voltage first, then current. ELI.', dur: 4.4, do: (f, a) => a.set('el', 1) }, { say: 'Capacitor: current first, then voltage. ICE.', dur: 4.4, do: (f, a) => a.set('el', 2) }] }, [
  { title: 'Why AC matters', what: 'DC and AC, the grid, electric cars', pages: [[
    ['fig', { ...F.acdc, cap: 'The two symbols and what they do. Both names describe the current.' }],
    ['h', 'The power grid'],
    ['p', 'North American outlets give 60 Hz at 120 V RMS. The two vertical slots carry the power and the round hole is the ground wire.'],
    ['fig', { ...F.gridFig, cap: 'AC is used because a **transformer**, a simple and cheap device, can raise or lower its voltage.' }],
    ['p', 'To send a lot of power a long way, the voltage has to be very high, up to hundreds of thousands of volts and more. High voltage means less current for the same power, and less heat lost in the wires. A step-down transformer lowers it again before it reaches you.'],
  ], [
    ['h', 'Electric cars'],
    ['fig', { ...F.evFig, cap: 'The battery gives DC. An inverter turns it into AC for the motor.' }],
    ['p', 'The motor’s speed is set by the **frequency** of the AC. It gives so much torque that the car needs no shifting transmission, and can go from 0 to 60 mph in about three seconds. Water pumps, fuel pumps, timing belts and serpentine belts are gone too.'],
    ['note', 'fix', 'The lecture says most electric cars use induction motors. That was true of the early Teslas. Most cars today use permanent-magnet AC motors, some with an induction motor on the other axle. Both run on AC from an inverter.'],
    ['h', 'Reading a sine wave'],
    ['eq', 'V(t) = |V|\\sin(\\omega t)'],
    ['eq2', ['T = \\frac{1}{f}'], ['\\omega = 2\\pi f = \\frac{2\\pi}{T}'], '2π because one full turn is 2π radians'],
    ['table', { head: ['Symbol', 'Name', 'Unit'], rows: [['$|V|$', 'amplitude: how tall', 'V'], ['$T$', 'period: how long one cycle takes', 's'], ['$f$', 'frequency', 'Hz, cycles per second'], ['ω', 'angular frequency', 'rad/s']], w: [0.8, 2.2, 1.6] }],
    ['p', 'At 60 Hz, $T$ = 16.7 ms and ω = 377 rad/s.'],
  ]] },
  { title: 'Three amplitudes', what: 'Peak, peak-to-peak and RMS', pages: [[
    ['ctl', [Vp, fq]],
    ['plot', { h: 640, tag: 'THEORY', spec: (v) => { const p = v.Vp, r = p / Math.SQRT2; return { x: { min: 0, max: 50, step: 10, label: 'time (ms)' }, y: { min: -12, max: 12, step: 4, label: 'voltage (V)' }, series: [{ c: BLUE, f: (t) => p * Math.sin(TAU * v.fq * t / 1000) }], hlines: [{ y: p, c: ORANGE, t: `peak ${p.toFixed(1)} V`, at: 0.76 }, { y: r, c: GREEN, t: `RMS ${r.toFixed(2)} V`, at: 0.02 }, { y: -p, c: ORANGE }, { y: 0 }] }; }, cap: (v) => `Period ${(1000 / v.fq).toFixed(1)} ms, ω = ${(TAU * v.fq).toFixed(0)} rad/s. Peak to peak: ${(2 * v.Vp).toFixed(1)} V.` }],
    ['table', { head: ['Name', 'Measured from', 'For a sine wave'], w: [1.3, 2, 1.3], rows: [['Peak', 'the middle to the top; the number in front of sin', '$|V|$'], ['Peak-to-peak', 'the bottom to the top', '$2|V|$'], ['RMS', 'root of the mean of the square', '$|V|/\\sqrt{2}$']] }],
    ['p', 'RMS is the most common one for AC. When someone says “120 volts”, they mean RMS.'],
  ], [
    ['h', 'Root mean square, inside out'],
    ['steps', ['**Square** the voltage.', 'Take the **mean** over one period: integrate and divide by $T$.', 'Take the square **root**.']],
    ['eq', 'V_{RMS} = \\sqrt{\\frac{1}{T}\\int_0^{T} V(t)^{2}\\,dt} = |V|\\sqrt{\\frac{1}{T}\\int_0^{T}\\sin^{2}(\\omega t)\\,dt}'],
    ['eq', '\\int_0^{T}\\sin^{2}(\\omega t)\\,dt = \\frac{T}{2} \\quad\\Rightarrow\\quad V_{RMS} = \\frac{|V|}{\\sqrt{2}}'],
    ['plot', { h: 430, tag: 'THEORY · one period', spec: () => ({ x: { min: 0, max: 1, step: 0.25, label: 'time, $t/T$' }, y: { min: 0, max: 1, step: 0.25, label: '$\\sin^{2}(\\omega t)$' }, series: [{ c: BLUE, f: (t) => Math.sin(TAU * t) ** 2 }], hlines: [{ y: 0.5, c: GREEN, t: 'mean = ½', at: 0.42 }] }), cap: 'Squared, the wave is never negative and its mean is one half.' }],
    ['note', 'fix', 'The lecture says the integral over one period is “the period over the square root of two”. It is $T/2$. The √2 appears when you take the root.'],
    ['note', 'exam', 'Memorize $1/\\sqrt{2} \\approx 0.71$. It is sin 45°, cos 45°, the RMS factor, and the output of a filter at its cut-off frequency (next lecture).'],
  ]] },
  { title: 'Phase', what: 'Resistor and capacitor in AC, the scope, ELI the ICE man', pages: [[
    ['fig', { ...F.seriesRC, cap: 'The charging circuit again, now with an AC supply.' }],
    ['eq', 'I(t) = |I|\\,\\sin(\\omega t + \\phi) \\qquad \\phi = \\omega\\,\\Delta t', '', 'same frequency, its own amplitude in amps, and a shift in time'],
    ['ctl', [phi]],
    ['plot', { h: 520, tag: 'THEORY', spec: (v) => { const s = v.phi / 360; return { x: { min: 0, max: 2, step: 0.25, label: 'time, $t/T$' }, y: { min: -1.5, max: 1.5, step: 0.5, label: 'height (own units)' }, series: [{ name: 'voltage', c: RED, f: (t) => Math.sin(TAU * t) }, { name: 'current', c: BLUE, f: (t) => 0.7 * Math.sin(TAU * t + v.phi / DEG) }], hlines: [{ y: 0 }], vlines: [{ x: 1, c: RED }, { x: 1 - s, c: BLUE, t: '$\\Delta t$', at: 0.93, al: s > 0 ? 'left' : 'right' }] }; }, cap: (v) => (v.phi > 0 ? `The current crosses zero first. It **leads** by ${v.phi}°.` : v.phi < 0 ? `The voltage crosses zero first. The current **lags** by ${-v.phi}°.` : 'In step.') }],
    ['p', 'Radians per second times seconds gives radians. For degrees use $\\phi = 360\\,f\\,\\Delta t$.'],
    ['note', 'demo', 'These scopes measure microseconds and nanoseconds. They cost a lot, but the lecture promises you cannot break one by using it.'],
  ], [
    ['h', 'On the oscilloscope'],
    ['fig', { ...F.scopeShift, cap: 'Drawn, not captured. The lecture’s screen shows a shift of 27 µs. The scope also prints the peak-to-peak amplitudes.' }],
    ['ctl', [fk, dtq]],
    ['p', (v) => `φ = 2π(${v.fk.toFixed(1)} kHz)(${v.dt} µs) = ${(TAU * v.fk * v.dt / 1000).toFixed(2)} rad = ${(0.36 * v.fk * v.dt).toFixed(0)}°. The scope shows voltages. To see a current, look at the voltage across a resistor and divide by $R$.`],
    ['h', 'ELI the ICE man'],
    ['fig', { ...F.eli, cap: 'E is the electromotive force (voltage) and I is the current. Red: voltage. Blue: current.' }],
    ['note', 'key', 'ω = 2πf. RMS = 0.71 × peak. φ = ωΔt. Inductor (L): E before I. Capacitor (C): I before E.'],
  ]] },
]);

// ---------- Lecture 8
const mag = (x) => 1 / Math.hypot(1, x), fl = sl('fl', 'Frequency', 0.5, 20, 0.5, 5, (v) => v.toFixed(1) + ' kHz'), kd = ch('kd', 'Filter', ['low-pass', 'high-pass', 'band-pass', 'notch']), nd = ch('nd', 'Axes', ['raw data', 'non-dimensional']);
const CF = 33e-9, xs = [1, 2, 4, 6, 8, 11, 15, 20], pts = (R, s) => { const n = noise(s); return xs.map((f) => ({ f, x: TAU * f * 1000 * R * CF, r: mag(TAU * f * 1000 * R * CF) * (1 + 0.018 * n()) })); }, d1 = pts(1000, 3), d2 = pts(2000, 8);
const resp = [(q) => mag(q), (q) => q * mag(q), (q) => { const b = (q - 1 / q) * 3; return 1 / Math.hypot(1, b); }, (q) => { const b = Math.abs(q - 1 / q) * 3; return b / Math.hypot(1, b); }];
const c8 = chapter(8, { label: 'A4.2', part: PART, title: 'Analog Filters', read: 'Chapters 13 and 23', lab: 'Lab A4, the low-pass filter',
  about: ['Signals come with parts you do not want, called **noise**. A filter lets some frequencies through and weakens the others.', 'You build the simplest one, a resistor and a capacitor. Then you use **non-dimensional parameters** to make two different data sets fall on one curve, a trick that runs through all of aerospace engineering.'],
  learn: ['Low-pass, high-pass, band-pass and notch filters.', 'Amplitude and phase of a low-pass filter against frequency.', 'What the cut-off frequency means.', 'How to collapse data onto one curve.'],
  idea: 'At the cut-off, ωRC = 1. The output is 71% of the input and trails it by 45°.' },
labFigure('A4', { caption: 'Generator, RC circuit and oscilloscope' }), [
  { title: 'Four kinds of filter', what: 'What each one passes, and where it is used', pages: [[
    ['p', 'Quick reminder: amplitude is how tall the wave is, and phase is its shift in time. A resistor gives no shift. In an inductor voltage leads (ELI), in a capacitor current leads (ICE).'],
    ['fig', { ...F2.splitSignal, cap: 'A slow signal with a fast one on top, sent through two filters.' }],
    ['ctl', [kd]],
    ['plot', { h: 520, tag: 'THEORY', spec: (v) => ({ x: { min: 0, max: 5, step: 1, label: 'frequency ÷ cut-off (or center) frequency' }, y: { min: 0, max: 1.2, step: 0.2, label: 'output ÷ input' }, series: [{ c: BLUE, from: 0.001, f: resp[v.kd] }], vlines: [{ x: 1 }] }), cap: '**Frequency response.** A filter does not block completely. The output fades along a smooth curve, which is called **attenuation**.' }],
  ], [
    ['table', { head: ['Filter', 'Lets through', 'Used for'], w: [1, 1.7, 2.9], rows: [['Low-pass', 'low frequencies', 'Keeping the tubas and drums, losing the piccolos. A capacitor across a motor’s terminals removes its high-frequency noise.'], ['High-pass', 'high frequencies', 'Removing a slow drift to see a fast signal.'], ['Band-pass', 'one band', 'Radio tuning. Turning the knob moves the band to the station you want, such as 101.5 MHz for Notre Dame football.'], ['Notch', 'everything but one band', 'Taking out the 60 Hz hum that comes from the outlets.']] }],
    ['note', 'fix', 'The lecture once says a low-pass filter removes “that high frequency bass”. It means treble. Bass is the low part, and it gets through.'],
    ['h', 'The low-pass filter you will build'],
    ['fig', { ...rcFig, cap: 'It looks like the voltage divider of lab A2, with a capacitor in place of the lower resistor. Input at the top, output in the middle, both measured from ground.' }],
    ['note', 'why', 'At low frequency the capacitor has time to fill, so the output follows the input. At high frequency the voltage turns round before much charge arrives, so the output stays small.'],
  ]] },
  { title: 'Amplitude and phase', what: 'The two theory formulas and the cut-off', pages: [[
    ['eq', '|V_{out}| = \\frac{|V_{in}|}{\\sqrt{1 + (\\omega R C)^{2}}}', '', 'ω in rad/s; the bars mean amplitude'],
    ['ctl', [fl]],
    ['plot', { h: 520, tag: 'THEORY · 1 kΩ and 0.033 µF', spec: (v) => { const k = TAU * 1000 * 1000 * CF; return { x: { min: 0, max: 20, step: 5, label: 'frequency, $f$ (kHz)' }, y: { min: 0, max: 1.2, step: 0.2, label: '$|V_{out}|/|V_{in}|$' }, series: [{ c: BLUE, f: (f) => mag(k * f) }, { kind: 'dot', c: ORANGE, pts: [[v.fl, mag(k * v.fl)]] }], vlines: [{ x: 1 / k, t: '$f_c$ = 4.8 kHz', at: 0.1 }], hlines: [{ y: Math.SQRT1_2, t: '0.71', at: 0.92 }] }; }, cap: (v) => `At ${v.fl.toFixed(1)} kHz the output is ${(100 * mag(TAU * v.fl * 1e6 * CF)).toFixed(0)}% of the input.` }],
    ['h', 'The cut-off frequency'],
    ['eq2', ['\\omega_c = \\frac{1}{RC}'], ['|V_{out}| = \\frac{|V_{in}|}{\\sqrt{2}} = 0.71\\,|V_{in}|'], 'put $\\omega = 1/RC$ into the formula'],
    ['p', '$RC$ is a time, so $1/RC$ is a frequency. The name is a little misleading: nothing is cut off there. It is where the output starts to fall quickly.'],
  ], [
    ['h', 'Phase'],
    ['p', 'The output also falls behind the input. Theory and measurement:'],
    ['eq2', ['\\phi = \\arctan(\\omega R C)'], ['\\phi = \\omega\\,\\Delta t'], 'left: theory. Right: from the time shift you read on the scope, with $\\omega = 2\\pi f$'],
    ['plot', { h: 520, tag: 'THEORY · 1 kΩ and 0.033 µF', spec: (v) => { const k = TAU * 1e6 * CF; return { x: { min: 0, max: 20, step: 5, label: 'frequency, $f$ (kHz)' }, y: { min: 0, max: 100, step: 15, label: 'phase lag (degrees)' }, series: [{ c: RED, f: (f) => Math.atan(k * f) * DEG }, { kind: 'dot', c: ORANGE, pts: [[v.fl, Math.atan(k * v.fl) * DEG]] }], hlines: [{ y: 90, t: '90°, never reached' }, { y: 45, t: '45° at the cut-off', at: 0.5 }] }; }, cap: 'Zero shift at zero frequency, and closer and closer to 90° ($\\pi/2$) as the frequency grows.' }],
    ['steps', ['Drive the circuit with a sine wave. Put input and output on the scope.', 'Read both amplitudes and Δt.', 'Go up in frequency. The output shrinks and falls behind.', 'Change hertz to rad/s before you calculate φ.']],
    ['note', 'exam', 'Know the cut-off by heart: $\\omega_c = 1/RC$, 71%, 45°.'],
  ]] },
  { title: 'Collapsing the data', what: 'Non-dimensional parameters, Reynolds number', pages: [[
    ['p', 'You measure with two resistors, 2 kΩ and 1 kΩ. The smaller one moves the cut-off to a higher frequency, so you get two curves. Now define two numbers without units:'],
    ['eq2', ['x = \\omega R C'], ['\\frac{|V_{out}|}{|V_{in}|} = \\frac{1}{\\sqrt{1 + x^{2}}}'], 'no $R$, $C$ or $V_{in}$ left: one curve for every low-pass filter'],
    ['ctl', [nd]],
    ['plot', { h: 640, spec: (v) => { const n = v.nd === 1, m = (d, R) => d.map((q) => (n ? [q.x, q.r] : [q.f, 10 * q.r])), th = (R) => (f) => 10 * mag(TAU * f * 1000 * R * CF); return { x: n ? { min: 0, max: 9, step: 1, label: '$x = \\omega RC$' } : { min: 0, max: 21, step: 3, label: 'frequency, $f$ (kHz)' }, y: n ? { min: 0, max: 1.2, step: 0.2, label: '$|V_{out}|/|V_{in}|$' } : { min: 0, max: 12, step: 2, label: 'output amplitude (V)' }, series: [{ name: '1 kΩ', kind: 'dot', c: BLUE, pts: m(d1, 1000) }, { name: '2 kΩ', kind: 'dot', mark: 'sq', c: ORANGE, pts: m(d2, 2000) }, ...(n ? [{ name: 'theory', c: INK, w: 4, f: mag }] : [{ c: BLUE, w: 3, f: th(1000) }, { c: ORANGE, w: 3, f: th(2000) }])] }; }, cap: (v) => (v.nd ? '**Collapsed.** Every point falls on the same curve.' : 'Two resistors, two curves. Switch the axes above.') }],
    ['p', 'A radian has no unit either: an angle is arc length over radius, a distance over a distance.'],
    ['code', ['x1 = 2*pi*f1*1000*C;   y1 = Vout1./Vin;   % 1 kOhm data', 'x2 = 2*pi*f2*2000*C;   y2 = Vout2./Vin;   % 2 kOhm data', 'plot(x1, y1, "o", x2, y2, "s", x, 1./sqrt(1 + x.^2), "-")']],
  ], [
    ['h', 'Why aerospace engineers love this'],
    ['p', 'A Boeing 747 weighs about 700,000 lb, a small Cessna 3,000 lb, and a senior design model 50 lb. Their **lift and drag coefficients** are still similar, because those are non-dimensional.'],
    ['p', 'It also makes wind tunnels useful. A full-size jet does not fit, so you test a small model at the same **Reynolds number**:'],
    ['eq', 'Re = \\frac{\\rho\\,u\\,L}{\\mu}', '', 'density, speed and length over viscosity'],
    ['fig', { ...F2.reynolds, cap: 'The model is short, so something else has to grow. Water’s density is about 800 times that of air, which helps.' }],
    ['p', 'Heat transfer is full of numbers like these.'],
    ['table', { cap: 'What you plot in lab A4, for amplitude and again for phase.', head: ['Plot', 'Horizontal', 'Vertical'], rows: [['raw', '$f$ in Hz', '$|V_{out}|$ in V'], ['collapsed', '$\\omega RC$', '$|V_{out}|/|V_{in}|$'], ['phase, raw', '$f$ in Hz', 'φ in degrees'], ['phase, collapsed', '$\\omega RC$', 'φ']] }],
    ['note', 'key', 'Low-pass: small at high frequency. $\\omega_c = 1/RC$. Plot against $\\omega RC$ and all data fall on one line.'],
  ]] },
]);
export default [c5, c6, c7, c8];
void SOFT; void typeK;
