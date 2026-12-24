import { noise } from '../../engine/draw2d.js';
import { INK, SOFT, BLUE, ORANGE, GREEN, RED, breadboard, breadCap } from './figs.js';
import { rc } from './model.js';
const C = 33e-9, FS = [1, 2, 5, 8, 10, 12, 15, 20], VIN = 10, DEG = 180 / Math.PI;
const fr = { id: 'f', label: 'Frequency', type: 'slider', min: 1, max: 20, step: 0.1, value: 8.5, fmt: (v) => v.toFixed(1) + ' kHz' }, Rr = { id: 'R', label: 'Resistor', type: 'choice', options: ['1 kΩ', '2 kΩ'], value: 0 };
const ax = { id: 'ax', label: 'Horizontal axis', type: 'choice', options: ['frequency f', 'ωRC (collapsed)'], value: 0 };
const RD = { id: 'rd', label: 'Your resistance', type: 'slider', min: 400, max: 1500, step: 4, value: 824, fmt: (v) => v + ' Ω' };
const circ = { h: 400, draw(P) { P.ln([[300, 90], [300, 60], [560, 60], [560, 80]]); P.meter(300, 90, 300, 330, '~'); P.ln([[300, 330], [300, 350], [560, 350], [560, 330]]); P.res(560, 80, 560, 200); P.cap(560, 200, 560, 330); P.dot(560, 200); P.ln([[560, 200], [700, 200]]); P.dot(708, 200, true); P.gnd(560, 350); P.txt('$V_{in}(t)', 236, 222, { al: 'right', s: 38 }); P.txt('$V_{out}(t)', 730, 212, { s: 38 }); P.txt('$R', 510, 152, { al: 'right', s: 40 }); P.txt('$C', 510, 278, { al: 'right', s: 40 }); P.txt('CH1 reads here', 300, 34, { al: 'center', s: 27, c: SOFT }); P.txt('CH2 reads here', 730, 160, { s: 27, c: SOFT }); P.txt('C = 0.033 µF', 840, 290, { s: 32 }); P.txt('R = 1 kΩ, then 2 kΩ', 840, 335, { s: 32 }); } };
const screen = { h: 640, live: true, draw(P, W, h, v) {
  const R = v.R ? 2000 : 1000, f = v.f * 1000, m = rc.mag(f, R, C), lag = rc.lag(f, R, C), dt = lag / (2 * Math.PI * f) * 1e6, per = 9, a0 = 0.5; P.scope(40, 0, W - 80, 560, { traces: [{ c: '#f2d13a', f: (t) => 2.5 * Math.sin((t - a0) / per * 2 * Math.PI) }, { c: '#35c9d6', f: (t) => 2.5 * m * Math.sin((t - a0) / per * 2 * Math.PI - lag) }], cursors: [a0, a0 + per * lag / (2 * Math.PI)], notes: [[`Δ ${dt.toFixed(2)} µs`, 9.7, 0.65, '#ff9a4a', 'right'], ['CH1 amplitude 10.0 V', 0.3, 7.7, '#f2d13a'], [`CH2 amplitude ${(10 * m).toFixed(2)} V`, 9.7, 7.7, '#35c9d6', 'right']] });
  P.txt(`one period = ${(1e6 / f).toFixed(1)} µs      phase = 360 f Δt = ${(lag * DEG).toFixed(1)}°      f / f_c`.replace(' f_c', ' cut-off') + ` = ${(f / rc.fc(R, C)).toFixed(2)}`, W / 2, 614, { al: 'center', s: 31 });
} };
const sim = (R, seed) => { const n = noise(seed); return FS.map((k) => ({ f: k * 1000, V: VIN * rc.mag(k * 1000, R, C) * (1 + 0.012 * n()), p: rc.lag(k * 1000, R, C) + 0.015 * n() })); }, d1 = sim(1000, 4), d2 = sim(2000, 9), wrc = (f, R) => 2 * Math.PI * f * R * C;
const two = (y, th, scale) => (v) => { const col = v.ax === 1, X = (q, R) => (col ? wrc(q, R) : q / 1000), s = [{ name: 'R = 1 kΩ, simulated', kind: 'dot', c: BLUE, pts: d1.map((q) => [X(q.f, 1000), y(q, col)]) }, { name: 'R = 2 kΩ, simulated', kind: 'dot', mark: 'sq', c: ORANGE, pts: d2.map((q) => [X(q.f, 2000), y(q, col)]) }]; if (col) s.push({ name: 'theory', c: INK, f: (w) => th(w, true) }); else s.push({ name: 'theory, 1 kΩ', c: BLUE, f: (f) => th(wrc(f * 1000, 1000)) }, { name: 'theory, 2 kΩ', c: ORANGE, dash: [16, 10], f: (f) => th(wrc(f * 1000, 2000)) }); return { x: col ? { min: 0, max: 9, step: 1, label: 'dimensionless frequency, $\\omega RC$' } : { min: 0, max: 21, step: 5, label: 'frequency, $f$ (kHz)' }, series: s, ...scale(col) }; };
const amp = two((q, c) => (c ? q.V / VIN : q.V), (w, c) => (c ? 1 : VIN) / Math.hypot(1, w), (c) => ({ y: c ? { min: 0, max: 1.1, step: 0.2, label: 'amplitude ratio, $V_{out}/V_{in}$' } : { min: 0, max: 11, step: 2, label: 'output amplitude, $V_{out}$ (V, scope)' } })), pha = two((q, c) => (c ? q.p : q.p * DEG), (w, c) => Math.atan(w) * (c ? 1 : DEG), (c) => ({ legend: 'br', y: c ? { min: 0, max: 1.8, step: 0.2, label: 'phase lag, φ (rad)' } : { min: 0, max: 100, step: 20, label: 'phase lag, φ (degrees)' } }));
const tab = (R) => (R === 1000 ? d1 : d2).slice().reverse().map((q) => [String(q.f / 1000), '', (10 * rc.mag(q.f, R, C)).toFixed(2), '', (rc.lag(q.f, R, C) / (2 * Math.PI * q.f) * 1e6).toFixed(1)]);
export const lessons = (open) => [open, { id: 'a4-r1', title: 'Part I: Low-pass filter', pages: [[
  ['p', 'Until now voltages stood still. Here they swing. A resistor and a capacitor let slow signals through and hold fast ones back: a filter that keeps the bass and drops the treble.'],
  ['fig', { ...circ, cap: '**Manual Fig. 1.** The low-pass filter. $V_{out}$ is the voltage across the capacitor.' }],
  ['eq', '|V_{out}| = \\frac{1}{\\sqrt{1 + (\\omega RC)^{2}}}\\,|V_{in}|', '(1)', '$V_{in}(t) = \\frac{1}{2} V_{pp}\\sin(2\\pi f t)$, with $\\omega = 2\\pi f$ in rad/s'],
  ['eq', '\\phi = \\arctan(\\omega RC), \\qquad \\phi = \\omega\\,\\Delta t', '(2)', 'how far the output lags behind the input'],
  ['eq2', ['\\omega_c = \\frac{1}{RC}'], ['f_c = \\frac{1}{2\\pi RC}'], 'the cut-off: the output is down to 71% and lags by 45°'],
  ['table', { head: ['Resistor', '$RC$', 'Cut-off $f_c$'], rows: [1000, 2000].map((R) => [`${R / 1000} kΩ`, `${(R * C * 1e6).toFixed(0)} µs`, `${(rc.fc(R, C) / 1000).toFixed(2)} kHz`]) }],
], [
  ['h', 'Condensed procedure'],
  ['steps', ['Build Fig. 1 with a checked 1 kΩ resistor and 0.033 µF. Black minigrabbers always go to ground.', 'Function generator: sine, load impedance High Z, 10 V peak-to-peak, 20 kHz. Use the T to send it to the circuit and to CH1.', '$V_{out}$ goes to CH2. Turn the output on and press Autoset.', 'Center both waves vertically. Scale so one period fills the screen and no peak is cut off.', 'Measure: add Amplitude for CH1 and CH2.', 'Cursor: put a where CH1 rises through the midline and b where CH2 does. The gap is Δt.', 'Fill Table 1a from 20 kHz down to 1 kHz. Swap in 2 kΩ and fill Table 1b.']],
  ['fig', { ...screen, cap: '**Manual Fig. 2.** The scope screen, redrawn live. CH1 (yellow) is the input and CH2 (blue) the output. The manual’s photo shows Δ 19.70 µs.' }],
  ['ctl', [fr, Rr]],
]] }, { id: 'a4-r2', title: 'Results: amplitude and phase', pages: [[
  ['plot', { h: 620, spec: amp, cap: (v) => (v.ax ? '**Deliverable 3.** Dividing by $V_{in}$ and using ωRC puts both resistors on one curve.' : '**Deliverable 1.** Output amplitude against frequency. The larger resistor cuts off sooner.') }],
  ['ctl', [ax]],
  ['plot', { h: 620, spec: pha, cap: (v) => (v.ax ? '**Deliverable 4.** Phase in radians against ωRC. It passes $\\pi/4$ at $\\omega RC = 1$ and levels off at $\\pi/2$.' : '**Deliverable 2.** Phase in degrees, from $φ = 360 f Δt$ with $f$ in Hz.') }],
], [
  ['table', { cap: '**Table 1a.** $R$ = 1 kΩ. Blank columns are for your readings.', head: ['$f$ (kHz)', '$V_{out}$ read (V)', 'expected (V)', 'Δt read (µs)', 'expected (µs)'], s: 31, rows: tab(1000) }],
  ['table', { cap: '**Table 1b.** R = 2 kΩ.', head: ['$f$ (kHz)', '$V_{out}$ read (V)', 'expected (V)', 'Δt read (µs)', 'expected (µs)'], s: 31, rows: tab(2000) }],
  ['note', 'expect', 'CH1 stays at 10 V at every frequency. The scope’s Amplitude reading is the full height of the wave, so it shows 10 V for a wave that peaks at 5 V. The tables and the first plot use that reading. The ratio $V_{out}/V_{in}$ is the same either way.'],
  ['note', 'why', 'Time lag shrinks as frequency rises, while phase grows. A lag of 12 µs is a small part of a long period but almost a quarter of a short one.'],
]] }, { id: 'a4-r3', title: 'Part II: Design a filter', pages: [[
  ['p', 'Design a filter with a cut-off of 6 kHz, within 10%, using at most two resistors and two capacitors from the lab.'],
  ['eq', 'R = \\frac{1}{2\\pi f_c C} = \\frac{1}{2\\pi\\,(6000\\,\\mathrm{Hz})(0.033\\times 10^{-6}\\,\\mathrm{F})} = 804\\,\\Omega'],
  ['table', { cap: '**Ways to get close to 804 Ω** with resistor values used in these labs.', head: ['Resistors', 'Total', 'Cut-off', 'Off by'], rows: [['1 kΩ and 4.7 kΩ in parallel', 1e3 * 4.7e3 / 5.7e3], ['1 kΩ alone', 1000], ['470 Ω and 470 Ω in series', 940], ['470 Ω and 100 Ω in series', 570], ['2 kΩ and 2 kΩ in parallel', 1000]].map(([t, R]) => { const f = rc.fc(R, C); return [t, R.toFixed(0) + ' Ω', (f / 1000).toFixed(2) + ' kHz', `${f > 6000 ? '+' : ''}${((f / 6000 - 1) * 100).toFixed(0).replace('-', '−')}%${Math.abs(f / 6000 - 1) < 0.1 ? ' ✓' : ''}`]; }), w: [2.4, 1, 1.2, 1] }],
  ['steps', ['Sketch your circuit with its values.', 'Set the generator to your cut-off frequency. $|V_{out}|$ should be 0.707 of $|V_{in}|$.', 'Record $|V_{in}|$ and $|V_{out}|$ at 10 or more frequencies from 0 to 15 kHz. No phase is needed.', 'Finish: remove the circuit and press Default Setup on the scope.']],
], [
  ['plot', { h: 660, spec: (v) => { const n = noise(15), f = [0.5, 1.5, 3, 4.5, 5.5, 6, 7, 8.5, 10, 12.5, 15]; return { x: { min: 0, max: 16, step: 2, label: 'frequency, $f$ (kHz)' }, y: { min: 0, max: 1.1, step: 0.2, label: 'amplitude ratio, $V_{out}/V_{in}$' }, series: [{ name: 'simulated data', kind: 'dot', c: BLUE, pts: f.map((k) => [k, rc.mag(k * 1000, v.rd, C) * (1 + 0.012 * n())]) }, { name: 'theory', c: ORANGE, f: (k) => rc.mag(k * 1000, v.rd, C) }], vlines: [{ x: 6, t: 'target 6 kHz', at: 0.92 }], hlines: [{ y: Math.SQRT1_2, t: '0.707', at: 0.9 }] }; }, cap: (v) => { const f = rc.fc(v.rd, C) / 1000, ok = Math.abs(f / 6 - 1) < 0.1; return `**Deliverable 5.** The filter you designed: R = ${v.rd} Ω gives a cut-off of ${f.toFixed(2)} kHz, ${ok ? 'inside' : '**outside**'} the 10% limit.`; } }],
  ['ctl', [RD]],
  ['note', 'expect', 'The curve is smooth, with no sharp edge at 6 kHz. At 12 kHz, twice the cut-off, 45% of the amplitude still gets through. A single RC pair only weakens high notes gradually.'],
  ['h', 'Which part does the output cross?'],
  ['p', 'Take the output across the capacitor for a low-pass filter. Taken across the resistor, the same two parts make a high-pass filter.'],
]] }, { id: 'a4-r4', title: 'What the A4 memo needs', pages: [[
  ['check', ['$|V_{out}|$ against $f$ for both resistors, with theory.', 'Phase in degrees against $f$ for both resistors, with theory. Keep it between −180° and 180°.', '$V_{out}/V_{in}$ against ωRC. Both data sets fall on one curve.', 'Phase in radians against ωRC, collapsed in the same way.', '$V_{out}/V_{in}$ against $f$ for your own filter, with a vertical line at 6 kHz.', 'Legends on every plot. Theory always as a smooth, continuous line.']],
  ['note', 'tip', '$f$ is in Hz and ω is in rad/s. Mixing them up puts the curve off by a factor of 6.28, the most common mistake in this memo.'],
  ['h', 'Equipment'],
  ['p', 'Tektronix AFG3021C function generator, Tektronix MDO3012 oscilloscope, powered breadboard and wires, 2 BNC-to-grabber cables, 3 BNC cables, BNC T connector, resistors, 0.033 µF capacitor.'],
], [
  ['h', 'The breadboard'],
  ['fig', { ...breadboard(560), cap: breadCap('Fig. 3 (Appendix B)') }],
  ['h', 'Why collapse the data?'],
  ['p', 'Frequency, resistance and capacitance only ever act together, as ωRC. Plot against that one number and every RC filter ever built lies on the same curve. Fluid mechanics and heat transfer use the same trick, with the Reynolds and Biot numbers.'],
]] }];
void GREEN; void RED;
