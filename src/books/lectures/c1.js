// Lectures 1 to 4: Galileo's ramp, two circuit examples and the first transducers.
import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { incline } from '../ame/drawings.js';
import { chapter, labFigure, sl, ch, minus } from './kit.js';
import * as F from './figs1.js'; import * as S from './scenes1.js'; import * as M from './model.js';
const PART = 'mechanics', G = M.G;
const mA = (i) => minus((i * 1000).toFixed(Math.abs(i) < 0.001 ? 3 : 1)) + ' mA';

// ---------- Lecture 1
const TH = 8.06, P1 = 0.511, gOf = (p, th) => 2 * 7 / 5 * p / Math.sin(th * M.RAD);
const run = (() => { const n = noise(6), a = 2 * P1; return [[0, 0], ...[0.1, 0.2, 0.3, 0.4, 0.5].map((x) => [Math.sqrt(2 * x / a) * (1 + 0.011 * n()), x])]; })(), fit = polyfit(run, 2), gFit = gOf(fit.c[2], TH), gPm = gOf(fit.ci[2], TH);
const c1 = chapter(1, { label: 'A1', part: PART, title: 'Galileo’s Inclined Plane', read: 'Chapter 1 and Section 10.3', lab: 'Lab A1, the inclined plane',
  about: ['A ball rolls down a ramp between two photogates. You measure the time for several distances and use it to work out $g$.', 'The lecture also covers the story behind the experiment, reading a meter stick, SI units, and how to turn a curve fit into a number with error bars.'],
  learn: ['Why Galileo used a shallow ramp instead of a drop.', 'Where $\\frac{5}{7}g\\sin\\theta$ comes from.', 'How photogates and a counter-timer measure time.', 'How to fit a quadratic and report $g$ with 95% confidence bounds.'],
  idea: 'Distance grows with the square of time. The number in front of $t^2$ holds $g$.' },
labFigure('A1', { caption: 'A ball, a ramp and two photogates' }), [
  { title: 'Galileo and the ramp', what: 'The history, the drag force and the theory', pages: [[
    ['p', 'Around the year 1600 Galileo timed balls on a ramp. The story says he found that all things fall at the same **speed**. That is not quite right. They fall with the same **acceleration**, 9.8 m/s², when drag is small enough to ignore.'],
    ['p', 'The other story, that he dropped balls off the Leaning Tower of Pisa and they landed together, is not true according to the lecture. It would not have worked either. With air drag the heavier ball lands first, which is why a hammer beats a feather.'],
    ['h', 'Why a shallow ramp'],
    ['p', 'Drag grows with speed squared. On a shallow ramp the ball moves slowly, so drag is almost nothing next to gravity. The ball is also slow enough to time.'],
    ['eq', 'F_{drag} \\propto v^{2} \\qquad\\qquad t \\propto \\sqrt{x}', '', 'drag vanishes at low speed; Galileo measured that time goes with the square root of distance'],
    ['plot', { h: 520, tag: 'THEORY · ramp at 8.06°', spec: () => ({ x: { min: 0, max: 0.6, step: 0.1, label: 'distance, $x$ (m)' }, y: { min: 0, max: 1.2, step: 0.2, label: 'time, $t$ (s)' }, series: [{ c: BLUE, f: (x) => Math.sqrt(x / P1) }, { kind: 'dot', c: ORANGE, pts: [[0.1, Math.sqrt(0.1 / P1)], [0.4, Math.sqrt(0.4 / P1)]] }], notes: [{ x: 0.36, y: 0.2, t: '4 times the distance, 2 times the time', al: 'center' }] }), cap: 'Galileo’s empirical law. He wrote numbers down and looked for a rule that fits them, one of the first people known to do so.' }],
  ], [
    ['p', 'Isaac Newton came in the next generation. Galileo’s results were one of the things that led him to calculus and to the laws of motion. In Newton’s form, distance is a function of time:'],
    ['eq', 'x(t) = \\frac{1}{2}\\,a\\,t^{2} + v_0\\,t + x_0', '', 'constant acceleration $a$, starting speed $v_0$, starting place $x_0$'],
    ['fig', { ...F.rampForces, cap: 'The part of gravity that points along the ramp, and what is left after the ball starts to spin.' }],
    ['eq', 'x(t) = \\frac{1}{2}\\left(\\frac{5}{7}\\,g\\sin\\theta\\right)t^{2} + v_0\\,t + x_0', '', 'a solid ball rolling without slipping down a ramp at angle θ'],
    ['list', ['$\\sin\\theta$ is the projection of gravity onto the ramp.', '$\\frac{5}{7}$ is there because the ball rolls. Some energy goes into rotation.', 'Start the ball right behind photogate A. Then $x_0 \\approx 0$ and $v_0 \\approx 0$.']],
    ['note', 'fix', 'At one point the lecture says the acceleration term is “one half times 5/7 sine theta” and leaves out $g$. The full term is $\\frac{1}{2}\\cdot\\frac{5}{7}\\,g\\sin\\theta$, as written above and as used later in the lecture.'],
  ]] },
  { title: 'Instruments and units', what: 'Meter stick, resolution, SI units, photogates', pages: [[
    ['h', 'The meter stick'],
    ['p', 'It is the most basic instrument there is. Every instrument has limits, and the first is **resolution**: how fine its marks are.'],
    ['fig', { ...F.salmon, cap: 'A small salmon on a stick marked every centimeter. You judge the tail to be a little under halfway from 9 to 10, so you write 9.4 cm, and add half a division as the resolution uncertainty.' }],
    ['h', 'Why this course uses SI units'],
    ['p', 'SI units are tied to things you can check in the world, so calculations and calibrations get easier.'],
    ['table', { head: ['Property', 'Value', 'Why it helps'], w: [1.5, 1.7, 2.2], rows: [['Density of water', '1 g/cm³ = 1000 kg/m³', 'easy numbers in pressure calculations'], ['Pendulum 1 m long', '1 s for each half swing', 'an early proposal for the length of the meter'], ['Water freezes', '0 °C', 'ice water is a calibration standard'], ['Water boils', '100 °C (sea level)', 'so is boiling water']] }],
    ['note', 'fix', 'The lecture calls 1 second the period of a 1 m pendulum. One second is **half** a cycle, one swing across. The full period is $2\\pi\\sqrt{L/g}$ = 2.0 s. The 1 s pendulum was a proposal; the meter was finally set from the size of the Earth.'],
  ], [
    ['h', 'Photogates'],
    ['p', 'Inside each gate a red LED shines on a **photoresistor**, which gives a voltage. When the ball blocks the light the voltage drops to zero. That drop is the signal.'],
    ['fig', { ...F.photogate, cap: 'One photogate, and the two signals that reach the LabQuest. Gate A starts the clock and gate B stops it. This is called a **counter-timer** measurement.' }],
    ['h', 'What you measure'],
    ['steps', ['Find the angle θ of your ramp.', 'Set gate B at 10, 20, 30, 40 and 50 cm from gate A.', 'Start the ball as close to gate A as you can. Let go, and read the time.', 'Take five times at each distance and average them.', 'Add the point (0, 0). The ball covers no distance in no time.']],
    ['fig', { ...incline, cap: 'The set-up: $x$ is measured along the ramp.' }],
    ['note', 'tip', 'The next lab opens up this idea: you build a light sensor yourself and measure its voltage.'],
  ]] },
  { title: 'From data to g', what: 'Plot, quadratic fit, confidence bounds, MATLAB', pages: [[
    ['h', 'Plot distance against time'],
    ['p', 'You **measured** time for each distance. You **plot** distance against time. The reason is that Newton’s theory gives $x$ as a function of $t$, and the point is to compare with the theory.'],
    ['note', 'exam', 'This hangs people up every year. A report is not a diary of what you did in the order you did it. Put the science first: which formula is being tested?'],
    ['p', 'Then fit a second-order polynomial. **Least squares** finds the three **fitting parameters** that make the total squared error as small as possible.'],
    ['eq', 'x = p_1 t^{2} + p_2 t + p_3 \\qquad\\qquad p_1 = \\frac{1}{2}\\cdot\\frac{5}{7}\\,g\\sin\\theta', '', 'match the term in front of $t^2$ to the theory'],
    ['plot', { h: 590, spec: () => ({ x: { min: 0, max: 1.2, step: 0.2, label: 'time, $t$ (s)' }, y: { min: 0, max: 0.6, step: 0.1, label: 'distance, $x$ (m)' }, legend: 'tl', series: [{ name: 'average of five times', kind: 'dot', c: BLUE, pts: run }, { name: 'quadratic fit', c: ORANGE, f: fit.f }] }), cap: `Simulated data for a ramp at 8.06°. This fit gives $p_1$ = ${fit.c[2].toFixed(3)} and $g$ = ${gFit.toFixed(1)} ± ${gPm.toFixed(1)} m/s².` }],
  ], [
    ['h', 'Worked example from the lecture'],
    ['p', 'The ramp is at θ = 8.06°. The fit returned $p_1$ = 0.511, with 95% confidence bounds 0.49 and 0.53. It also returned $p_2$ = 0.266 and $p_3$ = −0.000229.'],
    ['eq', 'g = \\frac{2\\cdot 7}{5}\\,\\frac{p_1}{\\sin\\theta} = \\frac{2.8\\,(0.511)}{\\sin 8.06^{\\circ}} = 10.2\\ \\mathrm{m/s^{2}}'],
    ['table', { cap: 'Put all three values of $p_1$ through the same formula.', head: ['', '$p_1$ (m/s²)', '$g$ (m/s²)'], rows: [['lower bound', '0.49', gOf(0.49, TH).toFixed(1)], ['best value', '0.511', gOf(0.511, TH).toFixed(1)], ['upper bound', '0.53', gOf(0.53, TH).toFixed(1)]] }],
    ['p', 'Report $g$ = 10.2 ± 0.4 m/s² in the plot’s caption. **95% confidence** means you can be 95% sure the true value lies inside the bounds. Here 9.8 is just inside, so the experiment worked.'],
    ['p', 'Large error bars are honest and can be fine. If they are as large as ±6 on a value of 10, look for a bad data point.'],
    ['code', ['clc; close all;', 'tfit = linspace(0, 1.2, 1000);        % 1000 points, so the curve is smooth', 'p1 = 0.511; p2 = 0.266; p3 = -0.000229; % typed in from the fit', 'xfit = p1*tfit.^2 + p2*tfit + p3;', 'plot(t, x, "o", tfit, xfit, "-")'], 'Typing the coefficients in and drawing the curve yourself is easier to format than the plot that fit() makes.'],
    ['note', 'key', '$x$ goes with $t^2$. Solve $p_1$ for $g$, then do the same to both bounds. Resolution uncertainty is half a division.'],
  ]] },
]);

