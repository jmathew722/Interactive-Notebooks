# Workflow: making a new notebook

Give Claude a topic, this repository and the instruction "follow docs/workflow.md", or do it by hand:

1. **Pick the lessons.** One idea each, and each needs something a reader can change.
2. **Collect the numbers.** Open the source for each outside value and keep the quote. List invented values separately.
3. **Write the physics.** Test it against known answers before drawing.
4. **Draw each lesson.** Use the shape kit, with one main thing to drag or tap.
5. **Write the page.** Two short paragraphs, one equation, one prediction, one challenge and what the model leaves out.
6. **Write the tour.** Three or four camera stops, one sentence each.
7. **Build and look.** Capture every lesson and tour stop, then fix what reads badly.
8. **Play it.** A scripted mouse must be able to meet every challenge.
9. **Release it.** Add its folder and title to `release.mjs`, then run `npm run release`. Add a card to `examples/index.html` and
   the file to the list in `sw.js`.

## Add a notebook

1. Copy `src/books/kinematics.js` to `src/books/<name>.js`, and `src/kinematics.main.js` to `src/<name>.main.js`.
2. Put the equations in `motion.js` and test them in `tests/motion.test.mjs` before drawing anything.
3. Write each lesson as below, then run the build. Look at every lesson with
   `node tests/shots.mjs <name> 1,2:read,3:tour1` (images land in `/tmp/shots`),
   or four at once with `node tests/sheet.mjs <name> 1,2,3,4`. Add its challenges to `tests/interact.mjs`.

```js
{ id, title, build, caption, instruct,
  body: [two short paragraphs], eq: { tex: 'E_k = ½ m v^2', say: 'in words, with units' },
  words: [[term, meaning], ...],
  predict: { q, options: [2 or 3], answer: index, why },
  challenge: { text }, notes: [what the model leaves out],
  controls: [{ id, label, type: 'choice', options, value } | { id, label, type: 'slider', min, max, step, value, fmt }],
  actions: [{ label, do: (fig) => ... }],              // the same moves as buttons, for keyboard users
  tour: [{ say, dur, cam: [x, y, z, turn, tilt, distance], do(fig, api), during(fig, t) }] }
```

`build(stage, api, vals)` draws the figure and returns
`{ update(dt), set(id, value), reset(), endTour(), won(), readings() }`. The stage is about 8.6 wide, 2.6 deep and
6.5 tall, standing on y = 0. `won()` returns true when the challenge is met; it only counts after the reader has touched something.

## Report pages

The AME 20216 lab notebook (`src/books/ame.js`, chapters in `src/books/ame/`) adds flat report pages to the drawn lessons. A lesson with
The first lesson of each chapter is its lab page (`src/books/ame/covers.js`), the second is the animation. Equations are LaTeX, set by MathJax in
`src/engine/math.js`: `eq` and `eq2` blocks for displayed ones, `$...$` inside text.

`pages` holds two lists of blocks: headings, paragraphs, steps, tables, equations, figures, plots and sliders. `src/engine/report.js`
draws them on the page and in the text view. Plots of expected results are marked as simulated. `npm run release` writes it to
`ame-20216-lab-1/index.html`.

## Rules that keep it honest

- One physics state drives both the drawing and the numbers.
- Every outside number goes in `sources` with its quote and link. Every invented one goes in `chosen`.
- What the model leaves out goes in `notes`.
