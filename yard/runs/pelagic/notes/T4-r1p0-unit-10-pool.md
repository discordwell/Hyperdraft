# T4 r1 p0 unit-10-pool: notes

Lane: the gameplay lane (`pnpm yard stage where T4 --game pelagic`). Scratch: `pnpm yard stage scratch ... --seat unit-10-pool`.

Paths (architect): `yard/games/pelagic/content/{pool,keepsakes}.ts`, `yard/games/pelagic/test/pool.test.ts`.

## Log

- Start. Read worker.md, brief, architect report. No notes file before. Siblings 1 to 6 have reported; their files
  are in the lane.
- Read: late notes (85 rows, LN2001 to LN2085), synthesis 3 to 6, 8, 11, 14; story 5.2, 5.3, 6.5, 14; types.ts,
  cards.ts, keys.ts, data.ts, cardop.ts, mana.ts, floor.ts, round.ts, turn.ts, state.ts, words.ts, scales.ts, plan.ts,
  the fixture and fight helpers, the look-alike check, `cards.words` (40).
- Facts found: a seam needs `rested: true` in its data, or mana.ts spends it the turn it is laid (openSeams takes an
  unrested seam), against its words. `SourceData` is the card's, not a face's, so a source has no practised form in
  the contract. Mussel Shell's `mostHealth` is read by no code (words and worth only): dead in the base.
- Design (decided): 18 cards, 6 sources (Reef Edge, Dim Water G/D, Drop-off, Warm Silt D/H, Hot Seep, Warm Shallows
  G/H; seams rested, each seam counted in one colour), 9 followers, 3 tricks; each colour 8c 4u 2r, 8 followers at
  costs 1 to 4 twice (Drift 1,4,1,2 by T3's six); 31 practised forms for UNPRACTISED, each a clause from the closed
  list; 10 keepsakes, each a new KeepsakeRule kind at one reading site the fall already has.
- Names: titles.py check finds no Magic title among the 28 new names (34,375 titles).
- Wrote `content/pool.ts` (18 cards, 31 practised forms), `content/keepsakes.ts` (22 keepsakes as data; the ten new
  rules as `PoolKeepsakeRule`), `test/pool.test.ts` (22 pass in the lane, 11 wait on the wiring and are skipped).
- Feather Star's form: Tend 1, not a second look (LN2080, F9). Cuttlebone reads the ink at the fall's turn end ("When
  you ink, Vent 1."): the fall has no hook at the hunt's turn start, and a feed before the hunt eats would feed it.
- Names searched (names.py, in a copy of the research folder in scratch): four renamed for a game's title (Small Fry to
  Little Fry, Fish Bone to Picked Bones, Abalone to Pearl Shell, Driftwood to Sunken Log); the rest taken with reasons.
- Wiring patch for the integrator in scratch (`wiring.patch`, 330 lines, applies clean to the lane now): types, data,
  words, value, terms, and the ten reading sites, plus cards.ts's join. On a scratch copy with it, all 33 of
  pool.test.ts pass and no other test fails but the 4 that fail in the lane already (block, floor, hand: siblings').
  The join itself changes scales.test GROWS, words.test SAID and terms.test's Dazzled makers: the integrator's.
- Open: a source beyond the basic is practisable in core and changes nothing (SourceData is the card's).
- Feather Star's form changed to Tend 1 (shorter words). The T4 check fails only on mechanic.contract for the ten new
  keepsakes, which the pack already holds; with the patch, fallCheck on the pack's game is clean. Wrote the report,
  `run/results/T4/r1/p0/unit-10-pool.md`. Late notes still 85 rows. Done.
