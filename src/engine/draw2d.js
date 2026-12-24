// The pen for figures printed on a page: circuit symbols, wiring diagrams, oscilloscope screens and charts.
import { set } from './math.js';
import { line } from './rich.js';
export const INK = '#1c2436', SOFT = '#55565e', RED = '#a83a24', RULE = '#cfc7b6', BLUE = '#1f5fc4', ORANGE = '#d4581a', GREEN = '#0e8f6c', AMBER = '#b57a08', GOLD = '#f0c96a', PALE = '#efe6cf';
const F = '"Source Serif 4", Georgia, serif', T2 = Math.PI * 2;
export class Pen {
  constructor(x) { this.x = x; x.lineCap = x.lineJoin = 'round'; }
  ln(pts, { c = INK, w = 3.5, dash, fill, close } = {}) { const x = this.x; x.save(); x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); if (close) x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash ?? []); x.stroke(); } x.restore(); return this; }
  curve(f, a, b, n = 90, o) { return this.ln(Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n)), o); }
  head(x1, y1, x2, y2, c = INK, s = 17) { const a = Math.atan2(y2 - y1, x2 - x1); return this.ln([[x2, y2], [x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)], [x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)]], { c, w: 2, fill: c, close: true }); }
  arr(x1, y1, x2, y2, o = {}) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, u = (x2 - x1) / L, v = (y2 - y1) / L; this.ln([[x1 + (o.two ? 8 * u : 0), y1 + (o.two ? 8 * v : 0)], [x2 - 8 * u, y2 - 8 * v]], o); this.head(x1, y1, x2, y2, o.c, o.s); if (o.two) this.head(x2, y2, x1, y1, o.c, o.s); return this; }
  box(X, Y, w, h, { c = INK, fill, w: lw = 3.5, r = 0, dash } = {}) { const x = this.x; x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = lw; x.setLineDash(dash ?? []); x.stroke(); } x.restore(); return this; }
  circ(X, Y, r, { c = INK, fill, w = 3.5, a0 = 0, a1 = T2 } = {}) { const x = this.x; x.save(); x.beginPath(); x.arc(X, Y, r, a0, a1); if (fill) { x.fillStyle = fill; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = w; x.stroke(); } x.restore(); return this; }
  /** Text; an equation when it starts with one $; or words mixed with $equations$. */
  txt(t, X, Y, { s = 30, c = INK, al = 'left', b, it, bg } = {}) {
    const x = this.x; x.save(); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; let w, go; const col = c;
    if (/\$[^$]+\$/.test(t)) { const m = line(x, t, s, { it, w: b ? 700 : 400, ff: this.font }); w = m.w; go = (q) => m.draw(q, Y); } else if (t[0] === '$') { const m = set(x, t.slice(1), s); w = m.w; go = (q) => m.draw(q, Y); } else { x.font = `${it ? 'italic ' : ''}${b ? 700 : 400} ${s}px ${this.font ?? F}`; w = x.measureText(t).width; go = (q) => x.fillText(t, q, Y); }
    const q = al === 'center' ? X - w / 2 : al === 'right' ? X - w : X; if (bg) { x.fillStyle = bg; x.fillRect(q - 6, Y - s * 0.86, w + 12, s * 1.2); } x.fillStyle = col; go(q); x.restore(); return w;
  }
  // ---- circuit symbols: each is drawn between two points
  span(x1, y1, x2, y2, body, f) { const L = Math.hypot(x2 - x1, y2 - y1), x = this.x; x.save(); x.translate(x1, y1); x.rotate(Math.atan2(y2 - y1, x2 - x1)); const a = (L - body) / 2; if (a > 0) { this.ln([[0, 0], [a, 0]]); this.ln([[L - a, 0], [L, 0]]); } x.translate(a, 0); f(body); x.restore(); return this; }
  res(x1, y1, x2, y2, o = {}) { return this.span(x1, y1, x2, y2, 84, (b) => { const p = [[0, 0]]; for (let i = 0; i < 6; i++) p.push([b * (i + 0.5) / 6, i % 2 ? 14 : -14]); p.push([b, 0]); this.ln(p); if (o.vary) (Math.abs(y2 - y1) > Math.abs(x2 - x1) ? this.arr(b - 8, 36, 8, -38, { w: 3 }) : this.arr(8, 34, b - 4, -36, { w: 3 })); if (o.light) { this.circ(b / 2, 0, 46, { w: 2.5 }); this.arr(b / 2 - 14, -96, b / 2 - 4, -52, { w: 2.5, s: 13 }); this.arr(b / 2 + 18, -98, b / 2 + 28, -54, { w: 2.5, s: 13 }); } if (o.therm) this.ln([[-4, 30], [14, 30], [b - 8, -34]], { w: 3 }); }); }
  cap(x1, y1, x2, y2) { return this.span(x1, y1, x2, y2, 16, (b) => { this.ln([[0, -30], [0, 30]], { w: 5 }); this.ln([[b, -30], [b, 30]], { w: 5 }); }); }
  /** The long plate (+) is at the first point. */
  batt(x1, y1, x2, y2) { return this.span(x1, y1, x2, y2, 46, (b) => { for (const [q, h] of [[0, 28], [15, 14], [31, 28], [46, 14]]) this.ln([[q, -h], [q, h]], { w: h > 20 ? 4 : 6 }); }); }
  meter(x1, y1, x2, y2, t, fill = '#fff') { return this.span(x1, y1, x2, y2, 68, (b) => { this.circ(b / 2, 0, 34, { fill }); const a = Math.atan2(y2 - y1, x2 - x1); this.x.save(); this.x.translate(b / 2, 0); this.x.rotate(-a); if (t === '~') this.curve((q) => [q, -9 * Math.sin(q / 20 * Math.PI)], -20, 20, 24); else this.txt(t, 0, 12, { s: 36, al: 'center', b: true }); this.x.restore(); }); }
  lamp(x1, y1, x2, y2, on) { return this.span(x1, y1, x2, y2, 68, (b) => { this.circ(b / 2, 0, 34, { fill: on ? '#ffe28a' : '#fff' }); this.ln([[b / 2 - 24, -24], [b / 2 + 24, 24]]); this.ln([[b / 2 - 24, 24], [b / 2 + 24, -24]]); }); }
  led(x1, y1, x2, y2, c = '#d83a2a') { return this.span(x1, y1, x2, y2, 38, (b) => { this.ln([[0, -22], [0, 22], [b, 0]], { fill: c, close: true }); this.ln([[b, -24], [b, 24]], { w: 4.5 }); this.arr(b * 0.55, -28, b * 0.55 + 20, -52, { w: 2.5, s: 12 }); this.arr(b * 0.95, -28, b * 0.95 + 20, -52, { w: 2.5, s: 12 }); }); }
  gnd(X, Y) { this.ln([[X, Y], [X, Y + 16]]); for (const [i, w] of [[0, 26], [1, 16], [2, 7]]) this.ln([[X - w, Y + 16 + i * 10], [X + w, Y + 16 + i * 10]]); return this; }
  dot(X, Y, open) { return this.circ(X, Y, open ? 8 : 6, { fill: open ? '#fff' : INK, w: 3 }); }
  dim(x1, y1, x2, y2, t, o = {}) { this.arr(x1, y1, x2, y2, { two: true, w: 2.5, s: 14, c: o.c ?? INK }); if (t) this.txt(t, (x1 + x2) / 2 + (o.dx ?? 0), (y1 + y2) / 2 + (o.dy ?? 10), { al: 'center', s: o.s ?? 32, bg: o.bg, c: o.c ?? INK }); return this; }
  /** Two or three parts as blocks with named pins and coloured wires. parts: {name:{x,y,w,h?,title,fill,left:[pins],right:[pins]}}, links: [[part.pin, part.pin, colour]] */
  wiring(parts, links, o = {}) {
    const pos = {}, st = o.step ?? 46;
    for (const k in parts) {
      const p = parts[k], n = Math.max(p.left?.length ?? 0, p.right?.length ?? 0), h = p.h ?? n * st + 74; this.box(p.x, p.y, p.w, h, { fill: p.fill ?? PALE, r: 12 }); this.txt(p.title, p.x + p.w / 2, p.y + 42, { al: 'center', b: true, s: p.s ?? 29 });
      for (const side of ['left', 'right']) (p[side] ?? []).forEach((name, i) => { if (!name) return; const X = side === 'left' ? p.x : p.x + p.w, Y = p.y + 84 + i * st; this.circ(X, Y, 8, { fill: '#fff', w: 3 }); this.txt(name, side === 'left' ? X + 20 : X - 20, Y + 9, { s: 27, al: side }); pos[k + '.' + name] = [X, Y, side === 'left' ? -1 : 1]; });
    }
    links.forEach(([a, b, c, off = 0]) => { const p = pos[a], q = pos[b]; if (!p || !q) throw new Error('wiring: no pin ' + (p ? b : a)); const m = (p[0] + q[0]) / 2 + off, k = c === 'white' ? '#9a968c' : c; this.ln([[p[0] + p[2] * 8, p[1]], [m, p[1]], [m, q[1]], [q[0] + q[2] * 8, q[1]]], { c: k, w: 6 }); });
    return this;
  }
  /** An oscilloscope screen. traces: [{f, c}] with t in divisions 0..10 and volts in divisions; cursors in divisions. */
  scope(X, Y, w, h, { traces, cursors = [], notes = [] }) {
    this.box(X, Y, w, h, { fill: '#10151c', r: 10 }); const x = this.x; x.save(); x.beginPath(); x.rect(X + 8, Y + 8, w - 16, h - 16); x.clip(); const dx = w / 10, dy = h / 8;
    for (let i = 1; i < 10; i++) this.ln([[X + i * dx, Y], [X + i * dx, Y + h]], { c: i === 5 ? '#4d5a68' : '#2a333e', w: 2 }); for (let i = 1; i < 8; i++) this.ln([[X, Y + i * dy], [X + w, Y + i * dy]], { c: i === 4 ? '#4d5a68' : '#2a333e', w: 2 });
    for (const t of traces) this.curve((q) => [X + q * dx, Y + h / 2 - t.f(q) * dy], 0, 10, t.n ?? 400, { c: t.c, w: 5 });
    cursors.forEach((q, i) => { this.ln([[X + q * dx, Y], [X + q * dx, Y + h]], { c: '#ff9a4a', w: 3, dash: [12, 9] }); this.txt('ab'[i], X + q * dx + 9, Y + 36, { c: '#ff9a4a', s: 28, b: true }); });
    for (const [t, q, r, c, al] of notes) this.txt(t, X + q * dx, Y + r * dy, { c: c ?? '#e8edf2', s: 27, al }); x.restore(); return this;
  }
}

