// Lectures 24 to 28: continuous distributions, the Gaussian, data ethics, the sensor round-up and the final exam.
import { noise } from '../../engine/draw2d.js';
import { INK, SOFT, RED, BLUE, ORANGE, GREEN } from '../ame/figs.js';
import { chapter, sl, ch, minus } from './kit.js';
import * as F from './figs3.js'; import * as S from './scenes3.js'; import * as M from './model.js';
import { pot as potFig } from './figs2.js';
const p3 = (v) => v.toPrecision(3), SH = '#bcd2f3', OR = '#f6c6a6';

// ---------- Lecture 24
const ya = sl('y', 'Limit y', 340, 820, 5, 710, (v) => String(v)), nd = ch('n', 'Dice', ['1', '2', '3', '4']), ss = sl('s', 'Spread σ', 0.4, 2, 0.1, 1, (v) => v.toFixed(1)), mm = sl('m', 'Mean', -2, 2, 0.1, 0, (v) => minus(v.toFixed(1)));
const c24 = chapter(24, { label: 'P5', part: 'probability', title: 'Continuous Probability Distributions', read: 'Chapters 28 and 29', lab: 'Homework 3 and the final exam',
  about: ['Take a 1 kΩ resistor out of the bin and it measures 986 Ω. The next one is different again. Values like these are not counted but measured, so the distribution is **continuous**.', 'Now probability is an area under a curve. The most important curve of all is the bell curve, the Gaussian.'],
  learn: ['Probability density (PDF) and cumulative distribution (CDF).', 'The central limit theorem.', 'The Gaussian, its mean and its standard deviation.', 'Two ways to work a problem: erf and the z-table.'],
  idea: 'Always sketch the bell curve and shade the area before you calculate. Then check that the number fits the picture.' },
{ build: S.bellScene, caption: 'A bell curve being filled up to a limit', instruct: 'Drag the limit and watch the area.', controls: [sl('z', 'Limit z', -3, 3, 0.05, 0, (v) => minus(v.toFixed(2)))], body: ['The curve is the density. The colored part is everything below the limit, and its area is the probability.', 'The graph at the back keeps track of that area. It starts at 0 and climbs to 1. That is the CDF.'],
  eq: { tex: 'F(y) = \\int_{-\\infty}^{y} \\rho(x)\\,dx', say: 'the area under the curve up to y' }, words: [['PDF', 'Probability per unit x. Its area is a probability.'], ['z', 'How many standard deviations from the mean.']],
  predict: { q: 'The limit sits exactly on the mean. The area below it is…', options: ['0', '0.5', '1'], answer: 1, why: '0.5. The bell curve is symmetric, so half of the values lie on each side of the mean. Keep that in mind, because the one-sided z-table relies on it.' },
  challenge: { text: 'Find the limit that 95% of the values stay below.' }, notes: ['A Gaussian with mean 0 and standard deviation 1.', 'Areas are calculated with the error function.'], actions: [-1, 0, 1, 2].map((z) => ({ label: `z = ${minus(z)}`, do: (f) => f.to(z) })),
  tour: [{ say: 'Far on the left there is almost no area.', dur: 3, cam: [-1.5, 2.2, 0, -0.1, 0.12, 9.5], do: (f) => f.to(-2.5) }, { say: 'Move right: the area grows fastest at the mean.', dur: 5, cam: [0, 2.4, 0, 0, 0.14, 11.5], during: (f, t, a) => a.set('z', +(-2.5 + 5 * Math.min(1, t / 4.4)).toFixed(2)) }, { say: 'At the far right you have everything: 1.', dur: 3, do: (f) => f.to(3) }] }, [
  { title: 'Density and area', what: 'PDF, CDF, uniform distribution', pages: [[
    ['p', 'With a continuous quantity, the chance of hitting one exact value is zero. Ask for a **range** instead. The **probability density function** ρ(x), or PDF, is probability per unit $x$. Its area is the probability:'],
    ['eq', 'P(a < x < b) = \\int_{a}^{b} \\rho(x)\\,dx'],
    ['fig', { ...F.bell({ m: 0, s: 1, lo: -3.6, hi: 3.6, areas: [[0.4, 1.6, SH]], ticks: [[0.4, '$a'], [1.6, '$b']], text: [[2.55, 0.42, '$P(a<x<b)']] }, 330), cap: 'The shaded area is the probability that $x$ lies between $a$ and $b$.' }],
    ['table', { head: ['', 'Discrete', 'Continuous'], w: [1.3, 2, 2.2], rows: [['Outcome', 'a whole number $n$', 'any value $x$'], ['Normalized', '$\\sum P(n) = 1$', '$\\int_{-\\infty}^{\\infty}\\rho\\,dx = 1$'], ['Mean', '$\\sum n\\,P(n)$', '$\\int_{-\\infty}^{\\infty}x\\,\\rho\\,dx$']] }],
  ], [
    ['h', 'The CDF'],
    ['p', 'The **cumulative distribution function** $F(y)$ is the probability that $x$ is less than $y$. Every PDF has one.'],
    ['eq', 'F(y) = P(x < y) = \\int_{-\\infty}^{y} \\rho(x)\\,dx'],
    ['plot', { h: 430, tag: 'THEORY · Gaussian, mean 0, σ = 1', spec: () => ({ x: { min: -4, max: 4, step: 1, label: '$x$ or $y$' }, y: { min: 0, max: 1, step: 0.2, label: 'ρ and $F$' }, legend: 'tl', series: [{ name: 'PDF', c: BLUE, f: (x) => M.gauss(x) }, { name: 'CDF', c: ORANGE, f: (x) => M.cdf(x) }] }), cap: 'The CDF always climbs from 0 to 1. It is steepest where the PDF is highest.' }],
    ['h', 'Uniform distribution'],
    ['p', 'Not every PDF is a bell. If every value between $a$ and $b$ is equally likely, the PDF is a flat box of height $1/(b-a)$, and the CDF is a straight line from 0 to 1. It needs limits, because the area of an endless flat line would be infinite.'],
  ]] },
  { title: 'Why bell curves are everywhere', what: 'Central limit theorem, the Gaussian, mean and σ', pages: [[
    ['note', 'exam', '**Central limit theorem:** for large $n$, many degrees of freedom, the distribution becomes Gaussian. $n$ can be the number of data points, or the number of dice you add up.'],
    ['ctl', [nd]],
    ['plot', { h: 480, tag: 'THEORY · total of the dice', spec: (v) => { const n = v.n + 1, d = M.dice(n).map((p, k) => [k, p]).filter((q) => q[0] >= n), m = 3.5 * n, s = Math.sqrt(35 / 12 * n); return { x: { min: 0, max: 25, step: 5, label: 'total' }, y: { min: 0, max: n > 1 ? 0.2 : 0.25, step: 0.05, label: 'probability' }, series: [...d.map((q) => ({ c: '#8fb0e6', w: 22, pts: [[q[0], 0], q] })), ...(n > 1 ? [{ name: 'Gaussian', c: ORANGE, f: (x) => M.gauss(x, m, s) }] : [])] }; }, cap: (v) => ['One die: flat, every face equally likely.', 'Two dice: a triangle with its peak at 7.', 'Three dice, 3 to 18: the corners begin to round.', 'Four dice, 4 to 24: a bell curve.'][v.n] }],
    ['p', 'Carl Friedrich Gauss gave the curve its name. In those days gamblers and business people were very interested in the odds. Insurance companies still are: the people who work them out are called actuaries.'],
  ], [
    ['h', 'The Gaussian distribution'],
    ['eq', '\\rho(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\,\\exp\\!\\left[-\\frac{(x-\\bar{x})^{2}}{2\\sigma^{2}}\\right]'],
    ['eq', 'F(y) = \\frac{1}{2}\\left[1 + \\mathrm{erf}\\!\\left(\\frac{y-\\bar{x}}{\\sigma\\sqrt{2}}\\right)\\right]'],
    ['ctl', [mm, ss]],
    ['plot', { h: 400, tag: 'THEORY', spec: (v) => ({ x: { min: -6, max: 6, step: 2, label: '$x$' }, y: { min: 0, max: 1, step: 0.2, label: 'ρ' }, series: [{ c: BLUE, f: (x) => M.gauss(x, v.m, v.s) }], vlines: [{ x: v.m, t: 'mean', at: 0.95 }] }), cap: 'The mean sets where the peak is. σ sets how wide it is. The area stays 1, so a wide curve is a low one.' }],
    ['p', 'Before you can use it you have to **measure** both:'],
    ['eq2', ['\\bar{x} = \\frac{1}{N}\\sum_{i=1}^{N} x_i'], ['\\sigma = \\sqrt{\\frac{1}{N-1}\\sum_{i=1}^{N}(x_i-\\bar{x})^{2}}'], 'mean and standard deviation of $N$ measured values'],
    ['p', 'erf is the **error function**. There is no simple formula for this area, so it is defined by a series and built into MATLAB.'],
  ]] },
  { title: 'Example: SAT scores', what: 'erf, z-table and calculator, step by step', pages: [[
    ['p', 'The mean score is 580 and the standard deviation is 80. You scored 710. What percentage of people did worse?'],
    ['h', 'Step 1: sketch and shade'],
    ['ctl', [ya]],
    ['fig', { ...F.bell((v) => ({ m: 580, s: 80, lo: 300, hi: 860, areas: [[300, v.y, SH]], ticks: [[580, '580'], ...(Math.abs(v.y - 580) > 45 ? [[v.y, String(v.y), true]] : [])], text: [[372, 0.72, M.cdf(v.y, 580, 80).toFixed(3)]], xl: 'score' }), 400), cap: 'Shade everything below your score. For 710 it looks like 90% or more.' }],
    ['note', 'exam', 'If you do not sketch the curve and shade the area, there is **no partial credit**. Make it a habit.'],
    ['h', 'Step 2, way 1: the error function'],
    ['eq', 'F(710) = \\frac{1}{2}\\left[1 + \\mathrm{erf}\\!\\left(\\frac{710-580}{80\\sqrt{2}}\\right)\\right] = 0.948'],
  ], [
    ['h', 'Step 2, way 2: the z-table'],
    ['eq', 'z = \\frac{y - \\bar{x}}{\\sigma} = \\frac{710-580}{80} = 1.63'],
    ['p', '$z$ has no unit. It says how many standard deviations you are above the mean.'],
    ['fig', { ...F.bell({ m: 0, s: 1, lo: -3.4, hi: 3.4, areas: [[-3.4, 0, '#dfe7f4'], [0, 1.63, OR]], ticks: [[0, '$z=0'], [1.63, '1.63', true]], text: [[-0.75, 0.3, '0.500'], [0.72, 0.3, '0.448']] }, 330), cap: 'A **one-sided** table gives only the part from the mean to $z$. Add the left half yourself.' }],
    ['p', 'In the table go down to the row 1.6 and across to the column 0.03. It says 0.448. Add 0.500 and you get 0.948, the same as before.'],
    ['h', 'Step 2, way 3: the calculator'],
    ['code', ['normCdf(lower, upper, mean, sd)', 'normCdf(-1E99, 710, 580, 80)        = 0.948']],
    ['p', 'If you cannot find the infinity key, use a very large negative number.'],
    ['p', 'So 94.8% scored lower. You are in the 94th percentile.'],
    ['note', 'key', 'PDF: area is probability. CDF: area up to $y$. $z = (y-\\bar{x})/\\sigma$. One-sided table: add 0.5 for the other half.'],
  ]] },
]);

