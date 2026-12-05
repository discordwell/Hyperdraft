# Style B pulp top-up 3: Augie facing left and watching, the Debtors, Study's tile; then a frozen copy

Run: 2026-12-05. Goal: paint what the stage and the board still need, to the finished set's standard and by its
pipeline (top-up 2's notes are the method), then freeze final/B whole at final/B-frozen-1205c for the client's
builders. Paths owned: yard/tools/art/**, docs/yard/noir/style/packet-B.md (tables only), art-runs/yard-noir/** except
final/B-frozen-1205 and review/, this file. Read only: yard/packages, the yard-screen and yard-core2 worktrees. Image
calls: codex_image.py batch -j 3, one batch at a time.

## Plan
1. Read top-up 2's notes, packet B, BRIEF 5.1, the screen's asks (yard-screen screen-art-asks.md), the staged cases
   (yard-screen content-noir act1) and their first turns (yard-screen shots/v2/m3). Baseline tests.
2. Tool: rows for `char.augie.book.left`, `lens.left`, `look`, `look.left`; the Debtor figures (rows, prompts, finals,
   the manifest's cast map); Study's tile picture. Packet B's Legs and shoes rows for the Debtor figures.
3. `pnpm art:catalog B`; jobs.json differs only by the new keys; batches; matte gate.
4. Look at each alone and in place at game size; redo with a recorded reason.
5. Finals, hue, sheets, tests, commit; copy final/B to final/B-frozen-1205c.

## Findings from reading
- The screen's asks (yard-screen screen-art-asks.md, newest item 5, 2026-12-05) want four left poses; top-up 2 made
  lips.left, force.left and boot.left, so `book.left` (The Gray Homburg's bill of lading) is the one left undelivered,
  and it is item 1 of this run. Item 6 (Sneaky Pete) was delivered by top-up 2. Items 1 to 3 (ways, occluders, the
  rat's size and anchor) were delivered by top-up 2 into final/B's manifest; the screen saw them missing only because
  it runs on final/B-frozen-1205, which predates them. The new freeze carries them.
- Ten of the 27 first turns (m3/stage.json) stand Augie in `lens`, the crouch: the coat lining, the study's search,
  the mark by matchlight, spot the dips, which one has it, what they took, watch the shells, find her, which cart,
  through the payday crowd.
- Rest and Fence on the board (yard-screen run/Board.tsx OffDuty) are `bust/doc` and `bust/rosa`: transparent
  1024-px squares, the figure cut by a straight line at the bottom, shown on the paper-coloured tile (`.duty-face`,
  `background: var(--paper)`). Study's tile is a code-drawn book mark.
- Debtors (content boss.ts DEBTOR_FACES): June Lacey, Leon Hatch (Night Court), Fritz Haller (the Anchor), Stanley
  Kowalczyk (the School on Cable Street), fallback "a yard man". Core's castName (engine/encounter.ts) never shows a
  name twice among standing enemies, so each named Debtor is one at a time; the fallback can repeat, and up to three
  Debtors stand (Open the Ledger up to 3; Sorkin's Vault opens on three). A run whose cold open was not Night Court
  and that closed neither the Anchor nor the School meets three yard men at once.

## Decisions

## Progress
