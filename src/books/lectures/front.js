// The course map at the front, the closing quiz, sources and chosen values.
const LAB = { l1: 'A1', l2: 'A2, A5', l3: 'A2, A7', l4: 'A3', l5: 'A3', l6: 'A4', l7: 'A4', l8: 'A4', l9: 'A5', l10: 'A5', l11: 'A5', l12: 'A6', l13: 'A7', l14: 'A7', l15: 'A8', l16: 'A8', l17: 'A9', l18: 'A10', l19: 'A11' };
export function front(list) {
  const table = (from, cap) => ['table', { cap, head: ['No.', 'Lecture', 'Lab', 'Page'], w: [0.55, 4.2, 0.8, 0.7], goto: (i) => list[from + i].at, rows: () => list.slice(from, from + 14).map((c) => [c.code, `**${c.title.split(' · ')[0]}** · ${c.title.split(' · ')[1]}`, LAB[c.id] ?? 'exam', String(c.at * 2 + 2)]) }];
  return { id: 'map', code: 'Map', title: 'How the 28 lectures fit together', part: 'map', lessons: [{ id: 'map-1', title: 'Course map', pages: [[
    ['h', 'AME 20216 Lab Lectures, Fall 2026'],
    ['p', 'One chapter for each lecture video, in the order the course follows. Tap a row to go there.'],
    table(0, 'Lectures 1 to 14.'),
  ], [
    table(14, 'Lectures 15 to 28.'),
    ['h', 'What each chapter has'],
    ['list', ['a page that names the lecture and sums it up,', 'an animation you can play with,', 'the notes: every equation, definition, diagram and example,', 'boxes that mark exam hints, and places where a slip in the video is corrected.']],
    ['note', 'tip', 'There was no transcript for a lecture on lab A2. Its circuits are in lectures 2 and 3, and in the lab notebook.'],
  ]] }] };
}
export const book = {
  id: 'ame20216-lectures', title: 'AME 20216 Lab Lectures', sub: 'All 28 lecture videos as chapters you can play with. Fall 2026.', kicker: 'Fall 2026',
  about: 'Interactive notebook of the 28 AME 20216 lab lectures: inclined plane, circuits, calibration, AC signals, filters, solar power, semiconductors, digital sensors, transients, flight control, probability and the final exam.',
  theme: { desk: '#b9b2a6', mat: '#3a3f55', cover: '#5b1f2b', ribbon: '#c99a2e' }, legend: [], shelf: { href: '../', name: 'All notebooks' },
  how: ['The course map lists all 28 lectures. Tap one to go there.', 'Each chapter opens with a summary, then its animation, then the notes.', 'Click a page to read it close up. Red sliders change the plots.', 'Green check: a tip. Look for “Exam note” and “Corrected here”.'],
  plate(x) { x.save(); x.translate(260, 200); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#1c2436'; x.lineWidth = 6; x.fillStyle = '#2f4a3d'; x.beginPath(); x.rect(-200, -140, 400, 240); x.fill(); x.stroke(); x.strokeStyle = '#f4f1e6'; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 90; i++) { const q = -170 + i * 3.78, y = 62 - 150 * Math.exp(-(((q + 0) / 62) ** 2)); i ? x.lineTo(q, y) : x.moveTo(q, y); } x.stroke(); x.beginPath(); x.moveTo(-178, 64); x.lineTo(178, 64); x.stroke(); x.strokeStyle = '#f0b04a'; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(62, -104); x.lineTo(62, 64); x.stroke(); x.setLineDash([]); x.strokeStyle = '#1c2436'; x.lineWidth = 6; x.fillStyle = '#d9a95c'; x.beginPath(); x.rect(-214, 100, 428, 20); x.fill(); x.stroke(); x.restore(); },
  quiz: [
    { q: 'You want a more sensitive manometer. The price is…', o: ['more range', 'less range', 'more weight'], a: 1 },
    { q: 'In a capacitor, the current…', o: ['leads the voltage by 90°', 'lags the voltage by 90°', 'is in phase with it'], a: 0 },
    { q: 'A supply gives the most power to the load when…', o: ['the load is a short circuit', 'the load is very large', 'load and internal resistance are equal'], a: 2 },
    { q: 'You sample at 100 Hz. The fastest signal you can see is…', o: ['50 Hz', '100 Hz', '200 Hz'], a: 0 },
    { q: 'How many bytes are in a double?', o: ['4', '8', '64'], a: 1 },
    { q: 'A pendulum’s peaks are 20° and 10°, one second apart. The decay rate is…', o: ['0.50 per second', '0.69 per second', '2.0 per second'], a: 1 },
    { q: 'Three parts in series, each 0.9. The system works with…', o: ['0.9', '0.729', '0.999'], a: 1 },
    { q: 'You counted 100 trials. For half the error bar you need…', o: ['200 trials', '400 trials', '1000 trials'], a: 1 },
    { q: 'About how many values lie within 2σ of the mean?', o: ['68%', '95%', '99.7%'], a: 1 },
    { q: 'You may discard a data point when…', o: ['it spoils the fit', 'Grubbs’ test shows it is an outlier', 'your partner agrees'], a: 1 }],
  sources: [
    { value: 'The 28 lecture videos, Fall 2026', what: 'All topics, equations and examples, rewritten from the video captions. Diagrams are redrawn. Captions contain errors, so equations and numbers were worked out again.', where: 'AME 20216, University of Notre Dame' },
    { value: 'The lab notebook, “AME 20216 Lab I”', what: 'The 3D equipment and some drawings are shared with it. It has the procedures and expected results.', where: 'the companion notebook' },
    { value: 'Mars: 1.52 times the Earth’s distance from the sun', what: 'Used to correct the power law example.', where: 'standard planetary data' },
    { value: 'Orbital periods of the eight planets', what: 'Plotted in lecture 11.', where: 'standard planetary data' },
    { value: 'Grubbs’ limits, one-sided, α = 5%', what: 'For ten points 2.18, the value in the lecture. The others are calculated from the t distribution.', where: 'calculated, and checked for n = 10 with the lecture' },
    { value: 'Areas under the Gaussian', what: 'Calculated with the error function and checked against the lecture’s numbers.', where: 'calculated' }],
  chosen: [
    { value: 'All plotted “data”', what: 'Made from the equations plus small random scatter, and labeled as simulated. None of it was measured.' },
    { value: 'Lecture 9', what: 'Battery of 9 V with 5 Ω inside.' }, { value: 'Lectures 10 and 11', what: 'Lamp and panel numbers in the example plots.' }, { value: 'Lecture 13', what: 'A gate threshold of 2 V.' },
    { value: 'Lecture 17', what: 'Air at 22 °C, a 30 °C rise and a 10 W heater.' }, { value: 'Lecture 18', what: 'The two peaks of the worked example.' }, { value: 'Lecture 22', what: 'Links that hold 90% of the time, as in the lecture.' }, { value: 'Lecture 26', what: 'The ten temperature readings, and 1 in 100 for each part of the fault tree.' }, { value: 'Lecture 28', what: 'The practice questions and flash cards. They are not from the exam.' }],
};
