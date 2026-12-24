// Solid lab hardware for the 3D scenes, matched to the drawings in parts.js, so a board looks the same on the page and standing up from it.
import * as THREE from 'three';
import { V } from '../../engine/stage.js';
import { INK } from '../../engine/ink.js';
import { vector, words } from '../../engine/lab.js';
import { Pen } from '../../engine/draw2d.js';
import { SANS, WIRE, uno, bread, meter } from './parts.js';

/** A printed surface: draw(P, ...said) works in units, `units` of them across. */
export function face(st, w, h, units, draw, o = {}) {
  return st.card(w, h, (x, W, H, ...a) => { x.scale(W / units, W / units); const P = new Pen(x); P.font = SANS; draw(P, ...a); }, { bg: null, frame: false, res: 260, ...o });
}
/** A jumper wire or tube through points. */
export const lead = (st, pts, c = 'red', r = 0.028, o = {}) => st.tube(pts, r, { color: WIRE[c] ?? c, steps: 40, ...o });
/** A jumper that arches from one hole to another. */
export const hop = (st, a, b, c, up = 0.35, o) => lead(st, [a, a.clone().lerp(b, 0.12).add(V(0, up * 0.8, 0)), a.clone().lerp(b, 0.5).add(V(0, up * 1.15, 0)), b.clone().lerp(a, 0.12).add(V(0, up * 0.8, 0)), b], c, 0.028, o);

