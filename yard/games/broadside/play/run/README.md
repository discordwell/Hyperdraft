# A run

`table.mjs` holds every number, `chart.mjs` deals a chart, `road.mjs` is the rules, `../grid/board/road.js` its pages, `sailor.mjs` chooses at the stops when runs are counted. Why each thing is there: `../../reasons.md`.

Three acts. Each is a chart of stops and an end, and each kind of stop gives in its own way.

| Stop | How it gives | What |
|---|---|---|
| Start | chosen | one of three cards, one of each kind, refitted; or none |
| Fight | chosen | one of three cards, all of the kind the chart shows; or none. Steel |
| Hard fight | given | the part that is seen on its deck; or none. More steel |
| Signal | a deal | two to four choices with their price and what they give, one of them for nothing |
| Wreck | found | one thing unseen, and more for hull |
| Quiet water | spent | watches: mend, refit a card, clear a jam |
| Yard | bought | for steel: parts, a ship lost for good built again, a card struck off |
| End of an act | chosen | one of three old cards, one of each kind; or none. She is whole again, and the next chart lies open |

`road(toy)` gives `start(seed, 'hard' | 'regular')`, `legal(s)`, `step(s, key) -> { state, events }`, `see(s)`, `over(s)`: null, 'won' or 'lost'. `migrate(s)`: a state of an older build, the same back where every id in it is still known and something can be done, else null. `replay(match)`: a fight again, key for key, from `log[].match`: what it began with and every key that was played. `stands(s, fight, done)` is for a page that plays the fight itself.

## What a toy brings: `ROAD` in its `rules.mjs`

1. `trades`: the names of the three kinds of card, by their place 0 to 2.
2. `cards: { id: [kind, 'plain' | 'seldom' | 'old'] }`: every card an offer can hold. Where a rarity has none, the nearest one stands in.
3. `refitted: { id: its refitted id }` (or `drilled`, the older name): a card of its own in the rules and in `WORDS.cards`, with the same `name`. The page marks by itself which words of the text are new.
4. `parts: { id: 'small' | 'great' }`: the size is the price in a yard. `dearer: [id]`: with one of these everything in a yard costs more.
5. `lineups: [{ id, name, about }]`: the fights, with their names.
6. `acts: [{ first, kinds, hard, end }]`, one for each act. `first: [id]`, only for act 1: who stands at the first stop, by kind. `kinds: [[id], [id], [id]]`: the fights by what the foe carries. `hard: [{ id, part }]`: a hard fight and the part on its deck. `end: [id]`: one of these ends the act. An act that is missing is fought with the last one there is; without `acts` the older `fights`, `hard` and `last` are read.
7. `opens: { id: what }`, if it likes: what a fight begins with. The chart puts no two that begin alike at stops that follow each other, as long as there is another.
8. `next: ['tailed']`: the harder starts of `NEXT` in the table that `start` can make. A choice of a signal that asks for another one is not there.
9. `start(seed, fight, 'hard' | 'regular', { deck, parts, lights, of, act, at, taken, next })`: `lights` of `of` is what is left of her hull, `act` 0 to 2 and `at` the stop, so that a fight can grow on the way; `taken` lies in the first hand. And a card `jammed`, which does nothing but lie in a hand.
10. `see(state).lost`: the cards that are lost for good. When the fight is over they are out of her deck, and a yard can build them again.

`node --test run/test.mjs run/road.test.mjs` sails the charts and a hundred runs by random keys and says what is missing or named wrongly. `node grid/shadow/count.mjs sail` counts whole runs.
