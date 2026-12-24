// A contact sheet of a notebook. node tests/sheet.mjs <book> <lesson,lesson> [seconds] [w h]   seconds after pressing the first action
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const [, , name, list, secs = '1.6', w = 1100, h = 620] = process.argv; mkdirSync('/tmp/shots', { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [], out = [];
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', (e) => errs.push(e.stack.slice(0, 500))); p.on('console', (m) => { if (m.type() === 'error' || /shader|THREE/i.test(m.text())) errs.push(m.text().slice(0, 500)); });
await p.goto('file://' + process.cwd() + `/dist/${name}.html`); await p.waitForFunction(() => window.__notebook, null, { timeout: 60000 });
for (const n of list.split(',')) {
  await p.evaluate(async ([n, s]) => { const k = window.__notebook; k.manual(true); k.go(+n); for (let i = 0; i < 400 && (k.busy() || i < 5); i++) { k.step(1 / 30); await new Promise((r) => setTimeout(r, 0)); } k.stopTour(); k.setView('scene'); k.B.lessons[n - 1].actions?.[0].do(k.fig(), { set: k.setVal }); for (let i = 0; i < Math.max(s, 0.1) * 30; i++) k.step(1 / 30); for (let i = 0; i < 1; i++) { } k.setView('scene', 60); k.step(0.001); k.aimNow?.(); k.render(); }, [n, +secs]);
  const f = `/tmp/shots/sheet-${name}-${n}.png`; await p.screenshot({ path: f }); out.push(f);
}
const T = `/tmp/shots/sheet-${name}-${list.replace(/,/g, '')}${w < 600 ? 'm' : ''}.png`; if (out.length > 1) execFileSync('ffmpeg', ['-v', 'error', '-y', ...out.flatMap((f) => ['-i', f]), '-filter_complex', out.length === 4 ? 'xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0' : `hstack=${out.length}`, T]); console.log(T, errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 4).join('\n') : 'clean'); await b.close();
