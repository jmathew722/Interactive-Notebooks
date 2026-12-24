// Notebook 1: where energy goes. Seven figures.
import * as THREE from 'three';
import { V, clamp, lerp, ease, jarRack, COLORS, fmt } from '../engine/stage.js';
import { INK } from '../engine/ink.js';
import * as P from './physics.js';
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- 1
const things = [
  { key: 'gravitational', name: 'Gravitational', what: 'Book on a shelf', val: 1 * P.G * 1.5, max: 20, sub: '1 kg, 1.5 m up' },
  { key: 'kinetic', name: 'Kinetic', what: 'Moving bicycle', val: 0.5 * 85 * 36, max: 2000, sub: '85 kg at 6 m/s' },
  { key: 'elastic', name: 'Elastic', what: 'Stretched spring', val: 0.5 * 200 * 0.01, max: 1.5, sub: '200 N/m by 10 cm' },
  { key: 'thermal', name: 'Thermal', what: 'Hot tea', val: 0.25 * P.C_WATER * 60, max: 80000, sub: '250 g, 60° above' },
  { key: 'chemical', name: 'Chemical', what: 'Battery', val: 1.5 * 2.5 * 3600, max: 18000, sub: '1.5 V, 2.5 A h' },
  { key: 'magnetic', name: 'Magnetic', what: 'Two magnets', val: 0.6, max: 1, sub: 'not to scale', q: true },
  { key: 'electrostatic', name: 'Electrostatic', what: 'Rubbed balloon', val: 0.45, max: 1, sub: 'not to scale', q: true },
  { key: 'nuclear', name: 'Nuclear', what: 'The Sun', val: 0.95, max: 1, sub: 'not to scale', q: true },
];
function buildStores(st) {
  const rack = jarRack(st, things.map((t) => ({ key: t.key, name: t.name, max: t.max })), { rows: 2, at: [0, 1.15, -2.2], pitch: 1.75, r: 0.5, h: 1.2 });
  const vals = {}, want = {}, seen = new Set(); things.forEach((t) => { vals[t.key] = want[t.key] = 0; rack.say(t.key, '?', 'tap its object'); });
  const nodes = {}; const grp = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); st.group.add(g); return g; };
  { const g = grp(-3.75, 0.6); st.box(1.25, 0.12, 0.8, { in: g, at: [0, 0, 0] }); st.box(0.16, 1.5, 0.16, { in: g, at: [-0.45, 0.12, 0] }); st.box(1.15, 0.1, 0.75, { in: g, at: [0, 1.6, 0] }); const b = st.box(0.75, 0.24, 0.5, { in: g, at: [0.08, 1.7, 0], density: 9 }); st.line([V(-0.3, 0.05, 0.26), V(0.36, 0.05, 0.26)], { in: b, width: 1 }); st.line([V(-0.3, 0.19, 0.26), V(0.36, 0.19, 0.26)], { in: b, width: 1 }); nodes.gravitational = g; g.book = b; }
  { const g = grp(-2.35, 1.65), wh = []; for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.62, 0.42, 0); g.add(w); const c = []; for (let i = 0; i <= 40; i++) c.push(V(Math.cos(i / 40 * TAU) * 0.4, Math.sin(i / 40 * TAU) * 0.4, 0)); st.line(c, { in: w, width: 2.4 }); for (let i = 0; i < 8; i++) st.line([V(), V(Math.cos(i / 8 * TAU) * 0.39, Math.sin(i / 8 * TAU) * 0.39)], { in: w, width: 0.7 }); wh.push(w); }
    const f = [[-0.62, 0.42], [-0.2, 0.95], [0.42, 1.0], [0.0, 0.42], [-0.62, 0.42]]; st.line(f.map(([x, y]) => V(x, y, 0)), { in: g, width: 2.4 }); st.line([V(0, 0.42), V(-0.25, 1.12)], { in: g, width: 2.4 }); st.line([V(0.62, 0.42), V(0.38, 1.22), V(0.6, 1.26)], { in: g, width: 2.4 }); st.box(0.34, 0.07, 0.14, { in: g, at: [-0.27, 1.12, 0] }); st.box(1.7, 0.02, 0.3, { in: g, at: [0, 0, 0] }); nodes.kinetic = g; g.wh = wh; }
  { const g = grp(-1.95, 0.0); g.position.y = 0.55; st.box(1.9, 0.55, 0.6, { in: g, at: [0, -0.55, 0] }); st.box(1.7, 0.1, 0.5, { in: g }); for (const s of [-1, 1]) st.box(0.12, 0.62, 0.5, { in: g, at: [s * 0.79, 0.1, 0] }); const sp = st.spring(0.17, 12, { in: g }); sp.rotation.z = -Math.PI / 2; sp.position.set(-0.73, 0.42, 0); sp.scale.y = 1.46; nodes.elastic = g; g.sp = sp; }
  { const g = grp(-0.55, 1.35); st.lathe([[0.001, 0], [0.42, 0], [0.45, 0.06], [0.47, 0.95], [0.43, 0.95], [0.41, 0.08], [0.001, 0.08]], { in: g }); st.tube([V(0.44, 0.75), V(0.8, 0.72), V(0.8, 0.28), V(0.44, 0.22)], 0.055, { in: g }); st.cyl(0.42, 0.42, 0.02, { in: g, at: [0, 0.82, 0], color: '#b98d5c' }); g.steam = [0, 1, 2].map((i) => st.line(Array.from({ length: 14 }, (_, k) => V(Math.sin(k * 0.8 + i) * 0.06, k * 0.05, 0)), { in: g, at: [(i - 1) * 0.2, 1.05, 0], width: 1.1 })); nodes.thermal = g; }
  { const g = grp(0.75, 1.6); st.cyl(0.29, 0.29, 0.98, { in: g }); st.cyl(0.1, 0.1, 0.1, { in: g, at: [0, 0.98, 0] }); st.cyl(0.295, 0.295, 0.24, { in: g, at: [0, 0.72, 0], color: '#c7b27a' }); nodes.chemical = g; }
  { const g = grp(1.45, 0.0); g.position.y = 0.55; st.box(1.9, 0.55, 0.6, { in: g, at: [0, -0.55, 0] }); g.m = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.x = s * 0.48; g.add(h); st.box(0.62, 0.3, 0.34, { in: h }); st.box(0.3, 0.305, 0.345, { in: h, at: [-0.16, 0, 0], color: '#e8b7ab' }); return h; }); for (const k of [0.28, 0.5]) st.line(Array.from({ length: 16 }, (_, i) => V(-Math.cos(i / 15 * Math.PI) * 0.62, 0.3 + Math.sin(i / 15 * Math.PI) * k, 0)), { in: g, width: 0.9 }); nodes.magnetic = g; }
  { const g = grp(2.45, 1.15), b = new THREE.Group(); b.position.y = 1.25; g.add(b); st.ball(0.48, { in: b }).scale.y = 1.15; st.cyl(0.07, 0.02, 0.12, { in: b, at: [0, -0.66, 0] }); st.line([V(0, -0.6), V(0.05, -0.9), V(-0.03, -1.15)], { in: b, width: 1.2 }); st.box(0.4, 0.12, 0.4, { in: g }); for (let i = 0; i < 5; i++) st.line([V(-0.24 + i * 0.12, 0.12 + (i % 2) * 0.1, 0.49), V(-0.16 + i * 0.12, 0.12 + (i % 2) * 0.1, 0.49)], { in: b, width: 2 }); nodes.electrostatic = g; g.b = b; }
  { const g = grp(3.75, 0.2); g.position.y = 2; const s = st.ball(0.55, { in: g, color: '#fbeecb' }); g.rays = new THREE.Group(); g.add(g.rays); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? 1.05 : 0.9; st.line([V(Math.cos(a) * 0.7, Math.sin(a) * 0.7), V(Math.cos(a) * r, Math.sin(a) * r)], { in: g.rays, width: 1.5 }); } st.cyl(0.03, 0.03, 1.5, { in: g, at: [0, -2, 0] }); st.box(0.6, 0.08, 0.6, { in: g, at: [0, -2, 0] }); nodes.nuclear = g; void s; }
  // a glowing drop carries each colour from the object to its jar
  const drops = [], hop = {};
  function open(key) { const t = things.find((q) => q.key === key), n = nodes[key], it = rack.byKey[key]; hop[key] = 1; seen.add(key); want[key] = t.val; rack.say(key, t.q ? 'stored' : fmt(t.val), t.sub); const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: COLORS[key] })); st.group.add(m); drops.push({ m, t: 0, a: n.position.clone().add(V(0, 0.9, 0)), b: V(it.x, it.y + 1, it.z) }); }
  const reach = { gravitational: [1.35, 2, 0.9], kinetic: [2.1, 1.05, 0.5], elastic: [1.8, 0.8, 0.6], thermal: [1.15, 1, 0.9], chemical: [0.66, 1.1, 0.66], magnetic: [1.7, 0.85, 0.6], electrostatic: [1.05, 1.9, 0.9], nuclear: [1.5, 1.5, 0.9] }; // tap areas
  for (const k in nodes) { const [w, h, d] = reach[k], pr = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); pr.position.y = k === 'nuclear' ? 0 : h / 2; pr.visible = false; nodes[k].add(pr); st.handle(nodes[k], { onTap: () => open(k) }); }
  const clear = () => { seen.clear(); for (const t of things) { vals[t.key] = want[t.key] = 0; rack.say(t.key, '?', 'tap its object'); } rack.set(vals, true); };
  let time = 0; clear();
  return {
    open, reset: clear, won: () => seen.size === 8,
    update(dt) {
      time += dt; for (const k in vals) vals[k] = lerp(vals[k], want[k], 1 - Math.exp(-dt * 2.6)); rack.set(vals, true);
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt / 0.75; const q = ease(d.t); d.m.position.lerpVectors(d.a, d.b, q); d.m.position.y += Math.sin(q * Math.PI) * 1.3; if (d.t >= 1) { d.m.removeFromParent(); drops.splice(i, 1); } }
      for (const k in hop) { hop[k] = Math.max(0, hop[k] - dt * 2.2); nodes[k].scale.setScalar(1 + Math.sin(hop[k] * Math.PI) * 0.12); }
      nodes.kinetic.wh.forEach((w) => { w.rotation.z = -time * 5; }); nodes.electrostatic.b.position.y = 1.25 + Math.sin(time * 1.3) * 0.05; nodes.nuclear.rays.rotation.z = time * 0.12; nodes.elastic.sp.scale.y = 1.46; nodes.thermal.steam.forEach((l, i) => { l.position.y = 1.05 + ((time * 0.25 + i / 3) % 1) * 0.22; }); nodes.magnetic.m.forEach((h, i) => { h.position.x = (i ? 1 : -1) * (0.48 + Math.sin(time * 2) * 0.02); });
    },
    readings: () => things.map((t) => [t.name, seen.has(t.key) ? (t.q ? 'stored, not to scale' : fmt(t.val)) : 'not opened yet']),
  };
}

