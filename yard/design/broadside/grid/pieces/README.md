# The pieces of the board, in space and in no costume

One unit is twenty metres and a cell of the board is fifty units, a kilometre, so nothing can be drawn at the wrong size. `node build.mjs` makes `index.html`: one file, no network. Press a piece, press what it does; Space shows the end.

- `begin(scene)` once; `frame(camera, seconds)` before every picture.
- `make(kind, { side: 'you' | 'them', square: 50 })` gives a three.js group. Kinds: `SMALL`, `PARTS`, `KNOWN`, `mines`, `tug`, `her`; true lengths in `METRES`.
- `pose(piece, { x, z, turn, hurt, open, load, aim, n, run, down, lean })` puts it somewhere, at rest. `bolt(her, part, col, row)` puts a part on a cell of her deck. `drop(piece)` takes it away.
- `play(piece, motion, { to, turn, about, keep, at, from, pull, what, strike })` returns a promise. What is asked while one plays waits its turn; `strike` is called at the moment the shot, the hook or the bomb arrives. `motions(kind)` lists what a piece knows. `finish()` shows the end of everything, `stop(piece)` drops it, `pace(3)` is three times as fast.
- `send(carrier, fighters, { to })` opens it, lets them out and closes it. `ride(tugs, her)` after they `lean`: they go where she goes; `free(tugs)` lets them off. `play(her, 'turn', { turn, about })` swings her round an anchor, `play(her, 'move', { to, keep: true })` shoves her sideways. `SHOWS` in `page.js` plays each whole.
- `boats.js` and `hulls.js` are whoever sails against her in the two toys, with her own tug and the hulks: `OF` says which ship a kind of the rules is, and `scene.js` asks it before anything here. True lengths, with 20 metres to a unit: Toll Boat 410 m, Chaser 620, Freighter 720, Icebreaker 580, Fire Boat 430, Torpedo Boat 550, Minelayer 600, torpedo 240, her tug 310, a hulk 740. She is 6900. On a phone they are drawn four tenths larger. Theirs is cold light, hers is warm; the ships of `models.js` are only seen in the sample toy and on the page here.
- `dress({ material, you, them, lamp, hollow })` before the first piece gives them another look. `shape.js` says what every corner tells the material: hull, hollow, lamp, engine, band.
- `space.js`: `makeSpace(renderer)`, `squares(cols, rows)`, `hexes(cols, rows)` with `at(col, row)`. `sound.js`: `hear(true)` after a first press.
