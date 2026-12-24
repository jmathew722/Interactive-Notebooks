// Lectures 17 to 19: first and second order transients, and the flight control system.
import { polyfit } from '../../engine/draw2d.js';
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { pendulumFig, airframe, systemFig, mosfet } from '../ame/drawings.js';
import { encFig } from '../ame/wiring.js';
import { chain } from './figs1.js';
import { step1, wave1, pend, driven, pulse, map } from '../ame/model.js';
import { chapter, labFigure, sl, minus } from './kit.js';
import * as F from './figs3.js'; import * as F2 from './figs2.js'; import * as M from './model.js';
const PART = 'control', TAU = M.TAU, D = M.RAD;

// ---------- Lecture 17
const tau = sl('tau', 'Time constant τ', 40, 240, 10, 120, (v) => v + ' s'), per = sl('P', 'Period', 60, 1200, 20, 400, (v) => v + ' s'), S1 = (t) => ({ air: 22, dT: 30, tau: t, off: 720 });
const c17 = chapter(17, { label: 'A9', part: PART, title: '1st Order Transient Response', read: 'Chapter 21', lab: 'Lab A9',
  about: ['A first-order system answers a sudden change with an exponential curve. The RC circuit of lab A4 did it with charge. Now an aluminum plate does it with heat.', 'You switch a heater on, watch the temperature climb and level off, and read the time constant from the curve. Then you let the heater swing like the sun does.'],
  learn: ['An energy balance for a heated plate.', 'The thermal time constant, and the 63% method.', 'What system identification and characterization mean.', 'Phase lag when the heat source swings.'],
  idea: 'After one time constant the system is 63% of the way to its new steady value, going up or coming down.' },
labFigure('A9', { caption: 'A plate that is heated, blown on and measured' }), [
  { title: 'The energy balance', what: 'Heat in, heat out, heat stored, the time constant', pages: [[
    ['fig', { ...F.heated, cap: 'The sample stores heat the way a capacitor stores charge.' }],
    ['p', 'Every thermal problem starts with an energy balance. What is stored equals what goes in minus what goes out:'],
    ['eq', '\\dot{q}_{st} = \\dot{q}_{in} - \\dot{q}_{out}'],
    ['eq', 'm\\,c_p\\,\\frac{dT}{dt} = \\dot{q} - A\\,h\\,(T - T_{air})', '', 'the last term is Newton’s law of cooling'],
    ['table', { head: ['Symbol', 'Meaning', 'Unit'], w: [1, 3, 1.2], rows: [['$m$', 'mass of the sample', 'kg'], ['$c_p$', 'specific heat of the material, here aluminum', 'J/(kg·K)'], ['$A$', 'surface area', 'm²'], ['$h$', 'heat transfer coefficient, forced convection', 'W/(m²·K)'], ['$\\dot{q}$', 'heater power, $IV$', 'W']] }],
  ], [
    ['h', 'The time constant'],
    ['eq', '\\tau = \\frac{m\\,c_p}{A\\,h}'],
    ['p', 'Divide the balance by $Ah$ and it becomes the standard first-order form:'],
    ['eq', '\\tau\\,\\frac{dT}{dt} = T_{air} - T + \\frac{\\dot{q}}{A\\,h}'],
    ['table', { head: ['Circuit, lab A4', 'Heated plate, lab A9'], rows: [['capacitance $C$', 'heat capacity $m c_p$'], ['resistance $R$', 'thermal resistance $1/(Ah)$'], ['$\\tau = RC$', '$\\tau = m c_p/(Ah)$']] }],
    ['list', ['Heavier things take longer to cool.', 'Things with more surface cool faster.']],
    ['note', 'why', 'The secret of heat transfer is that nobody really knows $h$. Textbook formulas for it are often off by 10 to 30%. So you **measure** it, from the response to a step.'],
    ['h', 'Two steady temperatures'],
    ['p', 'When nothing changes any more, $dT/dt = 0$, and the equation gives the temperature after a very long time:'],
    ['eq2', ['T_{max} = T_{air} + \\frac{I V}{A\\,h}', '', 'heater on'], ['T_{min} = T_{air}', '', 'heater off']],
  ]] },
  { title: 'The step response', what: 'The 63% method, heating and cooling', pages: [[
    ['p', 'Turn the heater on suddenly, wait, then turn it off. This is a **step input**, like closing the switch in the RC circuit.'],
    ['ctl', [tau]],
    ['plot', { h: 640, tag: 'SIMULATED · 22 °C air, 30 °C rise', spec: (v) => { const o = S1(v.tau); return { x: { min: 0, max: 1440, step: 120, label: 'time (s)', f: (q) => (q % 240 ? '' : String(q)) }, y: { min: 20, max: 60, step: 5, label: 'temperature (°C)' }, legend: 'tr', series: [{ name: 'temperature', c: BLUE, f: (t) => step1(t, o) }, { name: '63% of the way', kind: 'dot', mark: 'sq', c: ORANGE, pts: [[v.tau, step1(v.tau, o)], [720 + v.tau, step1(720 + v.tau, o)]] }], hlines: [{ y: 52, t: '$T_{max}', at: 0.03 }, { y: 22, t: '$T_{min}', at: 0.55 }], vlines: [{ x: 720, t: 'heater off', at: 0.12 }] }; }, cap: (v) => `With τ = ${v.tau} s the plate passes ${(22 + 30 * (1 - Math.exp(-1))).toFixed(1)} °C after ${v.tau} s of heating. After ${v.tau} s of cooling it is at ${(22 + 30 * Math.exp(-1)).toFixed(1)} °C or a little above.` }],
    ['eq', 'T_{63\\%} = T_{min} + 0.632\\,(T_{max} - T_{min})', '', 'heating; for cooling, $T_{max} - 0.632\\,(T_{max} - T_{min})$'],
  ], [
    ['steps', ['Read $T_{min}$ and $T_{max}$ off the flat parts.', 'Work out the 63% temperature.', 'Find the data point there and note its time.', 'τ is the time **since the heater was switched**.', 'Do the same for cooling. The two values should be about the same.', 'Get $h$ from $h = m c_p/(A\\tau)$.']],
    ['h', 'System identification and characterization'],
    ['note', 'exam', 'An important definition. **Identification:** the response is exponential, so it is a first-order system. **Characterization:** measure its parameters: $T_{air}$, $\\dot{q} = IV$, $T_{max}$ and τ.'],
    ['p', 'You need this before you can control anything. In a differential equations class you solve the equation and stop. In the real world you also have to measure the numbers that go into it.'],
    ['p', 'There are several ways to get the heater power. If you have measured the resistance of the heater, you can use'],
    ['eq', '\\dot{q} = I V = \\frac{V^{2}}{R}'],
  ]] },
  { title: 'A heat source that swings', what: 'Phase lag, the sun, the formula to check', pages: [[
    ['p', 'The sun is the biggest swinging heat source there is. It is strongest at noon, but the hottest time of day comes later in the afternoon. It is strongest on June 21, but the hottest days come in late July. The temperature **lags**. Nuclear and coal power plants go through thermal cycles like this too.'],
    ['eq', '\\dot{q}(t) = \\frac{\\dot{q}_{max}}{2}\\,\\bigl(1 + \\sin\\omega t\\bigr)', '', 'the power swings between 0 and $\\dot{q}_{max}$; ω is the driving frequency'],
    ['ctl', [per, tau]],
    ['plot', { h: 600, tag: 'SIMULATED · steady swing', spec: (v) => { const o = { air: 22, dT: 30, tau: v.tau, P: v.P }, q = wave1(o), w = TAU / v.P; return { x: { min: 0, max: 2 * v.P, step: v.P / 2, label: 'time (s)' }, y: { min: 20, max: 60, step: 10, label: 'temperature (°C)', c: BLUE }, y2: { min: 0, max: 20, step: 5, label: 'heater power (W)', c: RED }, series: [{ name: 'heater', c: RED, right: true, w: 4, f: (t) => 5 * (1 + Math.sin(w * t)) }, { name: 'temperature', c: BLUE, f: (t) => 37 + 15 / Math.hypot(1, q.wt) * Math.sin(w * t - q.phase) }], hlines: [{ y: 37, t: 'average', at: 0.9 }] }; }, cap: (v) => { const q = wave1({ air: 22, dT: 30, tau: v.tau, P: v.P }); return `The temperature peaks ${q.lag.toFixed(0)} s after the heater. It swings ±${(15 / Math.hypot(1, q.wt)).toFixed(1)} °C around 37 °C.`; } }],
    ['p', 'It is the RC circuit on an AC supply all over again: same math, different quantities. In MATLAB, plot power and temperature on two axes with yyaxis.'],
  ], [
    ['h', 'What you compare'],
    ['eq', '\\Delta t = \\frac{\\arctan(-\\omega\\tau)}{\\omega}', '', 'ω = 2πf in rad/s, and use radians in the arctan'],
    ['list', ['**Measured:** the time from a power peak to the next temperature peak.', '**Theory:** the formula, with the τ from your step response.', 'The minus sign means that the temperature comes later.', 'The code gives the frequency in **hertz**. Multiply by 2π.']],
    ['p', 'The average temperature lies halfway between the two steady ones:'],
    ['eq', 'T_{avg} = \\frac{T_{max} + T_{air}}{2}'],
    ['note', 'fix', 'The lecture says half of $T_{max}$ **minus** $T_{air}$. That is the largest possible amplitude, not the average.'],
    ['h', 'How the Arduino controls the heater'],
    ['fig', { ...mosfet, cap: 'With 0 V on the gate there is no current and no heat. With 5 V the heater is on. A PWM signal gives anything in between.' }],
    ['note', 'key', '$\\tau = m c_p/(Ah)$. 63% after one τ. First-order phase lag is between 0 and 90°.'],
  ]] },
]);

