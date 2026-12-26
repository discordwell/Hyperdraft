# A run

`table.mjs` holds every number, `chart.mjs` deals a chart, `road.mjs` is the rules, `../grid/board/road.js` its pages, `sailor.mjs` chooses at the stops when runs are counted. `undo.mjs` says what one press of Undo takes back outside a turn, and what it is called: every choice at a stop, until Go. Why each thing is there: `../../reasons.md`.

Three acts. Each is a map of stops and an end, and each kind of stop gives in its own way. The code keeps the older names: chart is the map, quiet is Cover, yard is the Foundry, watches are hours. What everything is called on a page is in `../../names.md`.

| Stop | How it gives | What |
|---|---|---|
| Start | chosen | one of three cards, one of each kind, refitted; or none |
| Fight | chosen | one of three cards, all of the kind the map shows, one of them never a plain one; or none. Steel |
| Captain | a card, and one thing | he is known before he is met: his ship, his deck, his parts. Beaten, he leaves one card of three of his deck, uncommon, rare or refitted, or none; and besides that his part that stands beside him on the map, or his yard crew, which mends her, or neither. Steel comes anyway. Whoever gets away, he or she, leaves steel and no choice (`away`) |
| Signal | a deal | two to four choices with their price and what they give, one of them for nothing |
| Wreck | seen on the map | a card (rare, refitted) or a part for hull, and more for more hull, unseen |
| Cover | spent | hours: mend, refit a card, clear a jam, break up a ship for hull |
| Foundry | bought | for steel, and one steel is one hull: parts, a card of each kind, refitted, hull as much as she likes (`plates:N` in one go), a card struck off; a ship lost for good built again, which no card is any more since 23 December 2026 (a run begun before that may have one) |
| End of an act | a card, and one thing | the captain who holds it and never gets away. As with any captain, and the rarest of his deck come first; he holds out three parts, his own and two she has not, by lot, and she takes one or none; no crew, for half of what she lacks is mended, on Regular all of it, and the next map lies open |

What goes with two things she has taken comes a little more often, and nothing says so (`LEANS`, `ROAD.families`). `node run/builds.mjs` counts how much a run gives somebody who builds on one thing.

Nobody waits twice on one way or abreast, and nobody comes again whom she has met (`apart` in `chart.mjs`).

What the state holds besides: `here.offer` is the cards one of which can be taken, after a short fight and after a captain. `here.one` `{ parts, crew }` is what a captain leaves besides, and `want.one` the key that was pointed at: `part:0` and on, `crew` or `none`. `here.goods` are the cards of a foundry, as `stock` its parts, and both are bought with `buy:<id>`. `sits`: the part at each of her six bays or null, and `parts` the same without the gaps. A bay works on whatever hangs there: `sits` is what one sees of her and what six parts at most come to. So a part that comes hangs where its own work is (`ROAD.seats`) or at the first free bay, and `place:0` to `place:5` hang the last one elsewhere (`want.places`, by part). With all six full `asks` is `'place'` until he has said which one comes off, and that one goes into `left`. `left`: every card and part that lay there for nothing and was not taken, in order. `log[].away`: that match has no winner. `VERSION` goes up when the state changes, and `migrate` opens the older one.

**Who holds an end** is known from the first stop on: `holds(s, act)` gives his id for any act of the run, so `holds(s, 2)` says how The Other One fights this time. It follows from the seed; in the act she is in it is what the chart says.

**One boss by himself:** the hosted page with `?trial&start=carrier` (`salvo`, `other`: the ids in `ROAD.acts[].end` without `match.`, so a new one is there by itself) opens his fight on Hard with what a real run had when it came to him (`doors.mjs`), another ship each time. The saved run is not touched and nothing is counted. `node test/site.check.mjs --boss carrier --turns 3 --pictures DIR` does the same and takes pictures.

`road(toy)` gives `start(seed, 'hard' | 'regular', lost?)` (`lost`: `{ deck, parts }` of the ship that went down in the last run that was lost; the run keeps it as `lost`, and whoever the toy names in `ROAD.heirs` can hold an end only then), `legal(s)`, `step(s, key) -> { state, events }`, `see(s)`, `over(s)`: null, 'won' or 'lost'. `migrate(s)`: a state of an older build, the same back where every id in it is still known and something can be done, else null. `replay(match)`: a fight again, key for key, from `log[].match`: what it began with and every key that was played. `stands(s, fight, done, events)` is for a page that plays the fight itself; events: what has led to this fight since the last call. `log[].hurt` is what the fight took from her hull, wound by wound, `[{ by, n, turn, at, bay }]` as the `wounds(before, events)` of the toy gives it (../grid/shadow/wounds.mjs), for the last page; a run of an older build has none.

## What a toy brings: `ROAD` in its `rules.mjs`

1. `trades`: the names of the three kinds of card, by their place 0 to 2.
2. `cards: { id: [kind, 'plain' | 'seldom' | 'old'] }`: every card an offer can hold. Where a rarity has none, the nearest one stands in.
3. `refitted: { id: its refitted id }` (or `drilled`, the older name): a card of its own in the rules and in `WORDS.cards`, with the same `name`. The page marks by itself which words of the text are new.
4. `parts: { id: 'small' | 'great' }`: the size is the price in a yard. `bays`: the names of the six places they sit at. `dearer: [id]`: with one of these everything in a yard costs more.
5. `lineups: [{ id, name, about, captain }]`: the fights and the matches. `captain: { hull, deck, parts, great, stays, ... }` for a match: `great` is his ship in `../grid/her/captains.js`, with `stays` he never gets away.
6. `acts: [{ first, kinds, captains, end }]`, one for each act. `first: [id]`, only for act 1: who stands at the first stop, by kind. `kinds: [[id], [id], [id]]`: the short fights by what the foe carries. `captains: [id]`: who can wait at a captain's stop; where they are too few for a map, unmet ones of the act before come as well. `again: { id: id }`, if it likes: the form in which such a one comes then, a lineup of its own. `harder: { id: id }` beside `acts`, if it likes: the form in which a captain or a short fight comes when the run is on Hard, for one of `again` by his id there; the run deals it in place of the other, and Regular never sees it. `end: [id]`: one of these ends the act. An act that is missing is fought with the last one there is.
7. `opens: { id: what }`, if it likes: what a fight begins with. The chart puts no two that begin alike at stops that follow each other, as long as there is another.
8. `families: [[id]]`, if it likes: cards and parts that go together.
9. `next: ['tailed']`: the harder starts of `NEXT` in the table that `start` can make. A choice of a signal that asks for another one is not there.
10. `start(seed, fight, 'hard' | 'regular', { deck, parts, sits, lights, of, act, at, taken, next, left, lost })`: `lights` of `of` is what is left of her hull, `act` 0 to 2 and `at` the stop, so that a fight can grow on the way; `taken` lies in the first hand. And a card `jammed`, which does nothing but lie in a hand.
11. `see(state).lost`: the cards that are lost for good. When the fight is over they are out of her deck, and a yard can build them again.

`node --test run/test.mjs run/road.test.mjs` sails every way of the charts and a few dozen runs by random keys, and says where one stands still. `node grid/shadow/count.mjs sail` counts whole runs.