// ---------------------------------------------------------------- 2
function buildTrack(st, api, vals) {
  const sim = new P.Track({ m: 1, a: 0.32, x: -2.1, mu: 0 }), sx = 1.62, sy = 1.62, base = 0.72, edge = 2.35, D = 1.35;
  const at = (x) => V(x * sx, base + 0.32 * x * x * sy, 0); const top = [], bot = [];
  for (let i = 0; i <= 40; i++) { const x = lerp(-edge, edge, i / 40), p = at(x), n = V(-0.64 * x, 1, 0).normalize(); top.push([p.x, p.y]); bot.unshift([p.x - n.x * 0.2, p.y - n.y * 0.2]); }
  st.box(8.3, 0.36, 2.3, { at: [0, 0, 0] });
  st.slab([...top, ...bot], D, { angle: 30, density: 7, round: false, slant: 0.05 });
  for (let i = -5; i <= 5; i++) { const p = at(i * 0.43); st.line([V(p.x, p.y + 0.012, -D / 2), V(p.x, p.y + 0.012, D / 2)], { width: 0.8 }); }
  for (const s of [-1, 1]) for (const x of [1.95, 1.05]) for (const z of [-0.5, 0.5]) st.box(0.15, at(s * x).y - 0.52, 0.15, { at: [s * x * sx, 0.36, z] });
  const rack = jarRack(st, [{ key: 'gravitational', name: 'Gravitational', max: 16 }, { key: 'kinetic', name: 'Kinetic', max: 16 }, { key: 'thermal', name: 'Thermal', max: 16 }], { at: [0, 3.35, -2.1], pitch: 1.85, r: 0.56, h: 1.5 });
  const R = 0.38, ball = st.ball(R), mark = st.dashes(V(-4.1, 0, 0.75), V(4.1, 0, 0.75), 34), flagP = new THREE.Group(); st.group.add(flagP); st.slab([[0, 0], [0.42, 0.14], [0, 0.28]], 0.03, { in: flagP });
  const heat = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: COLORS.thermal, transparent: true })); st.group.add(m); return { m, t: i / 3 }; });
  let held = false, spin = 0, start = sim.h, maxAfter = 0, turned = false, jump = true; sim.mu = vals.friction ? 0.07 : 0;
  const n = (x) => V(-0.64 * x, 1, 0).normalize();
  const put = (x) => { sim.place(clamp(x, -2.2, 2.2)); start = sim.h; turned = false; maxAfter = 0; jump = true; };
  st.handle(ball, { depth: 0, onGrab: () => { held = true; }, onDrag: (p) => put(p.x / sx), onDrop: () => { held = false; } }); put(-2.1);
  return {
    put, hold: (v) => { held = v; }, sim, reset: () => { held = true; put(-2.1); }, endTour: () => { held = false; },
    set: (k, v) => { sim.mu = v ? 0.07 : 0; }, won: () => vals.friction === 1 && turned && !held && sim.v === 0 && sim.heat > 3,
    update(dt) {
      const x0 = sim.x; if (!held) sim.step(dt); spin -= (sim.x - x0) * sx * Math.sqrt(1 + sim.slope ** 2) / R; if (Math.abs(sim.x) < 0.1) turned = true;
      const q = at(sim.x), nn = n(sim.x); ball.position.copy(q.addScaledVector(nn, R)); ball.rotation.z = spin; const y = base + start * sy; mark.position.y = y; flagP.position.set(-Math.sqrt(start / 0.32) * sx - 0.75, y, 0.75);
      rack.set(sim.stores, jump); jump = false; const f = vals.friction && !held ? clamp(Math.abs(sim.v) / 5) : 0; for (const h of heat) { h.t = (h.t + dt * 1.8) % 1; h.m.visible = f > 0.05; h.m.position.copy(at(sim.x - Math.sign(sim.v) * h.t * 0.35)).add(V(0, 0.08 + h.t * 0.16, D * 0.2)); h.m.scale.setScalar((1 - h.t) * (0.5 + f)); h.m.material.opacity = 1 - h.t; }
    },
    readings: () => { const s = sim.stores; return [['Height', sim.h.toFixed(2) + ' m'], ['Speed', Math.abs(sim.v).toFixed(2) + ' m/s'], ['Gravitational', fmt(s.gravitational)], ['Kinetic', fmt(s.kinetic)], ['Thermal', fmt(s.thermal)], ['Total', fmt(s.gravitational + s.kinetic + s.thermal)]]; },
  };
}

