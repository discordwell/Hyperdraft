# The fight, as code

Two hands build it, on one set of names. The rules are `fight/`, the page is `client/board.tsx` and `client/board/`.

- **State.** The names and shapes of the toy's rules (`yard/design/broadside/gunline/rules.mjs`): `me, foes, ports, helm, plan, hand, wakes, due`, a foe's drawn course, `forecast(s).events`, and the pure helpers the hand needs (`track, reach, most, clamp, room, used, fits, drift, sideOf`). A page that runs on the toy's rules runs on these. New things get new names; the old ones keep their meaning.
- **Keys.** `end`, `sail:<length>:<turn>`, `swing:<degrees>`, `load:<card>:<side>`, `helm:<card>`, `unload:<side>:<place>`. A card in hand is its own one, so `<card>` is the card's `uid`. The door's `read` takes any course the wheel allows, not only those `legal` lists.
- **Words.** A card is data (`does: [{ v, n }]`), and its text, its tuned-up text and the rule itself all come from that data through the verb table. No number is written twice.
- **The door.** `packages/run/src/fight-door.ts`: the run knows nothing else about a fight.
- **The page's side.** `FightBoard` in `client/fight.tsx`: a `View`, `ms(step)`, `piles(see)`.

## What the page needs of the drivers

- `fight.aims(s)`: the ids of the drivers that aim at where the drive would end now. Light them up as the course is dragged: each is hit double. On events the same is `aims: true`.
- `fight.tell(s, foe)`: what a driver does, a sentence each, made from its data with its numbers in this fight. `fight.kindOf(foe)` is the data.
- What its body must show: `foe.mute` has a bit for each side that cannot honk now (1 left, 2 right, 4 front, 8 back; a Paper Boy has one shut every turn); `foe.open` is 0 when its guns are folded (a Camper on the move, a Back Seat's off turn), and for a parked Camper the circle is its gun's `reach` round it.
- A Tailgater's `plan` is drawn to your own end and changes with every drag.
- New events: `cover` (`to` took a honk meant for `from`, which is a driver or `me`), `crash` with `to: "me"` or a driver and `from` the one that followed, `yields` for trailers left behind.

## The Freeway's road

- `f.plan.lane`: the course is a change of lanes, so it bends one way and back and ends facing as it began. Draw every course with `course(b, at, plan)` from `geo.ts`, never with `drive`.
- `s.blocks` are the wrecks that stay, `{ id, kind, r, x, y, h }`. The `id` is the driver's own, so its ship is what lies there. They stop whoever drives into them (`crash` or `ram` with `from` or `to` the wreck), a shove moves them (`push`), a prow clears them (`dies`).
- `leaves`: a driver has driven off one end. It is in `s.due` or back in `s.foes` at the other end for the next turn, the same one with the same hull. With `done: true` it was the last one left and does not come back.
- `stop` with `to: "me"`: you are made to brake, and drive no farther than `K.SLOW` the turn after (`me.slow` is that turn). The red sign at the end of your drive says so.
- `push` with `to: "me"`: a driver shoves you, on its turn. `plan()` gives `stood.get(event)`, the place where you stand when an event of theirs happens, and draws where you end up in yellow.
- `boom` with `n`: a wrecked tanker blows up, `n` is how far it reaches; it has `at: 1`, for whoever is driving has stopped. Without `n` it is a cone. Its hits have `card: "tank"`. `kindOf(foe).blows` is the circle to paint while it lives.
- `takes` (`to` the driver, `card` the uid): it has hooked a card; `foe.has` is that card from then on, and the driver harms nobody. `leaves` with a `card`: gone with it for this fight. `gives`: it was wrecked first, and the card is on top of the pile.
- A gun with `side: "stern"` honks out of the back, in line, from where the driver ends.
- `fight.wayOf(foe)` is the course a driver has planned, as places on the road. A Lane Hog's changes with every drag, as a Tailgater's does.

## What each body must show

One line for whoever draws the ships. Until then a plain one stands in (`client/board/look/standins.js`).

- **On the Phone**: a lit telephone as big as its wheelhouse, held up in front, and a driver whose head hangs over it. The bow is dented and mended with tape: it will not stop, it cannot see you, and its front is what hurts.
- **Lane Hog**: mirrors as large as doors, turned to you, with your green ship in them, and a driver who looks at you and never at the road. It should be clear that its wheel turns with yours.
- **Weaver**: a wedge whose whole stern is brake lights, with one horn out of the middle of them. From behind it is a wall of red; from the side and from before there is nothing on it to fear.
- **Snowplow**: a blade wider than its truck and taller than its deck. Nothing on it is a horn. What the blade is about to pick up should look picked up.
- **Tanker**: one round tank from end to end, a flame on it large enough to read from above. It should look full. The dashed circle round it is how far it reaches when it blows up, and it stands there from the first turn.
- **Repo Man**: a tow truck with a hook on a boom out over its stern. The card it has taken hangs on that hook, large enough to know which one it is.

## The examiner's item

- `s.item`: `kind` (`spot`, `cones`, `line`, `pass`), `x, y, h` (the way through it), `done` (`open`, `yes`, `no`), `last`. Paint it from the first turn: a spot is a circle of `K.SPOT`; `endsOf(item, K.CONES)` are the two cones and `endsOf(item, K.LINE)` the ends of the line; a `pass` is on the driver `item.who`, on your side `item.side`.
- `fight.asks(s)`: `{ what, by, pays }`, the three lines for the clipboard.
- The event `test` with `done: true` when it is done (at its place in your drive) or `false` when it can no longer be. A forecast holds it too, so the clipboard can tick before END is pressed.

## Shoves and crashes

- `crash`: `to` is what slid (or `me`), `from` what it hit (none at the rim), `n` the spaces that were left, `x, y` where. One shove can give several, each after the `push` of the ship before it: play them in their order, one knock after the other.
- A crash that stops her drive throws her `K.BACK` spaces straight back, or to what stands there: a `push` with `to: "me"` right after the `ram`. Her course is drawn to the crash, her ship where the push ends; `fight.landing(s)` is that place, and `aims` reads it.
- `spin`: `to` faces `h` now, and its course with it.
- `s.pile` is what every crash does more for each space, `s.saved` what the bumpers kept for the next honk: both worth a small sign when they are not 0.

## The pool grows (cards, first batch)

- A card at the wheel may change what stands on the road before the turn ends: Fake Left gives every driver a new `plan`, Extra Credit a new `item`. Draw both again after every act, not only after a turn.
- In the drivers' turn a slick gives a `push` and perhaps a `crash` right after that driver's `sail`. `burn` events carry `card: "glare"` or `"fuel"` when no honk lit them.
- A side with Bottled Up in it gives a `pass` and no `hit` the turn it is loaded: it is quiet on purpose.
- `s.helm.went` holds the cards spent at the wheel this turn, in order; Forgot Something takes from its end.

## The pool grows (second batch)

- `me.h` and `me.len` can change when a card goes to the wheel (U-Turn), and the bend can become nought (Floor It: `fight.most` is 0).
- With Hit and Run a drive holds more than one `ram`, each with its `push`, and goes on after them.
- A Write-Off gives a `hit` on a ship you did not pass, at the same `at` as the wreck. Litterbug gives a `mine` with `by: "me"` for each card thrown out.
- What He Said: its hits carry its own card, not the one it repeats.

## The pool grows (third batch)

- `s.drill` can go down again: `s.fade` of it ends with the turn (Turn It Up). A `drill` event at the end of a drive comes from Hot Seat or Getting the Hang of It; `s.top` can grow at the same moment, without an event.
- Rear Window honks out of the back: `hit` events with `side: "stern"` after the drive.
- With Lost and Found a `boom` with `card: "sweep"` is a cone picked up, not blown up; `s.saved` grows by it.
- After Ditch It a `crash` is followed by a `stop` and a `mute` on all sides for each ship that misses its turn.
- School Zone changes every `plan` in the middle of a turn, as Fake Left does.
- Cut Them Off pushes along the way you drive, not away from you.

## Souvenirs that change a drive

- `fight.close(s)` is how near door to door is now (Side Mirrors make it wider); use it in place of `K.CLOSE` where the page draws or says it.
- With a Parking Sensor a drive can end before a ship with no `ram`. With Cruise Control a `drill` comes at the start of the drive.
- The stop sign: every third turn (`s.turn % K.SIGN === 0`) a `hurt` with `card: "sign"` at the end of your drive and a `hit` with `card: "sign"` in each driver's turn. Worth a sign on the turn before.
- A `mine` with `by: "me"` in the middle of your drive is the cone from the Hole in the Trunk.
- Bald Tires set `helm.skid` when every third turn begins; the hand on the nose works as after Parking Brake.
