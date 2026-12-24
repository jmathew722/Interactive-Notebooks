// Copies each built notebook from dist/ to its named folder in outputs/examples/. Run after a build.
import { copyFileSync, mkdirSync } from 'node:fs';
const names = { kinematics: ['01-kinematics', 'How Things Move'], dynamics: ['02-dynamics', 'Why Things Move'], fluids: ['03-fluids', 'How Water Moves'], energy: ['04-energy', 'Where the Joules Go'] };
for (const [book, [folder, title]] of Object.entries(names)) {
  const file = title.toLowerCase().replaceAll(' ', '-') + '.html';
  mkdirSync(`outputs/examples/${folder}`, { recursive: true }); copyFileSync(`dist/${book}.html`, `outputs/examples/${folder}/${file}`); console.log(`outputs/examples/${folder}/${file}`);
}
