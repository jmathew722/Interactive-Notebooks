import { noise } from '../../engine/draw2d.js';
import { BLUE, ORANGE, breadCap } from './figs.js';
import { bulbs, dividerFig, photoFig, switches, toggle, powered, realLed } from './drawings.js';
import { divider } from './model.js';
const RS = [100, 470, 2000, 4700, 10000], nm = (r) => (r >= 1000 ? r / 1000 + 'k' : String(r));
const s1 = { id: 's1', label: 'Switch 1', type: 'choice', options: ['up', 'down'], value: 0 }, s2 = { id: 's2', label: 'Switch 2', type: 'choice', options: ['up', 'down'], value: 0 };
const R2 = { id: 'r2', label: 'Fixed resistor', type: 'slider', min: 500, max: 5000, step: 100, value: 2000, fmt: (v) => (v / 1000).toFixed(1) + ' kΩ' };
const lx = { id: 'rp', label: 'Photocell', type: 'slider', min: 2, max: 5.5, step: 0.05, value: 3.8, fmt: (v) => { const r = 10 ** v; return r >= 1000 ? (r / 1000).toFixed(r > 99500 ? 0 : 1) + ' kΩ' : r.toFixed(0) + ' Ω'; } };
const vb = { id: 'vb', label: 'Voltage read', type: 'slider', min: 1, max: 1.6, step: 0.01, value: 1.5, fmt: (v) => v.toFixed(2) + ' V' }, ib = { id: 'ib', label: 'Current read', type: 'slider', min: 20, max: 200, step: 1, value: 100, fmt: (v) => v + ' mA' }, ro = { id: 'ro', label: 'Off resistance', type: 'slider', min: 0.5, max: 10, step: 0.1, value: 1.8, fmt: (v) => v.toFixed(1) + ' Ω' };
export const lessons = (open) => [open, { id: 'a2-r1', title: 'Part I: Let there be light', pages: [[
  ['p', 'Learn the multimeter (DMM) on the simplest circuit there is. Read resistance with the bulb off, then voltage and current with it on.'],
  ['fig', { ...bulbs, cap: '**Manual Fig. 1.** A voltmeter goes across the bulb. An ammeter goes in line with it, so all the current passes through the meter.' }],
  ['steps', ['Bulb out of the circuit: read $R_{OFF}$ on the DMM’s resistance range.', 'Sketch and build circuit (a). Read the DC voltage $V_B$.', 'Sketch and build circuit (b). Move the DMM in line and read the DC current $i_B$.', 'Calculate the resistance and power while lit.']],
  ['eq2', ['R_{ON} = \\frac{V_B}{i_B}'], ['\\dot{q}_B = i_B V_B'], 'resistance while lit, and electrical power turned into heat and light'],
  ['note', 'expect', '$R_{ON}$ comes out several times larger than $R_{OFF}$. The filament glows white hot, and a metal’s resistance rises with temperature. Ohm’s law still holds at each moment. It is the resistance that has changed.'],
  ['p', '**Work alone.** Each person builds every circuit in this lab.'],
], [
  ['h', 'Results: the bulb table'],
  ['p', 'This is deliverable 1. Put in your own readings. The starting numbers are only an example for one AA battery.'],
  ['ctl', [vb, ib, ro]],
  ['table', { cap: '**Deliverable 1.** Light bulb parameters (example values until you change them).', head: ['Quantity', 'How', 'Value'], w: [2, 2, 1.3], rows: (v) => [['Voltage $V_B$', 'measured', v.vb.toFixed(2) + ' V'], ['Current $i_B$', 'measured', (v.ib / 1000).toFixed(3) + ' A'], ['Resistance off, $R_{OFF}$', 'measured', v.ro.toFixed(1) + ' Ω'], ['Resistance on, $R_{ON}$', '$V_B / i_B$', (v.vb / v.ib * 1000).toFixed(1) + ' Ω'], ['Power, $\\dot{q}_B$', '$i_B V_B$', (v.vb * v.ib / 1000).toFixed(3) + ' W'], ['$R_{ON} / R_{OFF}$', 'compare', (v.vb / v.ib * 1000 / v.ro).toFixed(1) + ' times']] }],
  ['h', 'The breadboard'],
  ['fig', { ...powered(520), cap: breadCap('Fig. 5 (Appendix B)') }],
]] }, { id: 'a2-r2', title: 'Part II: Voltage divider', pages: [[
  ['p', 'Two resistors in series share the supply voltage. Swap $R_1$ and watch the output change.'],
  ['fig', { ...dividerFig, cap: '**Manual Fig. 2.** The voltage divider, with $R_2$ = 2 kΩ, and the series and parallel warm-up from step 1.' }],
  ['eq', 'V_{out} = \\left(\\frac{R_2}{R_1 + R_2}\\right)V_{in}', '(1)', 'so the output is never larger than the input'],
  ['steps', ['Measure two 1 kΩ resistors alone, then in series, then in parallel.', 'Measure a 2 kΩ resistor. It is $R_2$ for the whole part.', 'Measure each $R_1$ from Table 1, put it in, power the board with 10 V, and read $V_{out}$ to ground.', 'Work through all five values. Power off, straighten the resistors and return each to its bin.']],
  ['ctl', [R2]],
], [
  ['plot', { h: 640, spec: (v) => { const n = noise(8); return { x: { min: 0, max: 11000, step: 2000, label: 'resistance, $R_1$ (Ω)' }, y: { min: 0, max: 10, step: 2, label: 'output, $V_{out}$ (V)' }, series: [{ name: 'simulated data', kind: 'dot', c: BLUE, pts: RS.map((r) => [r * (1 + 0.012 * n()), divider(10, r, v.r2) + 0.05 * n()]) }, { name: 'voltage divider equation', c: ORANGE, f: (r) => divider(10, r, v.r2) }] }; }, cap: '**Deliverable 2.** Output against $R_1$ for a 10 V supply. Data as points, theory as a smooth line.' }],
  ['table', { cap: '**Table 1.** Fill the measured columns at the bench. Compare with the last column.', head: ['$R_1$ (Ω)', '$R_1$ measured', '$V_{out}$ measured', 'Expected $V_{out}$'], rows: (v) => RS.map((r) => [nm(r), '', '', divider(10, r, v.r2).toFixed(2) + ' V']) }],
  ['note', 'expect', (v) => `The curve falls quickly at first and then flattens. It crosses half the supply, 5 V, exactly where $R_1 = R_2$ = ${(v.r2 / 1000).toFixed(1)} kΩ. Points should sit within a few percent of the line if you plot the measured resistances, not the printed ones.`],
]] }, { id: 'a2-r3', title: 'Parts III and IV: light in, light out', pages: [[
  ['h', 'Part III: Photo-sensor'],
  ['p', 'Replace $R_1$ with a CdS photocell and the divider becomes a light meter.'],
  ['fig', { ...photoFig, cap: '**Manual Fig. 3.** The photocell circuit. The meter shows $V_{out}$ for the resistance set below.' }],
  ['ctl', [lx]],
  ['steps', ['Measure the photocell covered ($R_{dark}$) and lit ($R_{light}$).', 'Build the divider with a 2 kΩ resistor on the fixed 5 V supply.', 'Cover and uncover the cell while reading $V_{out}$. Show the TA.']],
  ['note', 'expect', 'More light means less resistance, so $V_{out}$ goes **up**. The datasheet gives 4 to 11 kΩ in dim light (10 lux) and at least 150 kΩ in the dark. That is about 0.8 to 1.7 V in dim light and under 0.1 V in the dark.'],
], [
  ['h', 'Part IV: 3-way light switch'],
  ['fig', { ...switches, cap: '**Manual Fig. 4.** Either switch turns the LED on or off. Flip them below. The box shows which pin is which.' }],
  ['ctl', [s1, s2]],
  ['fig', { ...toggle, cap: '**Appendix C.** Inside a single pole, double throw (SPDT) switch. The common pin 2 touches pin 1 or pin 3.' }],
  ['steps', ['With the DMM on resistance, find which pins join in each lever position: near 0 Ω joined, open otherwise.', 'Build from +5 V to 220 Ω, to the LED, to switch 1, to switch 2, to ground.', 'Demonstrate it before the end of lab. The manual gives a zero for this week’s notebook if it is not built as drawn.']],
  ['fig', { ...realLed, cap: '**Appendix D.** An LED only works one way around.' }],
]] }, { id: 'a2-r4', title: 'What the A2 memo needs', pages: [[
  ['check', ['Bulb table: current, voltage, off resistance, on resistance and power, all in SI units.', 'Plot of $V_{out}$ against $R_1$, data as points with equation (1) on top, axes labeled with units, and a legend.', 'The voltage divider equation, numbered, in a paragraph.', 'A comparison of the bulb’s resistance when on and off.', '1 to 3 paragraphs in all, with concise captions.']],
  ['h', 'Truth table for Part IV'],
  ['table', { head: ['Switch 1', 'Switch 2', 'LED'], rows: [['up', 'up', '**on**'], ['up', 'down', 'off'], ['down', 'up', 'off'], ['down', 'down', '**on**']] }],
  ['p', 'Changing either switch always changes the LED. That is what makes it work from both ends of a staircase.'],
], [
  ['h', 'LED current check'],
  ['p', 'The 220 Ω resistor keeps the LED safe. A red LED drops about 2 V, so the rest falls across the resistor.'],
  ['eq', 'i = \\frac{5\\,\\mathrm{V} - 2\\,\\mathrm{V}}{220\\,\\Omega} \\approx 14\\,\\mathrm{mA}'],
  ['h', 'If it does not work'],
  ['list', ['No light: turn the LED around, then check that ground really reaches the second switch.', 'Always on: both ends of a resistor may be in the same row, which shorts it out.', 'A reading that never changes: the DMM lead may be in the current socket.']],
  ['h', 'Equipment (two sets per bench)'],
  ['p', '1.5 V AA battery, single Christmas light, two 12 inch minigrabber patch cables, Extech handheld DMM, powered breadboard and jumper wires, Jameco resistor kit, CdS photocell (PDV-P8101), LED, SPDT switches wired and mounted in a panel.'],
]] }];