// ---------- Lecture 25
const sg = sl('sg', 'σ', 0.8, 3, 0.05, 2, (v) => (v / 1000).toFixed(5) + ' in'), out = (s) => 2 * M.tail(5 / s);
const kz = ch('k', 'Within', ['1σ', '2σ', '3σ']);
const c25 = chapter(25, { label: 'P6', part: 'probability', title: 'Gaussian Example: Parts Out of Spec', read: 'Chapters 28 and 29', lab: 'Homework 3 and the final exam',
  about: ['A company turns a million round parts a month. Only a little over 1% are the wrong size. That sounds fine, until you see that it costs nearly 15,000 dollars a month.', 'Consultants make the process a bit more precise, and the loss drops to 76 dollars. The Gaussian explains why.'],
  learn: ['How many values lie within 1, 2, 3 and more σ.', 'How to find the fraction outside a tolerance.', 'How to turn that into money.', 'What a “four sigma process” is.'],
  idea: 'The tails of a Gaussian shrink extremely fast. A slightly smaller σ removes almost all the bad parts.' },
{ build: S.partsLine, caption: 'Parts rolling past a gauge that sorts them', instruct: 'Make σ smaller and watch the red bin.', controls: [sl('sg', 'σ', 0.8, 5, 0.05, 4, (v) => (v / 1000).toFixed(5) + ' in')], body: ['Every part comes out a little different. The gauge lets it pass if it is within 0.005 inches of 1.500. Otherwise it goes in the red bin.', 'The size differences are drawn 60 times larger than they are, so that you can see them.'],
  eq: { tex: 'P(\\text{out}) = 1 - P(1.495 < D < 1.505)', say: 'everything, minus the good part in the middle' }, words: [['tolerance', 'How far off a part may be.'], ['four sigma', 'The tolerance is four standard deviations.']],
  predict: { q: 'You cut σ to about 60% of what it was, from 0.002 to 0.00125 in. The number of bad parts drops to…', options: ['about 60%', 'about 40%', 'under 1% of what it was'], answer: 2, why: 'From 1.24% to 0.0063%, which is about 200 times fewer. The edge of the tolerance moves from 2.5σ to 4σ, and the tail there is tiny.' },
  challenge: { text: 'Make it a four sigma process.' }, notes: ['Sizes are drawn from a Gaussian with mean 1.500 in.', 'Size differences are drawn 60 times too large.'], actions: [['Original, 0.002', 2], ['Four sigma, 0.00125', 1.25]].map(([label, s]) => ({ label, do: (f) => f.to(s) })),
  tour: [{ say: 'Parts roll past the gauge, all a little different.', dur: 4, cam: [-1.4, 1.6, 0, -0.1, 0.2, 9] }, { say: 'Too large or too small: into the red bin.', dur: 4.5, cam: [2, 1.6, 0, 0.1, 0.2, 9], do: (f) => f.to(4.5) }, { say: 'With a small σ hardly any are lost.', dur: 4.5, cam: [0, 2.4, 0, 0, 0.18, 11.5], do: (f) => f.to(1.25) }] }, [
  { title: 'Numbers to memorize', what: '68, 95, 99.7 and beyond', pages: [[
    ['ctl', [kz]],
    ['fig', { ...F.bell((v) => ({ m: 0, s: 1, lo: -3.8, hi: 3.8, areas: [[-(v.k + 1), v.k + 1, SH]], ticks: [[-3, '−3σ'], [-2, '−2σ'], [-1, '−1σ'], [0, '$\\bar{x}'], [1, '+1σ'], [2, '+2σ'], [3, '+3σ']], text: [[0, 0.4, ['68%', '95%', '99.7%'][v.k]]] }), 420), cap: 'The curve is symmetric, so a negative $z$ covers the same area as a positive one.' }],
    ['table', { head: ['Within', 'Inside', 'Outside, about'], w: [1, 1.8, 1.8], rows: [['1σ', '**68%**', '1 in 3'], ['2σ', '**95%**', '1 in 22'], ['3σ', '**99.7%**', '1 in 370'], ['4σ', '99.994%', '1 in 16,000'], ['5σ', '99.99994%', '1 in 1.7 million'], ['6σ', '99.9999998%', '2 in a billion']] }],
    ['note', 'exam', 'Know the first three by heart. They will be on the final.'],
  ], [
    ['p', 'Remember that $z$ counts standard deviations: $z = 1$ is one σ above the mean.'],
    ['h', 'Six sigma'],
    ['p', 'In consulting, people like to call themselves six sigma black belts. Taken literally, that would be someone who is wrong only two times in a billion.'],
    ['note', 'why', 'In industry, “six sigma quality” usually means 3.4 defects in a million, not 2 in a billion. The rule used there allows the mean to drift by 1.5σ. The table on the left assumes no drift.'],
    ['p', 'Is consulting useful? Sometimes you are so deep in the details that a second pair of eyes helps. The next example shows what that can be worth.'],
    ['h', 'With the calculator'],
    ['code', ['normCdf(-1, 1, 0, 1) = 0.683', 'normCdf(-2, 2, 0, 1) = 0.954', 'normCdf(-3, 3, 0, 1) = 0.997']],
  ]] },
  { title: 'The round parts', what: 'Percentage out of spec, cost, the improved process', pages: [[
    ['fig', { ...F.turned, cap: 'What the company promises its customers. The parts have a mean of 1.500 in and σ = 0.002 in.' }],
    ['h', 'A. What percentage is out of spec?'],
    ['p', 'Sketch it first. Both tails are bad. It is quicker to find the good part in the middle and subtract it from 1.'],
    ['fig', { ...F.bell({ m: 1500, s: 2, lo: 1492.5, hi: 1507.5, areas: [[1492.5, 1495, '#e98b7b'], [1495, 1505, SH], [1505, 1507.5, '#e98b7b']], ticks: [[1495, '1.495', true], [1500, '1.500'], [1505, '1.505', true]], text: [[1500, 0.4, 'good'], [1506.4, 0.3, 'too big', RED], [1493.6, 0.3, 'too small', RED]], xl: 'diameter (in)' }, 390) }],
    ['code', ['1 - normCdf(1.495, 1.505, 1.500, 0.002) = 0.0124']],
    ['p', 'So 1.24% are out of spec. By the z-table: $z = 0.005/0.002 = 2.5$, one side gives 0.4938, and $1 - 2(0.4938) = 0.0124$.'],
  ], [
    ['h', 'B. What does it cost?'],
    ['p', 'A million parts a month, and each defect costs $1.20$ dollars.'.replace(/\$/g, '')],
    ['eq', '\\left(10^{6}\\,\\tfrac{\\text{parts}}{\\text{month}}\\right)\\left(\\tfrac{1.24\\ \\text{defects}}{100\\ \\text{parts}}\\right)\\left(\\tfrac{1.20\\ \\text{dollars}}{\\text{defect}}\\right) \\approx 14\\,900\\ \\tfrac{\\text{dollars}}{\\text{month}}'],
    ['p', 'Write the units and cancel them. That could pay a senior engineer.'],
    ['h', 'C. A four sigma process'],
    ['p', 'It means that the tolerance is four of the new standard deviations:'],
    ['eq', '0.005\\ \\mathrm{in} = 4\\,\\sigma\' \\quad\\Rightarrow\\quad \\sigma\' = 0.00125\\ \\mathrm{in}'],
    ['ctl', [sg]],
    ['fig', { ...F.bell((v) => ({ m: 1500, s: v.sg, sMin: 1, old: 2, lo: 1492.5, hi: 1507.5, areas: [[1492.5, 1495, '#e98b7b'], [1505, 1507.5, '#e98b7b']], ticks: [[1495, '1.495', true], [1500, '1.500'], [1505, '1.505', true]] }), 330), cap: (v) => `Out of spec: ${(out(v.sg) * 100).toPrecision(3)}%. Loss: ${Math.round(out(v.sg) * 1.2e6).toLocaleString('en-US')} dollars a month. Dashed: the original.` }],
    ['p', 'At σ′ it is 0.0063%, or **76 dollars** a month instead of 14,900.'],
    ['note', 'key', 'Out of spec = 1 − middle. $z$ = tolerance/σ. Bring σ down to a quarter or a fifth of the tolerance and nearly every part is good.'],
  ]] },
]);

