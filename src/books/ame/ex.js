import { noise } from '../../engine/draw2d.js';
import { BLUE, ORANGE } from './figs.js';
import { examViews, gateCircuit } from './drawings.js';
import { tek } from './parts.js';
import { drop } from './model.js';
const dh = { id: 'dh', label: 'Drop Δh', type: 'slider', min: 5, max: 20, step: 0.5, value: 10, fmt: (v) => v.toFixed(1) + ' cm' }, D = { id: 'D', label: 'Pendulum D', type: 'slider', min: 2, max: 6, step: 0.1, value: 4, fmt: (v) => v.toFixed(1) + ' cm' }, loss = { id: 'k', label: 'Speed lost', type: 'slider', min: 0, max: 15, step: 1, value: 4, fmt: (v) => v + '%' };
const w = (v) => v.D / 100 / (drop(v.dh / 100) * (1 - (v.k ?? 4) / 100));
export const lessons = (open) => [open, { id: 'ex-r1', title: 'The photogate and the pulse', pages: [[
  ['p', 'The in-lab exam: 50 minutes, on your own. Build a light gate from a laser and a photocell, time a pendulum through it, and compare its speed with theory.'],
  ['fig', { ...examViews, cap: '**Manual Fig. 1.** The pendulum falls by Δh and cuts the laser beam at the bottom, where it is fastest.' }],
  ['h', 'Pre-lab: the theory'],
  ['eq', 'm g\\,\\Delta h = \\frac{1}{2}\\,m v_f^{2} \\qquad\\Rightarrow\\qquad v_f = \\sqrt{2 g\\,\\Delta h}', '', 'height energy becomes motion energy, starting from rest'],
  ['eq', 'v_f = \\frac{D}{\\Delta t}', '', 'measured speed: pendulum diameter over the width of the pulse'],
  ['fig', { ...gateCircuit, cap: '**Manual Fig. 2.** The photocell circuit. Bright light lowers the cell’s resistance, so $V_{out}$ rises. It passes 6 V when the cell drops below 470 Ω.' }],
], [
  ['note', 'caution', 'Never look into the laser or aim it at anyone’s eyes.'],
  ['h', 'Condensed procedure'],
  ['steps', ['Check the supplies. Sketch the circuit. Measure the diameter $D$ at the widest point.', 'Read your Δh from the whiteboard. Work out the start height: $h_i = h_f + Δh$.', 'Build Fig. 2 with a checked resistor. Test it by covering the cell.', 'Mount the photocell and laser on the 1-2-3 blocks, level with the center of the brass disc. Laser: white to 5 V, gray to ground. **Show the instructor.**', 'Scope CH1: DC coupling, 5 V per division, 10 to 40 ms per division.', 'Trigger: falling edge, Normal mode, level 6 to 7 V, just under the lit voltage.', 'Lift to $h_i$, press Single, let go. Repeat to be sure.', 'Cursors at the top edges of the dip give Δt. Save the screen image.', 'Work out $v_f$. Then take **5 more** heights spread over 5 to 20 cm.', 'Plot, email the results, and have the notebook graded **before** you take anything apart.']],
  ['fig', { h: 470, live: true, draw(P, W, h, v) { const t = w(v) * 1000, s = t > 60 ? 40 : 20, c = 5, q = t / s, sm = (x) => 1 / (1 + Math.exp(-x * 9)); tek(P, 60, 0, W - 120, 470, { traces: [{ f: (x) => (8 - 4.6 * sm(x - c + q / 2) * (1 - sm(x - c - q / 2))) / 5 - 1 }], cursors: [c - q / 2 - 0.12, c + q / 2 + 0.12], state: 'Stop', zero: [-1], read: [['Δt', '', t.toFixed(1) + ' ms']], readW: 220, ch: ['5.00 V'], time: s + '.0 ms / div', trig: '1  ↓  7.00 V' }); }, cap: '**Expected scope view** (sketch, not a capture). Change the drop to see the pulse narrow.' }],
  ['ctl', [dh, D]],
]] }, { id: 'ex-r2', title: 'Results: speed against drop', pages: [[
  ['plot', { h: 680, spec: (v) => { const n = noise(19); return { x: { min: 0, max: 22, step: 5, label: 'drop in height, $\\Delta h$ (cm)' }, y: { min: 0, max: 2.5, step: 0.5, label: 'speed at the bottom, $v_f$ (m/s)', f: (q) => q.toFixed(1) }, legend: 'tl', series: [{ name: 'simulated data', kind: 'dot', c: BLUE, pts: [5, 8, 11, 14, 17, 20].map((q) => [q, drop(q / 100) * (1 - v.k / 100) * (1 + 0.015 * n())]) }, { name: 'theory', c: ORANGE, f: (q) => drop(q / 100) }] }; }, cap: '**Deliverable 3.** Speed at the bottom against drop. Six points and the theoretical curve.' }],
  ['ctl', [loss, D, dh]],
  ['table', { cap: (v) => `**Notebook table** for D = ${v.D.toFixed(1)} cm.`.toString(), head: ['Δh (cm)', 'Theory $v_f$ (m/s)', 'Expected Δt (ms)'], rows: (v) => [5, 10, 15, 20].map((q) => [String(q), drop(q / 100).toFixed(2), (v.D / 100 / drop(q / 100) / (1 - v.k / 100) * 1000).toFixed(1)]) }],
], [
  ['note', 'expect', 'Speeds of about 1 to 2 m/s, on a curve that rises quickly and then flattens. Doubling the height gives 1.41 times the speed. Points usually sit a little **below** the theory because of bearing friction, air drag and the motor’s drag.'],
  ['note', 'why', 'A CdS cell is slow. Its datasheet lists 25 to 60 ms to respond in dim light, as long as the pulse itself. The bright laser speeds it up, but the edges still look rounded. Put both cursors at the same level, at the top edges of the dip.'],
  ['h', 'A second reason for a gap'],
  ['p', 'The formula treats the pendulum as a point. Its rod and hub have mass too, but they move more slowly, so the brass weight is not carrying all the energy.'],
  ['h', 'What to send'],
  ['check', ['Scope screenshot showing the pulse and the time and date stamp.', 'In the email: assigned Δh (cm), pulse width Δt (ms) and speed $v_f$ (m/s).', 'Plot of $v_f$ against Δh with the theoretical curve, as a PDF, JPG or PNG.', 'Subject line as the procedure asks, to all three people it names.', 'Lab notebook signed. Bench cleared, thumb drive returned.']],
  ['p', '**Equipment.** Oscilloscope, BNC to minigrabber cable, DMM, breadboard, resistor kit, CdS photocell (PDV-P8101), red laser module, two 1-2-3 blocks with magnetic clothes pins, pendulum apparatus, metric tape measure.'],
]] }];

