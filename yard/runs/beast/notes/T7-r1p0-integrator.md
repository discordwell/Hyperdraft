# T7 r1 p0 integrator: notes

- 2026-12-11: started. Lane `yard-trunk-lanes/graphics` (branch yard/beast/T7, on 27572b3a3), all units' work uncommitted.
  Scratch: yard-trunk-lanes/beast/scratch/T7/r1/p0/integrator. No earlier notes.
- Read the architect's and all eleven units' reports, the recipe, late notes LN6..LN44 (no new rows).
- Baseline: tsc clean on client, client/test, games/beast, games/beast/art. Client tests 9 files 164 passed.
- Checkpoints committed, one per unit, paths named: 1e75fd79a (architect) .. c6dbdc0e3 (module), e563a4cb9 engine,
  8a3dfb13f fight, c64cc7502 pages, 25a1bb7ba dress, 4f63dd034 look, bac4a3d2b motion, 87c713380 frames,
  7482c791d words, 3d26b978c screens, then packet (77 paths).
- Next: shape asks (played, inCells, comments, burstsSoFar), art.screens in game.json, pnpm game, gfx, gfx:input,
  screens, gate, cold read.
- Shape asks joined (committed): PenTurn.played (turn.tsx from turnState.out; discard drawn without them; played count),
  BeastObs.inCells + VALUE.inCells (block heads + this fight's caught; the bell), PenView.cellsShut (cage tally),
  BeastState and DoorPlan.hits comments, PenShown = PenView. Tests: facts (played, inCells), fight (cage tally).
  Client tests 166 green; tsc clean. art.screens added to game.json. `pnpm game --game beast` ok in 91 s.
- Late notes re-read: LN6..LN44, no new rows.
- gfx run 1 failed at the shell unit tests: theme.test colour lint on dress.tsx INKS literals + dress.test samples. Fixed (INKS from PALETTE), committed.
- gfx run 1 frames: 31 of 107 failing. Classes: (a) 24 staging moment frames + burst: truth read against the final
  observation mid-replay -> ask T7-moment-truth; (b) a flying card's words at light/lively -> ask T7-fx-words;
  (c) scene frames over the run page: the plan's key put them over 40 -> key dropped while a scene plays;
  (d) ending-lost 28 > 20 -> ending budget 30 (dress words). Played count now counts a card from when it leaves the hand.
- Port 4831 was my own first run still in its facts step; later runs use YARD_GFX_PORT=4961.
- gfx run 3 (YARD_GFX_PORT=4961, head after 1c fixes): 107 frames, 25 failing, all the moment class (asks T7-moment-truth, T7-fx-words); facts ok. Next gfx:input.
- gfx:input run 1: 10 failed of 41. Fixed and committed d8fe564fb: END TURN in capitals (dress.spec reads it exactly),
  the pen plate's data-plate-of="pen" removed (start.spec read it as a figure's plate; test added), the thing plate's
  own pointer handlers stood in place of its tooltip's (tip.spec). Ask filed T7-flash-blocked (play.spec flash on a
  turn whose hits were all blocked). Next: gfx + gfx:input on one build.
- gfx + gfx:input on one build (d8fe564fb): gfx 25 failing (moment class only); input 4 failed: flash (T7-flash-blocked),
  recorded run's naive first-action policy loops on the door's two settings (ask T7-record-undo), start spec at OFF:
  e1 placed for a roster of one then moved -> roster now the page's whole fight (committed, test added).
- gfx-5/gfx:input-3 at the roster commit: frames 25 failing (moment class), input 40 passed, 1 failed (flash ask). Recorded run passed this time (seed-dependent). Next: screens tool.
- screens run 1: art.screens 25/25 screens out (figure band over the accepted line on the fights; the run screen 3% strong colour vs 28%), scenes 11/15 (intro-1, intro-3 hues), outline faults (caged moth standing: T7-snap-down). Added the wall behind the plan (committed). Next: gfx, gfx:input, screens, gate.
- loops at the wall commit: gfx 25 failing (moment class), input 39 passed 2 failed (asks T7-flash-blocked, T7-record-undo); screens-2: run screens pass now; fights' figure band over line; scenes intro-1/3 hues; outline. T3-pen-* answered. Next: gate.
- Gate 1 (yard check, no --record): fails screen.clipping (Last to Leave "open." at 1280x720, "Never Seen Anything Like
  It" title in the shop, "Gain 6" deck drawer), screen.dress (lost ending's 16-word line), screen.harder-way (ask
  T7-harder-pay-words; plus "draws no word saying harder" on run-7c), moment class on text-size/truth/words-at-rest-fight,
  art.screens unread without --record. Fixed and committed: long title drops the Loud disc, dare stakes shorter,
  ending report a sentence a line (ask T7-loss-report to gameplay). pnpm game ok.
- Deck drawer fitted (committed). Asks filed: T7-loss-report (gameplay), T7-harder-near (harness). Next: gfx, gfx:input,
  gate with --record, cold read.
- Gate 2 (--record): dress passes; clipping left: Last to Leave 'open.' at every size -> dare stakes 'this turn or next ... per dare open' (committed). Rerunning loops + gate.
- Gate 3 (--record, build 1c52b31a2d01): clipping, dress pass. Left: harder-way (asks), text-size/truth/words-at-rest-fight (moment asks), art.screens band (figure band, scene hues). Screens committed eb8b6b4a7. Next: cold read.
- Late notes LN115, LN116 arrived (14:05, placed T7): merged the trunk (0b1c75329) into the lane, 1fc68858a, clean. Taking both.
- LN115 (2846f8ad7, test 'LN115' in probes-t7) and LN116 (95a61f026: sweep test passes, claims read) committed. Next: pnpm game, then (after the cold read) gfx, gfx:input, gate --record, cold read again.
- Cold read run 1 (old build 1c52b31a2d01): 3 readers trusted, 120 lines asked, 172 left. pnpm game on merged tree: 1 fail, the trunk's own (loops/client.test.ts, ask T7-scaffold-projects). Next chain: gfx, gfx:input, gate --record, cold read x3, gate.
- Gate 4 (--record, build eda64059955b, merged): page.every-card-renders and page.says-true pass (148 claims held); same asks-only failures. Cold read runs 2.. in progress. Report drafted.
- Done. Gate 5 = gate 4 plus the cold read (298 lines, 184 entries). Cache and screens committed b23743e62. Report written. Late notes re-read: LN6..LN44, LN115, LN116.
