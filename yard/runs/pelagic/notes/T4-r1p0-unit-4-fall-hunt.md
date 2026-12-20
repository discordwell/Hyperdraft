# T4 r1 p0 unit-4-fall-hunt: notes

- Started. Lane: the gameplay lane (from `pnpm yard stage where`). My paths: `yard/games/pelagic/mechanics/fall/foes.ts`, `yard/games/pelagic/test/foes.test.ts`, `yard/games/pelagic/test/helpers/foes.ts`.
- Late notes read at start: 85 rows, LN2001 to LN2085.
- 20:20 `mechanics/fall/foes.ts` written; `tsc` clean. Added export `drawHunt(es, s)`: the Eat-over-an-empty-fall skip and the rival arm's call to `rivalIntents`. It needs `fallTurnStart` (fall-round) to call it after `sinkTheDead`: an integrator note.
- Kin bite: +1 health and +1 most health on the chassis foe (no hp event, so nothing reads as a heal). Hunter bite: Grown status and `s.grown`. F4 heals arm: `healEnemy`.
- `foesCheck` refuses a `mend` on any foe (promise 8, structural), a Grow on a kin, a Guard on a hunter, a Call of a non-kin or with no limit of the floor, an unknown hit word, a kin striking other than its power, and a case without exactly one hunter.
- Late notes re-read: 85 rows, none new.
- 20:35 `test/helpers/foes.ts` (test foes and fights, `withTestFoes`) and `test/foes.test.ts` written: promises 8, 24, 25; breaks 8 (F4 heals arm) and 24 (planted intentHidden ignoring glow); hit words, coming, fellToWin, drawHunt, Blot, Hollow Stone, the rival draw (rival.ts mocked), foesCheck faults. `tsc` clean but for the missing `test/helpers/fixture.ts` (fall-play's). Waiting for siblings to land to run them.
- No peer agents are reachable (ListAgents), so the `drawHunt` wiring in `fallTurnStart` goes to the integrator through the report.

## 20:25 UTC
- foesCheck: dropped the try/catch. `foeOf` returns null (does not throw) when `mech.fall` fails data.ts's private `foeFaults`, and `fallCheck` reports no enemies, so foesCheck now reports such a foe as `fall.foe`. Test added (role "boss").
- tsc: only the missing `test/helpers/fixture.ts` (fall-play's) left. Late-notes: still LN2001-LN2085, none new.
- Next: wait for fixture.ts, then vitest foes.test.ts, tsc, `pnpm yard check --stage T4 --game pelagic`, report.

## 20:31 UTC
- Fixture landed (20:27); fall-play then moved its ids to underscores and added data.ts `idOf` (core ids take no hyphen). My test foes' and moves' ids were hyphenated too (`test-plain`, `strike-2`): fixed in helpers/foes.ts (`contentKey`), tests read move ids from the builders (`eat(2).id`), decks and keepsakes go through `idOf` (fight.ts's `cardId(k)` would throw on `source-glow`).
- foes.ts: Hollow Stone and Blot read `fallKeepsakes`. tsc clean.
- Real run: 7 pass, 16 throw on `fallRunInit` (fall-run's stub).
- Early run in scratch (fall-run/observe/value/words/counts as stand-ins, no ink): 18 of 23 pass, promises 8 and 24 and both breaks among them. Breaks now play the clean example first, so a stub's throw cannot pass a break.
- Still waiting: promise 25's four (need fall-value for the t2 bot's value, and ink) and Blot (needs ink).

## 20:36 UTC
- The fixture now carries shared helpers (`ids`, `withFallModule`, `failsItsCheck`). My tests use them: breaks run the clean example, then `failsItsCheck` on the planted copy (an AssertionError, not any throw).
- Seam with fall-play: floor.ts `kinSizeOf` is power + Grown + hp + Grown. My kin bites put the +1 toughness in the chassis health (hp and maxHp), so the Grown counts twice in a kin's size (a 1/2 kin that ate 2 reads 9, not 7), and the block rule's biggest-first order is off. The kin's health must hold its toughness, because strikes wound the chassis hp (round.ts `lives` reads `k.hp`). Fix needed in floor.ts: `foePowerOf(es, s, e) + e.hp`. Regression test added in foes.test.ts ("a kin's bites count once in its size"); it fails until floor.ts changes. Integrator's to apply (not my path).
- Late notes: 85 rows, none new.

## 20:46 UTC
- fall-play read my size test and fixed floor.ts `kinSizeOf` (power now + health), with its own regression in floor.test.ts. My "a kin's bites count once in its size" test passes in the scratch run. The seam is closed.
- A scratch probe by hand: the wall falls to three Bites (hunter at 3; her health 60, 56, 51), and in the full fall two fry eat 2 each before the hunt eats 4 (10, 6, 2). The planted states have the answers the promise names; promise 25's tests wait on fall-value (the searching player's value), fall-run, observe and ink.

## 20:58 UTC (finishing)
- fall-run, fall-value, ink and the rest are not started yet (units 5 and 6 began at 20:46), so waiting holds a slot they need. Finishing now with the tests left in.
- Lane run: tsc clean; foes.test.ts 5 pass, 19 throw on `fallRunInit`. Scratch run with stand-ins: 19 of 24 pass; promise 25's four wait on fall-value and ink, Blot on ink.
- `pnpm yard check --stage T4 --game pelagic`: promises 8, 24, 25 shown; it fails on other units' promises and on the pack (still the scaffold's).
- Report: run/results/T4/r1/p0/unit-4-fall-hunt.md. Late notes at last read: 85 rows, LN2001 to LN2085.
