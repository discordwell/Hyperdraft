# HD: the model readers, running notes

Branch `yard-hd`, worktree `yard-hd`. My part: the model readers for `screen.first-look` (pictures, a model reader
pool, cost and time, calibration on pictures, the stage texts). The other builder here owns `harness/checks` (the new
wiring check, the jobs' checks), `loops/full.ts` and the dry run.

## 2026-12-08

- Read worker.md, the HC notes and the HC check. The gap: `harness/readers/stage.ts` hands a reader `picture: null`,
  the pool is scripted, and in a lane the stage exits 2 ("no model reader is set"), so `screen.first-look` is
  `untrusted` on every game.
- No `loops/.cache` in this worktree yet: no facts, no frames.
- Tried the tools by hand: `claude -p --input-format stream-json` takes the picture as a base64 image block and
  `--json-schema` returns `structured_output` (haiku 1.8 s wall, 671 tokens on a small picture); `codex exec
  --image=<file> --output-schema` answers in 5 s with about 16.6k tokens in (its own system prompt). `-i <file>` eats
  the prompt as a second image: use `--image=`.
- Built: `types.ts` (a model reader is handed a `Picture` and the question's `Words`, nothing else; a scripted reader
  reads facts), `models.ts` (claude and codex readers, the pool, a time limit a call, one retry on "retry after",
  at most 4 at once), `pictures.ts` (the camera), `calibrate.ts` (a plant graded by the one field it breaks),
  `stage.ts` (the bill, waves of calibration, pages), the cache moved to `games/<game>/readers/`, and the check counts
  a scripted calibration only on a plant.
- Known-good frames: the reference game is the stub (the harness's template on the shell, built in 2.4 s from any
  lane). The first game's frames were the facts-only set's; drawing them needs the first game's client build and a
  frames record (sims), which a delve lane would have to make each run, and their ids drift with the engine.
- First stub run: only opus trusted. Two faults of mine: the tray was 97% opaque (the cards showed through; readers
  said "seen", fairly), and the protocol's fast photograph (`loops/facts.ts photograph`) came back 87 px short on most
  pages (the DONE button cut off; sonnet and haiku then said "play"). Now `page.screenshot()` as the frames pass does,
  and an opaque tray. Second run: opus, codex, sonnet seated, 15 page calls, ok in about a minute.
  `yard check --check screen.first-look --game stub`: pass, examined 90 (it was untrusted, 0 readers).
- Open: the facts step's contrast reads that short photograph too (loops/facts.ts): not mine; to report.

## 2026-12-09

- Committed `e2d877ef` (the readers) and `8f78b44d` (the stage texts: G4.wire.md says when the reader stage runs, what
  it costs, where its answers go and what to do on each exit; G4.md, J1.md, F6.md point at it). Pushed `yard-hd`.
- Tests: `harness/readers/test/models.test.ts` (stand-in `claude` and `codex` scripts: exactly what a reader is
  handed, an answer off the options refused, a retry-after waited once, a time limit, a tool missing, a codex turn
  that ran a command refused) and `stage.test.ts` (a camera that draws nothing: the bill before the first call, a
  reader that passes a plant replaced, at most four calls at once, codex down and the next seat taken, every tool
  down exits 3 and writes nothing, a page drawn otherwise fails, a sample). Screen and reader suites 101 green; briefs 68.
- **The stub in a scratch lane.** A `git clone --shared` of `yard-hd` at `c91b33f5`, sparse to `yard` and
  `docs/yard`, `pnpm install --offline`. Built the stub, `loops/facts.ts`, `loops/resize.ts` (port 4863).
  `yard check --stage G4 --game stub` before: every gate passed but `screen.first-look` (examined 0 of a least of 5).
  The reader stage (39 s): opus, codex and sonnet seated on the first try, each catching the tray, the panel and the
  wall and reading both known-good pages; 15 page calls, every answer `turn=yours asked=exhaustFromHand hand=seen
  glance=clear`. The gate after: all ten checks pass, `screen.first-look` examined 105.
- **My plant, the panel over the hand** (a titled JOURNAL box, opaque, a little larger than the cards, laid on the
  stub's exhaust choice at 1440x900): read as `hand=hidden` by every reader asked: all six in the first run, all three
  seated in each later run.
- `bee46404`: several pages a call. A seated reader with at least two calls' worth of pages is asked the calibration
  pictures in one call; if every frame grades as it did one a call, it asks up to five pages a call, else one. The
  trial is kept on its calibration for the build. A stand-in that answers every picture as the first ("leans")
  disagrees on the tray and the wall and asks one a call. Real models: to measure on the first game's sample.
- The first game's client build (`pnpm client:build`, 9 min under load) rewrote two files of the frozen client
  (`public/audio/CREDITS.md`, `src/audio/manifest.gen.ts`: the music's "checked" date). Put back from HEAD; not mine.
- Intro (L109) and staging (L78) questions: not small. Each needs per-game options from content (who the hero is,
  each step's declared actor, subject and bystanders), a tag that says which frames are the intro or a step, and its
  own plants ("an intro with no who"). Listed, not built.
- The short photograph, measured (`short.ts` in my scratch): after `setViewportSize`, `loops/facts.ts photograph`
  (CDP `captureScreenshot`, fast) returned 1024x681, 1440x813 and 2560x1353 for windows of 1024x768, 1440x900 and
  2560x1440; Playwright's `page.screenshot()` returned the whole window each time. The facts' text `contrast` is read
  off that picture, so text in the bottom 87 px has none. No harness check reads `contrast` (grep), so no gate moves.
  Reported for the loops' owner, not fixed.
- `c3445e1a` (a real defect of mine, found reading the stage again): the readers of a calibration wave each opened a
  camera when none was open, so the first stub runs drew with three browsers at once and drew the calibration three
  times. Now one camera and one drawing, as promises; the stage test fails on the old file (checked by swapping it in).
- `5b03f78f`: a page whose pending choice is not among `CHOICES` (core's three) is not asked; the stage names the
  choice and where to add its words, and exits 1. Without it a game with its own choice would read as a screen fault.
- `5502187d`: one retry helper for one picture or several.
- Harness tests 178 green, screen and reader tests 109, briefs 68, `tsc -p harness` and `tsconfig.test.json` clean.
- 00:20: the first game's frames record finished round 1 (31 min on 2 workers, 2 items short) and waits for slots
  for round 2; the machine's lock has eleven holders and waiters.
- Open, found while placing the cache: `games/<game>/readers/` is written by the graphics lane's own seat, so a seat
  could write answers by hand and the check would count them, as it could in `runs/` before. The check cannot tell a
  written answer from a model's without calling a model. A guard would sign each entry with a key only the reader
  stage holds (in the git common dir, never committed) and the check would refuse an unsigned one. Not built.

## The first game's frames, read

- My own frames record (`pnpm game:frames`) spent 31 min on round 1 and 67 min on round 2 under the lock and was
  still one item short (drunk:10). For the proof I used the first game's most recent recording on this machine,
  `yard-story/yard/loops/frames.jsonl` (2026-12-08 18:09, 314 frames from real play), read only, copied into the
  scratch lane. `loops/facts.ts --game four-dollars` there, on today's client build (`938598edad57`): 352 frames (314
  recorded and the client's own) at 5 sizes, all loaded, 1760 pages held to the live checks, 0 mismatches, 6 of 6
  plants shown, 607 s.
- The first look applies to 50 pages: 10 frames with a pending choice (scryPlace 6, topdeck 2, exhaustFromHand 2) at
  each of the 5 sizes. I asked all 50 rather than a sample: every page with a pending choice in the recording.
- **Three runs of the stage on the same 50 pages:**
  1. batched five a call, each call one frame at its five sizes (the first code): panel opus, codex, opus-newcomer;
     sonnet replaced (passed the tray: the tray over the first game's hand reads as an empty hand area), haiku
     replaced (called the stub's choice "play" and passed the tray). 30 calls, 2 min 25 s.
  2. one a call: panel opus, codex, sonnet (sonnet caught the tray this time). 150 calls, 5 min 16 s; a call 4.5 s
     and 8.4k tokens in on average (opus 3.1 s 3.0k, codex 7.2 s 18.6k, sonnet 3.3 s 3.7k).
  3. batched five a call, mixed frames (the fix in `bf21636b`): panel opus, codex, opus-newcomer; sonnet replaced
     again. Every reader's calibration pictures, asked together, graded as they did one a call.
- **Several a call leans.** Against run 2 (one a call), the same reader's answers: run 3 opus 36 of 50 identical, codex
  34 of 50; run 1 opus 46, codex 46. Every difference is the `glance` field. Mixed batches made codex call 20 pages
  crowded against 4 one a call, opus 17 against 9; one frame's sizes together made codex call none crowded. The
  answers lean on the other pictures in the call, and the calibration pictures (two good, three plants) are too far
  apart to show it. So the stage asks one page a call, and the several-a-call path is removed (`bee46404` and
  `bf21636b` keep it in the history).
- **The verdict is the same in runs 1 and 2:** 45 of 50 pages read; `run/expert/regular/1056087/549` fails at all
  five sizes, "it reads as crowded" (run 2: three of three at four sizes, two of three at 1280x720). It is a scry of
  four with a hand of nine at act 3: fourteen cards with their words, the case track, seven enemies with intents. The
  first game's client is frozen; reported, not mended. Every other "does not read" answer was one reader's alone.
- Run 2, the pages where any reader did not read (opus, codex, sonnet; "reads" otherwise):

| frame | size | choice | claude-opus | codex | claude-sonnet |
|---|---|---|---|---|---|
| run/expert/regular/1056038/621 | 2560x1440 | topdeck | reads | reads | yours/scryPlace/seen/clear |
| run/greedy/regular/1057235/228 | 1440x900 | exhaustFromHand | yours/exhaustFromHand/seen/crowded | reads | reads |
| run/greedy/regular/1057235/228 | 1920x1080 | exhaustFromHand | yours/exhaustFromHand/seen/crowded | reads | reads |
| run/greedy/regular/1057235/228 | 2560x1440 | exhaustFromHand | yours/exhaustFromHand/seen/crowded | reads | reads |
| run/expert/regular/1056087/549 | 1024x768 | scryPlace | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded |
| run/expert/regular/1056087/549 | 1280x720 | scryPlace | yours/scryPlace/seen/crowded | reads | yours/scryPlace/seen/crowded |
| run/expert/regular/1056087/549 | 1440x900 | scryPlace | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded |
| run/expert/regular/1056087/549 | 1920x1080 | scryPlace | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded |
| run/expert/regular/1056087/549 | 2560x1440 | scryPlace | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded | yours/scryPlace/seen/crowded |
| run/expert/regular/1056059/1 | 2560x1440 | scryPlace | reads | reads | yours/scryPlace/hidden/clear |
| run/expert/regular/1056010/43 | 1024x768 | scryPlace | reads | reads | yours/scryPlace/seen/crowded |
| run/expert/regular/1056010/43 | 1280x720 | scryPlace | reads | reads | yours/scryPlace/hidden/clear |
| run/expert/regular/1056010/47 | 1920x1080 | scryPlace | yours/scryPlace/seen/crowded | reads | reads |
| ex/client-topdeck@end | 1440x900 | topdeck | reads | reads | yours/scryPlace/seen/clear |

- Calibration on the first game (each run): the reference's choice at 1440x900 and 1024x768, and the tray, the panel
  and the wall on `run/expert/regular/1056038/621` (a topdeck choice) at 1440x900. Opus and codex were trusted in all
  three runs; sonnet in one of three; haiku in none (it calls the reference's "EXHAUST 1" a page to play cards on).
  The panel was read `hand=hidden` by every reader in every run, on both games.
- `pnpm game --workers 2` (four-dollars, at `5502187d` with the other builder's work in the tree), run beside the
  reader stage: 35 of 38 steps green; three failed on time limits alone (owner-runs 60 s, the story suite's hook 10 s,
  the audio report 5 s), load about 40. To run again alone.

## The end

- The three suites that timed out under load passed alone (owner-runs 12, story 41, audio report 11).
- At `2231f9a5` (the trunk merged by the other builder at `f72a95bb`): `pnpm game --workers 2` ok in 334 s (fast
  tests 3635, harness tests 186, screen and reader tests 107, briefs 68, every tsc).
- The stub in the scratch lane at `2231f9a5`: G4's gate failed only first-look before, passed every check after;
  the stage run again asked nothing (0.6 s); with neither tool on the path it exited 3, named both and changed no
  file. The first game was not asked again at the final head: its single-call prompts are those of run 2.
- `af3f334e`: the page calls inlined, and the stage's head says why one page a call.
- Scratch removed: the lane clone, the kept pictures, my client build.
