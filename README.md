# Lifeforms

A cellular automata explorer. Run Conway's Life and three other rules on a wrapping grid, load patterns from RLE, and switch to Wolfram's one dimensional rules (0 to 255).

![Lifeforms](docs/screenshots/life.png)

## What is inside
- `src/life.js` has the rule parser (`B3/S23`), the stepper, an RLE reader, a small pattern set and the one dimensional automaton.
- `app.js` draws it and handles the controls. Click a cell to toggle it.

## Tests
Blocks stay still, blinkers have period two, a glider moves one cell diagonally every four steps, the R-pentomino grows, and the Gosper gun adds exactly one glider (5 cells) every 30 generations. Rule 90 is checked row by row against the Sierpinski triangle, and rule 30 against its first step.

## Run
```
npm test
npm start   # http://localhost:8804
```
