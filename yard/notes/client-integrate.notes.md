# Client integration notes

Run: client integration (yard/packages/client), 2026-12-03. Spec: docs/yard/noir/ui/SPEC.md.
Base: d7ba8a8a. Paths owned: yard/packages/client, this file.

## Goal
One game from five builders' parts: resolve the seams; `pnpm client:e2e` drives whole Act 1 runs
through the real controls (a win and a death) with no console error, every §8.5/§8.7 cue fired at
least once across the runs (log the rest), every sound file found, the displayed view equal to
observe() after every action. Then play a case by hand through Playwright with a screenshot per
action at 1440x900 and 1024x768, fix what reads badly, tick §15, update READMEs, typecheck, test,
build, commit.

## Seams the builders left (from their reports)
- EncounterScreen builds the stage scene by hand and passes poseOfPlay; stage exports sceneOf().
- Ragman asks `char/<boss>/attack`; boss rows are attack1/attack2 (art catalog note).
- `__yard.load` swapping fixtures keeps the old encounter's sprite for a reused enemy uid.
- e2e/serve.ts has no .webm/.m4a types and no Range support.
- WIKI link 404s on the built site (wiki not placed at wiki/).
- audio.spec failed once on a trace ENOENT (shared test-results folder).

## Progress
- Baseline: typecheck clean; pnpm client:e2e 17/17 passed at d7ba8a8a (whole greedy run seed 7: 2.2 min).
- Hand play (scratch driver: dist served on 4527, play.mjs replays a plan and shoots each action):
  S1 opening, Jab, spend Rye + Case File, enemy turn frames every 150 ms, turn 2, Snoop, 1024 too.
  Found: (a) the played card hung at the midpoint of Augie's feet and the intent lane, covering his
  punch at both sizes; (b) the END TURN forecast stayed open over the next turn's enemy plates while
  the pointer rested on the button; (c) reward and Fence cards used shared/ui/CardFace, whose ink
  spend band fell off the card onto the ink table (and printed no keyword small caps); (d) Room 9
  drew Strand's pencil in amber (S18 says no spot); (e) SideColumn called useState after an early
  return: loading an encounter with a side column after one without crashed React (blank screen).
- Fixes: play point high in the gap between Augie's reach and the first bubble at 0.75 size (test
  test/encounter/play-point.test.ts); forecast closes on each commit; encounter/card moved to
  shared/ui/card (Card, keywords, its own CSS), reward and Fence draw ScaledCard (the hand's face at
  --face-k), CardFace is now only the compact list face with its band inside the paper; Room 9 draws
  in NO_SPOT_ACT (test test/run/room9.test.ts, mutation-checked); SideColumn hooks first (test
  test/shared/hooks-order.test.ts scans every component for a hook after an early return).
- Seams: EncounterScreen builds the stage scene with sceneOf (poseOfPlay gone); StageCanvas keyed by
  a session serial so a new session starts the stage afresh; vite build copies packages/wiki/dist to
  dist/wiki so WIKI and inspect links open; e2e/serve.ts serves webm/m4a/ogg/mp3/md types. The boss
  attack pose was already right (director strikePose: attack1/attack2 for role boss).
