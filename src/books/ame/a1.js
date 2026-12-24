import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, BLUE, ORANGE, TAN } from './figs.js';
import { G, incline, D2R } from './model.js';
const ang = { id: 'th', label: 'Incline angle', type: 'slider', min: 2, max: 20, step: 0.5, value: 6, fmt: (v) => v.toFixed(1) + '°' }, err = { id: 'e', label: 'Timing scatter', type: 'slider', min: 0, max: 30, step: 1, value: 6, fmt: (v) => v + ' ms' };
export function fit(v) { const n = noise(3), a = incline.a(v.th), pts = [[0, 0]]; for (let i = 1; i <= 5; i++) { let s = 0; for (let k = 0; k < 5; k++) s += incline.t(i / 10, v.th) + n() * v.e / 1000; pts.push([s / 5, i / 10]); } const f = polyfit(pts, 2), s = 5 / 7 * Math.sin(v.th * D2R); return { pts, ...f, a, g: 2 * f.c[2] / s, dg: 2 * f.ci[2] / s }; }
const r2 = (g, d) => { if (!isFinite(d) || d < 1e-6) return g.toFixed(2); const k = Math.max(0, 1 - Math.floor(Math.log10(d))); return `${g.toFixed(k)} ± ${d.toFixed(k)}`; };
const plane = { h: 430, draw(P) {
  const A = [250, 60], B = [250, 360], C = [900, 360]; P.ln([A, B, C], { close: true, fill: TAN, w: 5 }); P.dim(205, 60, 205, 360, '$H', { dx: -36 }); P.dim(250, 400, 900, 400, '$L', { bg: '#fbfaf6', dy: 12 }); P.circ(900, 360, 120, { a0: Math.PI, a1: Math.PI + 0.43, c: INK, w: 3 }); P.txt('$θ', 735, 340, { s: 38 });
  P.circ(262, 32, 30, { fill: '#e6e2d8' }); for (const [x, y, t] of [[330, 20, 'Photogate A'], [650, 168, 'Photogate B']]) { P.box(x, y, 34, 96, { fill: '#8f9298', r: 6 }); P.txt(t, x + 50, y + 28, { s: 31, b: true }); } P.dim(352, 140, 646, 276, '$x', { dy: 34, dx: -22 });
} };
export const lessons = (open) => [open, { id: 'a1-r1', title: 'Part I: Galileo’s inclined plane', pages: [[
  ['p', 'Roll a ball down a ramp. Time how long it takes to cover a distance $x$, for five distances. Then use the shape of the curve to work out $g$.'],
  ['fig', { ...plane, cap: '**Manual Fig. 1.** The ramp. The ball starts a timer at photogate A and stops it at photogate B, a distance $x$ away.' }],
  ['eq', 'x(t) = \\frac{1}{2}\\left(\\frac{5}{7}\\,g\\sin\\theta\\right)t^{2} + v_0\\,t + x_0', '(1)', '$v_0$ is the speed and $x_0$ the position at $t = 0$'],
  ['note', 'why', 'A block sliding without friction would have acceleration $g sin θ$. A solid ball also has to spin, and that takes 2/7 of the energy, so only 5/7 of $g sin θ$ is left to speed it up.'],
  ['eq', '\\theta = \\arctan\\left(\\frac{H}{L}\\right)', '', 'or the arcsine of $H$ over the length of the ramp itself'],
], [
  ['h', 'Condensed procedure'],
  ['steps', ['**Angle.** Measure the legs $H$ and $L$ and work out $θ$.', '**Photogate A** goes near the top of the ramp, on DIG 1. **Photogate B** goes 10 cm further down, on DIG 2. Both beams must cross the center of the ball.', '**LabQuest.** File > New. In Sensor Setup choose Photogate for DIG 1 and DIG 2. In Data Collection choose Photogate timing, Pulse mode, and end with the stop button. The gate distance you type does not matter.', '**Release.** Press play. Hold the ball just behind A, let go, and write down the Pulse Time.', '**Repeat** 5 times for each $x$, and average.', '**Move B** 10 cm further each time, up to $x$ = 50 cm.', 'Have the TA sign the notebook.']],
  ['note', 'tip', 'Start the ball as close to A as you can without tripping it. The red light shows when the beam is broken. If you trip A by accident, break beam B with your hand to reset the clock.'],
  ['table', { cap: '**Notebook table.** Distance against time, with the time equation (1) predicts for the angle below.', head: ['$x$ (cm)', '$t_1$ to $t_5$ (s)', 'Average (s)', 'Expected $t$ (s)'], w: [1, 1.6, 1.2, 1.4], rows: (v) => [10, 20, 30, 40, 50].map((x) => [String(x), 'five readings', '', incline.t(x / 100, v.th).toFixed(3)]) }],
  ['ctl', [ang]],
]] }, { id: 'a1-r2', title: 'Results: extracting g', pages: [[
  ['p', 'Set the ramp angle and how much the readings scatter. The points are made up from equation (1) plus that scatter. The fit is a real least-squares fit, done as Matlab’s fit() would.'],
  ['plot', { h: 690, spec: (v) => { const q = fit(v), T = Math.max(...q.pts.map((p) => p[0])) * 1.1, st = T > 2.4 ? 0.5 : T > 1 ? 0.2 : 0.1; return { x: { min: 0, max: T, step: st, label: 'average time, $t$ (s)' }, y: { min: 0, max: 0.6, step: 0.1, label: 'distance, $x$ (m)' }, legend: 'tl', series: [{ name: 'simulated data (mean of 5)', pts: q.pts, kind: 'dot', c: BLUE }, { name: 'quadratic fit', f: q.f, c: ORANGE }] }; }, cap: (v) => { const q = fit(v); return `**Deliverable 3.** Distance against time with a quadratic fit. Extracted $g$ = ${r2(q.g, q.dg)} m/s² (95% interval). Ramp angle ${v.th.toFixed(1)}°.`; } }],
  ['ctl', [ang, err]],
  ['table', { head: ['Fit coefficient', 'Value', 'What it means'], w: [1.3, 1.4, 2.6], rows: (v) => { const q = fit(v); return [['$p_1$ (on $t^2$)', q.c[2].toFixed(4) + ' m/s²', '$p_1 = \\frac{5}{14}\\,g\\sin\\theta$'], ['$p_2$ (on $t$)', q.c[1].toFixed(4) + ' m/s', '$v_0$: speed as the timer starts'], ['$p_3$', q.c[0].toFixed(4) + ' m', '$x_0$: should be close to zero']]; } }],
], [
  ['h', 'From fit to g'],
  ['eq2', ['g = \\frac{14\\,p_1}{5\\sin\\theta}'], ['\\delta g = \\frac{14\\,\\delta p_1}{5\\sin\\theta}'], '$\\delta p_1$ is half the width of the 95% confidence interval'],
  ['p', 'Round the uncertainty to two significant digits, then round $g$ to the same decimal place. Put the result in the caption of the plot. Include the point (0, 0).'],
  ['note', 'expect', 'A clean parabola and a value near 9.81 m/s². Values a little low are common. The usual causes are a real starting speed at gate A, a small angle error, rolling losses, and the rail itself: if the ball rides in a slot, it turns about a smaller radius and spins faster, so less than 5/7 is left.'],
  ['table', { cap: '**How an angle error moves g**, at the angle set on the left.', head: ['Angle read wrong by', 'Change in g'], rows: (v) => [0.1, 0.25, 0.5].map((d) => [`${d}°`, `about ${(100 * (Math.sin((v.th + d) * D2R) / Math.sin(v.th * D2R) - 1)).toFixed(1)}%`]) }],
  ['h', 'What the memo needs'],
  ['check', ['Equation of motion for the ball, numbered.', 'The measured angle $θ$, and how you found it.', 'Plot of $x$ against average $t$ with the quadratic fit.', '$g$ ± uncertainty in the caption. Is 9.81 m/s² inside the error bars? If not, what could cause it?', 'What the other two coefficients mean, and whether their values are reasonable.']],
  ['p', '**Equipment.** 80-20 rail ramp, metal ball, meter stick, Vernier LabQuest, 2 lab stands, 2 photogates (VPG-BTD) on rods, 2 DIG cables.'],
]] }];
void G;
