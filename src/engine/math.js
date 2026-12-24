// Real LaTeX typesetting. MathJax turns each equation into outlines (the Computer Modern look of LaTeX), which are drawn on the page canvases and reused as SVG in the text view.
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import 'mathjax-full/js/input/tex/ams/AmsConfiguration.js';

const FIT = 1.07; // Computer Modern runs a little smaller than the text face at the same size
const FN = new Set(['sin', 'cos', 'tan', 'arctan', 'exp', 'ln', 'log', 'min', 'max']);
const SYM = { α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', ε: '\\epsilon', ζ: '\\zeta', η: '\\eta', θ: '\\theta', λ: '\\lambda', μ: '\\mu', µ: '\\mu', ν: '\\nu', π: '\\pi', ρ: '\\rho', σ: '\\sigma', τ: '\\tau', φ: '\\phi', ϕ: '\\phi', χ: '\\chi', ψ: '\\psi', ω: '\\omega', Δ: '\\Delta', Ω: '\\Omega', '×': '\\times', '÷': '\\div', '·': '\\cdot', '−': '-', '≈': '\\approx', '∝': '\\propto', '→': '\\rightarrow', '⟨': '\\langle', '⟩': '\\rangle', '≤': '\\le', '≥': '\\ge', '∞': '\\infty', '±': '\\pm', '°': '^{\\circ}', '²': '^{2}', '³': '^{3}', '%': '\\%' };
const close = (s, i) => { let d = 0; for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}' && !--d) return i + 1; } throw new Error('unbalanced braces: ' + s); };

/** The notebook's shorthand (Greek letters typed directly, words as subscripts) written out as standard LaTeX. LaTeX commands pass through unchanged. */
export function latex(s, sub = false) {
  let out = '', i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([A-Za-z]+|[^A-Za-z])/.exec(s.slice(i)); out += m[0]; i += m[0].length; if (/^[A-Za-z]$/.test(s[i] ?? '')) out += ' ';
      if (/^(text|mathrm|operatorname|begin|end)$/.test(m[1]) && s[i] === '{') { const e = close(s, i); out += s.slice(i, e); i = e; }
    } else if ((c === '_' || c === '^') && s[i + 1] === '{') { const e = close(s, i + 1); out += `${c}{${latex(s.slice(i + 2, e - 1), true)}}`; i = e; }
    else if (/[A-Za-z]/.test(c)) { const t = /^[A-Za-z]+/.exec(s.slice(i))[0]; i += t.length; out += FN.has(t) && !sub ? `\\${t} ` : sub && t.length > 1 ? `\\mathrm{${t}}` : t; }
    else if (SYM[c]) { out += SYM[c] + (/[a-z]$/.test(SYM[c]) ? ' ' : ''); i++; }
    else if (c === ' ') { const n = /^ +/.exec(s.slice(i))[0].length; out += n > 2 ? '\\qquad ' : ' '; i += n; }
    else { out += c; i++; }
  }
  return out;
}

