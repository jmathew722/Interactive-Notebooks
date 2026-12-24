// Copies each built notebook from dist/ to its named folder in outputs/. Run after a build.
import { copyFileSync, mkdirSync } from 'node:fs';
const names = { kinematics: ['01-kinematics', 'How Things Move'], dynamics: ['02-dynamics', 'Why Things Move'], fluids: ['03-fluids', 'How Water Moves'], energy: ['04-energy', 'Where the Joules Go'] };
for (const [book, [folder, title]] of Object.entries(names)) {
  const file = title.toLowerCase().replaceAll(' ', '-') + '.html';
  mkdirSync(`outputs/${folder}`, { recursive: true }); copyFileSync(`dist/${book}.html`, `outputs/${folder}/${file}`); console.log(`outputs/${folder}/${file}`);
}
