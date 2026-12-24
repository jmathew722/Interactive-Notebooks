// The physics behind every expected result. Tested in tests/ame.test.mjs.
export const G = 9.81, RHO = 1.2, INH2O = 249.089, D2R = Math.PI / 180;
// A1
export const incline = { a: (deg) => 5 / 7 * G * Math.sin(deg * D2R), t: (x, deg) => Math.sqrt(2 * x / incline.a(deg)) };
// A2
export const divider = (vin, r1, r2) => vin * r2 / (r1 + r2);
// A3: sensor output 2.25 V at zero, 2 V per inch of water
export const sensor = { V: (pa) => 2.25 + 2 * Math.max(-1.03, Math.min(1.03, pa / INH2O)), a: INH2O / 2, b: -2.25 * INH2O / 2, k: 2 / INH2O };
export const pitot = (dp) => Math.sqrt(2 * Math.max(0, dp) / RHO), jet = (Lmin, Dmm) => (Lmin / 60000) / (Math.PI * (Dmm / 1000) ** 2 / 4);
// A4
export const rc = { mag: (f, R, C) => 1 / Math.hypot(1, 2 * Math.PI * f * R * C), lag: (f, R, C) => Math.atan(2 * Math.PI * f * R * C), fc: (R, C) => 1 / (2 * Math.PI * R * C) };
// A5: the manual's simple source, and a one-diode solar cell with the same open and short circuit values
export const PV = { area: 0.03, isc: (E) => 0.025 * E / 300, voc: (E) => 20 + 1.5 * Math.log(E / 300), rs: (E) => PV.voc(E) / PV.isc(E) };
export function pvPoint(E, RL, real) { const I = PV.isc(E), Vo = PV.voc(E); if (!real) { const i = Vo / (PV.rs(E) + RL); return { v: i * RL, i }; } let lo = 0, hi = Vo; const s = 1.7; const cur = (v) => I * (1 - (Math.exp((v - Vo) / s) - Math.exp(-Vo / s)) / (1 - Math.exp(-Vo / s))); for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (cur(m) * RL > m) lo = m; else hi = m; } return { v: lo, i: RL ? lo / RL : I }; }
export const pvEff = (E, RL, real) => { const q = pvPoint(E, RL, real); return q.v * q.i / (E * PV.area); };
// A6
export const grid = (o) => { const n = Math.floor(o.roof * 0.8 / o.panel), area = n * o.panel, day = area * o.sun * o.eff / 100, bat = o.volts * o.ah / 1000; return { n, area, one: o.panel * o.sun * o.eff / 100, day, bat, nb: Math.ceil(day / 2 / bat) }; };
// A8
export function bounce(h0, e, t, t1 = 0) { let T = Math.sqrt(2 * h0 / G) + t1; if (t < t1) return h0; if (t < T) return h0 - G * (t - t1) ** 2 / 2; let v = Math.sqrt(2 * G * h0) * e; for (let k = 0; k < 40; k++) { const d = 2 * v / G; if (t < T + d) return v * (t - T) - G * (t - T) ** 2 / 2; T += d; v *= e; } return 0; }
// A9
export const ntc = (T) => 10000 * Math.exp(3900 * (1 / T - 1 / 298.15));
export const step1 = (t, o) => { const top = o.air + o.dT; return t < o.off ? top - o.dT * Math.exp(-t / o.tau) : o.air + (step1(o.off - 1e-9, o) - o.air) * Math.exp(-(t - o.off) / o.tau); };
export const wave1 = (o) => { const w = 2 * Math.PI / o.P, wt = w * o.tau; return { w, wt, pp: o.dT / Math.hypot(1, wt), lag: Math.atan(wt) / w, phase: Math.atan(wt), mean: o.air + o.dT / 2 }; };
// A10
export const M10 = 0.147, TQ = 0.112;
export const pend = (R, lam) => { const wn = Math.sqrt(G / R); return { wn, wd: Math.sqrt(wn * wn - lam * lam), z: lam / wn, half: Math.LN2 / lam, gamma: 2 * M10 * lam }; };
export const driven = (R, lam, w) => { const p = pend(R, lam), a = TQ / (M10 * R * R), re = p.wn ** 2 - w * w, im = 2 * p.z * p.wn * w; return { amp: a / Math.hypot(re, im), phase: -Math.atan2(im, re), a, ...p }; };
/** The full pendulum, sin θ and all, by RK4. */
export function swing(R, lam, th0, T, dt = 0.004) { const f = (a, w) => -G / R * Math.sin(a) - 2 * lam * w; let a = th0, w = 0; const out = [[0, a]]; for (let t = dt; t <= T; t += dt) { const k1 = w, l1 = f(a, w), k2 = w + dt / 2 * l1, l2 = f(a + dt / 2 * k1, w + dt / 2 * l1), k3 = w + dt / 2 * l2, l3 = f(a + dt / 2 * k2, w + dt / 2 * l2), k4 = w + dt * l3, l4 = f(a + dt * k3, w + dt * l3); a += dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4); w += dt / 6 * (l1 + 2 * l2 + 2 * l3 + l4); out.push([t, a]); } return out; }
// A11: Arduino's Servo library sends 544 to 2400 µs for 0 to 180 degrees
export const pulse = (deg) => 544 + (2400 - 544) * deg / 180;
export const map = (x, a, b, c, d) => Math.trunc((x - a) * (d - c) / (b - a)) + c;
/** Elevator angle for a servo angle: a servo arm and a flap horn joined by a rod (lengths in cm). 0 at servo 90. */
export function fourbar(deg) { const r1 = 2, r2 = 2.6, d = 24, L = Math.hypot(d, r2 - r1), s = (deg - 90) * D2R, ax = r1 * Math.sin(s), ay = r1 * Math.cos(s); let lo = -1.35, hi = 1.35; const g = (q) => Math.hypot(d + r2 * Math.sin(q) - ax, r2 * Math.cos(q) - ay) - L; if (g(lo) * g(hi) > 0) return NaN; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; } return lo / D2R; }
// Exam
export const drop = (dh) => Math.sqrt(2 * G * dh);
