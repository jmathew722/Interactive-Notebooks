import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import * as M from '../src/books/lectures/model.js'; import book from '../src/books/lectures.js'; import { svg } from '../src/engine/math.js';
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`);
test('L2 two loops: 48.4, 0.507 and 48.9 mA, and power balances', () => { const [a, b, c, d] = M.twoLoop(); near(a * 1e3, 48.4, 0.05); near(b * 1e3, 0.507, 0.001); near(c * 1e3, 48.9, 0.05); near(a, d, 1e-12); near(12 * a + 5 * b, a * a * 147 + b * b * 220 + c * c * 100, 1e-9); });
test('L3 LED at 220 ohm takes 15 mA', () => { near((5 - 1.7) / 220 * 1e3, 15, 0.01); near(M.ledDrop().vl, 1.7, 1e-9); });
test('L9 power peaks at RL = RS', () => { const P = (r) => M.source(9, 5, r).P; near(P(5), 4.05, 1e-9); assert.ok(P(5) > P(4.9) && P(5) > P(5.1)); near(M.source(9, 5, 5).eff, 0.5, 1e-12); });
test('L15 aliasing', () => { near(M.alias(9, 10), 1, 1e-12); near(M.alias(3, 40), 3, 1e-12); });
test('L20 cards', () => { near(4 / 52 * 3 / 51, 0.00452, 5e-6); near(1 / 2 + 1 / 13 - 1 / 26, 0.538, 5e-4); near(1 - (5 / 6) ** 3, 0.421, 5e-4); });
test('L21 three arrays, checked by counting all 64 cases', () => { let a = 0, b = 0, c = 0; for (let s = 0; s < 64; s++) { const w = [0, 1, 2, 3, 4, 5].map((i) => s >> i & 1), p = w.reduce((q, v) => q * (v ? 0.9 : 0.1), 1); if (w[0] && w[1] && w[2]) a += p; if ((w[0] && w[1] && w[2]) || (w[3] && w[4] && w[5])) b += p; if ((w[0] || w[3]) && (w[1] || w[4]) && (w[2] || w[5])) c += p; } near(a, 0.729, 1e-9); near(b, 0.927, 5e-4); near(c, 0.970, 5e-4); });
test('L22 series', () => { near(0.9 ** 4, 0.656, 5e-4); near(0.99 ** 0.1, 0.999, 1e-5); });
test('L23 binomial, dice and counting', () => { near(M.binom(5, 2, 1 / 6), 0.161, 5e-4); near(M.binom(10, 5, 1 / 6), 0.0130, 5e-5); near(M.binom(6, 3, 1 / 6), 0.0536, 1e-4); let s = 0; for (let k = 0; k <= 60; k++) s += M.binom(60, k, 0.15); near(s, 1, 1e-12); near(M.dice(2)[7], 1 / 6, 1e-12); near(Math.sqrt(0.15 / 100), 0.0387, 5e-5); });
test('L24 and L25 Gaussian', () => { near(M.erf(0.5), 0.5204998778, 1e-9); near(M.erf(3.2), 0.99999397, 1e-7); near(M.cdf(710, 580, 80), 0.948, 5e-4); near(M.cdf(1.63) - 0.5, 0.448, 5e-4); const out = 2 * M.tail(2.5); near(out, 0.0124, 5e-5); near(out * 1.2e6, 14900, 10); near(2 * M.tail(4), 6.33e-5, 1e-7); near(2 * M.tail(4) * 1.2e6, 76, 0.1); for (const [z, p] of [[1, 0.683], [2, 0.954], [3, 0.997]]) near(1 - 2 * M.tail(z), p, 5e-4); near(1 / (2 * M.tail(5)), 1.744e6, 2e3); near(2 * M.tail(6), 1.973e-9, 1e-11); });
test('L26 Grubbs limits match the t distribution', () => {
  const lg = (x) => { let r = 0; while (x < 12) r -= Math.log(x++); return r + (x - 0.5) * Math.log(x) - x + Math.log(2 * Math.PI) / 2 + 1 / (12 * x) - 1 / (360 * x ** 3); };
  // area above t is found after the substitution t = sqrt(v) tan(a), which makes the range finite
  const upper = (t, v) => { const c = Math.exp(lg((v + 1) / 2) - lg(v / 2)) / Math.sqrt(Math.PI), a0 = Math.atan(t / Math.sqrt(v)), n = 4000, h = (Math.PI / 2 - a0) / n; let s = 0; for (let i = 0; i < n; i++) s += Math.cos(a0 + (i + 0.5) * h) ** (v - 1); return c * s * h; };
  near(upper(2.228, 10), 0.025, 1e-5);
  for (const [n, g] of Object.entries(M.GRUBBS)) { const N = +n; let lo = 0, hi = 200; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; upper(m, N - 2) > 0.05 / N ? lo = m : hi = m; } near((N - 1) / Math.sqrt(N) * Math.sqrt(lo * lo / (N - 2 + lo * lo)), g, 0.0025); }
  const s = M.stats([20.1, 20.4, 19.8, 20.0, 20.3, 19.9, 20.2, 19.7, 20.1, 23.4]); near(s.m, 20.39, 0.005); near(s.s, 1.080, 0.001); near((23.4 - s.m) / s.s, 2.79, 0.005);
});
test('28 lectures in order, each with a cover, an animation, notes, and numbered', () => {
  const ch = book.chapters.filter((c) => c.lessons.some((l) => l.build)); assert.equal(ch.length, 28);
  ch.forEach((c, i) => { assert.ok(c.lessons[0].cover, i + 1); assert.ok(c.lessons[1].build, i + 1); assert.ok(c.lessons.slice(2).length >= 1 && c.lessons.slice(2).every((l) => l.pages.length === 2), i + 1); assert.ok(c.lessons.some((l) => (l.pages ?? []).flat().some((b) => b[0] === 'fig')), `figure in ${i + 1}`); });
});
test('every equation is valid LaTeX', () => {
  let shown = 0, inline = 0; const seen = new Set();
  const walk = (q) => { if (typeof q === 'string') { for (const m of q.matchAll(/\$([^$]+)\$/g)) { svg(m[1]); inline++; } } else if (Array.isArray(q)) { if (q[0] === 'eq') { svg(q[1], true); shown++; q.slice(2).forEach(walk); } else if (q[0] === 'eq2') { for (const e of [q[1], q[2]]) { svg(e[0], true); shown++; } walk(q[3]); } else q.forEach(walk); } else if (q && typeof q === 'object' && !seen.has(q)) { seen.add(q); Object.values(q).forEach(walk); } };
  for (const c of book.chapters) for (const l of c.lessons) { walk(l.pages ?? []); if (l.eq?.tex) svg(l.eq.tex, true); }
  assert.ok(shown > 100, `${shown}`); assert.ok(inline > 200, `${inline}`);
});
test('no email addresses or titles with names', () => { for (const f of readdirSync('src/books/lectures')) { const s = readFileSync('src/books/lectures/' + f, 'utf8'); assert.ok(!/[\w.]+@[\w]+\.(edu|com)/i.test(s), f); assert.ok(!/\b(Prof|Professor|Dr)\.? [A-Z]/.test(s), f); } });
