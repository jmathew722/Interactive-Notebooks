# Architecture

One physics state drives both the drawing and the printed numbers, so they cannot disagree.

```mermaid
flowchart TD
  P["Physics: physics.js, motion.js"] --> B["Lesson file, such as kinematics.js"]
  B --> E["Engine: drawing, pages, camera, tour, sound"]
  E --> H["One HTML file per notebook"]
```

A new notebook adds its equations and one lesson file. The engine stays the same. The build packs code and fonts into
one file under 1 MB that loads nothing from the network.

## Files

| File | Job |
|---|---|
| `src/engine/ink.js` | The drawing style: hatched paper, wobbly edges, silhouettes |
| `src/engine/stage.js` | Shapes, cards, jars, flow arcs, drag handles, cutaways, the rise off the page |
| `src/engine/typeset.js` | Sets every page on a canvas and records what can be tapped |
| `src/engine/book.js` | Desk, covers, turning leaf, paper flap |
| `src/engine/app.js` | Camera, controls, tour, saved progress, text view |
| `src/engine/lab.js` | Shared lab kit: arrows, rulers, live graphs, carts, buttons, flags |
| `src/books/physics.js`, `motion.js` | All the numbers. No drawing code, so they are tested alone |
| `src/books/energy.js`, `kinematics.js`, `dynamics.js`, `fluids.js` | The notebooks. `still.js` holds four of the fluids lessons |
| `build.mjs`, `release.mjs` | Build to `dist/`, then copy to the named folders in `outputs/examples/` |