// ---------- Lecture 26
const TEN = [20.1, 20.4, 19.8, 20.0, 20.3, 19.9, 20.2, 19.7, 20.1, 23.4], g10 = M.stats(TEN), nine = M.stats(TEN.slice(0, 9)), Gv = (23.4 - g10.m) / g10.s, xo = sl('x', 'Tenth value', 19, 26, 0.1, 23.4, (v) => v.toFixed(1) + ' °C');
const c26 = chapter(26, { label: 'P7', part: 'probability', title: 'Ethical Handling of Data', read: 'Chapter 30', lab: 'The final exam, and your career',
  about: ['As an engineer you are responsible for people’s safety. If you know that something is wrong, you have to say so. You cannot hide data to push a project through.', 'There are only a few cases in which you may throw a data point away. This lecture lists them, with the test that settles it.'],
  learn: ['Why honest test reports matter: two accidents.', 'The three reasons to discard data.', 'Grubbs’ test for an outlier.', 'Fault trees, and where to learn more.'],
  idea: 'You may discard a value that is impossible, that came from faulty equipment, or that is a proven outlier. Never because you do not like it.' },
{ build: S.grubbsScene, caption: 'Ten readings, and one that you can drag', instruct: 'Drag the tenth ball away from the others.', controls: [sl('x', 'Tenth value', 19, 26, 0.1, 21.5, (v) => v.toFixed(1) + ' °C')], body: ['Nine readings sit close together. The tenth is yours to move. The bridge shows how far from the mean a value may lie.', 'Drag it out and the mean and the bridge move too, because the outlier is part of the data. Only beyond the edge may you discard it.'],
  eq: { tex: '\\frac{|x - \\bar{x}|}{\\sigma} > t(n,\\alpha)', say: 'Grubbs’ test for an outlier' }, words: [['outlier', 'A value that does not fit with the others.'], ['significance level', 'α = 5%: the risk of discarding a good value.']],
  predict: { q: 'You have only three readings. The limit for discarding one is…', options: ['lower than with ten', 'the same', 'higher than with ten'], answer: 0, why: 'Lower: 1.15 standard deviations instead of 2.18. That does not make it wise. With three points you know very little, so measure more before you throw anything out.' },
  challenge: { text: 'Find a value that is only just an outlier.' }, notes: ['Nine fixed readings near 20 °C.', 'n = 10, α = 5%, so the limit is 2.18.'], actions: [20.5, 21, 22, 24].map((x) => ({ label: `${x} °C`, do: (f) => f.to(x) })),
  tour: [{ say: 'Ten readings. One looks odd.', dur: 3.4, cam: [0, 1.8, 0, 0, 0.2, 9.5], do: (f) => f.to(20.6) }, { say: 'Move it away: the mean and the limit follow it.', dur: 5, during: (f, t, a) => a.set('x', +(20.6 + 3.4 * Math.min(1, t / 4.2)).toFixed(1)) }, { say: 'Past the limit it may go. Write down why.', dur: 3.4, cam: [1.6, 2.2, 0, 0.1, 0.18, 9.5] }] }, [
  { title: 'When you may discard data', what: 'Two accidents, three reasons', pages: [[
    ['h', 'What is at stake'],
    ['p', '**United Airlines Flight 811.** On this Boeing 747 the cargo door swings outward and up, and a latch keeps it shut. The latch failed in flight. The door tore open, and people died.'],
    ['p', '**Aloha Airlines Flight 243.** Rivets that held the skin of the fuselage failed. Part of the roof peeled off in flight. A flight attendant was swept out and never found. The passengers survived because they were wearing their seat belts.'],
    ['p', 'If you design or test that latch, people’s lives are in your hands. Report what you found, including what you wish you had not.'],
    ['h', 'It is acceptable to discard data if'],
    ['steps', ['the value is **physically impossible**. The thermometer says the room is at 700 °C. Stop, and find out what is wrong.', 'the equipment was **set up wrong or malfunctioned**, or needs calibration. Then repeat the experiment.', 'it is a **true statistical outlier**, shown with Grubbs’ test.']],
  ], [
    ['note', 'tip', 'This is why you keep a **lab notebook**. A small red light is flashing on the panel? Write it down. Weeks later the data may look strange, and that note tells you why.'],
    ['h', 'An outlier'],
    ['fig', { ...F.outlierFig(TEN, 2.176, 18.5, 24.5, 'temperature (°C)'), cap: 'Ten readings of the same temperature. The shaded band is what Grubbs’ test accepts.' }],
    ['p', 'You repeat a measurement many times. The results gather around a mean. One lies far away, and you do not know why. It pulls the average toward it.'],
    ['p', `Here the mean is ${g10.m.toFixed(2)} °C with it and ${nine.m.toFixed(2)} °C without it.`],
    ['note', 'exam', 'Ethical handling of data **will** be on the final. The organization that accredits the program requires it. Know the three reasons and Grubbs’ test.'],
    ['note', 'fix', 'Investigators found more than failed rivets on Flight 243. The bonded joints had corroded, and small fatigue cracks at many rivet holes had joined up. The lesson is the same.'],
  ]] },
  { title: 'Grubbs’ test', what: 'Formula, table, worked example', pages: [[
    ['p', 'How many standard deviations is the point from the mean? If it is more than the limit for your number of points, you may discard it.'],
    ['eq', '\\frac{|x - \\bar{x}|}{\\sigma} > t(n,\\alpha)'],
    ['p', 'α is the **significance level**. With α = 5%, a set of good data would give a value this extreme less than 5% of the time.'],
    ['table', { cap: 'Limits for α = 5%, one-sided. For ten points the lecture gives 2.18.', head: ['$n$', 'Limit', '$n$', 'Limit'], rows: [[3, 12], [4, 15], [5, 20], [6, 25], [8, 30], [10, 50]].map(([a, b]) => [String(a), M.GRUBBS[a].toFixed(2), String(b), M.GRUBBS[b].toFixed(2)]) }],
    ['p', 'The limit grows with $n$, because in a large set a few far-out values are normal.'],
    ['note', 'caution', 'With three points you could throw out almost anything. In practice, collect many points first. That is statistical convergence again.'],
  ], [
    ['h', 'Worked example'],
    ['p', TEN.slice(0, 9).map((v) => v.toFixed(1)).join(', ') + ' and **23.4** °C.'],
    ['steps', [`Mean of all ten: ${g10.m.toFixed(2)} °C.`, `Standard deviation of all ten: ${g10.s.toFixed(3)} °C.`, `Distance: |23.4 − ${g10.m.toFixed(2)}| / ${g10.s.toFixed(3)} = **${Gv.toFixed(2)}**.`, 'Limit for $n$ = 10: 2.18.', `${Gv.toFixed(2)} > 2.18, so you may discard it. Say so in your report.`]],
    ['p', 'The suspicious point is included in the mean and in σ.'],
    ['ctl', [xo]],
    ['table', { head: ['With your tenth value', ''], w: [2, 1.4], rows: (v) => { const q = M.stats([...TEN.slice(0, 9), v.x]), r = Math.abs(v.x - q.m) / q.s; return [['Mean', q.m.toFixed(2) + ' °C'], ['Standard deviation', q.s.toFixed(3) + ' °C'], ['Distance from the mean', r.toFixed(2) + ' σ'], ['Discard it?', r > 2.176 ? '**yes**, beyond 2.18' : '**no**, keep it']]; } }],
  ]] },
  { title: 'Fault trees and what comes next', what: 'And/or trees, further courses', pages: [[
    ['h', 'Fault tree analysis'],
    ['fig', { ...F.faultTree, cap: 'The lecture’s example. Every gate here is an AND, so all three devices have to fail.' }],
    ['p', 'Start with the disaster at the top and ask what has to happen for it. An **AND** gate is an intersection, so multiply. An **OR** gate is a union. NASA and others draw huge trees like this for their rockets.'],
    ['p', 'Say each device fails with a chance of 1 in 100, independently of the others. Then the heater explodes with 0.01³, which is one in a million.'],
  ], [
    ['h', 'Courses the lecture recommends'],
    ['table', { head: ['Course', 'About'], w: [1.7, 2.4], rows: [['AME 50561', 'reliability engineering'], ['ACMS 10145', 'statistics for business'], ['Statistics for life sciences', 'for biology'], ['Electives', 'probability, mathematical statistics, statistical methods and data analysis, data mining, actuarial science, combinatorics'], ['Physics', 'introduction to network science']] }],
    ['p', '**Actuarial science** is how insurance companies work out what to charge. It is a well-paid career.'],
    ['p', 'The lecture believes that most of these count as technical electives. Check with your advisor.'],
    ['note', 'key', 'Impossible value, faulty equipment, proven outlier. For ten points the limit is 2.18σ. Collect many points first. Write everything down.'],
  ]] },
]);

