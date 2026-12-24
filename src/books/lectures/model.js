// The numbers behind the lecture notebook. Tested in tests/lectures.test.mjs.
import { G } from '../ame/model.js';
export { G };
export const INH2O = 249.089, RHO = 1.23, TAU = 2 * Math.PI, RAD = Math.PI / 180;

// ---------- circuits
/** Solves A x = b by elimination. */
export function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[m][i])) m = r; [M[i], M[m]] = [M[m], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } } return M.map((r, i) => r[n] / r[i]); }
/** Supplemental example 1: the four currents, in amps. */
export const twoLoop = (V1 = 12, V2 = 5, R1 = 100, R2 = 220, R3 = 100, R4 = 47) => solve([[1, 1, -1, 0], [1, 0, 0, -1], [R1, 0, R3, R4], [0, R2, R3, 0]], [0, 0, V1, V2]);
export const ledDrop = (I = 0.015, R = 220, V = 5) => ({ vr: I * R, vl: V - I * R, pr: I * I * R, pl: I * (V - I * R), p: I * V });
/** A battery with internal resistance and a load. */
export const source = (Voc, Rs, RL) => { const I = Voc / (Rs + RL); return { I, V: I * RL, P: I * I * RL, lost: I * I * Rs, eff: RL / (Rs + RL) }; };

// ---------- fluids and temperature
export const pitot = (dp, rho = RHO) => Math.sqrt(2 * dp / rho);
export const plates = (k, A, h) => k * 8.854e-12 * A / h;
export const rtd = (T) => 100 * (1 + 0.00385 * T);
export const ntc = (T) => 10000 * Math.exp(3900 * (1 / (T + 273.15) - 1 / 298.15));

// ---------- digital
export const alias = (f, fs) => Math.abs(f - fs * Math.round(f / fs));

// ---------- probability
export const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
export const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
export const binom = (N, v, p) => choose(N, v) * p ** v * (1 - p) ** (N - v);
/** Error function by its series and, further out, its continued fraction. */
export function erf(x) { const a = Math.abs(x); let r; if (a < 3) { let t = a, s = a; for (let n = 1; n < 80; n++) { t *= -a * a / n; s += t / (2 * n + 1); } r = 2 / Math.sqrt(Math.PI) * s; } else { let f = 0; for (let k = 60; k > 0; k--) f = k / 2 / (a + f); r = 1 - Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f); } return x < 0 ? -r : r; }
export const tail = (z) => { const a = Math.abs(z) / Math.SQRT2; let f = 0; for (let k = 200; k > 0; k--) f = k / 2 / (a + f); return a > 1.5 ? Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f) / 2 : (1 - erf(a)) / 2; };
export const gauss = (y, m = 0, s = 1) => Math.exp(-(((y - m) / s) ** 2) / 2) / (s * Math.sqrt(TAU));
export const cdf = (y, m = 0, s = 1) => (1 + erf((y - m) / s / Math.SQRT2)) / 2;
export const stats = (v) => { const m = v.reduce((a, b) => a + b, 0) / v.length; return { m, s: Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) }; };
/** Sum of n dice: probability of each total. */
export const dice = (n) => { let p = [1]; for (let i = 0; i < n; i++) { const q = Array(p.length + 6).fill(0); p.forEach((v, k) => { for (let d = 1; d <= 6; d++) q[k + d] += v / 6; }); p = q; } return p; };
/** Grubbs' critical values: one-sided, 5% significance. */
export const GRUBBS = { 3: 1.153, 4: 1.463, 5: 1.672, 6: 1.822, 7: 1.938, 8: 2.032, 9: 2.110, 10: 2.176, 12: 2.285, 15: 2.409, 20: 2.557, 25: 2.663, 30: 2.745, 50: 2.956 };
/** Double pendulum, equal rods and masses, by RK4. */
export function chaos(a1, a2, T, dt = 0.002, L = 0.5) {
  const f = ([p, q, u, v]) => { const d = p - q, D = 3 - Math.cos(2 * d); return [u, v, (-3 * G * Math.sin(p) - G * Math.sin(p - 2 * q) - 2 * Math.sin(d) * (v * v * L + u * u * L * Math.cos(d))) / (L * D), 2 * Math.sin(d) * (2 * u * u * L + 2 * G * Math.cos(p) + v * v * L * Math.cos(d)) / (L * D)]; };
  let y = [a1, a2, 0, 0]; const out = [y], add = (a, b, k) => a.map((s, i) => s + k * b[i]); for (let t = 0; t < T; t += dt) { const k1 = f(y), k2 = f(add(y, k1, dt / 2)), k3 = f(add(y, k2, dt / 2)), k4 = f(add(y, k3, dt)); y = y.map((s, i) => s + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); out.push(y); } return out;
}
