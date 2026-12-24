// Sets the notebook's pages in type on canvases, and remembers where every tappable thing was printed.
import { set as setMath } from './math.js';
import { rich, hand } from './rich.js';
export const PW = 1400, PH = 1820;
export const SHARP = 1.5; // canvas pixels per page unit
const INK = '#1c2436', SOFT = '#55565e', RED = '#a83a24', RULE = '#cfc7b6';
const S = '"Source Serif 4", Georgia, serif';

export function newPage() {
  const c = document.createElement('canvas'); c.width = PW * SHARP; c.height = PH * SHARP;
  const x = c.getContext('2d'); x.scale(SHARP, SHARP); x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, PW, PH);
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(120,105,80,${r() * 0.05})`; x.fillRect(r() * PW, r() * PH, 1 + r() * 3, 1); }
  return { c, x, hits: [] };
}
const font = (size, { it, w = 400 } = {}) => `${it ? 'italic ' : ''}${w} ${size}px ${S}`;

/** Inline maths: E_k, v^2, x_{max}. Letters in italics, everything else upright. */
export function maths(x, str, X, Y, size, color = INK, measure = false) { x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const m = setMath(x, str, size); if (!measure) { x.fillStyle = color; m.draw(X, Y); } return m.w; }
export function wrap(x, text, w) {
  const out = []; let line = '';
  for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (x.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; }
  if (line) out.push(line); return out;
}
function para(p, text, X, Y, w, size, o = {}) {
  const { x } = p; if (text.includes('$')) return rich(x, text, X, Y, w, size, { lead: 1.38, ...o }); x.font = font(size, o); x.fillStyle = o.color ?? INK; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  for (const l of wrap(x, text, w)) { x.fillText(l, X, Y); Y += size * (o.lead ?? 1.38); }
  return Y;
}
export function kicker(p, t, X, Y, align = 'left') { const { x } = p; x.font = `700 25px ${S}`; x.fillStyle = RED; x.letterSpacing = '5px'; x.textAlign = align; x.fillText(t.toUpperCase(), X, Y); x.letterSpacing = '0px'; x.textAlign = 'left'; }
function folio(p, n, right) { const { x } = p; x.font = font(28); x.fillStyle = SOFT; x.textAlign = right ? 'right' : 'left'; x.fillText(String(n), right ? PW - 90 : 90, PH - 62); x.textAlign = 'left'; }
function box(x, X, Y, s, ticked) {
  x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(X, Y + 1); x.lineTo(X + s, Y - 1); x.lineTo(X + s - 1, Y + s); x.lineTo(X + 1, Y + s - 1); x.closePath(); x.stroke();
  if (ticked) { x.strokeStyle = '#1f4fb4'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(X + 5, Y + s * 0.5); x.lineTo(X + s * 0.42, Y + s - 5); x.lineTo(X + s + 9, Y - 11); x.stroke(); }
}
export function stamp(x, cx, cy, r, word) {
  x.save(); x.translate(cx, cy); x.rotate(-0.2); x.strokeStyle = x.fillStyle = 'rgba(168,42,36,.82)'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, r - 15, 0, 7); x.stroke();
  x.textAlign = 'center'; x.font = `800 ${r * 0.42}px ${S}`; x.fillText(word, 0, r * 0.14); x.font = `700 ${r * 0.17}px ${S}`; x.fillText('DONE BY HAND', 0, r * 0.44); x.fillText('★ ★ ★', 0, -r * 0.4); x.restore();
}

export const FLAP = { x: 130, w: 1080, h: 280 }; // y is decided by the text above it

export function lessonLeft(L, n, st) {
  let f = 1, p; do { p = leftAt(L, n, st, f); f -= 0.03; } while (p.over && f > 0.7); return p; // shrink the type until the flap has room
}
function leftAt(L, n, st, f) {
  const p = newPage(), { x } = p, M = 150, W = PW - 300;
  kicker(p, L.kicker ?? `Lesson ${n}`, M, 140);
  x.font = font(88, { it: true, w: 560 }); while (x.measureText(L.title).width > W + 60) x.font = font(parseInt(x.font.match(/(\d+)px/)[1]) - 2, { it: true, w: 560 });
  x.fillStyle = INK; x.fillText(L.title, M - 4, 236);
  let y = 236 + 70 * f; for (const t of L.body) y = para(p, t, M, y, W, 43 * f, { lead: 1.33 }) + 10 * f;
  y -= 6 * f; x.strokeStyle = RULE; x.lineWidth = 2; const eqH = 150 * f; x.fillStyle = 'rgba(214,202,172,.18)'; x.fillRect(M - 10, y, W + 20, eqH); x.strokeRect(M - 10, y, W + 20, eqH);
  { let q = 56 * f, m = setMath(x, L.eq.tex, q); const k = Math.min(1, (W - 40) / m.w, 98 * f / (m.a + m.d)); m = setMath(x, L.eq.tex, q *= k); x.fillStyle = INK; m.draw(M + (W - m.w) / 2, y + 8 * f + (98 * f - m.a - m.d) / 2 + m.a); } { let q = 29 * f; x.font = font(q, { it: true }); while (x.measureText(L.eq.say).width > W - 40) x.font = font((q -= 1), { it: true }); x.fillStyle = SOFT; x.fillText(L.eq.say, M + (W - x.measureText(L.eq.say).width) / 2, y + 134 * f); } y += eqH + 54 * f;
  kicker(p, 'Words', M, y); y += 45 * f;
  for (const [t, d] of L.words) { if (d.includes('$')) { y = rich(x, `**${t}** ${d}`, M, y, W, 36 * f, { lead: 1.25 }); continue; } x.font = font(36 * f, { w: 700 }); x.fillStyle = INK; x.fillText(t, M, y); const tw = x.measureText(t).width + 14; x.font = font(36 * f); const ls = wrap(x, d, W - tw); x.fillText(ls[0], M + tw, y); y += 45 * f; if (ls.length > 1) for (const l of wrap(x, d.slice(ls[0].length + 1), W - 40)) { x.fillText(l, M + 40, y); y += 45 * f; } }
  y += 22 * f; kicker(p, 'Predict', M, y); y += 54 * f; y = para(p, L.predict.q, M, y, W, 42 * f, { w: 600, lead: 1.25 }) + 8 * f;
  L.predict.options.forEach((o, i) => { box(x, M + 6, y - 31 * f, 35 * f, st.pick === i); x.font = font(40 * f); x.fillStyle = INK; x.fillText(o, M + 70, y); p.hits.push({ x: M - 20, y: y - 46 * f, w: W, h: 61 * f, act: 'pick', i }); y += 61 * f; });
  const limit = PH - 566; p.over = y - 20 * f > limit; const fy = Math.min(Math.max(y - 10, 1180), limit); p.flapY = fy;
  // what waits under the flap
  x.fillStyle = 'rgba(232,219,184,.55)'; x.fillRect(FLAP.x, fy, FLAP.w, FLAP.h); x.strokeStyle = RULE; x.strokeRect(FLAP.x, fy, FLAP.w, FLAP.h);
  if (st.pick !== undefined) { const ok = st.pick === L.predict.answer; kicker(p, ok ? 'You called it' : 'Not this time', FLAP.x + 34, fy + 46); let q = 36; const why = L.predict.why, tall = () => (why.includes('$') ? rich(x, why, 0, 0, FLAP.w - 68, q, { dry: true, lead: 1.3 }) : wrap(x, why, FLAP.w - 68).length * q * 1.3); do { x.font = font(q); q -= 1; } while (tall() > FLAP.h - 84); para(p, L.predict.why, FLAP.x + 34, fy + 90, FLAP.w - 68, q, { lead: 1.3 }); }
  p.hits.push({ x: FLAP.x, y: fy, w: FLAP.w, h: FLAP.h, act: 'flap' });
  const cy = fy + FLAP.h + 62; kicker(p, 'Challenge', M, cy); para(p, L.challenge.text, M, cy + 46, W - 270, 36, { it: true, lead: 1.25 });
  x.setLineDash([7, 9]); x.strokeStyle = RULE; x.lineWidth = 3; x.beginPath(); x.arc(PW - 230, cy + 46, 88, 0, 7); x.stroke(); x.setLineDash([]);
  if (st.stamp) stamp(x, PW - 230, cy + 46, 94, 'PROVED');
  folio(p, n * 2 + 2, false); return p;
}
export function flapFront(picked) {
  const c = document.createElement('canvas'); c.width = FLAP.w; c.height = FLAP.h; const x = c.getContext('2d');
  x.fillStyle = '#eee3c4'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#b9aa84'; x.lineWidth = 3; x.strokeRect(14, 14, c.width - 28, c.height - 28);
  const p = { x }; kicker(p, 'Why?', 48, 84); x.font = font(54, { w: 650 }); x.fillStyle = INK; x.fillText(picked ? 'Lift the flap' : 'Make your prediction first', 46, 158);
  x.font = font(36, { it: true }); x.fillStyle = SOFT; x.fillText(picked ? 'Try the figure, then check your answer.' : 'Then this flap will open.', 48, 216);
  x.font = '600 50px Caveat'; x.fillStyle = INK; x.fillText('lift here', 820, 214); x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(950, 222); x.lineTo(1002, 262); x.moveTo(984, 263); x.lineTo(1003, 263); x.lineTo(1000, 244); x.stroke();
  return c;
}
export function lessonRight(L, n, vals) {
  const p = newPage(), { x } = p;
  x.font = font(26); x.fillStyle = SOFT; x.textAlign = 'right'; x.fillText(L.title, PW - 90, 84); x.textAlign = 'left'; x.strokeStyle = RULE; x.lineWidth = 2; x.beginPath(); x.moveTo(90, 104); x.lineTo(PW - 90, 104); x.stroke();
  let y = (L.controls?.length ?? 0) > 2 ? 1392 : 1470; x.font = font(32, { it: true }); x.fillStyle = SOFT; x.fillText((L.figNo ? L.figNo + '  ' : `Fig. ${n}  `) + L.caption, 110, y); y += 56;
  y = para(p, L.instruct, 110, y, PW - 220, 43, { it: true, w: 560 }) + 16;
  const cs = L.controls ?? [], cw = (PW - 220) / Math.max(1, Math.min(cs.length, 2));
  let from = 0; cs.forEach((c, i) => {
    const X = Math.max(110 + (i % 2) * cw, i % 2 ? from + 30 : 0), Y = y + 28 + Math.floor(i / 2) * 84; x.font = font(38, { w: 600 }); x.fillStyle = INK; x.fillText(c.label, X, Y); let cx = X + x.measureText(c.label).width + 26;
    if (c.type === 'choice') c.options.forEach((o, k) => { const sel = vals[c.id] === k; x.font = font(38, { w: sel ? 700 : 400 }); const w = x.measureText(o).width; x.fillStyle = sel ? INK : SOFT; x.fillText(o, cx + 14, Y); if (sel) { x.strokeStyle = RED; x.lineWidth = 3.5; x.beginPath(); x.ellipse(cx + 14 + w / 2, Y - 12, w / 2 + 19, 31, -0.04, 0.2, 6.6); x.stroke(); } p.hits.push({ x: cx - 8, y: Y - 56, w: w + 44, h: 78, act: 'set', id: c.id, v: k }); cx += w + 54; from = cx; });
    else { const txt = `${c.fmt ? c.fmt(vals[c.id]) : vals[c.id]}`; const x1 = 110 + (i % 2 + 1) * cw - 40 - 150, f = (vals[c.id] - c.min) / (c.max - c.min); x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, Y - 12); x.lineTo(x1, Y - 11); x.stroke(); for (let k = 0; k <= 10; k++) { const q = cx + (x1 - cx) * k / 10; x.lineWidth = 1.5; x.beginPath(); x.moveTo(q, Y - 12); x.lineTo(q, Y - (k % 5 ? 20 : 27)); x.stroke(); }
      x.fillStyle = RED; x.beginPath(); x.arc(cx + (x1 - cx) * f, Y - 12, 17, 0, 7); x.fill(); x.fillStyle = INK; hand(x, txt, x1 + 28, Y, 48); p.hits.push({ x: cx - 30, y: Y - 60, w: x1 - cx + 60, h: 90, act: 'slide', id: c.id, x0: cx, x1, c }); }
  });
  folio(p, n * 2 + 3, true); return p;
}
export function titlePage(B) {
  const p = newPage(), { x } = p; kicker(p, B.kicker, PW / 2, 400, 'center'); x.textAlign = 'center'; x.font = font(B.title.length > 16 ? 112 : 136, { it: true, w: 560 }); x.fillStyle = INK; x.fillText(B.title, PW / 2, 550);
  x.font = font(42, { it: true }); x.fillStyle = SOFT; let y = 636; for (const l of wrap(x, B.sub, 860)) { x.fillText(l, PW / 2, y); y += 56; }
  x.textAlign = 'left'; x.save(); x.translate(PW / 2 - 260, 740); x.fillStyle = '#f3e9d0'; x.fillRect(0, 0, 520, 400); x.strokeStyle = '#8a7f68'; x.lineWidth = 3; x.strokeRect(0, 0, 520, 400); B.plate(x); x.restore();
  kicker(p, 'How to use this notebook', 300, 1290); y = 1350; for (const t of B.how ?? ['Tick a prediction before you touch anything.', 'Watch the drawing stand up off the page.', 'Drag it, tap it, change it. The jars keep count.', 'Lift the flap to see why.', 'Meet the challenge to earn the stamp.']) y = para(p, t, 300, y, 900, 40, { it: true }) + 4;
  return p;
}
export function contents(B, state) {
  const p = newPage(), { x } = p; x.font = font(92, { it: true, w: 560 }); x.fillStyle = INK; x.fillText('Contents', 150, 250); let y = 380;
  const row = (n, t, pg, spread, done) => { x.font = font(30, { w: 700 }); x.fillStyle = RED; x.fillText(n, 150, y); x.font = font(48); x.fillStyle = INK; x.fillText(t, 215, y); const a = 235 + x.measureText(t).width; x.font = font(40); x.textAlign = 'right'; x.fillText(pg, 1180, y); x.textAlign = 'left'; x.fillStyle = RULE; for (let q = a; q < 1100; q += 16) x.fillRect(q, y - 4, 4, 4); if (done) stamp(x, 1255, y - 16, 34, '✓'); p.hits.push({ x: 130, y: y - 58, w: 1140, h: 82, act: 'goto', i: spread }); y += 88; };
  if (B.chapters && B.chapters.length > 16) { // a long book: a tighter list, with a little air between its parts
    y = 338; const N = B.lessons.length, list = [...B.chapters.map((c) => [c.code, c.title, c.at, state[c.id]?.stamp, c.part]), ['', 'Quiz', N + 1, false, 'end'], ['', 'Sources', N + 2, false, 'end']], gaps = list.filter((q, i) => i && q[4] !== list[i - 1][4]).length, step = Math.min(86, (PH - 110 - y - gaps * 11) / (list.length - 1)), z = step * 0.78;
    list.forEach(([code, t, i, done, part], k) => { if (k && part !== list[k - 1][4]) y += 11; x.font = font(z * 0.76, { w: 700 }); x.fillStyle = RED; x.textAlign = 'right'; x.fillText(code, 214, y); x.textAlign = 'left'; x.font = font(z); x.fillStyle = INK; x.fillText(t, 240, y); const a = 258 + x.measureText(t).width; x.font = font(z * 0.86); x.textAlign = 'right'; x.fillText(String(i * 2 + 2), 1190, y); x.textAlign = 'left'; x.fillStyle = RULE; for (let q = a; q < 1110; q += 16) x.fillRect(q, y - 4, 4, 4); if (done) stamp(x, 1245, y - 11, 21, '✓'); p.hits.push({ x: 130, y: y - step * 0.72, w: 1140, h: step - 2, act: 'goto', i }); y += step; }); folio(p, 3, true); return p;
  }
  if (B.chapters) { const step = 86; B.chapters.forEach((c) => { x.font = font(33, { w: 700 }); x.fillStyle = RED; x.fillText(c.code, c.code.length > 3 ? 140 : 150, y); x.font = font(45); x.fillStyle = INK; x.fillText(c.title, 262, y); const a = 280 + x.measureText(c.title).width; x.font = font(38); x.textAlign = 'right'; x.fillText(String(c.at * 2 + 2), 1180, y); x.textAlign = 'left'; x.fillStyle = RULE; for (let q = a; q < 1100; q += 16) x.fillRect(q, y - 4, 4, 4); if (state[c.id]?.stamp) stamp(x, 1255, y - 14, 33, '✓'); p.hits.push({ x: 130, y: y - 56, w: 1140, h: step - 4, act: 'goto', i: c.at }); y += step; }); y += 20; const N = B.lessons.length; for (const [t, i] of [['Quiz', N + 1], ['Sources', N + 2]]) { x.font = font(45); x.fillStyle = INK; x.fillText(t, 250, y); x.font = font(38); x.textAlign = 'right'; x.fillText(String(i * 2 + 2), 1180, y); x.textAlign = 'left'; p.hits.push({ x: 130, y: y - 56, w: 1140, h: 80, act: 'goto', i }); y += step; } folio(p, 3, true); return p; }
  B.lessons.forEach((l, i) => row(String(i + 1), l.title, String(i * 2 + 4), i + 1, state[l.id]?.stamp)); y += 26; const N = B.lessons.length; row('', 'Quiz', String(N * 2 + 4), N + 1); row('', 'Sources', String(N * 2 + 6), N + 2);
  y = Math.max(y + 60, 1380); kicker(p, B.legendTitle ?? 'The jars', 150, y); y += 66;
  B.legend.forEach(([name, col], i) => { const X = 150 + (i % 4) * 290, Y = y + Math.floor(i / 4) * 84; x.fillStyle = col; x.fillRect(X, Y - 36, 46, 46); x.strokeStyle = INK; x.lineWidth = 2.5; x.strokeRect(X, Y - 36, 46, 46); x.font = font(32); x.fillStyle = INK; x.fillText(name, X + 60, Y); });
  folio(p, 3, true); return p;
}
export function quiz(B, state, half) {
  const p = newPage(), { x } = p, all = B.quiz, cut = Math.ceil(all.length / 2), qs = half ? all.slice(cut) : all.slice(0, cut), ans = state.quiz ?? {};
  let y = 250; if (!half) { x.font = font(92, { it: true, w: 560 }); x.fillStyle = INK; x.fillText('Quiz', 150, y); y += 110; } else { const n = all.filter((q, i) => ans[i] === q.a).length; kicker(p, `Score ${n} of ${all.length}`, 150, 240); y = 330; }
  qs.forEach((q, k) => { const i = k + (half ? cut : 0); x.font = font(30, { w: 700 }); x.fillStyle = RED; x.fillText(String(i + 1), 110, y); y = para(p, q.q, 150, y, 1080, 41, { w: 600 }) + 8; q.o.forEach((o, j) => { box(x, 160, y - 28, 30, ans[i] === j); x.font = font(38); x.fillStyle = ans[i] === undefined ? INK : j === q.a ? '#1c7a3c' : INK; x.fillText(o + (ans[i] !== undefined && j === q.a ? '  ✓' : ''), 212, y); p.hits.push({ x: 130, y: y - 44, w: 1100, h: 56, act: 'quiz', i, j }); y += 56; }); y += 38; });
  folio(p, B.lessons.length * 2 + 4 + (half ? 1 : 0), !!half); return p;
}
export function sources(B, half) {
  const p = newPage(), { x } = p; let y = 250; const list = half ? B.chosen : B.sources;
  x.font = font(half ? 64 : 92, { it: true, w: 560 }); x.fillStyle = INK; x.fillText(half ? 'Chosen for the model' : 'Sources', 150, y); y += 70;
  y = para(p, half ? 'These numbers were picked so the figures read well. They are not measurements.' : 'Numbers taken from somewhere else, with the words they came from. Tap one to open its page.', 150, y, 1080, 35, { it: true, color: SOFT }) + 26;
  for (const s of list) { x.font = font(40, { w: 700 }); x.fillStyle = INK; x.fillText(s.value, 150, y); y += 46; const y0 = y; y = para(p, s.what, 150, y, 1080, 33); if (s.quote) y = para(p, `“${s.quote}”`, 150, y, 1080, 32, { it: true, color: SOFT }); if (s.where) y = para(p, s.where, 150, y, 1080, 28, { color: RED }); if (s.url) p.hits.push({ x: 130, y: y0 - 90, w: 1130, h: y - y0 + 90, act: 'link', url: s.url }); y += 26; }
  folio(p, B.lessons.length * 2 + 6 + (half ? 1 : 0), !!half); return p;
}
