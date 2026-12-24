import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, SOFT, BLUE, ORANGE, GREEN, RED, TAN, GREY, sensorPin } from './figs.js';
import { INH2O, RHO, sensor, pitot, jet } from './model.js';
const D = { id: 'd', label: 'Nozzle bore', type: 'slider', min: 4, max: 8, step: 0.1, value: 5, fmt: (v) => v.toFixed(1) + ' mm' }, pk = { id: 'pk', label: 'Center ÷ average', type: 'slider', min: 1, max: 1.5, step: 0.01, value: 1.15, fmt: (v) => v.toFixed(2) };
const QS = [4, 7, 9, 11, 13, 15, 16.5, 18, 20, 22, 23.5];
export function data(v) { const n = noise(21); return QS.map((q) => { const u = jet(q, v.d) * v.pk, dp = RHO * u * u / 2; return { q, u, dp: dp * (1 + 0.012 * n()), V: sensor.V(dp) + 0.006 * n() }; }); }
const setup = { h: 520, draw(P) {
  P.box(500, 290, 250, 160, { fill: '#f7f2e4', r: 8 }); P.txt('manometer', 625, 486, { al: 'center', b: true, s: 29 }); P.curve((t) => [530 + 190 * t, 420 - 90 * t ** 2.2], 0, 1, 30, { c: '#d6402b', w: 9 }); P.txt('$P_2', 530, 330, { s: 28 }); P.txt('$P_1', 662, 330, { s: 28 });
  P.box(170, 330, 130, 100, { fill: GREY, r: 12 }); P.txt('pressure', 235, 372, { al: 'center', s: 27 }); P.txt('sensor', 235, 402, { al: 'center', s: 27 }); P.arr(235, 430, 235, 492); P.txt('$V_{out}', 252, 484, { s: 32 });
  const a = { c: BLUE, w: 7 }, b = { c: GREEN, w: 7 }; P.ln([[850, 70], [200, 70], [200, 330]], a); P.ln([[540, 70], [540, 290]], a); P.ln([[850, 110], [270, 110], [270, 330]], b); P.ln([[710, 110], [710, 290]], b); P.box(520, 56, 40, 28, { fill: '#fff', w: 3 }); P.box(690, 96, 40, 28, { fill: '#fff', w: 3 }); P.txt('T connectors', 625, 40, { al: 'center', s: 29 }); P.txt('$P_2$ (stagnation)', 214, 58, { s: 27, c: BLUE }); P.txt('$P_1$ (static)', 284, 148, { s: 27, c: '#0a6e53' });
  P.box(850, 56, 170, 66, { fill: GREY, r: 8 }); P.box(980, 110, 40, 90, { fill: GREY }); P.txt('Pitot probe', 935, 38, { al: 'center', b: true, s: 29 }); P.arr(1000, 262, 1000, 208, { c: ORANGE, w: 6 }); P.txt('jet', 984, 246, { c: INK, s: 29, al: 'right' }); P.ln([[985, 270], [1015, 270], [1024, 340], [976, 340]], { close: true, fill: '#d9b45a' }); P.txt('nozzle', 965, 320, { al: 'right', s: 27 });
  P.ln([[1000, 340], [1000, 400], [1080, 400], [1080, 380]], { w: 7, c: SOFT }); P.box(1052, 250, 56, 130, { fill: '#fff', r: 6 }); P.circ(1080, 320, 13, { fill: RED, c: null }); P.txt('rotameter', 1158, 236, { al: 'right', s: 26, b: true }); P.arr(1150, 440, 1086, 440); P.txt('compressed air', 1150, 486, { al: 'right', s: 28 }); P.ln([[1080, 440], [1080, 396]], { w: 7, c: SOFT });
} };
export const lessons = (open) => [open, { id: 'a3-r1', title: 'Part I: Pressure sensor and Pitot probe', pages: [[
  ['p', 'Two jobs at once. Calibrate a cheap electronic pressure sensor against a manometer, and use the same readings to measure the speed of an air jet.'],
  ['fig', { ...sensorPin, cap: '**Manual Fig. 1.** Sensor pin-out, seen from the side with the pressure ports, with the pin 1 mark at the upper left.' }],
  ['eq', '\\Delta P = a\\,V_{out} + b', '(1)', '$a$ is one over the sensitivity, $k = 1/a$ (V/Pa), and $b$ is the offset'],
  ['eq', '\\langle u \\rangle = \\frac{Q}{A}', '(2)', 'average speed is flow rate over nozzle area'],
  ['eq', 'u = \\sqrt{\\frac{2\\,\\Delta P}{\\rho_A}}', '(3)', 'Bernoulli: speed at the probe tip, from $\\Delta P = P_2 - P_1$ and the air density $\\rho_A$'],
  ['note', 'caution', 'Swapping +5 V and ground burns out the sensor. Wire it with the breadboard off and have someone check it before you switch on.'],
], [
  ['fig', { ...setup, cap: '**Manual Fig. 2.** Each side of the Pitot probe feeds both the manometer and the sensor, through a T connector.' }],
  ['h', 'Condensed procedure'],
  ['steps', ['Board off. Measure the nozzle with calipers. Use the **inner** diameter for the area $A$, because that is where the air goes.', 'Sketch and build Fig. 2. Note the color of the wire on each pin. Pin 1 to +5 V, pin 2 to ground.', 'Read pin 3 to ground on the Keysight precision DMM.', 'Clamp the nozzle facing up, with the probe facing it, centered, about 1 cm away.', 'Zero the manometer. Crack the needle valve and check that bead, fluid and voltage all move. Close it.', 'Record $Q$, ΔP and $V_{out}$ for at least 8 flows that span 0 to 1 in. H₂O. Read the bead at its center and use the calibration sheet.', 'Go above 1 in. H₂O and watch the voltage. Then put everything away, leaving 3 tubes on each T.']],
]] }, { id: 'a3-r2', title: 'Results: the calibration line', pages: [[
  ['plot', { h: 620, spec: (v) => { const d = data(v), ok = d.filter((q) => q.dp < INH2O), no = d.filter((q) => q.dp >= INH2O), f = polyfit(ok.map((q) => [q.V, q.dp]), 1); return { x: { min: 2, max: 4.6, step: 0.5, label: 'sensor output, $V_{out}$ (V)' }, y: { min: 0, max: 400, step: 50, label: 'pressure difference, ΔP (Pa)' }, legend: 'tl', series: [{ name: 'simulated data', kind: 'dot', c: BLUE, pts: ok.map((q) => [q.V, q.dp]) }, { name: 'beyond range, not fitted', kind: 'dot', mark: 'tri', c: RED, pts: no.map((q) => [q.V, q.dp]) }, { name: 'linear fit', c: ORANGE, f: f.f, from: 2.25, to: 4.27 }], hlines: [{ y: INH2O, t: '1 in. H₂O = 249 Pa', at: 0.56 }] }; }, cap: (v) => { const d = data(v).filter((q) => q.dp < INH2O), f = polyfit(d.map((q) => [q.V, q.dp]), 1); return `**Deliverables 1 and 2.** ΔP = (${f.c[1].toFixed(0)} Pa/V) V − ${(-f.c[0]).toFixed(0)} Pa, from the points inside the sensor’s range.`; } }],
  ['ctl', [D, pk]],
  ['table', { cap: '**Expected numbers for this sensor**, from its nominal datasheet values (2.25 V at zero, 4 V span over ±1 in. H₂O).', head: ['Quantity', 'Expected', 'How'], w: [1.5, 1.4, 2], rows: [['Slope $a$', '125 Pa/V', '249.1 Pa ÷ 2 V'], ['Offset $b$', '−280 Pa', '−2.25 V × 124.5 Pa/V'], ['Sensitivity $k$', '0.00803 V/Pa', '1 / $a$'], ['Range', '±249 Pa', '±1 in. H₂O'], ['Fastest air, $u_{max}$', '20.4 m/s', 'equation (3) at 249 Pa']] }],
], [
  ['plot', { h: 620, spec: (v) => { const d = data(v); return { x: { min: 0, max: 4e-4, step: 1e-4, label: 'flow rate, $Q$ ($10^{-4}$ m³/s)', f: (q) => (q * 1e4).toFixed(0) }, y: { min: 0, max: 30, step: 5, label: 'jet speed, $u$ (m/s)' }, legend: 'tl', series: [{ name: 'simulated Pitot data', kind: 'dot', c: BLUE, pts: d.map((q) => [q.q / 60000, pitot(q.dp)]) }, { name: 'average speed, Q / A', c: ORANGE, f: (q) => jet(q * 60000, v.d) }] }; }, cap: '**Deliverable 4.** Jet speed from the manometer against flow rate, with equation (2) on top.' }],
  ['note', 'expect', 'The voltage stops rising just above 1 in. H₂O, so those points bend off the line. The speeds should follow a straight line that sits **above** $Q/A$: the probe reads the fastest air, at the center, while $Q/A$ is the average including the slow air at the wall.'],
  ['note', 'check', 'The equipment list gives the rotameter range as 0 to 24,000 L/min. That would be 400 liters a second, so it is almost certainly mL/min (24 L/min). Take $Q$ from the calibration sheet.'],
  ['table', { cap: '**Notebook table**, at least 8 rows. Example rows for the settings on the left; those past 1 in. H₂O are out of the sensor’s range.', s: 29, head: ['$Q$ (L/min)', 'ΔP (in. H₂O)', '$V_{out}$ (V)', '$u$ (m/s)'], rows: (v) => data(v).map((q) => [q.q.toFixed(1), (q.dp / INH2O).toFixed(2), q.V.toFixed(2) + (q.dp >= INH2O ? ' (out of range)' : ''), pitot(q.dp).toFixed(1)]) }],
]] }, { id: 'a3-r3', title: 'What the A3 memo needs', pages: [[
  ['check', ['Plot of ΔP (Pa) against $V_{out}$ with a linear fit. Leave out points beyond the range.', 'The calibration equation $P = a V_{out} + b$ with units.', 'Sensitivity $k$ and the range $|\\Delta P|_{max}$, with units.', 'Plot of $u$ (m/s) against $Q$ (m³/s) with equation (2) on top.', 'All values to 3 significant digits.', 'The maximum airspeed the system can measure.', 'Does the data agree with theory? Explain any gap in physical terms. “Human error” is not accepted.']],
  ['h', 'Unit conversions'],
  ['table', { head: ['From', 'To', 'Multiply by'], rows: [['in. H₂O', 'Pa', '249.1'], ['L/min', 'm³/s', '1.667 × 10⁻⁵'], ['mm²', 'm²', '10⁻⁶']] }],
], [
  ['h', 'Reasons a gap can appear'],
  ['list', ['The speed profile across the jet is not flat, so center and average differ.', 'The rotameter is marked for a set pressure and temperature.', 'The probe is off center, tilted, or too far from the nozzle, where the jet has slowed and spread.', 'A small error in the bore counts twice, since $A$ goes with $D^2$.']],
  ['h', 'Digits that flicker'],
  ['p', 'The 4th and 5th decimals on the precision DMM never settle. That is electronic noise. Record only the digits that hold still.'],
  ['h', 'Equipment'],
  ['p', 'Breadboard and wires; Keysight 34465A DMM with banana-to-grabber cables; Extech DMM; pressure sensor 1 INCH-D-4V; Dwyer Mark II 25 inclined manometer; Pitot probe; rotameter with brass nozzle; two T connectors with tubing; lab stand with two beaker clamps; calipers.'],
]] }];
void INK; void TAN;
