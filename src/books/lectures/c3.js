// Lectures 9 to 12: electric power, the solar experiment, power laws and microgrids.
import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { panelFig, microgrid } from '../ame/drawings.js';
import { chapter, labFigure, sl, ch } from './kit.js';
import * as F from './figs2.js'; import * as S from './scenes1.js'; import * as M from './model.js';
const PART = 'power', TAU = M.TAU, D = M.RAD;

// ---------- Lecture 9
const ph = sl('ph', 'Phase φ', -90, 90, 5, 0, (v) => v + '°'), RLs = sl('RL', 'Load', 0, 40, 0.5, 6, (v) => v.toFixed(1) + ' Ω'), RSs = sl('RS', 'Internal', 1, 20, 0.5, 5, (v) => v.toFixed(1) + ' Ω');
const c9 = chapter(9, { label: 'A5.0', part: PART, title: 'Electric Power', read: 'Chapters 5, 12 and 13', lab: 'Lab A5, the solar panel',
  about: ['First, power in AC circuits: it swings too, twice as fast as the voltage, and what matters is the average.', 'Then a dose of reality. No supply can give unlimited current. Each one acts as if it had a resistor inside, and that decides which load gets the most power.'],
  learn: ['Instantaneous and average power, and what phase does to them.', 'The model of a non-ideal supply: $V_{OC}$ and $R_S$.', 'Open circuit, short circuit and voltage droop.', 'Impedance matching: the load that draws the most power.'],
  idea: 'A supply delivers the most power when the load resistance equals its own internal resistance.' },
{ build: S.battery, caption: 'A 9 V battery opened up: its own resistance, and a lamp as the load', instruct: 'Change the load and look for the brightest lamp.', controls: [sl('RL', 'Load $R_L$', 0.5, 30, 0.5, 20, (v) => v.toFixed(1) + ' Ω')].map((c) => ({ ...c, label: 'Load' })), body: ['Every battery has some resistance inside. The current has to pass through it before it reaches the lamp, and part of the voltage is lost there.', 'A large load gets voltage but little current. A small one gets current but little voltage. The best is in between.'],
  eq: { tex: 'P = \\frac{V_{OC}^{2}\\,R_L}{(R_S + R_L)^{2}}', say: 'power in the load, for a supply with internal resistance' }, words: [['voltage droop', 'The output falls as you draw more current.'], ['impedance matching', 'Choosing $R_L = R_S$ for the most power.']],
  predict: { q: 'You short the battery: the load goes to zero. The power in the load…', options: ['is at its largest', 'is zero', 'does not change'], answer: 1, why: 'Zero. The current is as large as it can be, but there is no voltage across the load, and power is the product. All the heat is made inside the battery, which is why shorting one is dangerous.' },
  challenge: { text: 'Find the load that makes the lamp brightest.' }, notes: ['9 V and 5 Ω inside, chosen for this figure.', 'The lamp’s resistance is set by you and does not change with heat.'], actions: [1, 5, 12, 30].map((r) => ({ label: `${r} Ω`, do: (f) => f.to(r) })),
  tour: [{ say: 'Current passes the battery’s own resistor first.', dur: 3.6, cam: [-2, 2, 0, -0.05, 0.2, 8.5] }, { say: 'Less load resistance: more current, less voltage.', dur: 4.4, cam: [0, 2.8, 0, 0, 0.18, 12.5], during: (f, t, a) => a.set('RL', Math.max(0.5, Math.round((20 - 19.5 * Math.min(1, t / 3.6)) * 2) / 2)) }, { say: 'The power peaks where the two are equal.', dur: 3.6, cam: [2, 4, -0.5, 0, 0.14, 8.5], do: (f) => f.to(5) }] }, [
  { title: 'Power in an AC circuit', what: 'Instantaneous and average power, cos φ', pages: [[
    ['p', 'Voltage and current swing at the same frequency with a phase φ between them. Multiply them, moment by moment, and you have the **instantaneous power**:'],
    ['eq', '\\dot{q}(t) = |I|\\,|V|\\,\\sin(\\omega t + \\phi)\\,\\sin(\\omega t)'],
    ['ctl', [ph]],
    ['plot', { h: 600, tag: 'THEORY', spec: (v) => { const q = v.ph * D, p = (t) => Math.sin(TAU * t) * Math.sin(TAU * t + q); return { x: { min: 0, max: 2, step: 0.25, label: 'time, $t/T$' }, y: { min: -1.2, max: 1.2, step: 0.4, label: 'relative size' }, legend: 'bl', series: [{ name: 'voltage', c: RED, w: 3, f: (t) => Math.sin(TAU * t) }, { name: 'current', c: BLUE, w: 3, f: (t) => Math.sin(TAU * t + q) }, { name: 'power', c: GREEN, w: 7, f: p }], hlines: [{ y: 0 }, { y: Math.cos(q) / 2, c: GREEN, t: 'average', at: 0.86 }] }; }, cap: (v) => `Average power: ${(0.5 * Math.cos(v.ph * D)).toFixed(2)} of $|I||V|$. ${Math.abs(v.ph) === 90 ? 'At 90° the average is zero.' : v.ph === 0 ? 'In phase the average is as large as it gets.' : 'Part of the time the power is negative.'}` }],
    ['list', ['Power swings at **twice** the frequency, 2ω, around an average value.', '**Positive**: power goes from the supply into the circuit.', '**Negative**: a capacitor or inductor gives power back to the supply.']],
  ], [
    ['h', 'The average is what counts'],
    ['p', 'Ask how much power a device uses, and nobody answers with a sine wave. Integrate over one period and divide by the period:'],
    ['eq', '\\bar{\\dot{q}} = \\frac{1}{2}\\,|I|\\,|V|\\cos\\phi = I_{RMS}\\,V_{RMS}\\cos\\phi', '', 'because $\\frac{1}{2} = \\frac{1}{\\sqrt{2}}\\cdot\\frac{1}{\\sqrt{2}}$'],
    ['note', 'exam', 'Write this one down. You need it for a homework problem and for the final exam.'],
    ['table', { head: ['Phase', '$\\cos\\phi$', 'Average power'], rows: [['0° (a resistor)', '1', 'the most: $I_{RMS}V_{RMS}$'], ['±45°', '0.71', '71% of it'], ['±90° (a pure capacitor or inductor)', '0', 'none']], w: [2, 1, 2] }],
    ['p', 'This is why people like RMS values: multiply them and you have a good estimate of the power.'],
    ['note', 'tip', 'If you are not told the phase, assume φ = 0. That gives an **upper limit** on the power. You will use this for the microgrid in lab A6.'],
    ['p', 'Example: an outlet at 120 V RMS feeding 5 A RMS in phase gives 600 W on average. The instantaneous power swings between 0 and 1200 W, 120 times a second.'],
  ]] },
  { title: 'Supplies are not perfect', what: 'Internal resistance, open and short circuit, droop', pages: [[
    ['fig', { ...F.mismatch, cap: 'A small 9 V battery on a 2 kW heater. You know it will not work. This section is about why.' }],
    ['p', 'We model a real supply, whether battery, solar panel or bench supply, as a perfect source $V_{OC}$ with an **internal resistance** $R_S$ in series. Both are inside the box.'],
    ['fig', { ...F.realSource, cap: 'Everything inside the dashed line is one supply.' }],
    ['h', 'Two extremes'],
    ['fig', { ...F.extremes, cap: 'You measure both on the solar panel.' }],
    ['eq', 'R_S = \\frac{V_{OC}}{I_{SC}}', '', 'open circuit voltage over short circuit current'],
  ], [
    ['note', 'fix', 'The lecture says at one point to divide the current by the voltage. Resistance is voltage over current.'],
    ['h', 'The loop rule again'],
    ['eq', 'V_{OC} - I R_S - I R_L = 0'],
    ['eq2', ['I = \\frac{V_{OC}}{R_S + R_L}'], ['V_L = \\frac{V_{OC}\\,R_L}{R_S + R_L}'], 'the second is Ohm’s law on the load: $V_L = I R_L$'],
    ['ctl', [RSs]],
    ['plot', { h: 520, tag: 'THEORY · 9 V supply', spec: (v) => ({ x: { min: 0, max: 40, step: 5, label: 'load resistance, $R_L$ (Ω)' }, y: { min: 0, max: 10, step: 2, label: 'load voltage, $V_L$ (V)', c: BLUE }, y2: { min: 0, max: 10, step: 2, label: 'current, $I$ (A)', c: ORANGE }, legend: 'tl', series: [{ name: 'voltage', c: BLUE, f: (R) => M.source(9, v.RS, R).V }, { name: 'current', c: ORANGE, right: true, f: (R) => M.source(9, v.RS, R).I }] }), cap: (v) => `With $R_S$ = ${v.RS.toFixed(1)} Ω. At $R_L$ = 0 the current is $I_{SC}$ = ${(9 / v.RS).toFixed(1)} A and the voltage is 0. For a large load the voltage nears $V_{OC}$ and the current nears 0.` }],
    ['p', '**Voltage droop** is the fall in a supply’s output voltage as more current is drawn. You saw it in lab A2: a 1.5 V battery dropped to about 1.3 V when it lit the bulb. The number printed on a battery is its open circuit voltage.'],
  ]] },
  { title: 'Impedance matching', what: 'The load that draws the most power', pages: [[
    ['p', 'Power in the load is current times load voltage. One curve is zero on the left, the other goes to zero on the right, so the product has a peak in between.'],
    ['eq', '\\dot{q}_L = I\\,V_L = \\frac{V_{OC}^{2}\\,R_L}{(R_S + R_L)^{2}}'],
    ['ctl', [RSs, RLs]],
    ['plot', { h: 560, tag: 'THEORY · 9 V supply', spec: (v) => { const m = 81 / 4 / v.RS, top = [2, 5, 10, 25].find((q) => q > m * 1.1) ?? 25; return { x: { min: 0, max: 40, step: 5, label: 'load resistance, $R_L$ (Ω)' }, y: { min: 0, max: top, step: top / 5, label: 'power in the load (W)' }, series: [{ c: GREEN, f: (R) => M.source(9, v.RS, R).P }, { kind: 'dot', c: ORANGE, pts: [[v.RL, M.source(9, v.RS, v.RL).P]] }], vlines: [{ x: v.RS, t: '$R_L = R_S$', at: 0.9 }] }; }, cap: (v) => { const q = M.source(9, v.RS, v.RL); return `Now ${q.P.toFixed(2)} W in the load, out of a possible ${(81 / 4 / v.RS).toFixed(2)} W.`; } }],
    ['eq', 'R_L = R_S \\quad\\Rightarrow\\quad \\dot{q}_{max} = \\frac{V_{OC}^{2}}{4 R_S}'],
    ['note', 'exam', '**Impedance matching:** the most power is delivered to the load when $R_L$ equals the internal resistance of the supply. The lecture says this definition will probably be on the final.'],
  ], [
    ['h', 'It shows up everywhere'],
    ['fig', { ...F.branching, cap: 'Each large channel splits into smaller ones that suit it.' }],
    ['list', ['**Pipes and air ducts.** Large ducts feed smaller ones, sized so the flow passes easily.', '**Your blood vessels.** Where one branches, the two smaller ones are matched to the larger one.', '**Trees.** Small branches are matched to the ones that carry them.', '**The electrical grid** is matched from the power plant to your outlet.']],
    ['p', 'Nature has tuned these systems over a very long time. We do the same on purpose.'],
    ['note', 'why', 'Matching gives the most **power**, not the best use of the energy. At $R_L = R_S$ half of the power heats the supply itself. For a solar panel that is fine, because the sunlight is free and you want all the power you can get. For the grid or a battery you want $R_L$ much larger than $R_S$, so little is wasted.'],
    ['note', 'key', 'Average AC power is $I_{RMS}V_{RMS}\\cos\\phi$. $R_S = V_{OC}/I_{SC}$. Droop: more current, less voltage. Most power at $R_L = R_S$.'],
  ]] },
]);

