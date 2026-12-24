// Bundles each src/<name>.main.js into one self-contained HTML file in dist/.
import { build } from 'esbuild'; import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
for (const f of readdirSync('src').filter((n) => n.endsWith('.main.js'))) {
  const name = f.replace('.main.js', ''), meta = (await import(`./src/books/${name}.js`)).default;
  const r = await build({ entryPoints: ['src/' + f], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', loader: { '.woff2': 'dataurl', '.css': 'text' }, legalComments: 'none' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>${meta.title}</title>\n<meta name="claude:search" content="${meta.about || meta.sub}">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="${meta.title}">\n<link rel="apple-touch-icon" href="icon.png">\n<meta name="description" content="${meta.sub}">\n</head>\n<body>\n<script type="module">${js}</script>\n</body>\n</html>\n`;
  writeFileSync(`dist/${name}.html`, html); console.log(name, (html.length / 1024).toFixed(0) + ' kB');
}