// ---------- Lecture 18
const zt = sl('z', 'Damping ratio', 0.02, 2, 0.02, 0.1, (v) => v.toFixed(2)), rr = sl('r', 'Drive ω/ωₙ', 0.1, 2.5, 0.05, 0.8, (v) => v.toFixed(2));
const osc = (z, t) => { if (Math.abs(z - 1) < 1e-6) return (1 + t) * Math.exp(-t); if (z < 1) { const w = Math.sqrt(1 - z * z); return Math.exp(-z * t) * (Math.cos(w * t) + z / w * Math.sin(w * t)); } const s = Math.sqrt(z * z - 1), a = -z + s, b = -z - s; return (b * Math.exp(a * t) - a * Math.exp(b * t)) / (b - a); };
const amp = (r, z) => 1 / Math.hypot(1 - r * r, 2 * z * r), phs = (r, z) => -Math.atan2(2 * z * r, 1 - r * r) / D;
const LAM = Math.log(20 / 14) / 0.9, WD = TAU / 0.9, WN = Math.hypot(LAM, WD);
const c18 = chapter(18, { label: 'A10', part: PART, title: '2nd Order Transient Response', read: 'Chapter 22', lab: 'Lab A10, the pendulum',
  about: ['Anything that accelerates is second order. It does not just creep toward its new value. It overshoots, swings back and rings.', 'The lecture opens with a mass on a spring, then moves to the pendulum of lab A10: first let go from an angle, then driven by a motor.'],
  learn: ['Natural frequency and damping ratio, for any second-order system.', 'The equation of motion of a pendulum.', 'How to get the decay rate and ringing frequency from two peaks.', 'Resonance, and a phase that goes to −180°.'],
  idea: 'Two peaks are enough: their spacing gives the frequency, their ratio gives the damping.' },
labFigure('A10', { caption: 'The motor and its pendulum' }), [
  { title: 'Things that ring', what: 'Springs, bats, aircraft, the damping ratio', pages: [[
    ['fig', { ...F.oscillators, cap: 'Three second-order systems. An aircraft also rocks from side to side, which is called Dutch roll.' }],
    ['p', 'The equation now has a second derivative in it. All second-order systems can be written in one standard form:'],
    ['eq', '\\ddot{y} + 2\\zeta\\omega_n\\,\\dot{y} + \\omega_n^{2}\\,y = 0'],
    ['p', '$\\omega_n$ is the **natural resonance frequency**. ζ (zeta) is the **damping ratio**. It has no unit and compares damping with the restoring force.'],
    ['ctl', [zt]],
    ['plot', { h: 480, tag: 'THEORY · released from 1', spec: (v) => ({ x: { min: 0, max: 40, step: 5, label: '$\\omega_n t$' }, y: { min: -1, max: 1, step: 0.5, label: '$y$' }, hlines: [{ y: 0 }], series: [{ c: BLUE, f: (t) => osc(v.z, t) }] }), cap: (v) => `ζ = ${v.z.toFixed(2)}: ${v.z < 0.995 ? '**underdamped**, it oscillates' : v.z > 1.005 ? '**overdamped**, a plain decay with no oscillation' : '**critically damped**, the border between the two'}.` }],
  ], [
    ['p', 'Hang a spring in air and it bounces. Hang it in a vat of honey and it just sags to its resting place. That is overdamped.'],
    ['h', 'Drive it, and it can resonate'],
    ['p', 'Move your hand at just the right frequency and the swings become huge. Too fast, and it hardly moves. Too slow, and it just follows your hand.'],
    ['ctl', [zt]],
    ['plot', { h: 560, tag: 'THEORY', spec: (v) => ({ x: { min: 0, max: 2.5, step: 0.5, label: 'driving frequency, $\\omega/\\omega_n$' }, y: { min: 0, max: 10, step: 2, label: 'amplitude, relative to a very slow drive' }, series: [{ c: ORANGE, f: (r) => amp(r, v.z) }], vlines: [{ x: 1, t: 'resonance', at: 0.9 }] }), cap: 'A sharp spike when the damping is small. Above ζ = 1 there is no spike, and it looks like a first-order system.' }],
    ['note', 'tip', 'It is like the filter curves of lab A4, amplitude against frequency, but with a peak.'],
  ]] },
  { title: 'The pendulum', what: 'Equation of motion, small angles, two formulas', pages: [[
    ['fig', { ...pendulumFig, cap: '$R$ is the radius of gyration and $m$ the mass. The only coordinate is θ.' }],
    ['p', 'Moment of inertia times angular acceleration equals the sum of the moments. Gravity pulls it back, and friction in the bearing and the air slows it down:'],
    ['eq', 'm R^{2}\\,\\ddot{\\theta} = -\\,m g R\\sin\\theta - \\gamma R^{2}\\,\\dot{\\theta}'],
    ['p', 'The $\\sin\\theta$ makes this **non-linear**, and there is no simple solution. For small angles, much less than 1 radian, $\\sin\\theta \\approx \\theta$. Divide by $mR^2$:'],
    ['eq', '\\ddot{\\theta} + \\frac{\\gamma}{m}\\,\\dot{\\theta} + \\frac{g}{R}\\,\\theta = 0'],
  ], [
    ['p', 'Now compare it with the standard form, term by term:'],
    ['eq2', ['\\omega_n = \\sqrt{\\frac{g}{R}}'], ['\\zeta = \\frac{1}{2}\\,\\frac{\\gamma}{m}\\sqrt{\\frac{R}{g}}'], 'from $\\omega_n^2 = g/R$ and $2\\zeta\\omega_n = \\gamma/m$'],
    ['note', 'tip', 'You can do this with anything that oscillates. Write the equation of motion, bring it into the standard form, compare the coefficients.'],
    ['h', 'Letting go'],
    ['p', 'Lift the pendulum to $\\theta_0$ and release it:'],
    ['eq', '\\theta(t) = \\theta_0\\,e^{-\\lambda t}\\cos(\\omega_d t)'],
    ['eq2', ['\\lambda = \\zeta\\,\\omega_n', '', 'decay rate'], ['\\omega_d = \\omega_n\\sqrt{1-\\zeta^{2}}', '', 'ringing frequency']],
    ['note', 'fix', 'The lecture says the ringing frequency is lower by “about one minus zeta squared”. The full formula has a **square root** over it. With ζ near 0.05 the difference is tiny either way.'],
    ['table', { head: ['Name', 'Symbol', 'What it is'], w: [1.5, 0.8, 2.6], rows: [['Natural frequency', '$\\omega_n$', 'how fast it would swing with no damping'], ['Ringing frequency', '$\\omega_d$', 'how fast it really swings'], ['Decay rate', 'λ', 'how fast the swings shrink']] }],
  ]] },
  { title: 'Reading the data', what: 'Two peaks, then R and γ', pages: [[
    ['plot', { h: 560, tag: 'SIMULATED', spec: () => ({ x: { min: 0, max: 5, step: 0.5, label: 'time (s)' }, y: { min: -30, max: 30, step: 10, label: 'angle, θ (°)' }, hlines: [{ y: 0 }], series: [{ name: 'angle', c: BLUE, f: (t) => 20 * Math.exp(-LAM * (t - 0.9)) * Math.cos(WD * t) }, { name: 'two peaks', kind: 'dot', mark: 'sq', c: ORANGE, pts: [[0.9, 20], [1.8, 14]] }] }), cap: 'Peak 1: 0.90 s and 20.0°. Peak 2: 1.80 s and 14.0°.' }],
    ['eq2', ['T = t_2 - t_1'], ['\\omega_d = \\frac{2\\pi}{T}'], 'the period and the ringing frequency'],
    ['p', 'At a peak the cosine is 1, so the ratio of two peaks holds only the exponentials:'],
    ['eq', '\\frac{\\theta_1}{\\theta_2} = \\frac{\\theta_0\\,e^{-\\lambda t_1}}{\\theta_0\\,e^{-\\lambda t_2}} = e^{\\lambda(t_2 - t_1)}'],
    ['eq', '\\lambda = \\frac{\\ln(\\theta_1/\\theta_2)}{t_2 - t_1}'],
  ], [
    ['h', 'Worked example, from the plot'],
    ['steps', ['$T$ = 1.80 − 0.90 = 0.90 s', `$\\omega_d$ = 2π / 0.90 = ${WD.toFixed(2)} rad/s`, `λ = ln(20.0/14.0) / 0.90 = ${LAM.toFixed(3)} s⁻¹`, `$\\omega_n = \\sqrt{\\omega_d^2 + \\lambda^2}$ = ${WN.toFixed(2)} rad/s`, `$\\zeta = \\lambda/\\omega_n$ = ${(LAM / WN).toFixed(3)}`, `$R = g/\\omega_n^2$ = ${(M.G / WN ** 2).toFixed(3)} m`, `$\\gamma/m = 2\\lambda$ = ${(2 * LAM).toFixed(2)} s⁻¹; multiply by the mass for γ`]],
    ['p', 'This is system identification and characterization again. It is second order because it rings, and two peaks give you all its parameters.'],
    ['h', 'Electromagnetic braking'],
    ['p', 'Join the motor’s red and black wires and the pendulum stops much sooner. The swinging motor acts as a **generator**. It turns motion into current, and the current turns into heat in the wire. Electric cars and robots use the same effect.'],
    ['note', 'exam', 'Period, natural frequency, damping ratio, decay rate: practice getting them from a plot.'],
  ]] },
  { title: 'Encoder, driver and driven swing', what: 'How the angle is measured, amplitude and phase', pages: [[
    ['h', 'Measuring the angle'],
    ['p', 'An encoder gives digital pulses, and the Arduino counts them. It can be a slotted wheel with two photogates, or a wheel with magnets and two **Hall effect sensors**, as on this motor.'],
    ['fig', { ...encFig, cap: 'Yellow and white carry the two pulse signals to pins 8 and 9.' }],
    ['p', 'Why two sensors? One can count but cannot tell the direction. With two, look at which rises first. In the lecture, B before A means clockwise, and A before B means counterclockwise.'],
    ['h', 'Driving the motor'],
    ['p', 'The Arduino’s PWM signal is weak. A motor driver board, made by Cytron, turns it into a strong one. The power input is labeled 12 V, but the lecture says 5 V goes in.'],
  ], [
    ['p', 'Apply a swinging torque $\\tau_m\\sin\\omega t$. The pendulum swings at the **same** frequency, with a phase shift and an amplitude that depends on ω:'],
    ['eq', '|\\theta| = \\frac{\\tau_m/(mR^{2})}{\\sqrt{(\\omega_n^{2} - \\omega^{2})^{2} + (2\\zeta\\omega_n\\omega)^{2}}}'],
    ['p', 'Here $\\tau_m$ is the motor torque, not a time constant. Measure the phase from the time between a torque peak and the next angle peak:'],
    ['eq', '\\phi = \\omega\\,\\Delta t', '', 'in radians'],
    ['ctl', [zt, rr]],
    ['plot', { h: 480, tag: 'THEORY', spec: (v) => ({ x: { min: 0, max: 2.5, step: 0.5, label: 'driving frequency, $\\omega/\\omega_n$' }, y: { min: -180, max: 0, step: 45, label: 'phase, φ (°)' }, series: [{ c: BLUE, f: (r) => phs(r, v.z) }, { kind: 'dot', c: ORANGE, pts: [[v.r, phs(v.r, v.z)]] }], vlines: [{ x: 1 }] }), cap: (v) => `Now ${minus(phs(v.r, v.z).toFixed(0))}°. At $\\omega = \\omega_n$ it is always −90°.` }],
    ['note', 'key', 'First order: phase 0 to −90°. Second order: 0 to **−180°**. $\\omega_n = \\sqrt{g/R}$. ζ < 1 rings, ζ > 1 does not.'],
    ['note', 'why', 'A robot’s leg is a motor with a moment arm, much like this pendulum. This is where robotics starts.'],
  ]] },
]);

