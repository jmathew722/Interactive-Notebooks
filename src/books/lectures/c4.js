// Lectures 13 to 16: semiconductors, microcontrollers, digital signals and digital sensors.
import { polyfit, noise } from '../../engine/draw2d.js';
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { lidarFig, typeK } from '../ame/drawings.js';
import { flipFig, lcdFig, dhtFig, liteFig } from '../ame/wiring.js';
import { pitot as airspeed, sensor, bounce } from '../ame/model.js';
import { chapter, labFigure, sl, ch } from './kit.js';
import * as F from './figs2.js'; import * as S from './scenes2.js'; import * as M from './model.js';
const PART = 'digital', TAU = M.TAU;

// ---------- Lecture 13
const gt = ch('g', 'Gate', ['0 V', '+5 V']), xb = ch('x', 'X', ['0', '1']), yb = ch('y', 'Y', ['0', '1']), num = sl('n', 'Number', 0, 255, 1, 51, (v) => String(v));
const c13 = chapter(13, { label: 'A7.0', part: PART, title: 'Semiconductor Devices and Digital Electronics', read: 'Chapters 14 and 15', lab: 'Lab A7, and the transistors in A9 and A10',
  about: ['Silicon only conducts under certain conditions, and that makes it useful. Solar panels, LEDs, diodes and transistors are all built on this.', 'Transistors do two jobs: they amplify, and they make decisions. Put enough of them together and you have a computer.'],
  learn: ['Why a diode only conducts one way, and what a rectifier does.', 'How a gate voltage opens a transistor.', 'Amplifiers and signal-to-noise ratio.', 'AND and OR gates, binary numbers, bits and bytes.'],
  idea: 'A transistor is a valve. A voltage on the gate decides whether current can flow.' },
{ build: S.mosfet, caption: 'Inside a field effect transistor', instruct: 'Raise the gate voltage and watch the channel form.', controls: [sl('g', 'Gate', 0, 5, 0.1, 0, (v) => v.toFixed(1) + ' V')], body: ['Two regions, source and drain, sit in a piece of silicon. Between them there is no path for current.', 'Put a positive voltage on the metal gate. It pulls electrons up against the glass, and they form a thin bridge. Now current can flow.'],
  eq: { tex: '\\text{gate high} \\Rightarrow \\text{drain and source connected}', say: 'one thing happens only if another does: that is logic' }, words: [['gate', 'The terminal that opens and closes the transistor.'], ['MOSFET', 'Metal-oxide-semiconductor field effect transistor.']],
  predict: { q: 'The glass layer does not conduct. Current into the gate is…', options: ['large', 'about the same as the drain’s', 'almost zero'], answer: 2, why: 'Almost zero. The glass is an insulator, so the gate works like one plate of a capacitor. That is why a weak Arduino pin can control a strong motor current.' },
  challenge: { text: 'Open the transistor fully.' }, notes: ['Opens at about 2 V here. Real parts differ.', 'Not to scale: the real channel is far thinner.'], actions: [{ label: 'Gate at 0 V', do: (f) => f.to(0) }, { label: 'Gate at 5 V', do: (f) => f.to(5) }],
  tour: [{ say: 'Gate at 0 V: no path, no current.', dur: 3.2, cam: [0, 1.8, 0, 0, 0.3, 10], do: (f) => f.to(0) }, { say: 'Raise it: electrons gather under the glass.', dur: 4.4, cam: [0, 1.6, 0, -0.08, 0.25, 7.5], during: (f, t, a) => a.set('g', +(Math.min(1, t / 3.4) * 5).toFixed(1)) }, { say: 'The bridge joins source and drain. Current flows.', dur: 3.6, cam: [0, 2.4, 0, 0.05, 0.25, 11] }] }, [
  { title: 'Diodes', what: 'Semiconductors, one-way current, rectifiers', pages: [[
    ['p', 'Silicon is a **semiconductor**: it conducts only under certain conditions. You have already used two devices made this way. In a **solar panel** light creates a voltage and a current, which is called photovoltaic energy conversion. In an **LED** current creates light.'],
    ['h', 'The diode'],
    ['p', 'A diode has two terminals and lets current through one way only. An LED is a diode that also gives light.'],
    ['fig', { ...F.diodeIV, cap: 'Current against voltage for a diode. A resistor would give the straight dashed line. The diode is **non-ohmic**: it does not follow Ohm’s law.' }],
    ['table', { head: ['', 'Forward bias', 'Reverse bias'], w: [1.2, 2, 2], rows: [['Long leg goes to', 'positive', 'negative'], ['Current', 'lots', 'almost none'], ['LED', 'lights up', 'stays dark']] }],
  ], [
    ['h', 'Turning AC into DC'],
    ['p', 'You cannot charge a battery with AC. Half the time charge goes in, and the other half the same charge is pulled out again. The average is zero.'],
    ['p', 'A diode fixes that. Current can go into the battery but not back out. Used this way it is a **rectifier**. Every phone and laptop charger has one.'],
    ['fig', { ...F.rectifier, cap: 'The simplest rectifier. Better ones use the other half of the wave too.' }],
    ['h', 'The transistor'],
    ['p', 'The lecture puts it next to the wheel and the printing press, because every digital chip is made of transistors. It has **three** terminals. There are two families: bipolar junction transistors (BJT) and **field effect transistors (FET)**. This course uses FETs.'],
    ['table', { head: ['Terminal', 'Role'], w: [1, 3], rows: [['Drain', 'where the current goes in'], ['Source', 'where it comes out'], ['Gate', 'the valve: a positive voltage here lets current flow']] }],
  ]] },
  { title: 'Transistors and amplifiers', what: 'How the gate works, gain, noise, motors', pages: [[
    ['fig', { ...F.fetSection, cap: 'Left: a slice through the transistor. Right: its circuit symbol.' }],
    ['ctl', [gt]],
    ['p', 'The gate is metal on a thin layer of glass, silicon dioxide (SiO₂), on silicon. That is one reason silicon won: its own oxide is an excellent insulator. A positive gate pulls electrons to the surface, and they form a thin conducting layer.'],
    ['h', 'Weak signal in, strong signal out'],
    ['p', 'An Arduino pin gives a weak signal, far too little current for a motor or a heater. The pin drives the gate, and the transistor switches the large current.'],
    ['fig', { ...F.weakStrong, cap: 'You use this in lab A9 for the heater and in lab A10 for the motor.' }],
  ], [
    ['h', 'Amplifiers'],
    ['p', 'An amplifier raises the power of a signal: a small sine wave goes in, a tall one comes out. A **differential amplifier** amplifies the difference between two inputs.'],
    ['fig', { ...F.ampFig, cap: '$V_+$ is the non-inverting input, $V_-$ the inverting one.' }],
    ['p', 'The extra power does not come from nowhere. It comes from the supply through the **rails**, $V_{CC+}$ and $V_{CC-}$ (also written $V_{S+}$ and $V_{S-}$).'],
    ['h', 'Noise'],
    ['p', '**Electronic noise** is any part of a signal you do not want. It comes from electromagnetic interference and from the random motion of electrons. It is the fuzz on the sine waves of lab A4.'],
    ['fig', { ...F.snrFig, cap: 'The **signal-to-noise ratio** compares the height of the wave with the height of the fuzz.' }],
    ['p', 'Think of a phone call in a noisy room. Turn up the volume and you can follow the voice.'],
    ['note', 'fix', 'The lecture says the amplifier amplifies “just the signal and not the noise”. An amplifier also raises any noise already in its input. It helps against noise added **afterwards**, like the noisy room, and a differential amplifier removes noise that both inputs share.'],
  ]] },
  { title: 'Logic and binary numbers', what: 'Gates, base two, bits, bytes and floats', pages: [[
    ['p', '“Current flows **only if** the gate is high.” That sentence is already logic. Combine transistors and you get gates that work on true and false, 1 and 0.'],
    ['fig', { ...F.andGate, cap: 'Two transistors in series make an AND gate: both have to be open. In parallel they make an OR.' }],
    ['ctl', [xb, yb]],
    ['p', 'With gates you can do arithmetic. A **two-bit adder**, which can only add numbers from 0 to 3, already takes almost two dozen transistors. A processor does the same with billions.'],
    ['h', 'Analog and digital'],
    ['p', '**Analog**: one voltage stands for one number. **Digital**: several voltages, each either 0 V or 5 V, together spell a number in binary.'],
  ], [
    ['h', 'Counting in base two'],
    ['p', 'We count in tens because we have ten fingers. Binary has only 0 and 1, so the places are worth 1, 2, 4, 8, 16 and so on instead of 1, 10, 100.'],
    ['fig', { ...F.bits, cap: 'Eight-bit binary. The lecture’s example is 51 = 00110011.' }],
    ['ctl', [num]],
    ['h', 'How a computer stores a number'],
    ['p', 'Like scientific notation: a sign, a fraction and an exponent.'],
    ['fig', { ...F.floats, cap: 'A **bit** is one binary digit. MATLAB normally uses double precision.' }],
    ['note', 'exam', '**8 bits = 1 byte.** A float is 32 bits = 4 bytes. A double is 64 bits = 8 bytes. This comes back in homework and on the final.'],
    ['p', 'More bits mean smaller rounding errors, which matters in numerical simulation.'],
  ]] },
  { title: 'From vacuum tubes to chips', what: 'Triodes, ENIAC, MOSFETs, Moore’s law', pages: [[
    ['p', 'Before transistors there were vacuum tubes. A red-hot filament lets electrons escape into the vacuum. A positive plate pulls them across. A grid in between controls how many get through, just like a gate.'],
    ['fig', { ...F.triode, cap: 'A triode has three terminals too, and can amplify or do logic.' }],
    ['p', 'ENIAC, built in the 1940s, used more than 17,000 tubes and did calculations for nuclear weapons. Real insects got into machines of that time, which is part of the story of the word **bug**.'],
    ['p', 'Today’s transistors are solid silicon: **MOSFETs**. The name lists the layers: **m**etal, **o**xide, **s**emiconductor, **f**ield **e**ffect **t**ransistor.'],
    ['p', 'Many of them on one piece of silicon make an **integrated circuit** (IC). The lecture shows one with tiny pictures on it, and a golden dome as wide as a human hair.'],
  ], [
    ['h', 'Moore’s law'],
    ['p', 'The number of transistors on a chip doubles about every two years.'],
    ['plot', { h: 480, tag: 'THEORY · doubling every 2 years from 2300 in 1971', spec: () => ({ x: { min: 1970, max: 2020, step: 10, label: 'year' }, y: { min: 3, max: 11, step: 1, label: 'transistors on a chip', f: (v) => `$10^{${v}}$` }, series: [{ c: BLUE, f: (t) => Math.log10(2300) + (t - 1971) / 2 * Math.log10(2), from: 1971 }] }), cap: 'A straight line on a log scale is exponential growth. The lecture’s own chart ends in 2011.' }],
    ['p', 'Notre Dame has an IC fabrication lab, where you can take a class and make chips yourself. Mechanical engineers are needed in this field, because someone has to design the machines that process the silicon wafers.'],
    ['h', 'Next: the Arduino'],
    ['p', 'In lab A7 an analog-to-digital converter turns a voltage into a whole number from 0 to 1023.'],
    ['note', 'fix', 'The lecture calls that an eight-bit integer. Eight bits only reach 255. Going up to 1023 takes **ten** bits, as the next lecture says.'],
    ['note', 'key', 'Diode: one way. FET: gate opens the path. AND needs both. 8 bits = 1 byte, float 4 bytes, double 8 bytes.'],
  ]] },
]);

