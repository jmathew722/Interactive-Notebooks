// Laboratory furniture shared by the mechanics notebooks: arrows, beads, rulers, live graphs, carts and start plates.
import * as THREE from 'three';
import { V, clamp, PLAIN } from './stage.js';
import { INK } from './ink.js';
export const TAU = Math.PI * 2;
const up = (st, m) => { st.tickers.push(() => { m.visible = st.u.rise.value > 0.95 && m.userData.on !== false; }); return m; };

/** Many small beads in one draw call. */
export function beads(st, n, r, color, parent = st.group) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); parent.add(m); const M = new THREE.Matrix4(), c = new THREE.Color(color);
  for (let i = 0; i < n; i++) { m.setColorAt(i, c); m.setMatrixAt(i, M.makeScale(0, 0, 0)); } up(st, m);
  return { put: (i, x, y, z, s = 1) => m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(x, y, z)), tint: (i, col) => m.setColorAt(i, col), done: () => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }, clear: () => { for (let i = 0; i < n; i++) m.setMatrixAt(i, M.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; }, mesh: m };
}
/** A solid coloured arrow from any point along any vector, with an optional hand-written name at its tip. */
export function vector(st, color, o = {}) {
  const w = o.w ?? 0.045, g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color }), s = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 10).translate(0, 0.5, 0), m), h = new THREE.Mesh(new THREE.ConeGeometry(w * 2.9, w * 6.5, 14).translate(0, -w * 3.25, 0), m); g.add(s, h); st.group.add(g); up(st, g); g.userData.on = false;
  let lab; if (o.name) { const L = Math.max(o.name.length, o.below?.length ?? 0) * 0.16 + 0.22; lab = words(st, o.name, { w: L, size: o.size ?? 0.36, color, h: 0.46 }); up(st, lab); }
  const d = V(), Y = V(0, 1, 0);
  return { g, hide() { g.userData.on = false; if (lab) lab.userData.on = false; }, set(at, x, y, z = 0) { d.set(x, y, z); const L = d.length(); g.userData.on = L > 0.05; if (lab) lab.userData.on = L > (o.min ?? 0.2); if (L <= 0.05) return; if (lab && o.below) lab.say(y < 0 ? o.below : o.name); g.position.copy(at); g.quaternion.setFromUnitVectors(Y, d.clone().divideScalar(L)); const k = Math.min(1, L / (w * 9)); h.scale.setScalar(k); h.position.y = L; s.scale.set(k, Math.max(0.001, L - w * 5 * k), k); if (lab && o.tip) lab.position.copy(at).addScaledVector(d, 1 + o.tip / L); else if (lab) lab.position.copy(at).addScaledVector(d, o.mid ? 0.5 : 1).add(V(...(o.off ?? [0.12 * Math.sign(x || 1), 0.16, 0.05]))); } };
}
/** Bare hand-written words with no card behind them. They always face the reader. */
export function words(st, text, o = {}) {
  const w = o.w ?? 1, h = o.h ?? 0.38, k = 170, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 6; let last;
  m.say = (s) => { if (s === last) return; last = s; x.clearRect(0, 0, c.width, c.height); x.font = o.math ? `italic 700 ${(o.size ?? 0.3) * k}px "Times New Roman", "Liberation Serif", serif` : st.look === 'plain' ? `700 ${(o.size ?? 0.3) * 0.78 * k}px ${PLAIN}` : `600 ${(o.size ?? 0.3) * k}px Caveat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(250,247,238,.92)'; x.lineWidth = (st.look === 'plain' ? 0.04 : 0.055) * k; x.strokeText(s, c.width / 2, c.height / 2); x.fillStyle = o.color ?? INK; x.fillText(s, c.width / 2, c.height / 2); t.needsUpdate = true; }; m.say(text); if (o.at) m.position.set(...o.at); (o.in ?? st.group).add(m); st.disposables.push(t); st.tickers.push((dt, cam) => { if (cam && !o.in) m.quaternion.copy(st.group.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(cam.quaternion)); }); if (!o.keep) up(st, m); return m;
}
/** A long paper ruler lying on a bench edge. */
export function ruler(st, len, from, to, step, o = {}) {
  const c = st.card(len, o.h ?? 0.36, (x, W, H) => { x.strokeStyle = x.fillStyle = INK; x.textAlign = 'center'; const n = Math.round((to - from) / step), pad = o.pad ?? 0; for (let i = 0; i <= n * 5; i++) { const q = pad + (W - 2 * pad) * i / (n * 5), big = i % 5 === 0; x.lineWidth = big ? 0.022 : 0.011; x.beginPath(); x.moveTo(q, 0); x.lineTo(q, big ? 0.13 : 0.075); x.stroke(); if (big) { x.font = '600 0.17px "Source Serif 4"'; x.fillText(String(+(from + step * i / 5).toFixed(2)) + (i === n * 5 ? ' ' + (o.unit ?? 'm') : ''), clamp(q, 0.1, W - 0.2), 0.3); } } }, o); c.say(); if (o.tilt !== undefined) c.rotation.x = o.tilt; return c;
}
/** A graph drawn by hand as the figure moves. plot({ lines:[{pts,color,dash,fill}], dots:[[x,y,color]], marks:[[x,label]] }) */
export function graph(st, w, h, o) {
  const plain = st.look === 'plain', FF = plain ? PLAIN : '"Source Serif 4"', L = 0.42, B = 0.36, T = 0.34, Rr = 0.16; let d = { lines: [] }, n = 0, acc = 0, dirty = true; const a = { x0: 0, y0: 0, ...o };
  const c = st.card(w, h, (x, W, H) => {
    const X = (v) => L + (W - L - Rr) * (v - a.x0) / (a.x1 - a.x0), Y = (v) => H - B - (H - B - T) * (v - a.y0) / (a.y1 - a.y0); x.lineCap = x.lineJoin = 'round'; x.textAlign = 'left';
    x.strokeStyle = plain ? '#dedede' : '#d9cfb6'; x.lineWidth = 0.009; for (let q = a.x0; q <= a.x1 + 1e-6; q += a.dx) { x.beginPath(); x.moveTo(X(q), T); x.lineTo(X(q), H - B); x.stroke(); } for (let q = a.y0; q <= a.y1 + 1e-6; q += a.dy) { x.beginPath(); x.moveTo(L, Y(q)); x.lineTo(W - Rr, Y(q)); x.stroke(); }
    x.fillStyle = INK; x.font = `700 0.16px ${FF}`; x.fillText(a.title, 0.1, 0.22); x.font = `400 0.125px ${FF}`; x.fillStyle = plain ? INK : '#55565e'; x.textAlign = 'center'; for (let q = a.x0; q <= a.x1 + 1e-6; q += a.dx * (a.sx ?? 1)) x.fillText(String(+q.toFixed(2)), X(q), H - B + 0.16); x.textAlign = 'right'; for (let q = a.y0; q <= a.y1 + 1e-6; q += a.dy * (a.sy ?? 1)) x.fillText(String(+q.toFixed(2)), L - 0.06, Y(q) + 0.045); x.font = `${plain ? '' : 'italic '}400 0.13px ${FF}`; x.fillText(a.xl ?? 'time (s)', W - Rr, H - 0.06);
    x.save(); x.beginPath(); x.rect(L - 0.03, T - 0.04, W - L - Rr + 0.08, H - B - T + 0.08); x.clip();
    for (const l of d.lines) { if (!l.pts.length) continue; if (l.fill) { x.fillStyle = l.fill; x.beginPath(); x.moveTo(X(l.pts[0][0]), Y(0)); for (const p of l.pts) x.lineTo(X(p[0]), Y(p[1])); x.lineTo(X(l.pts.at(-1)[0]), Y(0)); x.fill(); } x.strokeStyle = l.color; x.lineWidth = l.w ?? 0.04; x.setLineDash(l.dash ? [0.06, 0.07] : []); x.beginPath(); l.pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1])))); x.stroke(); }
    x.setLineDash([]); for (const [p, q, col] of d.dots ?? []) { x.fillStyle = col; x.beginPath(); x.arc(X(p), Y(q), 0.065, 0, 7); x.fill(); } x.restore();
    x.strokeStyle = INK; x.lineWidth = 0.022; x.beginPath(); x.moveTo(L, T - 0.03); x.lineTo(L, H - B); x.lineTo(W - Rr, H - B); if (plain) { x.lineTo(W - Rr, T - 0.03); x.closePath(); } x.stroke(); if (a.y0 < 0) { x.lineWidth = 0.014; x.beginPath(); x.moveTo(L, Y(0)); x.lineTo(W - Rr, Y(0)); x.stroke(); }
    for (const [p, q, t, col] of d.notes ?? []) { x.font = plain ? `0.17px ${PLAIN}` : '600 0.23px Caveat'; x.textAlign = 'center'; x.fillStyle = col ?? INK; x.fillText(t, X(p), Y(q)); }
  }, { at: o.at, res: o.res ?? 150 });
  if (o.legs !== false) for (const s of [-1, 1]) st.box(0.11, o.at[1] - h / 2 + 0.25 - (o.floor ?? 0), 0.09, { at: [o.at[0] + s * w * 0.36, o.floor ?? 0, o.at[2] - 0.09] });
  c.say('0'); st.tickers.push((dt) => { acc += dt; if (dirty && acc > 0.045) { acc = 0; dirty = false; c.say(String(++n)); } });
  return { card: c, plot(q) { d = q; dirty = true; }, axis(q) { Object.assign(a, q); dirty = true; } };
}
/** A wooden cart on four wheels. Its wheels turn as it is moved with .go(x). */
export function cart(st, o = {}) {
  const w = o.w ?? 1.15, h = o.h ?? 0.42, d = o.d ?? 0.8, R = o.r ?? 0.2, g = new THREE.Group(); (o.in ?? st.group).add(g); st.box(w, h, d, { in: g, at: [0, R * 1.35, 0], color: o.color, density: 8 }); const wh = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const q = new THREE.Group(); q.position.set(x * w * 0.31, R, z * (d / 2 + 0.05)); g.add(q); const c = st.cyl(R, R, 0.1, { in: q, centre: true, density: 10 }); c.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const a = i * TAU / 6; st.line([V(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8, z * 0.055), V(-Math.cos(a) * R * 0.8, -Math.sin(a) * R * 0.8, z * 0.055)], { in: q, width: 1.1 }); } wh.push(q); }
  g.top = R * 1.35 + h; let last = 0; g.go = (x) => { for (const q of wh) q.rotation.z -= (x - last) / R; last = x; g.position.x = x; }; return g;
}
/** A brass weight with its mass written on it. */
export function weight(st, o = {}) { const g = new THREE.Group(); (o.in ?? st.group).add(g); const b = st.box(0.7, 0.6, 0.6, { in: g, color: o.color ?? '#efe2bd' }), c = st.card(0.62, 0.3, (x, W, H, t) => { x.fillStyle = INK; x.textAlign = 'center'; x.font = '700 0.21px "Source Serif 4"'; x.fillText(t, W / 2, 0.22); }, { in: g, at: [0, 0.3, 0.306] }); g.size = (k) => { b.scale.setScalar(k); c.position.set(0, 0.3 * k, 0.303 * k + 0.004); c.scale.setScalar(Math.max(0.8, k)); }; g.say = (t) => c.say(t); return g; }
/** A wooden plate to press. */
export function plate(st, text, at, onTap) {
  const g = new THREE.Group(); g.position.set(...at); st.group.add(g); st.box(1.35, 0.16, 0.62, { in: g, color: '#e9a99c' }); const c = st.card(1.2, 0.46, (x, W, H, t) => { x.fillStyle = INK; x.textAlign = 'center'; let q = 0.27; do { x.font = `700 ${q}px ${st.look === 'plain' ? PLAIN : '"Source Serif 4"'}`; q -= 0.01; } while (x.measureText(t).width > W - 0.12); x.textBaseline = 'middle'; x.fillText(t, W / 2, H / 2); }, { in: g, at: [0, 0.175, 0] }); c.rotation.x = -Math.PI / 2; c.say(text); let k = 0; st.handle(g, { onTap: () => { k = 1; onTap(); } }); st.tickers.push((dt) => { k = Math.max(0, k - dt * 5); g.position.y = at[1] - Math.sin(k * Math.PI) * 0.07; }); g.say = (t) => c.say(t); return g;
}
/** An invisible block that makes small things easy to grab. */
export function grab(obj, w, h, d, y = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); m.position.y = y; m.visible = false; obj.add(m); return m; }
export function flag(st, x, y, z, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); st.group.add(g); const H = o.h ?? 1.3; st.box(0.05, H, 0.05, { in: g }); st.slab([[0, 0], [0.5, 0.17], [0, 0.34]], 0.03, { in: g, at: [0.02, H - 0.36, 0], color: o.color ?? '#e9a99c' }); return g; }
/** Keeps a graph line short and evenly sampled. */
export class Trace { constructor(gap = 0.05) { this.gap = gap; this.p = []; } clear() { this.p = []; } add(x, y) { const l = this.p.at(-1); if (!l || x - l[0] >= this.gap) this.p.push([x, y]); else if (this.p.length > 1) this.p[this.p.length - 1] = [l[0], y]; } }
