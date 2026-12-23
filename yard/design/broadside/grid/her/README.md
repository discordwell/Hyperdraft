# Her, on the table

`ships.js` holds the ships that can stand there; `?ship=<name>` or the table's menu picks one, and the menu's choice is kept. `organ` is `../organ/her.js`, `dam` is `her.js`, `block` the grey block of `../pieces`. A ship is a module that gives:

- `begin(space, { phone })` once: `space` is `{ scene, sun, dir }` of `../pieces/space.js`. What lies around the board is the ship's too.
- `make('her', { square, guns })` a group with `kind: 'her'`, `sway` (parts are bolted to it at height 18), `at0 { x, z, turn, hurt, sunk }`, `square`, `u`. Bow along +x, seven cells of 50 long, three wide.
- `pose(p, { x, z, turn, hurt })` at once; `hurt` is the part of her hull that is lost, 0 to 1: her twelve districts go dark one by one.
- `play(p, 'fire' | 'move' | 'turn' | 'hit', o)` sets `p.act = { len, f(t), end }`; the table drops it or sets `p.rate`, so smoke and light must live on without it.
- `arm(p, { port, starboard, bow, stern }, { quiet })` each a list from the bow of `'shut' | 'open' | 'loaded' | 'ready'`: five to a side, or as many as `guns` says. A toy with six sides says them by name, three each: `bow`, `port bow`, `port stern`, `stern`, `starboard stern`, `starboard bow` (`../board/guns.js`). `quiet`: a player only looks at what may come, so she shows it and is not heard.
- `struck(p, [x, z], { harm, part, over, held })` a shot lands on her there; `part` of her hull goes with it, and her lights go out one after another from that place (`after(j)`, `fails` in `../pieces/hurt.js`). `held`: a gun or a Tug took it. It gives `{ x, y, z, out }`, the place and the lights it puts out, for `hurt.js` to draw. A ship that gives nothing is hit without a picture. `stands(p)`: somebody wanted to see the end, so whatever has struck her is over. `drop(p)` she is taken off. `frame(camera, seconds)` before every picture.
- `sit(p, { full, shots, dark, house, hush, close, mute })`, `now()`, `ground()` and `points(n)`: only a ship that has them gives the cards their pictures. `sit` poses her for one picture and returns what puts her back.

`node board/build.mjs her/look` writes `look/index.html`, the sample fight with this ship.

She may also give:

- `lead` the seconds before her first gun, or `pace(n, some)` for a side of `n` guns: `{ first, span, rest, len }`, the seconds before the first gun, from then until the last shot has landed (gun `i` of `n` lands at `(i + 1) / n` of it), the quiet after it, and `len: -1` when the motion is played as it was made. The table times every hit by it, and `fire` is told `first`, `span` and `lines: [[from, to, side]]`, one for each gun that fires.
- `SEA` how high the ice lies on which she leaves her mark, `room(x, z)` a place that the spouts of a side leave free, for the ship that dies there.
- `hear(on)` when she has a voice of her own.
- `cast(false)`: the ice takes no shadow of the sun from her, for a toy in which her shadow is a rule and drawn by the toy.

`anchor.js` is what stands at the bow of both: a crane, and in it her anchor, as large as a district, which swings later than she does (`Hang`: `step(rate, run, dt)`, then `put(mesh, scale)`). `weight.js` is what both ships have in common when they come round: `late(p, dt)` puts her where so much of her is by now and says how fast she turns, from which each leans as she likes. `ring.js` is the ice both lie in: plates, cracks and bands painted once into a picture that repeats (`ready`), and `lane`, which remembers where she has been. A ship calls `lane.step(x, z, turn, dt)` before every picture and spreads `RING` and `RINGED` into the shader of its ice; `ringed(w, moat)` gives the color there and how far it is open. `travels(on)`: over this board she goes and the lane grows behind her (Six Sides, Her Shadow), or she stays in the middle and it lies straight astern (Full Side), where it shuts after a swing and a new one runs out behind her. `opens(cells, size)`: a toy in which open ice is a rule says which cells are open; the lane is then exactly those and where she goes, and the lane she came with has frozen over. Before every picture a ship also calls `space.shades(numbers, clock, seconds)`
with whatever throws a shadow: the shadows are painted again only when one of the numbers is another.

## Her part in the first lamp
`dawn.js` and what `skin.js` knows of the night (`uNight`, `uMorn`, `uAir`, `uHouse`, the first three shared with `../organ/look.js`). In the fights `uNight` is 0 and nothing is different. While the first lamp plays her lights burn cold and go
out where the morning comes; a district that was dark after the fight (`uOut`) stays dark until then; her gates sound with the part of her they are in. Close by she is plain blocks, so the eye stands beyond her stern and nothing of her is nearer
than about a kilometer and a half.

In the first look `near(p, k)` in `dawn.js` makes it night by taking her sun away and not by `uNight`, so her lamps stay warm and nothing jumps when the eye arrives at the board. The eye begins low over her town, under the great wall (`eyes.first`).

## What tells how large she is

Asked how long she is, people who had never seen her said 600 to 1200 m of the dam with only villages on her, and of this one 2400 to 3000 on a page shrunk to less than half, 2000 to 2500 from an arm's length, 3000 to 4000 at full size (2026-12-22, a picture each, three answers).

- `skyline()` in `body.js`: high houses of dark glass in the middle of every village, round her bridge and along the steps of the hill. A village alone was taken for the crowd in a stadium. They stand in the first look and in the first lamp too. On a phone there is a quarter of them.
- Her windows are smaller on the board (`uFine`), so nobody counts them as ten storeys, and the lamps of her rim and her shore are a line and not beads.
- `weather.js`: clouds over her villages and their shadows, steam from her three stacks that stays where it was, a train on each avenue. The clouds, the steam and the timetable are those of `../organ/weather.js`, and what is said there holds: none of it can cover a foe, a number or a cell. A side tears the cloud over it, and the steam of her gates lies along her foot as a bank of fog for half a minute after it. On a phone there is only one train. With reduced motion all of it stands.
- `#without=weather`, `breath`, `train` and `windows` leave these out.

## What the dam costs

Counted 2026-12-22 in the sample at 1728 x 934, drawn without a graphics card on a busy machine (load 9 to 13), the clock held. Milliseconds for one picture, the fastest of fourteen, in three runs. Only the ratio means anything: nobody has measured a real graphics card or a phone.

| | grey block | dam |
| --- | --- | --- |
| at rest | 189, 98, 106 | 452, 324, 327 |
| in a full side, 2.3 s after the order | 268, 175, 122 | 502, 337, 406 |

About three times the block at rest, and two to three times in a full side. The spouts of ice make no difference that can be told from the noise. By parts, in a quieter hour (230 to 250 for the whole picture): her body 110 to 160, nearly all of it pixels and not points; the ice 25 to 45. With her high houses and her weather a picture of the board takes about a fifth longer than before them on the same machine (2026-12-22, medians of sixteen), and has as many triangles, 103 thousand in 37 calls.

To measure her again, hide `sway` and not the ship: `put` in `her.js` shows the ship again before every picture.
