// Report pages: a flow of headings, paragraphs, equations, condensed steps, tables, figures and live charts.
// The same blocks are set on the paper page and written as ordinary HTML in the text view.
import { newPage, PW, PH, kicker } from './typeset.js';
import { set, plain } from './math.js';
import { Pen, chart, INK, SOFT, RED, RULE, BLUE } from './draw2d.js';
const F = '"Source Serif 4", Georgia, serif', M = 120, W = PW - 2 * M;
const NOTE = { caution: ['Caution', '#f9e3da', '#b3341c'], tip: ['Pro-tip', '#e6eef9', '#1f5fc4'], check: ['Check the manual', '#fbefcf', '#8a5c00'], expect: ['What to expect', '#e2f1ea', '#0a6e53'], why: ['Why it works', '#efeae0', '#55565e'] };

/** Splits "words with **bold** and $maths$" into words that keep their punctuation. */
function words(x, text, size, base) {
  const out = []; let cur = []; const font = (b) => `${base.it ? 'italic ' : ''}${b ? 700 : base.w ?? 400} ${size}px ${F}`, end = () => { if (cur.length) { out.push({ parts: cur, w: cur.reduce((q, p) => q + p.w, 0) }); cur = []; } };
  for (const seg of text.split(/(\*\*.+?\*\*|\$[^$]+\$)/)) {
    if (!seg) continue; if (seg[0] === '$' && seg.length > 1) { const m = set(x, seg.slice(1, -1), size); cur.push({ w: m.w, a: m.a, d: m.d, draw: m.draw }); continue; }
    const b = seg.startsWith('**'), t = b ? seg.slice(2, -2) : seg; t.split(/( )/).forEach((q) => { if (q === ' ') return end(); if (!q) return; x.font = font(b); cur.push({ w: x.measureText(q).width, draw: (X, Y) => { x.font = font(b); x.fillText(q, X, Y); } }); });
  }
  end(); return out;
}
/** Real minus signs, and numbers kept on one line with their units. */
const tidy = (t) => String(t).replace(/(^|[\s(])-(?=\d)/g, '$1−').replace(/(\d) (?=(kHz|Hz|L\/min|kΩ|Ω|V|mA|A|cm|mm|ms|m|s|µs|Pa|W|K|kWh|Wh|g|h|°C|baud|in\.|µF|gauge|inch)(?![A-Za-z]))/g, '$1\u00a0');
/** Hand-written value; the hand has no Ω, so that letter comes from the text face. */
function hand(x, t, X, Y) { for (const q of t.split(/(Ω)/)) { x.font = q === 'Ω' ? `600 34px ${F}` : '600 46px Caveat'; if (q === 'Ω') X += 5; x.fillText(q, X, Y); X += x.measureText(q).width; } }
export function rich(x, text, X, Y, w, size, o = {}) { // returns the next baseline; draws only when o.dry is not set
  const sp = size * 0.25, lead = size * (o.lead ?? 1.36), ws = words(x, tidy(text), size, o), lines = [[]]; let cw = 0;
  for (const q of ws) { if (cw && cw + sp + q.w > w) { lines.push([]); cw = 0; } lines.at(-1).push(q); cw += (cw ? sp : 0) + q.w; }
  x.fillStyle = o.color ?? INK; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  for (const l of lines) { const lw = l.reduce((q, k, i) => q + k.w + (i ? sp : 0), 0), tall = Math.max(0, ...l.flatMap((k) => k.parts.map((p) => (p.a ?? 0) - size * 0.95))), deep = Math.max(0, ...l.flatMap((k) => k.parts.map((p) => (p.d ?? 0) - size * 0.4))); Y += tall; let q = o.al === 'center' ? X + (w - lw) / 2 : X; if (!o.dry) for (const k of l) { for (const p of k.parts) { p.draw(q, Y); q += p.w; } q += sp; } Y += lead + deep; }
  return Y;
}
const lineCount = (x, t, w, size, o) => (rich(x, t, 0, 0, w, size, { ...o, dry: true })) / (size * (o?.lead ?? 1.36));
const live = (v, a) => (typeof v === 'function' ? v(a) : v);
/** Does this block change when a control on the page moves? */
export const moves = (blocks) => blocks.some((b) => b[0] === 'ctl' || b[0] === 'plot' || typeof b[1] === 'function' || typeof b[1]?.rows === 'function' || b[1]?.live);

function put(p, b, y, f, v, S) {
  const { x } = p, [k, a, c, d] = b, z = 37 * f;
  if (k === 'h') { y += 16 * f; x.font = `italic 560 ${50 * f}px ${F}`; x.fillStyle = INK; x.fillText(a, M, y + 26 * f); return y + 78 * f; }
  if (k === 'k') { y += 10 * f; kicker(p, a, M, y + 8); return y + 52 * f; }
  if (k === 'p') return rich(x, live(a, v), M, y + 6, W, z) + 12 * f;
  if (k === 'eq') { const q = 46 * f, m = set(x, a, q); y += m.a - 14 * f; x.fillStyle = INK; m.draw(M + Math.max(0, Math.min(90, (W - m.w - 90) / 2)), y); if (c) { x.font = `400 ${z}px ${F}`; x.textAlign = 'right'; x.fillText(c, PW - M, y); x.textAlign = 'left'; } y += m.d + 44 * f; if (d) y = rich(x, d, M + 90 * f, y, W - 180 * f, 31 * f, { it: true, color: SOFT }) + 2; return y + 10 * f; }
  if (k === 'steps' || k === 'list' || k === 'check') {
    a.forEach((t, i) => { if (k === 'steps') { x.font = `700 ${z}px ${F}`; x.fillStyle = RED; x.textAlign = 'right'; x.fillText(String(i + (c ?? 1)), M + 40, y + 6); x.textAlign = 'left'; } else if (k === 'check') { x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(M + 8, y - 22 * f, 28 * f, 28 * f); } else { x.fillStyle = RED; x.beginPath(); x.arc(M + 24, y - 6 * f, 5.5, 0, 7); x.fill(); } y = rich(x, t, M + 62, y + 6, W - 62, z * 0.97, { lead: 1.3 }) + 3 * f; }); return y + 12 * f;
  }
  if (k === 'note') { const [n, bg, col] = NOTE[a], t = live(c, v), q = z * 0.94, h = rich(x, t, 0, 0, W - 60, q, { dry: true, lead: 1.32 }) + 66 * f; y -= 22 * f; x.fillStyle = bg; x.beginPath(); x.roundRect(M, y, W, h, 10); x.fill(); x.font = `700 ${29 * f}px ${F}`; x.fillStyle = col; x.fillText(n, M + 30, y + 42 * f); rich(x, t, M + 30, y + 42 * f + q * 1.26, W - 60, q, { lead: 1.32 }); return y + h + 46 * f; }
  if (k === 'table') {
    const rows = live(a.rows, v), n = a.head.length, sum = (a.w ?? Array(n).fill(1)).reduce((q, r) => q + r, 0), ws = (a.w ?? Array(n).fill(1)).map((q) => q / sum * W), s = (a.s ?? 33) * f, pad = 14; let y0 = y - 28 * f; if (a.cap) y0 = rich(x, live(a.cap, v), M, y, W, 31 * f, { it: true, color: SOFT }) - 24 * f;
    const line = (cells, head) => { const hs = cells.map((t, i) => rich(x, live(t, v) ?? '', 0, 0, ws[i] - 2 * pad, s, { dry: true, lead: 1.22, w: head ? 700 : 400 })), h = Math.max(...hs, s * 1.22) + 17 * f; if (head) { x.fillStyle = '#ece3cc'; x.fillRect(M, y0, W, h); } let X = M; cells.forEach((t, i) => { rich(x, live(t, v) ?? '', X + pad, y0 + s * 1.12, ws[i] - 2 * pad, s, { lead: 1.22, w: head ? 700 : 400 }); X += ws[i]; }); y0 += h; x.strokeStyle = head ? INK : RULE; x.lineWidth = head ? 3 : 2; x.beginPath(); x.moveTo(M, y0); x.lineTo(M + W, y0); x.stroke(); };
    line(a.head, true); rows.forEach((r) => line(r)); return y0 + 56 * f;
  }
  if (k === 'fig' || k === 'plot') {
    const h = a.h * S, w = W * S; y -= 26 * f; x.save(); x.translate(M + (W - w) / 2, y); x.scale(S, S); figure(x, k, a, v); x.restore(); y += h + 36 * f; return a.cap ? rich(x, live(a.cap, v), M, y, W, 31 * f, { it: true, color: SOFT, lead: 1.28 }) + 18 * f : y + 8;
  }
  if (k === 'ctl') { // sliders and choices
    for (const q of a) {
      y += 6; x.font = `600 ${34}px ${F}`; x.fillStyle = INK; x.fillText(q.label, M, y); let cx = M + Math.max(300, x.measureText(q.label).width + 30);
      if (q.type === 'choice') q.options.forEach((o, i) => { const on = v[q.id] === i; x.font = `${on ? 700 : 400} 34px ${F}`; const w = x.measureText(o).width; x.fillStyle = on ? INK : SOFT; x.fillText(o, cx + 14, y); if (on) { x.strokeStyle = RED; x.lineWidth = 3.5; x.beginPath(); x.ellipse(cx + 14 + w / 2, y - 11, w / 2 + 25, 28, -0.03, 0.2, 6.6); x.stroke(); } p.hits.push({ x: cx - 8, y: y - 48, w: w + 44, h: 66, act: 'set', id: q.id, v: i }); cx += w + 62; });
      else { const x1 = PW - M - 210, g = (v[q.id] - q.min) / (q.max - q.min); x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, y - 11); x.lineTo(x1, y - 11); x.stroke(); x.lineWidth = 1.5; for (let i = 0; i <= 10; i++) { const u = cx + (x1 - cx) * i / 10; x.beginPath(); x.moveTo(u, y - 11); x.lineTo(u, y - (i % 5 ? 19 : 26)); x.stroke(); } x.fillStyle = RED; x.beginPath(); x.arc(cx + (x1 - cx) * g, y - 11, 17, 0, 7); x.fill(); x.font = '600 46px Caveat'; x.fillStyle = INK; hand(x, q.fmt ? q.fmt(v[q.id]) : String(v[q.id]), x1 + 28, y); p.hits.push({ x: cx - 30, y: y - 48, w: x1 - cx + 60, h: 72, act: 'slide', id: q.id, x0: cx, x1, c: q }); }
      y += 66;
    }
    return y + 8;
  }
  throw new Error('unknown block ' + k);
}
function figure(x, k, a, v) {
  const P = new Pen(x); if (k === 'fig') return a.draw(P, W, a.h, v);
  const s = a.spec(v), t = a.tag ?? 'EXPECTED · simulated, not measured'; chart(P, 0, 44, W, a.h - 44, s); P.box(128, 0, 0, 0, { c: null }); x.font = `700 23px ${F}`; x.letterSpacing = '1px'; const w = x.measureText(t).width + 32; P.box(128, 2, w, 38, { fill: '#e2f1ea', c: '#0a6e53', w: 2, r: 19 }); P.txt(t, 144, 29, { s: 23, b: true, c: '#0a6e53' }); x.letterSpacing = '0px'; if (s.title) P.txt(s.title, 128 + w + 22, 31, { s: 31, b: true });
}
/** One page of a report spread. */
export function reportPage(R, half, vals, folio) {
  const blocks = R.pages[half]; let f = 1.08, p, y, S = 1;
  for (;;) {
    p = newPage(); const { x } = p; x.font = `400 27px ${F}`; x.fillStyle = SOFT; x.textAlign = half ? 'right' : 'left'; x.fillText(half ? R.title : `${R.chapter.code}   ${R.chapter.title}`, half ? PW - M : M, 88); x.textAlign = 'left'; x.strokeStyle = RULE; x.lineWidth = 2; x.beginPath(); x.moveTo(M, 108); x.lineTo(PW - M, 108); x.stroke();
    y = 176; if (!half) { x.font = `italic 560 ${74}px ${F}`; let q = 74; while (x.measureText(R.title).width > W) x.font = `italic 560 ${--q}px ${F}`; x.fillStyle = INK; x.fillText(R.title, M - 3, 196); y = 278; }
    for (const b of blocks) y = put(p, b, y, f, vals, S); if (y < PH - 96 || (f <= 0.8 && S <= 0.82)) break; if (f > 0.9) f -= 0.02; else if (S > 0.82) S -= 0.04; else f -= 0.02;
  }
  p.over = y >= PH - 96 ? Math.round(y - PH + 96) : 0; p.f = f; p.S = S; p.end = y; const { x } = p; x.font = `400 28px ${F}`; x.fillStyle = SOFT; x.textAlign = half ? 'right' : 'left'; x.fillText(String(folio), half ? PW - 90 : 90, PH - 50); x.textAlign = 'left'; return p;
}

