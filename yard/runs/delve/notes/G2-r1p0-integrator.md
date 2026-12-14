# G2 r1 p0 integrator: notes

Lane: `yard-trunk-lanes/words` (branch `yard/delve/G2`, base `50f092f36`). Scratch:
`yard-trunk-lanes/delve/scratch/G2/r1/p0/integrator/`.

## 2026-12-12, start

- Read worker.md, the brief, late-notes.md (LN1 to LN164; LN164 came after launch, placed A2), the architect's and
  six units' reports. All asks to graphics are closed.
- Every unit's work is uncommitted in the lane (28 modified, 12 new files). No file shrinks by half.
- Plan: checkpoint architect's contract (`shape.tsx`), then each unit's paths; tsc and suite; `pnpm gfx`, then
  `pnpm gfx:input`, then the gate.

## Checkpoints

- architect `983ee6ca2`, unit-1 `65f90e7a3`, unit-2 `3d44cf3c6`, unit-3 `33d2e1f55`, unit-4 `5192659f8`,
  unit-5 `4972d378e`, unit-6 `0bb423239`.
- gfx 1 (372 s): typecheck, shell tests, client suite green; frames 1 failing: `fight-peek @1440x900`, Work covered
  by the peek (unit 4's `peekAt` stood a hand card's peek above it, over Work). Fixed: `peekAt` takes the boxes in the
  way (controls, cards) and slides clear; regression test in `test/peek.test.tsx`. Checkpoint `c651b940b`.
- gfx 2 (279 s): green, 97 frames, 0 failing; client suite green.
- gfx:input 1: resize sweep failed on `service` (the trader): `removeCard:10` jumped 526 px between 1050 and 1075 px,
  the removal row wrapping by window width. Fixed: the row's width is set by its card count (`removeRowWidth`, 9 a
  line at most, even lines); regression test in `test/map-run.test.tsx`.
- Checkpoint `928d03e19` (trader row).
- gfx:input 2: resize green (8 screens). Input specs: 34 pass, 6 fail.
  - names.spec at 1024/1280: Mattock on `forge-peek`, the peek's raised face drawn in the forge tile's 150x60 box, words
    30 px past. Fixed: `Peekable` takes `face` (the raised face's size); forge tiles pass `CARD`. Regression test in
    `test/peek.test.tsx`. Checkpoint `2b1c74f8a`.
  - names.spec at 1440/1920/2560 and fill.spec at 1024: the hand's Drystone Wall (0.83 CSS px past with Names on; 13 px
    where the spec's +1 slack takes 14). Not G2's: probes with the hand's Peekable and the skin's `card.frame` taken out
    read the same. The shell's fit and the specs measure differently: ask **G2-fit-input** (harness, Card.tsx) filed;
    names part is G2-fit-subpixel's cause.
- Next: whole gfx, gfx:input, gate.
- gfx 3 green (315 s); gfx:input 3: resize ok; 34 input specs pass, 6 fail, all the shell fit's measure (Drystone Wall
  in hand; Raise the Fold on names-faces at 1024/1280, 0.67 px): G2-fit-input, G2-fit-subpixel. play.spec passes.
- Gate 1 started at `2b1c74f8a` (background).
- LN121 found half done: the skin sets `card.frame: "game"`, but no card wrapper set its metal (only the peek's raised
  face), so every card's frame drew in the keyline ink. Taken: `Peekable` sets `cardFrame(card.tier)` on every card it
  wraps; laid cards pass `frame={false}` (LAID_WINDOW). Regression test in `test/peek.test.tsx`. (Edited during gate 1:
  gate 1 is preliminary; final gfx, gfx:input and gate follow on the committed tree.)
- Gate 1 (at `2b1c74f8a`, 3 min): 19 of 21 pass. Blocking: `page.says-true` (16 unread: lay:3/5/6/7@0-3, the
  hint-dig frame pressed a lay and Work on the page from the first turn's save, so its new hand's lays were not legal
  in the save) and `screen.clipping` (1.33 px at 2560 on names-faces and fight+names: the base's, ask
  G2-fit-subpixel).
- Fixed the hint frames: saves are the pages drawn (`hintNow` reads lay/work from row and turn, so no press is
  needed); regression test in `test/facts.test.tsx`. Checkpoints: LN121 `a5f6a46ac` (peek.tsx, course.tsx; its test
  landed in the next), hint frames `b63498bef`. `page.says-true` alone: pass (examined 110123).
- Next: final gfx, gfx:input, gate on `b63498bef`.
- Final, all on `b63498bef`: gfx 4 green (325 s, load 128); gfx:input 4: resize ok, 34 pass, 6 fail (the same shell-fit
  six: G2-fit-input, G2-fit-subpixel); gate 2: 20 of 21 pass, `screen.clipping` blocks on the base's 1.33 px at 2560
  (G2-fit-subpixel). Verdicts: scratch/checks/delve/verdicts/G2.json.
- `pnpm game --game delve` started (whole-game loop).
- `pnpm game --game delve`: 38 of 39 steps; the red one (harness registry.test.ts, beforeAll under load) passes alone.
- Report written: run/results/G2/r1/p0/integrator.md. Late notes re-read: LN166 added (placed A3, not mine).
