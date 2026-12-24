// A stage is one lesson's 3D figure: it is first drawn flat on the page, then swings up off the paper.
import * as THREE from 'three';
import { hatch, hull, edges, polyline, ring, strokes, wobble, INK, PAPER, reseed } from './ink.js';

/** Set stage.look = 'plain' for white cards, sans-serif lettering and smooth parts, the look of a printed lab manual. */
export const PLAIN = 'Arial, Helvetica, "Liberation Sans", sans-serif';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t = clamp(t), t * t * (3 - 2 * t));

export function fmt(v, unit = 'J') {
  const a = Math.abs(v);
  if (unit === 'J' || unit === 'W' || unit === 'Pa') {
    if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 0 : 1) + ' M' + unit;
    if (a >= 1e4) return (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + ' k' + unit;
  }
  return (a < 0.005 ? '0' : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + unit;
}

export class Stage {
  constructor(seed = 11) {
    reseed(seed * 7919 + 13);
    this.group = new THREE.Group();
    this.u = { rise: { value: 0 }, draw: { value: 0 }, time: { value: 0 } };
    this.lines = []; this.handles = []; this.tickers = []; this.lights = []; this.disposables = [];
    this.setRise(0); this.setDraw(0);
  }
  setRise(r) {
    this.u.rise.value = r;
    const e = ease(r);
    this.group.rotation.x = -Math.PI / 2 * (1 - e);
    this.group.scale.set(1, 1, lerp(0.004, 1, e));
    this.group.position.set(5, 0.95, lerp(3.3, 0.35, e));
    for (const l of this.lights) l.obj.intensity = l.level * e;
  }
  setDraw(d) {
    this.u.draw.value = d;
    for (const l of this.lines) l.geometry.instanceCount = Math.ceil(l.userData.count * clamp(d));
  }
  track(l) { if (l) { this.lines.push(l); l.geometry.instanceCount = Math.ceil(l.userData.count * clamp(this.u.draw.value)); } return l; }

  /** The base primitive: geometry -> hatched fill + ink. */
  solid(geo, o = {}) {
    if (this.look === 'plain') o = { ...o, density: 120 }; // smooth, evenly coloured parts
    const g = new THREE.Group();
    if (o.fill !== false) {
      const m = new THREE.Mesh(geo, hatch(this.u, o));
      m.castShadow = o.cast !== false; m.receiveShadow = true;
      g.add(m); g.fill = m;
    }
    if (o.round && o.hull !== false) { g.hull = hull(geo, this.u, o.px ?? 1.9); g.add(g.hull); }
    if (o.edges !== false) { const l = this.track(edges(geo, o)); if (l) { g.add(l); g.ink = l; } }
    if (o.at) g.position.set(...o.at);
    (o.in ?? this.group).add(g);
    return g;
  }
  box(w, h, d, o = {}) { const q = new THREE.BoxGeometry(w, h, d); if (!o.centre) q.translate(0, h / 2, 0); return this.solid(q, o); }
  cyl(r0, r1, h, o = {}) { const q = new THREE.CylinderGeometry(r1, r0, h, o.seg ?? 40, 1, !!o.open); if (!o.centre) q.translate(0, h / 2, 0); return this.solid(q, { round: true, ...o }); }
  ball(r, o = {}) { return this.solid(new THREE.SphereGeometry(r, 40, 28), { round: true, edges: false, density: 6 / Math.max(r, 0.4), ...o }); }
  lathe(profile, o = {}) { return this.solid(new THREE.LatheGeometry(profile.map((p) => new THREE.Vector2(...p)), 48), { round: true, side: THREE.DoubleSide, ...o }); }
  tube(pts, r, o = {}) { const c = new THREE.CatmullRomCurve3(pts, !!o.closed); return this.solid(new THREE.TubeGeometry(c, o.steps ?? 60, r, 10, !!o.closed), { round: true, edges: false, ...o }); }
  slab(outline, depth, o = {}) { // an outline in x,y pushed along z, centred
    const s = new THREE.Shape(outline.map((p) => new THREE.Vector2(...p)));
    const q = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); q.translate(0, 0, -depth / 2);
    return this.solid(q, { angle: 20, ...o });
  }
  line(pts, o = {}) { const l = this.track(polyline(pts, o.width ?? 1.4, o.color ?? INK)); if (o.at) l.position.set(...o.at); (o.in ?? this.group).add(l); return l; }
  dashes(a, b, n = 24, o = {}) {
    const f = []; for (let i = 0; i < n; i++) f.push(...a.clone().lerp(b, i / n).toArray(), ...a.clone().lerp(b, (i + 0.55) / n).toArray());
    const l = this.track(strokes(f, o.width ?? 1.1)); (o.in ?? this.group).add(l); return l;
  }
  spring(r, turns, o = {}) { // unit height; scale.y sets its length
    const p = []; const n = turns * 18;
    for (let i = 0; i <= n; i++) { const a = (i / 18) * Math.PI * 2; p.push(V(Math.cos(a) * r, i / n, Math.sin(a) * r)); }
    return this.line(p, { width: 2, ...o });
  }
  light(color, at, level = 12, dist = 9) {
    const l = new THREE.PointLight(color, 0, dist, 1.7); l.position.set(...at); this.group.add(l);
    const rec = { obj: l, level }; this.lights.push(rec);
    rec.set = (v) => { rec.level = v; l.intensity = v * ease(this.u.rise.value); };
    return rec;
  }

  /** A paper card with printed words and a hand-written value. */
  card(w, h, draw, o = {}) {
    const c = document.createElement('canvas'), k = o.res ?? 170; c.width = Math.round(w * k); c.height = Math.round(h * k);
    const ctx = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }));
    mesh.castShadow = true;
    const frame = this.track(strokes(wobble([V(-w / 2, -h / 2), V(w / 2, -h / 2), V(w / 2, -h / 2), V(w / 2, h / 2), V(w / 2, h / 2), V(-w / 2, h / 2), V(-w / 2, h / 2), V(-w / 2, -h / 2)], 0.006, 0.02), 1.2));
    const g = new THREE.Group(); g.add(mesh); if (o.frame !== false) g.add(frame); if (o.at) g.position.set(...o.at); (o.in ?? this.group).add(g);
    let last;
    g.say = (...a) => { const key = a.join('|'); if (key === last) return; last = key; if (o.bg === null) ctx.clearRect(0, 0, c.width, c.height); else { ctx.fillStyle = o.bg ?? (this.look === 'plain' ? '#ffffff' : '#f7f0dc'); ctx.fillRect(0, 0, c.width, c.height); } ctx.save(); ctx.scale(k, k); draw(ctx, w, h, ...a); ctx.restore(); tex.needsUpdate = true; };
    this.tickers.push(() => { mesh.material.opacity = ease(this.u.rise.value * 1.4); });
    this.disposables.push(tex);
    return g;
  }
  tag(title, w = 1.5, o = {}) { // title above, big hand-written number below
    const F = this.look === 'plain' ? PLAIN : null;
    const g = this.card(w, o.h ?? 0.72, (x, W, H, val, sub) => {
      x.fillStyle = INK; x.textBaseline = 'alphabetic';
      x.font = `700 0.17px ${F ?? '"Source Serif 4"'}`; x.fillText(title, 0.09, 0.21);
      let q = clamp((H - (sub ? 0.4 : 0.32)) * 1.0, 0.34, F ? 0.48 : 0.62); do { x.font = F ? `${q}px ${F}` : `600 ${q}px Caveat`; q -= 0.02; } while (q > 0.2 && x.measureText(val ?? '').width > W - 0.16); x.fillText(val ?? '', 0.1, H - (sub ? 0.235 : 0.12));
      if (sub) { let r = 0.128; do { x.font = F ? `${r}px ${F}` : `italic 400 ${r}px "Source Serif 4"`; r -= 0.004; } while (r > 0.08 && x.measureText(sub).width > W - 0.14); x.fillStyle = '#5b5a5c'; x.fillText(sub, 0.09, H - 0.06); }
    }, o);
    return g;
  }

  /** Make something draggable or tappable. onDrag gets a point in stage space on the plane z = depth. */
  handle(obj, o) { const h = { obj, ...o }; this.handles.push(h); obj.traverse((c) => { c.userData.handle = h; }); return h; }
  /** Cut a node open along a plane given in stage space. */
  cutter(node) {
    const plane = new THREE.Plane(), mats = new Set();
    node.traverse((c) => { if (c.material) { const m = c.material.clone(); if (c.material.onBeforeCompile) { m.onBeforeCompile = c.material.onBeforeCompile; m.customProgramCacheKey = c.material.customProgramCacheKey; } if (c.isLineSegments2) { m.clipping = true; } else if (m.isShaderMaterial) { m.uniforms = c.material.uniforms; } c.material = m; mats.add(m); if (m.isMeshLambertMaterial) m.side = THREE.DoubleSide; } });
    const st = this;
    return (on, point, normal) => {
      if (on) { st.group.updateWorldMatrix(true, false); const p = point.clone().applyMatrix4(st.group.matrixWorld), n = normal.clone().transformDirection(st.group.matrixWorld); plane.setFromNormalAndCoplanarPoint(n, p); }
      for (const m of mats) m.clippingPlanes = on ? [plane] : null;
    };
  }
  tick(dt, cam) { this.u.time.value += dt; for (const f of this.tickers) f(dt, cam); }
  dispose() {
    this.group.traverse((o) => { o.geometry?.dispose?.(); if (o.material && !o.isLineSegments2) o.material.dispose?.(); });
    for (const d of this.disposables) d.dispose(); this.group.removeFromParent();
  }
}

