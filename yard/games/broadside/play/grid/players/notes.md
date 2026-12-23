# The players who count: decisions, one line each

- The search tries whole turns on copies of the fight, through one object G (`game.mjs` for the game, `small.mjs` to try the search on). No player reads `see`: it costs ten times an End turn.
- Sendings are a short list with a reason each (`sends.mjs`), and a beam goes through the ships one after the other. What a ship reaches of a foe without breaking it counts inside the beam only (`nearly`): by the rules it is nothing, and a beam that believes that never brings the second ship.
- After the beams, the best plans are taken up once more: each ship is tried elsewhere and judged by what comes two turns later. So what the first beam cut too early comes back.
- Nobody knows the draw pile: it is shuffled anew before every look ahead.
- A dull player is the same search with something left out, so that it plays its dull idea well.
- `count.mjs` was written new: its old plans, cards and voyages belonged to the toy.
- A deck's plan is a table of what each card is worth to it (`plans.mjs`); `sailor.mjs` chooses at the stops by it, `knows` goes for the plan the deck is furthest on the way to.
- Later, after points 1 to 4: a census of pairs of cards (the lead's letter).
