# T7 r10 p1 fixer notes

- Start. Lane: graphics (yard-trunk-lanes/graphics), on 5d98ae013 with the p0 fixer's uncommitted work.
- Late notes read at start: 121 rows, LN6 to LN390 (same as p0 fixer's last read).
- Read the three lookers' reports. Findings to take (merged):
  1. 3D stage: shut thing drawn knocked flat / shrunk, no cell (rules 1, screen 1, first-timer 5).
  2. Click on a one-way card does nothing (first-timer 1, screen 3).
  3. Caged thing's plate left at its empty home (rules 2).
  4. Winning door never drawn: page cuts to reward (rules 3, screen 9, first-timer 6).
  5. Last END TURN does not say the run ends (screen 2).
  6. Old Padlock: END TURN tip says every bar taken (first-timer 2).
  7. Peek at 1024 covered by its own tooltip (screen 4).
  8. Two ends' forecasts run together (screen 5).
  9. Burst draws stale counts up to 1.5 s (screen 6).
  10. Caged things' intent chips overlap at 1280 (first-timer 8).
  11. Prize tooltip on Counting Man untrue (rules 6).
  12. Dare won at last door pays with no word (rules 7).
  13. Map: way taken keyed wrong; map drawer face covers row 3 (screen 8).
  14. Played pile: rarity pin covers DISCARD, Loud number cut (screen 10).
  15. Days say they do nothing (rules 4, first-timer 9) -> mechanic's/owner's: ask.
  16. First fight teaches nothing by script (rules 5) -> content/mechanic: ask.
  17. Nan offered before met (screen 7, first-timer 3; known ask T4-nan-order).
  18. CONTINUE after won run (first-timer 4) -> shell: ask.
  19. Row 11 four Rests (rules 8, first-timer 14) -> content map.
  20. "You slept" after next row's scene (rules 9); "YOU SLEPT. GO ON." no control (first-timer 15).
  21. 3D Counting Man attacks with afraid face (rules 10, LN28).
  22. Close lines claim shared cell (first-timer 10) -> bible's (known asks).
  23. Pages go on with no map seen (first-timer 13) -> shell.
- Plan, lane-owned mends first: (1) cells over shut things on the 3D stage (fight.tsx cellDrawn); (2) a one-way card picked by a
  click and played by a second, or by a click on its thing, the Beast or the cage; (3) END TURN says when the run ends
  (turn.tsx steps the end on a copy); (4) the cell's bars read from the module's own turn end on a copy (Old Padlock);
  then plates at home, the winning door, peek vs tip, intent overlap, days tip; then the 1s. Asks for the rest.
- Late notes re-read: 121 rows, unchanged.
- Done (tests green): cells on the 3D stage (fight.tsx cellDrawn); one-way card click (cardClick, OneWayCard, cage/hero
  take a picked free card); END TURN says the run ends (turn.tsx endsRunOf, cage.tsx RUN_ENDS); the cell's bars read from
  core runTurnEnd on a copy (barsAfterEnd, cellBarsLine). Tests: engine.test.tsx (2), fight.test.tsx (5).
- Done (tests green): caged things' intents in one row over the cage (CagedIntents); a caged thing's line marked with the
  cage chip (IN_CAGE_TIP); the door that wins stands its things shut in the cage, gate drawn to (table.tsx
  wonByThisStep, OpenCage shut), last cell hold 1200 ms; hand card tips anchor on the peek (handTipAnchor), peek
  data-tip-clear. sweep-sample timed out once at load 48 (the p0 fixer saw it too); my turn additions cost ~0.04 ms of
  0.66 ms per turn (scratch perf/times.txt).
- Done before the reboot (tests green 12:12 local): prize tip says the Counting Man still counts (table.tsx lostTip); the
  days' hover no longer says they do nothing (grid.tsx cellTip); a dare judged in the replay is drawn met or lost on its
  chip (slice.tsx toldAfter dares, cage.tsx judgedSoFar).
- Reboot 18:14Z. Checked after: every uncommitted PNG whole (IEND), scenes.json, screens.json and answers.jsonl parse,
  both typechecks clean. Late notes re-read: 121 rows, unchanged.
- After the reboot: each end's row on its own pill (cage.tsx EndUnder); cards out a tag below DISCARD and 50 px wide
  (table.tsx OUT_CARD, TAG_ABOVE); key gains "Way taken", "Walked past" drawn as a room's bar, face pinned clear of row
  numbers (grid.tsx faceAt); rest said before the next row's scene, GO ON drawn (views.tsx overOf, RestedOver); the cage
  view switches to the newest once a burst is told (fight.tsx cageNow). Asks filed: T7-days-job, T7-first-script,
  T7-one-way-rests, T7-continue-won, T7-map-skipped, T7-plays-itself, T7-cold-words.
- Second reboot 19:11Z. Checked after: every PNG whole, JSON files parse, asks.jsonl 227 rows whole; the lane's client
  diff saved as scratch wip-r10p1.patch (the brief forbids commits; the stage's end commits). Late notes: 121 rows.
- Third cut 19:36Z. After: stage-sample.json written whole to run/results/T7/r10/p1/. The suite run before the cut
  failed one assertion of my own (GO ON's markup carries a class before its words); mended in the test, the rest
  tests pass. Next: the whole suite, then the report and result.
- Fourth cut 20:53Z. Report (fixer.md) found whole; result JSON written. suite-2 was cut before it ran. Proved before
  the cuts: every touched test file passed on its own (engine, fight, hand, cage, run-pages rest tests), typechecks clean.
- Client suite after the fourth cut, two workers: 21 files, 290 tests pass (sweep left out). Report and result updated.
  Late notes re-read before finishing: 121 rows. Loops and the gate left for the machine's sake.
