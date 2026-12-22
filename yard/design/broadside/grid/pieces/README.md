# The pieces of the board, dressed for the street

One unit is ten metres and a cell of the board is a hundred, so nothing can be drawn at the wrong size. `node build.mjs` makes `index.html`: one file, no network. Press a piece, press what it does.

- `begin(scene)` once; `frame(camera, seconds)` on every frame, before the picture is drawn.
- `make(kind, { side: 'you' | 'them', square: 4 })` gives a three.js group. Kinds: `SMALL`, `PARTS`, `KNOWN`, `mines`, `her`; true lengths in `METRES`.
- `pose(piece, { x, z, turn, hurt, open, load, aim, n, run, down })` puts it somewhere, at rest. `bolt(her, part, col, row)` puts a part on a cell of her deck. `drop(piece)` takes it away.
- `play(piece, motion, { to, turn, at, from, pull, what, strike })` returns a promise. Motions asked for while one plays wait their turn; `strike` is called when the shot, the hook or the bomb arrives. `motions(kind)` lists what a piece knows.
- `grid.js`: `squares(act, cols, rows, S)` and `hexes(...)`, with `at(col, row)`.

Not done: sounds, and a second look at the anchor, the thrusters and the parachute.
