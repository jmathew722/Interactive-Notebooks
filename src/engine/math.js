// Small equation setter: letters in italics, function names upright, with _ ^ \frac{}{} and \sqrt{}.
const S = '"Source Serif 4", Georgia, serif', FN = new Set(['sin', 'cos', 'tan', 'arctan', 'exp', 'ln', 'log', 'if', 'for', 'and', 'or', 'with', 'min', 'max', 'out', 'in', 'cold', 'hot', 'Air', 'panel', 'kWh', 'day', 'cm', 'mm', 'ms', 'kg', 'Pa', 'Hz', 'kHz', 'mV', 'rad', 'deg', 'cycle', 'on', 'off', 'roof', 'load', 'half', 'V', 'price', 'cost', 'year', 'where', 'dark', 'light', 'servo', 'joy', 'home']);
const VARS = new Set(['V']);
function group(s, i) { let d = 1, j = i + 1; while (d && j < s.length) { if (s[j] === '{') d++; if (s[j] === '}') d--; j++; } return [s.slice(i + 1, j - 1), j]; }
function run(x, t, z, up) { x.font = `${up ? '' : 'italic '}400 ${z}px ${S}`; const w = x.measureText(t).width + z * 0.015; return { w, a: z * 0.74, d: z * 0.22, draw(X, Y) { x.font = `${up ? '' : 'italic '}400 ${z}px ${S}`; x.fillText(t, X, Y); } }; }
function row(parts) { return { w: parts.reduce((q, p) => q + p.w, 0), a: Math.max(0, ...parts.map((p) => p.a)), d: Math.max(0, ...parts.map((p) => p.d)), draw(X, Y) { for (const p of parts) { p.draw(X, Y); X += p.w; } } }; }
const shift = (b, dy) => ({ w: b.w, a: b.a - dy, d: b.d + dy, draw: (X, Y) => b.draw(X, Y + dy) });
export function set(x, s, z, sub = false) { s = s.replace(/-/g, '−');
  const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (s.startsWith('\\frac', i)) {
      const [n, j] = group(s, i + 5), [d, k] = group(s, j); i = k; const q = z * (sub ? 0.9 : 0.86), N = set(x, n, q, sub), D = set(x, d, q, sub), w = Math.max(N.w, D.w) + z * 0.3, mid = z * 0.27, g = z * 0.12;
      out.push({ w: w + z * 0.12, a: mid + g + N.d + N.a, d: Math.max(0, g + D.a + D.d - mid), draw(X, Y) { X += z * 0.06; N.draw(X + (w - N.w) / 2, Y - mid - g - N.d); D.draw(X + (w - D.w) / 2, Y - mid + g + D.a); x.fillRect(X, Y - mid - z * 0.02, w, Math.max(1.5, z * 0.045)); } });
    } else if (s.startsWith('\\sqrt', i)) {
      const [n, j] = group(s, i + 5); i = j; const N = set(x, n, z, sub), l = z * 0.5, g = z * 0.12;
      out.push({ w: N.w + l + z * 0.14, a: N.a + g, d: N.d, draw(X, Y) { N.draw(X + l, Y); x.save(); x.strokeStyle = x.fillStyle; x.lineWidth = Math.max(1.5, z * 0.045); x.lineJoin = 'miter'; x.beginPath(); x.moveTo(X + z * 0.04, Y - z * 0.26); x.lineTo(X + z * 0.14, Y - z * 0.32); x.lineTo(X + z * 0.28, Y + N.d); x.lineTo(X + l - z * 0.04, Y - N.a - g * 0.6); x.lineTo(X + l + N.w + z * 0.06, Y - N.a - g * 0.6); x.stroke(); x.restore(); } });
    } else if (c === '_' || c === '^') {
      const read = () => { let t; if (s[i + 1] === '{') { const r = group(s, i + 1); t = r[0]; i = r[1]; } else { t = s[i + 1]; i += 2; } return t; };
      const low = c === '_', A = set(x, read(), z * 0.64, true); let both = null;
      if (i < s.length && ((low && s[i] === '^') || (!low && s[i] === '_'))) both = set(x, read(), z * 0.64, true);
      const pd = Math.max(z * 0.2, 0), up = Math.max(z * 0.36, (out.at(-1)?.a ?? 0) - z * 0.36), P = shift(A, low ? pd : -up), Q = both && shift(both, low ? -up : pd);
      out.push(Q ? { w: Math.max(P.w, Q.w), a: Math.max(P.a, Q.a), d: Math.max(P.d, Q.d), draw(X, Y) { P.draw(X, Y); Q.draw(X, Y); } } : P);
    } else {
      let j = i + 1; const L = /[A-Za-zα-ωΑ-Ω]/; if (L.test(c)) { while (j < s.length && L.test(s[j])) j++; } else while (j < s.length && !L.test(s[j]) && !'_^\\'.includes(s[j])) j++;
      const t = s.slice(i, j); i = j; out.push(run(x, t, z, !/^[A-Za-zα-ω]/.test(t) || (FN.has(t) && !(VARS.has(t) && !sub))));
    }
  }
  return row(out);
}
/** Plain text for screen readers and the text view. */
export const plain = (s) => { let p; do { p = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/([_^])\{([^{}\\]*)\}/g, (m, a, b) => (a === '^' ? '^' : '') + b); } while (p !== s); return s.replace(/_/g, '').replace(/\^2/g, '²').replace(/\^3/g, '³'); };
