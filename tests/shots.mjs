// node tests/shots.mjs <book> <what> [w] [h]   what: e.g. 0,1,2:tour1,2:read,q
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs';
const [, , name, what, w = 1156, h = 650] = process.argv; mkdirSync('/tmp/shots', { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); const errs = []; p.on('pageerror', (e) => errs.push(e.stack.slice(0, 600))); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text().slice(0, 700)); });
await p.goto('file://' + process.cwd() + `/dist/${name}.html`); await p.waitForFunction(() => window.__notebook, null, { timeout: 60000 }).catch(() => {});
const run = (secs) => p.evaluate(async (s) => { const n = window.__notebook; n.manual(true); for (let i = 0; i < s * 30; i++) { n.step(1 / 30); if (i % 4 === 0) await Promise.resolve(); } n.render(); }, secs);
let cur = 0;
for (const item of what.split(',')) {
  const [pg, mode = ''] = item.split(':');
  await p.evaluate(async ([n]) => { const k = window.__notebook; k.manual(true); if (n !== 'x') { k.go(+n); for (let i = 0; i < 260 && (k.busy() || i < 5); i++) { k.step(1 / 30); await new Promise((r) => setTimeout(r, 0)); } } }, [pg]);
  let sec = 2.2; if (mode.startsWith('tour')) { const k = +mode.slice(4); await p.evaluate(async (k) => { const n = window.__notebook; for (let i = 0; i < 3000 && (!n.tour() || n.tour().i < k); i++) { n.step(1 / 30); if (!n.tour() && k === 0) break; } }, k); sec = 2.2; } else if (mode === 'flat') sec = 0; else { await p.evaluate(() => window.__notebook.stopTour()); if (mode === 'read') await p.evaluate(() => window.__notebook.setView('text')); if (mode.startsWith('js=')) await p.evaluate(decodeURIComponent(mode.slice(3))); }
  await run(sec); const out = `/tmp/shots/${name}-${(process.env.TAG ?? "") + item.replace(/[^\w]/g, "").slice(0, 12)}.png`; await p.screenshot({ path: out }); console.log(out);
}
console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].slice(0, 6).join('\n') : 'no errors'); await b.close();
