# Notes on the rules of the fight, one line a decision

- The rules are Gunline's (`yard/design/broadside/gunline/RULES.md`); the state keeps the toy's names so a page or a bench can read either.
- A card is `does: [{ v, n }]` in `content/cards.ts`. Its text, its worth and its rule all come from those verbs; no file says a card twice.
- A fight verb is one of three: `kit` (what a loaded card does when its side honks), `run` (acts at once, at the wheel or at a souvenir's moment), `rule` (a number that stands).
- `cost` is the room a card takes in a side, not energy. There is no energy: the hand, the seven places and the wheel are the price.
- The forecast is the end of the turn played on a copy. Nothing is reckoned twice, so it cannot differ from what happens.
- `see` hides the dice and the order of the draw pile. The forecast from `see` is the same, because a turn draws from the pile only after the last hit.
- A course the wheel allows is read even when it is not on the list, so a dragged course need not snap.
- No state keeps a minus nought (`+ 0` in `geo.ts`): a save does not keep it either, and the two would differ.
- Hull 70 and hits 1.4 times the toy's, because the run mends in tenths and 40 was too coarse for it.
- A tune-up changes what a card multiplies or a condition of it (a honk door to door is four times as hard, not twice; both sides are filled again, not one), never only its plain hit.
- Build ids stay `guns`, `mines`, `helm`, `guard`, because the page has colours for them. The words say honking, the road behind, driving.
- Acts 2 and 3 are Act 1's line-ups with tougher drivers until there are drivers of their own.
- The run's test player judges an act by the forecast's end, not by the state before the turn is ended; before that it lost every run in Act 1.
- Crashing costs you 6 and stops you. Two drivers that crash take 6 each.

Drivers
- **Down the barrel** (from Kick) takes the place of the toy's double for the front and back of a ship: a driver whose course would hit you where your drive ends is hit double, decided when END is pressed. Measured on 69 fights with the starter and the honking deck: with it the search ends in somebody's aim in 51% of its turns, without it in 24%, and the best plan that nobody aims at is 17 points worse, not 10; hull lost stays the same (5.4 and 6.9).
- Each driver has one property no other has, as data on its kind: `swaps`, `cover`, `mines`, `wish: "follow"`, `parks`, `load`; the Courier is the one that honks ahead. The rules read the property and never a driver's name.
- The Tailgater chooses no course: it is drawn to wherever your drive would end, live, so it cannot be dodged, only outrun, blocked, or made to hurt itself by braking.
- The Camper's circle is known a turn ahead: it is where it will stand at the end of its drive. It hits its friends too.
- The Sunday Driver takes every honk meant for what is behind it, from both sides of a fight: a wall for you as much as for them.
- A Big Rig is a long ship of three. Its danger is touch, so the painted sweep of its trailers is the whole of its plan; wreck the cab and the trailers are left.
- One long ship a fight: `chain` is every part on the road, in order.
- What a driver does is said by `tellOf` from its data, with the hits it has in that act and at that difficulty.

The examiner's item
- One a fight, drawn with its place and its pay when the fight begins: a parking spot to end in, two cones to drive between, a line to end at and not cross, a driver to pass door to door with the named side. What it pays and until which turn is `content/clipboard.ts`.
- The drivers know the place too: while you can get there this turn, they aim at it more than at the place you would drift to (`WATCH`). So the pay stands where somebody is looking, and somebody who looks at you is hit double.
- It asks for a place, never a facing: a drive has a length and a bend, which can end anywhere but not anyhow.
- `legal` lists the one even bend that leads there, so that a player that samples courses finds it as a hand does.
- Measured with a small search on 115 fights: it does the item in 41, misses it in 27, and in 47 has won before it got there. In 17 of the 41 a driver aimed at it as it did so.
