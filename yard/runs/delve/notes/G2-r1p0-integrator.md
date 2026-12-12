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