- e2e: e2e/act1.spec.ts replaces run.spec.ts: a won run (first Regular seed the steered greedy player
  wins: seed 1, 142 actions) and a death (first Hard seed that dies on day >= 8: seed 10, 114 actions),
  then every executable example (content's, the wiki's by path until K9, one client scenario for
  Under the Table's spend cut), all at Fast with sound; after each action: observation == Node
  mirror, foldOk, DOM-read display == observation (e2e/displayed.ts), no console/hook errors, no
  missing/silent/late/locked sound. Census of §8.5 rows (new hook __yard.cues()) and §8.7 sounds
  goes to shots/cue-census.json. First full pass: both runs green; the examples sweep found (e).
- Second pass of hand play and the acceptance shots found: (f) at a spend limit of 0 the clip's
  DRUNK row printed over "SPEND AT END OF TURN" (rowsTop; test in test/encounter/clip.test.ts);
  (g) at 1024 the side column (108 px) cut its IF FILLED and WHEN FULL lines mid-glyph: it now
  widens into the room 3 steps leave (232 px), the toggle sits beside the rings, lines clamp whole;
  (h) the receipt hid HEALED at a heal of 0 (S14 asks for the heal).
- e2e/acceptance.spec.ts: SPEC §15 as a run. Fixtures from the spec (wiki examples now load), shots
  in shots/acceptance/, results in shots/acceptance.json; every-shot checks read the page (scroll,
  region overlap, text under 11 px, HYPERDRAFT caps). 232 lines pass, 70 are looks (colour, glyph
  clipping, poses), 1 fails: S21 (no guided pulse, arrow or check caption; waits on K9). KNOWN_GAPS
  keeps the list honest both ways.
- playwright.config: YARD_E2E_PORT and test-results/<port>, so two runs do not share a port or a
  results folder (the audio spec's ENOENT trace failure).
- Seams spec (e2e/seams.spec.ts): wiki links open (the build copies the wiki), a new session starts
  the stage afresh, the forecast closes on a commit. The examples sweep found the SideColumn hooks
  crash; drive.ts now clicks a card's visible left strip in an overlapping hand.
- pnpm test at this point: 2 failures, both packages/mechanics/test/drink.test.ts (the balance run's
  drinking rework in core/src/engine/forks.ts, mid-change); client suites 25 files, 104 tests pass.
- Owner picked art C on 2026-12-03 (BRIEF §5.1, commit ac9b608a) during this run; the client stays on
  skin A tokens per the task; C is a re-skin (tokens, glyph tables, catalog).
- Built SPEC §6.8's first-encounter question (the encounter builder left it): in the first encounter
  of the first run, END TURN with nothing staged while one card alone would place on the current step
  arms (end-turn-arm, as the kill warning does) and asks "End without spending? Your hand is
  discarded." with BACK and END ANYWAY. Tests in test/encounter/clip.test.ts; seen on screen.
- Full e2e pass 1 (all specs): 44 of 45; the census found 59 of 62 §8.5 rows, 54 of 54 sounds.
  Missing: leadGone:consequence (the won run now is the first Regular seed that wins with a lead gone
  cold on its consequence: seed 8), cardMoved:gone and cardMoved:other (no core path emits them:
  temporary cards leave with cardRemoved; the catch-all row has no pair left). The census lists those
  two as UNREACHABLE with the reason, and fails if one starts playing.
- Also fixed: "Process of Elimination" ran past its card at 13 px (cut mid-glyph on the Fence and in a
  hand); names past 19 letters take 11 px and may wrap (e2e seams check reads each name's overflow).
  The won run now also needs Study on screen (plan fence, rest, study, fence; seed 5).
- Final: pnpm typecheck clean; pnpm test 122 files, 2562 tests pass; pnpm client:build ok;
  pnpm client:e2e 47 of 47 (13.3 min): won run seed 5 (131 actions), death Hard seed 10 (114), 54
  examples (186 actions), census 60 of 62 rows (2 unreachable), 54 of 54 sounds; acceptance 232 pass,
  70 looks, S21 the one known failure.

## Not done / open
- S21: the guided cellar has no pulse, arrow or caption from the example's checks (K9 era work).
- Scry: dragging into a gap; resting the pointer 500 ms for inspect; ghost status chips on a play
  preview; the upgraded face in the inspect panel (encounter builder's list, unchanged).
- The no-WebGL stage is still; the Scene picture path has no art to show; no low-end GPU measured.
- Act 1's INCOMING line reads the next turn's number as soon as an enemy turn starts (labels from the
  newest observation, SPEC §17 accepts this).
- Art: the owner picked C; the client is still skin A.
