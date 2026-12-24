// Copies each built notebook from dist/ to its named folder in outputs/examples/, and the two AME 20216 notebooks to their pages on the site.
// Run after a build.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const names = { kinematics: ['01-kinematics', 'How Things Move'], dynamics: ['02-dynamics', 'Why Things Move'], fluids: ['03-fluids', 'How Water Moves'], energy: ['04-energy', 'Where the Joules Go'] };
for (const [book, [folder, title]] of Object.entries(names)) {
  const file = title.toLowerCase().replaceAll(' ', '-') + '.html';
  mkdirSync(`outputs/examples/${folder}`, { recursive: true }); copyFileSync(`dist/${book}.html`, `outputs/examples/${folder}/${file}`); console.log(`outputs/examples/${folder}/${file}`);
}
const site = `<link rel="manifest" href="../manifest.webmanifest">\n<link rel="icon" href="../assets/icon-192.png">\n<meta name="theme-color" content="#cdbf9f">\n</head>`;
const offline = `<script>if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js');</script>\n</body>\n</html>\n`;
for (const [book, folder] of [['ame', 'ame-20216-lab-1'], ['lectures', 'ame-20216-lab-lectures']]) {
  const page = readFileSync(`dist/${book}.html`, 'utf8').replace('href="icon.png"', 'href="../assets/icon-180.png"').replace('</head>', () => site), end = page.lastIndexOf('</body>');
  mkdirSync(folder, { recursive: true }); writeFileSync(`${folder}/index.html`, page.slice(0, end) + offline); console.log(`${folder}/index.html`);
}
