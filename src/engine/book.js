// The desk, the open book, its turning leaf and its paper flap.
import * as THREE from 'three';
import { PW, PH, FLAP, flapFront } from './typeset.js';
import { ease, clamp } from './stage.js';
export const W = 10, H = 13;
const lift = (d) => 0.8 * (1 - Math.exp(-d * 2.4)) + 0.1 * Math.sin(Math.PI * clamp(d / W));

export function makeBook(scene, theme) {
  const g = new THREE.Group(); scene.add(g);
  const std = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
  // desk: wood grain and a felt mat, both painted
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const wood = paint(1024, 1024, (x) => { x.fillStyle = theme.desk; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 900; i++) { const y = Math.random() * 1024; x.strokeStyle = `rgba(${Math.random() < 0.5 ? '70,48,26' : '255,244,224'},${Math.random() * 0.1})`; x.lineWidth = 0.5 + Math.random() * 2; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(340, y + Math.random() * 12 - 6, 680, y + Math.random() * 12 - 6, 1024, y); x.stroke(); } for (const y of [250, 640, 900]) { x.fillStyle = 'rgba(50,34,20,.3)'; x.fillRect(0, y, 1024, 2); } });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(3, 3);
  const felt = paint(512, 512, (x) => { x.fillStyle = theme.mat; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.07})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 1.5); } });
  felt.wrapS = felt.wrapT = THREE.RepeatWrapping; felt.repeat.set(4, 3);
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(130, 100), std('#fff', { map: wood })); desk.rotation.x = -Math.PI / 2; desk.position.y = -0.32; desk.receiveShadow = true; g.add(desk);
  const rr = (w, h, r) => { const s = new THREE.Shape(), a = -w / 2, b = -h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r); s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h); s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b); return s; };
  const mg = new THREE.ExtrudeGeometry(rr(29, 19, 0.8), { depth: 0.1, bevelEnabled: false }); { const uv = mg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 7, uv.getY(i) / 6); }
  const mat = new THREE.Mesh(mg, std('#fff', { map: felt })); mat.rotation.x = -Math.PI / 2; mat.position.y = -0.3; mat.receiveShadow = mat.castShadow = true; g.add(mat);
  // cloth covers, page blocks, ribbon
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(W + 0.45, 0.16, H + 0.6), std(theme.cover)); c.position.set(s * (W + 0.45) / 2, -0.1, 0); c.castShadow = c.receiveShadow = true; g.add(c);
    const sh = new THREE.Shape(); sh.moveTo(0, -0.02); for (let i = 0; i <= 40; i++) sh.lineTo(s * W * i / 40, lift(W * i / 40) - 0.012); sh.lineTo(s * (W + 0.14), -0.02); sh.lineTo(0, -0.02);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false }); eg.translate(0, 0, -H / 2);
    const leaves = paint(64, 256, (x) => { x.fillStyle = '#e9e1cf'; x.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 5) { x.fillStyle = `rgba(110,92,64,${0.12 + Math.random() * 0.22})`; x.fillRect(0, y, 64, 1.6); } }); leaves.wrapS = leaves.wrapT = THREE.RepeatWrapping; leaves.repeat.set(1, 1.2);
    const b = new THREE.Mesh(eg, std('#fff', { map: leaves, side: THREE.DoubleSide })); b.castShadow = b.receiveShadow = true; g.add(b);
  }
  const rib = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.2, 1, 12), std(theme.ribbon, { side: THREE.DoubleSide })); { const p = rib.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const t = (1.6 - p.getY(i)) / 3.2; p.setXYZ(i, p.getX(i) + Math.sin(t * 5) * 0.12 * t, 0.12 - 0.33 * ease(t * 2.2) + 0.03, H / 2 - 0.2 + t * 3); } rib.geometry.computeVertexNormals(); } rib.castShadow = true; g.add(rib);

  const N = 44, M = 4;
  function leafGeo(back) { const q = new THREE.PlaneGeometry(1, 1, N, M), uv = q.attributes.uv; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) uv.setXY(j * (N + 1) + i, back ? 1 - i / N : i / N, 1 - j / M); return q; }
  function shape(q, t) { // t = 0 lies on the right, 1 on the left
    const p = q.attributes.position;
    for (let j = 0; j <= M; j++) { const z = j / M - 0.5, tt = clamp(t + 0.05 * z * Math.sin(Math.PI * t)); let x = 0, y = 0; for (let i = 0; i <= N; i++) { const s = i / N, a = Math.PI * ease(clamp(tt * 1.45 - 0.45 * (1 - s) * (1 - tt * 0.2) - 0.09 * tt * (1 - s))); if (i) { x += Math.cos(tt >= 1 ? Math.PI : a) * W / N; y += Math.sin(tt >= 1 ? Math.PI : a) * W / N; } p.setXYZ(j * (N + 1) + i, x, y + lift(s * W) + 0.008, z * H); } }
    p.needsUpdate = true; q.computeVertexNormals();
  }
  const pageTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  const blank = document.createElement('canvas'); blank.width = PW; blank.height = PH;
  const mk = (side, back) => { const q = leafGeo(back), m = new THREE.Mesh(q, std('#fff', { map: pageTex(blank), side })); m.receiveShadow = true; g.add(m); return m; };
  const right = mk(THREE.FrontSide, false), left = mk(THREE.BackSide, true), front = mk(THREE.FrontSide, false), rear = mk(THREE.BackSide, true);
  shape(right.geometry, 0); shape(left.geometry, 1); front.visible = rear.visible = false; front.castShadow = true;
  const put = (m, page) => { m.userData.page = page; m.material.map.dispose(); m.material.map = pageTex(page.c); };

  // the flap
  const fg = new THREE.PlaneGeometry(1, 1, 14, 6), flap = new THREE.Mesh(fg, std('#fff', { side: THREE.DoubleSide, map: pageTex(flapFront(false)) })); flap.castShadow = true; g.add(flap);
  let fy = 0, fo = 0, fwant = 0, picked = null;
  function shapeFlap() { const p = fg.attributes.position, w = FLAP.w / PW * W, h = FLAP.h / PH * H, x0 = -W + FLAP.x / PW * W, z0 = -H / 2 + fy / PH * H; for (let j = 0; j <= 6; j++) for (let i = 0; i <= 14; i++) { const x = x0 + w * i / 14, a = 2.7 * ease(fo) * (0.8 + 0.2 * j / 6), r = h * j / 6; p.setXYZ(j * 15 + i, x, lift(-x) + 0.035 + Math.sin(a) * r, z0 + Math.cos(a) * r); } p.needsUpdate = true; fg.computeVertexNormals(); }
  const B = {
    group: g, left, right, flap, lift,
    set(L, R) { if (L) put(left, L); if (R) put(right, R); },
    showFlap(y, isPicked, open) { flap.visible = y !== undefined; if (y === undefined) return; fy = y; fwant = open ? 1 : 0; fo = fwant; if (picked !== isPicked) { picked = isPicked; flap.material.map.dispose(); flap.material.map = pageTex(flapFront(isPicked)); } shapeFlap(); },
    lockFlap(isPicked) { if (picked !== isPicked) { picked = isPicked; flap.material.map.dispose(); flap.material.map = pageTex(flapFront(isPicked)); } },
    toggleFlap() { fwant = fwant ? 0 : 1; return !!fwant; },
    turning: false,
    turn(dir, L, R, fast) { // resolves when the leaf has landed
      const oldL = left.userData.page, oldR = right.userData.page; flap.visible = false;
      if (dir > 0) { put(front, oldR); put(rear, L); put(right, R); } else { put(front, R); put(rear, oldL); put(left, L); }
      front.visible = rear.visible = true; B.turning = true; let t = 0; const dur = fast ? 0.01 : 1.05;
      return new Promise((res) => { B.step = (dt) => { t = Math.min(1, t + dt / dur); const k = dir > 0 ? ease(t) : 1 - ease(t); shape(front.geometry, k); rear.geometry.attributes.position.copy(front.geometry.attributes.position); rear.geometry.attributes.position.needsUpdate = true; rear.geometry.attributes.normal.copy(front.geometry.attributes.normal); rear.geometry.attributes.normal.needsUpdate = true; if (t >= 1) { front.visible = rear.visible = false; if (dir > 0) put(left, L); else put(right, R); B.step = null; B.turning = false; res(); } }; });
    },
    step: null,
    tick(dt) { B.step?.(dt); if (Math.abs(fo - fwant) > 0.001) { fo += Math.sign(fwant - fo) * Math.min(Math.abs(fwant - fo), dt * 1.7); shapeFlap(); } },
  };
  return B;
}