// ---------- Lecture 2
const I0 = M.twoLoop(), v1 = sl('V1', '$V_1$', 0, 24, 0.5, 12, (v) => v.toFixed(1) + ' V'); v1.label = 'V₁'; const v2 = sl('V2', 'V₂', 0, 24, 0.5, 5, (v) => v.toFixed(1) + ' V');
const c2 = chapter(2, { label: 'Supplemental 1', part: PART, title: 'DC Circuits: two supplies, four resistors', lab: 'Lab A2 and the homework',
  about: ['A worked example. Two supplies feed four resistors, and the question is how much current flows in each one.', 'It looks like a physics class problem, but the method works for any circuit: write one equation for each unknown, put them in a matrix, and let MATLAB solve it.'],
  learn: ['Kirchhoff’s current law and voltage law, with the right signs.', 'How to write four equations for four currents.', 'How to turn them into a matrix equation.', 'How to solve it in MATLAB and check the answer makes sense.'],
  idea: 'Charge going into a node comes out of it. Voltages around any closed loop add to zero.' },
{ build: S.loops, caption: 'The two-loop circuit, with moving charge', instruct: 'Change the supplies and watch the currents.', controls: [v1, v2], body: ['Two supplies push charge into the same middle branch. Every bead is a little charge. Beads that meet at the top both go down through $R_3$.', 'Raise $V_2$ and see its share grow. Lower it far enough and its current runs backwards.'],
  eq: { tex: 'I_1 + I_2 = I_3 \\qquad I_1 = I_4', say: 'what goes into a node comes out of it' }, words: [['node', 'A point where wires meet.'], ['loop', 'Any closed path around the circuit.']],
  predict: { q: 'With 12 V and 5 V, which branch carries the least current?', options: ['R₁, 100 Ω', 'R₂, 220 Ω', 'R₃, 100 Ω'], answer: 1, why: '$R_2$. It is the largest resistor and it is fed by the smallest voltage. The middle point already sits near 4.9 V, so there is almost nothing left to push current through it.' },
  challenge: { text: 'Set the supplies so that no current flows through R₂.' }, notes: ['Ideal supplies and wires.', 'Beads move at a speed set by the current, much faster than real electrons drift.'], actions: [{ label: '12 V and 5 V', do: (f) => f.to(12, 5) }, { label: 'Equal, 12 V', do: (f) => f.to(12, 12) }, { label: 'V₂ off', do: (f) => f.to(12, 0) }],
  tour: [{ say: 'V₁ sends current through R₁, R₃ and R₄.', dur: 3.6, cam: [-1.4, 2.6, 0, -0.05, 0.3, 11] }, { say: 'V₂ adds almost nothing at 5 V.', dur: 3.6, cam: [1.4, 2.6, 0, 0.05, 0.3, 11] }, { say: 'Raise it and both share the middle branch.', dur: 4.4, cam: [0, 2.6, 0, 0, 0.3, 13], during: (f, t, a) => a.set('V2', Math.min(20, 5 + Math.round(t * 8) / 2)) }] }, [
  { title: 'Four equations', what: 'The circuit, sign rules, Kirchhoff’s laws', pages: [[
    ['p', '**Given:** $V_1$ = 12 V, $V_2$ = 5 V, $R_1$ = 100 Ω, $R_2$ = 220 Ω, $R_3$ = 100 Ω, $R_4$ = 47 Ω. **Find:** $I_1$, $I_2$, $I_3$ and $I_4$.'],
    ['fig', { ...F.twoLoopFig(true), cap: 'Draw an arrow for each current first. If you guess a direction wrong, the answer comes out negative and nothing else changes.' }],
    ['p', 'Four unknowns need four equations.'],
    ['h', 'Current law: conservation of charge'],
    ['eq', 'I_1 + I_2 = I_3', '(1)', 'at the top node, two currents go in and one comes out'],
    ['eq', 'I_1 = I_4', '(2)', 'what leaves the supply $V_1$ has to come back to it'],
  ], [
    ['h', 'Voltage law: the loop rule'],
    ['p', 'Walk around each loop in the direction the current flows and add up the voltages.'],
    ['fig', { ...F.signs, cap: 'Going from the short plate to the long plate adds $V$. Going with the current through a resistor subtracts $IR$.' }],
    ['eq', 'V_1 - I_1R_1 - I_3R_3 - I_4R_4 = 0', '(3)', 'left loop, clockwise'],
    ['eq', 'V_2 - I_2R_2 - I_3R_3 = 0', '(4)', 'right loop, counterclockwise, the way its current flows'],
    ['note', 'tip', 'Keep the letters. Students who put the numbers in now end up with a mess of algebra. Letters are easier to check, and easier to type.'],
    ['p', 'Move the supplies to the other side so that every equation has currents on the left and known values on the right:'],
    ['eq', '\\begin{aligned} I_1 + I_2 - I_3 &= 0\\\\ I_1 - I_4 &= 0\\\\ I_1R_1 + I_3R_3 + I_4R_4 &= V_1\\\\ I_2R_2 + I_3R_3 &= V_2 \\end{aligned}'],
  ]] },
  { title: 'Solve it with a matrix', what: 'Matrix form, MATLAB script, answers, live check', pages: [[
    ['p', 'The “MAT” in MATLAB stands for matrix. Each row below is one equation, and each column belongs to one current. Multiply a row by the column of currents, term by term, and you get the equation back.'],
    ['eq', '\\begin{bmatrix} 1 & 1 & -1 & 0\\\\ 1 & 0 & 0 & -1\\\\ R_1 & 0 & R_3 & R_4\\\\ 0 & R_2 & R_3 & 0 \\end{bmatrix} \\begin{bmatrix} I_1\\\\ I_2\\\\ I_3\\\\ I_4 \\end{bmatrix} = \\begin{bmatrix} 0\\\\ 0\\\\ V_1\\\\ V_2 \\end{bmatrix}'],
    ['eq', '\\mathbf{R}\\,\\vec{I} = \\vec{V} \\quad\\Rightarrow\\quad \\vec{I} = \\mathbf{R}^{-1}\\,\\vec{V}', '', 'Ohm’s law with a matrix of resistances'],
    ['code', ['clc; close all;                 % start clean', 'V1 = 12; V2 = 5;                % volts', 'R1 = 100; R2 = 220; R3 = 100; R4 = 47;   % ohms', 'R = [1 1 -1 0; 1 0 0 -1; R1 0 R3 R4; 0 R2 R3 0]   % ; starts a new row', 'V = [0; 0; V1; V2]              % a column', 'I = inv(R)*V                    % amps'], 'No semicolon at the end of the last three lines, so MATLAB prints them and you can check.'],
    ['note', 'caution', 'Use $*$ here, not $.*$ . The dot version multiplies element by element. This needs a true matrix product.'],
  ], [
    ['table', { cap: 'The answer for the given values.', head: ['Current', 'Through', 'Value'], rows: ['1', '2', '3', '4'].map((k, i) => [`$I_${k}$`, `$R_${k}$`, mA(I0[i])]) }],
    ['p', 'The lecture reads these off as about 48 mA and about 0.5 mA. **Does it make sense?** Yes. $V_2$ is the small supply and $R_2$ is the largest resistor, and a small voltage over a large resistance gives little current.'],
    ['ctl', [v1, v2]],
    ['plot', { h: 560, tag: 'CALCULATED · from the four equations', spec: (v) => { const X = Array.from({ length: 49 }, (_, i) => i / 2), y = (k) => X.map((q) => [q, M.twoLoop(v.V1, q)[k] * 1000]), now = M.twoLoop(v.V1, v.V2); return { x: { min: 0, max: 24, step: 4, label: 'second supply, $V_2$ (V)' }, y: { min: -100, max: 200, step: 50, label: 'current (mA)' }, legend: 'tl', hlines: [{ y: 0 }], series: [{ name: '$I_1 = I_4$', c: BLUE, pts: y(0) }, { name: '$I_2$', c: ORANGE, pts: y(1) }, { name: '$I_3$', c: GREEN, pts: y(2) }, { kind: 'dot', c: INK, pts: [0, 1, 2].map((k) => [v.V2, now[k] * 1000]) }] }; }, cap: (v) => { const q = M.twoLoop(v.V1, v.V2); return `Now: $I_1$ = ${mA(q[0])}, $I_2$ = ${mA(q[1])}, $I_3$ = ${mA(q[2])}. A negative value means the current runs against its arrow.`; } }],
    ['note', 'key', 'One equation for each unknown. Plus $V$ from short plate to long plate, minus $IR$ with the current. Letters first, numbers last.'],
  ]] },
]);

