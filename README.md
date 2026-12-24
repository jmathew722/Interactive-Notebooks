# Interactive Notebooks

Physics books you can play with. Ink drawings stand up off the page, and you drag, press and measure them. Each lesson
has a guided tour, a prediction, a challenge and working physics. Each book ends with a quiz and its sources.

| Notebook | Topic | Lessons |
|---|---|---|
| [How Things Move](outputs/examples/01-kinematics/) | Kinematics | 7 |
| [Why Things Move](outputs/examples/02-dynamics/) | Dynamics | 7 |
| [How Water Moves](outputs/examples/03-fluids/) | Fluids | 8 |
| [Where the Joules Go](outputs/examples/04-energy/) | Energy | 7 |

To read one, open its folder, download the `.html` file and open it in a browser. GitHub shows the code of an HTML file, not the page.

## What is where

| Folder | Holds |
|---|---|
| `outputs/examples/` | The four finished example notebooks, one folder each |
| `src/books/` | The lessons and the physics |
| `src/engine/` | The shared engine that draws and runs every book |
| `tests/` | Physics tests, scripted play and screenshot tools |
| `docs/` | [Architecture](docs/architecture.md) and [workflow for making a new notebook](docs/workflow.md) |

## Build

    npm install
    npm test             # physics tests
    npm run build        # writes dist/
    npm run check        # plays every lesson in Chrome
    npm run release      # builds, then updates outputs/examples/

`npm run check` expects Chrome at `/usr/bin/google-chrome`. To use another path, change `executablePath` in `tests/interact.mjs`.

## Credits

Look and teaching pattern inspired by *Every Joule* by Techartist (https://iamtechartist.com/every-joule/). No code, text
or art from it is used here. Built with three.js (MIT). Fonts: Source Serif 4 and Caveat (SIL Open Font License).
