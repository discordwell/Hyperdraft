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
