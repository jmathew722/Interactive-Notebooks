// Every number the figures show comes from here. No drawing code, so it can be tested on its own.
export const G = 9.80665;      // m/s^2, ISO 80000 standard gravity
export const C_WATER = 4184;   // J per kg per degree C
export const WATER = { rho: 998.2, nu: 1.023e-6, mu: 1.021e-3 }; // at 20 C

/** A ball sliding on the curve y = a x^2 with friction coefficient mu. Rolling is ignored. */
export class Track {
  constructor({ m = 1, a = 0.45, x = -1.5, mu = 0 } = {}) { Object.assign(this, { m, a, mu }); this.place(x); }
  place(x) { this.x = x; this.v = 0; this.heat = 0; this.top = this.h; }
  get h() { return this.a * this.x * this.x; }
  get slope() { return 2 * this.a * this.x; }
  get stores() { return { gravitational: this.m * G * this.h, kinetic: 0.5 * this.m * this.v * this.v, thermal: this.heat }; }
  acc(x, v) { const s = 2 * this.a * x, c = 1 / Math.sqrt(1 + s * s), k = 2 * this.a * c ** 3; const N = Math.max(0, G * c + k * v * v); const f = this.mu * N; return -G * s * c - (Math.abs(v) > 1e-4 ? Math.sign(v) * f : 0); }
  step(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.0005)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const s = this.slope, c = 1 / Math.sqrt(1 + s * s);
      if (this.mu && Math.abs(this.v) < 2e-3 && Math.abs(s) <= this.mu) { this.heat += 0.5 * this.m * this.v ** 2; this.v = 0; return; } // friction holds it
      const e0 = this.m * G * this.h + 0.5 * this.m * this.v ** 2;
      const a1 = this.acc(this.x, this.v), xm = this.x + this.v * c * h / 2, vm = this.v + a1 * h / 2, a2 = this.acc(xm, vm), sm = 2 * this.a * xm;
      this.x += vm / Math.sqrt(1 + sm * sm) * h; this.v += a2 * h;
      if (this.mu) this.heat += Math.max(0, e0 - (this.m * G * this.h + 0.5 * this.m * this.v ** 2));
    }
  }
}

/** A spring launcher: elastic store -> ball, then free flight, then a landing in sand. */
export class Launcher {
  constructor({ k = 200, m = 0.05, angle = 75 } = {}) { Object.assign(this, { k, m, th: angle * Math.PI / 180 }); this.set(0); }
  set(e) { this.e0 = this.e = e; this.phase = 'held'; this.s = 0; this.x = this.y = 0; this.v = 0; this.t = 0; this.heat = 0; this.peak = 0; }
  release() { if (this.phase === 'held' && this.e > 0.002) this.phase = 'push'; }
  get launch() { return Math.sqrt(Math.max(0, this.k * this.e0 ** 2 / this.m - 2 * G * this.e0 * Math.sin(this.th))); }
  step(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.0002)), h = dt / n;
    for (let i = 0; i < n; i++) {
      if (this.phase === 'push') { // s is the distance travelled up the barrel from the held point
        const a = (s) => this.k * (this.e0 - s) / this.m - G * Math.sin(this.th);
        const vm = this.v + a(this.s) * h / 2, sm = this.s + this.v * h / 2; this.s += vm * h; this.v += a(sm) * h; this.e = Math.max(0, this.e0 - this.s);
        if (this.s >= this.e0) { this.phase = 'fly'; this.vx = this.v * Math.cos(this.th); this.vy = this.v * Math.sin(this.th); this.x = this.y = 0; this.e = 0; }
        else if (this.v < 0) { this.v = 0; this.phase = 'done'; }
      } else if (this.phase === 'fly') {
        this.x += this.vx * h; this.y += this.vy * h - 0.5 * G * h * h; this.vy -= G * h; this.peak = Math.max(this.peak, this.y); this.t += h;
        if (this.y <= this.floor && this.vy < 0) { this.y = this.floor; this.heat = 0.5 * this.m * (this.vx ** 2 + this.vy ** 2); this.vx = this.vy = 0; this.phase = 'done'; }
      }
    }
  }
  floor = -0.35;
  /** heights are measured from the sand, where the ball ends up */
  get height() { return this.phase === 'fly' || this.phase === 'done' ? this.y - this.floor : -this.floor - (this.e0 - this.s) * Math.sin(this.th); }
  get stores() { const v2 = this.phase === 'fly' ? this.vx ** 2 + this.vy ** 2 : this.v ** 2; return { elastic: 0.5 * this.k * this.e ** 2, kinetic: this.phase === 'done' ? 0 : 0.5 * this.m * v2, gravitational: Math.max(0, this.m * G * this.height), thermal: this.heat }; }
}

