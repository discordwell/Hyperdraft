# The road she sails

`table.mjs` holds every number, `chart.mjs` deals the chart, `road.mjs` is the rules of the road, `../grid/board/road.js` its pages. What the run is and why: `docs/yard/broadside/world-ship/run.md`. Ask for an answer with `choice(stop, id)` and not from `STOPS`: while a road is not built, `UNTIL` says what an answer gives here instead of a promise that only that road can keep.

## What a toy brings: `ROAD` in its `rules.mjs`

1. `trades`: the names of its three plans. The chart, the fights and the offers name them by their place, 0 to 2.
2. `cards: { id: [trade, 'plain' | 'seldom' | 'old'] }`: every card an offer can hold. A small ship stands here only while a trade has too few cards of its own. Where a rarity has none, the nearest one stands in.
3. `drilled: { id: its drilled id }`: a drilled card is a card of its own in the rules and in `WORDS.cards`, with the same `name` and `drilled: true` there. The page marks by itself which words of the text are new. Without an entry quiet water does not offer to drill that card. An offer shows the drilled one where the table says so.
4. `ships: { tug, fighters, third }`: the card that comes along when a hail gives a small ship. `NAMES` and `WORDS.cards` have every id.
5. `parts: { id: 'small' | 'great' }`: what stands on her deck. `seats: { id: place }`, optional: of two with the same place the new one puts the old one off. `ways: [id]`: new ways to move, the pages of the Works. A way that is a card comes into the deck, any other is handed over with the parts.
6. `lineups: [{ id, name, about, ... }]`: fights that are not in the menu, in the form of the toy's own `LINEUPS`. Wherever this object names a fight, it is the id of one or the other.
7. `fights: { first: [id], trades: [[id], [id], [id]] }`: who can stand at the first stop (one for each trade, in their order, or one for all three), and at a fight of each trade. For whoever looks three turns ahead, on Hard and with nearly the first deck, one costs 2 of 12 districts.
   `opens: { id: what }`, if it likes: what a fight begins with. The chart puts no two that begin alike at stops that follow each other, as long as there is another (2026-12-23).
8. `hard: [{ id, part }]`: a hard fight and the part on its deck, seen on the chart from the first stop. One costs 4 of 12. `last: [id]`: who waits at the wall. That costs 7.
9. `next: ['tailed', 'underWay', 'first', ...]`: the harder starts of `NEXT` in the table that the toy's `start` can make. For what is not here, the road puts the wheel over (`underWay`) or ends the first turn (`first`) by the toy's own keys; an answer that asks for anything else is not offered.
10. `start(seed, fight, 'hard' | 'regular', { deck, parts, lights, of, taken, next, at })`: `at` is the stop it stands at, so that a fight can grow on the way (2026-12-23); `of` is how many districts she has when all are at work, `lights` how many are (the fights still call them that at this door); `taken` lies in the first hand. And a card `petition`, which does nothing but lie in a hand.

To count whole roads of a toy: `sailor.mjs` chooses at the stops, for any toy with `ROAD`, and the toy's own counter plays the fights. `../grid/shadow/count.mjs sail` does it for Her Shadow.

All three toys have it, thin as they are: no drilled card anywhere, no old one, three or four parts. `road.test.mjs` sails every toy and says what is missing or named wrongly.

What makes a road rich, in the order in which he meets it: ordinary fights (three for each trade, so that none comes twice), drilled cards, more cards for each trade, a fourth hard fight, parts.