// ---------------------------------------------------------------- 3
function buildLauncher(st) {
  const sim = new P.Launcher(), k = 2.35, th = sim.th, dir = V(Math.cos(th), Math.sin(th), 0), O = V(-3.05, 1.55, 0.45), BL = 1.5, floorY = O.y + sim.floor * k;
  st.box(8.6, 0.3, 2.1, { at: [0, 0, 0.35] }); st.box(5.6, floorY - 0.42, 1.5, { at: [1.2, 0.3, 0.45] }); // sand tray
  st.box(5.2, 0.06, 1.25, { at: [1.2, floorY - 0.155, 0.45], color: '#eadfbf', density: 14 });
  const barrel = new THREE.Group(); barrel.position.copy(O); barrel.rotation.z = th - Math.PI / 2; st.group.add(barrel);
  const half = new THREE.CylinderGeometry(0.3, 0.3, BL, 28, 1, true, Math.PI / 2, Math.PI); half.translate(0, -BL / 2, 0); st.solid(half, { in: barrel, round: 2, hull: false, side: THREE.DoubleSide, density: 7 }); // cut open so the spring shows
  st.cyl(0.34, 0.34, 0.12, { in: barrel, at: [0, -BL - 0.1, 0] });
  st.slab([[-0.62, 0], [0.62, 0], [0.12, 1.05], [-0.12, 1.05]], 0.2, { at: [O.x - 0.18, 0.3, 0.05] });
  const spring = st.spring(0.19, 11, { in: barrel }), cup = st.cyl(0.23, 0.23, 0.07, { in: barrel }), ball = st.ball(0.21), knob = st.ball(0.13, { in: barrel, color: '#e9a99c' });
  const scale = st.card(0.62, 1.5, (x, W, H) => { x.strokeStyle = x.fillStyle = INK; x.lineWidth = 0.012; for (let i = 0; i <= 10; i++) { const y = 0.12 + i * 0.125; x.beginPath(); x.moveTo(0.06, y); x.lineTo(i % 5 ? 0.18 : 0.27, y); x.stroke(); if (i % 5 === 0) { x.font = '600 0.17px "Source Serif 4"'; x.fillText(String(i), 0.33, y + 0.06); } } }, { in: barrel, at: [0.72, -0.72, 0] }); scale.say();
  const bellY = O.y + 1.2 * k + 0.58, bx = O.x + 0.643 * k, post = 0.55; st.box(0.12, bellY - 0.2, 0.12, { at: [post, 0.3, -0.35] }); st.box(post - bx + 0.2, 0.09, 0.09, { at: [(post + bx) / 2, bellY, -0.35] }); // the bell hangs where a 1.2 m flight peaks
  const bell = new THREE.Group(); bell.position.set(bx, bellY, O.z); st.group.add(bell); st.box(0.07, 0.07, 0.85, { in: bell, at: [0, 0, -0.4] }); st.lathe([[0.02, 0], [0.1, -0.03], [0.15, -0.2], [0.26, -0.36], [0.24, -0.37], [0.12, -0.21], [0.02, -0.06]], { in: bell, color: '#f3d98c' });
  for (let i = 0; i <= 4; i++) { const y = O.y + (i * 0.4) * k; if (y < bellY) st.line([V(post - 0.06, y, -0.28), V(post - 0.32, y, -0.28)], { width: 1.4 }); }
  const rack = jarRack(st, [{ key: 'elastic', name: 'Elastic', max: 1.15 }, { key: 'kinetic', name: 'Kinetic', max: 1.15 }, { key: 'gravitational', name: 'Gravitational', max: 1.15 }, { key: 'thermal', name: 'Thermal', max: 1.15 }], { at: [0.2, 2.75, -2.3], pitch: 1.78, r: 0.5, h: 1.35 });
  const trail = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: COLORS.kinetic })); m.visible = false; st.group.add(m); return m; }); let ti = 0, tt = 0;
  let held = 0, rung = 0, jump = true, stroke = 0; const pull = (e) => { e = clamp(e, 0, 0.1); if (e > 0.09995) e = 0.1; sim.set(e); held = e; jump = true; trail.forEach((m) => { m.visible = false; }); };
  const fromPoint = (p) => pull(-p.clone().sub(O).dot(dir) / BL * 0.13 + 0.0);
  const go = () => { sim.release(); };
  st.handle(ball, { depth: O.z, onGrab: () => { }, onDrag: fromPoint, onDrop: go }); st.handle(knob, { depth: O.z, onDrag: fromPoint, onDrop: go });
  let hitZone = false;
  return {
    pull, go, sim, reset: () => { pull(0.06); }, endTour: () => { if (sim.phase === 'held') pull(0.06); },
    won: () => sim.phase === 'done' && hitZone,
    update(dt) {
      const slow = sim.phase === 'push' ? 0.12 : 0.55; if (sim.phase !== 'held') { const pk = sim.peak; sim.step(dt * slow); hitZone = Math.abs(sim.peak - 1.2) < 0.06; if (hitZone && sim.vy <= 0 && !stroke && sim.phase === 'fly') { stroke = 1; rung = 1; } void pk; } else { stroke = 0; hitZone = false; }
      const e = sim.e, along = -e / 0.13 * BL; const by = -BL + 0.03; cup.position.y = along - 0.24; spring.position.y = by; spring.scale.y = Math.max(0.1, along - 0.24 - by); knob.position.set(0, along - 0.21, 0.36);
      if (sim.phase === 'held' || sim.phase === 'push') ball.position.copy(O).addScaledVector(dir, along); else ball.position.copy(O).add(V(sim.x * k, sim.y * k, 0));
      if (sim.phase === 'fly' && (tt += dt) > 0.05) { tt = 0; const m = trail[ti++ % 26]; m.visible = true; m.position.copy(ball.position); }
      if (rung > 0) { rung -= dt * 0.6; bell.rotation.x = Math.sin(rung * 30) * 0.3 * rung; }
      rack.set(sim.stores, jump); jump = false; void held;
    },
    readings: () => [['Spring squashed by', (sim.e0 * 100).toFixed(1) + ' cm'], ['Launch speed', sim.launch.toFixed(2) + ' m/s'], ['Highest point', sim.peak.toFixed(2) + ' m'], ...Object.entries(sim.stores).map(([a, b]) => [a[0].toUpperCase() + a.slice(1), fmt(b)])],
  };
}

// ---------------------------------------------------------------- 4
const BALLS = [{ n: 'rubber', e: 0.82, c: '#f3efe6' }, { n: 'tennis', e: 0.73, c: '#eef0b8' }, { n: 'clay', e: 0.3, c: '#dcb99f' }];
function buildBounce(st, api, vals) {
  const sim = new P.Bouncer({ m: 0.1, bounce: 0.82 }), k = 2.75, fl = 0.42, R = 0.46, X = -1.85;
  st.box(8.2, 0.42, 2.4); st.box(0.16, 5.3, 0.16, { at: [-3.5, 0.42, -0.4] }); for (let i = 0; i <= 15; i++) st.line([V(-3.42, fl + i * 0.1 * k, -0.31), V(-3.42 + (i % 5 ? 0.18 : 0.42), fl + i * 0.1 * k, -0.31)], { width: i % 5 ? 0.9 : 1.7 });
  const rul = [0, 0.5, 1, 1.5].map((h) => { const c = st.card(0.6, 0.3, (x, W, H) => { x.fillStyle = INK; x.font = '600 0.2px "Source Serif 4"'; x.fillText(h.toFixed(1) + ' m', 0.07, 0.21); }, { at: [-2.72, fl + h * k + (h ? 0.02 : 0.16), -0.3] }); c.say(); return c; }); void rul;
  const mk = (b) => { const g = new THREE.Group(); st.group.add(g); st.ball(R, { in: g, color: b.c }); if (b.n !== 'clay') { const inn = new THREE.Mesh(new THREE.SphereGeometry(R * 0.78, 30, 20), new THREE.MeshLambertMaterial({ color: '#d8cdb9', side: THREE.BackSide })); g.add(inn); } if (b.n === 'tennis') { const p = []; for (let i = 0; i <= 80; i++) { const t = i / 80 * TAU, a = 0.44, q = V(a * Math.cos(t) + (1 - a) * Math.cos(3 * t) * 0.35, Math.sin(2 * t) * 0.55, a * Math.sin(t) - (1 - a) * Math.sin(3 * t) * 0.35).normalize().multiplyScalar(R * 1.01); p.push(q); } st.line(p, { in: g, width: 2 }); } return g; };
  const balls = BALLS.map(mk), cuts = balls.map((b) => st.cutter(b)); const glow = balls.map((b) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R * 0.7, 20, 14), new THREE.MeshBasicMaterial({ color: COLORS.thermal, transparent: true, opacity: 0 })); b.add(m); return m; });
  const rack = jarRack(st, [{ key: 'gravitational', name: 'Gravitational', max: 1.75 }, { key: 'kinetic', name: 'Kinetic', max: 1.75 }, { key: 'elastic', name: 'Elastic', max: 1.75 }, { key: 'thermal', name: 'Thermal', max: 1.75 }], { at: [1.85, 2.35, -1.6], pitch: 1.4, r: 0.45, h: 1.4 });
  const peaks = Array.from({ length: 6 }, () => { const d = st.dashes(V(-3.3, 0, 0.1), V(-0.4, 0, 0.1), 12); d.visible = false; return d; }); const card = st.tag('Rebound', 1.7, { at: [2.2, 0.98, 0.75], h: 0.95 }); card.rotation.x = -0.25;
  let held = false, cut = false, jump = true, hits = 0; const drop = (h) => { sim.drop(clamp(h, 0.3, 1.55)); jump = true; hits = 0; }; const pick = () => { const b = BALLS[vals.ball]; sim.ratio(b.e); balls.forEach((q, i) => { q.visible = i === vals.ball; }); };
  balls.forEach((b) => st.handle(b, { onGrab: () => { held = true; }, onDrag: (p) => drop((p.y - fl - R) / k), onDrop: () => { held = false; } })); pick(); drop(1.5);
  return {
    drop, hold: (v) => { held = v; }, cut: (v) => { cut = v; }, sim, reset: () => { cut = false; held = true; drop(1.5); }, endTour: () => { cut = false; held = false; },
    set: (key) => { if (key === 'ball') { pick(); drop(1.5); } }, won: () => !held && sim.tops.length > 0 && sim.tops[0] >= 0.9 && sim.tops[0] <= 1.0,
    update(dt) {
      const near = sim.y < 0.004 && sim.n < 3; const sp = vals.speed === 1 ? (near ? 0.01 : 0.35) : 1; if (!held) sim.step(dt * sp); if (sim.n > hits) { hits = sim.n; api.sfx.thud(1 / hits); }
      const b = balls[vals.ball], sq = clamp(-sim.y / 0.07, 0, 0.5); const s = 1 - sq * 0.9; b.scale.set(1 + sq * 0.42, s, 1 + sq * 0.42); b.position.set(X, fl + R * s + Math.max(0, sim.y) * k, 0.3);
      cuts[vals.ball](cut, b.position.clone(), V(0.25, 0, -1).normalize()); glow[vals.ball].material.opacity = cut ? clamp(sim.heat / 1.2) * 0.9 : 0; glow[vals.ball].visible = cut;
      rack.set(sim.stores, jump); jump = false; peaks.forEach((d, i) => { d.visible = i < sim.tops.length && sim.tops[i] > 0.03; if (d.visible) d.position.y = fl + sim.tops[i] * k; }); card.say(sim.tops.length ? sim.tops[0].toFixed(2) + ' m' : '...', `first bounce, dropped from ${sim.h0.toFixed(2)} m`);
    },
    readings: () => [['Dropped from', sim.h0.toFixed(2) + ' m'], ['First rebound', sim.tops[0] ? sim.tops[0].toFixed(2) + ' m' : 'not yet'], ...Object.entries(sim.stores).map(([a, b]) => [a[0].toUpperCase() + a.slice(1), fmt(b)])],
  };
}