// ---------- Lecture 3
const Rl = sl('R', 'Resistor', 100, 1000, 10, 220, (v) => v + ' Ω');
const c3 = chapter(3, { label: 'Supplemental 2', part: PART, title: 'DC Circuits: a resistor and an LED', lab: 'Lab A2 (you build this circuit) and A7',
  about: ['The second worked example is a circuit you will build many times: 5 V, a 220 Ω resistor and an LED in series.', 'The LED does not follow Ohm’s law, so you need the loop rule to find its voltage, and $P = IV$ to find its power.'],
  learn: ['What forward bias and ground mean.', 'When Ohm’s law works and when it does not.', 'Three formulas for power, and which one is always true.', 'How energy conservation checks your answer.'],
  idea: 'The voltage drops around the loop use up the whole 5 V: 3.3 V in the resistor and 1.7 V in the LED.' },
{ build: S.ledDrop, caption: 'Voltage drawn as height: 5 V at the top, ground at the bottom', instruct: 'Change the resistor and watch the current and the light.', controls: [Rl], body: ['Think of voltage as height. Each charge starts 5 V up and has to come all the way down to ground.', 'The LED always takes about 1.7 V. The resistor takes what is left, and that sets the current.'],
  eq: { tex: '5\\,\\mathrm{V} - I R - V_{LED} = 0', say: 'the loop rule, from the supply down to ground' }, words: [['ground', 'The point we call 0 V.'], ['non-ohmic', 'Does not follow $V = IR$.']],
  predict: { q: 'You replace 220 Ω with 440 Ω. The LED’s voltage…', options: ['halves', 'hardly changes', 'doubles'], answer: 1, why: 'It hardly changes. A lit LED holds nearly the same voltage. The resistor still drops about 3.3 V, so the current halves and the LED gets dimmer.' },
  challenge: { text: 'Choose a resistor that gives 10 mA.' }, notes: ['The LED is held at exactly 1.7 V here. A real one shifts by about a tenth of a volt.', 'The lecture gives 15 mA at 220 Ω.'], actions: [100, 220, 470, 1000].map((r) => ({ label: `${r} Ω`, do: (f) => f.to(r) })),
  tour: [{ say: 'Charge starts at the top, at 5 V.', dur: 3.2, cam: [0, 4.4, 0, 0, 0.16, 8] }, { say: 'The resistor takes 3.3 V. It turns into heat.', dur: 3.4, cam: [0, 3, 0, -0.1, 0.18, 9] }, { say: 'The LED takes the last 1.7 V and gives light.', dur: 3.4, cam: [0, 1.6, 0, 0.1, 0.2, 9] }] }, [
  { title: 'The LED circuit, worked', what: 'Voltage and power in each part, then the check', pages: [[
    ['p', '**Given:** a 5 V supply, a 220 Ω resistor and an LED in series, with $I$ = 15 mA. The circuit is drawn from 5 V down to ground, which is always 0 V.'],
    ['fig', { ...F.ledCircuit, cap: 'Left: the circuit. Right: the voltage as you go down through it.' }],
    ['h', '(a) Voltage across the resistor'],
    ['p', 'A resistor is ohmic, so use Ohm’s law. Change milliamps to amps first.'],
    ['eq', 'V_R = I R = (0.015\\ \\mathrm{A})(220\\ \\Omega) = 3.3\\ \\mathrm{V}'],
    ['h', '(b) Power in the resistor'],
    ['p', 'Electrons hit the atoms of the material and make them shake. The resistor heats up at a rate $\\dot{q}$, in watts.'],
    ['eq', '\\dot{q} = I V = (0.015)(3.3) = 0.0495\\ \\mathrm{W}'],
    ['eq2', ['\\dot{q} = I^{2}R = 0.0495\\ \\mathrm{W}'], ['\\dot{q} = \\frac{V^{2}}{R} = 0.0495\\ \\mathrm{W}'], 'the same answer, but only for a part that follows Ohm’s law'],
  ], [
    ['h', '(c) Voltage across the LED'],
    ['p', 'An LED is **non-ohmic**. $V = IR$ does not work for it. Use the loop rule instead.'],
    ['eq', '5 - 3.3 - V_{LED} = 0 \\quad\\Rightarrow\\quad V_{LED} = 1.7\\ \\mathrm{V}'],
    ['h', '(d) Power in the LED'],
    ['eq', '\\dot{q}_{LED} = I\\,V_{LED} = (0.015)(1.7) = 0.0255\\ \\mathrm{W}', '', '$IV$ is always true, so it is the one to use here'],
    ['table', { cap: '**Check.** The supply gives $IV$ = (0.015)(5) = 0.075 W. Energy is conserved, so the parts must add up to it.', head: ['Part', 'Voltage', 'Power'], rows: [['Resistor', '3.3 V', '0.0495 W'], ['LED', '1.7 V', '0.0255 W'], ['**Total**', '**5.0 V**', '**0.0750 W**']] }],
    ['h', 'Which way round'],
    ['fig', { ...F.biasFig, cap: 'Current only flows the way the arrow points. The small arrows in the symbol stand for light.' }],
    ['note', 'tip', 'On homework, draw a box around each answer so the grader can find it.'],
    ['note', 'key', 'Ohm’s law and $I^2R$ are for resistors. $IV$ and the loop rule work for everything.'],
  ]] },
]);