/** A ball dropped on a floor. The contact is a spring and a damper, so the squash stores energy and the damper loses it. */
export class Bouncer {
  constructor({ m = 0.1, k = 2500, bounce = 0.8 } = {}) { this.m = m; this.k = k; this.ratio(bounce); this.drop(1.5); }
  /** bounce = rebound speed / impact speed */
  ratio(e) { const L = Math.log(e), z = -L / Math.sqrt(Math.PI ** 2 + L * L); this.c = 2 * z * Math.sqrt(this.k * this.m); this.bounce = e; }
  drop(h) { this.y = this.h0 = h; this.v = 0; this.heat = 0; this.n = 0; this.peak = 0; this.tops = []; this.rest = false; }
  step(dt) {
    if (this.rest) return; const n = Math.max(1, Math.ceil(dt / 0.00004)), h = dt / n; let was = this.y < 0;
    for (let i = 0; i < n; i++) {
      const v0 = this.v, ym = this.y + v0 * h / 2, f = ym < 0 ? -this.k * ym - this.c * v0 : 0; this.v += (f / this.m - G) * h; this.y = ym + this.v * h / 2; // leapfrog
      if (this.y < 0) { this.heat += this.c * ((this.v + v0) / 2) ** 2 * h; was = true; } else if (was) { was = false; this.n++; }
      if (v0 > 0 && this.v <= 0 && this.y > 0) { this.tops.push(this.y); if (this.y < 0.012) { this.heat += this.m * G * this.y; this.y = 0; this.v = 0; this.rest = true; return; } }
    }
  }
  /** While squashed the ball's centre sits a little below floor contact; that small debt is netted off the elastic store. */
  get stores() { return { gravitational: this.m * G * Math.max(0, this.y), kinetic: 0.5 * this.m * this.v ** 2, elastic: this.y < 0 ? Math.max(0, 0.5 * this.k * this.y ** 2 + this.m * G * this.y) : 0, thermal: this.heat }; }
}

/** An electric kettle beside a heated house. */
export class Heating {
  constructor() { this.P = 2200; this.m = 1; this.T = 20; this.on = false; this.used = 0; this.room = 20; this.out = 5; this.insulated = false; this.lost = 0; }
  get UA() { return this.insulated ? 90 : 260; }                  // W per degree, whole house
  get houseLoss() { return this.UA * (this.room - this.out); }    // W the heater must replace
  get stores() { return { water: this.m * C_WATER * (this.T - 20) }; }
  step(dt) { const loss = 1.2 * (this.T - 20); const p = this.on ? this.P : 0; this.T += (p - loss) * dt / (this.m * C_WATER); this.used += p * dt; this.lost += loss * dt; if (this.T >= 100) { this.T = 100; this.on = false; } }
}

export const lift = (m, h, t) => ({ E: m * G * h, P: m * G * h / t });
/** A steam power station: heat rate in Btu per kWh -> efficiency (EIA method). */
export const heatRate = (btu) => 3412 / btu;

// ---------- fluids
export function venturi({ Q, D1, D2, rho = WATER.rho }) { const A = (d) => Math.PI * d * d / 4, v1 = Q / A(D1), v2 = Q / A(D2); return { v1, v2, dp: 0.5 * rho * (v2 * v2 - v1 * v1), q1: 0.5 * rho * v1 * v1, q2: 0.5 * rho * v2 * v2, dh: (v2 * v2 - v1 * v1) / (2 * G) }; }
export const reynolds = (U, L, nu = WATER.nu) => U * L / nu;
export const regime = (Re) => (Re < 2300 ? 'laminar' : Re < 2900 ? 'transitional' : 'turbulent');
export const blasius = (x, U, nu = WATER.nu) => 5 * x / Math.sqrt(U * x / nu);
/** Blasius profile u/U against eta = y sqrt(U/(nu x)), integrated once from f''' + f f''/2 = 0. */
export const PROFILE = (() => { const h = 0.01, out = [0]; let f = 0, p = 0, q = 0.332057; const d = (f, p, q) => [p, q, -0.5 * f * q]; for (let i = 0; i < 800; i++) { const a = d(f, p, q), b = d(f + h / 2 * a[0], p + h / 2 * a[1], q + h / 2 * a[2]), c = d(f + h / 2 * b[0], p + h / 2 * b[1], q + h / 2 * b[2]), e = d(f + h * c[0], p + h * c[1], q + h * c[2]); f += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + e[0]); p += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + e[1]); q += h / 6 * (a[2] + 2 * b[2] + 2 * c[2] + e[2]); out.push(p); } return out; })();
export const profile = (eta) => PROFILE[Math.min(800, Math.max(0, Math.round(eta * 100)))];
export const shedding = (U, D, St = 0.2) => St * U / D;
