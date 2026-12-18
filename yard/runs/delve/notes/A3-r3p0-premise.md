# A3 r3 p0: premise, notes

Seat `premise`, stage A3 (the pool) of `delve`, round 3, a premise round.

## Read at the start

- Late notes: 199 rows, LN1 to LN426, read. LN426 (maintainer, A3) outranks the brief: the stage's end failed on seven
  tests of `yard/games/delve/client` alone; mend those first; LN417 to LN422 carried every failing check to A5, G4 and
  A6, so no card is retuned and no measure is run again for them.
- The gate both rounds failed (`run/results/A3/r1/gate.log`, `run/results/A3/r2/gate.log`): `content.fire-census` and
  `page.says-true` in both; r1 also `fights.every-fight-ends`; r2's end also `run.stage-end` (the loop at the merged
  head).
- `yard/games/delve/game.json` gives the gameplay lane `yard/games/delve/client/**` and `audio/cues.ts` since
  d8474ca2d (2026-12-17). Both rounds worked before that and filed the client's faults as asks to graphics.

## Work log

### The assumption both rounds made

What fails A3's gate is a fault of the pool, mended with the pool's means (a card's numbers, a refit of the drafter), and
what is the client's waits on an ask to graphics while the stage ends.

### Probes (nothing changed; existing data and one test run)

1. `content.fire-census`, from `run/lab/coverage.json` and `yard/games/delve/players/run-policy.json` as they stand: all
   16 never-played cards were laid 136 to 815 times each in the census's own sampled fights; all 16 are weighed below 0
   by the installed fit (-3.3 to -30.5); no card weighed above 0 is on the list; 46 cards weighed at or under 0 were laid
   in whole runs only 1 to 115 times (random and greedy runs, which reach few rewards). The list is the drafter's table
   read back, not a list of cards that do nothing. r1 refitted twice (22 left), r2 once in part (16 left).
2. `page.says-true`: the 67 faults are all `page.says-unclaimed` on the fight page's Lift control. The control is the
   client's since T7 (41ecdb33c, 2026-12-09); the fault kind entered the check at 9b34c446f (2026-12-12, ask
   A1-says-unclaimed); the check last passed on delve before that (`run/verdicts/check.page.says-true.json`, content
   2506a6befbc5ae28). The same 67 in r1 and r2. No pool change raised it or could mend it.
3. The stage's end (`run/results/A3/r2/stage-end.log`): `pnpm game` at the merged head failed on 7 tests of
   `yard/games/delve/client` alone (three harness suites timed out under load and passed alone). The 7 are the three
   things r2 filed as asks to graphics (A3-released-hash, A3-client-temper-bar, A3-client-rise-note). Run again at the
   lane's head 6d17f0495: see below.
4. `yard/games/delve/game.json` at the lane's head lists `yard/games/delve/client/**` for the gameplay lane (d8474ca2d).

Read: the assumption is false in both halves. The two blocking checks read the drafter and the client, and are carried
(LN417, LN418). What holds the stage is the client's suite, which the pool's own changes made false and which is this
lane's to mend now. No earlier stage is owed work for it.

### The probe run (before any edit)

`node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/map-run.test.tsx test/engine.test.tsx
test/fight.test.tsx` at the lane's head 6d17f0495: 7 failed, 178 passed, the same 7 as the stage's end. fight.test.tsx
took 428 s under a machine load of 30 to 76.

### Causes found, and the mends (LN426)

1. map-run, 3 tests. `client/engine.tsx` `RELEASED` was keyed by the head's own content hash (d6dd..., r1's), so every
   change of content closed every released save. Mend: the table is by variant; `migrateSave` opens a released hash on
   whatever the head is, and `namesHeld` refuses a save that names a card, keepsake, foe or fight the pack lacks. New
   test: "opens a released save that names a card or a keepsake the pack no longer holds as another build's" (fails
   without `namesHeld`).
2. engine, 2 tests. Both, the pool changed the rule and the client lost it. The pool's `temperBar` "card" (A3 r2): no
   metal works an edge, so the tests' bluesilver Picks are no longer worked: the tests lay Keld's Heirlooms. And
   `client/turn.tsx` `scalesOf` counted by `standing.ts isWorked` alone, which is false for every card under "card", and
   ran its dry Work without the keepsakes held (`withHeld`, `keptRow`), so the chip read 0 beside a Work that lifted
   (Keld's Mark, the Anvil, Hone, Keld's Stamp; a Fold under Mason's Plumb too). Mend: the Work reports the count it made
   (`WorkPort.counted`, optional; `work.ts temperLift`), the client reads it, and lays its dry run as forecast.ts does.
   New tests: "reads Temper's count with the keepsakes held, as the Work does: Keld's Stamp works the Picks" (fails
   without the keepsakes on the dry run), "reads the edges a Keld's Mark works in the same Work, as the Work counts them"
   (fails without `counted`).
   The page's words followed: Temper's chip line and the `worked` keyword said "bluesilver or better"; both now say the
   game's own sentence (`ops/edges.ts workedRuleWords`). `test/words.test.tsx` pinned the old words and reads the game's.
3. fight, 2 tests. The tests pinned Rise's note; they read `game.statuses`' note now.

Ran: client typechecks (client, client/test, the game) clean; map-run, engine and words files 56 of 56, then engine 25
of 25 with the Mark test; the game's own fast tests (games/delve/test, examples) 1168 pass in 50 files.
Late notes read again at this append: 199 rows, LN426 the last, unchanged.

### Changed course on the Temper count (no engine change)

First built: an optional `counted` on the course's `WorkPort`, called from `work.ts temperLift`, which is what the open
ask T7-temper-counts (graphics to gameplay) wants. Taken out again: the lab's engine hash
(`yard/packages/discover/src/strength.ts engineHash`) reads every byte under `yard/games/delve/mechanics`, so one line
there makes the gate make the census, growth, strength, routes, pool-seen and fight-ends readings again, and LN426 says
no measure is run again. `git diff --quiet` on `yard/games/delve/mechanics`, `yard/games/delve/content` and
`yard/packages` holds: the round changes the client alone.

In its place, in `client/turn.tsx scalesOf`: a Temper the dry Work fired holds this Work's lift as its number (promise
29), so `tiers` is that number, and `count` is the one count `temperTiers` gives that lift for. Where no one count gives
it (no lift in the Work it is set, under the unshipped `temperSet` "fewer" or "waits"), or the Work never reaches the
Temper, the row is read by `ops/edges.ts workedCard`. The dry run is laid with the keepsakes held, as forecast.ts lays it.

Tests proven to fail without their part: the Mark test without the lift read; the Stamp test without the keepsakes on
the dry run; the names test without `namesHeld`. The two older Temper tests fail at the lane's head (the probe).
fight.test.tsx alone: 142 pass, 1 expected fail. The client's whole suite: running.
Late notes read again: 199 rows, unchanged.

### Final

The client's whole suite on the final tree: 22 files, 560 pass, 1 expected fail (558 before, with 7 failing; 3 added).
A throwaway test of a Fold's chip under Mason's Plumb printed nothing I could read, so the report makes no claim of it;
the test is removed and the tree is as it was. Report written: `run/results/A3/r3/p0/premise.md`. No ask filed; no art
handoff (no card, keepsake, foe or place added, renamed or dropped). No process of mine is left.
Late notes read before finishing: 199 rows, LN1 to LN426, unchanged.
Asks A3-released-hash, A3-client-temper-bar and A3-client-rise-note closed with `pnpm yard ask --answer`.