// ---------- Lecture 27
const Tk = sl('T', 'Temperature', 300, 6000, 50, 1000, (v) => v + ' K'), planck = (l, T) => 1 / (l ** 5 * (Math.exp(14388 / (l * T)) - 1)), wien = (T) => 2898 / T;
const Tc = sl('Tc', 'Temperature', 0, 100, 1, 25, (v) => v + ' °C'), kn = sl('kn', 'Knob', 0, 100, 1, 40, (v) => v + '%');
const c27 = chapter(27, { label: 'Round-Up', part: 'review', title: 'Sensor Round-Up', read: 'Chapter 31', lab: 'The final exam',
  about: ['Every sensor of the semester in one place, plus some you will meet in AME Lab II and later.', 'For each one, know three things: its name, what it measures, and how it works. That is what the exam asks for.'],
  learn: ['Pressure, strain and temperature sensors.', 'Ways to measure air speed and flow rate.', 'Ways to measure distance, position and rotation.', 'Semiconductor devices, and where to buy parts.'],
  idea: 'More sensitivity usually means less range. Choose the sensor for the job.' },
{ build: S.gpsScene, caption: 'Finding a position from distances', instruct: 'Move the receiver and watch the circles.', controls: [sl('x', 'East', -3, 3, 0.1, 0.8, (v) => minus(v.toFixed(1))), sl('y', 'North', -1.2, 1.2, 0.1, 0.4, (v) => minus(v.toFixed(1))), ch('n', 'Satellites', ['1', '2', '3'], 2)], body: ['Each satellite sends the time and its position. The signal’s travel time gives a distance, so you are somewhere on a circle around it.', 'One circle is not enough. Two leave two places. Three leave just one. In space the circles are spheres, and a fourth satellite is needed.'],
  eq: { tex: 'd = c\\,\\Delta t', say: 'distance from the travel time of a signal' }, words: [['GPS receiver', 'It only listens. It sends nothing.'], ['trilateration', 'Finding a place from distances.']],
  predict: { q: 'The clock in your phone is wrong by one microsecond. Your distances are off by…', options: ['3 mm', '3 m', '300 m'], answer: 2, why: '300 m, because light goes 300 m in a microsecond. A phone’s clock is nowhere near good enough. The fourth satellite lets the phone work out its own clock error.' },
  challenge: { text: 'Find a place that is equally far from all three satellites.' }, notes: ['A flat picture with three satellites, not to scale.', 'The real system has more than 24 satellites.'], actions: [{ label: 'One circle', do: (f, a) => a.set('n', 0) }, { label: 'Two', do: (f, a) => a.set('n', 1) }, { label: 'Three', do: (f, a) => a.set('n', 2) }],
  tour: [{ say: 'One distance: you are somewhere on this circle.', dur: 3.4, cam: [0, 0.6, 0, 0, 0.75, 11], do: (f, a) => a.set('n', 0) }, { say: 'Two circles cross at two places.', dur: 3.6, do: (f, a) => a.set('n', 1) }, { say: 'The third one decides.', dur: 3.6, do: (f, a) => a.set('n', 2) }] }, [
  { title: 'Pressure and strain', what: 'Manometers, capacitive sensor, strain gauge', pages: [[
    ['p', 'You cannot see pressure or temperature. A **transducer** turns them into something you can see and measure, such as a length. An **analog sensor** turns them into a voltage, for a computer.'],
    ['fig', { ...F.mano, cap: 'U-tube and inclined manometer.' }],
    ['table', { head: ['Sensor', 'Turns', 'Into', 'Remember'], w: [1.5, 1.1, 1.3, 2.3], rows: [['U-tube manometer', 'pressure', 'length', '±4 in range, marks at 0.1 in'], ['Inclined manometer', 'pressure', 'length', '0 to 1 in, marks at 0.01 in: more sensitive, less range'], ['Capacitive sensor', 'pressure', 'voltage', 'a diaphragm bends, the gap and the capacitance change'], ['Strain gauge', 'stretch', 'resistance', 'glued on; used in AME Lab II']] }],
    ['eq', 'p_1 - p_2 = \\rho\\,g\\,\\Delta h'],
  ], [
    ['h', 'Strain gauge'],
    ['fig', { ...F.strain, cap: 'A very thin metal wire on plastic film. It zigzags so that a lot of wire is stretched at once.' }],
    ['note', 'exam', '**Sensitivity against range** is the trade-off behind almost every sensor. Be ready to explain it with the two manometers.'],
  ]] },
  { title: 'Temperature', what: 'Thermistor, RTD, thermocouple, pyrometer', pages: [[
    ['table', { head: ['Sensor', 'How it works', 'Range'], w: [1.2, 2.8, 1.1], rows: [['Thermistor', 'ceramic or semiconductor; resistance **falls** when hot (NTC); not linear, Steinhart equation. Lab A9', '200 to 500 K'], ['RTD', 'thin metal; resistance **rises** when hot, like the bulbs of lab A2', '200 to 500 K'], ['Thermocouple', 'two metals, Seebeck effect, µV per °C; always with an amplifier/compensator', '200 to 1000 K'], ['Pyrometer', 'light from a hot object; no contact', 'above 750 K']] }],
    ['ctl', [Tc]],
    ['plot', { h: 440, tag: 'THEORY · typical 10 kΩ NTC and 100 Ω platinum', spec: (v) => ({ x: { min: 0, max: 100, step: 20, label: 'temperature (°C)' }, y: { min: 0, max: 35, step: 5, label: 'thermistor (kΩ)', c: BLUE }, y2: { min: 90, max: 160, step: 10, label: 'RTD (Ω)', c: ORANGE }, legend: 'tc', series: [{ name: 'thermistor', c: BLUE, f: (T) => M.ntc(T) / 1000 }, { name: 'RTD', c: ORANGE, right: true, f: (T) => M.rtd(T) }, { kind: 'dot', c: BLUE, pts: [[v.Tc, M.ntc(v.Tc) / 1000]] }] }), cap: (v) => `At ${v.Tc} °C: thermistor ${(M.ntc(v.Tc) / 1000).toFixed(1)} kΩ, RTD ${M.rtd(v.Tc).toFixed(1)} Ω.` }],
  ], [
    ['h', 'Blackbody radiation'],
    ['p', 'Everything warm gives off light. At room temperature it is infrared. Near 1000 K things glow red, and around 5000 K white. The total power goes as $T^4$. A **pyrometer** measures the spectrum and fits it to find $T$.'],
    ['ctl', [Tk]],
    ['plot', { h: 460, tag: 'THEORY · each curve scaled to its own peak', spec: (v) => ({ x: { min: 0, max: 10, step: 1, label: 'wavelength (µm)' }, y: { min: 0, max: 1.2, step: 0.2, label: 'relative intensity' }, series: [{ c: RED, from: 0.1, f: (l) => planck(l, v.T) / planck(wien(v.T), v.T) }], vlines: [{ x: 0.4, t: '' }, { x: 0.7, t: 'visible', at: 0.93 }] }), cap: (v) => `At ${v.T} K the peak is at ${wien(v.T).toFixed(2)} µm${wien(v.T) > 0.7 ? ', in the infrared' : wien(v.T) < 0.4 ? ', in the ultraviolet' : ', in visible light'}.` }],
    ['p', 'You can point it at molten steel from a safe distance. It is also how we know the temperature of the sun.'],
    ['note', 'fix', 'The lecture says 5000 K for the surface of the sun. The accepted value is about 5800 K.'],
  ]] },
  { title: 'Flow', what: 'Pitot, rotameter, Venturi, hot wire, schlieren, PIV', pages: [[
    ['table', { head: ['Sensor', 'Measures', 'How'], w: [1.6, 1.2, 3], rows: [['Pitot-static probe', 'speed, m/s', 'Bernoulli: one hole faces the flow, one lies along it'], ['Rotameter', 'flow rate, m³/s', 'drag lifts a bead in a tube that gets wider'], ['Venturi tube', 'flow rate, m³/s', 'air speeds up in a narrow neck; pressure difference'], ['Hot-wire anemometer', 'speed, m/s', 'air cools a hot wire, so its resistance falls'], ['Schlieren', 'a picture', 'density changes bend light: shows shock waves'], ['PIV', 'the flow field', 'two pictures of tiny particles in a laser sheet']] }],
    ['eq', 'u = \\sqrt{\\frac{2\\,(p_1 - p_2)}{\\rho}}', '', 'Pitot-static probe'],
    ['note', 'exam', 'Speed is distance per time: Pitot and hot wire. Flow rate is **volume** per time: rotameter and Venturi.'],
  ], [
    ['fig', { ...F.flowMeters, cap: 'Three that you did not use in this course.' }],
    ['p', '**Hot wire:** accurate and much smaller than a Pitot probe. It is popular in wind tunnels, and aerospace students meet it in a later lab.'],
    ['p', '**Schlieren:** a set of concave mirrors makes changes in density visible. It is the same effect as the shimmer over a hot road, and it shows the shock waves of hypersonic flow.'],
    ['p', '**PIV** (particle image velocimetry): add small particles, light them with a sheet of laser light, and take two pictures a short time Δt apart. A computer finds how far each particle moved:'],
    ['eq', '\\vec{u} = \\frac{\\Delta\\vec{x}}{\\Delta t}'],
    ['p', 'It assumes that the particles move with the fluid. You get an arrow at every point instead of one speed at one place.'],
  ]] },
  { title: 'Distance, position and rotation', what: 'LIDAR, ultrasound, GPS, encoder, gyroscope', pages: [[
    ['table', { head: ['Sensor', 'How'], w: [1.4, 3.2], rows: [['LIDAR', 'an infrared laser pulse goes out and back: $d = c\\,\\Delta t/2$. Lab A8, terrain maps, self-driving cars'], ['Ultrasonic range finder', 'the same with a chirp of sound, about 40 kHz, too high to hear: use the speed of **sound**'], ['GPS', 'more than 24 satellites send position and time; your phone only listens']] }],
    ['fig', { ...F.gpsFig, cap: 'Three circles on a flat map meet at one point.' }],
    ['note', 'why', 'Three spheres already cut the possible places down to two, and one of those is far from the Earth’s surface. The fourth satellite is needed mostly because your phone’s clock is not exact.'],
  ], [
    ['fig', { ...F.attitude, cap: 'A gyroscope, a tachometer and an ultrasonic range finder.' }],
    ['table', { head: ['Sensor', 'Measures', 'How'], w: [1.4, 1.1, 2.6], rows: [['Potentiometer', 'angle', 'a wiper on a resistive arc, a variable voltage divider'], ['Quadrature encoder', 'angle', 'two sensors count pulses; the order gives the direction. Lab A10'], ['Tachometer', 'angular speed', 'one light or magnet pulse per turn: rad/s or rpm. AME Lab II'], ['Gyroscope', 'attitude', 'a spinning wheel keeps its direction; the craft turns around it'], ['MEMS accelerometer', 'acceleration', 'tiny silicon mass on springs; capacitance changes. Lab A11'], ['AHRS', 'attitude, heading', 'the unit in an airliner: GPS, MEMS and sometimes a ring laser gyroscope together']] }],
    ['p', 'A quadrature encoder can be magnetic, as in lab A10, or optical with a slotted wheel, which is more common.'],
  ]] },
  { title: 'Semiconductors and suppliers', what: 'Diode, LED, transistor, photocell; where to buy', pages: [[
    ['table', { head: ['Device', 'What to know'], w: [1.2, 3.2], rows: [['Diode', 'current one way only; **non-ohmic**, it does not follow Ohm’s law'], ['LED', 'a diode that gives light; it only works the right way round'], ['Transistor', 'three terminals; current from drain to source only if there is a voltage on the gate; used in **amplifiers** and **logic circuits**'], ['Integrated circuit', 'millions or billions of transistors on one piece of silicon'], ['CdS photocell', 'cadmium sulfide conducts in the light and hardly at all in the dark; lab A2, in a voltage divider']] }],
    ['p', 'In lab A9 one transistor let the weak PWM signal of the Arduino switch the large heater current on and off.'],
    ['ctl', [kn]],
    ['fig', { ...potFig, cap: 'The potentiometer once more. The output is a share of the supply voltage.' }],
  ], [
    ['fig', { ...F.encoderPair, cap: 'Quadrature: signal B is a quarter cycle away from A. Which one rises first gives the direction.' }],
    ['h', 'Where to buy parts for senior design'],
    ['table', { head: ['Supplier', 'Good for'], w: [1.5, 2.6], rows: [['Jameco, Mouser', 'electronics in general'], ['Digi-Key', 'sensors, resistors, LEDs, everything generic'], ['SparkFun', 'sensors with tutorials for the Arduino'], ['Omega', 'industrial sensors, for factories and assembly lines'], ['Honeywell', 'sensors for aircraft and cars']] }],
    ['note', 'key', 'For each sensor know its **name**, **what it measures** and **how**. Then know what limits it: range, sensitivity, contact or not.'],
  ]] },
]);