// ---------------------------------------------------------------- 5
function buildHeating(st, api, vals) {
  const sim = new P.Heating(), SPEED = 14; st.box(8.6, 0.28, 2.6);
  // kettle, front cut away
  const K = new THREE.Group(); K.position.set(-2.35, 0.28, 0.55); st.group.add(K); st.cyl(1.0, 1.0, 0.18, { in: K }); const body = new THREE.Group(), whole = new THREE.Group(); body.position.y = whole.position.y = 0.2; K.add(body, whole);
  st.lathe([[0.92, 0], [0.95, 0.1], [0.72, 1.75], [0.68, 1.75], [0.9, 0.1], [0.001, 0.08]], { in: body, density: 5 }); st.lathe([[0.001, 0.26], [0.3, 0.2], [0.72, 0.02], [0.72, 0]], { in: whole, at: [0, 1.75, 0] }); st.ball(0.1, { in: whole, at: [0, 2.08, 0] });
  st.tube([V(0.7, 1.55), V(1.35, 1.6), V(1.42, 0.85), V(0.9, 0.35)], 0.09, { in: whole }); st.lathe([[0.16, 0], [0.12, 0.5], [0.09, 0.5], [0.13, 0]], { in: whole, at: [-0.72, 1.3, 0] }).rotation.z = 0.75; const cut = st.cutter(body);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.86, 1.05, 36), new THREE.MeshLambertMaterial({ color: '#9ec9de', transparent: true, opacity: 0.55 })); water.position.y = 0.66; body.add(water); st.line(Array.from({ length: 30 }, (_, i) => V(Math.cos(i / 29 * TAU) * 0.76, 1.19, Math.sin(i / 29 * TAU) * 0.76)), { in: body, width: 1.2 });
  const elt = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 10, 40), new THREE.MeshBasicMaterial({ color: '#6b6460' })); elt.rotation.x = Math.PI / 2; elt.position.y = 0.2; body.add(elt);
  const mol = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshBasicMaterial({ color: '#2d6f9e' })); body.add(m); const a = i * 2.4, r = 0.62 * Math.sqrt((i + 0.5) / 34); return { m, p: V(Math.cos(a) * r, 0.3 + ((i * 0.7549) % 1) * 0.78, -Math.abs(Math.sin(a) * r) * 0.9 + 0.12), ph: i * 1.7 }; });
  const sw = st.box(0.34, 0.13, 0.2, { in: K, at: [0.98, 0.1, 0.35], color: '#e9a99c' }); const temp = st.tag('Water', 1.25, { at: [-2.35, 0.62, 2.0], h: 0.74 }); temp.rotation.x = -0.3;
  const steam = Array.from({ length: 5 }, (_, i) => st.line(Array.from({ length: 12 }, (_, q) => V(Math.sin(q * 0.8 + i * 2) * 0.09, q * 0.07, 0)), { width: 1.2 }));
  // house, front removed
  const HX = 1.95, HW = 3.5, HH = 1.75, HD = 1.9, Hs = new THREE.Group(); Hs.position.set(HX, 0.28, -0.1); st.group.add(Hs);
  st.box(HW, 0.1, HD, { in: Hs }); st.box(HW, HH, 0.12, { in: Hs, at: [0, 0.1, -HD / 2 + 0.06] }); for (const s of [-1, 1]) st.box(0.12, HH, HD, { in: Hs, at: [s * (HW / 2 - 0.06), 0.1, 0] }); st.box(HW, 0.09, HD, { in: Hs, at: [0, HH + 0.1, 0] });
  const rl = 2.08; for (const s of [-1, 1]) { const q = st.box(rl, 0.1, HD + 0.3, { in: Hs, centre: true, at: [s * 0.93, HH + 0.72, 0], density: 8 }); q.rotation.z = -s * 0.56; }
  st.box(0.34, 0.75, 0.34, { in: Hs, at: [1.0, HH + 0.75, -0.3] }); st.box(0.85, 0.55, 0.13, { in: Hs, at: [-0.6, 0.12, -0.55], color: '#f4c9ae' }); for (let i = 0; i < 6; i++) st.line([V(-0.95 + i * 0.14, 0.18, -0.48), V(-0.95 + i * 0.14, 0.62, -0.48)], { in: Hs, width: 1 }); st.box(0.7, 0.32, 0.5, { in: Hs, at: [0.7, 0.1, 0.1] }); st.box(0.7, 0.35, 0.12, { in: Hs, at: [0.7, 0.4, -0.12] }); st.box(0.62, 0.62, 0.03, { in: Hs, at: [0.65, 0.95, -0.8] });
  const wool = new THREE.Group(); Hs.add(wool); st.box(HW - 0.3, 0.22, HD - 0.2, { in: wool, at: [0, HH + 0.19, 0], color: '#f3d27c', density: 12 }); for (const s of [-1, 1]) st.box(0.14, HH - 0.1, HD - 0.1, { in: wool, at: [s * (HW / 2 - 0.19), 0.15, 0], color: '#f3d27c', density: 12 });
  const flows = [[-1, 1.0, 1], [1, 1.0, 1], [-0.55, 2.6, 2], [0.55, 2.6, 2]].map(([x, y, kind]) => { const s = Math.sign(x), c = new THREE.CatmullRomCurve3(kind === 1 ? [V(s * 1.55, y, 0.75), V(s * 2.0, y + 0.1, 0.8), V(s * 2.3, y + 0.55, 0.8)] : [V(x, y - 0.1, 0.9), V(x * 1.5, y + 0.5, 0.95), V(x * 1.8, y + 1.15, 0.9)]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.085, 10), new THREE.MeshBasicMaterial({ color: COLORS.thermal })); Hs.add(m); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.32, 16), m.material); const e = c.getPoint(1), t = c.getTangent(1); cone.position.copy(e); cone.quaternion.setFromUnitVectors(V(0, 1, 0), t); Hs.add(cone); return { m, cone }; });
  const loss = st.tag('House heater', 1.65, { at: [1.95, 0.62, 2.0], h: 0.74 }); loss.rotation.x = -0.3;
  const rack = jarRack(st, [{ key: 'electrical', name: 'From the mains', max: 420000, cardW: 1.62 }, { key: 'thermal', name: 'Water, thermal', max: 420000, cardW: 1.62 }], { at: [-2.4, 3.55, -2.0], pitch: 1.8, r: 0.56, h: 1.4 });
  let time = 0, jump = true, was = false; const press = (v = !sim.on) => { if (v && sim.T > 99) { sim.T = 20; sim.used = 0; sim.lost = 0; jump = true; } sim.on = v; api.sfx.tick(); }; st.handle(K, { onTap: () => press() }); st.handle(sw, { onTap: () => press() });
  return {
    press, sim, cut: (v) => { cutOn = v; }, reset: () => { Object.assign(sim, new P.Heating()); sim.insulated = !!vals.wool; jump = true; }, endTour: () => { cutOn = false; },
    won: () => sim.boiled && vals.wool === 1, set: (k, v) => { sim.insulated = !!v; },
    update(dt) {
      time += dt; was = sim.on; sim.step(dt * SPEED); if (was && !sim.on) { sim.boiled = true; api.sfx.tick(); }
      cut(true, V(-2.35, 0, 0.62), V(0, 0, -1)); const h = clamp((sim.T - 20) / 80); elt.material.color.set(sim.on ? '#ff5a12' : '#6b6460'); mol.forEach((q) => { const a = 0.02 + h * 0.1, f = 2 + h * 12; q.m.position.set(q.p.x + Math.sin(time * f + q.ph) * a, q.p.y + Math.cos(time * f * 1.1 + q.ph) * a, q.p.z); q.m.material.color.setRGB(lerp(0.03, 1, h), lerp(0.16, 0.24, h), lerp(0.35, 0.02, h)); });
      temp.say(sim.T.toFixed(0) + ' °C', sim.on ? `${(sim.P / 1000).toFixed(1)} kW, time × ${SPEED}` : sim.T > 99 ? 'boiling: it clicked off' : 'tap to switch on'); loss.say(fmt(sim.houseLoss, 'W'), 'to stay at 20 °C'); wool.visible = !!vals.wool; const w = sim.houseLoss / 3900; flows.forEach((f, i) => { const p = 1 + Math.sin(time * 4 + i) * 0.08; f.m.scale.setScalar(1); f.cone.scale.setScalar(clamp(w * 1.2, 0.35, 1.2) * p); f.m.visible = true; f.m.material.color.set(COLORS.thermal).lerp(new THREE.Color('#f2d9c4'), 1 - clamp(w + 0.2)); });
      steam.forEach((l, i) => { const t = (time * 0.4 + i / 5) % 1; l.visible = sim.T > 75; l.position.set(-3.45 + Math.sin(i) * 0.1, 2.3 + t * 0.8, 0.55); }); rack.set({ electrical: Math.max(0, 420000 - sim.used), thermal: sim.stores.water }, jump); rack.say('electrical', fmt(sim.used), 'used so far'); jump = false;
    },
    readings: () => [['Water temperature', sim.T.toFixed(1) + ' °C'], ['Energy used by the kettle', fmt(sim.used)], ['Gained by the water', fmt(sim.stores.water)], ['Lost to the kitchen', fmt(sim.lost)], ['House heat loss', fmt(sim.houseLoss, 'W')]],
  };
}
let cutOn = false;

