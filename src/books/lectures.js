// "AME 20216 Lab Lectures": 28 lecture videos, one chapter each, after a course map.
import a from './lectures/c1.js'; import b from './lectures/c2.js'; import c from './lectures/c3.js'; import d from './lectures/c4.js'; import e from './lectures/c5.js'; import f from './lectures/c6.js'; import g from './lectures/c7.js';
import { front, book } from './lectures/front.js';
const list = [...a, ...b, ...c, ...d, ...e, ...f, ...g];
export default { ...book, chapters: [front(list), ...list] };