// ---------- Lecture 4
const hh = sl('h', 'Height', 0, 6, 0.1, 2, (v) => v.toFixed(1) + ' in.'), thi = sl('th', 'Slope', 5, 45, 1, 6, (v) => v + '°'), Tt = sl('Tt', 'Temperature', -10, 50, 1, 25, (v) => v + ' °C'), Qr = sl('Q', 'Flow', 0, 24, 1, 12, (v) => v + ' L/min');
const c4 = chapter(4, { label: 'A3.0', part: 'transducers', title: 'Intro to Transducers', read: 'Chapter 2', lab: 'Lab A3, sensor calibration',
  about: ['Our eyes are good at lengths. We are much worse at judging pressure, wind speed or temperature. A **transducer** turns something hard to judge into something easy to read: usually a length or a voltage.', 'This lecture goes through the ones in lab A3 and the two words that decide which one to choose: sensitivity and range.'],
  learn: ['How thermometers, manometers, Pitot-static probes and rotameters work.', 'Hydrostatic pressure, gauge pressure and absolute pressure.', 'Why more sensitivity always costs range.', 'The difference between flow rate and air speed.'],
  idea: 'You always trade sensitivity against range. A finer scale runs out sooner.' },
{ build: S.manometers, caption: 'The same pressure on a U-tube and on an inclined manometer', instruct: 'Blow harder, then change the slope.', controls: [sl('p', 'Pressure', 0, 3, 0.05, 0.6, (v) => v.toFixed(2) + ' in'), sl('th', 'Slope', 6, 45, 1, 10, (v) => v + '°')], body: ['Both tubes feel the same pressure and lift their liquid to the same height. On the slope the liquid has to travel much farther to get there.', 'A longer travel is easier to read. But the sloped tube also fills up much sooner.'],
  eq: { tex: '\\Delta p = \\rho\\, g\\, h', say: 'liquid density, times g, times the height difference' }, words: [['sensitivity', 'How much the reading moves for each unit of input.'], ['range', 'The most the instrument can measure.']],
  predict: { q: 'You lower the slope from 30° to 10°. The range…', options: ['gets larger', 'gets smaller', 'stays the same'], answer: 1, why: 'Smaller. The liquid moves 5.8 times as far as in an upright tube instead of 2 times. It reaches the end of the tube at a lower pressure.' },
  challenge: { text: 'With 1.0 inch of water, find the lowest slope that still keeps the liquid on the scale.' }, notes: ['The sloped tube is 6 inches long here.', 'Both liquids have the density of water.'], actions: [0.3, 1, 2, 3].map((p) => ({ label: `${p} in. H₂O`, do: (f) => f.to(p) })),
  tour: [{ say: 'Pressure pushes one side down and the other up.', dur: 3.6, cam: [-2.4, 2.5, 0, -0.05, 0.18, 8.5], during: (f, t, a) => a.set('p', +(Math.min(1, t / 2.4) * 0.8).toFixed(2)) }, { say: 'On a slope the same height is a long way.', dur: 3.6, cam: [1.6, 2, 0, 0.05, 0.18, 9.5] }, { say: 'Lower the slope: easier to read, sooner full.', dur: 4, cam: [1.6, 2, 0, 0.05, 0.18, 9.5], during: (f, t, a) => a.set('th', Math.round(30 - 20 * Math.min(1, t / 3))) }] }, [
  { title: 'Pressure as a length', what: 'Thermometer, hydrostatic pressure, U-tube', pages: [[
    ['p', 'The largest part of the brain’s sensory cortex handles vision, so we think in distances. That is why the simplest transducers turn a quantity into a length.'],
    ['fig', { ...F.thermometer, cap: '**Alcohol thermometer.** Temperature in, height out.' }], ['ctl', [Tt]],
    ['h', 'Hydrostatic pressure'],
    ['fig', { ...F.poolFig, cap: 'Dive down and you feel the weight of the still water above you.' }],
    ['eq', '\\Delta p = \\rho\\, g\\, h', '', '$\\rho$: density of the liquid, $g$ = 9.8 m/s², $h$: vertical distance between the two points'],
  ], [
    ['h', 'The U-tube manometer'],
    ['fig', { ...F.uTube, cap: 'Blow into one side. The liquid goes down there and up on the other side, until its weight balances your breath.' }], ['ctl', [hh]],
    ['p', 'Pressure is often written straight in inches of liquid, without $\\rho g$.'],
    ['table', { head: ['Unit', 'In pascals'], w: [1.4, 2], rows: [['1 Pa', '1 N/m²'], ['**1 inch of water**', '**249 Pa**'], ['about 30 inches of mercury', '101,000 Pa, air pressure at sea level']] }],
    ['p', 'Weather reports give air pressure in inches of mercury, measured with a mercury barometer.'],
    ['list', ['**Gauge pressure** is measured against the air around you. Blowing into one side with the other side open gives a gauge pressure.', '**Absolute pressure** is measured against a vacuum, such as outer space.']],
    ['note', 'exam', 'These lectures are for taking notes on paper. The written final is open note, and only your own handwriting counts.'],
  ]] },
  { title: 'Sensitivity and range', what: 'The trade-off, inclined manometer', pages: [[
    ['p', '**Sensitivity** is the change in the reading for a given change in the input. **Range** is the largest value the instrument can measure. For the U-tube:'],
    ['eq', '\\text{sensitivity} = \\frac{\\Delta h}{\\Delta p} = \\frac{1}{\\rho g}', '', 'about 1 inch of travel for every 249 Pa'],
    ['note', 'fix', 'The lecture says the change in length over the change in pressure is $\\rho g$. That is upside down. $\\rho g$ is pressure per length; the sensitivity is $1/(\\rho g)$. A lighter liquid is more sensitive.'],
    ['fig', { ...F.ladder, cap: 'The lab’s two manometers. Ten times the sensitivity comes with about a tenth of the range.' }],
    ['p', 'You can only read to about half of the smallest division. A U-tube marked every 0.1 inch cannot show you 0.01 inch, but it measures up to 12 inches.'],
    ['note', 'key', 'This holds for **every** sensor you will ever choose. Work out the largest value you expect, then pick the most sensitive sensor that still covers it.'],
  ], [
    ['h', 'The inclined manometer'],
    ['p', 'Lay the tube on a slope and the liquid has to travel farther to climb the same height.'],
    ['fig', { ...F.inclined, cap: 'The height $h$ is still set by the pressure. The distance along the tube is what you read.' }], ['ctl', [thi]],
    ['eq', '\\frac{L}{h} = \\frac{1}{\\sin\\theta}', '', 'the gain in sensitivity over an upright tube'],
    ['plot', { h: 480, tag: 'THEORY', spec: (v) => ({ x: { min: 5, max: 45, step: 5, label: 'slope, $\\theta$ (degrees)' }, y: { min: 0, max: 12, step: 2, label: 'gain, $1/\\sin\\theta$' }, series: [{ c: BLUE, f: (t) => 1 / Math.sin(t * M.RAD) }, { kind: 'dot', c: ORANGE, pts: [[v.th, 1 / Math.sin(v.th * M.RAD)]] }], hlines: [{ y: 10, t: '10 times, at 5.7°', at: 0.3 }] }), cap: 'A gain of 10 needs a slope of only 5.7°.' }],
  ]] },
  { title: 'Air speed and flow rate', what: 'Pitot-static probe, rotameter, nozzle', pages: [[
    ['h', 'Pitot-static probe: air speed'],
    ['p', 'Bernoulli’s law links pressure to speed. Where moving air is brought to a stop its pressure rises:'],
    ['eq2', ['\\Delta p = \\frac{1}{2}\\,\\rho_{air}\\,u^{2}'], ['u = \\sqrt{\\frac{2\\,\\Delta p}{\\rho_{air}}}'], 'here ρ is the density of the **air**, 1.23 kg/m³, not of the liquid'],
    ['fig', { ...F.pitotFig, cap: 'The probe compares the pressure of stopped air with the pressure of moving air.' }],
    ['note', 'demo', 'Blowing toward the open tube lifts the water by about 2 inches. That is 2 × 249 ≈ 500 Pa, so $u = \\sqrt{2(500)/1.23}$ = 28.5 m/s. That is how fast the breath was moving.'],
    ['h', 'Rotameter: flow rate'],
    ['p', '**Flow rate** $Q$ is volume per time: m³/s, L/min or ft³/s. It is not a speed.'],
    ['fig', { ...F.rotameter, cap: 'Drag lifts the bead.' }], ['ctl', [Qr]],
  ], [
    ['h', 'From flow rate to speed'],
    ['fig', { ...F.nozzleFig, cap: 'Air leaving a nozzle of diameter $D$ at average speed $u$.' }],
    ['p', 'Meters per second times square meters gives cubic meters per second, so the units work.'],
    ['steps', ['Measure $Q$ with the rotameter and its calibration sheet. Change it to m³/s.', 'Measure $D$ and work out $A$ in m².', 'The theoretical speed is $u = Q/A$.', 'Measure $u$ with the Pitot-static probe and compare. They should be close.']],
    ['note', 'tip', 'The hardest part of this lab’s analysis is the units. 1 L = 0.001 m³ and 1 min = 60 s, so 1 L/min = 1.667 × 10⁻⁵ m³/s.'],
    ['h', 'Transducers that give a voltage'],
    ['p', 'You would not put a U-tube in a cockpit. Aircraft use electronic sensors, a field called **avionics**. **Analog transducers** turn a quantity into a voltage. You met one in lab A2: the cadmium sulfide (CdS) photocell. More light gave more voltage.'],
    ['fig', { ...F.thermDivider, cap: 'A thermistor in a voltage divider is an analog temperature sensor.' }],
    ['note', 'key', 'Pitot-static probe: speed. Rotameter: flow rate. $Q = uA$ joins them. An analog sensor still has to be calibrated, which is the next lecture.'],
  ]] },
]);
export default [c1, c2, c3, c4];
void SOFT; void RED; void ch;