/** A chart. ax: x,y = {min,max,step,label,f}, optional y2; series: {pts|f,c,kind:'line'|'dot'|'both',dash,mark,name,right} */
export function chart(P, X, Y, W, H, o) {
  const x = P.x, L = 128, R = o.y2 ? 118 : 26, B = 92, T = 26, ix = X + L, iy = Y + T, iw = W - L - R, ih = H - T - B, { x: ax, y: ay, y2 } = o;
  const px = (v) => ix + iw * (v - ax.min) / (ax.max - ax.min), py = (v, a = ay) => iy + ih * (1 - (v - a.min) / (a.max - a.min)), num = (v, a) => (a.f ? a.f(v) : String(+v.toFixed(6)).replace('-', '−'));
  const ticks = (a) => { const r = []; for (let v = Math.ceil(a.min / a.step - 1e-9) * a.step; v <= a.max + a.step * 1e-6; v += a.step) r.push(v); return r; };
  P.box(ix, iy, iw, ih, { fill: '#fff', c: null }); const tk = [];
  for (const v of ticks(ax)) { tk.push([[px(v), iy + ih], [px(v), iy + ih - 11]], [[px(v), iy], [px(v), iy + 11]]); P.txt(num(v, ax), px(v), iy + ih + 36, { s: 27, al: 'center' }); }
  for (const v of ticks(ay)) { tk.push([[ix, py(v)], [ix + 11, py(v)]]); if (!y2) tk.push([[ix + iw, py(v)], [ix + iw - 11, py(v)]]); P.txt(num(v, ay), ix - 14, py(v) + 9, { s: 27, c: ay.c, al: 'right' }); }
  if (y2) for (const v of ticks(y2)) { tk.push([[ix + iw, py(v, y2)], [ix + iw - 11, py(v, y2)]]); P.txt(num(v, y2), ix + iw + 14, py(v, y2) + 9, { s: 27, c: y2.c }); }
  const vert = (t, q, c) => { x.save(); x.translate(q, iy + ih / 2); x.rotate(-Math.PI / 2); P.txt(t, 0, 0, { s: 31, al: 'center', c }); x.restore(); };
  P.txt(ax.label, ix + iw / 2, iy + ih + 78, { s: 31, al: 'center' }); vert(ay.label, X + 30, ay.c ?? INK); if (y2) vert(y2.label, X + W - 8, y2.c ?? INK);
  x.save(); x.beginPath(); x.rect(ix - 12, iy - 12, iw + 24, ih + 24); x.clip();
  for (const v of o.vlines ?? []) { P.ln([[px(v.x), iy], [px(v.x), iy + ih]], { c: v.c ?? INK, w: 2.5, dash: v.solid ? undefined : [3, 8] }); }
  for (const v of o.hlines ?? []) P.ln([[ix, py(v.y)], [ix + iw, py(v.y)]], { c: v.c ?? INK, w: 2.5, dash: [3, 8] });
  for (const s of o.series) {
    const a = s.right ? y2 : ay, pts = (s.f ? Array.from({ length: 241 }, (_, i) => { const v = (s.from ?? ax.min) + ((s.to ?? ax.max) - (s.from ?? ax.min)) * i / 240; return [v, s.f(v)]; }) : s.pts).filter((p) => isFinite(p[1])).map((p) => [px(p[0]), py(p[1], a)]);
    if (s.kind !== 'dot') P.ln(pts, { c: s.c, w: s.w ?? 5, dash: s.dash }); if (s.kind === 'dot' || s.kind === 'both') for (const p of pts) mark(P, p[0], p[1], s);
  }
  x.restore(); P.box(ix, iy, iw, ih, { w: 2.5 }); for (const q of tk) P.ln(q, { w: 2.5 }); if (ay.c) P.ln([[ix, iy], [ix, iy + ih]], { w: 3, c: ay.c }); // a full box with ticks pointing in, as Matlab draws it
  for (const v of o.vlines ?? []) if (v.t) P.txt(v.t, px(v.x) + (v.al === 'right' ? -12 : 12), iy + (v.at ?? 0.5) * ih, { s: 28, al: v.al ?? 'left', bg: 'rgba(255,255,255,.85)' });
  for (const v of o.hlines ?? []) if (v.t) P.txt(v.t, ix + (v.at ?? 0.02) * iw, py(v.y) - 12, { s: 28 });
  for (const n of o.notes ?? []) P.txt(n.t, px(n.x), py(n.y), { s: n.s ?? 29, al: n.al, c: n.c ?? INK, bg: 'rgba(255,255,255,.8)' });
  const leg = o.series.filter((s) => s.name); if (leg.length > (o.solo ? 0 : 1)) {
    const at = o.legend ?? 'tr', lh = 41; let w = 0; x.font = `400 28px ${P.font ?? F}`; for (const s of leg) w = Math.max(w, s.name[0] === '$' ? set(x, s.name.slice(1), 28).w : x.measureText(s.name).width); w += 88; const h = leg.length * lh + 14, lx = at.includes('l') ? ix + 16 : at.includes('c') ? ix + (iw - w) / 2 : ix + iw - w - 12, ly = at.includes('b') ? iy + ih - h - 14 : iy + 12;
    P.box(lx, ly, w, h, { fill: 'rgba(255,255,255,.94)', w: 2 }); leg.forEach((s, i) => { const q = ly + 30 + i * lh; if (s.kind !== 'dot') P.ln([[lx + 12, q - 8], [lx + 60, q - 8]], { c: s.c, w: 5, dash: s.dash }); if (s.kind === 'dot' || s.kind === 'both') mark(P, lx + 36, q - 8, s); P.txt(s.name, lx + 74, q + 2, { s: 28 }); });
  }
}
function mark(P, X, Y, s) { const r = 10; if (s.mark === 'sq') P.box(X - r, Y - r, 2 * r, 2 * r, { fill: s.c, c: '#fff', w: 2.5 }); else if (s.mark === 'tri') P.ln([[X, Y - r - 3], [X + r + 2, Y + r], [X - r - 2, Y + r]], { fill: s.c, c: '#fff', w: 2.5, close: true }); else P.circ(X, Y, r, { fill: s.c, c: '#fff', w: 2.5 }); }

