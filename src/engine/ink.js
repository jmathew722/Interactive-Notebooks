// The drawing style: paper-white fills hatched by how dark they are, wobbly ink edges, and a heavier silhouette.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

export const INK = '#1a2132';
export const PAPER = '#f3efe6';
export const screen = { value: new THREE.Vector2(1280, 720) }; // CSS pixels, shared by every silhouette

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const reseed = (s) => { seed = s; };

/** Hatched paper. round: 1 = lines along a round body, 2 or 3 = rings around a pipe along y or x. `u` holds the stage's shared uniforms: rise 0 = a flat outline, 1 = fully shaded. */
export function hatch(u, { color = PAPER, density = 9, round = false, slant = 0.35, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshLambertMaterial({ color, side, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uRise: u.rise, uDen: { value: density }, uSlant: { value: slant }, uRound: { value: +round } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vOP; varying vec3 vON;
        uniform float uRise, uDen, uSlant, uRound;
        float hash2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        float stroke(float c, float w){
          float f = fwidth(c); float d = abs(fract(c) - .5);
          return (1. - smoothstep(w*.5, w*.5 + f*1.1, d)) * (1. - smoothstep(.35, .8, f));
        }`)
      .replace('#include <opaque_fragment>', `
        if (uRise < .999 && hash2(floor(gl_FragCoord.xy)) > uRise * 1.25 - .02) discard;
        vec3 LW = vec3(.3,.59,.11);
        float lum = dot(outgoingLight, LW) / max(dot(diffuseColor.rgb, LW), .05);
        vec3 an = abs(vON);
        vec2 hp = an.y > .7 ? vOP.xz : (an.x > an.z ? vOP.zy : vOP.xy);
        if (uRound > 2.5) hp = vec2(vOP.x * .8, (vOP.y + vOP.z) * .5); else if (uRound > 1.5) hp = vec2(vOP.y * .8, (vOP.x + vOP.z) * .5); else if (uRound > .5) hp = vec2((vOP.x + vOP.z) * .72, vOP.y * .4);
        float wob = sin(hp.x*1.9 + hp.y*2.7) * .022 + sin(hp.y*6.1 - hp.x*3.3) * .008;
        float dark = clamp(1.02 - lum, 0., 1.);
        float a = stroke((hp.x + hp.y*uSlant + wob) * uDen, dark * .34) * smoothstep(.1, .3, dark);
        float b = stroke((hp.x*.55 - hp.y*.9 + wob) * uDen * .9, dark * .3) * smoothstep(.5, .72, dark);
        outgoingLight = mix(outgoingLight, vec3(.055,.07,.11), clamp(a + b, 0., 1.) * .58);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'hatch';
  return m;
}

const lineMats = new Map();
export function lineMat(width = 1.6, color = INK) {
  const k = width + color;
  if (!lineMats.has(k)) lineMats.set(k, new LineMaterial({ color, linewidth: width, clipping: true }));
  return lineMats.get(k);
}

/** Pairs of points -> hand-drawn segments: each is cut in pieces, nudged, and runs slightly past its corner. */
export function wobble(pairs, amount = 0.012, over = 0.035) {
  const out = [];
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i], b = pairs[i + 1], d = b.clone().sub(a), L = d.length();
    if (L < 1e-5) continue;
    d.divideScalar(L);
    const ext = L > 0.4 ? over * (0.5 + rnd()) : 0;
    const p0 = a.clone().addScaledVector(d, -ext), p1 = b.clone().addScaledVector(d, ext);
    const n = L > 0.4 ? Math.min(6, Math.ceil(L / 0.6)) : 1;
    let prev = p0;
    for (let k = 1; k <= n; k++) {
      const q = p0.clone().lerp(p1, k / n);
      if (k < n) q.add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(amount * 2));
      out.push(prev.x, prev.y, prev.z, q.x, q.y, q.z);
      prev = q;
    }
  }
  return out;
}
export function strokes(flat, width = 1.6, color = INK) {
  const g = new LineSegmentsGeometry();
  g.setPositions(flat);
  const l = new LineSegments2(g, lineMat(width, color));
  l.userData.count = flat.length / 6;
  l.frustumCulled = false;
  return l;
}
export function edges(geo, { angle = 28, width = 1.6, wob = 0.012, over = 0.035 } = {}) {
  const p = new THREE.EdgesGeometry(geo, angle).attributes.position, v = [];
  for (let i = 0; i < p.count; i++) v.push(new THREE.Vector3().fromBufferAttribute(p, i));
  return v.length ? strokes(wobble(v, wob, over), width) : null;
}
export function polyline(points, width = 1.6, color = INK) {
  const f = [];
  for (let i = 1; i < points.length; i++) f.push(...points[i - 1].toArray(), ...points[i].toArray());
  return strokes(f, width, color);
}
export const ring = (r, y = 0, n = 40, jitter = 0.006) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (i / n) * Math.PI * 2 + 0.05, q = r * (1 + (i === n ? 0.012 : (Math.sin(i * 2.1) * jitter)));
  return new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
});

/** Silhouette for round shapes: the back faces, pushed out by a fixed number of screen pixels. */
export function hull(geo, u, px = 1.9) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, clipping: true,
    uniforms: { uPx: { value: px }, uRes: screen, uDraw: u.draw, uInk: { value: new THREE.Color(INK) } },
    vertexShader: `uniform float uPx, uDraw; uniform vec2 uRes;
      #include <clipping_planes_pars_vertex>
      void main(){
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.);
        vec4 p = projectionMatrix * mvPosition;
        vec3 n = normalize(normalMatrix * normal);
        vec2 o = n.xy; float l = length(o); o = l > 1e-4 ? o / l : vec2(0.);
        p.xy += o * uPx * smoothstep(.45, 1., uDraw) * 2. / uRes * p.w;
        gl_Position = p;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `uniform vec3 uInk; uniform float uDraw;
      #include <clipping_planes_pars_fragment>
      void main(){
        #include <clipping_planes_fragment>
        if (uDraw < .5) discard;
        gl_FragColor = vec4(uInk, 1.);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(geo, mat);
}