// ---------- the same blocks as HTML
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), html = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\$([^$]+)\$/g, (m, q) => `<i>${/\\/.test(q) ? plain(q) : q.replace(/([_^])(?:\{([^}]*)\}|(.))/g, (n, c, a, b) => { const t = c === '_' ? 'sub' : 'sup'; return `<${t}>${a ?? b}</${t}>`; })}</i>`);
/** Appends a page to el; returns functions that refresh whatever depends on the controls. */
export function reportHTML(el, blocks, vals, control) {
  const refresh = [], add = (tag, h) => { const e = document.createElement(tag); if (h !== undefined) e.innerHTML = h; el.append(e); return e; };
  for (const [k, a, c, d] of blocks) {
    if (k === 'h' || k === 'k') add('h3', html(a)); else if (k === 'p') { const e = add('p'); const g = () => { e.innerHTML = html(live(a, vals())); }; g(); refresh.push(g); }
    else if (k === 'eq') { // set as on the page, in the panel's own ink
      const e = add('canvas'), z = 42; e.className = 'eq'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', plain(a)); const x = e.getContext('2d'), m = set(x, a, z); e.width = Math.ceil(m.w) + 12; e.height = Math.ceil(m.a + m.d) + 16; e.style.width = e.width / 2 + 'px';
      const g = () => { x.clearRect(0, 0, e.width, e.height); x.fillStyle = getComputedStyle(el).color; x.textAlign = 'left'; m.draw(4, m.a + 8); }; g(); refresh.push(g); if (c || d) add('p', `${c ?? ''} ${d ? html(d) : ''}`).className = 'cap';
    }
    else if (k === 'steps' || k === 'list' || k === 'check') { const e = add(k === 'steps' ? 'ol' : 'ul', a.map((t) => `<li>${html(t)}</li>`).join('')); if (k === 'steps' && c) e.start = c; }
    else if (k === 'note') { const e = add('div'); e.className = 'note'; const g = () => { e.innerHTML = `<b>${NOTE[a][0]}.</b> ${html(live(c, vals()))}`; }; g(); refresh.push(g); }
    else if (k === 'table') { if (a.cap) add('p', html(live(a.cap, vals()))); const e = document.createElement('table'); e.className = 'grid'; add('div').append(e); e.parentNode.className = 'wide'; const g = () => { e.innerHTML = `<tr>${a.head.map((t) => `<th>${html(t)}</th>`).join('')}</tr>` + live(a.rows, vals()).map((r) => `<tr>${r.map((t) => `<td>${html(live(t, vals()) ?? '')}</td>`).join('')}</tr>`).join(''); }; g(); refresh.push(g); }
    else if (k === 'fig' || k === 'plot') { const e = add('canvas'); e.width = W; e.height = a.h; e.setAttribute('role', 'img'); const cap = add('p'); cap.className = 'cap'; const g = () => { const x = e.getContext('2d'); x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, a.h); figure(x, k, a, vals()); cap.innerHTML = html(live(a.cap, vals()) ?? ''); e.setAttribute('aria-label', plain(String(live(a.cap, vals()) ?? '').replace(/[$*]/g, ''))); }; g(); if (k === 'plot' || a.live) refresh.push(g); }
    else if (k === 'ctl') a.forEach((q) => el.append(control(q)));
  }
  return refresh;
}
void BLUE; void lineCount;