/** The same "random" wobble every time, about ±1. */
export function noise(seed) { let s = (seed * 48271 + 11) % 2147483647; const u = () => (s = (s * 16807) % 2147483647) / 2147483647; u(); u(); return () => (u() + u() + u() + u() - 2) * 0.87; }
/** Least-squares polynomial fit with 95% half-widths, as Matlab's fit() reports them. c[k] multiplies x^k. */
export function polyfit(pts, deg) {
  const n = deg + 1, A = Array.from({ length: n }, () => Array(2 * n).fill(0)), b = Array(n).fill(0); for (const [q, y] of pts) for (let i = 0; i < n; i++) { b[i] += y * q ** i; for (let j = 0; j < n; j++) A[i][j] += q ** (i + j); }
  for (let i = 0; i < n; i++) A[i][n + i] = 1; for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; const d = A[i][i]; for (let j = 0; j < 2 * n; j++) A[i][j] /= d; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[i][j]; } }
  const inv = A.map((r) => r.slice(n)), c = inv.map((r) => r.reduce((q, v, j) => q + v * b[j], 0)), f = (q) => c.reduce((s, v, k) => s + v * q ** k, 0), dof = pts.length - n, s2 = pts.reduce((s, [q, y]) => s + (y - f(q)) ** 2, 0) / Math.max(1, dof);
  const T = { 1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228, 15: 2.131, 20: 2.086, 30: 2.042 }, t = T[dof] ?? (dof > 30 ? 1.98 : dof > 20 ? 2.06 : 2.15); return { c, ci: inv.map((r, i) => t * Math.sqrt(Math.max(0, s2 * r[i]))), f };
}