// ---------- Lecture 10
const dist = sl('r', 'Distance', 0.2, 1, 0.05, 0.4, (v) => v.toFixed(2) + ' m'), E1 = (r) => 60 / (4 * Math.PI * r * r) * 1.6;
const inv = (() => { const n = noise(21); return [0.2, 0.25, 0.3, 0.4, 0.5, 0.65, 0.8, 1].map((r) => [r, E1(r) * (1 + 0.03 * n())]); })(), logs = inv.map(([r, e]) => [Math.log10(r), Math.log10(e)]), lf = polyfit(logs, 1);
const c10 = chapter(10, { label: 'A5.1', part: PART, title: 'Solar Panel Experiment Overview', read: 'Section 10.4', lab: 'Lab A5, solar energy I',
  about: ['There is a lot on the bench in lab A5: a lamp, a light sensor, a panel, two meters and a load box. This lecture shows how they fit together.', 'Part 1 finds the panel’s efficiency for different loads. Part 2 tests how light fades with distance.'],
  learn: ['How to get power in from irradiance and area.', 'How to get power out from two meters.', 'How efficiency depends on the load.', 'The inverse square law, and how to test it.'],
  idea: 'Efficiency is what comes out over what goes in: $IV$ over $EA$. It peaks where $R_L = R_S$.' },
labFigure('A5', { caption: 'Lamp, panel, two multimeters and the load box' }), [
  { title: 'Part 1: efficiency and load', what: 'The full set-up and the efficiency formula', pages: [[
    ['fig', { ...F.solarSetup, cap: 'The whole experiment. The arrow through $R_L$ means you can change it.' }],
    ['list', ['The **variac** is an adjustable 60 Hz AC supply. It sets the lamp’s brightness. Do not read much into the voltage on its dial.', 'The **pyranometer** measures what matters: the irradiance $E$, power per area, in W/m².', 'The **ammeter** is in series. The **voltmeter** is across the load.']],
    ['h', 'Power in'],
    ['eq', '\\dot{q}_{in} = E\\,A', '', 'W/m² times m² gives W; measure the panel in cm and convert to m first'],
    ['h', 'Power out'],
    ['eq', '\\dot{q}_{out} = I\\,V_L', '', 'what the load resistor turns into heat'],
  ], [
    ['h', 'Efficiency'],
    ['eq', '\\eta = \\frac{\\dot{q}_{out}}{\\dot{q}_{in}} = \\frac{I\\,V_L}{E\\,A}'],
    ['note', 'fix', 'The lecture says “power going in divided by the power coming out”, then writes it the right way up. It is **out over in**, so η is always below 1.'],
    ['plot', { h: 500, tag: 'THEORY · 20 V and 800 Ω inside, 9 W of light', spec: () => ({ x: { min: 0, max: 4000, step: 500, label: 'load resistance, $R_L$ (Ω)' }, y: { min: 0, max: 2, step: 0.5, label: 'efficiency, η (%)' }, series: [{ c: GREEN, f: (R) => 100 * M.source(20, 800, R).P / 9 }], vlines: [{ x: 800, t: '$R_L = R_S$', at: 0.85 }] }), cap: 'The shape to expect. The peak sits at the internal resistance. Real panels peak a little differently because they are diodes, not simple sources.' }],
    ['steps', ['Measure $V_{OC}$ with nothing connected.', 'Measure $I_{SC}$ with the terminals joined. Then $R_S = V_{OC}/I_{SC}$.', 'Step $R_L$ through its range and record $I$ and $V_L$ each time.', 'Work out η and plot it against $R_L$.', 'Check that the peak is near $R_S$: impedance matching.']],
  ]] },
  { title: 'Part 2: the inverse square law', what: 'Light against distance, and the Mars example', pages: [[
    ['p', 'Move away from a light and it looks dimmer. If the light goes out equally in all directions, its power $P$ is spread over a sphere:'],
    ['eq', 'E = \\frac{P}{4\\pi r^{2}} \\qquad\\qquad E \\propto \\frac{1}{r^{2}}'],
    ['fig', { ...F.inverseSq, cap: 'Twice the distance, four times the area, a quarter of the brightness.' }],
    ['ctl', [dist]],
    ['plot', { h: 500, spec: (v) => ({ x: { min: 0, max: 1.1, step: 0.1, label: 'distance, $r$ (m)' }, y: { min: 0, max: 250, step: 50, label: 'irradiance, $E$ (W/m²)' }, series: [{ name: 'simulated readings', kind: 'dot', c: BLUE, pts: inv }, { name: '$P/4\\pi r^{2}$', c: ORANGE, from: 0.17, f: E1 }, { kind: 'dot', mark: 'sq', c: GREEN, pts: [[v.r, E1(v.r)]] }] }), cap: (v) => `At ${v.r.toFixed(2)} m: ${E1(v.r).toFixed(0)} W/m². At half that distance: ${E1(v.r / 2).toFixed(0)} W/m², four times as much.` }],
  ], [
    ['h', 'Example: solar power on Mars'],
    ['p', 'Mars is farther from the sun, so a panel there gets less light. The newest Mars rovers use a nuclear power source instead of panels.'],
    ['eq', '\\frac{E_{Mars}}{E_{Earth}} = \\left(\\frac{1}{1.52}\\right)^{2} = 0.43'],
    ['note', 'fix', 'The lecture rounds Mars to twice the Earth’s distance, which gives one quarter. It is 1.52 times as far, which gives 43%. Some rovers did run on solar panels, such as Spirit and Opportunity. Curiosity and Perseverance use nuclear power.'],
    ['h', 'Testing the law'],
    ['p', 'Measure $E$ at several distances. Take the log of both sides, and the power comes down in front:'],
    ['eq', '\\log E = \\log\\frac{P}{4\\pi} - 2\\log r'],
    ['plot', { h: 470, spec: () => ({ x: { min: -0.8, max: 0.1, step: 0.1, label: '$\\log_{10} r$ ($r$ in m)' }, y: { min: 0.6, max: 2.6, step: 0.4, label: '$\\log_{10} E$' }, series: [{ name: 'same readings', kind: 'dot', c: BLUE, pts: logs }, { name: 'linear fit', c: ORANGE, f: lf.f }] }), cap: `The slope of this fit is ${lf.c[1].toFixed(2).replace('-', '−')}. Theory says −2.` }],
    ['note', 'key', '$\\eta = IV/(EA)$. Double the distance, a quarter of the light. On log axes the slope is the exponent.'],
  ]] },
]);

