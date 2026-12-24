// Copies each built notebook from dist/ to its named folder in outputs/examples/, and the lab notebook to its page on the site.
// Run after a build.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const names = { kinematics: ['01-kinematics', 'How Things Move'], dynamics: ['02-dynamics', 'Why Things Move'], fluids: ['03-fluids', 'How Water Moves'], energy: ['04-energy', 'Where the Joules Go'] };
for (const [book, [folder, title]] of Object.entries(names)) {
  const file = title.toLowerCase().replaceAll(' ', '-') + '.html';
  mkdirSync(`outputs/examples/${folder}`, { recursive: true }); copyFileSync(`dist/${book}.html`, `outputs/examples/${folder}/${file}`); console.log(`outputs/examples/${folder}/${file}`);
}
const site = `<link rel="manifest" href="../manifest.webmanifest">\n<link rel="icon" href="../assets/icon-192.png">\n<meta name="theme-color" content="#cdbf9f">\n</head>`;
const offline = `<script>if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js');</script>\n</body>\n</html>\n`;
const page = readFileSync('dist/ame.html', 'utf8').replace('href="icon.png"', 'href="../assets/icon-180.png"').replace('</head>', () => site), end = page.lastIndexOf('</body>');
writeFileSync('ame-20216-lab-1/index.html', page.slice(0, end) + offline); console.log('ame-20216-lab-1/index.html');
