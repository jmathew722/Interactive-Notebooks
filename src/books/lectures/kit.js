// How a lecture chapter is put together: an opening spread, a 3D figure, then the notes.
export const sl = (id, label, min, max, step, value, fmt) => ({ id, label, type: 'slider', min, max, step, value, fmt });
export const ch = (id, label, options, value = 0) => ({ id, label, type: 'choice', options, value });
export const minus = (s) => String(s).replace('-', '−');
import ame from '../ame.js';
/** The 3D figure of a lab chapter, with its text replaced where the lecture says something else. */
export const labFigure = (code, o) => ({ ...ame.chapters.find((c) => c.code === code).lessons[1], ...o });
const KICK = 'AME 20216  ·  LAB LECTURES  ·  FALL 2026';
/** n: lecture number. o: { label, part, title, read, lab, about, learn, idea }. L: the 3D lesson. notes: [{ title, what, pages }]. */
export function chapter(n, o, L, notes) {
  const id = 'l' + n, c = { id, code: String(n), title: `${o.label} · ${o.title}`, part: o.part }, at = (i) => c.at + 1 + i, pp = (i) => `${at(i) * 2 + 2}–${at(i) * 2 + 3}`;
  const cover = { id: id + '-0', title: o.title, lab: `Lecture ${n}`, cover: true, pages: [[
    ['cover', { kick: KICK, lab: `Lecture ${n}`, title: o.title, facts: [['Course label', o.label], ['In the textbook', o.read ?? 'no chapter given in the lecture'], ['Goes with', o.lab]] }],
    ['h', 'Overview'], ...o.about.map((t) => ['p', t]), ['h', 'What you will learn'], ['list', o.learn],
  ], [
    ['h', 'In this chapter'],
    ['table', { cap: 'Tap a row to go there.', head: ['Section', 'What it covers', 'Pages'], w: [2.2, 3.1, 1], s: 34, goto: at, rows: () => [['**Animation**', L.caption, pp(0)], ...notes.map((q, i) => [`**${q.title}**`, q.what, pp(i + 1)])] }],
    ['note', 'key', o.idea], ['go', 'Start the animation', 'or turn the page'],
  ]] };
  c.lessons = [cover, { ...L, id, title: o.title, kicker: `Lecture ${n}   Animation`, figNo: `Fig. ${n}.`, pages: undefined, chapter: undefined }, ...notes.map((q, i) => ({ id: `${id}-r${i + 1}`, title: q.title, pages: q.pages }))];
  return c;
}