// ---------- Lecture 28
const DECK = [['What does the time constant tell you?', 'The time to get 63% of the way to the new steady value.'], ['How many values lie within 2σ?', '95%.'], ['Slope on a log-log plot?', 'The exponent of the power law.'], ['Best load for the most power?', '$R_L = R_S$: impedance matching.']];
const Nm = sl('N', 'Samples', 100, 100000, 100, 10000, (v) => v.toLocaleString('en-US'));
const c28 = chapter(28, { label: 'Final Exam', part: 'review', title: 'Final Exam Information', lab: 'The written final exam',
  about: ['The last lecture tells you what to bring to the written final and what to study for it.', 'This chapter keeps that list and points each topic to the lecture where it is explained, with a formula sheet to check your notes against.'],
  learn: ['Rules: what you may and may not bring.', 'The topics on the exam.', 'The formulas and numbers behind them.', 'Practice questions with answers.'],
  idea: 'Work through the solutions to homework 2 and 3, learn the sensors, and write your own notes by hand.' },
{ build: S.cardsScene, caption: 'Flash cards for the final', instruct: 'Tap the card to turn it over.', controls: [], body: ['Twelve cards on the topics that the lecture names. Say the answer out loud before you turn the card.', 'Mark each one as known or not. The ones you missed come round again.'],
  eq: { tex: '\\tau,\\ \\zeta,\\ \\omega_n,\\ \\sigma,\\ z,\\ P(A\\cup B)', say: 'symbols you should be able to explain' }, words: [['word bank', 'A list of terms given to you in the exam.'], ['blue book', 'The booklet you write your answers in.']],
  predict: { q: 'Which of these may you bring to the exam?', options: ['a laptop with your notes', 'notes in your own handwriting', 'printed lecture slides'], answer: 1, why: 'Your own handwriting only. It may be on paper, or printed from a tablet on which you wrote it. Solutions to homework 2 and 3 count as notes too.' },
  challenge: { text: 'Get through all twelve cards.' }, notes: ['The cards are made from the lectures.', 'They are not questions from a real exam.'], actions: [{ label: 'Turn over', do: (f) => f.flip() }, { label: 'I knew it', do: (f) => f.mark(1) }, { label: 'Again later', do: (f) => f.mark(0) }],
  tour: [{ say: 'Read the question and answer out loud.', dur: 3.6, cam: [0, 2.6, 0, 0, 0.14, 9.5], do: (f) => f.reset() }, { say: 'Then turn the card over.', dur: 3.4, do: (f) => f.flip() }, { say: 'Known cards go to the green pile.', dur: 3, cam: [0, 2.4, 0, 0, 0.18, 11.5], do: (f) => f.mark(1) }] }, [
  { title: 'Rules and topics', what: 'What to bring, what is covered', pages: [[
    ['table', { cap: 'As announced in the lecture.', head: ['', ''], w: [1, 3], rows: [['When', 'Thursday, December 17, 2026, 8 to 10 a.m.'], ['Where', '102 DeBartolo Hall, all lab sections together'], ['Format', 'written, open note']] }],
    ['h', 'Bring'],
    ['check', ['notes in **your own handwriting**, on paper or printed from your tablet', 'solutions to homework 2 and 3', 'a calculator, such as a TI-89 or TI-84', 'a pen or pencil']],
    ['h', 'Not allowed'],
    ['list', ['a laptop, smart glasses, or anything with AI on it', 'notes that are not in your handwriting']],
    ['h', 'You are given'],
    ['list', ['an equation sheet', 'a word bank for definitions and sensors', 'a Gaussian z-table', 'a blue book. Draw boxes around your answers.']],
    ['note', 'tip', 'Half of the equation sheet and the word bank is not needed at all. Do not count on them to tell you what to study.'],
  ], [
    ['table', { cap: 'What is covered. The numbers are chapters of this notebook.', head: ['Topic', 'Know', 'See'], w: [1.7, 2.7, 0.8], rows: [['Sensors', 'names, what they measure, how', '27'], ['Definitions', 'sensitivity, range, transducer, PDF, CDF, transistor', '4, 13, 24'], ['1st order response', 'time constant, 63%', '17'], ['2nd order response', '$\\omega_n$, ζ, λ from a plot', '18'], ['Ethics', 'three reasons, Grubbs’ test', '26'], ['AC waveforms', 'period, frequency, amplitude, phase', '7, 8'], ['DC circuits, power', '$IV$, $I^2R$, $V^2/R$ of **one** part', '2, 3, 9'], ['Calibration', 'slope, offset, using the fit', '4, 5'], ['Power laws', 'log-log, slope is the exponent', '11'], ['Digital data', '$f_s$, $N$, bytes, Nyquist', '15, 16'], ['Discrete probability', 'and, or, reliability', '20 to 22'], ['Binomial, Poisson', 'exactly ν of $N$; $\\sqrt{P/N}$', '23'], ['Gaussian', 'sketch, shade, $z$, 68/95/99.7', '24, 25']] }],
  ]] },
  { title: 'Formula sheet', what: 'The key equations of the course', pages: [[
    ['h', 'Circuits and power'],
    ['eq2', ['V = I R'], ['P = I V = I^{2}R = \\frac{V^{2}}{R}'], 'use the voltage across that one part'],
    ['eq2', ['I = \\frac{V_{OC}}{R_S + R_L}'], ['V_{RMS} = \\frac{V_{peak}}{\\sqrt{2}}']],
    ['h', 'Fluids and calibration'],
    ['eq2', ['\\Delta p = \\rho g\\,\\Delta h'], ['u = \\sqrt{\\frac{2\\,\\Delta p}{\\rho}}']],
    ['h', 'Transients'],
    ['eq2', ['y = y_\\infty\\left(1 - e^{-t/\\tau}\\right)'], ['\\theta = \\theta_0\\,e^{-\\lambda t}\\cos\\omega_d t']],
    ['eq2', ['\\lambda = \\frac{\\ln(\\theta_1/\\theta_2)}{t_2 - t_1} = \\zeta\\omega_n'], ['\\omega_d = \\frac{2\\pi}{T} = \\omega_n\\sqrt{1-\\zeta^{2}}']],
    ['h', 'Digital data'],
    ['eq2', ['f_s = \\frac{1}{\\Delta t} = \\frac{N-1}{t_{max}}'], ['f_{max} = \\frac{f_s}{2}']],
  ], [
    ['h', 'Power laws'],
    ['eq', 'y = k x^{n} \\;\\Rightarrow\\; \\log y = \\log k + n\\log x'],
    ['h', 'Probability'],
    ['eq', 'P(A\\cup B) = P(A)+P(B)-P(A\\cap B)'],
    ['eq', 'P(\\nu) = \\frac{N!}{(N-\\nu)!\\,\\nu!}\\,p^{\\nu}(1-p)^{N-\\nu}'],
    ['eq2', ['P(A\\cap B) = P(A)\\,P(B\\mid A)'], ['u_P = \\sqrt{\\frac{P}{N}}']],
    ['eq2', ['z = \\frac{y-\\bar{x}}{\\sigma}'], ['\\frac{|x-\\bar{x}|}{\\sigma} > t(n,\\alpha)']],
    ['h', 'Numbers to know'],
    ['table', { head: ['Number', 'Where'], w: [1.4, 2.6], rows: [['63%', 'after one time constant'], ['68, 95, 99.7%', 'within 1, 2, 3σ'], ['0.707', 'RMS over peak, and the cutoff of a filter'], ['−2', 'log-log slope of light against distance'], ['4 and 8 bytes', 'float and double']] }],
  ]] },
  { title: 'Practice', what: 'Five questions with worked answers', pages: [[
    ['p', 'These were written for this notebook. They are not from the exam.'],
    ['h', '1. Memory'],
    ['p', 'You record 3 sensors at 1000 Hz for 60 s as doubles. How much memory?'],
    ['p', '$N$ = 60 × 1000 + 1 = 60,001 samples each. Times 3 sensors, times 8 bytes: 1,440,024 bytes, or about **1.44 MB**.'],
    ['ctl', [Nm]],
    ['table', { head: ['One signal', 'float', 'double'], w: [1.4, 1, 1], rows: (v) => [[`${v.N.toLocaleString('en-US')} samples`, (v.N * 4 / 1000).toLocaleString('en-US') + ' kB', (v.N * 8 / 1000).toLocaleString('en-US') + ' kB']] }],
    ['h', '2. Power in one part'],
    ['p', 'A 100 Ω and a 200 Ω resistor are in series on 12 V. How much power goes into the 200 Ω one?'],
    ['p', '$I$ = 12/300 = 0.040 A. $P = I^2R$ = 0.040² × 200 = **0.32 W**. Do not put 12 V into $V^2/R$: this resistor only sees 8 V.'],
    ['fig', { ...F.twoInSeries, cap: 'The larger resistor takes the larger share of the voltage.' }],
  ], [
    ['h', '3. Time constant'],
    ['p', 'A plate goes from 20 °C toward 60 °C. It reaches 45.3 °C after 90 s. What is τ?'],
    ['p', '20 + 0.632 × 40 = 45.3, so that is the 63% point and **τ = 90 s**.'],
    ['h', '4. Reliability'],
    ['p', 'Two pumps in parallel each work with probability 0.95. They feed one valve that works with 0.98. Does water flow?'],
    ['p', 'Pumps: 1 − 0.05² = 0.9975. And the valve: 0.9975 × 0.98 = **0.978**.'],
    ['h', '5. Gaussian'],
    ['p', 'Resistors have a mean of 1000 Ω and σ = 20 Ω. What fraction lies between 960 and 1040 Ω?'],
    ['p', 'Sketch it, shade the middle. $z$ = ±2, so **95%**.'],
    ['fig', { ...F.bell({ m: 1000, s: 20, lo: 928, hi: 1072, areas: [[960, 1040, SH]], ticks: [[960, '960', true], [1000, '1000'], [1040, '1040', true]], text: [[1000, 0.4, '95%']] }, 300), cap: 'Resistance in Ω.' }],
    ['note', 'exam', 'The lecture’s advice: work through homework 2 and 3 again, watch the sensor round-up, and know every sensor. If you kept up all semester, it should not be too bad.'],
    ['note', 'key', 'Handwritten notes, calculator, pencil. Sketch and shade every Gaussian. Box your answers.'],
  ]] },
]);
export default [c24, c25, c26, c27, c28];
void noise; void SOFT; void INK; void GREEN; void DECK; void nd;
