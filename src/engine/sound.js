// Small synthesised sounds. Off until the reader switches them on.
let ac = null, on = false;
export const soundOn = () => on;
export function setSound(v) { on = v; if (v && !ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac?.resume?.(); }
function noise(d, f0, f1, vol, q = 0.8) {
  if (!on) return; const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) ** 1.5;
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(f1, ac.currentTime + d);
  const g = ac.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(ac.destination); s.start();
}
function tone(f0, f1, d, vol, type = 'sine') {
  if (!on) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f1, ac.currentTime + d);
  g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(1e-4, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
}
export const sfx = {
  page: () => noise(0.55, 900, 3800, 0.35), pen: () => noise(1.1, 2600, 3400, 0.07, 3), flap: () => noise(0.25, 700, 2200, 0.25),
  tick: () => tone(900, 600, 0.06, 0.12, 'triangle'), stamp: () => { tone(160, 60, 0.18, 0.5); noise(0.08, 500, 200, 0.4); },
  thud: (v = 1) => tone(130, 55, 0.14, 0.35 * Math.min(1, v)), ding: () => { tone(1320, 1310, 0.9, 0.16); tone(2640, 2620, 0.5, 0.06); }, whoosh: () => noise(0.3, 400, 1800, 0.2),
};