// ---------------------------------------------------------------- 6
function buildPower(st, api, vals) {
  const M = 2, HGT = 1, E = P.lift(M, HGT, 1).E, k = 2.5, y0 = 0.62, hub = 4.35; st.box(5.6, 0.36, 2.2, { at: [-1.5, 0, 0] }); st.box(5.4, 0.3, 1.3, { at: [-1.5, 4.75, 0] }); for (const x of [-4.05, -1.5, 1.05]) st.box(0.22, 4.4, 0.7, { at: [x, 0.36, 0] });
  const mk = (x, name) => { const g = new THREE.Group(); g.position.set(x, hub, 0.55); st.group.add(g); const mo = st.cyl(0.44, 0.44, 0.95, { in: g, centre: true, at: [0, 0.95, -0.2] }); mo.rotation.x = Math.PI / 2; const dr = new THREE.Group(); g.add(dr); const d = st.cyl(0.24, 0.24, 0.42, { in: dr, centre: true, density: 9 }); d.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) st.line([V(0, 0, 0.22), V(Math.cos(i * 2.1) * 0.23, Math.sin(i * 2.1) * 0.23, 0.22)], { in: dr, width: 1.6 }); st.box(0.1, 0.8, 0.1, { in: g, at: [0, 0.1, -0.32] }); const w = st.box(0.86, 0.6, 0.6, { color: '#efe7d6' }), lab = st.card(0.6, 0.32, (c, W, H, t) => { c.fillStyle = INK; c.font = '700 0.24px "Source Serif 4"'; c.fillText(t, 0.07, 0.24); }, { in: w, at: [0, 0.3, 0.31] }); lab.say(M + ' kg'); st.line([V(-0.12, 0.6, 0), V(0, 0.82, 0), V(0.12, 0.6, 0)], { in: w, width: 1.8 }); const rope = st.line([V(0, 0, 0), V(0, 1, 0)], { width: 2 }); const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, 0.45, 0.95), V(x + (name === 'A' ? -0.75 : 0.75), 0.7, 0.9), V(x + (name === 'A' ? -0.85 : 0.85), 3.2, 0.6), V(x + (name === 'A' ? -0.6 : 0.6), 5.2, 0.5), V(x, 5.3, 0.4)]), 60, 0.05, 8), new THREE.ShaderMaterial({ uniforms: { t: st.u.time, p: { value: 0 }, r: st.u.rise }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,p,r; varying vec2 v; void main(){ if(r<.9) discard; float d = smoothstep(.5,.9,sin((v.x*9. - t*(.4+p*1.6))*6.283)); vec3 c = mix(vec3(.42,.4,.4), vec3(.95,.62,.02), p>0. ? .35+.65*d : 0.); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); st.group.add(wire); const tag = st.tag('Motor ' + name, 1.55, { at: [x, 0.85, 1.35], h: 0.78 }); tag.rotation.x = -0.2; return { x, dr, w, rope, wire, tag, name, p: 0 }; };
  const m = [mk(-2.78, 'A'), mk(-0.22, 'B')]; const T = () => [vals.a, vals.b];
  const rack = jarRack(st, [{ key: 'A', name: 'Lifted by A', max: 22, color: COLORS.gravitational }, { key: 'B', name: 'Lifted by B', max: 22, color: COLORS.gravitational }], { at: [2.95, 3.3, -1.3], pitch: 1.5, r: 0.5, h: 1.4, legs: true });
  const list = st.card(2.5, 2.5, (x, W) => { x.fillStyle = INK; x.font = '700 0.22px "Source Serif 4"'; x.fillText('In the same second', 0.16, 0.36); x.font = '400 0.185px "Source Serif 4"'; [['Kettle', '2200 J'], ['Motor A', fmt(E / vals.a)], ['Motor B', fmt(E / vals.b)]].forEach(([a, b], i) => { const y = 0.75 + i * 0.36; x.fillText(a, 0.16, y); x.textAlign = 'right'; x.fillText(b, W - 0.16, y); x.textAlign = 'left'; x.globalAlpha = 0.3; x.fillRect(0.16, y + 0.1, W - 0.32, 0.01); x.globalAlpha = 1; }); x.font = 'italic 400 0.17px "Source Serif 4"'; x.fillText('One joule each second', 0.16, 1.98); x.fillText('is one watt.', 0.16, 2.2); }, { at: [2.95, 1.35, 0.6] }); list.rotation.x = -0.12;
  let t = 0, run = false; const start = () => { t = 0; run = true; api.sfx.tick(); }; const btn = st.box(0.9, 0.2, 0.55, { at: [-1.5, 0.36, 0.85], color: '#e9a99c' }); const bl = st.card(0.76, 0.3, (x) => { x.fillStyle = INK; x.font = '700 0.2px "Source Serif 4"'; x.fillText('START', 0.07, 0.22); }, { at: [-1.5, 0.75, 0.72] }); bl.say(); st.handle(btn, { onTap: start }); st.handle(bl, { onTap: start }); m.forEach((q) => st.handle(q.w, { onTap: start }));
  return {
    start, reset: () => { t = 0; run = false; }, set: () => { t = 0; run = false; list.say(vals.a + '/' + vals.b); }, won: () => run && t >= Math.max(...T()) && Math.abs(E / vals.b - 4 * E / vals.a) / (4 * E / vals.a) < 0.03,
    update(dt) { if (run) t += dt; list.say(vals.a + '/' + vals.b); const out = {}; m.forEach((q, i) => { const f = clamp(t / T()[i]), on = run && f < 1, h = f * HGT; q.w.position.set(q.x + 0.24, y0 + h * k - 0.02, 0.55); q.rope.position.set(q.x + 0.24, y0 + h * k + 0.78, 0.55); q.rope.scale.y = Math.max(0.05, hub - (y0 + h * k + 0.78)); q.dr.rotation.z = -h * k / 0.24; q.wire.material.uniforms.p.value = on ? clamp(E / T()[i] / 20, 0.05, 1) : 0; out[q.name] = E * f; q.tag.say(fmt(E / T()[i], 'W'), `${E.toFixed(1)} J in ${T()[i].toFixed(1)} s`); }); rack.set(out, true); },
    readings: () => [['Energy for each lift', E.toFixed(1) + ' J'], ['Motor A', fmt(E / vals.a, 'W')], ['Motor B', fmt(E / vals.b, 'W')]],
  };
}

