// Physics for the kinematics, dynamics and later fluids lessons. No drawing code, so it can be tested on its own.
import { G, WATER } from './physics.js';
export const MOON = 1.62; // m/s^2, NASA Moon fact sheet
const rad = Math.PI / 180;

// ---------- kinematics
/** Follows a hand along a line and keeps count of where it has been. */
export class Walk {
  constructor(x = 1) { this.start(x); }
  start(x = this.x) { this.x0 = this.x = this.goal = x; this.dist = 0; this.v = 0; this.t = 0; this.far = 0; }
  get disp() { return this.x - this.x0; }
  step(dt, vmax = 4) { const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let i = 0; i < n; i++) { const was = this.x, want = (this.goal - this.x) * 9; this.v += (Math.max(-vmax, Math.min(vmax, want)) - this.v) * Math.min(1, h * 25); this.x += this.v * h; this.dist += Math.abs(this.x - was); } this.t += dt; this.far = Math.max(this.far, Math.abs(this.disp)); if (Math.abs(this.v) < 0.002 && Math.abs(this.goal - this.x) < 0.002) { this.v = 0; this.x = this.goal; } }
}
/** Two steady movers: a from 0, b with a head start. */
export const meet = (va, vb, lead) => (va > vb ? { t: lead / (va - vb), x: va * lead / (va - vb) } : null);
export const braking = (v, a) => ({ d: v * v / (2 * a), t: v / a });
/** Falling from rest. vt = terminal speed, or Infinity with no air. */
export const fallV = (t, g, vt = Infinity) => (vt === Infinity ? g * t : vt * Math.tanh(g * t / vt));
export const fallY = (t, g, vt = Infinity) => (vt === Infinity ? g * t * t / 2 : vt * vt / g * Math.log(Math.cosh(g * t / vt)));
export const fallTime = (h, g, vt = Infinity) => (vt === Infinity ? Math.sqrt(2 * h / g) : vt / g * Math.acosh(Math.exp(g * h / (vt * vt))));
export const throwing = (v, deg, g = G) => { const vx = v * Math.cos(deg * rad), vy = v * Math.sin(deg * rad); return { vx, vy, T: 2 * vy / g, R: 2 * vx * vy / g, H: vy * vy / (2 * g), at: (t) => ({ x: vx * t, y: vy * t - g * t * t / 2, vy: vy - g * t }) }; };
/** A boat headed `deg` upstream of straight across. */
export const crossing = (boat, stream, deg, width) => { const vy = boat * Math.cos(deg * rad), vx = stream - boat * Math.sin(deg * rad); return { vx, vy, T: width / vy, drift: vx * width / vy, speed: Math.hypot(vx, vy) }; };
export const circling = (r, rpm) => { const w = rpm * 2 * Math.PI / 60; return { w, v: w * r, a: w * w * r, T: 60 / rpm }; };

// ---------- dynamics
export const slide = (v, mu) => (mu ? { d: v * v / (2 * mu * G), t: v / (mu * G), a: mu * G } : { d: Infinity, t: Infinity, a: 0 });
/** Cart M on a level track, pulled by a hanging mass m over a light pulley. */
export const pulled = (M, m) => { const a = m * G / (M + m); return { a, T: M * a, W: m * G }; };
export const slope = (deg, m, mus, muk) => { const s = Math.sin(deg * rad), c = Math.cos(deg * rad), N = m * G * c, along = m * G * s, slips = along > mus * N + 1e-9; return { N, along, slips, f: slips ? muk * N : along, a: slips ? G * (s - muk * c) : 0, most: Math.atan(mus) / rad }; };
/** Two carts at rest pushed apart by a spring holding energy E. */
export const apart = (m1, m2, E) => { const p = Math.sqrt(2 * E * m1 * m2 / (m1 + m2)); return { p, v1: -p / m1, v2: p / m2, k1: p * p / (2 * m1), k2: p * p / (2 * m2) }; };
/** Head-on collision with rebound ratio e. */
export const crash = (m1, m2, u1, u2, e) => { const p = m1 * u1 + m2 * u2, M = m1 + m2, v1 = (p + m2 * e * (u2 - u1)) / M, v2 = (p + m1 * e * (u1 - u2)) / M; return { v1, v2, lost: 0.5 * (m1 * u1 * u1 + m2 * u2 * u2 - m1 * v1 * v1 - m2 * v2 * v2) }; };