// ---------- Lecture 14
const va = sl('va', 'Voltage on A0', 0, 5, 0.05, 2.5, (v) => v.toFixed(2) + ' V'), kn = sl('kn', 'Knob', 0, 100, 1, 50, (v) => v + '%'), du = sl('d', 'Duty cycle', 0, 100, 5, 25, (v) => v + '%'), bt = ch('b', 'Button', ['up', 'pressed']);
const c14 = chapter(14, { label: 'A7.1', part: PART, title: 'Microcontrollers and Human Machine Interfaces', read: 'Chapter 16 and Section 6.4', lab: 'Lab A7',
  about: ['So far you took data and studied it later. A pilot cannot wait. They need the number now, and a stick or a button to act on it. That is a **human machine interface**, an HMI.', 'You build one: a pressure sensor, an Arduino and a small display that shows air speed as it happens.'],
  learn: ['The parts of an Arduino program.', 'analogRead, digitalRead, digitalWrite and analogWrite.', 'How a potentiometer, a pull-down resistor and PWM work.', 'How to join several programs into one.'],
  idea: 'setup() runs once. loop() runs forever: read, calculate, show, wait.' },
labFigure('A7', { caption: 'Arduino, breadboard, pressure sensor and display' }), [
  { title: 'The device and its program', what: 'HMI, the Arduino board, the code line by line', pages: [[
    ['p', 'Other examples of an HMI: an airplane cockpit, the control room of a nuclear power plant, the ordering screen at a fast-food restaurant.'],
    ['fig', { ...F.hmi, cap: 'What you build in lab A7. You need your calibration constants from lab A3.' }],
    ['p', 'A manometer would be no use in an airplane. The liquid would slosh about, and a flight computer cannot read it. So the pressure comes from the electronic sensor and Bernoulli does the rest:'],
    ['eq', 'u = \\sqrt{\\frac{2\\,\\Delta p}{\\rho}}'],
    ['table', { cap: 'An Arduino is a small, basic computer.', head: ['Part of the board', 'What it does'], w: [1.4, 3], rows: [['A0 to A5', 'analog inputs, 0 to 5 V, each read as a whole number from 0 to 1023'], ['0 to 13', 'digital pins, input or output: LOW near 0 V, HIGH near 5 V'], ['5V and GND', 'power for sensors'], ['USB', 'code in, data out'], ['Reset button', 'starts the program again from the top']] }],
    ['note', 'exam', 'Lab A7 has no tech memo and no data to process. You build it, show that each part works, and collect points on a score sheet. Those points count as your memo grade.'],
  ], [
    ['code', ['int pressurePin = A0;           // variables first, with their type', 'float V, P, u;                  // float: 32 bits, any decimal number', 'float rho = 1.23;               // kg/m^3', 'float a = 124.5, b = -275;      // your calibration from lab A3', '', 'void setup() {                  // runs once, or again after reset', '  Serial.begin(9600);           // 9600 bits per second over USB', '}', '', 'void loop() {                   // runs over and over, forever', '  V = analogRead(pressurePin) * 5.0 / 1023;   // counts to volts', '  P = a*V + b;                  // volts to pascals', '  u = sqrt(2*P/rho);            // pascals to m/s', '  Serial.print(P);  Serial.print("  ");', '  Serial.println(u);', '  delay(500);                   // wait 500 ms', '}'], 'Rebuilt from the lecture’s description. The values of $a$ and $b$ are nominal ones for this sensor; use your own.'],
    ['list', ['**int** is a whole number, for pins and counts. **float** is a decimal number, for everything you measure.', 'The curly brackets show where setup and loop begin and end.', 'delay(500) gives two readings per second, a **sampling rate** of 2 Hz.', 'Later in the lab you replace Serial.print with lcd.print to write on the display.']],
    ['note', 'tip', 'If $P$ comes out slightly negative, sqrt() fails. Set $P$ to 0 in that case.'],
  ]] },
  { title: 'Reading and writing voltages', what: 'Analog in, potentiometer, PWM', pages: [[
    ['h', 'analogRead'],
    ['fig', { ...F.adcFig, cap: 'The 10-bit converter. Ten zeros is 0. Ten ones is 1023.' }],
    ['ctl', [va]],
    ['eq', 'V = \\frac{5.0}{1023}\\,N', '', '$N$ is the number that analogRead gives you'],
    ['p', 'This works for any analog sensor: a thermistor in a voltage divider, or your pressure sensor, whose output goes to pin A0.'],
    ['h', 'Potentiometer'],
    ['p', 'A potentiometer turns the angle of a shaft into a voltage. Inside is an arc of resistive material from A to C. The shaft moves a contact, B, along it.'],
    ['fig', { ...F.pot, cap: 'It is the voltage divider of lab A2, with a knob instead of swapping resistors. Here it sets the contrast of the display.' }],
    ['ctl', [kn]],
  ], [
    ['h', 'Digital pins'],
    ['table', { head: ['Function', 'What it does'], w: [1.5, 2.6], rows: [['digitalRead(pin)', 'gives HIGH or LOW'], ['digitalWrite(pin, HIGH)', 'puts 5 V on the pin, for example to light an LED'], ['analogWrite(pin, 0 to 255)', 'an imitation of an analog voltage, using PWM']] }],
    ['h', 'Pulse width modulation (PWM)'],
    ['p', 'The pin can only be on or off. Switch it 500 times a second and most devices only feel the average. The **duty cycle** is the share of the time it is on.'],
    ['fig', { ...F.pwm, cap: 'Same frequency every time. Only the width of the pulse changes.' }],
    ['ctl', [du]],
    ['eq', 'V_{avg} = (\\text{duty cycle})\\times 5\\ \\mathrm{V}'],
    ['note', 'why', 'You use this in labs A9 and A10. PWM on the gate of a transistor sets how hard a heater or a motor works.'],
  ]] },
  { title: 'Buttons, lights and the design challenge', what: 'Pull-down resistor, LED logic, joining programs', pages: [[
    ['h', 'A button and two LEDs'],
    ['fig', { ...F.pullDown, cap: 'Button on pin 2. Yellow LED on pin 7, green LED on pin 8. One of them is always on.' }],
    ['ctl', [bt]],
    ['p', 'Without the **pull-down resistor**, pin 2 would be connected to nothing when the button is up. It would collect static charge and drift to a random voltage. The resistor drains that charge to ground, so the pin reads 0 V.'],
    ['code', ['if (digitalRead(2) == HIGH) {   // pressed', '  digitalWrite(8, HIGH);        // green on', '  digitalWrite(7, LOW);         // yellow off', '} else {', '  digitalWrite(8, LOW);', '  digitalWrite(7, HIGH);', '}'], 'In the lab the HIGHs and LOWs are replaced by stars, and you fill them in. The lab’s code may remember the last press instead.'],
    ['note', 'tip', 'An LED only works one way round. The long leg goes toward the pin that gives HIGH.'],
  ], [
    ['h', 'The display'],
    ['fig', { ...lcdFig(true, () => ['P: 60 Pa', 'u: 9.9 m/s']), cap: 'All the wires in one picture: Arduino, knob, LCD and pressure sensor.' }],
    ['h', 'Design challenge: change the units'],
    ['p', 'Press the button and the display switches from metric units to imperial ones. The lecture is not sure if speed should be in miles per hour or feet per second, so check the handout. To do it, you join the button program and the display program.'],
    ['steps', ['Copy over **all** the variable declarations.', 'Keep only **one** setup(). Put the contents of both into it.', 'Keep only **one** loop(). It never ends, so a second one would never start.', 'Put the print statements inside if and else.']],
    ['eq2', ['1\\ \\mathrm{m/s} = 2.237\\ \\mathrm{mph}'], ['1\\ \\mathrm{Pa} = 1.450\\times10^{-4}\\ \\mathrm{psi}']],
    ['note', 'key', 'analogRead gives 0 to 1023, 10 bits. PWM: on for a share of the time. Pull-down: 0 V when the button is up. One setup, one loop.'],
  ]] },
]);

