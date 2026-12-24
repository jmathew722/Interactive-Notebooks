import { INK, SOFT, BLUE, ORANGE, GREEN, TAN, GREY } from './figs.js';
import { grid } from './model.js';
const sl = (id, label, min, max, step, value, u, d = 1) => ({ id, label, type: 'slider', min, max, step, value, fmt: (v) => v.toFixed(d) + u });
const ctl = [sl('roof', 'Roof area', 4, 14, 0.5, 9, ' m²'), sl('sun', 'Sun at the site', 2, 7.5, 0.1, 4.5, ' kWh'), sl('eff', 'Panel efficiency', 12, 24, 0.5, 20, '%'), sl('panel', 'One panel', 0.5, 2, 0.1, 1, ' m²'), sl('ah', 'One battery', 50, 300, 10, 100, ' Ah', 0)];
const DEV = [['LED lighting', 12, '12 V DC', 5], ['Laptop', 60, '120 V AC', 4], ['Phone charger', 15, '5 V DC', 3], ['Small fridge', 50, '12 V DC', 10], ['Microwave', 1100, '120 V AC', 0.25], ['Space heater', 1500, '120 V AC', 6]];
const fig1 = { h: 560, draw(P) {
  P.box(120, 40, 620, 220, { fill: GREY, r: 24, w: 4 }); P.txt('Charge controller', 340, 116, { al: 'center', b: true, s: 38 }); P.box(600, 72, 100, 34, { fill: '#2a2d33' }); P.box(600, 120, 100, 34, { fill: '#2a2d33' }); P.txt('5 V USB', 650, 62, { al: 'center', s: 26 });
  for (const [x, t] of [[210, '~20 V in'], [400, '12 V'], [620, '12 V out']]) { P.txt(t, x, 206, { al: 'center', s: 30 }); P.txt('+', x - 32, 246, { al: 'center', s: 34, b: true }); P.txt('−', x + 32, 246, { al: 'center', s: 34, b: true }); }
  const b = (x, w, t, f, c = '#fff') => { P.box(x, 410, w, 110, { fill: f, r: 8 }); t.forEach((q, i) => P.txt(q, x + w / 2, 458 + i * 38 - (t.length - 1) * 4 + (t.length < 2 ? 16 : 0), { al: 'center', b: true, s: 31, c })); }; b(120, 180, ['Solar', 'panel'], '#2f4a7a'); b(318, 170, ['12 V', 'battery'], '#3b3f49'); for (const [x, c] of [[178, '#c8402e'], [242, INK], [368, '#c8402e'], [432, INK]]) P.ln([[x, 262], [x, 410]], { c, w: 6 });
  P.ln([[652, 262], [652, 410]], { w: 6 }); P.meter(588, 262, 588, 410, 'A', '#fbe9c9'); P.circ(620, 468, 56, { fill: '#ffe9a0' }); P.txt('LED', 620, 464, { al: 'center', s: 28, b: true }); P.txt('bulb', 620, 494, { al: 'center', s: 28, b: true }); P.txt('10 A', 544, 330, { al: 'right', s: 26, c: SOFT }); P.txt('setting', 544, 360, { al: 'right', s: 26, c: SOFT });
  P.arr(702, 90, 800, 90, { w: 5 }); P.box(806, 46, 160, 96, { fill: '#3b3f49', r: 8 }); P.txt('USB power', 886, 88, { al: 'center', c: '#fff', s: 28, b: true }); P.txt('monitor', 886, 122, { al: 'center', c: '#fff', s: 28, b: true }); P.arr(968, 90, 1016, 90, { w: 5 }); P.box(1022, 46, 130, 96, { fill: '#3b3f49', r: 8 }); P.txt('USB', 1087, 88, { al: 'center', c: '#fff', s: 28, b: true }); P.txt('device', 1087, 122, { al: 'center', c: '#fff', s: 28, b: true });
  P.txt('Day: the panel feeds everything', 750, 330, { s: 26 }); P.txt('and fills the battery.', 750, 368, { s: 26 }); P.txt('Night: the battery feeds', 750, 430, { s: 26 }); P.txt('everything on its own.', 750, 468, { s: 26 });
} };
const K = (v) => grid({ panel: 1, ah: 100, ...v, volts: 12 });
export const lessons = (open) => [open, { id: 'a6-r1', title: 'Part I: Building a microgrid', pages: [[
  ['p', 'A panel makes power only by day, so a battery stores some for the night. The charge controller sits between them. It steps the panel’s 20 V down to a safe 12 V and offers two 5 V USB ports.'],
  ['fig', { ...fig1, cap: '**Manual Fig. 1.** The solar microgrid. The ammeter sits in line with the LED bulb.' }],
  ['note', 'caution', 'The lead acid battery can burn you and start fires. Never let its terminals touch. Use the DMM’s **10 A** socket and setting for the bulb current, or you will blow the meter.'],
  ['h', 'Condensed procedure'],
  ['steps', ['Panel to the controller’s left terminals. Lamp overhead, variac at 120 V.', 'Battery to the middle terminals with the spade connectors. Check they are tight.', 'Read the controller’s screen. Flip the panel over and sketch what changes.', 'Bulb to the 12 V output, with the DMM in line. Read its current, then its voltage at the socket.']],
], [
  ['steps', ['USB power monitor into a USB port, then a device. Read voltage and current. Do this for two devices and write down their names.', 'Fill in Table 1 for day (panel up) and night (panel upside down). Show the TA.', 'Variac to zero and off. Pack everything except the battery back into the case.'], 5],
  ['table', { cap: '**Table 1.** Your readings go in the blank rows. The last row shows what to expect.', head: ['', 'USB device 1', 'USB device 2', 'LED bulb'], w: [1, 1.3, 1.3, 1.4], rows: [['Day', 'V = ___  A = ___', 'V = ___  A = ___', 'V = ___  A = ___'], ['Night', 'V = ___  A = ___', 'V = ___  A = ___', 'V = ___  A = ___'], ['Expected', 'near 5 V, up to 2 A', 'near 5 V, up to 2 A', 'near 12 V, 0.6 A']] }],
  ['note', 'expect', 'Day and night readings should be nearly the same. That is the whole point of the battery. The 7 W bulb at 12 V draws about 7 ÷ 12 = 0.58 A. The screen’s charging symbol should go out when the panel is turned over.'],
  ['h', 'How long would it last?'],
  ['eq', '\\frac{12 V × 7.2 Ah}{7 W} = \\frac{86.4 Wh}{7 W} ≈ 12 h'],
  ['p', 'That is the bulb alone on a full battery. In practice, stop at about half. Draining a lead acid battery completely shortens its life.'],
  ['h', 'Three units to keep apart'],
  ['table', { head: ['Quantity', 'Unit', 'Meaning'], rows: [['Power', 'W, kW', 'how fast energy is used'], ['Energy', 'Wh, kWh', 'power × time'], ['Charge', 'Ah', 'current × time; × volts gives Wh']] }],
]] }, { id: 'a6-r2', title: 'Part II: Design for a camper van', pages: [[
  ['p', 'Each student gets a van, a place and a list of devices. Size a rooftop system for it. Set your own numbers here. The starting values are an example, not a real van.'],
  ['ctl', ctl],
  ['table', { cap: '**Deliverable 1.** Sizing table. It assumes panels can cover 80% of the roof and that batteries are 12 V.', head: ['Item', 'Formula', 'Result'], w: [2.2, 2.2, 1.2], rows: (v) => { const g = K(v); return [['a. Roof area', 'length × width', v.roof.toFixed(1) + ' m²'], ['b. Panels that fit', '80% of roof ÷ panel area', String(g.n)], ['c. Total panel area', 'number × area', g.area.toFixed(1) + ' m²'], ['d. Average sun', 'look up, with a source', v.sun.toFixed(1) + ' kWh/m²/day'], ['e. Efficiency', 'panel datasheet', v.eff.toFixed(1) + '%'], ['f. Energy per day', 'area × sun × efficiency', g.day.toFixed(2) + ' kWh'], ['g. One battery holds', 'volts × Ah ÷ 1000', g.bat.toFixed(2) + ' kWh'], ['h. Batteries for half a day’s energy', '½ f ÷ g, rounded up', String(g.nb)]]; } }],
  ['eq', 'E_{day} = A_{panel} × sun × η'],
  ['p', 'Van roofs have vents and curves. Sketch the layout. A panel that fits by area may not fit by shape.'],
], [
  ['plot', { h: 560, tag: 'EXAMPLE · numbers chosen for illustration', spec: (v) => { const g = K(v), s = (u) => g.area * u * v.eff / 100, tot = DEV.slice(0, 5).reduce((q, d) => q + d[1] * d[3] / 1000, 0), top = Math.max(4, Math.ceil(s(8))); return { solo: true, x: { min: 2, max: 8, step: 1, label: 'average sun (kWh per m² per day)' }, y: { min: 0, max: top, step: top > 12 ? 4 : top > 6 ? 2 : 1, label: 'energy per day (kWh)' }, legend: 'tl', series: [{ name: 'panel output', c: BLUE, f: s }, { name: 'your site', kind: 'dot', c: ORANGE, pts: [[v.sun, g.day]] }], hlines: [{ y: tot, t: `first five devices, ${tot.toFixed(1)} kWh`, at: 0.52 }] }; }, cap: 'Energy from the panels against sunshine, for the design on the left.' }],
  ['table', { cap: '**Deliverable 2.** Device table. Powers and hours are example guesses. Replace them with your devices and cite each source.', head: ['Device', 'Needs', 'Amps', 'kW', 'h/day', 'kWh/day', 'Feasible?'], s: 28, w: [1.7, 1.3, 0.8, 0.8, 0.8, 1, 1.1], rows: (v) => { const g = K(v); return DEV.map(([n, W, U, h]) => { const e = W * h / 1000; return [n, U, (W / parseFloat(U)).toFixed(1), (W / 1000).toFixed(3), String(h), e.toFixed(2), e < g.day * 0.4 ? 'yes' : '**no**']; }); } }],
  ['p', '“Feasible” here means one device uses less than 40% of a day’s energy. That limit is a choice. State and defend your own.'],
]] }, { id: 'a6-r3', title: 'Cost, payback and the report', pages: [[
  ['h', 'Deliverable 3: bill of materials'],
  ['table', { cap: 'Choose every part from one preferred vendor and copy prices from its site. They are left blank here because prices change.', head: ['Part', 'Part no.', 'Each ($)', 'Qty', 'Total ($)'], w: [2.3, 1.2, 1, 0.8, 1.1], rows: (v) => [['Solar panel', '', '', String(K(v).n), ''], ['12 V battery', '', '', String(K(v).nb), ''], ['Charge controller', '', '', '1', ''], ['Inverter (DC to AC)', '', '', '1', ''], ['**System total**', '', '', '', '']] }],
  ['p', 'A combined controller and inverter counts as one part. Check that the controller’s input rating covers the panels, and that the inverter’s output rating covers the devices that run together.'],
  ['h', 'Does it pay for itself?'],
  ['eq', 'years = \\frac{system cost}{E_{day} × 365 × price per kWh}'],
  ['ctl', [{ ...sl('cost', 'System cost', 1000, 10000, 250, 4000, '', 0), fmt: (v) => '$' + v }, { ...sl('price', 'Price of power', 0.08, 0.45, 0.01, 0.17, '', 2), fmt: (v) => '$' + v.toFixed(2) }, ...ctl.slice(0, 3)]],
], [
  ['plot', { h: 560, tag: 'EXAMPLE · numbers chosen for illustration', spec: (v) => { const y = K(v).day * 365 * v.price; return { x: { min: 0, max: 30, step: 5, label: 'years' }, y: { min: 0, max: 12000, step: 2000, label: 'US dollars' }, legend: 'tl', series: [{ name: 'value of energy made', c: BLUE, f: (t) => y * t }, { name: 'system cost', c: ORANGE, dash: [16, 10], f: () => v.cost }] }; }, cap: (v) => { const t = v.cost / (K(v).day * 365 * v.price); return `Payback where the lines cross: ${t < 100 ? t.toFixed(1) + ' years' : 'never, in practice'}. Compare that with how long the panels and batteries last.`; } }],
  ['h', 'What the joint A5 and A6 report needs'],
  ['check', ['All four A5 plots.', 'Sizing table, with references.', 'Device table: volts, amps, kilowatts, hours a day, energy a day, feasible or not, with references.', 'Bill of materials with part numbers and the total cost.', 'A few paragraphs on the site, the devices, the parts and the energy made.', 'Payback time against the life of the parts. Is it worth building there?', '8 pages at most, in the course template.']],
  ['p', '**Equipment.** 20 A charge controller, USB power meter, ExpertPower 12 V 7.2 Ah battery, 7 W 12 V LED bulb and socket, burner stand, solar panel, variac and halogen lamp, DMMs, fused battery leads.'],
]] }];
void GREEN; void TAN;
