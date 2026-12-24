import { chromium } from 'playwright-core'
const run = async (book, lesson, out, night) => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
  const p = await b.newPage({ viewport: { width: 1156, height: 650 } })
  await p.goto(`file://${process.cwd()}/dist/${book}.html`); await p.waitForFunction(() => window.__notebook, null, { timeout: 30000 })
  await p.waitForTimeout(2500)
  const names = await p.$$eval('button', (x) => x.map((e) => (e.title || e.ariaLabel || e.textContent).trim()).slice(0, 14))
  if (night) await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /evening/i.test(e.title + e.ariaLabel))?.click())
  await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /^text/i.test(e.title || e.ariaLabel || e.textContent.trim()))?.click())
  await p.waitForTimeout(2000)
  await p.screenshot({ path: out, timeout: 60000 }); console.log(book, names.join(' | ')); await b.close()
}
await Promise.all([run('energy', 2, '/tmp/shots/pa.png', true), run('fluids', 1, '/tmp/shots/pb.png', false)])
