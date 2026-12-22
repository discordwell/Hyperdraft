# T4 r4 p0 unit-2-line-bar: notes

Unit `line-bar` of the architect's plan (`run/results/T4/r4/p0/architect.md`).
Paths: `mechanics/line/{data,state,bar,landing,cardop}.ts`, `test/{bar,landing,cardop,data}.test.ts`, `test/helpers/fixture.ts`
(all under `yard/games/only-skating/`).

- Read the brief, the architect's report, the late notes (230 rows, LN257 to LN658).
- Read the synthesis whole, the contract files (types, state, feats, both tunings, both index.ts), every sibling stub,
  core's Mechanic, damage and play paths, the old round's data/landing/cardop and fixture.
- Plan: fixture first (siblings wait on it), with its own cards (pack keys, 6.3 numbers), foes for 7.1 to 7.3 and the
  park, cases at every spot shape kind, and `plantFight` (a fight set up with the line's own members only, so a unit
  test of one function runs before siblings land). Then data, state, bar, landing, cardop; then tests.
- Decision: "after a ride" (Night Wheels, Afterglow's energy) is read as `closing > 0` at the draw, so no flag is
  shared with line-ride's turn start.
- Decision: Velvet never goes under her floor by a landing, at 1 too; line-ride brings the Receiver when she stood
  at 1 and the landing reached her (`landedOn`), since a hit to 0 would let core end the fight before he comes.
- Wrote the fixture (own cards at pack keys, foes, cases at rail/ledges/floor/gap/bowl/ramp/stairs/park, `plantFight`,
  `playIn`, `lineState`), data.ts, state.ts, bar.ts, landing.ts, cardop.ts. tsc clean on my paths.
- test/bar.test.ts: 20 pass (promises 9, 12, 17, 29; decay both arms; riding god trick; parts and blessings on the bar).
- Late notes re-read at this append: 230 rows, LN257 to LN658, none new.
- test/landing.test.ts 19, test/cardop.test.ts 12, test/data.test.ts 12 pass; bar 20. The engine-level examples
  (promise 1 and 30 through steps) and mechanic.contract on the fixture pass, since line-ride and debt-fight landed.
- Fixture's `plantingOf` takes the game's defining module's members, so a planted copy's cardOp is what plays.
- Gate in the lane: every gate passes but engine.promise-examples, whose unshown promises are 3, 4, 24, 40, 47, 49
  (line-view's and debt-hub's); page.look-alike (advisory) is line-words'. The pack passes lineCheck (0 faults).
- Late notes re-read: 230 rows, none new.