// ---------- Lecture 11
const nk = sl('n', 'Exponent $n$', -3, 4, 0.25, -2, (v) => String(v).replace('-', '−')); nk.label = 'Exponent n'; const kk = sl('k', 'Constant', 0.5, 5, 0.5, 1, (v) => v.toFixed(1)); kk.label = 'Constant k';
const planets = [['Mercury', 0.387, 0.241], ['Venus', 0.723, 0.615], ['Earth', 1, 1], ['Mars', 1.524, 1.881], ['Jupiter', 5.203, 11.86], ['Saturn', 9.58, 29.4], ['Uranus', 19.2, 84.0], ['Neptune', 30.1, 164.8]];
const pow10 = (v) => (Number.isInteger(+v.toFixed(6)) ? (Math.abs(v) < 5 ? String(+(10 ** v).toPrecision(3)) : `$10^{${v}}$`) : '');
const c11 = chapter(11, { label: 'A5.2', part: PART, title: 'Mathematical Power Law Scaling', read: 'Section 10.4', lab: 'Lab A5, part 2',
  about: ['This is not about electrical power. A **power law** is a rule of the form $y = kx^n$, and nature is full of them: light, heat, pipes, animals, planets.', 'All of them become straight lines on log-log axes, and the slope is the exponent. That is how you prove your data follow one.'],
  learn: ['Five famous power laws and their exponents.', 'Why logs turn a power law into a line.', 'How to read the exponent off a log-log plot.', 'How to use this on your light data.'],
  idea: 'If the data make a straight line on a log-log plot, it is a power law, and the slope is the exponent.' },
{ build: S.scaling, caption: 'Light spreading over tiles, and the same law on two graphs', instruct: 'Slide the screen away from the lamp.', controls: [sl('r', 'Distance', 1, 4, 0.1, 1, (v) => v.toFixed(1))], body: ['The same light passes through every screen. Twice as far away it covers four tiles, three times as far it covers nine.', 'Plot brightness against distance and you get a curve. Take logs of both and it is a straight line going down with slope −2.'],
  eq: { tex: 'y = k\\,x^{n} \\;\\Rightarrow\\; \\log y = \\log k + n\\log x', say: 'the exponent comes down in front and becomes a slope' }, words: [['power law', 'One quantity goes as another to a fixed power.'], ['log-log plot', 'A graph with a log scale on both axes.']],
  predict: { q: 'You move from distance 1 to distance 3. The brightness on each tile…', options: ['drops to 1/3', 'drops to 1/6', 'drops to 1/9'], answer: 2, why: '1/9. The light covers a square three times as wide and three times as tall, so nine tiles share what one tile had.' },
  challenge: { text: 'Find the distance where each tile gets one tenth of the light.' }, notes: ['The lamp sends light equally in all directions.', 'Distance 1 is where one tile fits the beam.'], actions: [1, 2, 3, 4].map((r) => ({ label: `Distance ${r}`, do: (f) => f.to(r) })),
  tour: [{ say: 'At distance 1 the light fills one tile.', dur: 3, cam: [-1, 2, 0, -0.1, 0.22, 10], do: (f) => f.to(1) }, { say: 'Farther out it has to cover more of them.', dur: 4.4, cam: [0, 2.4, 0, 0, 0.2, 12], during: (f, t, a) => a.set('r', +(1 + 2 * Math.min(1, t / 3.6)).toFixed(1)) }, { say: 'On log axes the curve is a straight line.', dur: 3.6, cam: [1.6, 4.4, -0.8, 0, 0.12, 9] }] }, [
  { title: 'Power laws in nature', what: 'Light, heat, pipes, animals, planets', pages: [[
    ['table', { head: ['Law', 'Rule', 'Exponent $n$'], w: [2.4, 2, 1], rows: [['Brightness and distance', '$E \\propto r^{-2}$', '−2'], ['Heat radiated by a hot object', '$\\dot{q} \\propto T^{4}$', '4'], ['Laminar flow through a pipe', '$Q \\propto D^{4}$', '4'], ['Metabolism of an animal (Kleiber)', '$\\dot{q} \\propto m^{0.75}$', '¾'], ['Orbital period (Kepler)', '$T \\propto r^{1.5}$', '3/2']] }],
    ['p', '**Hot objects.** Everything warm gives off light, mostly infrared. You do too. At about 1000 K charcoal glows a faint red. At 5000 K and more, like the surface of a star, things glow white and very bright.'],
    ['p', '**Pipes.** Make a pipe twice as wide and laminar flow goes up 16 times.'],
    ['fig', { ...F.animals, cap: '**Kleiber’s law.** Heavier animals burn more energy, but less than you would expect from their weight. The exponent does not have to be a whole number.' }],
    ['plot', { h: 430, tag: 'THEORY · about 3.4 W for 1 kg', spec: () => ({ x: { min: -2, max: 4, step: 1, label: 'body mass (kg)', f: pow10 }, y: { min: -1, max: 4, step: 1, label: 'metabolism (W)', f: pow10 }, series: [{ c: GREEN, f: (x) => 0.53 + 0.75 * x }, { kind: 'dot', c: ORANGE, pts: [[-1.7, 0.53 - 1.275], [1.85, 0.53 + 1.3875], [3.6, 0.53 + 2.7]] }], notes: [{ x: -1.3, y: -0.85, t: 'mouse' }, { x: 2, y: 1.65, t: 'person' }, { x: 3.5, y: 3.5, t: 'elephant', al: 'right' }] }), cap: 'Kleiber’s line, with three animals placed on it by weight.' }],
  ], [
    ['h', 'Kepler and the planets'],
    ['p', 'The farther a planet is from the sun, the longer its year. Mercury needs 88 days. Neptune needs 165 years. The distance is the **semi-major axis** of the orbit.'],
    ['plot', { h: 560, tag: 'REAL VALUES · planet data', spec: () => ({ x: { min: -1, max: 2, step: 1, label: 'distance from the sun (Earth = 1)', f: pow10 }, y: { min: -1, max: 3, step: 1, label: 'orbital period (years)', f: pow10 }, series: [{ name: 'slope 3/2', c: ORANGE, f: (x) => 1.5 * x }, { name: 'the eight planets', kind: 'dot', c: BLUE, pts: planets.map(([, r, T]) => [Math.log10(r), Math.log10(T)]) }], legend: 'tl', notes: [{ x: -0.35, y: -0.78, t: 'Mercury' }, { x: 0.06, y: -0.18, t: 'Earth' }, { x: 0.78, y: 0.95, t: 'Jupiter' }, { x: 1.52, y: 1.9, t: 'Neptune' }] }), cap: 'On a log-log plot the planets sit on a straight line with slope 3/2.' }],
    ['note', 'fix', 'The lecture says Neptune takes “well over a couple hundred years”. It is 165 years. Pluto takes 248.'],
    ['note', 'tip', 'When you see a log-log plot in a heat transfer or fluids textbook, there is usually a power law behind it.'],
  ]] },
  { title: 'Finding the exponent', what: 'Logs, slope, MATLAB, your light data', pages: [[
    ['p', 'Start from any power law and take the log of both sides. Two rules do the work: the log of a product is a sum, and the exponent comes out in front.'],
    ['eq', '\\begin{aligned} y &= k\\,x^{n}\\\\ \\log y &= \\log k + \\log x^{n}\\\\ \\log y &= \\log k + n\\log x \\end{aligned}'],
    ['p', 'Call $y\' = \\log y$ and $x\' = \\log x$:'],
    ['eq', 'y\' = \\underbrace{n}_{\\text{slope}}x\' + \\underbrace{\\log k}_{\\text{intercept}}'],
    ['p', 'That is the equation of a line. The slope **is** the exponent.'],
    ['steps', ['Take the log of both columns of data.', 'Plot one against the other. Is it a straight line? Then it is a power law.', 'Fit a line. The slope is $n$.', 'The intercept is $\\log k$, so $k = 10^{\\text{intercept}}$ for base 10 logs.']],
    ['code', ['p = polyfit(log10(r), log10(E), 1);   % a straight line', 'n = p(1)                              % the slope: expect -2', 'k = 10^p(2)                           % the constant', 'loglog(r, E, "o", r, k*r.^n, "-")     % log axes, original units']],
  ], [
    ['ctl', [nk, kk]],
    ['plot', { h: 500, tag: 'THEORY · ordinary axes', spec: (v) => ({ x: { min: 0, max: 5, step: 1, label: '$x$' }, y: { min: 0, max: 10, step: 2, label: '$y = kx^{n}$' }, series: [{ c: BLUE, from: 0.02, f: (x) => v.k * x ** v.n }] }), cap: 'On ordinary axes it is hard to tell one exponent from another.' }],
    ['plot', { h: 500, tag: 'THEORY · the same law, log axes', spec: (v) => ({ x: { min: -1, max: 1, step: 0.5, label: '$\\log_{10} x$' }, y: { min: -4, max: 4, step: 1, label: '$\\log_{10} y$' }, series: [{ c: ORANGE, f: (x) => Math.log10(v.k) + v.n * x }], hlines: [{ y: 0 }], vlines: [{ x: 0 }] }), cap: (v) => `A straight line of slope ${String(v.n).replace('-', '−')}. It crosses $x\' = 0$ at log k = ${Math.log10(v.k).toFixed(2).replace('-', '−')}.` }],
    ['note', 'exam', 'Power laws and log-log plots are on the final’s topic list. Be ready to read a slope off a graph.'],
    ['note', 'key', 'Straight line on log-log axes means power law. Slope means exponent. For your lamp data the slope should be −2.'],
  ]] },
]);