let kit; const memo = new Map(), num = (n, k) => +(n.attributes[k] ?? 0);
function convert(tex, display) {
  const key = (display ? 'D' : 'T') + tex; let r = memo.get(key); if (r) return r;
  if (!kit) { const a = liteAdaptor(); RegisterHTMLHandler(a); kit = { a, doc: mathjax.document('', { InputJax: new TeX({ packages: ['base', 'ams'] }), OutputJax: new SVG({ fontCache: 'none' }) }) }; }
  const src = latex(tex), svg = kit.a.firstChild(kit.doc.convert(src, { display })), html = kit.a.outerHTML(svg);
  if (html.includes('data-mml-node="merror"')) throw new Error(`LaTeX error in "${src}"`);
  const [x0, y0, w, h] = svg.attributes.viewBox.split(' ').map(Number); r = { svg, html, src, x0, w: w / 1000, a: -y0 / 1000, d: (y0 + h) / 1000, vb: svg.attributes.viewBox };
  if (memo.size > 1500) memo.clear(); memo.set(key, r); return r;
}
/** Flattens the SVG tree into one outline, plus any characters the maths fonts lack. */
function outline(r) {
  if (r.path) return r; r.path = new Path2D(); r.words = [];
  const walk = (n, m) => {
    if (n.kind === '#text') return; const at = n.attributes;
    for (const t of (at.transform ?? '').matchAll(/(translate|scale)\(([^)]*)\)/g)) { const [p, q] = t[2].split(/[ ,]+/).map(Number); m = t[1] === 'scale' ? m.scale(p, q ?? p) : m.translate(p, q || 0); }
    if (n.kind === 'path') { r.path.addPath(new Path2D(at.d), m); return; }
    if (n.kind === 'rect') { const p = new Path2D(); p.rect(num(n, 'x'), num(n, 'y'), num(n, 'width'), num(n, 'height')); r.path.addPath(p, m); return; }
    if (n.kind === 'text') { r.words.push([kit.a.textContent(n), m, parseFloat(at['font-size'] ?? 1000)]); return; }
    if (n.kind === 'svg' && n !== r.svg) { const [vx, vy] = (at.viewBox ?? '0 0').split(' ').map(Number); m = m.translate(num(n, 'x') - vx, num(n, 'y') - vy); }
    n.children.forEach((k) => walk(k, m));
  };
  walk(r.svg, new DOMMatrix()); return r;
}
/** Sets an equation at a type size. Returns its width, its height above and depth below the baseline, and a function that draws it in the current fill colour. */
export function set(x, tex, size, display = true) {
  const r = convert(tex, display), k = size * FIT;
  return { w: r.w * k, a: Math.max(r.a * k, size * 0.74), d: Math.max(r.d * k, size * 0.2), draw(X, Y) {
    outline(r); x.save(); x.translate(X, Y); x.scale(k / 1000, k / 1000); x.fill(r.path);
    for (const [t, m, z] of r.words) { x.save(); x.transform(m.a, m.b, m.c, m.d, m.e, m.f); x.font = `${z}px "Source Serif 4", Georgia, serif`; x.textAlign = 'left'; x.fillText(t, 0, 0); x.restore(); }
    x.restore();
  } };
}
/** The same equation as inline SVG for the text view, with its LaTeX source attached. */
export function svg(tex, display = false) { const r = convert(tex, display), q = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), e = (v) => (v * FIT).toFixed(3) + 'em'; return `<svg class="tex" role="img" aria-label="${q(plain(tex))}" data-tex="${q(r.src)}" viewBox="${r.vb}" style="width:${e(r.w)};height:${e(r.a + r.d)};vertical-align:${e(-r.d)}">${r.html.replace(/^<svg[^>]*>/, '').replace(/ data-[a-z-]+="[^"]*"/g, '')}`; }

const SAY = Object.fromEntries(Object.entries(SYM).filter(([k]) => !'ϕµ°²³%−'.includes(k)).map(([k, v]) => [v.slice(1), k]));
/** Plain text for screen readers. */
export const plain = (s) => {
  let t = latex(s).replace(/\\begin\{cases\}/g, '').replace(/\\end\{cases\}/g, '').replace(/\\\\/g, '; ').replace(/&/g, ' ').replace(/\\(left|right|displaystyle|bigl?|bigr?)\b/g, '').replace(/\\(text|mathrm|operatorname)\{([^{}]*)\}/g, '$2').replace(/\\[,!;: ]/g, ' ').replace(/\\q?quad/g, '   ').replace(/\\Rightarrow/g, ' so '), p;
  t = t.replace(/\\ddot\{?(\\?[A-Za-z]+)\}?/g, '$1″').replace(/\\dot\{?(\\?[A-Za-z]+)\}?/g, '$1′').replace(/\\ll/g, '<<').replace(/\\%/g, '%').replace(/\^\{\\circ ?\}/g, '°');
  do { p = t; t = t.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/([_^])\{([^{}]*)\}/g, (m, a, b) => (a === '^' ? '^' : '') + b.trim()); } while (p !== t);
  return t.replace(/\\([A-Za-z]+) ?/g, (m, a) => SAY[a] ?? a + ' ').replace(/_/g, '').replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/-/g, '−').replace(/ {2,}/g, '  ').trim();
};
