# Her, on the table

`ships.js` holds the ships that can stand there; `?ship=<name>` or the table's menu picks one. `dam` is `her.js`, `block` the grey block of `../pieces`. A ship is a module that gives:

- `begin(space, { phone })` once: `space` is `{ scene, sun, dir }` of `../pieces/space.js`. What lies around the board is the ship's too.
- `make('her', { square, guns })` a group with `kind: 'her'`, `sway` (parts are bolted to it at height 18), `at0 { x, z, turn, hurt, sunk }`, `square`, `u`. Bow along +x, seven cells of 50 long, three wide.
- `pose(p, { x, z, turn, hurt })` at once; `hurt` is the part of her hull that is lost, 0 to 1: her twelve districts go dark one by one.
- `play(p, 'fire' | 'move' | 'turn' | 'hit', o)` sets `p.act = { len, f(t), end }`; the table drops it or sets `p.rate`, so smoke and light must live on without it.
- `arm(p, { port, starboard, bow, stern })` each a list from the bow of `'shut' | 'open' | 'loaded' | 'ready'`: five to a side, or as many as `guns` says.
- `struck(p, [x, z])` a shot lands on her there. `drop(p)` she is taken off. `frame(camera, seconds)` before every picture.

`node board/build.mjs her/look` writes `look/index.html`, the sample fight with this ship.
