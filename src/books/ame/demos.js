// The Demo spread of labs A1 to A11: the course demonstrations summed up in our own words and checked against the handouts.
import { BLUE, ORANGE } from './figs.js';
import { pitotRig, panelFig, microgrid, bulbs } from './drawings.js';
import { dhtFig, liteFig, powerFig, fetFig, cytron } from './wiring.js';
import { rampSet, ranges, sensorBench, benchCables, onAxis, bulbMeters, direct, skeleton, fourLeads, legs, sequence, resetZero, signalPath } from './demofigs.js';
import { swing, D2R } from './model.js';
const seen = (rows, w = [1.5, 1.1, 2]) => ['table', { cap: '**Numbers from the demo.** Yours will differ a little.', head: ['Reading', 'Demo', 'What it tells you'], w, s: 29, rows }];
const ring = (lam) => swing(0.22, lam, 90 * D2R, 10).filter((_, i) => i % 5 === 0).map(([t, a]) => [t, a / D2R]);
const D = {
  a1: [[
    ['p', 'The demo sets up the ramp, connects the two photogates to the LabQuest and takes a few timed runs.'],
    ['fig', { ...rampSet, cap: 'Left: the right triangle to measure. Right: the photogates go in DIG 1 and DIG 2, not in the CH ports.' }],
    ['h', 'Setting up'],
    ['steps', ['**Angle first.** Measure height and length with the meter stick. The arctangent only works on a true triangle, so do not include the thickness of the beam.', '**Wire the gates.** Gate A to DIG 1, gate B to DIG 2. The LabQuest should find both by itself.', '**Test each gate** with your hand. The screen changes from “unblocked” to “blocked” and a red light comes on.', '**Line them up at eye level.** The beam must cross the center of the ball.', '**Set the mode.** Photogate timing, then Pulse. Press the green arrow to run.']],
  ], [
    ['h', 'Taking a reading'],
    ['steps', ['Put the gates 10 cm apart. They may need turning in their clamps to get this close.', 'Hold the ball as near to gate A as you can without tripping it, then let go.', 'Write down the **pulse time**.', 'Do it five times, then move gate B 10 cm further, up to 50 cm.', 'Average the five times at each distance and plot the averages.']],
    ['table', { cap: '**When something looks wrong**', head: ['What you see', 'What to do'], w: [1.2, 1.6], rows: [['Red light always on', 'Open the small shutter on the gate.'], ['Clock starts before you let go', 'Break beam B with your hand to stop it, then start again.'], ['Time far too long', 'You read the total elapsed time. Use the pulse time.'], ['Gate not found', 'Check the cable is in a DIG port, then choose Photogate in Sensor Setup.']] }],
    ['note', 'tip', 'Take care over the start. A ball already moving at gate A gives a time that is too short, and it shows up as $v_0$ in your fit.'],
    ['p', 'The demo and the handout agree on every step. A separate course video shows how to fit the data in Matlab.'],
  ]],
  a2: [[
    ['p', 'The demo works through Parts I to III on the bench. Part IV, the 3-way switch, is left for you to solve.'],
    ['fig', { ...ranges, cap: 'One 1.56 V battery on four DC ranges. Pick the smallest range that is still larger than the voltage.' }],
    ['h', 'Part I: the bulb'],
    ['steps', ['Twist the bare copper ends and clip on the minigrabbers. Start on the 200 Ω range.', '**Voltage:** the meter goes across the bulb, so the circuit has two loops.', '**Current:** the meter becomes part of the single loop. Use the 200 mA setting.']],
    ['fig', { ...bulbs, cap: 'Two loops for voltage, one loop for current.' }],
    seen([['Bulb, cold', 'about 5 Ω', 'wanders from 2 to 6 Ω with contact'], ['Battery, no load', '1.56 V', ''], ['Battery, bulb lit', '1.46 V', 'voltage droop'], ['Bulb current', '110 to 112 mA', 'about 0.16 W, and 13 Ω when hot']]),
  ], [
    ['h', 'Part II: the breadboard'],
    ['steps', ['Each row of five holes is one connection. The long vertical lines are joined along their length.', 'One knob sets 0 to +15 V, another 0 to −15 V. One post is always 5 V and one is always ground.', '**Measure every resistor** before you use it. Some are put back in the wrong bin.', 'Set the variable supply to 10 V, feed the top of $R_1$, and ground the bottom of $R_2$.', 'Black minigrabber on ground, red on the point between the resistors.']],
    seen([['Two “2 kΩ” resistors', '1.98 and 1.95 kΩ', 'within 3% of the label'], ['$V_{out}$, equal resistors', '4.96 V', 'half of 10 V, as expected'], ['Photocell, room light', '3.5 V', 'falls when a finger covers it']]),
    ['h', 'Parts III and IV'],
    ['list', ['Photocell on top, to 5 V. The 2 kΩ resistor goes below, to ground. More light means less resistance and a higher $V_{out}$.', 'On the switch, pin 2 is the pole. It joins pin 1 or pin 3 as you throw the lever.', 'The LED lights only one way around. Turn it over before you change anything else.']],
    ['note', 'check', 'For Table 1 the demo says to swap the bottom resistor, $R_2$. The handout keeps $R_2$ at 2 kΩ and changes the top one, $R_1$. Follow the handout, because its table and plot are against $R_1$.'],
    ['note', 'tip', 'Put each resistor back in its own bin.'],
  ]],
  a3: [[
    ['p', 'The demo walks through the tubing, the sensor and the two meters, then turns up the air. Keep the constants you find. You need them again in A7.'],
    ['fig', { ...pitotRig, cap: 'Follow the tubes. Each port of the probe goes to a T, which feeds the manometer and one port of the sensor.' }],
    ['steps', ['**Check the tubes** against the drawing before you turn on any air.', '**Aim the probe** at the center of the nozzle, about 1 cm away. Small shifts change the reading.', '**Zero the manometer** with its knob once it sits on the level bench.', '**Find the sensor’s corner dot.** It marks pin 1 when the ports face you.']],
  ], [
    ['fig', { ...sensorBench, cap: 'Each lead in its own row. The Keysight meter reads between pin 2 and pin 3.' }],
    ['note', 'caution', 'Only ever give the sensor **5 V**. More will destroy it. Use the fixed 5 V post, not the ±15 V supplies. The knobs and the numbers on the display do not change the 5 V.'],
    ['h', 'Taking a reading'],
    ['steps', ['Open the flow a little. The bead, the red fluid and the voltage should all move.', 'Wait until the first three digits hold still. The later ones never will.', 'Read the flow at the **center** of the bead, in the column for air on the calibration sheet.', 'Record flow, pressure and voltage, then raise the flow. Take at least 8 points up to 1 inch of water.']],
    seen([['Sensor output', 'about 3 V', 'a sensible value part of the way up the range'], ['Units on the meter', 'V, not mV', 'mV suggests a wiring fault']]),
    ['p', 'Calipers for the nozzle are in the blue plastic case. Its opening gives the area $A$ for $Q/A$.'],
    ['note', 'check', 'At one point the demo says the reading rises as the flow is turned down. That is a slip. Pressure and voltage both fall with the flow, as the handout says.'],
  ]],
  a4: [[
    ['p', 'The demo builds the filter, connects two instruments and takes one full reading at 20 kHz.'],
    ['fig', { ...benchCables, cap: 'Every cable in the set-up. The T on the generator’s output feeds the circuit and CH1 together.' }],
    ['h', 'Building it'],
    ['steps', ['Leave the breadboard’s DC supplies alone. This circuit does not use them.', 'Resistor and capacitor share one row of five holes. Measure the resistor first.', 'A coax cable is two wires in one: the signal in the middle, ground around it. **Black minigrabbers always go to ground.**', 'Use the generator’s main output. The TTL output next to it is not for this lab.', 'Turn on CH2 as well as CH1.']],
  ], [
    ['h', 'Reading the scope'],
    ['steps', ['Generator: Sine, Output Menu, Load Impedance, High Z. Then 20 kHz, 10 V peak to peak, output on.', 'Press **Autoset**. Push the vertical position knobs in to center both waves.', 'Make the waves as tall as possible without leaving the screen.', '**Amplitude:** Measure, Add Measurement, once for each channel.', '**Phase:** Cursors. Put a where yellow crosses zero and b where blue does.', 'Zoom in sideways for the cursors, then **zoom out again** to read amplitude. The scope cannot measure a peak it cannot see.']],
    ['table', { cap: '**The demo’s 20 kHz point**, against equations (1) and (2) with its measured 0.976 kΩ.', head: ['Quantity', 'Demo', 'Theory'], w: [2, 1.2, 1.2], rows: [['Input amplitude, CH1', '9.41 V', '10 V set'], ['Output amplitude, CH2', '2.3 V', ''], ['Ratio $V_{out}/V_{in}$', '0.244', '0.240'], ['Time lag Δt', '10.28 µs', '10.6 µs'], ['Phase, $360 f \\Delta t$', '74.0°', '76.1°']] }],
    ['p', 'The generator says 10 V and the scope says 9.41 V, 6% less. Choose one for $V_{in}$ and say which. Dividing by the scope’s own reading, as above, fits the theory best.'],
    ['list', ['Going down in frequency, blue grows and moves into step with yellow.', 'Blue never vanishes. At the cut-off it is still 0.71 of the input.', 'No button you press can harm these instruments. Read the label, then try it.']],
    ['note', 'check', 'The demo’s captions give the capacitor as both 0.003 µF and 33 nF. The handout’s value is **0.033 µF**, which is 33 nF, and the readings above confirm it.'],
  ]],
  a5: [[
    ['p', 'The demo wires the panel to the load box through two meters, then shows the two extremes: a short circuit and an open one.'],
    ['fig', { ...panelFig, cap: 'The ammeter is in line. The voltmeter sits across the load box.' }],
    ['steps', ['**Lamp.** Switch on the variac and turn its dial to the voltage in the handout.', '**Light.** Take the cap off the pyranometer. Place it on the panel, white part up, with everything centered under the lamp.', '**Panel area.** Measure length and width. Area times irradiance is the power going in.', '**Meters.** One on 200 mA for current, one on 20 V for voltage.', '**Load box.** Use the ×10, ×100 and ×1000 knobs. The two smallest are not needed.']],
    ['note', 'caution', 'Do not touch the voltage points with the meter that is set to current. It blows the fuse inside.'],
    seen([['Irradiance', '50 to 150 W/m²', 'a typical range on the panel'], ['All knobs at zero', '9.7 mA, 0 V', 'short-circuit current $I_{SC}$'], ['Box unplugged', '0 mA, 19 V', 'open-circuit voltage $V_{OC}$'], ['$V_{OC} / I_{SC}$', 'about 2 kΩ', 'expect the best load near here']]),
  ], [
    ['h', 'What to look for'],
    ['list', ['As resistance goes up, current falls and voltage rises. Their product, the power, peaks in between.', 'A brighter lamp gives more current and more power.', 'Efficiency is a fraction between 0 and 1. If yours is larger, check the milliamps.']],
    ['eq', '\\eta = \\frac{P_{out}}{P_{in}} = \\frac{I_{out}\\,V_{out}}{E_0\\,A_{panel}}'],
    ['h', 'Part II: light and distance'],
    ['fig', { ...onAxis, cap: 'Raise the lab jack to come closer. Keep the sensor in the same spot under the lamp every time.' }],
    ['steps', ['Put the panel away. Only the pyranometer is used.', 'Turn the knob on the lab jack to change height. Stack wooden blocks for the larger steps.', 'Measure from the sensor to the lamp and record the irradiance.']],
    ['note', 'check', 'The demo changes its mind about the cable colors while plugging in. Use the connection table in this chapter, which follows the handout. Wired that way the voltmeter reads negative, so use the size of the reading.'],
  ]],
  a6: [[
    ['p', 'The bench part is short: build the microgrid, measure the bulb and two USB devices, and tidy up. The rest of the lab is your own van design.'],
    ['fig', { ...microgrid, cap: 'The parts and where each one connects.' }],
    ['note', 'caution', 'The battery is the most dangerous item in this course. **Keep tape over both terminals** and over any bare connector. The demo touches a small 10 Ω resistor to them, and it starts to burn at once. Never repeat that, and keep tools away.'],
    ['p', 'The reason is power. A resistor like that is made for about a quarter of a watt, and this is far more:'],
    ['eq', 'P = \\frac{V^{2}}{R} = \\frac{(12\\,\\mathrm{V})^{2}}{10\\,\\Omega} = 14.4\\ \\mathrm{W}'],
  ], [
    ['fig', { ...bulbMeters, cap: 'Current through the 10 A socket on the left. Voltage with the pointed probes. (Display values are examples.)' }],
    ['steps', ['Loosen a screw terminal, push the bare wire in, tighten, and tug it gently.', 'Panel to the first pair of terminals, by banana adapters. Battery to the second pair, by spade connectors. Tape any bare metal again.', 'Bulb upside down in the burner stand, so its two screws are easy to reach.', '**Current:** controller + to the meter’s 10 A socket, meter to the bulb, bulb back to −. Turn the dial to 10 A as well.', '**Voltage:** touch the second meter’s probes to the bulb’s two screws.', '**USB:** plug the monitor stick into the controller and a device into the stick. Read volts and amps.']],
    ['list', ['No current flows until the bulb is switched on.', 'With nothing plugged in, the stick shows a voltage and 0 A.', 'Different devices draw different currents at nearly the same voltage.', 'Any two devices will do: a small fan, a light, or your phone.']],
    ['note', 'tip', 'In the earlier labs the red lead went in the right-hand socket. Here it goes in the **left** one, marked 10 A.'],
  ]],
  a7: [[
    ['p', 'The demo shows the finished avionics display first, then goes back to test one piece: the pressure sensor on its own.'],
    ['fig', { ...direct, cap: 'Testing the sensor by itself. In the lab you make the same three connections through the breadboard.' }],
    seen([['Calibration', '$a$ = 124.5, $b$ = −275', 'Pa/V and Pa. Use your own from A3'], ['Pressure', 'about 200 Pa', '0.8 inches of water'], ['Airspeed', 'about 18 m/s', '40 mph'], ['Air off', 'close to 0', 'a small offset is normal']], [1, 1.5, 1.7]),
    ['p', 'These agree with each other: $\\sqrt{2 \\times 200 / 1.25}$ = 17.9 m/s.'],
    ['h', 'Loading a template'],
    ['steps', ['Right-click the link and save it under your own file name. **No parentheses:** Arduino refuses a name such as “part2 (1)”.', 'Open it. Let the IDE make a folder for it.', 'Replace every ***.', 'Tools: choose the Arduino Uno and its COM port. Press the arrow to upload.', 'Open the Serial Monitor with Ctrl + Shift + M, at 9600 baud.']],
  ], [
    ['fig', { ...skeleton, cap: 'The three parts of an Arduino program, written out for the pressure sensor.' }],
    ['h', 'Joining two programs'],
    ['list', ['Only **one** setup() and only **one** loop(). A second loop would never be reached.', 'Copy over all the variables, or it will not compile.', 'End every statement with a semicolon.', 'If red text appears, read it. It names the problem and usually the line.']],
    ['note', 'tip', 'Build and test one small part at a time, then join them. Do not wire the whole display at once.'],
    ['p', 'There is no memo. You earn 20 points on the score sheet during the two-hour lab. Part V, the design challenge, is worth 3 of them.'],
    ['note', 'check', 'The demo’s code uses air at 1.25 kg/m³ and the plots in this chapter use 1.2. That changes speed by 2%. The demo correctly calls analogRead() a **10-bit** reading, 0 to 1023, where the handout prints 8-bit.'],
  ]],
  a8: [[
    ['p', 'The demo runs all three sensors in turn. Each has its own wiring, library and Serial Monitor speed.'],
    ['table', { cap: '**The three set-ups side by side**', head: ['', 'DHT11', 'MCP9600', 'LIDAR'], w: [1.1, 1.3, 1.4, 1.5], s: 28, rows: [['Measures', 'humidity, air temperature', 'thermocouple temperature', 'distance'], ['Signal', 'one wire, no clock', 'I²C: SDA and SCL', 'I²C: SDA and SCL'], ['Power', '5 V from the Arduino', '**3.3 V** from the Arduino', '5 V from the **breadboard**'], ['Baud rate', '9600', '**115200**', '9600'], ['Breadboard', 'yes', 'not needed', 'yes, with two 4.7 kΩ']] }],
    ['h', 'What makes them digital'],
    ['list', ['The A3 pressure sensor gave a voltage, which you had to calibrate and convert. These do that work inside the chip and send numbers.', 'The numbers travel as pulses, where 3 V is a 1 and 0 V is a 0.', '**Asynchronous** (DHT11): one data wire. Each side keeps its own time.', '**Synchronous** (the other two): a second wire carries a shared clock. Several devices can use the same pair of wires.']],
    ['h', 'The same three steps each time'],
    ['steps', ['Download the library for that sensor and add it to the IDE.', 'Open its example, or the code on the course page, and upload it.', 'Open the Serial Monitor and set the baud rate from the table.']],
    ['note', 'tip', 'Garbled text in the Serial Monitor nearly always means the wrong baud rate.'],
  ], [
    ['h', 'Part I: DHT11'],
    ['fig', { ...dhtFig, cap: 'The data line goes to pin 2 and also to the oscilloscope.' }],
    ['list', ['Make the connections through the breadboard, with a shared ground.', 'Close your hand around the sensor. Humidity climbs first, then temperature. Let go and both drift back.', 'Set the scope’s scales as the handout says. Each burst of pulses lines up with a new line in the Serial Monitor.']],
    ['note', 'why', 'The sensor speaks only when asked. The Arduino asks every few seconds, so the scope shows a short burst and then a long quiet line.'],
  ], [
    ['h', 'Part II: thermocouple'],
    ['fig', { ...fourLeads, cap: 'Four leads straight to the Arduino.' }],
    ['steps', ['Plug the thermocouple into the red amplifier board. You need both parts.', 'Use the first example in the library.', 'Switch the Serial Monitor to 115200.', 'It prints the tip, the room and the difference. Hold the tip, and the room value stays the same.', 'Measure ice water to test the accuracy. Ice is on the back bench.']],
    ['note', 'caution', 'Put only the metal **tip** in the water, never the board.'],
  ], [
    ['h', 'Part III: LIDAR'],
    ['fig', { ...liteFig, cap: 'LIDAR wiring. Each signal wire has its own resistor up to +5 V.' }],
    ['steps', ['Take power from the breadboard. Join its ground to the Arduino’s ground.', 'Green is SCL and blue is SDA.', 'Set the Serial Monitor back to 9600.', 'Move your hand up and down under the sensor to see the distance change.', 'It records one run and stops. Clear the output and press reset for another.', 'Drop the ball below it and look for clean bounces.']],
    ['note', 'check', 'The demo describes the 4.7 kΩ resistors as sitting between the sensor and the Arduino. The handout’s Fig. 5 shows **pull-ups**: each signal wire runs straight through, and its resistor goes from that wire up to +5 V. Wire it as drawn above.'],
  ]],
  a9: [[
    ['p', 'The demo runs two experiments on one heated plate. First the heater is simply switched on and off. Then a MOSFET makes it swing (next spread).'],
    ['h', 'Which wire is which'],
    ['table', { head: ['Wires', 'Part', 'Goes to'], w: [1.4, 1, 1.7], rows: [['2 red, from the plate', 'heater', '12 V rails'], ['2 black, from the plate', 'thermistor', '5 V, and the 4.7 kΩ resistor'], ['red and black, from the fan', 'blower', '12 V rails'], ['1 signal wire', 'divider midpoint', 'pin A0']] }],
    ['fig', { ...powerFig, cap: 'Set-up for the step test. 12 V on the left half, 5 V on the right, and one jumper between the two grounds.' }],
    ['note', 'tip', 'Follow the circuit diagram as well as the wiring picture, and match each wire to its symbol. The same system returns in Lab II without the picture.'],
  ], [
    ['h', 'Step test'],
    ['steps', ['Connect the 12 V supply through the kill switch and the screw terminal adapter. Leave it off while you wire.', 'In the code, enter the pin number and your measured resistor in **ohms**, not kΩ.', 'Warm the plate between your hands first, to see that the reading works.', 'Set the duct over the plate, in line with the fan, with the wires through its notch.', 'Turn on the supply. Temperature climbs even though the fan is blowing.', 'Wait for a steady value, then pull out the heater wires and record the cooling.']],
    ['fig', { ...sequence, cap: 'Leave the fan on all the way through. Do not stop the heater with the kill switch, because that stops the fan too.' }],
    ['note', 'expect', 'A fast rise that slowly levels off, then the same curve upside down on the way back to room temperature.'],
    ['note', 'caution', 'The plate gets very hot if the heater is left on, most of all without the fan.'],
  ], [
    ['h', 'Adding the MOSFET'],
    ['fig', { ...fetFig, cap: 'The second circuit. The MOSFET sits between the heater and ground.' }],
    ['fig', { ...legs, cap: 'Left: the legs, with the label facing you. Right: the two halves of the board must share a ground.' }],
  ], [
    ['list', ['The part of the schematic drawn inside the MOSFET is already inside it. You wire only the three legs.', 'The LED is there to show you the power rising and falling.', 'The usual fault is a missing jumper between the two ground rails.']],
    ['h', 'What the second run shows'],
    ['steps', ['Upload the power modulation code. Nothing happens until you turn on the 12 V supply.', 'The Serial Monitor prints time, PWM, heater power and temperature.', 'The LED brightens and fades. The temperature follows, a little later.', 'Record at least 300 s, then copy everything into a text file.', 'Plot it at once to check it: a rise first, then a steady wave.']],
    ['note', 'expect', 'PWM and heater power rise and fall exactly together. Temperature lags behind them, because the plate needs time to take in and lose heat.'],
    ['note', 'check', 'The demo mentions both six minutes and 300 seconds. The handout asks for **at least 300 s (5 minutes)**, so six minutes is a safe choice.'],
  ]],
  a10: [[
    ['p', 'The demo lets the pendulum swing freely, then shorts the motor and tries again. After that it drives the pendulum with the motor.'],
    ['plot', { h: 520, tag: 'SIMULATED · to match the demo', spec: () => ({ x: { min: 0, max: 10, step: 2, label: 'time, $t$ (s)' }, y: { min: -100, max: 140, step: 50, label: 'angle, $\\theta$ (degrees)' }, series: [{ name: 'motor open', c: ORANGE, pts: ring(0.24), w: 4 }, { name: 'motor shorted', c: BLUE, pts: ring(0.8), w: 5 }] }), cap: 'In the demo it swings about **10** times with the motor wires apart and only about **4** times with them joined.' }],
    ['note', 'why', 'A turning motor makes a voltage. Join its wires and current flows, which turns the pendulum’s energy into heat. Electric cars slow down in the same way.'],
    ['h', 'Zero the encoder'],
    ['fig', { ...resetZero, cap: 'The encoder only counts steps from where it was at reset.' }],
    ['steps', ['Encoder wires: blue 5 V, green ground, yellow pin 8, white pin 9.', 'Check that QuadratureEncoder (one word) and EnableInterrupt are installed. This code needs no changes.', 'Let it hang **still**, press reset, then lift it and let go. It records for about 10 s.']],
  ], [
    ['h', 'Part II: driving it'],
    ['fig', { ...cytron, cap: 'The driver board strengthens the Arduino’s weak signal so that it can turn the motor.' }],
    ['list', ['Green screw terminals take the supply. Black ones go to the motor. Leave no loose strands of wire.', 'Join the driver’s ground to the Arduino’s ground.', 'PWM goes to pin 3. Only pins marked with a ~ can send PWM. DIR goes to pin 4 and is simply high or low.', 'Upload first, then turn on the kill switch. It starts to swing by itself.']],
    ['table', { cap: '**Columns in the Serial Monitor**', head: ['Code', 'Columns, in order'], w: [1, 2.4], rows: [['Part I', 'time (s), count, angle (degrees)'], ['Part II', 'time (s), angle (degrees), torque (N·m), PWM strength']] }],
    ['p', 'Plot the angle and the torque against time on one figure with two vertical axes.'],
    ['note', 'check', 'The demo powers the driver from **5 V**, as step 3 of the handout says. Its equipment list says 12 V, so use 5 V unless your instructor says otherwise. For Part I the demo prints two columns, and the handout lists the count as well. The demo lifts the pendulum higher than the handout, which says about 45°.'],
  ]],
  a11: [[
    ['p', 'The demo flies the finished system and explains how its parts fit together. You build and test each part alone, then join them.'],
    ['fig', { ...signalPath, cap: 'From the pilot’s hand to the flap, and back to the pilot as a number.' }],
    ['steps', ['**Joystick.** Two variable resistors, of which you use one. It sends a voltage to pin A0.', '**Servo.** Test it on its own first. It sits near the front so that its weight balances the tail.', '**Stick moves flap.** Inside loop(): read the stick, map() it to an angle, write that angle to the servo.', '**IMU.** Install both Adafruit libraries: Unified Sensor and BNO055. Connect power, ground, SDA and SCL.', '**Join the programs,** then ask for the blower fan.']],
    ['note', 'why', 'Servo angle and flap angle are related but not equal, because the four bars do not form a parallelogram.'],
  ], [
    ['h', 'Trimming the flap'],
    ['p', 'With the stick upright and released, the flap must lie flat. There are two ways to get there:'],
    ['list', ['**By hand:** lift the arm off the servo and press it back on at a better angle.', '**In code:** change the numbers in map(). You need map() in either case.']],
    ['h', 'Three angles to keep apart'],
    ['table', { head: ['Angle', 'Set by', 'How you know it'], w: [1.3, 1.6, 1.8], rows: [['Servo, $\\delta_s$', 'your code', 'the number you write'], ['Elevator, $\\delta_e$', 'the four bars', 'look at the flap'], ['Pitch, $\\theta$', 'the air', 'the IMU, printed live']] }],
    ['p', 'The airframe turns on a fixed bearing and cannot rise or fall, so here pitch and angle of attack are the same.'],
    seen([['Tilted nose down', '+20°', 'this IMU counts nose down as positive'], ['Tilted nose up', '−18°', 'check the sign on yours'], ['Fan on, stick released', 'about 0°', 'the trim position']]),
    ['h', 'The final test'],
    ['p', 'Hold loose items before the fan starts. Then use the stick to hold the pitch at +10° or −10°, to within 1°. There is no memo, only the score sheet.'],
    ['note', 'check', 'Set both the code and the Serial Monitor to **115200**. The demo prints pitch, stick, servo. The handout asks for **joystick value, servo angle, pitch angle**, so print them in that order.'],
    ['p', '**Next: the in-lab exam.** Sign up for the first or second hour of your own section. The procedure is posted on the Friday of this week.'],
  ]],
};
/** The Demo spreads of a lab: one, or two where the demo builds more than one circuit. */
export const demo = (id) => { const p = D[id] ?? [], out = []; for (let i = 0; i < p.length; i += 2) out.push({ id: `${id}-demo${i ? i / 2 + 1 : ''}`, title: i ? 'Demo, part 2' : 'Demo', pages: [p[i], p[i + 1]] }); return out; };
