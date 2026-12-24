import { noise } from '../../engine/draw2d.js';
import { BLUE, ORANGE } from './figs.js';
import { pendulumFig } from './drawings.js';
import { encFig, cytron } from './wiring.js';
import { pend, driven, swing, TQ, M10, D2R } from './model.js';
const R = { id: 'R', label: 'Radius R', type: 'slider', min: 0.12, max: 0.35, step: 0.005, value: 0.2, fmt: (v) => v.toFixed(3) + ' m' }, l1 = { id: 'l1', label: 'Decay λ, shorted', type: 'slider', min: 0.3, max: 3, step: 0.05, value: 1, fmt: (v) => v.toFixed(2) + ' 1/s' }, l2 = { id: 'l2', label: 'Decay λ, open', type: 'slider', min: 0.05, max: 1, step: 0.05, value: 0.25, fmt: (v) => v.toFixed(2) + ' 1/s' }, w = { id: 'w', label: 'Drive frequency ω', type: 'slider', min: 1, max: 14, step: 0.1, value: 4, fmt: (v) => v.toFixed(1) + ' rad/s' };
const sm = { id: 'full', label: 'Model', type: 'choice', options: ['small angle', 'full sin θ'], value: 0 };
const trace = (v, lam, th0 = 45) => { if (v.full) return swing(v.R, lam, th0 * D2R, 6).filter((_, i) => i % 5 === 0).map(([t, a]) => [t, a / D2R]); const p = pend(v.R, lam), q = []; for (let t = 0; t <= 6; t += 0.02) q.push([t, th0 * Math.exp(-lam * t) * Math.cos(p.wd * t)]); return q; };
const step = (p) => p.map(([t, a]) => [t, Math.round(a / (360 / 466)) * 360 / 466]);
export const lessons = (open) => [open, { id: 'a10-r1', title: 'Part I: Response to an impulse', pages: [[
  ['p', 'Lift a pendulum, let go, and it swings back and forth while friction slowly wins. Any system with this kind of equation has a natural frequency and a damping ratio.'],
  ['eq', '\\frac{d^{2}y}{dt^{2}} + 2\\zeta\\omega_n\\,\\frac{dy}{dt} + \\omega_n^{2}\\,y = f(t)', '(1)', 'it rings at $\\omega_d = \\omega_n\\sqrt{1 - \\zeta^{2}}$'],
  ['fig', { ...pendulumFig, cap: '**Manual Fig. 1.** (a) Forces on the pendulum. (b) The encoder: two sensors on a striped wheel. Which one changes first tells you the direction.' }],
  ['eq', 'm R^{2}\\ddot{\\theta} = -m g R\\sin\\theta - \\gamma R^{2}\\dot{\\theta}', '(2)'],
  ['eq', '\\ddot{\\theta} + \\frac{\\gamma}{m}\\,\\dot{\\theta} + \\frac{g}{R}\\,\\theta = 0', '(3)', 'for small angles, where $\\sin\\theta \\approx \\theta$'],
  ['eq', '\\theta(t) = \\theta_0\\,e^{-\\lambda t}\\cos(\\omega_d t)', '(4)', '$\\lambda = \\gamma/2m$ is the decay constant and $\\omega_d = \\sqrt{g/R - \\lambda^{2}}$ the ringing frequency'],
  ['eq2', ['\\omega_n = \\sqrt{\\frac{g}{R}}', '(5)'], ['\\zeta = \\frac{\\lambda}{\\omega_n}', '(6)']],
], [
  ['h', 'Condensed procedure'],
  ['fig', { ...encFig, cap: '**Manual Fig. 2.** Encoder wiring: green to GND, blue to 5V, yellow to pin 8, white to pin 9. A single jumper joins the motor’s red and black wires.' }],
  ['steps', ['Clamp the mount to the bench. Measure from the shaft to the center of the brass weight. The mass is 0.147 kg.', 'Wire the encoder. **Short** the red and black motor wires together.', 'Open the Part 1 Encoder code. In Manage Libraries install QuadratureEncoder and EnableInterrupt. Upload.', 'Serial Monitor at 9600: time (s), count, angle (degrees).', 'Let it hang still, press reset so that rest is 0°, and check that the angles look right.', 'Clear, reset, lift to about 45° and let go. Save the data as .txt.', 'Remove the shorting jumper and repeat. Save under another name.']],
  ['note', 'why', 'A motor turned by hand is a generator. With its wires joined, the current it makes flows freely and pushes back on the motion. This is electromagnetic braking. With the wires open there is no current, so only friction is left.'],
  ['p', 'The radius of gyration $R$ comes out a little different from your ruler reading, because the rod and hub have mass too.'],
]] }, { id: 'a10-r2', title: 'Results: ringing down', pages: [[
  ['plot', { h: 660, spec: (v) => ({ x: { min: 0, max: 6, step: 1, label: 'time since release, $t$ (s)' }, y: { min: -50, max: 60, step: 10, label: 'angle, $\\theta$ (degrees)' }, series: [{ name: 'motor shorted', c: BLUE, pts: step(trace(v, v.l1)) }, { name: 'motor open', c: ORANGE, pts: step(trace(v, v.l2)), w: 4, dash: [16, 8] }] }), cap: '**Deliverable 1.** Both releases on one plot, shifted to start together at t = 0. The small steps are single encoder counts.' }],
  ['ctl', [R, l1, l2, sm]],
  ['note', 'expect', 'Both swing at nearly the same rate, but the shorted motor dies out much sooner. Released from 45°, the first swings take about 4% longer than the small-angle formula says. Switch the model to see it.'],
], [
  ['table', { cap: '**Deliverable 2.** Parameters for the shorted pendulum. The last column follows from the settings on the left.', head: ['Quantity', 'How to get it', 'Yours', 'Example'], w: [1.7, 2.6, 0.8, 1.2], s: 31, rows: (v) => { const p = pend(v.R, v.l1); return [['a. Half-life', 'time for the peaks to halve', '', p.half.toFixed(2) + ' s'], ['b. Decay constant λ', '0.693 ÷ half-life', '', v.l1.toFixed(2) + ' s⁻¹'], ['c. Ringing $ω_d$', '$2\\pi / T$, with $T$ the time for one swing', '', p.wd.toFixed(2) + ' rad/s'], ['d. Radius $R$', '$g / (ω_d^2 + λ^2)$', '', v.R.toFixed(3) + ' m'], ['e. Damping ratio ζ', '$λ / \\sqrt{ω_d^2 + λ^2}$', '', p.z.toFixed(3)], ['Drag coefficient γ', '2mλ', '', p.gamma.toFixed(3) + ' kg/s']]; } }],
  ['h', 'Reading the data'],
  ['list', ['Mark every positive peak. Time from first to last, divided by the number of swings, gives the period.', 'Plot $\\ln\\theta_{peak}$ against time. The slope is $-λ$.', 'Use later, smaller swings for $ω_d$. They fit the small-angle theory better.']],
  ['note', 'expect', (v) => `ζ is ${pend(v.R, v.l1).z.toFixed(2)} here. Anything below 1 is **underdamped**: it swings past the middle. At 1 or more it would creep back without crossing.`],
  ['p', 'Is $R$ reasonable? It should be close to the distance you measured with the ruler, usually slightly less because the rod’s mass sits closer to the shaft.'],
]] }, { id: 'a10-r3', title: 'Part II: Driven by a motor', pages: [[
  ['p', 'Now the motor pushes with a torque that swings like a sine wave. After a few cycles the pendulum settles into the motor’s rhythm, not its own.'],
  ['fig', { ...cytron, cap: '**Manual Fig. 3.** The H-bridge board sets the motor’s strength (PWM) and direction (DIR).' }],
  ['steps', ['Unplug the USB cable. Wire the three signal leads, then the motor, then the supply with thick 20 gauge wire. Leave no stray strands.', 'Upload the Part 2 Power Modulation code. Turn on the supply and the pendulum starts to swing.', 'Serial Monitor: time, angle, torque (N·m), PWM strength. Check that they make sense.', 'Clear, reset, record a full run, save as .txt and send to your partner.']],
  ['note', 'check', 'Step 3 and Fig. 3 say **5 V** DC for the motor supply, while the equipment list says **12 V**. The demo uses 5 V, so use that unless the instructor says otherwise.'],
], [
  ['eq', '\\ddot{\\theta} + \\frac{\\gamma}{m}\\,\\dot{\\theta} + \\frac{g}{R}\\,\\theta = \\frac{|\\tau_m|}{m R^{2}}\\,\\sin(\\omega t)', '(7)', 'peak motor torque $|\\tau_m| = 0.112$ N·m'],
  ['eq', '\\theta(t) = \\frac{|\\tau_m|\\,\\sin(\\omega t + \\phi)}{m R^{2}\\sqrt{(\\omega_n^{2} - \\omega^{2})^{2} + (2\\zeta\\omega_n\\omega)^{2}}}', '(8)', 'in radians'],
  ['eq', '\\phi = \\begin{cases} -\\arctan\\left(\\dfrac{2\\zeta\\omega_n\\omega}{\\omega_n^{2} - \\omega^{2}}\\right) & \\text{if } \\omega < \\omega_n \\\\[14pt] -\\pi - \\arctan\\left(\\dfrac{2\\zeta\\omega_n\\omega}{\\omega_n^{2} - \\omega^{2}}\\right) & \\text{if } \\omega > \\omega_n \\end{cases}', '(9)'],
  ['note', 'check', 'These differ from the manual in two places. Its (8) prints $-(2\\zeta\\omega)^{2}$ under the root. Solving (7) gives $+(2\\zeta\\omega_n\\omega)^{2}$, and the units only match that way. Its (9) has no minus sign for $\\omega < \\omega_n$, but the pendulum always lags, and the manual’s own $\\phi = -\\omega\\Delta t$ is negative.'],
  ['plot', { h: 520, tag: 'EXPECTED · from equation (8)', spec: (v) => ({ x: { min: 0, max: 14, step: 2, label: 'drive frequency, $\\omega$ (rad/s)' }, y: { min: 0, max: 120, step: 20, label: 'amplitude, $|\\theta|$ (degrees)' }, series: [{ name: 'theory', c: BLUE, f: (q) => driven(v.R, v.l1, q).amp / D2R }, { name: 'your setting', kind: 'dot', c: ORANGE, pts: [[v.w, driven(v.R, v.l1, v.w).amp / D2R]] }], vlines: [{ x: pend(v.R, v.l1).wn, t: 'natural frequency', at: 0.1, al: pend(v.R, v.l1).wn > 7 ? 'right' : 'left' }] }), cap: 'Resonance. Drive it near its own frequency and the swing grows large. The small-angle theory stops being accurate above about 30°.' }],
  ['ctl', [w, R, l1]],
]] }, { id: 'a10-r4', title: 'Results: torque and angle', pages: [[
  ['plot', { h: 640, spec: (v) => { const d = driven(v.R, v.l1, v.w), T = 2 * Math.PI / v.w, A = d.amp / D2R, r = Math.max(5, Math.ceil(A * 1.95 / 10) * 10), n = noise(41), p = []; for (let i = 0; i <= 360; i++) { const t = 3 * T * i / 360; p.push([t, A * Math.sin(v.w * t + d.phase) + 0.012 * A * n()]); } const st = 3 * T > 6 ? 2 : 3 * T > 3 ? 1 : 0.5; return { x: { min: 0, max: 3 * T, step: st, label: 'time in steady swing (s)' }, y: { min: -0.24, max: 0.24, step: 0.08, label: 'motor torque, $\\tau_m$ (N·m), solid', f: (q) => q.toFixed(2).replace('-', '−') }, y2: { min: -r, max: r, step: r / 2, label: 'angle, $\\theta$ (degrees), dashed' }, series: [{ name: 'torque (left axis)', c: ORANGE, f: (t) => TQ * Math.sin(v.w * t) }, { name: 'angle (right axis)', right: true, c: BLUE, dash: [18, 10], pts: p }] }; }, cap: '**Deliverable 3.** Three steady cycles of torque and angle, both centered on zero.' }],
  ['ctl', [w, R, l1]],
  ['table', { cap: '**Deliverable 4.** Driven pendulum.', head: ['Quantity', 'Yours', 'Example'], w: [2.6, 0.9, 1.1], rows: (v) => { const d = driven(v.R, v.l1, v.w); return [['a. Amplitude, theory: equation (8)', '', (d.amp / D2R).toFixed(1) + '°'], ['b. Amplitude, measured from the plot', '', 'near a'], ['c. Phase, theory: equation (9)', '', (d.phase / D2R).toFixed(0).replace('-', '−') + '°'], ['d. Phase, measured: $\\phi = -\\omega\\Delta t$', '', 'near c'], ['Time lag Δt', '', (-d.phase / v.w).toFixed(3) + ' s']]; } }],
], [
  ['note', 'expect', 'Below the natural frequency the angle nearly keeps step with the torque. At the natural frequency it lags by 90°. Above it, the pendulum moves against the push, close to 180° behind, and hardly swings.'],
  ['h', 'What the A10 memo needs'],
  ['check', ['Angle against time, motor shorted and open, on one plot starting at t = 0.', 'Table: half-life, λ, $ω_d$, $R$ and ζ for the shorted case.', 'Torque and angle against time for 2 or 3 steady cycles, with yyaxis left and right, both centered.', 'Table: amplitude and phase, theory against measured, phase in degrees.', 'Does $R$ seem reasonable?', 'Does shorting the motor change the motion, and why?', 'Is the pendulum underdamped or overdamped?']],
  ['note', 'tip', 'Turn Δt into degrees with ω in rad/s: multiply ωΔt by 57.3. Measure Δt between matching upward zero crossings, where the lines are steepest.'],
  ['p', '**Equipment.** Blue pendulum apparatus, 20 gauge wires, jumper wires, Cytron MD10C driver board, C-clamp, ruler, DC supply with kill switch, Arduino UNO, USB cable.'],
]] }];
 void M10;