// ---------- Lecture 15
const fsq = sl('fs', 'Sampling frequency', 2, 60, 1, 8, (v) => v + ' Hz'), Ns = sl('N', 'Samples $N$', 2, 200, 1, 101, (v) => String(v)), tm = sl('tm', 'Duration', 1, 60, 1, 10, (v) => v + ' s'); Ns.label = 'Samples N';
const sig = (t) => Math.sin(TAU * 0.5 * t) + 0.35 * Math.sin(TAU * 10 * t);
const c15 = chapter(15, { label: 'A8.0', part: PART, title: 'Discrete Digital Signals', read: 'Chapters 16 to 18', lab: 'Lab A8, digital sensors',
  about: ['The second half of the course has two big topics: signals that change in time, and probability. This lecture starts the first.', 'A computer cannot store a smooth curve. It stores separate samples. How often you take them decides what you can see.'],
  learn: ['Bits and bytes for floats and doubles.', 'Sampling frequency, duration and number of samples.', 'The Nyquist frequency.', 'The trade-off between quality and memory.'],
  idea: 'You need at least two samples per cycle. Anything faster than half the sampling frequency cannot be seen.' },
{ build: S.sampling, caption: 'A smooth signal, and posts that stand where it was sampled', instruct: 'Change the sampling frequency and compare the two lines.', controls: [sl('fs', 'Samples', 2, 40, 1, 24, (v) => v + ' Hz'), sl('f', 'Signal', 1, 10, 0.5, 3, (v) => v.toFixed(1) + ' Hz')], body: ['The wall is the real signal. Each post is one sample. The computer only knows the tops of the posts, and joins them with lines.', 'With plenty of posts the two agree. With too few the computer sees a slow wave that was never there.'],
  eq: { tex: 'f_{max} = \\frac{1}{2}\\,f_s', say: 'the Nyquist frequency: the fastest thing you can see' }, words: [['sampling frequency', 'Samples per second, $f_s = 1/\\Delta t$.'], ['aliasing', 'A fast wave showing up as a slow one.']],
  predict: { q: 'You sample a 9 Hz wave at 10 Hz. The data look like…', options: ['a 9 Hz wave', 'a flat line', 'a 1 Hz wave'], answer: 2, why: 'A 1 Hz wave. Each sample comes a little earlier in the cycle than the one before, so the posts slowly trace out a false slow wave. Nothing in the data tells you it is false.' },
  challenge: { text: 'Turn a 9 Hz signal into a false 1 Hz wave.' }, notes: ['One second is shown.', 'Real converters also round each height to a whole number.'], actions: [{ label: '40 Hz', do: (f) => f.to(40) }, { label: '10 Hz', do: (f) => f.to(10) }, { label: '4 Hz', do: (f) => f.to(4) }],
  tour: [{ say: 'Plenty of samples: the shape survives.', dur: 3.6, cam: [0, 2.4, 0, 0, 0.2, 11.5], do: (f) => f.to(30) }, { say: 'Fewer: the corners go first.', dur: 4, during: (f, t, a) => a.set('fs', Math.round(30 - 22 * Math.min(1, t / 3.4))) }, { say: 'Under two per cycle the data tell a lie.', dur: 3.8, cam: [0, 2.6, 0, 0.05, 0.2, 11.5], do: (f) => f.to(4) }] }, [
  { title: 'From curve to numbers', what: 'A/D conversion, bytes, the sampling formulas', pages: [[
    ['p', 'An **analog** sensor gives one voltage, which a calibration turns into the quantity. A **digital** signal is a set of high and low voltages that spell a number in binary.'],
    ['fig', { ...F.adChain, cap: 'An **analog-to-digital converter** (A/D, or “A to D”) turns a continuous signal into a list of separate values.' }],
    ['p', 'It works the other way too. A song is stored as numbers. Your phone turns them back into a voltage that moves the speakers: digital-to-analog conversion.'],
    ['table', { head: ['Type', 'Bits', 'Bytes', 'Used for'], w: [1.4, 1, 1, 2.2], rows: [['1 byte', '8', '1', 'the basic unit of memory'], ['Arduino A/D', '10', '', 'whole numbers 0 to 1023'], ['Single, “float”', '32', '4', 'decimal numbers'], ['Double', '64', '8', 'more digits, MATLAB’s default']] }],
    ['note', 'exam', '8 bits in a byte, 4 bytes in a float, 8 bytes in a double. Expect it on the homework and on the final.'],
  ], [
    ['h', 'Four numbers that belong together'],
    ['fig', { ...F.timeline, cap: '$\\Delta t$: time between samples. $t_{max}$: duration. $N$: number of samples.' }],
    ['eq', 'f_s = \\frac{1}{\\Delta t} = \\frac{N - 1}{t_{max}} \\qquad\\qquad t_{max} = (N-1)\\,\\Delta t = \\frac{N-1}{f_s}'],
    ['p', 'The unit is samples per second, or hertz. In lab A7 the Arduino waited 500 ms each time round, so $\\Delta t$ = 0.5 s and $f_s$ = 2 Hz.'],
    ['ctl', [Ns, tm]],
    ['table', { head: ['Result', 'Value'], w: [2, 1.4], rows: (v) => { const fs = (v.N - 1) / v.tm; return [['Sampling frequency $f_s$', fs.toFixed(2) + ' Hz'], ['Time between samples $\\Delta t$', (1000 / fs).toFixed(1) + ' ms'], ['Fastest signal you can see, $f_s/2$', (fs / 2).toFixed(2) + ' Hz'], ['Memory as doubles', `${v.N * 8} bytes`]]; } }],
    ['h', 'Building the time axis'],
    ['p', 'Often the file holds only the values, not the times. Make them yourself:'],
    ['code', ['t = linspace(0, tmax, N);   % N points from 0 to tmax', 'plot(t, V)']],
  ]] },
  { title: 'The Nyquist frequency', what: 'What slow sampling hides, and the trade-off', pages: [[
    ['p', 'Here is a slow wave with a fast one on top, 0.5 Hz and 10 Hz. Take samples too rarely and the fast part is simply gone.'],
    ['ctl', [fsq]],
    ['plot', { h: 640, tag: 'THEORY · 0.5 Hz plus 10 Hz', spec: (v) => { const p = Array.from({ length: Math.floor(3 * v.fs) + 1 }, (_, i) => [i / v.fs, sig(i / v.fs)]), f = Array.from({ length: 1201 }, (_, i) => [i / 400, sig(i / 400)]); return { x: { min: 0, max: 3, step: 0.5, label: 'time (s)' }, y: { min: -2, max: 2, step: 0.5, label: 'voltage (V)' }, series: [{ name: 'real signal', c: '#b9c6da', w: 3, pts: f }, { name: 'what the computer has', kind: v.fs > 40 ? 'line' : 'both', c: ORANGE, w: 4, pts: p }] }; }, cap: (v) => `Nyquist frequency: ${v.fs / 2} Hz. ${v.fs / 2 > 10 ? 'The 10 Hz part can be seen.' : 'The 10 Hz part is lost or turned into something false.'}` }],
    ['eq', 'f_{max} = \\frac{1}{2}\\,f_s', '', 'the **Nyquist frequency**: at least two samples per full cycle'],
  ], [
    ['h', 'It can be worse than lost'],
    ['p', 'The lecture shows the fast part disappearing. It can also come back as a slow wave that does not exist. This is called **aliasing**, and it is why wheels sometimes seem to turn backwards in films.'],
    ['plot', { h: 470, tag: 'THEORY · 9 Hz wave sampled at 10 Hz', spec: () => ({ x: { min: 0, max: 1, step: 0.1, label: 'time (s)' }, y: { min: -1.5, max: 1.5, step: 0.5, label: 'voltage (V)' }, series: [{ c: '#b9c6da', w: 3, pts: Array.from({ length: 601 }, (_, i) => [i / 600, Math.sin(TAU * 9 * i / 600)]) }, { kind: 'both', c: ORANGE, pts: Array.from({ length: 11 }, (_, i) => [i / 10, Math.sin(TAU * 0.9 * i)]) }] }), cap: 'The samples trace a false 1 Hz wave.' }],
    ['h', 'So why not always sample very fast?'],
    ['table', { head: ['High sampling frequency', ''], w: [1, 3], rows: [['Good', 'a high quality signal, every detail kept'], ['Bad', 'huge data sets that take memory and time to process']] }],
    ['p', 'Millions of points can use up the memory MATLAB has, and it freezes. Then you have to force it to quit and try again with less data.'],
    ['note', 'tip', 'Estimate the fastest thing you expect to see. Sample at more than twice that. In practice engineers use 5 to 10 times.'],
    ['note', 'key', '$f_s = 1/\\Delta t = (N-1)/t_{max}$. $f_{max} = f_s/2$. More samples: better signal, more memory.'],
  ]] },
]);

