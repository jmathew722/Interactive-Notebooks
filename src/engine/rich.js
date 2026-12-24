// Running text with **bold** and $maths$, set on a canvas or written as HTML.
import { set, svg } from './math.js';
export const F = '"Source Serif 4", Georgia, serif';
const INK = '#1c2436';
/** Symbols typed directly in a sentence are set as maths too, so that θ looks the same everywhere. */
const VAR = /(?<![A-Za-z\d$])(ωRC|ωΔt|ωτ|4τ|2mλ|ΔP|Δt|Δh|[τλζγθφϕωη])(?![A-Za-z])/g;
export const auto = (t) => String(t).split(/(\$[^$]+\$)/).map((s) => (s[0] === '$' && s.length > 1 ? s : s.replace(VAR, '$$$1$$'))).join('');
/** Real minus signs, and numbers kept on one line with their units. */
export const tidy = (t) => auto(String(t).replace(/(^|[\s(])-(?=\d)/g, '$1−').replace(/(\d) (?=(kHz|Hz|L\/min|kΩ|Ω|V|mA|A|cm|mm|ms|m|s|µs|Pa|W|K|kWh|Wh|g|h|°C|baud|in\.|µF|gauge|inch)(?![A-Za-z]))/g, '$1\u00a0'));
/** Splits text into words that keep their punctuation, and their equations, attached. */
function words(x, text, size, base) {
  const out = []; let cur = []; const font = (b) => `${base.it ? 'italic ' : ''}${b ? 700 : base.w ?? 400} ${size}px ${base.ff ?? F}`, end = () => { if (cur.length) { out.push({ parts: cur, w: cur.reduce((q, p) => q + p.w, 0) }); cur = []; } };
  for (const seg of text.split(/(\*\*.+?\*\*|\$[^$]+\$)/)) {
    if (!seg) continue; if (seg[0] === '$' && seg.length > 1) { const m = set(x, seg.slice(1, -1), size, false); cur.push({ w: m.w, a: m.a, d: m.d, draw: m.draw }); continue; }
    const b = seg.startsWith('**'), t = b ? seg.slice(2, -2) : seg; t.split(/( |\$[^$]+\$)/).forEach((q) => { if (q === ' ') return end(); if (!q) return; if (q[0] === '$' && q.length > 1) { const m = set(x, q.slice(1, -1), size, false); cur.push(m); return; } x.font = font(b); cur.push({ w: x.measureText(q).width, draw: (X, Y) => { x.font = font(b); x.fillText(q, X, Y); } }); });
  }
  end(); return out;
}
/** Hand-written value; the hand has no Ω, so that letter comes from the text face. */
export function hand(x, t, X, Y, z = 46) { for (const q of t.split(/(Ω)/)) { x.font = q === 'Ω' ? `600 ${z * 0.74}px ${F}` : `600 ${z}px Caveat`; if (q === 'Ω') X += 5; x.fillText(q, X, Y); X += x.measureText(q).width; } }
/** Sets a paragraph and returns the next baseline; draws nothing when o.dry is set. */
export function rich(x, text, X, Y, w, size, o = {}) {
  const sp = size * 0.25, lead = size * (o.lead ?? 1.36), ws = words(x, tidy(text), size, o), lines = [[]]; let cw = 0;
  for (const q of ws) { if (cw && cw + sp + q.w > w) { lines.push([]); cw = 0; } lines.at(-1).push(q); cw += (cw ? sp : 0) + q.w; }
  x.fillStyle = o.color ?? INK; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  for (const l of lines) { const lw = l.reduce((q, k, i) => q + k.w + (i ? sp : 0), 0), tall = Math.max(0, ...l.flatMap((k) => k.parts.map((p) => (p.a ?? 0) - size * 0.95))), deep = Math.max(0, ...l.flatMap((k) => k.parts.map((p) => (p.d ?? 0) - size * 0.4))); Y += tall; let q = o.al === 'center' ? X + (w - lw) / 2 : X; if (!o.dry) for (const k of l) { for (const p of k.parts) { p.draw(q, Y); q += p.w; } q += sp; } Y += lead + deep; }
  return Y;
}
/** One line of mixed text: its width, and a function that draws it from the left. */
export function line(x, text, size, o = {}) { const sp = size * 0.25, ws = words(x, auto(text), size, o); return { w: ws.reduce((q, k, i) => q + k.w + (i ? sp : 0), 0), draw(X, Y) { for (const k of ws) { for (const p of k.parts) { p.draw(X, Y); X += p.w; } X += sp; } } }; }
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** The same markup as HTML. */
export const html = (t) => auto(t).split(/(\$[^$]+\$)/).map((s) => (s[0] === '$' && s.length > 1 ? svg(s.slice(1, -1)) : esc(s))).join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