// ---------- Lecture 19
const de = sl('de', 'Flap angle', -30, 30, 1, 15, (v) => minus(v) + '°'), dsv = sl('ds', 'Servo angle', 45, 135, 1, 110, (v) => v + '°'), jx = sl('x', 'Joystick', 0, 1023, 1, 512, (v) => String(v));
const c19 = chapter(19, { label: 'A11', part: PART, title: 'Flight Control System', lab: 'Lab A11',
  about: ['A cockpit is full of sticks, buttons, screens and sensors. The field that builds them is called **avionics**, aviation electronics.', 'In lab A11 you put three of its parts together: a joystick, a servo that moves a flap, and a sensor that reports the pitch angle.'],
  learn: ['Why a flap changes the lift.', 'How the servo, pushrod and flap are linked.', 'How to control a servo from an Arduino.', 'How a MEMS sensor measures an angle.'],
  idea: 'Flap down pushes the air down, so the wing goes up. That is a positive flap angle.' },
labFigure('A11', { caption: 'The balsa tail, its servo and the pushrod' }), [
  { title: 'Flaps and the mechanism', what: 'Lift, elevator, four-bar linkage', pages: [[
    ['p', '“Airfoil” is the formal word for a wing, and “aerodynamic control surface” for a flap. The flap turns the airflow. The air’s momentum changes, and the wing gets an equal and opposite push.'],
    ['ctl', [de]],
    ['fig', { ...F.flapFig, cap: 'Flap down is positive, because it gives positive lift. The size of the arrow is only an illustration.' }],
    ['p', 'This flap is an **elevator**: it controls the **pitch**, which is nose up or nose down.'],
  ], [
    ['ctl', [dsv]],
    ['fig', { ...airframe(false), cap: 'A flat balsa tail on a plywood airframe. The servo pushes and pulls the flap through a rod.' }],
    ['p', 'This is a **four-bar mechanism**: four bars joined by four rotating joints. The bars are the servo horn, the pushrod, the arm on the flap, and the airframe itself.'],
    ['table', { head: ['Angle', 'Name', 'Measured by'], w: [0.8, 2, 2.4], rows: [['$\\delta_s$', 'servo angle', 'you set it in the code'], ['$\\delta_e$', 'elevator flap angle', 'you, by eye or with a protractor'], ['θ', 'pitch angle of the airframe', 'the inertial sensor']] }],
    ['note', 'caution', '$\\delta_s$ and $\\delta_e$ are **not** the same. In the lab you find by experiment how they are related.'],
  ]] },
  { title: 'Joystick and servo', what: 'Two potentiometers, the servo library, map()', pages: [[
    ['fig', { ...chain([['Joystick', '0 to 5 V', '#e6eef9'], ['Arduino', 'map()', '#e2f1ea'], ['Servo', 'pushrod', '#fbe9dc'], ['Flap', 'lift', '#fbefcf'], ['IMU', 'pitch θ', '#e6eef9']], 190), cap: 'You move the stick, the flap moves, the airframe tips, and the sensor reports the angle back to the Arduino.' }],
    ['h', 'Joystick'],
    ['p', 'Inside are two potentiometers, one for each direction. Each works like the knob in lecture 14: 5 V on A, ground on C, and a voltage on B that changes as you move the stick. analogRead turns it into a number from 0 to 1023.'],
    ['h', 'Servo'],
    ['p', 'A **servo** is any motor with feedback control of its angle or speed. A large industrial one can cost tens of thousands of dollars. Yours is a small hobby servo with the same idea: a potentiometer inside reads the angle, and a small chip runs the motor until the angle is right.'],
    ['p', 'It has three wires: 5 V, ground, and an orange one for the signal.'],
  ], [
    ['code', ['#include <Servo.h>       // the library does the hard part', 'Servo myservo;           // a new variable of type Servo', '', 'void setup() {', '  myservo.attach(9);     // signal wire on pin 9', '}', 'void loop() {', '  int x = analogRead(A0);               // 0 to 1023', '  int angle = map(x, 0, 1023, 0, 180);  // to degrees', '  myservo.write(angle);', '}'], 'Rebuilt from the lecture’s description of joystick plus servo.'],
    ['ctl', [jx]],
    ['table', { head: ['Step', 'Value'], w: [2.2, 1.4], rows: (v) => { const a = map(v.x, 0, 1023, 0, 180); return [['Joystick reading', String(v.x)], ['map() to 0 to 180', a + '°'], ['Pulse width, library default', pulse(a).toFixed(0) + ' µs'], ['Pulse width, 1000 to 2000 µs servo', (1000 + 1000 * a / 180).toFixed(0) + ' µs']]; } }],
    ['p', '**map(x, a, b, c, d)** takes $x$ from the range $a$ to $b$ and gives the matching value between $c$ and $d$. It is a straight line. 512 gives 90.'],
    ['note', 'caution', 'The flap cannot move the full 180°. The lecture guesses about 50 to 120. Find the safe limits first, then use them in map().'],
  ]] },
  { title: 'Pulses and the pitch sensor', what: 'Servo signal, IMU, MEMS, I²C', pages: [[
    ['h', 'What the servo receives'],
    ['p', 'The signal is a train of pulses, 50 per second. The **width** of the pulse carries the angle, about 1000 to 2000 microseconds. You measure it with the oscilloscope’s cursors.'],
    ['ctl', [dsv]],
    ['plot', { h: 430, tag: 'THEORY · 1 to 2 ms servo', spec: (v) => { const w = 1 + v.ds / 180, p = []; for (const t of [0, 20]) p.push([t, 0], [t, 5], [t + w, 5], [t + w, 0]); p.push([30, 0]); return { x: { min: 0, max: 30, step: 5, label: 'time (ms)' }, y: { min: 0, max: 6, step: 1, label: 'signal (V)' }, series: [{ c: ORANGE, pts: p }] }; }, cap: (v) => `${v.ds}°: a pulse of ${(1000 + 1000 * v.ds / 180).toFixed(0)} µs, repeated every 20 ms.` }],
    ['note', 'why', 'The Arduino library’s own default runs from 544 to 2400 µs. So your scope may show wider pulses than the lecture’s 1000 to 2000 µs. That is fine.'],
  ], [
    ['h', 'The BNO055 inertial measurement unit (IMU)'],
    ['p', 'It has nine axes: three for rotation (pitch, roll and yaw), three for acceleration (x, y and z) and three for the Earth’s magnetic field. You use one of them, the pitch angle θ.'],
    ['fig', { ...F.mems, cap: 'A **MEMS** accelerometer (microelectromechanical system) is cut out of silicon. Far larger here than in real life.' }],
    ['p', 'It talks over **I²C**, like the sensors in lab A8: 5 V, ground, SDA and SCL. The lecture’s picture shows the wires on analog pins. You use the SDA and SCL pins on the digital side.'],
    ['note', 'fix', 'The lecture’s picture is not wrong. On an Arduino Uno, A4 and A5 are the same two connections as SDA and SCL.'],
    ['p', 'The angle of attack changes with the lift. More flap angle pushes the tail up, a negative one pushes it down, and it settles at a new angle. Setting that angle is called **trimming**.'],
    ['note', 'exam', 'This is a systems integration lab. There is no tech memo. You get the points for making it work.'],
    ['note', 'key', 'Flap down = positive = lift up. Servo: 50 Hz, pulse width sets the angle. map() is a straight line. IMU: pitch by I²C.'],
  ]] },
]);
export default [c17, c18, c19];
void SOFT; void INK; void GREEN;  void pend; void driven; void F2; void polyfit;
