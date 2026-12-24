# Interactive Notebooks

Physics books you can play with. Ink drawings stand up off the page, and you drag, press and measure them. Each lesson
has a guided tour, a prediction, a challenge and working physics. Each book ends with a quiz and its sources.

**Play them on a phone or computer: https://jmathew722.github.io/Interactive-Notebooks/**

| Notebook | Topic | Lessons |
|---|---|---|
| [How Things Move](outputs/examples/01-kinematics/) | Kinematics | 7 |
| [Why Things Move](outputs/examples/02-dynamics/) | Dynamics | 7 |
| [How Water Moves](outputs/examples/03-fluids/) | Fluids | 8 |
| [Where the Joules Go](outputs/examples/04-energy/) | Energy | 7 |
| [AME 20216 Lab I](ame-20216-lab-1/) | Fall 2026 lab manuals, with simulated expected results | 11 labs and the in-lab exam |
| [AME 20216 Lab Lectures](ame-20216-lab-lectures/) | Fall 2026 lecture videos, rewritten as notes with animations | 28 lectures, a course map and a quiz |

Each notebook is also a single `.html` file in its folder that works offline once downloaded.

## What is where

| Folder | Holds |
|---|---|
| `outputs/examples/` | The four finished example notebooks, one folder each |
| `examples/`, `ame-20216-lab-1/`, `ame-20216-lab-lectures/` | The three pages the start page links to: the list of examples, and the two AME 20216 notebooks |
| `index.html`, `sw.js`, `assets/` | The website's start page, its offline copy, styles and pictures |
| `src/books/` | The lessons and the physics |
| `src/engine/` | The shared engine that draws and runs every book |
| `tests/` | Physics tests, scripted play and screenshot tools |
| `docs/` | [Architecture](docs/architecture.md) and [workflow for making a new notebook](docs/workflow.md) |

## Build

    npm install
    npm test             # physics tests
    npm run build        # writes dist/
    npm run check        # plays every lesson in Chrome
    npm run release      # builds, then updates outputs/examples/ and the two AME 20216 pages

`npm run check` expects Chrome at `/usr/bin/google-chrome`. To use another path, change `executablePath` in `tests/interact.mjs`.

## Credits

Look and teaching pattern inspired by *Every Joule* by Techartist (https://iamtechartist.com/every-joule/). No code, text
or art from it is used here. Built with three.js (MIT). Fonts: Source Serif 4 and Caveat (SIL Open Font License).