// ---------- Lecture 16
const cp = (() => { const n = noise(5), T = Math.sqrt(2 * 0.9 / M.G), r = []; for (let t = 0; t < 2.6; t += 0.03) r.push([t, bounce(0.9, 0.82, t) + 0.006 * n()]); const v = Math.sqrt(2 * M.G * 0.9) * 0.82, t0 = T + 0.03, t1 = T + 2 * v / M.G - 0.03; const c = r.filter((p) => p[0] > t0 && p[0] < t1); return { r, c, f: polyfit(c, 2) }; })();
const c16 = chapter(16, { label: 'A8.1', part: PART, title: 'Digital Sensors', read: 'Chapters 15 to 18', lab: 'Lab A8',
  about: ['A digital sensor does the hard part itself: it converts, calibrates and sends you the finished number as a train of pulses.', 'You use three: one for humidity and temperature, a thermocouple with its amplifier, and a laser range finder that watches a ball bounce.'],
  learn: ['Why a shared bus needs fewer wires.', 'Parallel and serial, synchronous and asynchronous.', 'How a thermocouple and a LIDAR work.', 'How to get $g$ from a bouncing ball.'],
  idea: 'Fewer wires mean fewer things that can break. That is why serial communication won.' },
labFigure('A8', { caption: 'A laser range finder above a bouncing ball' }), [
  { title: 'Sending bits', what: 'The bus, parallel and serial, clock signals', pages: [[
    ['p', 'With an analog sensor you need an A/D converter and a calibration. Digital sensors have both on board, so there is one step less for you. They also save wires.'],
    ['fig', { ...F.busFig, cap: 'Analog sensors each need at least two wires, usually three. Digital sensors can all hang on the same **digital bus** and take turns.' }],
    ['p', 'On an aircraft that saves weight, material and labor. It is also more reliable, because fewer wires means fewer that can fail. The probability lectures show how much this matters.'],
    ['h', 'Parallel or serial'],
    ['fig', { ...F.serialFig, cap: 'The same number sent two ways.' }],
    ['note', 'fix', 'The lecture calls 00110011 the number 52 here. It is 51, as lecture 13 worked out.'],
  ], [
    ['p', '**Serial** has become the normal way. One good wire is about eight times less likely to break than eight wires.'],
    ['h', 'How does the receiver know where a bit starts?'],
    ['table', { head: ['', 'Synchronous', 'Asynchronous'], w: [1.1, 2, 2], rows: [['Clock', 'a shared clock wire: read a bit at each **rising edge**', 'no clock wire; the receiver uses its own'], ['Reliability', 'better', 'a little worse'], ['In lab A8', 'thermocouple and LIDAR', 'humidity and temperature sensor']] }],
    ['h', 'Sensor 1: humidity and temperature'],
    ['p', 'Three wires: 5 V, ground and data. You connect the oscilloscope to the data wire and see the actual bits go by as a square wave.'],
    ['fig', { ...dhtFig, cap: 'The DHT11 is **asynchronous**: there is no clock wire.' }],
    ['h', 'I²C, for the other two'],
    ['p', 'I²C (say “I squared C”) is **synchronous** and uses four wires.'],
    ['table', { head: ['Wire', 'Carries'], w: [1, 3], rows: [['5 V (or 3.3 V) and GND', 'power'], ['SDA', 'serial data'], ['SCL', 'serial clock']] }],
  ]] },
  { title: 'Thermocouple and LIDAR', what: 'Seebeck effect, light pulses, pull-up resistors', pages: [[
    ['h', 'Sensor 2: thermocouple'],
    ['p', 'Heat one end of a wire and a small voltage appears along it: the **Seebeck effect**.'],
    ['fig', { ...F.seebeck, cap: 'Join two different metals at the tip and the effects add.' }],
    ['eq', '\\Delta V = S\\,\\Delta T', '', '$S$: Seebeck coefficient, a few tens of **microvolts** per °C'],
    ['p', 'That is a tiny signal. So a thermocouple probe never comes alone. It goes with an **amplifier/compensator** board, which does four things:'],
    ['list', ['a differential amplifier makes the signal larger and improves the signal-to-noise ratio;', 'an RTD or thermistor on the board measures $T_{cold}$, because the thermocouple only gives the **difference**;', 'an A/D converter turns it into a number;', 'a small microcontroller calculates the temperature and sends it over I²C.']],
    ['fig', { ...typeK, cap: 'A type K thermocouple and its board. The “hot” end may be in ice water. The name only means the far end.' }],
  ], [
    ['h', 'Sensor 3: LIDAR'],
    ['p', '**Li**ght **d**etection **a**nd **r**anging. An infrared laser sends a short pulse. It bounces off an object and comes back, and the sensor times it.'],
    ['eq', 'r = \\frac{c\\,\\Delta t}{2}', '', '$c$ = 3.0 × 10⁸ m/s; divided by 2 because the light goes there and back'],
    ['p', 'For 1 m the round trip takes 6.7 ns. The board does this for you.'],
    ['fig', { ...liteFig, cap: 'Wiring in lab A8. The laser needs a good 5 V supply that can give enough current.' }],
    ['p', 'The two resistors are **pull-up resistors**. They hold SDA and SCL at 5 V so the wires do not pick up static charge and drift. It is the same idea as a pull-down, but toward 5 V.'],
    ['p', 'LIDAR is used in self-driving cars and for detailed maps of terrain.'],
    ['note', 'fix', 'The lecture says a car’s blind-spot warning usually comes from a LIDAR. Most cars use radar for that, which works the same way with radio waves.'],
  ]] },
  { title: 'The bouncing ball', what: 'Height from distance, one parabola, g', pages: [[
    ['p', 'The LIDAR looks down at a basketball and records distance against time.'],
    ['fig', { ...lidarFig, cap: 'The sensor measures down to the **top** of the ball. You want the height above the ground.' }],
    ['steps', ['Turn the distance into a height: sensor height, minus reading, minus the ball’s diameter.', 'Plot height against time. Each bounce is a parabola.', 'Crop the data to **one** parabola, from just after one bounce to just before the next.', 'Fit a second-order polynomial, $h = p_1t^2 + p_2t + p_3$.', 'Get $g$ from $p_1$, with its confidence bounds, as in lab A1.']],
    ['eq', 'h(t) = h_1 + v_1 t - \\frac{1}{2}\\,g\\,t^{2} \\quad\\Rightarrow\\quad g = -2\\,p_1'],
  ], [
    ['plot', { h: 640, spec: () => ({ x: { min: 0, max: 2.6, step: 0.2, label: 'time (s)', f: (v) => (Math.round(v * 10) % 4 ? '' : v.toFixed(1)) }, y: { min: 0, max: 1.2, step: 0.2, label: 'height (m)' }, series: [{ name: 'all data', kind: 'dot', c: '#9db8e6', pts: cp.r }, { name: 'cropped', kind: 'dot', c: BLUE, pts: cp.c }, { name: 'quadratic fit', c: ORANGE, from: cp.c[0][0], to: cp.c.at(-1)[0], f: cp.f.f }] }), cap: `Simulated data. The fit gives $p_1$ = ${cp.f.c[2].toFixed(2).replace('-', '−')} m/s², so $g$ = ${(-2 * cp.f.c[2]).toFixed(2)} ± ${(2 * cp.f.ci[2]).toFixed(2)} m/s².` }],
    ['p', 'There is no $\\frac{5}{7}$ this time. The ball is in free fall and does not roll, so no energy goes into rotation.'],
    ['table', { cap: 'The three sensors of lab A8.', head: ['Sensor', 'Measures', 'Signal', 'Wires'], w: [1.4, 1.7, 1.6, 0.8], rows: [['DHT11', 'humidity, temperature', 'asynchronous', '3'], ['Thermocouple board', 'temperature', 'I²C, synchronous', '4'], ['LIDAR', 'distance', 'I²C, synchronous', '4']] }],
    ['note', 'key', 'Serial: one wire, bit after bit. Synchronous: shared clock, rising edge. I²C: SDA, SCL, power, ground. LIDAR: half of $c\\,\\Delta t$.'],
  ]] },
]);
export default [c13, c14, c15, c16];
void SOFT; void INK; void RED; void GREEN; void flipFig; void airspeed; void sensor;
