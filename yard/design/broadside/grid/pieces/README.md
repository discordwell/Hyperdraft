# The pieces of the board, in space and in no costume

One unit is twenty metres and a cell of the board is fifty units, a kilometre, so nothing can be drawn at the wrong size. `node build.mjs` makes `index.html`: one file, no network. Press a piece, press what it does.

- `begin(scene)` once; `frame(camera, seconds)` before every picture.
- `make(kind, { side: 'you' | 'them', square: 50 })` gives a three.js group. Kinds: `SMALL`, `PARTS`, `KNOWN`, `mines`, `her`; true lengths in `METRES`.
- `pose(piece, { x, z, turn, hurt, open, load, aim, n, run, down, lean })` puts it somewhere, at rest. `bolt(her, part, col, row)` puts a part on a cell of her deck. `drop(piece)` takes it away.
- `play(piece, motion, { to, turn, at, from, pull, what, strike })` returns a promise. Motions asked for while one plays wait their turn; `strike` is called at the moment the shot, the hook or the bomb arrives. `motions(kind)` lists what a piece knows. `pace(3)` plays all of it three times as fast.
- `dress({ material, you, them, lamp, hollow })` before the first piece gives them another look. `shape.js` says what every corner of a piece tells the material: hull, hollow, lamp, engine, band.
- `space.js`: `makeSpace(renderer)`, `squares(cols, rows)`, `hexes(cols, rows)` with `at(col, row)`. `sound.js`: `hear(true)` after a first press.