/** A block sliding without friction down a ramp and round a loop of radius r. */
export class Loop {
  constructor({ r = 0.3, m = 0.2, xr = 1.35, xl = 0, xe = 0.75, hmax = 1.05 } = {}) {
    Object.assign(this, { r, m, xr, xl, xe, hmax }); const p = []; const n = 160; // ramp: a smooth half cosine from the top at -xr to the bottom at xl
    for (let i = 0; i <= n; i++) { const u = i / n; p.push([-xr + (xr + xl) * u, hmax * (0.5 + 0.5 * Math.cos(Math.PI * u)), 0]); }
    this.i0 = p.length - 1; for (let i = 1; i <= 240; i++) { const a = i / 240 * 2 * Math.PI; p.push([xl + r * Math.sin(a), r - r * Math.cos(a), a]); }
    this.i1 = p.length - 1; for (let i = 1; i <= 60; i++) p.push([xl + xe * i / 60, 0, 0]);
    this.p = p; this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.sa = this.s[this.i0]; this.sb = this.s[this.i1]; this.end = this.s.at(-1); this.set(0.9);
  }
  find(s) { let a = 0, b = this.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; this.s[m] <= s ? (a = m) : (b = m); } const f = Math.min(1, Math.max(0, (s - this.s[a]) / (this.s[b] - this.s[a]))); const p = this.p[a], q = this.p[b]; return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, tx: (q[0] - p[0]) / (this.s[b] - this.s[a]), ty: (q[1] - p[1]) / (this.s[b] - this.s[a]) }; }
  sAt(h) { let i = 0; while (i < this.i0 && this.p[i + 1][1] > h) i++; const [a, b] = [this.p[i][1], this.p[i + 1][1]]; return this.s[i] + (this.s[i + 1] - this.s[i]) * Math.min(1, Math.max(0, (a - h) / (a - b))); }
  set(h) { this.h = h; this.q = this.sAt(h); this.v = 0; this.phase = 'held'; this.top = null; this.N = this.m * G; this.t = 0; this.round = false; Object.assign(this, this.pos()); }
  pos() { const f = this.find(this.q); return { x: f.x, y: f.y, tx: f.tx, ty: f.ty }; }
  release() { if (this.phase === 'held') this.phase = 'slide'; }
  get inLoop() { return this.phase === 'slide' && this.q > this.sa && this.q < this.sb; }
  step(dt) {
    if (this.phase === 'held' || this.phase === 'done') return; const n = Math.max(1, Math.ceil(dt / 0.0004)), h = dt / n;
    for (let i = 0; i < n; i++) {
      if (this.phase === 'slide') {
        const f = this.find(this.q), vm = this.v - G * f.ty * h / 2, g = this.find(this.q + vm * h / 2); this.v -= G * g.ty * h; this.q += (vm + this.v) / 2 * h; const c = this.find(this.q); Object.assign(this, { x: c.x, y: c.y, tx: c.tx, ty: c.ty });
        if (this.inLoop) { const cos = 1 - this.y / this.r; this.N = this.m * (this.v ** 2 / this.r + G * cos); if (this.y > this.r * 1.9) this.top = Math.min(this.top ?? 1e9, this.N); if (this.N < 0) { this.phase = 'fall'; this.vx = this.v * this.tx; this.vy = this.v * this.ty; this.N = 0; return; } if (this.v < 0) { this.top = null; } } else this.N = this.m * G;
        if (this.q >= this.sb && !this.round) this.round = true; if (this.q >= this.end) { this.q = this.end; this.phase = 'done'; } if (this.q < 0) { this.q = 0; this.v = 0; }
      } else if (this.phase === 'fall') { this.vy -= G * h; this.x += this.vx * h; this.y += this.vy * h; const dx = this.x - this.xl, dy = this.y - this.r; if (this.y <= 0 || (Math.hypot(dx, dy) >= this.r && this.vy < 0 && this.y < this.r)) { this.y = Math.max(0, this.y); this.phase = 'done'; return; } }
    }
  }
  get stores() { return { gravitational: this.m * G * this.y, kinetic: this.phase === 'fall' ? 0.5 * this.m * (this.vx ** 2 + this.vy ** 2) : 0.5 * this.m * this.v ** 2 }; }
}

/** A plank on a pivot with a load each side. Positive turning is clockwise, right side down. */
export class Seesaw {
  constructor({ m1 = 6, x1 = 1, m2 = 4, x2 = 1.8, plank = 5, half = 2, max = 13 } = {}) { Object.assign(this, { m1, x1, m2, x2, plank, half, max: max * rad }); this.th = 0; this.w = 0; }
  get left() { return this.m1 * G * this.x1; } get right() { return this.m2 * G * this.x2; } get net() { return this.right - this.left; }
  get I() { return this.m1 * this.x1 ** 2 + this.m2 * this.x2 ** 2 + this.plank * (2 * this.half) ** 2 / 12; }
  step(dt) { const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n; for (let i = 0; i < n; i++) { let q = this.net * Math.cos(this.th) - 14 * this.w; if (Math.abs(this.net) < 0.6) q -= 45 * this.th; this.w += q / this.I * h; this.th += this.w * h; if (Math.abs(this.th) > this.max) { this.th = Math.sign(this.th) * this.max; this.w *= -0.15; } } }
}

// ---------- fluids
export const LIQUIDS = [{ n: 'Water', rho: WATER.rho }, { n: 'Olive oil', rho: 918 }, { n: 'Glycerine', rho: 1260 }]; // kg/m^3
export const depthPressure = (rho, h) => rho * G * h;
/** How much of a floating block is under the surface, 0 to 1. */
export const sunk = (block, liquid) => Math.min(1, block / liquid);
/** Jet from a hole at height y in a tank kept full to H. */
export const jet = (H, y) => { const v = Math.sqrt(2 * G * Math.max(0, H - y)); return { v, T: Math.sqrt(2 * y / G), R: 2 * Math.sqrt(Math.max(0, y * (H - y))) }; };
export const STEEL = 7870; // the density of iron, close to that of steel
export const SYRUPS = [{ n: 'Olive oil', rho: 918, mu: 0.0562 }, { n: 'Glycerine', rho: 1260, mu: 1.412 }, { n: 'Honey', rho: 1420, mu: 6 }];
/** Steady sinking speed of a sphere of radius r, with the Schiller-Naumann drag formula. */
export function sinking(r, { rho, mu }, ball = STEEL) { const stokes = 2 / 9 * (ball - rho) * G * r * r / mu; let a = 0, b = stokes; for (let i = 0; i < 60; i++) { const v = (a + b) / 2, Re = 2 * r * v * rho / mu; (v * (1 + 0.15 * Math.pow(Re, 0.687)) < stokes ? (a = v) : (b = v)); } return { v: a, Re: 2 * r * a * rho / mu, stokes }; }
