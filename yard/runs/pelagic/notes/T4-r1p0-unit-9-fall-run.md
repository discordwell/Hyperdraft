# T4 r1p0 unit-9-fall-run notes

Unit fall-run. Paths: yard/games/pelagic/mechanics/fall/{run,gang,button,lean}.ts, yard/games/pelagic/test/{run,gang,button,lean}.test.ts.
Promises 18, 20, 21. Breaks: food carried between fights (18); a lean weight of 0 (21).

## Log
- Started. Read worker.md, brief, architect report. Lane is the gameplay lane of pelagic.
- Late notes read at start: 85 rows (LN2001..LN2085). No new rows.
- run.ts built: fallRunInit {kit:[]}; fallRunClose pays deeds (together/untouched/crowd) via gainGold, adds kit-first once act>=3 and a won fight's find (a3-unfed elite; a3-flashes only if kind new); fallCarried names the kit (LN2016), null in the kit's own fight. tsc clean.
- Contract changes to ask: FallState.touched (fallAfterHit sets it) for Don't get touched; FallRun needs more than kit for the Unknowns (which stop's ways were taken); FallTuning needs the Unknowns' amounts; data.ts cardDefOf must set core's `basic: true` on basics; index.ts wires `offerWeight: leanWeight`, `settings: fallSettings`.
- Button rule: port of research table.py answer with the game's own opening (hand = openingSize, draw on turn one unless noDraw, the free redeal as the mulligan). Verified in scratch (py/redeal.py): same examples as table.py defaults (starter 5: 3G 2D, Drift 1 short; s9 deck 7: 4G 3D, Drift 1 short).

## 21:25 run.test.ts written, 8 pass
- promise 18 example + break (food carried, planted run.close/init) pass; deeds, kit fixed and finds, loss, run line.
- Fixture has no kit piece cards: a `kit: true` case with a kit throws in floor.ts join; the run-line test uses an empty run kit for the fight.
- Late note LN T5 (crowd at five, Shoal's deed) is placed T5: not mine; synthesis 12 keeps three.

## 21:30 lean.test.ts (7 pass) and button.test.ts (9 pass)
- lean: engine roll via rollCardOffer on a three-card pool, shares within 3 points of 3:2:1; shop 2:2:1 via drawWeighted; never-to-nothing check + break (reward 0, shop 0).
- button: starter and section 9 lines, table.py needs grid, own-draws grid, S rows from table.py's formula, press, hand edit, board/reward/fence presence, worth 1.
- The fixture + stub-map MAP runs a real map (newRun) with settings and hub listed: used for the engine paths.

## 21:34 gang.test.ts (13 pass); all four 38 pass; tsc clean for mine
- Gang tests run on fixture + MAP + an "unknown" prize kind, acts 2 and 3 copied from act 1 (day end needs actDef).
- Whole pelagic suite: 9 failures, all other units' (hand, floor, block, ink); none trace to my files.
- yard check T4: fails only mechanic.contract (pack still the scaffold's case/drink); promise-examples passes (31).
- Headers tidied (gang, run, lean). Late notes: 85 rows, none new. Next: report + StructuredOutput.

## 21:36 report written (run/results/T4/r1/p0/unit-9-fall-run.md); late notes 85 rows at final read