// ---------------------------------------------------------------- 7
function buildStation(st, api, vals) {
  st.box(9, 0.26, 2.9); const B = new THREE.Group(); B.position.set(-3.35, 0.26, 0); st.group.add(B); // boiler
  st.box(1.9, 2.5, 1.7, { in: B }); st.cyl(0.24, 0.2, 2.2, { in: B, at: [-0.5, 2.5, -0.4] }); const mouth = st.box(0.95, 0.7, 0.05, { in: B, at: [0, 0.25, 0.86], color: '#4a4038' }); void mouth; const fl = Array.from({ length: 7 }, (_, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb01e' : '#ff5a12' })); f.position.set(-0.36 + i * 0.12, 0.5, 0.95); B.add(f); return f; }); const lump = Array.from({ length: 5 }, (_, i) => { const g = new THREE.DodecahedronGeometry(0.15); const n = st.solid(g, { in: B, at: [0.45 + (i % 3) * 0.26, 0.13 + (i > 2 ? 0.22 : 0), 1.25], color: '#8b857c', density: 14 }); return n; }); void lump;
  const tur = new THREE.Group(); tur.position.set(-0.75, 1.45, 0); st.group.add(tur); const rot = new THREE.Group(); tur.add(rot); const ax = st.cyl(0.13, 0.13, 3.0, { in: rot, centre: true, at: [0.2, 0, 0] }); ax.rotation.z = Math.PI / 2;
  [0.55, 0.72, 0.9].forEach((r, q) => { const x = -0.75 + q * 0.62; const hb = st.cyl(0.24, 0.24, 0.2, { in: rot, centre: true, at: [x, 0, 0] }); hb.rotation.z = Math.PI / 2; for (let i = 0; i < 12; i++) { const h = new THREE.Group(); h.rotation.x = i / 12 * TAU; h.position.x = x; rot.add(h); const b = st.box(0.05, r - 0.2, 0.17, { in: h, at: [0, 0.2, 0], density: 12, width: 1.1, over: 0.01 }); b.rotation.y = 0.6; } });
  const casing = new THREE.CylinderGeometry(1.12, 0.78, 2.1, 36, 1, true, Math.PI * 0.62, Math.PI * 0.9); casing.rotateZ(Math.PI / 2); st.solid(casing, { in: tur, at: [-0.12, 0, 0], round: true, hull: false, side: THREE.DoubleSide }); for (const x of [-1.0, 0.9]) st.box(0.18, 0.7, 1.2, { in: tur, at: [x, -1.19, 0] });
  const gen = st.cyl(0.66, 0.66, 1.25, { centre: true, at: [1.55, 1.45, 0] }); gen.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const c = st.line(Array.from({ length: 30 }, (_, q) => V(0, Math.cos(q / 29 * TAU) * 0.67, Math.sin(q / 29 * TAU) * 0.67)), { at: [1.1 + i * 0.22, 1.45, 0], width: 1 }); void c; } st.box(1.1, 0.55, 1, { at: [1.55, 0.26, 0] });
  const py = [[-0.42, 0], [0, 3.3], [0.42, 0]]; const P1 = new THREE.Group(); P1.position.set(2.75, 0.26, -0.3); st.group.add(P1); st.line(py.map(([x, y]) => V(x, y)), { in: P1, width: 2 }); for (const [y, w] of [[2.3, 0.6], [2.8, 0.45]]) st.line([V(-w, y), V(w, y)], { in: P1, width: 2 }); for (let i = 0; i < 5; i++) { const a = 0.42 * (1 - i / 5.6), b = 0.42 * (1 - (i + 1) / 5.6), y = i * 0.59; st.line([V(-a, y), V(b, y + 0.59)], { in: P1, width: 1 }); st.line([V(a, y), V(-b, y + 0.59)], { in: P1, width: 1 }); }
  const homes = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); g.position.set(3.55 + (i % 2) * 0.72, 0.26, -0.55 + Math.floor(i / 2) * 1.15); st.group.add(g); st.box(0.55, 0.5, 0.6, { in: g }); st.slab([[-0.36, 0], [0.36, 0], [0, 0.34]], 0.7, { in: g, at: [0, 0.5, 0] }); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ color: '#555' })); w.position.set(0, 0.27, 0.306); g.add(w); return w; });
  const tube = (pts, col, r) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 10), new THREE.ShaderMaterial({ transparent: true, uniforms: { c: { value: new THREE.Color(col) }, t: st.u.time, p: { value: 0 }, r: st.u.rise }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; uniform float t,p,r; varying vec2 v; void main(){ if(r<.92) discard; float d=smoothstep(.2,.9,.5+.5*sin((v.x*6.-t*(.5+p*1.3))*6.283)); gl_FragColor=vec4(mix(c,vec3(1.),d*.35), .35+.6*p);\n#include <colorspace_fragment>\n}' })); st.group.add(m); return m.material.uniforms; };
  const steam = tube([V(-3.1, 2.7, 0.2), V(-2.9, 3.15, 0.3), V(-2.2, 3.1, 0.35), V(-1.85, 2.2, 0.3), V(-1.55, 1.6, 0.3)], '#3b86e8', 0.12), wires = tube([V(2.1, 1.9, 0.1), V(2.35, 2.7, -0.1), V(2.75, 2.62, -0.25), V(3.4, 1.75, -0.25), V(3.75, 1.15, -0.2)], '#f2b10a', 0.05), waste = tube([V(0.15, 0.75, 0.75), V(0.35, 0.5, 1.15), V(0.5, 0.42, 1.6), V(0.5, 0.4, 2.1)], COLORS.thermal, 0.1);
  const rack = jarRack(st, [{ key: 'chemical', name: 'Fuel, chemical', max: 110 }, { key: 'electrical', name: 'To homes', max: 110 }, { key: 'thermal', name: 'Surroundings', max: 110 }], { at: [-0.2, 3.95, -2.3], pitch: 1.85, r: 0.55, h: 1.4 });
  let time = 0, sp = 0; const eff = () => P.heatRate(vals.rate); let spun = false;
  return {
    reset: () => { }, set: () => { spun = true; }, won: () => eff() >= 0.445 && vals.homes === 2 && spun,
    update(dt) { time += dt; const load = [1, 2, 4][vals.homes], e = eff(); sp = lerp(sp, 1.6 + load * 0.9, 1 - Math.exp(-dt * 2)); rot.rotation.x += dt * sp; fl.forEach((f, i) => { f.scale.y = (0.5 + load * 0.17 / e * 0.4) * (0.8 + 0.3 * Math.sin(time * 11 + i * 2)); }); homes.forEach((w, i) => w.material.color.set(i < load ? '#ffc933' : '#6a675f')); const s = load / 4; steam.p.value = s; wires.p.value = s; waste.p.value = clamp(s * (1 - e) * 1.4);
      rack.set({ chemical: 100, electrical: 100 * e, thermal: 100 * (1 - e) }, true); rack.say('chemical', '100 J', 'in, for every'); rack.say('electrical', (100 * e).toFixed(1) + ' J', 'useful output'); rack.say('thermal', (100 * (1 - e)).toFixed(1) + ' J', 'steam and warm air'); rack.flows([['chemical', 'electrical', 0.25 + s * e], ['chemical', 'thermal', 0.25 + s * (1 - e)]]); },
    readings: () => [['Heat rate', vals.rate + ' Btu per kWh'], ['Efficiency', (eff() * 100).toFixed(1) + '%'], ['Homes lit', String([1, 2, 4][vals.homes])], ['Wasted from every 100 J', (100 * (1 - eff())).toFixed(1) + ' J']],
  };
}

const AQA = { where: 'AQA GCSE Physics 8463, Energy', url: 'https://www.aqa.org.uk/subjects/science/gcse/physics-8463/specification/subject-content/energy' };
export default {
  id: 'energy', title: 'Where the Joules Go', kicker: 'An interactive notebook', sub: 'Seven working drawings about energy, and why none of it is ever lost.', about: 'An interactive 3D notebook about energy in the style of a paper lab book. Ink drawings of a kettle, a rolling ball, a spring launcher, motors and a power station stand up off the page. Readers drag and tap them, make predictions, lift a paper flap, earn stamps and take a quiz.',
  theme: { desk: '#cdbda2', mat: '#5f7f92', cover: '#a8402c', ribbon: '#22365c' },
  plate(x) { x.strokeStyle = '#1c2436'; x.lineWidth = 4; const jar = (X, c, h) => { x.fillStyle = c; x.fillRect(X + 9, 330 - h, 102, h); x.beginPath(); x.moveTo(X, 120); x.lineTo(X, 326); x.quadraticCurveTo(X, 340, X + 14, 340); x.lineTo(X + 106, 340); x.quadraticCurveTo(X + 120, 340, X + 120, 326); x.lineTo(X + 120, 120); x.stroke(); x.beginPath(); x.ellipse(X + 60, 120, 60, 13, 0, 0, 7); x.stroke(); }; jar(100, '#7b3ff2', 60); jar(300, '#1d84ff', 140); const g = x.createLinearGradient(160, 0, 360, 0); g.addColorStop(0, '#7b3ff2'); g.addColorStop(1, '#1d84ff'); x.strokeStyle = g; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(160, 118); x.bezierCurveTo(165, 25, 355, 25, 360, 118); x.stroke(); },
  legend: [['Gravitational', COLORS.gravitational], ['Kinetic', COLORS.kinetic], ['Elastic', COLORS.elastic], ['Thermal', COLORS.thermal], ['Chemical', COLORS.chemical], ['Magnetic', COLORS.magnetic], ['Electrostatic', COLORS.electrostatic], ['Nuclear', COLORS.nuclear]],
  lessons: [
    { id: 'stores', title: 'Eight places to keep energy', build: buildStores, caption: 'Eight things, eight stores', instruct: 'Tap each object to pour its energy into a jar.',
      body: ['Energy is a number we can keep track of. It is always stored somewhere: in a raised book, a hot drink, a stretched spring.', 'We name the stores so we can follow the number as it moves.'], eq: { tex: 'E_p = m g h', say: 'gravitational store (J) = mass (kg) × field strength (N/kg) × height (m)' },
      words: [['store', 'A way a system can hold energy.'], ['joule', 'The unit of energy. Lifting an apple by a metre takes about one.']],
      predict: { q: 'Which holds the most energy?', options: ['A moving bicycle and rider', 'A cup of hot tea', 'A book on a high shelf'], answer: 1, why: 'The tea, by a long way. Cooling 250 g of water by 60 °C releases about 63 kJ. The bicycle and rider carry about 1.5 kJ, and the book about 15 J.' },
      challenge: { text: 'Fill all eight jars.' }, notes: ['Each jar has its own scale, so compare the numbers, not the levels.', 'The magnetic, electrostatic and nuclear jars show that energy is stored, not how much.'],
      actions: things.map((t) => ({ label: t.what, do: (f) => f.open(t.key) })),
      tour: [{ say: 'Eight ordinary things, each holding energy.', dur: 3.2 }, { say: 'A raised book: gravitational.', dur: 3.2, cam: [-2.6, 1.7, -0.4, -0.2, 0.32, 10], do: (f) => f.open('gravitational') }, { say: 'A moving bicycle: kinetic.', dur: 3.2, cam: [-1.9, 1.5, 0, 0.05, 0.32, 10], do: (f) => f.open('kinetic') }, { say: 'Hot tea: thermal, and far more of it.', dur: 3.4, cam: [0.4, 1.8, 0, 0.1, 0.36, 11], do: (f) => f.open('thermal') }, { say: 'The Sun: nuclear.', dur: 3.2, cam: [2.8, 2.2, -0.5, 0.25, 0.28, 11], do: (f) => f.open('nuclear') }] },
    { id: 'track', title: 'Down and up again', build: buildTrack, caption: 'A ball on a curved track. Heights are from the bottom.', instruct: 'Drag the ball up the track, then let go.', controls: [{ id: 'friction', label: 'Friction', type: 'choice', options: ['off', 'on'], value: 0 }],
      body: ['Going down, the ball’s gravitational store empties into its kinetic store. Going up, it runs back the other way.', 'With friction, a little goes to the thermal store on every pass.'], eq: { tex: 'E_k = ½ m v^2', say: 'kinetic store (J) = ½ × mass (kg) × speed (m/s) squared' },
      words: [['kinetic', 'Held by anything that moves.'], ['friction', 'A force that opposes sliding and warms both surfaces.']],
      predict: { q: 'How high will the ball rise on the far side?', options: ['Higher than it started', 'No higher than it started', 'It depends on its mass'], answer: 1, why: 'It can never pass its starting height. The two stores only trade the energy it began with. Mass appears in both stores, so it cancels.' },
      challenge: { text: 'Switch friction on and find where every joule ends up when the ball stops.' }, notes: ['The ball slides without rolling. A rolling ball would also store energy in its spin.', 'Air resistance is left out.'],
      actions: [{ label: 'Release from the top', do: (f) => { f.put(-2.1); f.hold(false); } }],
      tour: [{ say: 'The ball waits, high on the track.', dur: 2.6, cam: [-1, 2.4, 0, -0.15, 0.35, 13] }, { say: 'It runs down. Purple becomes blue.', dur: 5, do: (f) => f.hold(false) }, { say: 'Now with friction: some goes orange.', dur: 5, cam: [0.3, 1.9, 0, 0.25, 0.3, 10.5], do: (f, a) => a.set('friction', 1) }, { say: 'The total never changes.', dur: 5, cam: [0, 3.9, -1.5, 0.1, 0.3, 11] }] },
    { id: 'launch', title: 'Load the spring', build: buildLauncher, caption: 'A spring launcher, cut open, aimed at a bell', instruct: 'Pull the ball down the barrel, then let go.',
      body: ['Squashing a spring fills its elastic store. Letting go hands that energy to the ball.', 'Twice the squash stores four times the energy, because the distance is squared.'], eq: { tex: 'E_e = ½ k e^2', say: 'elastic store (J) = ½ × spring constant (N/m) × squash (m) squared' },
      words: [['spring constant', 'Newtons needed for each metre.'], ['elastic', 'Springs back when released.']],
      predict: { q: 'At the very top of its flight, is the ball still moving?', options: ['No, it stops for an instant', 'Yes, it still moves sideways'], answer: 1, why: 'Only the upward part of its motion has run out. The sideways part never changed, so a little stays in the kinetic jar at the top.' },
      challenge: { text: 'Send the top of the flight to bell height, 1.2 m above the barrel, within 6 cm.' }, notes: ['The spring has no mass and obeys Hooke’s law all the way.', 'Air resistance is left out. The launch is shown in slow motion.'],
      actions: [4, 6, 8, 9, 10].map((c) => ({ label: `Squash ${c} cm and launch`, do: (f) => { f.pull(c / 100); f.go(); } })),
      tour: [{ say: 'The barrel is cut open to show the spring.', dur: 3, cam: [-2.7, 1.5, 0.4, 0.12, 0.3, 6.5], do: (f) => f.pull(0) }, { say: 'Pull back: the elastic jar fills.', dur: 3, cam: [-1.6, 2.4, 0, 0.1, 0.3, 11], during: (f, t) => { if (t < 1.8 && f.sim.phase === 'held') f.pull(0.088 * ease(t / 1.6)); } }, { say: 'Let go: pink, then blue, then purple.', dur: 3.4, do: (f) => f.go() }, { say: 'It lands, and the sand keeps the warmth.', dur: 2.8, cam: [1, 2.2, 0, 0.25, 0.4, 13] }] },
    { id: 'bounce', title: 'Why bounces fade', build: buildBounce, caption: 'A ball dropped from 1.5 m', instruct: 'Drag the ball to a height, then drop it.', controls: [{ id: 'ball', label: 'Ball', type: 'choice', options: ['rubber', 'tennis', 'clay'], value: 0 }, { id: 'speed', label: 'Time', type: 'choice', options: ['real', 'slow'], value: 1 }],
      body: ['Each time it lands, the ball squashes. For a moment nearly all its energy is elastic.', 'It never gets it all back. The squashing warms the ball, so every bounce is lower than the last.'], eq: { tex: 'h_{after} = r^2 h_{before}', say: 'r is the rebound speed divided by the landing speed' },
      words: [['rebound', 'The height reached after a bounce.'], ['dissipated', 'Spread out into thermal stores, hard to use again.']],
      predict: { q: 'Where does the missing height go?', options: ['It is used up', 'Into warming the ball and floor', 'Into the air as wind'], answer: 1, why: 'Watch the orange jar: it rises at each landing and never falls. Nothing is used up. It is only spread out where it is no use for bouncing.' },
      challenge: { text: 'Make the first bounce of any ball rise to between 0.9 m and 1.0 m.' }, notes: ['The ball is a spring and a damper. Real rubber is more complicated.', 'In slow time, landings are slowed further so you can see the squash.', 'The rebound ratios were chosen for the model.'],
      actions: [{ label: 'Drop from 1.5 m', do: (f) => { f.drop(1.5); f.hold(false); } }, { label: 'Drop from 1.4 m', do: (f) => { f.drop(1.4); f.hold(false); } }],
      tour: [{ say: 'A rubber ball, held at a metre and a half.', dur: 2.6 }, { say: 'It falls: purple to blue.', dur: 1.35, do: (f) => f.hold(false) }, { say: 'It lands, and squashes.', dur: 3.4, cam: [-1.7, 1.3, 0.3, 0.1, 0.2, 7] }, { say: 'Cut open: the rubber is warmer inside.', dur: 4, cam: [-1.7, 1.4, 0.3, 0.05, 0.22, 6.5], do: (f) => f.cut(true) }, { say: 'So the next bounce is lower.', dur: 4, do: (f) => f.cut(false) }] },
    { id: 'heat', title: 'Keeping the heat in', build: buildHeating, caption: 'A kettle, and a house losing heat', instruct: 'Tap the kettle to boil it, then insulate the house.', controls: [{ id: 'wool', label: 'Insulation', type: 'choice', options: ['none', 'fitted'], value: 0 }],
      body: ['Heating a litre of water takes a surprising 4184 joules for each degree.', 'A warm house leaks to the cold outside. Insulation does not stop the leak. It slows it down.'], eq: { tex: 'ΔE = m c Δθ', say: 'thermal store change (J) = mass (kg) × specific heat capacity × temperature change (°C)' },
      words: [['specific heat capacity', 'Joules to warm one kilogram by one degree.'], ['insulation', 'Material that slows heating by conduction.']],
      predict: { q: 'With insulation fitted, the heater at a steady 20 °C must work…', options: ['just as hard', 'less hard', 'not at all'], answer: 1, why: 'At a steady temperature, the heater only replaces what leaks out. In this house insulation cuts the leak from 3900 W to 1350 W.' },
      challenge: { text: 'Boil the kettle until it clicks off, and leave the house insulated.' }, notes: ['Time runs 14 times faster than real life.', 'The house leak is one number for the whole building, chosen for the model.'],
      actions: [{ label: 'Kettle on or off', do: (f) => f.press() }],
      tour: [{ say: 'A litre of cold water. Its molecules drift.', dur: 3, cam: [-2.35, 1.2, 0.6, 0.05, 0.25, 7] }, { say: 'Switch on: they speed up as it warms.', dur: 7, do: (f) => f.press(true) }, { say: 'The house next door leaks heat all day.', dur: 3.4, cam: [2, 1.8, 0, 0.18, 0.32, 9.5] }, { say: 'Insulation slows the leak.', dur: 4, do: (f, a) => a.set('wool', 1) }] },
    { id: 'power', title: 'Same lift, less time', build: buildPower, caption: 'Two motors, two equal loads, one metre', instruct: 'Set the two times, then press START.', controls: [{ id: 'a', label: 'A', type: 'slider', min: 1, max: 10, step: 0.5, value: 4, fmt: (v) => v.toFixed(1) + ' s' }, { id: 'b', label: 'B', type: 'slider', min: 1, max: 10, step: 0.5, value: 8, fmt: (v) => v.toFixed(1) + ' s' }],
      body: ['Both motors lift the same load through the same height, so both transfer the same energy.', 'The quicker one is more powerful. Power says how fast energy is moved, not how much.'], eq: { tex: 'P = E / t', say: 'power (W) = energy transferred (J) ÷ time (s)' },
      words: [['power', 'Energy transferred each second.'], ['watt', 'One joule per second.']],
      predict: { q: 'Motor B takes twice as long as motor A. It transfers…', options: ['half the energy', 'the same energy', 'twice the energy'], answer: 1, why: 'The same 19.6 J, because the load and the height are the same. Taking twice as long halves the power, not the energy.' },
      challenge: { text: 'Make motor B exactly four times as powerful as motor A, then run them.' }, notes: ['The motors are perfectly efficient here. Real ones also warm up.', 'The kinetic energy of the moving loads is left out because it is tiny.'],
      actions: [{ label: 'Start both motors', do: (f) => f.start() }],
      tour: [{ say: 'Two equal loads: 2 kg each.', dur: 2.6, cam: [-1.5, 2, 0, 0.05, 0.25, 11.5] }, { say: 'Motor A needs 4 s. Motor B takes 8 s.', dur: 8.6, do: (f) => f.start() }, { say: 'Both jars hold the same.', dur: 3.4, cam: [2.8, 3.2, -0.6, 0.15, 0.28, 8.5] }] },
    { id: 'station', title: 'The road to the light bulb', build: buildStation, caption: 'Boiler, turbine, generator, homes. The casing is cut away.', instruct: 'Improve the station, then light more homes.', controls: [{ id: 'rate', label: 'Heat rate', type: 'slider', min: 7000, max: 11500, step: 100, value: 10500, fmt: (v) => String(v) }, { id: 'homes', label: 'Homes', type: 'choice', options: ['1', '2', '4'], value: 1 }],
      body: ['Fuel boils water, steam spins a turbine, and the turbine turns a generator.', 'Most of the energy never reaches a home. It leaves with the steam and warms the surroundings.'], eq: { tex: 'efficiency = useful / total', say: 'useful output energy ÷ total input energy' },
      words: [['turbine', 'Blades on a shaft, spun by steam.'], ['heat rate', 'Fuel energy, in Btu, used for one kilowatt-hour of electricity. Lower is better.']],
      predict: { q: 'Of every 100 J in the fuel, how many reach the wires at a heat rate of 10,500?', options: ['About 33 J', 'About 65 J', 'Nearly all'], answer: 0, why: 'About 33 J. One kilowatt-hour is 3412 Btu, and 3412 ÷ 10,500 is about a third. The other two thirds warm the surroundings.' },
      challenge: { text: 'Light all four homes at 45% efficiency or better.' }, notes: ['Losses in the power lines are left out.', 'The jars show every 100 J of fuel, whatever the number of homes.'],
      tour: [{ say: 'Burning fuel boils water into steam.', dur: 3.4, cam: [-3, 1.7, 0.4, -0.1, 0.25, 8] }, { say: 'Steam pushes the turbine’s blades around.', dur: 4, cam: [-0.8, 1.6, 0, 0.1, 0.25, 6.5] }, { say: 'The generator feeds the wires, and the homes.', dur: 3.6, cam: [2.5, 1.7, 0, 0.2, 0.28, 8] }, { say: 'A third arrives. The rest warms the surroundings.', dur: 4, cam: [-0.2, 4, -1.6, 0.05, 0.25, 10.5] }] },
  ],
  quiz: [
    { q: 'A ball rolls down a frictionless track. Its gravitational store falls by 5 J. Its kinetic store…', o: ['falls by 5 J', 'rises by 5 J', 'stays the same'], a: 1 }, { q: 'You squash a spring twice as far. Its elastic store becomes…', o: ['twice as big', 'three times as big', 'four times as big'], a: 2 },
    { q: 'A bouncing ball comes to rest. Its energy has…', o: ['been used up', 'spread into thermal stores', 'gone into the elastic store'], a: 1 }, { q: 'Warming 2 kg of water by 10 °C takes about…', o: ['84 kJ', '8.4 kJ', '840 J'], a: 0 },
    { q: 'A motor transfers 60 J in 3 s. Its power is…', o: ['180 W', '63 W', '20 W'], a: 2 }, { q: 'A station with a heat rate of 7500 Btu per kWh is about…', o: ['30% efficient', '45% efficient', '75% efficient'], a: 1 }],
  sources: [
    { value: 'g = 9.80665 m/s²', what: 'Standard gravity, used in every height sum.', quote: 'a constant defined by ISO standard 80000 as 9.80665 m/s2', where: 'Wikipedia, Standard gravity', url: 'https://en.wikipedia.org/wiki/Standard_gravity' },
    { value: 'c = 4184 J per kg per °C', what: 'Specific heat capacity of water.', quote: 'Water has to absorb 4,184 Joules of heat', where: 'USGS Water Science School', url: 'https://www.usgs.gov/special-topics/water-science-school/science/specific-heat-capacity-and-water' },
    { value: '6 m/s', what: 'A typical cycling speed.', quote: 'walking 1.5 m/s, running 3 m/s, cycling 6 m/s', where: 'Study Mind, Speed', url: 'https://studymind.co.uk/notes/speed/' },
    { value: '10,500 and 7,500 Btu per kWh', what: 'Heat rates and the efficiencies they give.', quote: 'if the heat rate is 10,500 Btu, the efficiency is 33%', where: 'US Energy Information Administration', url: 'https://www.eia.gov/tools/faqs/faq.php?id=107&t=3' },
    { value: 'The energy equations', what: 'Kinetic, elastic, gravitational and thermal stores, power, efficiency.', quote: 'cannot be created or destroyed', ...AQA }],
  chosen: [{ value: 'Book 1 kg at 1.5 m, bicycle and rider 85 kg', what: 'Lesson 1. Round numbers for everyday things.' }, { value: 'Tea 250 g at 60 °C above the room, battery 1.5 V and 2.5 A h', what: 'Lesson 1. Typical sizes, not measured.' }, { value: 'Spring 200 N/m, ball 50 g, barrel at 75°', what: 'Lesson 3. Chosen so the flight fits the page.' }, { value: 'Rebound ratios 0.82, 0.73 and 0.30', what: 'Lesson 4. Rubber, tennis, clay.' }, { value: 'Kettle 2200 W with 1 kg of water', what: 'Lessons 5 and 6.' }, { value: 'House leak 260 W per °C, or 90 insulated', what: 'Lesson 5. Room 20 °C, outside 5 °C.' }, { value: 'Loads of 2 kg, lifted 1 m', what: 'Lesson 6.' }],
};
