# HF check notes (independent checker)

Started 2026-12-09. Worktree yard-hf, branch yard-hf, checking the HF unit (builder's report harness-HF.md).

## Progress
- read worker.md; created this notes file.
- Read HE, HE check, its notes and tools, HF's report, notes and tools. yard-hf at 6d287083; origin/yard-trunk at
  a5cd165b, already merged. Disk 91 GB free.
- Scratch `hfc/` in the session scratchpad: `walk-setup.sh` (the HE check's) made a bare remote and a sparse clone of
  yard-hf at 6d287083, `yard new` made the fixture `wick`, the template client copied in (T7's stand-in). The gitconfig
  beside it needs the lfs filter lines or `yard new` refuses its test picture. `tools/wire.ts` writes G4's state: eight
  16x16 finals, the art table naming them, the game's own intro. Port 4873.
- Code read: the look (look.ts), cache.ts, pictures.ts, readers-verdict.ts, tree.ts, head.ts, job.ts, one-head.check.ts.
  Noted to prove: the job's chunks are unsigned and the fold never compares a chunk's `cmd` with the step's, so a chunk
  written by hand (or a stand-in `true`, as both the HE check and HF made their "sound" results) is folded and signed
  as green.
- wick pristine: build a9980055b026, facts 31 frames x 5 sizes, 22 of 22 plants; reader stage: opus, codex (gpt-6.2-sol),
  sonnet seated first wave, 15 page calls, 21 calibration calls; G4: first-look passes 5 of 5, text-contrast least 7.44,
  hand-veiled least 1.
- Item 1 on wick (tools/variant.sh: each change from pristine, then the real build, facts step, reader stage with
  pictures kept, G4's real gate; tools/lookdist.ts: look distance from pristine per choice page, by the index's files;
  tools/answers.ts: the answers the gate counts per page):
  | change | build | look moved (choice pages) | key | page calls | calibration | G4 screen verdicts |
  | nothing (same source, facts cached) | same | - | same | 0 (15 on file) | 0 | pass |
  | nothing, facts photographed afresh | same | 0 | same | 0 | 0 | pass |
  | empty plant.ts imported (code, nothing drawn) | new | 0 | same | 5 (10 on file: opus replaced, its newcomer seated) | 5 readers x 7 = 35 | pass |
  | hand at brightness 0.2 | new | 191 | same | 15 | 21 | first-look passes (all "seen": I can read it), hand-veiled fails 0.202 |
  | hand at 0.85 | new | 36 | same | 15 | 21 | pass (facts step exit 1: my !important filter blocks its own filter plant, 20 of 22 shown) |
  | health colours swapped | new | 36-42 | same | 15 | 21 | pass |
  | card faces tinted #e3d3b0 | new | 44 | same | 15 | 21 | pass |
  | hero's picture swapped (orange) | new | 160 | same | 15 | 21 | pass |
  | DONE moved 2 px | new | 3-13 | changed | 15 | 21 | pass |
  | back to pristine | same as first | 0 | same | 0 (15 on file) | 0 | pass |
  | card faces stone (ink on stone, 2.26:1) | new | 165 | same | 15 | 21 | first-look passes, text-contrast fails 2.26 |
  | card words #d6d0c4 on paper (1.27:1) | new | 23-29 | same | 15 | 21 | first-look fails 1 page (opus "small" 5/5, sonnet once), text-contrast fails |
  | rules text alone #d6d0c4 | new | 16-21 | same | 15 | 21 | first-look passes, text-contrast fails 1.27 |
  Every change a person would see was asked again; no change under the tolerance found on these pages (least 16, the
  rules text at the larger sizes). Cost: any new build id recalibrates every seated reader (21 calls at least, 35 when
  one is replaced) even when nothing drawn changed; a 2 px move asks all 15 pages again (key to the pixel).
- Copied answers: wickb (a pristine copy, its own build 040b29a01b37: the build carries the game id) with wick's
  answers.jsonl and calibration.json copied in: 190 lines not counted, 0 trusted readers, first-look untrusted. Right.
- Item 2 (tools/jobplant.ts, jobgate.sh; wick given two variants so F4's job builds; results by the real `pnpm yard
  job`, gates by the real `yard check --stage`):
  - sound J1, F4, F6 at the gated head (fdc67bd9): pass, pass, pass.
  - then a commit of a run record only (runs/wick/journal.jsonl): pass x3 (ancestor, same tree).
  - then a code commit (a comment in harness/jobs/common.ts): jobs.stale x3, naming the file.
  - red (one step `false`), then the result edited green: jobs.red, then jobs.unsigned x3.
  - **typed: every chunk's JSON written by hand, no step run (exit 0 under the step's own command, the head line
    from one read of tree.ts), folded and signed by the real `pnpm yard job`: pass x3.**
  - **red chunk edited to exit 0, the result removed, `pnpm yard job` run again: folded green, signed, J1 passes.**
    The chunk still says `cmd: ["false"]`; the fold never compares a chunk's command with its step's, and chunks are
    not signed. The signature vouches for the fold, not for the steps.
  - **The reader stage run last, as J1.md and F6.md say, after a sound J1 result: it wrote calibration.json and
    answers.jsonl under games/wick/readers/, which tree.ts counts as read by the steps: J1 fails jobs.stale.** At J1
    and F6 the build is new since the last reader run (the job's art top-up, fixes), so every J1 and F6 would send
    the job round again once (J1's job holds `pnpm full`: half an hour to three hours). Fix: the reader cache is a
    record (the gate's own screen checks read it at the gate); leave it out of the tree like runs/ and notes/.
- Fixed and pushed e21af944: tree.ts leaves `games/*/readers/` out (`:(glob)` pathspecs); one-head.test.ts test fails
  on the old reader; proved on the real path (sound J1, reader stage --recalibrate after: pass; a client edit: stale).
- Item 3 on wick (NOREAD variants: facts + G4 gate; tools/faint.mjs counts faint runs measured or held apart):
  - **dod (run-bar words #343a44 on night, 1.55:1): text-contrast PASSES.** All 290 faint runs held apart as under
    `<div in app>` (App.tsx's flight layer, inset 0, no pointer, paints nothing) or `<div in fx>` (FxLayer). With all
    pointers on, those clear layers top every stack, so wordsUnder named every faint run of a shell page.
  - lol (END TURN / DONE white on paper, 1:1): fails, but only on the title and new-run pages; on every fight page
    END TURN is held apart under the same clear layers.
  - card-dark / card-faint / rules-faint before: 1697 of 1822 faint runs held apart; the check failed only through the
    fight-deck drawer, which stands above the flight layer.
  - dim-strong: the hand's words measured 1.33:1, held apart; text-contrast passed (hand-veiled failed it).
  - fine (DONE amber, ink words): passes. veil-play-layer / veil-play-after (90% on play turns only): hand-veiled
    fails 0.097 on play turns (375 cards), passes choices.
  - HF's live plant put its faint panel at z-index 2147483646, above the shell's layers, so it never met them.
  - Fix (cover.ts wordsUnder): a layer counts only where it paints (fill, picture, own words, SVG shape, replaced
    element, painted ::before/::after; an ancestor of the words only by its pseudo-elements). New live plant in
    loops/facts.ts: the same dark words under a clear layer over the window, must be measured. Old reading: plant NOT
    SHOWN, 22 of 24. New: 24 of 24; dod fails 1.55 on 130 pages, lol fails END TURN 1:1 on fights, dim-strong fails
    1.33, veil-play-layer's words still held apart under the painted veil, pristine passes (least 7.44).
- Item 4 (staging) on wick and the stub. The staging reader stage on wick (pictures kept): 0 seated; all six readers
  replaced for passing the drawn-over scene. The frames themselves (hf-tools/shots.ts, 1440x900):
  - the stub (stand-in figures): the hero's blow is an action a person would name: the hero lunged into the dummy,
    a hit star, -6, motion lines (hero attack@979, e1 hit@1049).
  - wick with the walk's opaque square finals (idle only): the hero is not on the stage (attack@-2379, -2998 lively);
    the dummy takes a hit star and -6 from nobody.
  - wick with cut-out finals (transparent ground, idle only; tools/cutout.ts): the hero's blow is drawn as two giant
    legs from the stage's top to the floor. Cause: no final for the "attack" pose, so actors.ts `loadPose` falls back
    to the template's stand-in, measured at STAND_IN_BOX and drawn at the idle final's scale. The template declares
    poses idle, play, attack; the walks and my fixture name idle finals only.
  - Asked directly (tools/ask.ts, the staging question with wick's cast): opus, codex and sonnet each named the hero
    acting on the dummy, by nobody, on all three pictures, the one with no hero drawn included. The readers answer
    from the HUD, as HF found. Staging takes the figures on a person's word.
- Fixed and pushed dda51af1 (wordsUnder counts only layers that paint; the clear-layer live plant) and 3efc29eb (the
  job runner signs each chunk file with its command; chunks that do not verify or ran another command are named and
  run again). machine/job.test.ts's new test fails on the old runner. Real path: typed J1 chunks read "done 11 of 11"
  by the old runner's --bill and nothing done by the new; a spec of one chunk with a typed chunk file: "not counted, run
  again: 1 chunk file ... (s1)", then run and signed. Note for the trunk: a job killed before this change and started
  after it runs its old chunks again once.
- Suites at 3efc29eb (worktree): harness unit 212, screen and readers 141, briefs 68, shell 226, machine 42.
- First game: scratch lane `fd/` (a shared clone at afd8c750, sparse yard + docs/yard + scripts/roguelike), music beds
  and the audio cache copied from yard-story (read only), frames record cut to round 1 in the lane only
  (`ROUNDS = 1`, HF_CHECK_ROUND1 lets it write with needed items missing), as HF did. Content hash 4212ffca37cc7226;
  no frames file on the machine is of it (yard-story, yard-x4c, the trunk and its graphics lane hold older ones).
- First game's client built in `fd/` with its finals from the main checkout's art run (YARD_ART_OUT, read only): 498 of
  558 keys real, build in 5 s. Frames recorded afresh, round 1 only (1364 s on 2 workers); the rare needed items
  missing, as HF's. Facts step started on them at 10:25.
- First game facts at afd8c750 (my fixes in), build 4f0bc8ee0ed9, 338 frames x 5 sizes, 1690 pages, 0 mismatches,
  22 of 22 live plants (the clear-layer plant among them), 543 s:
  - text-size passes: 8.51/8/8.51/10.21/13.62 px, the same as HF's two builds.
  - hand-veiled passes: 160 cards under a choice, least 0.399 (the scry veil); 7325 on a play turn, least 1.
  - **text-contrast fails 3 pages at 1024x768**, the grit number on the player's plate: run/expert/regular/1056059/272
    ("9", 2.37:1), run/mid/regular/1056059/123 ("8", 2.43), run/expert/regular/1056003/147 ("8", 2.43). HF's notes
    measured 2.37 there before wordsUnder; wordsUnder then held it apart, and the floor of 2.5 was set from the next
    least, 2.65 (the Fence's prices). What lay over the "9" (tools: fd/stack.ts, elementsFromPoint with pointers on): a
    1024x768 div of region "encounter", background transparent, no picture: it paints nothing. The digit, light
    grey-blue on its slate chip, is legible in the picture, small. 7 runs stay held apart: "IN PLAY" under the speech
    bubble, which paints.
- Contrast reads the declared colour, not the drawn one (packages/shell/gfx/facts.ts contrastOf: `s.color` against the
  photograph's paint). wick's run bar at `opacity: 0.15` measured 11.6:1, at `filter: brightness(0.25)` 16.74:1; both
  pass. In the picture the dimmed "99" and "10" are dark grey on near black. Not fixed: measuring the drawn colour off
  the photograph changes every small run's reading (anti-aliasing) and so the floor; the first game's walker is frozen.
- Real steps and the job's tree (hf-check-tools/steptree.sh, wick, the scratch at the fixed tree.ts): `pnpm game`,
  `pnpm gfx`, `pnpm gfx:input`, `pnpm client:build`, `pnpm full --stage J1`, `yard check --all`, the tree read before
  and after each: the same every time. No step writes into what the job reads. (Several steps were red there for my
  scratch's own reasons: my variant file's type, the test reading `wick` as a live game in a fixture file. Not defects.)
- **`pnpm gfx:input` red for every shell game since 3a098fd7**: the resize spec's `screensOf` (packages/shell/gfx/
  resize.ts) loads every frame on a page whose clock runs; the template's moment frames throw "moment:play:2:e1: the
  page's clock is not held". Reproduced on the stub at a31eba24 (the merged head): 1 failed, 10 passed. J1's and F6's
  jobs run gfx:input as a step. HF ran gfx and full on the stub, not gfx:input. Fixed 348ae9a6: frames held at a moment
  are left out of the resize spec's and the sweep's screens (`onRunningClock`); the stub's input loop green, 11 passed,
  sweep 8 screens ok.
- Trunk merged at a31eba24: X4c (core, protocol, wiki, the first game's client: store, timeline, save format). The
  first game's content hash is unchanged (4212ffca37cc7226), so the recorded frames stand; its client changed, so its
  facts are read again at the final head.
- First game at the final head 348ae9a6 (client build 7f6e1ef4dd0b, the trunk's client changes in): 1690 pages, 0
  mismatches, 22 of 22 plants, 643 s; text-contrast fails the same 3 pages (2.37, 2.43, 2.43 at 1024x768); hand-veiled
  passes (0.399 under a choice, 1 on 7325 play-turn cards); text-size passes (8.51/8/8.51/10.21/13.62).
- `pnpm game --game four-dollars --workers 2` started in fd/ at 348ae9a6 (the lane's frames.ts holds the round-1 edit).
- `pnpm game --game four-dollars --workers 2` at 348ae9a6 in fd/: ok in 297 s, every step green (fast tests 3984,
  harness 219, screen 141, intake 67, briefs 68, wiki 360 pages, every tsc).
- Faint card words and faint rules text again with the fix: every faint run measured (1822 and 1028, none held apart),
  on every frame that shows a card.
- `pnpm gfx --game stub` at 348ae9a6: green in 68 s, 24 of 24 plants. In the worktree at 6803401a: machine 42, stage
  49, lanes-run 14, dry run 28 of 28 (6 min 25 s). A last fetch of the trunk: nothing new.
- Report: harness-HF-check.md. Scratch removed at the end.
