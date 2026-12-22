# T4 r1 p0 unit-2-fall-play: notes

Unit `fall-play` of the architect's plan. Lane: the gameplay lane of pelagic (`pnpm yard stage where T4 --game pelagic`).

Paths: `mechanics/fall/{index,data,floor,state,mana,cardop,hand}.ts`, `test/helpers/fixture.ts`,
`test/{data,floor,mana,cardop,hand}.test.ts` (all under `yard/games/pelagic/`).

Promises: 1, 2, 3, 4, 6, 12, 19, 22, 26, 28, 29, 31.
Breaks: second source in a turn (1); pip paid by another colour (2); source dealt again from an empty deck (12, 29);
Lantern Shark stamped at join (31); a card without `pocket` caught by `fallCheck` (28).

## Log

- Started. Late notes: 85 rows (LN2001 to LN2085). Read the brief, the architect's report.
- Wrote mechanics/fall/{data,mana,floor,cardop,hand,state}.ts. tsc clean on them. Siblings have begun (core-asks's core changes, fall-hunt's test/helpers/foes.ts which imports `game` from my fixture).
- Not wiring `aimable`: core's names no card, so it would say yes to every foe. A kin-aimed card at a hunter does nothing at play.
- Contract fault found: the contract's keys (content/keys.ts, content/cards.ts: "source-glow", "glass-bottle", "kit-first") are not content ids; core's ids take a-z, 0-9 and _ only (ids.ts `isContentId`), so `cardId("source-glow")` throws. Worked to it: data.ts `idOf` turns each hyphen to an underscore wherever the fall makes an id from a key; tests pass `ids(keys)`. The contract change needed: underscores in every key.
- core-asks gave `aimable` the card: wired `aimable: fallAimable` in index.ts.
- Fixture written (test/helpers/fixture.ts). Tests run in a scratch mirror where the unbuilt stubs (run.ts, ink/fight.ts, fall/observe.ts, ink/observe.ts) have stand-ins; in the lane they throw until their units land. mana.test.ts: 8 pass in the mirror.
- data, hand, floor, cardop, mana tests written; all pass in the mirror (46 tests).
- Defect of mine found by fall-hunt's test (foes.test.ts "a kin's bites count once in its size"): floor.ts `kinSizeOf` added Grown on top of health that already holds the bite. Fixed; their test is the regression test.
- Look: the cards a look shows include core's window (scryShown is window + revealed), so those let go also go to the bottom.
- Added a kin-size regression test (floor.test.ts), Black Water's kill as a third way in promise 12 (LN2084), Jet at any foe (LN2084).
- Verification: tsc clean on the game; in the mirror my 47 tests and fall-round's 19 pass, fall-hunt's foes.test.ts fails only at fall-words' `fallCardText` and the ink (Blot); in the lane 12 of my 47 pass and 35 throw at fall-run's `fallRunInit` (unbuilt). The architect's 104 existing tests pass in the lane. `pnpm yard check --stage T4` fails two gates, neither mine: promises 15-18, 21, 27 unshown (ink, run, lean, pool) and mechanic.contract (the pack's content/index.ts still loads the scaffold's modules).
- Writing the report.
- Report written: run/results/T4/r1/p0/unit-2-fall-play.md. Late notes re-read at finish: 85 rows, none new.