export const COLORS = {
  gravitational: '#7b3ff2', kinetic: '#1d84ff', elastic: '#ef2a9b', thermal: '#ff6b14', chemical: '#1fb85a',
  magnetic: '#e0283c', electrostatic: '#12b5d0', nuclear: '#f2bd12', electrical: '#f2bd12', pressure: '#7b3ff2', light: '#f2bd12',
};

/** A shelf of glass jars. Each jar's level is one quantity; arcs show which jar is feeding which. */
export function jarRack(st, jars, o = {}) {
  const pitch = o.pitch ?? 1.62, r = o.r ?? 0.52, H = o.h ?? 1.45, rows = o.rows ?? 1, per = Math.ceil(jars.length / rows);
  const W = per * pitch + 0.3, [X, Y, Z] = o.at ?? [0, 3.2, -1.9], rowH = H + 1.25;
  const g = new THREE.Group(); g.position.set(X, 0, Z); st.group.add(g);
  const D = 1.45, items = [], byKey = {};
  for (let q = 0; q < rows; q++) st.box(W, 0.16, D, { in: g, at: [0, Y + (rows - 1 - q) * rowH - 0.16, 0] });
  if (o.legs !== false) for (const s of [-1, 1]) st.box(0.16, rows > 1 ? Y + (rows - 1) * rowH + 1.1 : Y - 0.16, D * 0.92, { in: g, at: [s * (W / 2 + (rows > 1 ? 0.08 : -0.3)), 0, 0] });
  const vert = 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  jars.forEach((j, i) => {
    const row = Math.floor(i / per), col = i % per;
    const x = (col - (per - 1) / 2) * pitch, y = Y + (rows - 1 - row) * rowH;
    const jar = new THREE.Group(); jar.position.set(x, y, 0); g.add(jar);
    st.line(ring(r, 0.03), { in: jar, width: 1.5 }); st.line(ring(r, H), { in: jar, width: 1.7 }); st.line(ring(r * 1.08, H + 0.12), { in: jar, width: 1.7 }); st.line(ring(r * 0.98, H + 0.1), { in: jar, width: 0.9 });
    const sides = st.line([V(-r, 0.03), V(-r, H * 0.5), V(-r * 1.01, H)], { in: jar, width: 1.6 }), s2 = st.line([V(r, 0.03), V(r * 1.01, H * 0.6), V(r, H)], { in: jar, width: 1.6 });
    const glint = st.line([V(-r * 0.66, H * 0.86, 0), V(-r * 0.66, H * 0.5, 0)], { in: jar, width: 1 });
    const color = new THREE.Color(j.color ?? COLORS[j.key]);
    const mat = new THREE.ShaderMaterial({ uniforms: { c: { value: color }, t: st.u.time, lv: { value: 0 }, ph: { value: i * 3.7 } }, vertexShader: vert, fragmentShader: `
      uniform vec3 c; uniform float t, lv, ph; varying vec3 vP; varying vec3 vN;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5); }
      void main(){ float top = step(.5, vN.y*vN.y > .25 && vP.y > .98 ? 1. : 0.);
        float a = atan(vP.z, vP.x)*2.2; float y = vP.y*lv*6. - t*.55 + ph; vec2 id = floor(vec2(a, y)); vec2 f = fract(vec2(a,y)) - .5 - (vec2(h(id), h(id+7.))-.5)*.5;
        float bub = step(.62, h(id+3.)) * (1. - smoothstep(.07, .12, length(f))) * (1.-top);
        vec3 col = c * (.78 + .3*vP.y); col = mix(col, c*1.12 + .1, top); col = mix(col, vec3(1.), bub*.42);
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }` });
    const lg = new THREE.CylinderGeometry(r * 0.9, r * 0.9, 1, 36); lg.translate(0, 0.5, 0);
    const liquid = new THREE.Mesh(lg, mat); liquid.position.y = 0.06; jar.add(liquid);
    const card = st.tag(j.name, j.cardW ?? pitch * 0.88, { in: jar, at: [0, -0.62, D / 2 + 0.03], h: 0.74 });
    const it = { ...j, x: X + x, y, z: Z, jar, liquid, mat, card, shown: 0, value: 0, prev: null, rate: 0, turn: [sides, s2, glint], color };
    items.push(it); byKey[j.key] = it;
  });
  const arcs = {};
  function arc(a, b) {
    const k = a.key + '>' + b.key; if (arcs[k]) return arcs[k];
    const A = V(a.x, a.y + H * 0.92, a.z), B = V(b.x, b.y + H * 0.92, b.z), dx = Math.abs(B.x - A.x), up = 0.75 + dx * 0.12;
    const curve = new THREE.CatmullRomCurve3([A, A.clone().add(V(0, up * 0.75, 0.02)), A.clone().lerp(B, 0.5).add(V(0, up * 1.25 + Math.abs(A.y - B.y) * 0.3, 0.1)), B.clone().add(V(0, up * 0.75, 0.02)), B]);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: a.color }, b: { value: b.color }, k: { value: 0 }, t: st.u.time },
      vertexShader: 'uniform float k,t; varying vec2 vUv; void main(){ vUv=uv; float w = 1. + .3*sin(uv.x*20. - t*9.); gl_Position = projectionMatrix*modelViewMatrix*vec4(position + normal*(.018 + .065*k*w), 1.); }',
      fragmentShader: 'uniform vec3 a,b; uniform float k,t; varying vec2 vUv; void main(){ vec3 c = mix(a,b,smoothstep(.25,.75,vUv.x)); float d = smoothstep(.75,1.,fract(vUv.x*5. - t*1.4)); gl_FragColor = vec4(mix(c, vec3(1.), d*.35), smoothstep(0.,.2,k)); \n#include <colorspace_fragment>\n }' });
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 50, 0.012, 10), m); mesh.renderOrder = 3; st.group.add(mesh);
    return (arcs[k] = { mesh, m, k: 0, want: 0 });
  }
  const glow = o.glow === false ? null : st.light('#ffffff', [X, Y + H * 0.7, Z + 0.7], 0, 8);
  const mix = new THREE.Color();
  let manual = null;
  const rack = {
    items, byKey, group: g,
    /** values in the jars' units; jumped = true when the state was reset, so no flow is drawn */
    set(vals, jumped) { for (const it of items) if (vals[it.key] !== undefined) { it.value = vals[it.key]; if (jumped) it.prev = it.value; } },
    say(key, val, sub) { byKey[key].text = [val, sub]; },
    /** steady transfers, for figures whose stores do not visibly empty: [[from, to, strength 0..1], ...] */
    flows(list) { manual = list; },
  };
  st.tickers.push((dt, cam) => {
    let out = 0; mix.setRGB(0, 0, 0); let amt = 0;
    for (const it of items) {
      const f = clamp(it.value / it.max); it.shown = lerp(it.shown, f, 1 - Math.exp(-dt * 14));
      const s = Math.max(0.0001, it.shown * (H - 0.16)) * clamp(st.u.rise.value * 3 - 2); it.liquid.scale.set(1, Math.max(s, 1e-4), 1); it.liquid.visible = s > 0.008; it.mat.uniforms.lv.value = s;
      if (it.prev === null) it.prev = it.value;
      it.rate = lerp(it.rate, dt > 0 ? (it.value - it.prev) / dt / it.max : 0, 0.25); it.prev = it.value;
      if (it.rate < 0) out -= it.rate;
      mix.add(new THREE.Color(it.color).multiplyScalar(it.shown)); amt += it.shown;
      it.card.say(it.text ? it.text[0] : fmt(it.value, it.unit ?? 'J'), it.text ? it.text[1] ?? '' : it.sub ?? '');
      if (cam) { it.jar.getWorldPosition(tmp); const a = Math.atan2(cam.position.x - tmp.x, cam.position.z - tmp.z); for (const l of it.turn) l.rotation.y = a; }
    }
    for (const k in arcs) arcs[k].want = 0;
    if (manual) for (const [a, b, s] of manual) arc(byKey[a], byKey[b]).want = s;
    else if (out > 0.02) for (const a of items) if (a.rate < -0.02) for (const b of items) if (b.rate > 0.02) { const share = (-a.rate / out) * b.rate; if (share > 0.015) arc(a, b).want = clamp(share * 1.1, 0.12, 1); }
    for (const k in arcs) { const q = arcs[k]; q.k = lerp(q.k, q.want, 1 - Math.exp(-dt * 9)); q.m.uniforms.k.value = q.k; q.mesh.visible = q.k > 0.02 && st.u.rise.value > 0.9; }
    if (glow) { if (amt > 0.01) glow.obj.color.copy(mix.multiplyScalar(1 / amt)); glow.set(Math.min(amt, 1) * (o.glow ?? 9)); }
  });
  const tmp = V();
  return rack;
}
