# T7 r10 p0 unit-3-fight notes

- Read worker.md, brief, architect report, late notes (115 rows, LN6..LN383).
- Lane: yard-trunk-lanes/graphics. My paths: games/beast/client/{table.tsx,fight.tsx,gestures.tsx,test/fight.test.tsx,test/hand.test.tsx}.
- Read shape.tsx, synthesis 2/5/9/11, packet sections 3/9, recipe X5 step 6, round 1's table/fight/gestures/pen (saved in my scratch r1/).
- Plan: table.tsx keeps round 1's free-of-pen helpers (hand faces on the cage's ops, intents, presentedHand) under round 1's names so the pages/run-pages ports still compile; layout per shape `Layout` extended as `FightLayout`.
- Layout decision: each thing keeps a home slot on the right all fight (loose and shut stand there; shut ones down in their cell); a thing in the cage is laid inside the one open cage between him and the room (the cage region). Cage plate sits on the cage's top bar; in-cage lines in the floor row under the cage.
- Depends (not in the contract, round 1 names): art.tsx figureScale/figureReach/reachDrawn/STORY_URLS/warmPictures, skin.tsx Loud/CHALK. Check at the end.
- Wrote table.tsx (layout on the cage, scene, hand faces on the cage's ops, intents), fight.tsx (page), gestures.tsx; tests fight.test.tsx (16) and hand.test.tsx (3), all green; tsc clean on the client and its tests.
- Neighbours landed: cage.tsx (CagePlate/ThingLine/Ends/CageCounts/DareChips), fallen.tsx (fallenPlaces/fallenFigures/FallenSpots, used), art.tsx (figureScale/figureReach/reachDrawn/look), skin.tsx (CHALK, Loud), dress.tsx (round 1's Dress).
- Defects found and fixed with regression tests: (1) the template's Card naming a spine beside SpineMarks named it twice (hand.test "each card is named once"; fails 13 vs 7 without the fix); (2) gestures lost round 1's removeCard drag (run-pages test failed; restored, drag onto views.tsx TAKE_OUT).
- Row under the feet tightened for LN185 (1): plates 56 tall, hero and cage plates as 34 px pills, feet 4 px above them; could not run the premise probe (needs a build; integrator's).
- Late notes re-read: 115 rows, unchanged.
- Own scratch build (vite --outDir into my scratch) and screenshots of five states at 1440 and 1024, 3D and 2D: page reads; fixed Hype chip over his camera, huddled the things in the cage.
- Defect 3 found and fixed: cards played this turn were drawn only as a count while facts place each at "played" (screen.installed-card-seen); now drawn face up as spines in the played zone (fight.test "a card played this turn"; fails without the fix).
- No fight number before the replay deals the fight (CagePlate, CageCounts, DareChips, Ends gated on the presented view).
- Whole client suite 21 files / 255 tests green; tsc clean on client and tests. Browser and server closed by the script.
- Late notes re-read before the report: 115 rows, unchanged.
- Added fight.test "drags a removal ... onto the take-out control". Final: tsc clean (client, tests); whole suite 21 files / 256 tests green.
- Report written: run/results/T7/r10/p0/unit-3-fight.md. Late notes at the last read: 115 rows, unchanged.
