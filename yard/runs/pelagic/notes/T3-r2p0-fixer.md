# T3 r2 p0 fixer: notes

- Started. Lane `yard/` is the gameplay lane (head 3688d0b94, clean). Scratch: `pnpm yard stage scratch T3 --game pelagic --round r2 --part p0 --seat fixer`.
- Late notes read at start: LN2001 to LN2066 (LN2066 came after the brief; placed T4).
- Inputs: three looker reports (rules 22 findings, screen 13, first-timer 13). Object: `docs/yard/pelagic/mechanic/synthesis.md` (920 lines).
- Verified against core: R6 holds (runTurnStart runs ink first under the L62 guard; dealHit on the player runs fall's beforeBlock inside it). R7 holds (waves.ts: a fight is won only when no enemy stands). R5 holds (statics come only from relics or Habits). Core's `pocket` keyword keeps a card at turn end (zones.ts) and `fall.cardText` words every card, so it is the carrier with no core change and no relic. R2: `secondWay` is required (mechanic.ts 212).
- Sim copy in scratch `sim/` (the r1 referee's, patched with RULE switches). Carmine (R1): ring [Eat 2, S3, Guard] takes the runs that reach him from 100% to 79.1% and 81.1% (out/carmine-runs.txt). Kit joining new does nothing (allies are readied at turn 1).
- Bite rising +1 each time (R13): quiet turns bitten 98.8/96.1% -> 82.4/80.1%; runs 21.5/18.5 -> 19.5/14.0; never-striker still 0 at the cap. Free opening ink (R14 first try): runs 34.5/31.5, too big a gift; trying the first ink forced with its bill instead (arms2).
- Button (R8): the sim's buttonFit reproduces the research tool: example deck 7 sources, 4 Glow, 3 Drift; starter 5 (3 Glow, 2 Drift).
- Keepsakes shown a run (R19): 13.6/13.7 all runs, 20.7/22.0 runs won (out of sim keep-shown.mjs).
- Late notes re-read: LN2001 to LN2066, unchanged.
- Arms2: first ink forced with its bill: runs 20.0/15.5 (as decided 21.5/18.5), inks 1.64/1.55 a fight: little moves, as a thing always taken should. Research button: runs 23.5/28.0. Combined (with eel form 1): 17.5/18.0.
- Eel (R11): every form that counts what Gorge makes or who eats reads alone 1.17/1.16 (was 1.36/1.37, the LN297 fault gone); none lifts partners much over partners without it. Taken: form 4, "your Gulp followers' bites give +2/+2" (partners 1.68/1.72 over 1.63/1.68; runs 23.0/18.5). Gorge stays weak as a route: open.
- Next: tests (mechanic-contract.test.ts), then the document. Late notes re-read: unchanged (LN2066 last).
- All mends together (Eel form 4): runs 18.0/17.5; J4 93.0/91.0; never-striker 2 and 0 of 200, none at the cap; quiet turns bitten 87.9/87.3; Carmine in whole runs won 69.2/63.6 of runs that reach him (98.1/96.4 with round 1's ring), 38.1/40.3 health lost; J3 Gorge partners 1.57/1.58 against 1.54/1.58 without the Eel.
- Tests written: yard/games/pelagic/test/mechanic-contract.test.ts (17) and mechanic-words.test.ts (45). On round 1's document 57 of the 62 fail; the 5 that pass are core plays and one member check. Document mended whole; all 104 game tests pass; tsc clean.
- Report written: run/results/T3/r2/p0/fixer.md. Late notes re-read: LN2067 new (placed T4: Mechanic.measures on the trunk); 6.3 names it.
