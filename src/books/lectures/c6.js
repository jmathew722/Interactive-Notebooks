// Lectures 20 to 23: probability, reliability and discrete distributions.
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { chapter, sl, ch } from './kit.js';
import * as F from './figs3.js'; import * as S from './scenes2.js'; import * as M from './model.js';
const PART = 'probability', p3 = (v) => v.toPrecision(3);

// ---------- Lecture 20
const A = sl('a', 'P(A)', 0, 1, 0.01, 0.4, (v) => v.toFixed(2)), B = sl('b', 'P(B)', 0, 1, 0.01, 0.3, (v) => v.toFixed(2));
const cz = (() => { const f = (e) => M.chaos(2.2, 2.4 + e, 12).filter((_, i) => i % 20 === 0).map((s, i) => [i * 0.04, s[0] / Math.PI * 180]); return [f(0), f(1e-4 * M.RAD)]; })();
const c20 = chapter(20, { label: 'P1', part: PART, title: 'Introduction to Probability', read: 'Chapter 26', lab: 'Homework 3 and the final exam',
  about: ['One pendulum is easy to predict. Hang a second one on it and nobody can say where it will be ten seconds from now. Weather, stock prices and dice are like that too.', 'For such things we use probability. This is the only required course that covers it, and it is also on the professional engineering exam.'],
  learn: ['The notation: not, or, and, given.', 'The formulas for “or” and “and”.', 'De Morgan’s law, for three or more events.', 'Conditional, independent and mutually exclusive events.'],
  idea: '“Or” means add, then take away the overlap. “And” means multiply.' },
{ build: S.chaosScene, caption: 'Two double pendulums, released almost together', instruct: 'Press RELEASE and watch the two colors.', controls: [ch('e', 'Difference', ['0.0001°', '0.01°', '1°'], 1)], body: ['Both start from the same place, except that one is a tiny bit off. For a few seconds they move as one.', 'Then they part, and after that they have nothing in common. The equations are exact. It is the starting point you can never know exactly enough.'],
  eq: { tex: "P(A) + P(A') = 1", say: 'something either happens or it does not' }, words: [['chaos', 'Tiny changes at the start grow into huge ones.'], ['complement', '$A\'$, the event that A does not happen.']],
  predict: { q: 'You make the starting difference 100 times smaller. They stay together…', options: ['100 times longer', 'a few seconds longer', 'forever'], answer: 1, why: 'Only a few seconds longer. The gap grows by the same factor every second, so a head start of 100 times is used up quickly. That is why weather forecasts beyond a couple of weeks fail.' },
  challenge: { text: 'Make them part: get the lower balls more than one rod apart.' }, notes: ['Two equal rods with equal balls, no friction.', 'Solved step by step on your computer.'], actions: [{ label: 'Release', do: (f) => f.go() }, { label: 'Lift again', do: (f) => f.reset() }],
  tour: [{ say: 'Two pendulums, one behind the other, almost the same start.', dur: 3.2, cam: [0, 2.2, 0, -0.1, 0.12, 10], do: (f) => f.reset() }, { say: 'At first they move as one.', dur: 4, do: (f) => f.go() }, { say: 'Then the tiny difference takes over.', dur: 9, cam: [0, 2.2, 0, 0.05, 0.12, 11.5] }] }, [
  { title: 'Notation and Venn diagrams', what: 'Not, or, and; union and intersection', pages: [[
    ['plot', { h: 470, tag: 'SIMULATED · double pendulum', spec: () => ({ x: { min: 0, max: 12, step: 1, label: 'time (s)' }, y: { min: -900, max: 900, step: 300, label: 'upper angle (°)' }, series: [{ name: 'first run', c: BLUE, w: 4, pts: cz[0] }, { name: 'start changed by 0.0001°', c: ORANGE, w: 4, pts: cz[1] }] }), cap: 'The same equations with almost the same start. An angle beyond 180° means the upper rod has gone over the top.' }],
    ['p', 'An event A either occurs or does not occur. You roll a six, or you do not.'],
    ['fig', { ...F.venn4, cap: 'In a **Venn diagram** the box is everything that can happen, and shaded area is probability.' }],
    ['eq', "P(A) + P(A') = 1 \\qquad\\qquad P(A') = 1 - P(A)"],
  ], [
    ['table', { head: ['Write', 'Say', 'Means'], w: [1.2, 1.6, 2.6], rows: [['$P(A)$', 'P of A', 'the probability that A occurs'], ["$P(A')$", 'P of not A', 'A does not occur: the complement'], ['$P(A \\cup B)$', 'A **or** B', 'the union: at least one of them occurs'], ['$P(A \\cap B)$', 'A **and** B', 'the intersection: both occur'], ['$P(B \\mid A)$', 'B **given** A', 'B occurs, if A has occurred']] }],
    ['note', 'tip', 'Union: ∪ looks like a U. Intersection: ∩ looks a bit like an A, for “and”.'],
    ['h', 'Or: add, then subtract the overlap'],
    ['eq', 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'],
    ['p', 'If you just add the two circles, the sliver in the middle is counted twice. So subtract it once.'],
    ['note', 'caution', 'If an answer comes out above 1, you probably forgot to subtract the intersection.'],
    ['ctl', [A, B]],
    ['table', { cap: 'For two independent events.', head: ['Question', 'Answer'], w: [2, 1], rows: (v) => [['A and B', (v.a * v.b).toFixed(3)], ['A or B', (v.a + v.b - v.a * v.b).toFixed(3)], ['neither', ((1 - v.a) * (1 - v.b)).toFixed(3)]] }],
  ]] },
  { title: 'De Morgan and conditional probability', what: 'Three or more events, and, given', pages: [[
    ['h', 'De Morgan’s law'],
    ['fig', { ...F.venn3, cap: 'Three events already have four overlaps. With more events it soon gets out of hand.' }],
    ['p', 'There is a way round it. “At least one happens” is the opposite of “none happens”:'],
    ['eq', "P(A \\cup B \\cup C) = 1 - P(A' \\cap B' \\cap C')"],
    ['p', 'The “or” has become an “and”, and there is no overlap to subtract. It works for any number of events.'],
    ['p', 'Example: roll three dice. What is the chance of at least one six? $1 - (5/6)^3$ = 0.421.'],
  ], [
    ['h', 'Conditional probability'],
    ['p', 'How likely is snow, given that it is 90 °F outside? And given that it is 25 °F? The answer depends a lot on what you already know.'],
    ['eq', 'P(A \\cap B) = P(A)\\,P(B \\mid A)', '', 'the formula for “and”: multiply'],
    ['eq', 'P(B \\mid A) = \\frac{P(A \\cap B)}{P(A)}', '', 'the same formula, turned around'],
    ['p', 'The second form is how health studies work. Take the number of people who smoked **and** got cancer. Divide by the number who smoked. That is the probability of cancer **given** smoking.'],
    ['h', 'Independent events'],
    ['p', 'A has no influence on B. Your team does not care whether you wear your lucky socks.'],
    ['eq', 'P(B \\mid A) = P(B)'],
    ['h', 'Mutually exclusive events'],
    ['fig', { ...F.exclusive, cap: 'It never snows at 90 °F, so the circles do not touch.' }],
    ['note', 'exam', 'Know all these definitions: union, intersection, complement, conditional, independent, mutually exclusive.'],
  ]] },
  { title: 'Two card examples', what: 'Two kings in a row; a red card or a king', pages: [[
    ['h', 'Two kings in a row'],
    ['fig', { ...F.kings, cap: 'A standard deck: 52 cards, 4 kings, 26 red cards.' }],
    ['steps', ['First card a king: $P(A) = 4/52$.', 'One king is gone, and so is one card: $P(B \\mid A) = 3/51$.', 'The word is “and”, so multiply.']],
    ['eq', 'P(A \\cap B) = \\frac{4}{52}\\cdot\\frac{3}{51} = \\frac{1}{221} = 0.00452'],
    ['note', 'fix', 'In the lecture’s captions the decimal reads “045”. One over 221 is **0.00452**, a little less than half a percent.'],
  ], [
    ['h', 'A red card or a king'],
    ['steps', ['Red: $P(R) = 26/52 = 1/2$.', 'King: $P(K) = 4/52 = 1/13$.', 'Red **and** king: $P(R)\\,P(K \\mid R) = \\frac{1}{2}\\cdot\\frac{2}{26} = 1/26$. Two of the four kings are red.', 'The word is “or”: add, and subtract the overlap.']],
    ['eq', 'P(R \\cup K) = \\frac{1}{2} + \\frac{1}{13} - \\frac{1}{26} = \\frac{7}{13} = 0.538'],
    ['p', 'You can check it by counting: 26 red cards plus 2 black kings are 28 cards, and 28/52 = 7/13.'],
    ['note', 'tip', 'For the homework, give probabilities as decimals between 0 and 1, with three significant figures. Do not enter a percentage unless it asks for one.'],
    ['note', 'key', 'Or: $P(A)+P(B)-P(A\\cap B)$. And: $P(A)\\,P(B|A)$. Three or more with “or”: use De Morgan.'],
  ]] },
]);

// ---------- Lecture 21
const pr = sl('p', 'One panel', 0.5, 0.99, 0.01, 0.9, (v) => v.toFixed(2)), arr3 = (p) => { const a = p ** 3; return [a, 2 * a - a * a, (2 * p - p * p) ** 3]; };
const c21 = chapter(21, { label: 'P2', part: PART, title: 'Example: Solar Panel Array', read: 'Chapter 26', lab: 'Homework 3',
  about: ['One solar panel has a 90% chance of working for more than two years. You need three in series to get 60 V. How many customers will bring the array back?', 'The lecture works out three designs. The last one costs almost nothing extra and is by far the best.'],
  learn: ['How to turn a circuit into “and” and “or”.', 'What redundancy is.', 'Why two extra wires can make such a difference.'],
  idea: 'More paths for the current means more parts can fail before the array does.' },
{ build: S.arrayScene, caption: 'Six panels on a rack that you can break', instruct: 'Tap a panel to break it. Tap again to repair it.', controls: [ch('kind', 'Design', ['A: three', 'B: two rows', 'C: cross-wired'], 1)], body: ['Each panel passes the current on to the next. A broken one passes nothing.', 'Break panels one at a time and see if the lamp stays lit. With cross wires the current can change rows and go around the damage.'],
  eq: { tex: 'P_C = \\left[\\,0.9 + 0.9 - 0.9^{2}\\,\\right]^{3} = 0.970', say: 'in each column, the top or the bottom panel must work' }, words: [['redundancy', 'Spare parts that take over if one fails.'], ['in series', 'All of them must work.']],
  predict: { q: 'Panels 1 and 5 are broken. Which design still works?', options: ['B and C', 'only C', 'neither'], answer: 1, why: 'Only C. In B each row now has a broken panel, so both rows are dead. In C the current goes through 4, then crosses to 2, then on through 3 or 6.' },
  challenge: { text: 'In design C, break three panels and keep the lamp lit.' }, notes: ['A panel either works or it does not.', 'The panels fail independently of each other.'], actions: [{ label: 'Repair all', do: (f) => f.reset() }, { label: 'Break 1 and 5', do: (f) => f.hit([0, 4]) }],
  tour: [{ say: 'Two rows of three. Either row can light the lamp.', dur: 3.6, cam: [0, 2, 0, 0, 0.22, 11], do: (f, a) => { f.reset(); a.set('kind', 1); } }, { say: 'Break one panel in each row: dark.', dur: 3.8, do: (f) => f.hit([0, 4]) }, { say: 'Add two wires, and the current finds a way.', dur: 4.4, cam: [0, 2.2, 0, 0.1, 0.22, 10.5], do: (f, a) => { a.set('kind', 2); f.hit([0, 4]); } }] }, [
  { title: 'Three designs', what: 'Series, a second row, and two extra wires', pages: [[
    ['p', '“Works” here means that it lasts more than two years. For one panel $P(A)$ = 0.9.'],
    ['h', 'System A: three in series'],
    ['fig', { ...F.arrayFig('A'), cap: 'Each panel gives about 20 V, so three give 60 V. If one fails, no current flows.' }],
    ['p', 'You need 1 **and** 2 **and** 3:'],
    ['eq', 'P_A = 0.9\\times0.9\\times0.9 = 0.9^{3} = 0.729'],
    ['p', 'So 27% fail. More than one customer in four comes back within two years. You cannot sell that.'],
    ['h', 'System B: a redundant row'],
    ['fig', { ...F.arrayFig('B'), cap: 'The same voltage, with a complete spare row in parallel.' }],
  ], [
    ['p', 'Now you need (1 and 2 and 3) **or** (4 and 5 and 6). Add, and subtract the overlap, which is that all six work:'],
    ['eq', 'P_B = 0.9^{3} + 0.9^{3} - 0.9^{6} = 0.927'],
    ['p', 'About 7% come back. That is much better, but it can be better still.'],
    ['h', 'System C: two extra wires'],
    ['fig', { ...F.arrayFig('C'), cap: 'Now the current can change rows between the columns.' }],
    ['p', 'The only way to stop it is to lose a whole **column**: 1 and 4, or 2 and 5, or 3 and 6. So each column needs its top **or** its bottom panel, and you need all three columns:'],
    ['eq', 'P_C = \\bigl(0.9 + 0.9 - 0.9^{2}\\bigr)^{3} = 0.99^{3} = 0.970'],
    ['p', 'Only 3 customers in 100 come back. That is what a clever engineer is paid for.'],
  ]] },
  { title: 'Compare them yourself', what: 'All three against panel quality', pages: [[
    ['ctl', [pr]],
    ['plot', { h: 640, tag: 'THEORY', spec: (v) => ({ x: { min: 0.5, max: 1, step: 0.1, label: 'probability that one panel works' }, y: { min: 0, max: 1, step: 0.2, label: 'probability that the array works' }, legend: 'br', series: [{ name: 'C, cross-wired', c: GREEN, f: (p) => arr3(p)[2] }, { name: 'B, two rows', c: ORANGE, f: (p) => arr3(p)[1] }, { name: 'A, one row', c: BLUE, f: (p) => arr3(p)[0] }, { kind: 'dot', c: INK, pts: arr3(v.p).map((q) => [v.p, q]) }] }), cap: 'C beats B for every panel, and it uses the same six panels.' }],
    ['table', { head: ['Design', 'Panels', 'Works', 'Customers back, of 100'], w: [2, 1, 1, 1.8], rows: (v) => arr3(v.p).map((q, i) => [['A: one row', 'B: two rows', 'C: cross-wired'][i], i ? '6' : '3', q.toFixed(3), String(Math.round(100 * (1 - q)))]) }],
  ], [
    ['h', 'How to solve problems like this'],
    ['steps', ['Draw the system.', 'Trace every path that lets it work.', 'Say it in words with “and” and “or”.', 'Turn “and” into multiply.', 'Turn “or” into add, minus the overlap.', 'Check: is the answer between 0 and 1? Does more redundancy make it better?']],
    ['h', 'The same thing with De Morgan'],
    ['p', 'A column fails only if both of its panels fail: 0.1 × 0.1 = 0.01. So it works with 1 − 0.01 = 0.99. That is quicker than adding and subtracting, and gives the same number.'],
    ['note', 'exam', 'Read the question: does it want a decimal or a percentage? Give three significant figures.'],
    ['note', 'key', 'Series: multiply. Parallel: one minus the chance that all fail. Spares in each column beat a spare row.'],
  ]] },
]);

// ---------- Lecture 22
const nn = sl('n', 'Subsystems', 1, 40, 1, 4, (v) => String(v)), pp = sl('p', 'Each one works', 0.8, 0.999, 0.001, 0.9, (v) => v.toFixed(3));
const c22 = chapter(22, { label: 'P3', part: PART, title: 'System Reliability', read: 'Chapter 26', lab: 'Homework 3 and senior design',
  about: ['A chain is only as strong as its weakest link, because the links are in series. A second chain next to it makes things safer. More links in the first one do not.', 'This lecture turns the solar panel example into a rule for any system.'],
  learn: ['Why series makes things worse and parallel makes them better.', 'The formula for $n$ subsystems.', 'Why simple designs last.'],
  idea: 'If all $n$ parts must work, the system works with probability $p^n$. That falls fast.' },
{ build: S.chainScene, caption: 'A load on a chain, tested again and again', instruct: 'Choose the links and press TEST.', controls: [sl('n', 'Links', 1, 12, 1, 4, (v) => String(v)), ch('two', 'Chains', ['one', 'two'])], body: ['Each link holds with a chance of 90%. TEST loads the chain 50 times and counts how often it held.', 'Add links and it breaks more often. Hang a second chain beside it and it gets much safer.'],
  eq: { tex: 'P(\\text{works}) = p^{\\,n}', say: 'all n links must hold' }, words: [['in series', 'Every part is needed.'], ['in parallel', 'One of them is enough.']],
  predict: { q: 'Seven links, each 90% good. The chain holds…', options: ['about 90% of the time', 'about 48% of the time', 'about 10% of the time'], answer: 1, why: '0.9 to the 7th power is 0.478. Seven quite good parts in series are no better than a coin toss.' },
  challenge: { text: 'Find a design with at least 4 links per chain that holds more than 85% of the time.' }, notes: ['Links fail independently of each other.', 'With two chains, either one can carry the load.'], actions: [{ label: 'Test 50 times', do: (f) => f.go() }],
  tour: [{ say: 'Four links in series: all of them are needed.', dur: 3.4, cam: [-1.6, 2.4, 0, -0.1, 0.12, 9], do: (f, a) => { a.set('two', 0); a.set('n', 4); } }, { say: 'Test it 50 times and count.', dur: 5, cam: [0, 2.4, 0, 0, 0.14, 11.5], do: (f) => f.go() }, { say: 'A second chain in parallel helps a lot.', dur: 5, do: (f, a) => { a.set('two', 1); f.go(); } }] }, [
  { title: 'Series and parallel', what: 'Chains, cars, breadboards', pages: [[
    ['fig', { ...F.chains, cap: '**Redundancy** only helps if it is in parallel.' }],
    ['table', { head: ['', 'In series', 'In parallel'], w: [1.2, 2, 2], rows: [['Works if', 'all parts work', 'at least one works'], ['More parts', '**less** reliable', '**more** reliable'], ['Formula', '$p^{n}$', '$1 - (1-p)^{n}$'], ['Example', 'links of one chain', 'a second chain']] }],
    ['p', 'A car has a huge number of parts: water pump, fuel pump, timing belt, fuel injectors, spark plugs. Many are in series. If one fails, the car stops.'],
    ['p', 'Electric cars have far fewer moving parts: motors, wires and a gearbox, with no fuel pump and no timing belt. That is one of their selling points, and they should get more reliable as designs mature.'],
    ['note', 'tip', 'On your breadboard, and in senior design, every extra wire in series is one more thing that can fail. Use as few as you can.'],
  ], [
    ['h', 'Four subsystems'],
    ['p', 'Each works with probability 0.9, so it fails with 0.1. They all depend on each other.'],
    ['eq', 'P(\\text{works}) = P(A_1 \\cap A_2 \\cap A_3 \\cap A_4) = 0.9^{4} = 0.656'],
    ['p', 'What is the chance that it does **not** work? You could say 1 fails or 2 fails or 3 fails or 4 fails, and subtract all the overlaps. That takes ages. Take the complement instead:'],
    ['eq', 'P(\\text{fails}) = 1 - 0.9^{4} = 1 - 0.656 = 0.344'],
    ['p', 'That is De Morgan’s law at work: an “or” became one minus an “and”.'],
    ['note', 'fix', 'The lecture says 0.65 and 0.35, and once 30%. Rounded to three figures they are 0.656 and 0.344.'],
  ]] },
  { title: 'n subsystems', what: 'The general rule and the KISS principle', pages: [[
    ['eq', 'P(\\text{works}) = p^{\\,n} \\qquad\\qquad P(\\text{fails}) = 1 - p^{\\,n}'],
    ['ctl', [nn, pp]],
    ['plot', { h: 620, tag: 'THEORY', spec: (v) => ({ x: { min: 0, max: 40, step: 5, label: 'number of subsystems, $n$' }, y: { min: 0, max: 1, step: 0.2, label: 'probability that it fails' }, legend: 'br', series: [{ name: 'fails', kind: 'both', c: BLUE, pts: Array.from({ length: 41 }, (_, n) => [n, 1 - v.p ** n]) }, { name: 'your choice', kind: 'dot', mark: 'sq', c: ORANGE, pts: [[v.n, 1 - v.p ** v.n]] }] }), cap: (v) => `${v.n} subsystem${v.n > 1 ? 's' : ''} at ${v.p.toFixed(3)} each: works ${p3(v.p ** v.n)}, fails ${p3(1 - v.p ** v.n)}.` }],
  ], [
    ['table', { cap: 'Each subsystem works 90% of the time.', head: ['$n$', 'Works', 'Fails'], rows: [1, 2, 4, 5, 10, 20, 30].map((n) => [String(n), (0.9 ** n).toFixed(3), (1 - 0.9 ** n).toFixed(3)]) }],
    ['p', 'With fewer than five it has a fair chance. With 20 or 30 it is almost certain to fail.'],
    ['p', 'You have seen this in products. Version 1 is simple and never breaks. Version 2 gets more features, becomes clumsy, and stops working.'],
    ['note', 'why', '**KISS:** keep it simple. Every extra subsystem is another way to fail.'],
    ['p', 'It also tells you what good parts are worth. To get 99% from 10 parts in series, each one has to work with 0.99^(1/10) = 0.999.'],
    ['note', 'key', 'Series: $p^n$. Parallel: $1-(1-p)^n$. “Fails” is always one minus “works”.'],
  ]] },
]);

// ---------- Lecture 23
const bN = sl('N', 'Trials N', 1, 60, 1, 5, (v) => String(v)), bk = sl('k', 'Times seen', 0, 60, 1, 2, (v) => String(v)), bp = sl('p', 'P(A) once', 0.05, 0.95, 0.05, 0.15, (v) => v.toFixed(2)), who = ch('q', 'P(A) once', ['1/6 (one face of a die)', '1/2 (a coin)', '0.9 (a panel)']), PQ = [1 / 6, 0.5, 0.9];
const Nt = sl('Nt', 'Trials', 1, 4, 0.1, 2, (v) => String(Math.round(10 ** v)));
const bars = (N, p) => Array.from({ length: N + 1 }, (_, n) => [n, M.binom(N, n, p)]), top = (m) => [0.05, 0.1, 0.2, 0.3, 0.5, 1].find((q) => q >= m * 1.04) ?? 1;
const stem = (pts) => pts.flatMap(([x, y]) => [{ c: BLUE, w: Math.max(3, Math.min(26, 700 / pts.length)), pts: [[x, 0], [x, y]] }]);
const c23 = chapter(23, { label: 'P4', part: PART, title: 'Discrete Probability Distributions', read: 'Chapter 27', lab: 'Homework 3 and the final exam',
  about: ['Dice, Plinko chips and broken axles have one thing in common: you can count the outcomes. That makes their distributions **discrete**.', 'Two tools come out of this. The binomial distribution tells you what to expect when you know the odds. Poisson statistics tells you how well you know the odds after counting.'],
  learn: ['Normalization and expected value.', 'The binomial distribution, by hand and on a calculator.', 'How to put an error bar on a counted probability.', 'What it costs to make that error bar smaller.'],
  idea: 'To make the error bar ten times smaller you need one hundred times as many trials.' },
{ build: S.plinkoScene, caption: 'A Plinko board that keeps count', instruct: 'Drop chips and compare the piles with the dark line.', controls: [sl('n', 'Rows of pins', 2, 8, 1, 6, (v) => String(v))], body: ['At each pin the chip goes left or right, like a coin toss. The bin it lands in is the number of times it went right.', 'One chip tells you nothing. After a few hundred the piles follow the binomial distribution, which is the dark line.'],
  eq: { tex: 'P(\\nu) = \\frac{N!}{(N-\\nu)!\\,\\nu!}\\;p^{\\nu}(1-p)^{N-\\nu}', say: 'the chance of ν successes in N trials' }, words: [['discrete', 'Only separate values, like 0, 1, 2.'], ['expected value', 'The average over very many trials.']],
  predict: { q: 'With 6 rows, how many paths lead to the middle bin?', options: ['1', '6', '20'], answer: 2, why: '20. The chip has to go right 3 times out of 6, and there are 6!/(3! 3!) = 20 ways to choose when. Only one path leads to each outer bin.' },
  challenge: { text: 'Drop at least 300 chips.' }, notes: ['Left and right are equally likely.', 'Chips do not touch each other.'], actions: [{ label: 'Drop 1', do: (f) => f.drop(1) }, { label: 'Drop 100', do: (f) => f.drop(100) }, { label: 'Clear', do: (f) => f.reset() }],
  tour: [{ say: 'One chip: left or right at each pin.', dur: 4.5, cam: [0, 3, 0, 0, 0.12, 9.5], do: (f) => { f.reset(); f.drop(1); } }, { say: 'A hundred chips start to show a shape.', dur: 6, cam: [0, 2.6, 0, 0, 0.12, 11.5], do: (f) => f.drop(100) }] }, [
  { title: 'Counting outcomes', what: 'Normalization, expected value, a fair die', pages: [[
    ['fig', { ...F.plinko, cap: 'Rolling dice is the same: two dice can only give 2 to 12.' }],
    ['p', '$P(n)$ is the probability of the outcome $n$, a whole number. Two properties matter.'],
    ['eq', '\\sum_{\\forall n} P(n) = 1', '', '**normalization**: something must happen (∀ means “for all”)'],
    ['eq', '\\langle n\\rangle = \\sum_{\\forall n} n\\,P(n)', '', 'the **mean** or **expected value**'],
  ], [
    ['h', 'Example: one fair die'],
    ['table', { head: ['$n$', '1', '2', '3', '4', '5', '6'], rows: [['$P(n)$', '1/6', '1/6', '1/6', '1/6', '1/6', '1/6']], w: [1.3, 1, 1, 1, 1, 1, 1] }],
    ['p', 'Normalized? Six times 1/6 is 1. Yes.'],
    ['eq', '\\langle n\\rangle = \\frac{1+2+3+4+5+6}{6} = 3.5'],
    ['p', 'You cannot roll a 3.5. The expected value is not about one roll. Roll a thousand times and take the average: that will be close to 3.5.'],
    ['note', 'why', 'In daily life we think of one try at a time. In probability you think of a whole **ensemble** of tries.'],
    ['p', 'With two dice the totals are not equally likely any more. There are six ways to make 7 and only one way to make 2 or 12.'],
    ['plot', { h: 360, tag: 'THEORY · two dice', spec: () => ({ x: { min: 1, max: 13, step: 1, label: 'total' }, y: { min: 0, max: 0.2, step: 0.05, label: 'probability' }, series: M.dice(2).map((p, n) => [n, p]).filter((q) => q[0] > 1).map((q) => ({ c: BLUE, w: 34, pts: [[q[0], 0], q] })) }) }],
  ]] },
  { title: 'The binomial distribution', what: 'N trials, ν successes, two worked examples', pages: [[
    ['p', 'You try $N$ times. What is the probability that A happens exactly $\\nu_A$ times? (ν is the Greek letter nu.)'],
    ['eq', 'P(\\nu_A) = \\frac{N!}{(N-\\nu_A)!\\;\\nu_A!}\\;P(A)^{\\nu_A}\\,\\bigl[1 - P(A)\\bigr]^{N-\\nu_A}'],
    ['table', { head: ['Symbol', 'Meaning'], w: [1, 3], rows: [['$N$', 'number of trials'], ['$\\nu_A$', 'how many times A occurs in those trials'], ['$P(A)$', 'probability that A occurs in one trial'], ['the fraction', 'the number of ways to pick which trials: “$N$ choose ν”']] }],
    ['h', 'Exactly two of five rolls are a 4'],
    ['steps', ['$N$ = 5, ν = 2, $P(A)$ = 1/6.', 'Ways: 5!/(3! 2!) = 120/(6 × 2) = 10.', 'Two hits: (1/6)² = 0.0278.', 'Three misses: (5/6)³ = 0.579.', 'Multiply: 10 × 0.0278 × 0.579 = **0.161**.']],
    ['note', 'tip', 'On a TI calculator use **binomPdf(5, 1/6, 2)**. In MATLAB it is **binopdf(2, 5, 1/6)**, with the numbers in a different order. The exam allows only the calculator, so practice with it.'],
  ], [
    ['ctl', [who, bN, bk]],
    ['plot', { h: 600, tag: 'THEORY', spec: (v) => { const p = PQ[v.q], b = bars(v.N, p), k = Math.min(v.k, v.N), m = top(Math.max(...b.map((q) => q[1]))); return { x: { min: -0.5 - v.N * 0.02, max: v.N + 0.5 + v.N * 0.02, step: v.N <= 12 ? 1 : v.N <= 30 ? 5 : 10, label: 'times seen, ν' }, y: { min: 0, max: m, step: m / 5, label: 'probability' }, series: [...stem(b), { kind: 'dot', c: ORANGE, pts: [[k, b[k][1]]] }] }; }, cap: (v) => { const k = Math.min(v.k, v.N); return `The chance of exactly ${k} in ${v.N} is ${M.binom(v.N, k, PQ[v.q]) < 0.0005 ? M.binom(v.N, k, PQ[v.q]).toExponential(1).replace('e-', ' × 10^−') : p3(M.binom(v.N, k, PQ[v.q]))}. The most likely is near $N \\cdot P(A)$ = ${(v.N * PQ[v.q]).toFixed(1)}.`; } }],

    ['p', 'Roll six times. The chance of three 4s is about 5%. If that happens to you, you might think the probability is one half. With more trials such flukes become rare.'],
    ['note', 'exam', 'The lecture’s sample question: what is the probability that **exactly five of ten** rolls are a 2? It is ' + p3(M.binom(10, 5, 1 / 6)) + '.'],
  ]] },
  { title: 'Poisson statistics', what: 'Measuring a probability, error bars, cost', pages: [[
    ['p', 'You can **say** a die is fair. To know it, you have to measure. Casinos really do this with dice and roulette wheels. You measure a probability by counting:'],
    ['eq2', ['P(A) = \\frac{\\nu_A}{N}', '', 'measured probability'], ['u_{P(A)} = \\sqrt{\\frac{P(A)}{N}}', '', 'its uncertainty']],
    ['h', 'Example: 100 axles, 15 fail'],
    ['steps', ['$P(F)$ = 15/100 = 0.150.', '$u = \\sqrt{0.15/100}$ = 0.0387.', 'Round the uncertainty to two figures and match the decimals.']],
    ['eq', 'P(F) = 0.150 \\pm 0.039'],
    ['p', 'So the true value could be about 0.11, or about 0.19.'],
    ['h', 'Your boss wants an error bar ten times smaller'],
    ['eq', '\\sqrt{\\frac{P}{N\'}} = \\frac{1}{10}\\sqrt{\\frac{P}{N}} \\;\\Rightarrow\\; N\' = 10^{2}\\,N = 10\\,000'],
    ['p', 'At 100 dollars a test that is a **million dollars**. At one hour each it is 10,000 hours. Sometimes you have to say that it is good enough.'],
  ], [
    ['ctl', [bp, Nt]],
    ['plot', { h: 520, tag: 'THEORY', spec: (v) => ({ x: { min: 1, max: 4, step: 1, label: 'number of trials, $N$', f: (q) => String(10 ** q) }, y: { min: 0, max: 0.4, step: 0.1, label: 'uncertainty' }, series: [{ c: BLUE, f: (q) => Math.sqrt(v.p / 10 ** q) }, { kind: 'dot', c: ORANGE, pts: [[v.Nt, Math.sqrt(v.p / 10 ** v.Nt)]] }] }), cap: (v) => `${v.p.toFixed(2)} ± ${Math.sqrt(v.p / Math.round(10 ** v.Nt)).toFixed(4)} after ${Math.round(10 ** v.Nt)} trials.` }],
    ['p', 'Getting enough trials is called **statistical convergence**. It is why new medicines cost so much. A good lab rat can cost 1000 dollars, and a trial may need thousands.'],
    ['p', 'It is also how particle physics works. At the Large Hadron Collider they count particles and publish the counts with Poisson error bars. They can smash atoms thousands of times a second, so they get good statistics.'],
    ['note', 'why', 'The square root formula is a good estimate when A is fairly rare. For a probability near 1 the exact binomial result, $\\sqrt{P(1-P)/N}$, is smaller. Use the lecture’s version for the homework and the exam.'],
    ['note', 'key', 'Binomial: known odds, what will I see? Poisson: I counted, how sure am I? $u = \\sqrt{P/N}$.'],
  ]] },
]);
export default [c20, c21, c22, c23];
void SOFT; void RED;