const flat = (c) => { c.rotation.x = -Math.PI / 2; return c; };
/** Arduino UNO lying flat, USB end at the back. Returns { g, pin(name) } with pins in the space of g's parent. */
export function uno3d(st, at, k = 0.0078, used = []) {
  const g = new THREE.Group(); g.position.set(...at); st.group.add(g); let p; const W = 216, H = 288, w = W * k, h = H * k, X = (u) => (u + 8 - W / 2) * k, Z = (v) => (v + 26 - H / 2) * k;
  st.box(200 * k, 0.06, 255 * k, { in: g, at: [X(100), 0.04, Z(128)], color: '#13759b' });
  flat(face(st, w, h, W, (P) => { p = uno(P, 8, 26, { s: 1, used }); }, { in: g, at: [0, 0.106, 0], res: 420 })).say();
  const part = (u, v, a, b, t, color) => st.box(a * k, t, b * k, { in: g, at: [X(u + a / 2), 0.1, Z(v + b / 2)], color });
  part(122, -22, 44, 58, 0.3, '#d4d6d9'); part(10, -12, 30, 62, 0.28, '#303135'); part(50, 110, 21, 142, 0.1, '#2b2c2f');
  return { g, pin: (n) => { const [u, v] = p(n); return V(at[0] + (u - W / 2) * k, at[1] + 0.12, at[2] + (v - H / 2) * k); } };
}
/** Breadboard lying flat. Returns { g, hole(col, row) }. */
export function bread3d(st, at, rows = 22, k = 0.0078, o = {}) {
  const W = 214, H = 18 + rows * 10, g = new THREE.Group(); g.position.set(...at); st.group.add(g); let p;
  st.box(W * k, 0.13, H * k, { in: g, color: '#dcdcdc' }); flat(face(st, W * k, H * k, W, (P) => { p = bread(P, 0, 0, { s: 1, rows, ...o }); }, { in: g, at: [0, 0.136, 0], res: 420 })).say();
  return { g, hole: (c, r) => { const [u, v] = p(c, r); return V(at[0] + (u - W / 2) * k, at[1] + 0.14, at[2] + (v - H / 2) * k); } };
}
/** A banded resistor lying between two points. */
export function res3d(st, a, b, bands, r = 0.07, up = 0.16) {
  const A = a.clone().add(V(0, up, 0)), B = b.clone().add(V(0, up, 0)), L = A.distanceTo(B), len = Math.min(L * 0.66, r * 6.4), g = new THREE.Group(); lead(st, [a, A, A.clone().lerp(B, 0.5), B, b], '#9a9a9a', 0.016);
  g.position.copy(A).lerp(B, 0.5); g.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); st.group.add(g); st.cyl(r, r, len, { in: g, centre: true, color: '#dcbf8f' }); bands.forEach((c, i) => st.cyl(r * 1.05, r * 1.05, len * 0.09, { in: g, centre: true, at: [0, len * [0.34, 0.14, -0.06, -0.32][i], 0], color: c, edges: false, hull: false })); return g;
}
/** A round LED standing on two legs, with a light inside. set(on). */
export function led3d(st, a, b, color, off, h = 0.42) {
  const m = a.clone().lerp(b, 0.5); for (const p of [a, b]) st.line([p, V(p.x, p.y + h, p.z)], { width: 1.8, color: '#8f8f8f' }); const c = st.cyl(0.13, 0.13, 0.2, { at: [m.x, m.y + h, m.z], color: off }), t = st.ball(0.13, { at: [m.x, m.y + h + 0.2, m.z], color: off }), l = st.light(color, [m.x, m.y + h + 0.4, m.z + 0.35], 0, 3);
  return { set(on) { for (const q of [c, t]) q.fill.material.color.set(on ? color : off); l.set(on ? 2 : 0); } };
}
/** Handheld multimeter standing up. say(reading). Leads plug in at port(0 to 2). */
export function dmm3d(st, at, w, dial, o = {}) {
  const h = w * 258 / 170, g = new THREE.Group(); g.position.set(...at); g.rotation.x = -0.16; st.group.add(g); st.box(w, h, 0.22, { in: g, color: '#f2871d' }); const c = face(st, w, h, 170, (P, v) => meter(P, 0, 0, v, dial), { in: g, at: [0, h / 2, 0.116], res: 330, ...o });
  return { g, say: (v) => c.say(v), port: (i) => V(at[0] + ([36, 85, 134][i] - 85) / 170 * w, at[1] + h * 0.18, at[2] + 0.16) };
}
/** The pressure sensor from A3, ports facing the reader, pins on top. Returns its two port positions and four pin tops. */
export function gauge3d(st, at, s = 1) {
  const [x, y, z] = at; st.box(0.72 * s, 0.95 * s, 0.3 * s, { at, color: '#77797c' }); for (const q of [-0.45, 0.45]) { const e = st.cyl(0.13 * s, 0.13 * s, 0.12 * s, { at: [x + q * s, y + 0.62 * s, z], centre: true, color: '#77797c' }); e.rotation.x = Math.PI / 2; }
  const port = [0.68, 0.32].map((q) => { const e = st.cyl(0.1 * s, 0.075 * s, 0.24 * s, { at: [x, y + q * s, z + 0.26 * s], centre: true, color: '#2a2b2d' }); e.rotation.x = Math.PI / 2; return V(x, y + q * s, z + 0.36 * s); });
  const pin = [-0.21, -0.07, 0.07, 0.21].map((q) => { st.box(0.035, 0.24 * s, 0.035, { at: [x + q * s, y + 0.95 * s, z], color: '#c9a23c' }); return V(x + q * s, y + 1.17 * s, z); }); return { port, pin };
}
/** A dimension arrow with an italic letter: set(from, to, dx, dy). */
export function dim(st, name, o = {}) {
  const a = vector(st, INK, { w: 0.016 }), b = vector(st, INK, { w: 0.016 }), t = words(st, name, { math: true, size: o.size ?? 0.36, w: o.w ?? 0.6, h: 0.44 });
  return { say: (s) => t.say(s), set(p, q, dx = 0, dy = 0) { const m = p.clone().lerp(q, 0.5), d = q.clone().sub(m); a.set(m, d.x, d.y, d.z); b.set(m, -d.x, -d.y, -d.z); t.position.copy(m).add(V(dx, dy, 0.08)); } };
}
/** A round knob on a front panel. */
export function dial3d(st, at, r, color, o = {}) { const g = new THREE.Group(); g.position.set(...at); (o.in ?? st.group).add(g); const c = st.cyl(r, r, 0.14, { in: g, centre: true, color }); c.rotation.x = Math.PI / 2; st.box(r * 0.16, r * 0.8, 0.03, { in: g, at: [0, r * 0.1, 0.075], color: o.mark ?? '#ffffff', edges: false }); return g; }
/** A banana socket or BNC on a front panel. */
export function jack(st, at, color, r = 0.075, o = {}) { const c = st.cyl(r, r, 0.16, { at, centre: true, color, ...o }); c.rotation.x = Math.PI / 2; return V(at[0], at[1], at[2] + 0.1); }
