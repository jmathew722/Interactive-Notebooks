// Runs a notebook: turns pages, raises figures, plays the guided tour, and passes the reader's hands to the physics.
import * as THREE from 'three';
import { screen } from './ink.js';
import { Stage, V, ease, clamp, lerp } from './stage.js';
import { makeBook, W, H } from './book.js';
import * as T from './typeset.js';
import { sfx, setSound, soundOn } from './sound.js';
import { reportPage, reportHTML, moves } from './report.js';
import { svg } from './math.js';
import { html } from './rich.js';
import css from './style.css';
import serif from '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2';
import serifI from '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-italic.woff2';
import greek from '@fontsource-variable/source-serif-4/files/source-serif-4-greek-wght-normal.woff2';
import greekI from '@fontsource-variable/source-serif-4/files/source-serif-4-greek-wght-italic.woff2';
import hand from '@fontsource/caveat/files/caveat-latin-600-normal.woff2';

const I = { menu: 'M4 7h16M4 12h16M4 17h10', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', text: 'M5 4h14v16H5zM9 9h6M9 13h6', sound: 'M4 10v4h4l5 4V6l-5 4zM17 9c1.5 2 1.5 4 0 6', mute: 'M4 10v4h4l5 4V6l-5 4zM17 10l4 4M21 10l-4 4', night: 'M12 4a8 8 0 100 16zM12 4a8 8 0 010 16', view: 'M3 12c5-8 13-8 18 0-5 8-13 8-18 0zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5' };
const el = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const k in a) k in e && k !== 'list' ? (e[k] = a[k]) : e.setAttribute(k, a[k]); e.append(...kids); return e; };
const icon = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };

export async function openNotebook(B) {
  document.head.append(el('style', { textContent: css })); document.title = B.title;
  const load = el('div', { className: 'load' }, B.title); document.body.append(load);
  const GR = 'U+0370-03FF'; for (const [n, u, o] of [['Source Serif 4', greek, { weight: '200 900', unicodeRange: GR }], ['Source Serif 4', greekI, { weight: '200 900', style: 'italic', unicodeRange: GR }], ['Source Serif 4', serif, { weight: '200 900' }], ['Source Serif 4', serifI, { weight: '200 900', style: 'italic' }], ['Caveat', hand, { weight: '600' }]]) { const f = new FontFace(n, `url(${u})`, o); document.fonts.add(await f.load()); }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'notebook:' + B.id; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* storage is off */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* storage is off */ } };
  B.chapters?.forEach((c) => c.lessons.forEach((l) => { l.chapter = c; })); if (B.chapters) { B.lessons = B.chapters.flatMap((c) => c.lessons); let q = 1; for (const c of B.chapters) { c.at = q; q += c.lessons.length; } }
  for (const l of B.lessons) if (l.pages) l.controls = l.pages.flat().filter((b) => b[0] === 'ctl').flatMap((b) => b[1]);
  const S = (id) => (mem[id] ??= {});

  const canvas = el('canvas', { className: 'view', tabIndex: 0 }); canvas.setAttribute('aria-label', B.title + ', a 3D notebook. Use the text view for a plain version.');
  document.body.prepend(canvas, el('div', { className: 'veil' }));
  let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { load.textContent = 'This notebook needs WebGL, which this browser has switched off.'; return; }
  R.localClippingEnabled = true; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
  const hemi = new THREE.HemisphereLight('#f6f8ff', '#e8e2d8', 1.35), fill = new THREE.DirectionalLight('#ffffff', 0.75), sun = new THREE.DirectionalLight('#fffaf1', 1.62), lamp = new THREE.PointLight('#ffc880', 0, 60, 1.2);
  sun.position.set(-15, 27, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 5, far: 60 });
  lamp.position.set(-3, 14, 3); fill.position.set(3, 5, 20); scene.add(hemi, fill, sun, lamp);
  const book = makeBook(scene, B.theme);
  { // soft window light across the desk
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.filter = 'blur(13px)'; x.fillStyle = 'rgba(38,28,18,.5)'; x.beginPath(); x.moveTo(200, -40); x.lineTo(560, 60); x.lineTo(560, 215); x.lineTo(90, -40); x.fill(); x.beginPath(); x.moveTo(-40, 250); x.lineTo(330, 560); x.lineTo(150, 560); x.lineTo(-40, 400); x.fill(); x.fillRect(-40, -40, 90, 180);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.17, -6); scene.add(m);
  }

  // ---------- controls
  const btn = (name, d, f, cls = '') => { const b = el('button', { title: name, className: cls, onclick: f }, icon(d)); b.setAttribute('aria-label', name); b.icon = (q) => b.replaceChildren(icon(q)); return b; };
  const say = el('div', { className: 'say' }); say.setAttribute('aria-live', 'polite'); const dots = el('div', { className: 'dots' });
  const bMenu = btn('Contents', I.menu, () => go(0)), bPrev = btn('Previous page', I.prev, () => step1(-1)), bPlay = btn('Play the tour', I.play, () => (L?.cover ? go(at + 1) : tour ? stopTour() : startTour())), bNext = btn('Next page', I.next, () => step1(1));
  const bView = btn('Read the page', I.view, () => { stopTour(); if (L?.pages) { if (!zoomed) { half = 0; zoomed = true; } else if (!half) half = 1; else { zoomed = false; half = 0; } setView('scene', 4); } else setView(view === 'text' ? 'scene' : 'text'); }), bText = btn('Text view and controls', I.text, () => panelOpen(!panel.classList.contains('on')));
  const bSound = btn('Sound', I.mute, () => { setSound(!soundOn()); bSound.icon(soundOn() ? I.sound : I.mute); bSound.setAttribute('aria-pressed', soundOn()); sfx.tick(); }, 'opt'), bNight = btn('Evening light', I.night, () => { mem.night = !mem.night; save(); light(); }, 'opt');
  const toast = el('div', { className: 'toast' }); toast.setAttribute('role', 'status'); const panel = el('aside', { className: 'panel' }); panel.setAttribute('aria-label', 'Text view');
  document.body.append(panel, toast, el('nav', { className: 'bar' }, bMenu, bPrev, bPlay, say, dots, bNext, el('span', { className: 'sep' }), bView, bText, bSound, bNight));
  if (location.hostname.endsWith('.github.io')) document.body.append(el('a', { className: 'shelf', href: B.shelf?.href ?? '../../../examples/' }, B.shelf?.name ?? 'Examples')); // only on the website
  let tt; const flash = (m) => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); };
  function light() { const n = !!mem.night; document.documentElement.classList.toggle('night', n); hemi.intensity = n ? 0.6 : 1.35; hemi.color.set(n ? '#9fb0dc' : '#f6f8ff'); sun.intensity = n ? 0.45 : 1.62; fill.intensity = n ? 0.7 : 0.75; fill.color.set(n ? '#ffd9a8' : '#ffffff'); lamp.intensity = n ? 62 : 0; scene.background = new THREE.Color(n ? '#1b1a20' : '#cfc2ab'); scene.fog = new THREE.Fog(scene.background, 42, 78); bNight.setAttribute('aria-pressed', n); }
  light();

  // ---------- camera: a target, an angle and a distance, always easing
  const N = B.lessons.length, last = N + 2; let at = 0, view = 'scene', L = null, st = null, fig = null, vals = {}, tour = null, busy = false, touched = false;
  const C = { at: V(0, 0.6, 0.6), az: 0, el: 0.95, r: 33 }, G = { at: C.at.clone(), az: 0, el: 0.95, r: 33 }; let pace = 3;
  const aim = (p, speed = 3) => { G.at.copy(p.at); G.az = p.az; G.el = p.el; G.r = p.r; pace = speed; };
  const asp = () => innerWidth / innerHeight;
  const wide = () => Math.max(1, 1.55 / asp());
  let half = 0, zoomed = false; const FOV = 2 * Math.tan(16 * Math.PI / 180), fitW = (w) => w / (FOV * asp()), fitH = (h) => h / FOV;
  /** Report spreads are read from above: the whole spread, one page on a tall screen, or one page close up. */
  function readView(speed) { const tall = asp() < 1, one = tall || zoomed, r = one ? (tall ? Math.max(fitW(10.3), fitH(13.6)) : Math.max(fitW(14), 12)) : Math.max(fitW(20.8), fitH(14.6)), z = one && !tall ? -H / 2 + FOV * r / 2 - 0.35 : 0.0252 * r; aim({ at: V(one ? (half ? 5 : -5) : 0, 0.7, Math.min(z, 3)), az: 0, el: 1.5, r }, speed ?? 4); }
  function step1(d) { if (L?.pages && asp() < 1 && (d > 0 ? !half : half)) { half = d > 0 ? 1 : 0; return setView('scene', 4); } wantHalf = d < 0 && asp() < 1 ? 1 : 0; go(at + d); } let wantHalf = 0;
  function setView(v, speed) {
    if (L?.pages) { view = v; bView.setAttribute('aria-pressed', zoomed); return readView(speed); }
    view = v; bView.setAttribute('aria-pressed', v === 'text'); const a = asp();
    if (!L) aim(v === 'text' && a > 1 ? { at: V(0, 0.6, 0.3), az: 0, el: 1.2, r: 27 } : a < 1 ? { at: V(5, 0.6, 0.6), az: 0, el: 1.15, r: 21 / a * 0.95 } : { at: V(0, 0.6, 1), az: 0, el: 0.95, r: 31 * Math.max(1, 1.45 / a) }, speed);
    else if (v === 'text') aim({ at: V(a < 1 ? -5 : -3.6, 0.6, a < 1 ? 0.6 : 1.1), az: 0, el: 1.32, r: a < 1 ? Math.max(20 / a, 28) : 28.5 }, speed);
    else if (innerHeight < 480 && a > 1) aim({ at: V(4.2, 1.55, 1.2), az: 0.03, el: 0.52, r: 22 }, speed); // a phone on its side: keep the page's controls above the toolbar
    else aim({ at: V(a < 1 ? 5 : 3.9, 2.5, 0.8), az: 0.03, el: 0.48, r: 19.4 * (a < 1 ? 0.98 / a : Math.max(1, 1.5 / a)) }, speed);
  }

  // ---------- pages
  const api = { get: (k) => vals[k], sfx, flash, set: (k, v) => setVal(k, v, false) };
  const pageL = () => (at === 0 ? T.titlePage(B) : L?.pages ? reportPage(L, 0, vals, at * 2 + 2) : at <= N ? T.lessonLeft(L, at, S(L.id)) : at === N + 1 ? T.quiz(B, mem, 0) : T.sources(B, 0));
  const pageR = () => (at === 0 ? T.contents(B, mem) : L?.pages ? reportPage(L, 1, vals, at * 2 + 3) : at <= N ? T.lessonRight(L, at, vals) : at === N + 1 ? T.quiz(B, mem, 1) : T.sources(B, 1));
  function flapState(open) { if (!L || L.pages) return book.showFlap(undefined); book.showFlap(book.left.userData.page.flapY, S(L.id).pick !== undefined, open); }
  function setVal(k, v, byHand = true) { if (vals[k] === v) return; vals[k] = v; if (byHand) { touched = true; stopTour(); } fig?.set?.(k, v); stale = true; syncPanel(); }
  let stale = false; const refresh = () => { stale = false; if (busy) return; if (L?.pages) book.set(moves(L.pages[0]) ? pageL() : null, moves(L.pages[1]) ? pageR() : null); else if (L) book.set(null, pageR()); };
  function title() { say.replaceChildren(); if (L) say.append(el('b', { textContent: L.chapter?.code ?? at }), L.title); else say.append(at === 0 ? B.title : at === N + 1 ? 'Quiz' : 'Sources'); dots.replaceChildren(); }
  const wait = (f) => new Promise((res) => jobs.push({ f, res })); const jobs = []; // f(dt) returns true when finished
  const timed = (dur, f) => { let t = 0; return wait((dt) => { t = Math.min(1, t + (calm ? 1 : dt / dur)); f(t); return t >= 1; }); };

  async function go(n, first) {
    n = clamp(n, 0, last); if (busy || (n === at && !first)) return; busy = true; stopTour(); const dir = Math.sign(n - at) || 1;
    if (st) { const s = st, r0 = s.u.rise.value; await timed(0.5, (t) => s.setRise(r0 * (1 - t))); await timed(0.15, (t) => s.setDraw(1 - t)); s.dispose(); st = fig = null; }
    at = n; L = n >= 1 && n <= N ? B.lessons[n - 1] : null; vals = {}; half = L?.pages ? wantHalf : 0; wantHalf = 0; zoomed = false; stale = false; touched = false; L?.controls?.forEach((c) => { vals[c.id] = c.value; });
    if (L) { mem.last = n; save(); }
    title(); const l = pageL(), r = pageR(); view = 'scene'; setView('scene', 2.2); C.r += 0;
    if (first || calm) book.set(l, r); else { sfx.page(); await book.turn(dir, l, r); }
    flapState(false); bPrev.disabled = n === 0; bNext.disabled = n === last; bPlay.disabled = !L?.build && !L?.cover; bPlay.title = L?.cover ? 'Start the animation' : 'Play the tour'; bPlay.setAttribute('aria-label', bPlay.title); bView.disabled = false; fillPanel();
    if (L?.build) {
      st = new Stage(n); fig = L.build(st, api, vals); scene.add(st.group); st.tick(0.0001, cam);
      const s = st; sfx.pen(); await timed(1.5, (t) => s.setDraw(t)); await timed(1.35, (t) => s.setRise(t));
      sfx.whoosh(); busy = false; if (!calm && !first) startTour();
    } else busy = false;
  }

  // ---------- the tour
  function startTour() { if (!L || !fig || busy) return; fig.reset?.(); touched = false; tour = { i: -1, t: 0, base: { ...vals } }; view = 'scene'; bPlay.icon(I.pause); bPlay.title = 'Pause the tour'; dots.replaceChildren(...L.tour.map(() => el('i'))); nextShot(); }
  function nextShot() { const s = L.tour[++tour.i]; if (!s) { stopTour(); setView('scene', 2); flash(L.instruct); return; } tour.t = 0; say.textContent = s.say; [...dots.children].forEach((d, i) => d.classList.toggle('on', i === tour.i)); s.do?.(fig, api); if (s.cam) { const [x, y, z, az, e, r] = s.cam; aim({ at: V(x + 5, y + 0.95, z + 0.35), az, el: e, r: r * (asp() < 1 ? 1.28 / Math.max(0.45, asp()) : wide()) }, 1.9); } else setView('scene', 1.9); }
  function stopTour() { if (!tour) return; const base = tour.base; tour = null; bPlay.icon(I.play); bPlay.title = 'Play the tour'; title(); fig?.endTour?.(); if (L) { for (const k in base) if (vals[k] !== base[k] && !touched) { vals[k] = base[k]; fig?.set?.(k, base[k]); } book.set(null, pageR()); syncPanel(); } }

  // ---------- acting on pages
  function pick(i) { S(L.id).pick = i; save(); sfx.tick(); book.set(pageL(), null); book.lockFlap(true); fillPanel(); flash('Now try the figure, then lift the flap.'); }
  function act(h, u) {
    if (h.act === 'pick') pick(h.i); else if (h.act === 'set') { setVal(h.id, h.v); sfx.tick(); }
    else if (h.act === 'goto') go(h.i); else if (h.act === 'next') go(at + 1); else if (h.act === 'quiz') { (mem.quiz ??= {})[h.i] = h.j; save(); sfx.tick(); book.set(pageL(), pageR()); fillPanel(); }
    else if (h.act === 'link') window.open(h.url, '_blank', 'noopener'); else if (h.act === 'flap') liftFlap();
  }
  function liftFlap() { if (S(L.id).pick === undefined) return flash('Tick a prediction first.'); stopTour(); sfx.flap(); if (book.toggleFlap()) setView('text'); }
  function slide(h, px) { const c = h.c, f = clamp((px - h.x0) / (h.x1 - h.x0)); setVal(c.id, +(Math.round((c.min + f * (c.max - c.min)) / c.step) * c.step).toFixed(4)); }

  // ---------- hands
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(); let down = null; const ptrs = new Map();
  const cast = (e) => { nd.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(nd, cam); };
  /** What is at this point. A fingertip is wide, so a touch that lands on nothing also looks just around itself. */
  function under(e) {
    const hit = at2(e); if (e.pointerType !== 'touch' || hit?.h) return hit;
    for (const [x, y] of [[0, -13], [0, 13], [-13, 0], [13, 0]]) { const near = at2({ clientX: e.clientX + x, clientY: e.clientY + y }); if (near?.h) { cast(e); return near; } }
    cast(e); return hit;
  }
  function at2(e) {
    cast(e);
    if (st && fig && st.u.rise.value > 0.9) { const ms = []; for (const h of st.handles) h.obj.traverse((o) => { if (o.isMesh && !o.isLineSegments2 && !(o.material.isShaderMaterial)) ms.push(o); }); const q = ray.intersectObjects(ms, false)[0]; if (q) return { kind: 'handle', h: q.object.userData.handle, p: q.point }; }
    if (book.turning) return null; const q = ray.intersectObjects([book.left, book.right, ...(book.flap.visible ? [book.flap] : [])], false)[0]; if (!q) return null;
    if (q.object === book.flap) return { kind: 'page', h: { act: 'flap' } };
    const x = q.uv.x * T.PW, y = (1 - q.uv.y) * T.PH, h = q.object.userData.page?.hits.find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h);
    return h ? { kind: 'page', h, x, mesh: q.object } : { kind: 'paper', left: q.object === book.left, p: q.point };
  }
  const stagePoint = (z) => { const m = st.group.matrixWorld.clone().invert(), o = ray.ray.origin.clone().applyMatrix4(m), d = ray.ray.direction.clone().transformDirection(m), t = (z - o.z) / d.z; return o.addScaledVector(d, t); };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size > 1) { down = null; return; } const u = under(e); down = { x: e.clientX, y: e.clientY, u, moved: 0 };
    if (u?.kind === 'handle' && u.h.onDrag) { stopTour(); touched = true; const z = u.h.depth ?? 0; down.z = z; u.h.onGrab?.(stagePoint(z)); } if (u?.kind === 'page' && u.h.act === 'slide') slide(u.h, u.x); });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) { const u = under(e); canvas.style.cursor = u?.kind === 'handle' ? (u.h.onDrag ? 'grab' : 'pointer') : u?.kind === 'page' ? 'pointer' : u?.kind === 'paper' && L?.pages ? (zoomed ? 'zoom-out' : 'zoom-in') : 'default'; return; }
    if (ptrs.size === 2) { const a = [...ptrs.values()], d0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); ptrs.set(e.pointerId, [e.clientX, e.clientY]); const b = [...ptrs.values()], d1 = Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]); G.r = clamp(G.r * d0 / Math.max(d1, 1), 5, 60); return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (!down) return; down.moved += Math.abs(dx) + Math.abs(dy); const u = down.u;
    if (u?.kind === 'handle' && u.h.onDrag) { cast(e); u.h.onDrag(stagePoint(down.z)); canvas.style.cursor = 'grabbing'; }
    else if (u?.kind === 'page' && u.h.act === 'slide') { cast(e); const q = ray.intersectObject(u.mesh, false)[0]; if (q) slide(u.h, q.uv.x * T.PW); }
    else if (down.moved > 6 && L?.pages) { const k = FOV * C.r / innerHeight, m = G.r * FOV / 2; G.at.x = clamp(G.at.x - dx * k, -10, 10); G.at.z = clamp(G.at.z - dy * k, -7, 7); pace = 14; void m; }
    else if (down.moved > 6) { stopTour(); G.az = clamp(G.az - dx * 0.0045, -1.15, 1.15); G.el = clamp(G.el + dy * 0.0045, 0.12, 1.5); pace = 9; }
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (!down) return; const { u, moved } = down; down = null; canvas.style.cursor = 'default'; if (u?.kind === 'handle') { if (u.h.onDrag) u.h.onDrop?.(); if (moved < 7 && u.h.onTap) { stopTour(); touched = true; u.h.onTap(); } } else if (moved < 7 && u?.kind === 'page' && u.h.act !== 'slide') act(u.h, u); else if (moved < 7 && u?.kind === 'paper' && L?.pages) { zoomed = !zoomed; half = u.left ? 0 : 1; const px = u.p; setView('scene', 4); if (zoomed) { if (asp() < 1) { G.r *= 0.52; G.at.x = px.x; } G.at.z = clamp(px.z, -H / 2 + FOV * G.r / 2 - 0.3, H / 2 - FOV * G.r / 2 + 1.1); } }
    else if (moved < 7 && u?.kind === 'paper' && L) { stopTour(); setView(u.left ? 'text' : 'scene'); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); stopTour(); if (L?.pages && zoomed && !e.ctrlKey) { G.at.z = clamp(G.at.z + e.deltaY * FOV * C.r / innerHeight, -7, 7); pace = 12; return; } G.r = clamp(G.r * Math.exp(e.deltaY * 0.0011), 5, 60); pace = 8; }, { passive: false });
  addEventListener('keydown', (e) => { if (e.target.closest?.('input,.panel')) { if (e.key === 'Escape') panelOpen(false); return; } if (e.key === 'ArrowRight') step1(1); else if (e.key === 'ArrowLeft') step1(-1); else if (e.key === 'Escape') { stopTour(); panelOpen(false); } else if (e.key === ' ' && (e.target === canvas || e.target === document.body)) { e.preventDefault(); L?.cover ? go(at + 1) : tour ? stopTour() : startTour(); } });

  // ---------- text view: everything on the pages, as ordinary HTML
  let live = [], inputs = {};
  function panelOpen(v) { panel.classList.toggle('on', v); if (v) redo.forEach((f) => f()); bText.setAttribute('aria-pressed', v); if (v) panel.querySelector('button')?.focus(); else bText.focus(); }
  let redo = []; function syncPanel() { if (panel.classList.contains('on')) redo.forEach((f) => f()); for (const k in inputs) inputs[k](vals[k]); }
  function fillPanel() {
    live = []; inputs = {}; const k = [el('button', { className: 'x', textContent: '×', onclick: () => panelOpen(false), ariaLabel: 'Close text view' })];
    const h3 = (t) => k.push(el('h3', { textContent: t })), p = (t) => k.push(el('p', { innerHTML: html(t) }));
    const radios = (name, legend, opts, val, f) => { const fs = el('fieldset', {}, el('legend', { textContent: legend })); const rs = opts.map((o, i) => { const r = el('input', { type: 'radio', name, checked: val === i, onchange: () => f(i) }); fs.append(el('label', {}, r, o)); return r; }); k.push(fs); return rs; };
    redo = [];
    if (L?.pages) {
      panel.replaceChildren(k[0], el('p', { textContent: L.cover ? L.lab : `${L.chapter.code} ${L.chapter.title}` }), el('h2', { textContent: L.title }));
      const control = (c) => { if (c.type === 'choice') { const fs = el('fieldset', {}, el('legend', { textContent: c.label })), rs = c.options.map((o, i) => { const r = el('input', { type: 'radio', name: c.id, checked: vals[c.id] === i, onchange: () => setVal(c.id, i) }); fs.append(el('label', {}, r, o)); return r; }); inputs[c.id] = (v) => rs.forEach((r, i) => { r.checked = i === v; }); return fs; } const out = el('span'), r = el('input', { type: 'range', min: c.min, max: c.max, step: c.step, oninput: () => setVal(c.id, +r.value) }); inputs[c.id] = (v) => { r.value = v; out.textContent = ' ' + (c.fmt ? c.fmt(v) : v); }; inputs[c.id](vals[c.id]); return el('label', {}, c.label, out, r); };
      for (const pg of L.pages) redo.push(...reportHTML(panel, pg, () => vals, control, () => go(at + 1))); return;
    }
    if (L) {
      k.push(el('h2', { textContent: L.title })); L.body.forEach(p); k.push(el('div', { className: 'eq', innerHTML: svg(L.eq.tex, true) })); p(L.eq.say + '.'); h3('Words'); L.words.forEach(([t, d]) => k.push(el('p', {}, el('b', { textContent: t + ' ' }), el('span', { innerHTML: html(d) }))));
      h3('Predict'); radios('pick', L.predict.q, L.predict.options, S(L.id).pick, pick); if (S(L.id).pick !== undefined) k.push(el('details', {}, el('summary', { textContent: 'Why?' }), el('span', { innerHTML: html(L.predict.why) })));
      h3('Try it'); p(L.instruct);
      for (const c of L.controls ?? []) if (c.type === 'choice') { const rs = radios(c.id, c.label, c.options, vals[c.id], (i) => setVal(c.id, i)); inputs[c.id] = (v) => rs.forEach((r, i) => { r.checked = i === v; }); } else { const out = el('span'), r = el('input', { type: 'range', min: c.min, max: c.max, step: c.step, oninput: () => setVal(c.id, +r.value) }); r.value = vals[c.id]; const show = (v) => { r.value = v; out.textContent = ' ' + (c.fmt ? c.fmt(v) : v); }; show(vals[c.id]); inputs[c.id] = show; k.push(el('label', {}, c.label, out, r)); }
      for (const a of L.actions ?? []) k.push(el('button', { className: 'act', textContent: a.label, onclick: () => { stopTour(); touched = true; a.do(fig, api); } }));
      const tb = el('table'); k.push(tb); live.push(() => { const rows = fig?.readings?.() ?? []; if (tb.rows.length !== rows.length) tb.replaceChildren(...rows.map(() => el('tr', {}, el('td'), el('td')))); rows.forEach(([a, b], i) => { tb.rows[i].cells[0].textContent = a; tb.rows[i].cells[1].textContent = b; }); });
      h3('Challenge'); p(L.challenge.text + (S(L.id).stamp ? ' Proved.' : '')); h3('What this model leaves out'); L.notes.forEach(p);
    } else if (at === 0) { k.push(el('h2', { textContent: B.title })); p(B.sub); h3('Contents'); (B.chapters ? B.chapters.map((c) => [`${c.code} ${c.title}`, c.at]) : B.lessons.map((l, i) => [`${i + 1}. ${l.title}`, i + 1])).forEach(([t, i]) => k.push(el('button', { className: 'act', textContent: t, onclick: () => go(i) }))); k.push(el('button', { className: 'act', textContent: 'Clear my answers and stamps', onclick: () => { mem = { night: mem.night }; save(); book.set(pageL(), pageR()); flash('Cleared.'); } })); }
    else if (at === N + 1) { k.push(el('h2', { textContent: 'Quiz' })); B.quiz.forEach((q, i) => { radios('q' + i, `${i + 1}. ${q.q}`, q.o, mem.quiz?.[i], (j) => act({ act: 'quiz', i, j })); if (mem.quiz?.[i] !== undefined) p(mem.quiz[i] === q.a ? 'Correct.' : `The answer is: ${q.o[q.a]}.`); }); }
    else { k.push(el('h2', { textContent: 'Sources' })); for (const s of B.sources) k.push(el('p', {}, el('b', { textContent: s.value + '. ' }), `${s.what} ${s.quote ? `“${s.quote}” ` : ''}`, el('a', { href: s.url, target: '_blank', rel: 'noopener', textContent: s.where }))); h3('Chosen for the model'); B.chosen.forEach((s) => p(`${s.value}. ${s.what}`)); }
    panel.replaceChildren(...k);
  }

  // ---------- frame loop
  let dpr = Math.min(devicePixelRatio, 2), slow = 0, t0 = performance.now(), liveT = 0;
  function size() { cam.aspect = asp(); cam.updateProjectionMatrix(); R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); screen.value.set(innerWidth, innerHeight); if (!tour) setView(view, 6); }
  addEventListener('resize', size);
  function step(dt) {
    for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].f(dt)) { const j = jobs.splice(i, 1)[0]; j.res(); }
    if (stale) refresh(); book.tick(dt); const k = calm ? 1 : 1 - Math.exp(-dt * pace); C.at.lerp(G.at, k); C.az = lerp(C.az, G.az, k); C.el = lerp(C.el, G.el, k); C.r = lerp(C.r, G.r, k);
    cam.position.set(C.at.x + C.r * Math.sin(C.az) * Math.cos(C.el), C.at.y + C.r * Math.sin(C.el), C.at.z + C.r * Math.cos(C.az) * Math.cos(C.el)); cam.lookAt(C.at); cam.updateMatrixWorld();
    if (fig && st) { if (st.u.rise.value >= 1) { fig.update(dt); if (touched && !S(L.id).stamp && fig.won?.()) { S(L.id).stamp = true; save(); sfx.stamp(); book.set(pageL(), null); flash('Challenge met. Your page is stamped.'); fillPanel(); } } st.tick(dt, cam); }
    if (tour && !busy) { tour.t += dt; L.tour[tour.i].during?.(fig, tour.t, api); if (tour && tour.t > L.tour[tour.i].dur) nextShot(); }
    if ((liveT += dt) > 0.15) { liveT = 0; if (panel.classList.contains('on')) live.forEach((f) => f()); }
  }
  let manual = false;
  function frame(now) {
    if (!manual) { const raw = (now - t0) / 1000; t0 = now; const dt = Math.min(raw, 1 / 20); if (raw < 0.5) { slow = lerp(slow, raw, 0.04); if (slow > 0.03 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); slow = 0.018; R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); } } step(dt); R.render(scene, cam); }
    requestAnimationFrame(frame);
  }
  size(); Object.assign(C, { az: G.az, el: G.el, r: G.r * 1.25 }); C.at.copy(G.at);
  await go(0, true); load.classList.add('off'); setTimeout(() => load.remove(), 800); requestAnimationFrame(frame);
  // hooks for the browser tests
  window.__notebook = { reportPage, go, step, vals: () => vals, fig: () => fig, stage: () => st, tour: () => tour, busy: () => busy, startTour, stopTour, setView, mem: () => mem, manual: (v) => { manual = v; }, render: () => R.render(scene, cam), aimNow: () => { C.at.copy(G.at); C.az = G.az; C.el = G.el; C.r = G.r; step(0.0001); }, aim: (p) => { aim(p, 100); }, cam, B, info: () => R.info, setVal, pick, liftFlap, project: (x, y, z) => { const v = V(x, y, z).applyMatrix4(st.group.matrixWorld).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; } };
}