// ---------- Lecture 12
const sun = sl('sun', 'Daily sun', 3, 7.5, 0.1, 5.5, (v) => v.toFixed(1)), roof = sl('roof', 'Roof', 3, 25, 0.5, 12.5, (v) => v.toFixed(1) + ' m²'), eff = sl('eff', 'Efficiency', 15, 24, 1, 21, (v) => v + '%'), pw = sl('pw', 'Device power', 50, 3000, 50, 550, (v) => v + ' W'), hrs = sl('hrs', 'Hours a day', 0.5, 24, 0.5, 2, (v) => v.toFixed(1));
const size = (v) => { const n = Math.floor(v.roof / 2.3), A = n * 2.3, day = A * v.sun * v.eff / 100; return { n, A, day, half: day / 2, nb: Math.ceil(day / 2 / 3.6) }; };
const c12 = chapter(12, { label: 'A6', part: PART, title: 'Solar Microgrids', lab: 'Lab A6 and the midterm report',
  about: ['The grid sends AC power across the country. If you do not like that, you can live off the grid: panels on the roof, a battery for the night, and a few boxes in between.', 'For the midterm report you design one for a camper van. The lecture works through a cabin in Colorado as the example.'],
  learn: ['The parts of a solar microgrid.', 'Joules, watts and kilowatt-hours.', 'How to size panels and batteries.', 'How to decide whether a device is feasible.'],
  idea: 'Daily energy is efficiency × area × daily sun. Compare every device with that number.' },
labFigure('A6', { caption: 'A microgrid in a camper van, by day and by night' }), [
  { title: 'Parts and units', what: 'Panel, controller, battery, inverter; J, W and kWh', pages: [[
    ['fig', { ...microgrid, cap: 'The bench version you build in lab A6.' }],
    ['table', { head: ['Part', 'Job'], w: [1, 3], rows: [['Solar panel', 'makes power, but only by day, and at a voltage that varies'], ['Charge controller', 'turns that into the right voltage for the battery'], ['Battery', 'stores energy for the night. In the lab: 12 V lead acid, 7 to 9 Ah'], ['USB output', '5 V for phones and small devices'], ['Inverter', '12 V DC to 120 V, 60 Hz AC, if you need an outlet']] }],
    ['note', 'caution', 'Lead acid batteries are dangerous. Never let anything metal join the two terminals.'],
  ], [
    ['p', 'The lecture calls units the trickiest part of the analysis, so take them slowly.'],
    ['fig', { ...F.unitsFig, cap: 'A kilowatt-hour is an amount of **energy**, not a rate.' }],
    ['table', { head: ['Quantity', 'SI unit', 'Used for electricity'], w: [1.3, 1.5, 1.8], rows: [['Energy', 'J', 'kWh (1 kWh = 3.6 million J)'], ['Power', 'W = J/s', 'kW'], ['Average power use', 'W', 'kWh/day'], ['Irradiance', 'W/m²', 'kWh/day/m²']] }],
    ['p', 'Most large appliances use around 1 kW: a dryer, a microwave, an air fryer, an air conditioner. Run a 1 kW air fryer for one hour every day and you use 1 kWh/day.'],
    ['h', 'How much sun'],
    ['table', { cap: 'Average daily sun, read off the National Renewable Energy Laboratory’s map in the lecture.', head: ['Place', 'kWh/day/m²'], rows: [['Southern Arizona', 'about 7'], ['Colorado', 'about 5.5'], ['Northern Indiana', 'about 4']] }],
    ['h', 'From lab A5 to lab A6'],
    ['eq2', ['\\eta = \\frac{I V}{E A}'], ['\\dot{q}_{avg} = \\eta\\,A\\,E_{avg}'], 'A5 measured the efficiency. A6 uses it to predict the output.'],
  ]] },
  { title: 'Example: a cabin in Colorado', what: 'Panels, daily energy, an air conditioner', pages: [[
    ['fig', { ...F.cabin, cap: 'The cabin and its microgrid.' }],
    ['steps', ['**Roof.** 2.5 m × 5 m = 12.5 m².', '**One panel.** 82 in × 44 in ≈ 3600 in² ≈ 2.3 m².', '**How many?** 12.5 / 2.3 = 5.43. Round **down**, because panels cannot hang over the edge: 5 panels.', '**Panel area.** 5 × 2.3 = 11.5 m².', '**Efficiency** from the data sheet: 21% = 0.21.', '**Daily sun** in Colorado: 5.5 kWh/day/m², the low end, to be careful.']],
    ['eq', '\\dot{q}_{avg} = (0.21)(11.5\\ \\mathrm{m^{2}})\\left(5.5\\ \\mathrm{\\frac{kWh}{day\\cdot m^{2}}}\\right) = 13.3\\ \\mathrm{kWh/day}'],
    ['note', 'tip', 'Do not worry about how the panels tile the roof. Area over area is a good enough estimate.'],
  ], [
    ['h', 'Is a window air conditioner feasible?'],
    ['steps', ['Look the device up on a store’s website. You need two of $I$, $V$ and power. The third follows from $\\dot{q} \\approx IV$, assuming no phase shift, which gives an upper estimate.', 'This one: 4.7 A at 115 V AC, so about 540 W. The lecture rounds to 0.5 kW. That is the **instantaneous** power.', 'Estimate its use: 2 hours per day.', '0.5 kW × 2 h/day = **1 kWh/day**.', 'Compare: 1 is less than 13.3, so **yes, it is feasible**. It could almost run all day.']],
    ['p', 'Outlets are called 120 V, but anything from 110 to 130 V will run on them.'],
    ['h', 'Try your own'],
    ['ctl', [sun, roof, eff, pw, hrs]],
    ['table', { head: ['Result', 'Value'], w: [2, 1.4], rows: (v) => { const q = size(v), use = v.pw * v.hrs / 1000; return [['Panels that fit', `${q.n} (${q.A.toFixed(1)} m²)`], ['Energy made per day', q.day.toFixed(1) + ' kWh'], ['Device uses per day', use.toFixed(1) + ' kWh'], ['Feasible?', use <= q.day ? '**yes**' : '**no**'], ['Batteries (48 V, 75 Ah) for half a day', String(q.nb)]]; } }],
    ['note', 'why', 'It is fine if a device is **not** feasible. Sometimes the hardest part of the job is telling people no.'],
  ]] },
  { title: 'Batteries, boxes and cost', what: 'Storage, controller, inverter, the report', pages: [[
    ['h', 'How much to store'],
    ['p', 'The battery must hold half a day of energy for the night: 13.3 / 2 ≈ 6.7 kWh.'],
    ['eq', 'U = Q\\,V', '', 'charge times voltage: a volt is a joule per coulomb, and an amp-hour times a volt is a watt-hour'],
    ['p', 'The battery in the example is 48 V and 75 Ah. It costs over 2000 dollars.'],
    ['eq', 'U = (75\\ \\mathrm{Ah})(48\\ \\mathrm{V}) = 3600\\ \\mathrm{Wh} = 3.6\\ \\mathrm{kWh}'],
    ['p', '6.7 / 3.6 = 1.9, so you need **two**. That is close to 5000 dollars, and the batteries are most of the cost, just as in a phone or a laptop.'],
    ['note', 'tip', 'If your answer is twenty 12 V batteries, move up to 48 V ones.'],
    ['h', 'Lead or lithium'],
    ['p', 'The lab’s lead acid battery is as heavy as a brick. Lithium is far lighter for the same charge, which is why phones, laptops and cars use it. In a parked van weight matters less than capacity.'],
    ['note', 'fix', 'The lecture gives lead an “atomic mass of 82” and lithium 3. Those are atomic **numbers**. The masses are 207 and 6.9, so the point holds: lead is about 30 times heavier per atom.'],
  ], [
    ['h', 'The other two boxes'],
    ['table', { head: ['Part', 'In the example', 'Check that'], w: [1.2, 1.6, 2.3], rows: [['Charge controller', '48 V, about 530 dollars', 'its voltage matches the battery, and it can handle the instantaneous power'], ['Inverter', '48 V DC to 120 V AC, 700 W', 'its power is above the device’s 540 W']] }],
    ['p', 'So there are two tests for every device. **Energy per day** must fit the panels. **Instantaneous power** must fit the controller and the inverter.'],
    ['h', 'The midterm report'],
    ['check', ['Look up your ID number in the A6 devices list for your van, place and devices.', 'Find the roof area and the daily sun for your place.', 'Do the feasibility check for all four devices.', 'Choose batteries, charge controller and inverter.', 'Put everything in neat tables.', 'Add up the **total cost**, and put it in the summary at the start.']],
    ['note', 'why', 'What does the customer want to know first? Not every step you did. They want to know how much it costs.'],
    ['note', 'key', 'Daily energy = ηAE. Round panels down and batteries up. Store half a day. Cost goes in the summary.'],
  ]] },
]);
export default [c9, c10, c11, c12];
void SOFT; void INK; void RED; void ch; void panelFig;
