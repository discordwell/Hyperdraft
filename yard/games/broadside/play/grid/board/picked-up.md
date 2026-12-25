# What is picked up shows every place that takes it: what any look of the board must keep

The owner, 2026-12-24, for every game: "we should show highlights of the acceptable positions". Two of its four points are in the game (`b7cbb974bf`, `6c8fbc23c5`); the other two (`edb074afd6`, `599072eb4b`) wait on `game/folder` for the new look of the board.

## 1. Every place is marked at once; one that would refuse is dark; one that matters more looks different
- The places come from the rules and never from the drawing: `spots()` for a card, `ways()` for a ship (table.js). `draw()` paints them in the same picture in which the thing is taken up, `lit()` paints one.
- Marked otherwise: a bay that is hit this turn is filled red over its green (`shot`), one that is hit next turn has a red rim on top of it (`soon`, from `shotAt`; D). What would be stopped or doubled is said by the signs of `could` in grid/shadow/page.js.
- The box of a ship that is taken up goes: `.sending .tb-info` in table.css (C). It lay on places she could go to.
- Not to lose: the red must be seen while a card is held, for then one chooses the bay. Any new light goes under it.

## 2. It lies there before it is let go, with the numbers that would be true then
- `look(key)` asks the rules for the future of that order, and End turn, both hulls and all signs are drawn from it.
- A ship: `sc.leads` at the pointer, `sc.lays` where she will lie, `sc.drops` home again (scene.js).
- A card for a bay or her tube: `tries()` in table.js, `sc.tries` in scene.js, `tried` in `bays()` and `tubed()` of ship.js (A). Its body stands in the bay, what leaves at once lies outside, the thing in the hand is hidden (`.tb-ghost.lies`), and on letting go nothing flies and it is heard once.
- A card that goes on her (key ends in `:me`) is left out of `tries`: a Barrel Roll starts from what her bays hold now.
- A Hauler (haul.js): with it in the hand every thing it can take along has a ring, and the spaces it can go to alone are lit as ever. A press on a thing, or letting the Hauler go on it, chooses that thing: then the spaces where it can be set down are lit, and it hangs there in the arms (`sc.tows`). What is chosen lies under the pointer from then on, so it never takes the press itself (`whom()`).
- Not to lose: held and let go are the same picture; `tries(null)` puts back what was there.

## 3. Its own middle decides, wherever it was taken
- Card: the thing hangs with its middle at the pointer. A finger has it over itself, up to 70 points, rising as it leaves the hand: `hangs`, `placeOf` (B). Within the hand nothing is a place, for some lie under the cards.
- Ship: taken at any drawn point (`bodyUnder`, `whoAt`).
- His first and last third: the end first, and with the ship taken up again in the same turn the bay on that side (`before`). Not to lose: without it no hand can order those bays while the end is in reach.
- Not to lose: whatever is drawn over a finger must be drawn where `hangs` says it is. No name of a place at a carried card: it lay on the sign and on the bays beside it.

## 4. Let go elsewhere it goes home and nothing is spent
- `drop` gives an order only when `placeOf` has one; else `nowhere()` says why and the thing goes back (`sc.drops`, `cardsOf`).

## What proves it: grid/board/held.check.mjs, by name

`node grid/board/held.check.mjs page.html quick` runs the six that every build should pass, in about a minute: a ship is taken up where it is seen, it goes to the part of him it is let go on, and a card goes into its bay.
- 1: "a bay that is hit next turn has its red rim", "the box of a ship that is taken up"
- 2: "a card that is held over its place", "a ship that is held lies already", "one of hers held over a space"
- 3: "what a finger carries goes", "a finger: any point of a ship", "the mouse: any point of a ship", "goes to that end, taken up"
- 4: "the mouse: what missed", "a finger: what missed", "a card dropped on nothing", "the right button puts down"
- grid/shadow/mouse.check.mjs plays with real presses; its finger looks at where the thing hangs, not at itself.
- They read colours: the test of that rim counts red points (over 190, under 110, under 130). New colours need new limits there.
