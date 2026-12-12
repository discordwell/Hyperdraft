# HU check: notes

The checker's and merger's progress, appended as it goes.

- 2026-12-11: started. Fetched origin. No earlier notes.
- Merged origin/yard-hu-b (3110890dc) and origin/yard-hu-c (55ea6539f); origin/yard-trunk (ea07c502e) already in both.
  One conflict each, harness/ledger/rows.json: both sides added rows after B5.29-fights-end. Resolved with
  scratch tools/union-rows.mjs (every row of one side, the other side's own rows placed after the row they follow;
  LN138/LN139 differ between A's trunk merge and B's later one: kept the trunk's later text). typecheck 37 clean,
  ledger check ok.
- Delve is past stop 1 now: the trunk holds "checkpoint(delve G1): G1 r1" (A1 and G1 running).
- A's line 1 (screen.truth on moment frames): reproduced on beast's real facts (graphics lane, read only, fight frames
  copied to scratch): the old reading fails 50 of 125 moment pages ("the intent of e1 holds 10 and draws 6" on burst,
  the regate's own fault), 0 of 270 rest pages. Mended in truth.check.ts (moment pages counted and left to the step's
  end); test red before, green after. Commit below.
- Trace gate started at the merged head 55ea6539f+notes (bpy6ijryz, workers 2), log in scratch check/trace.log.
- B's scaffold line: reproduced (`yard check --check content.board-ways --game stub`: fail, 50 of 80 boards one way,
  the elite only alone). First try (pool leads to "first") still failed: a lead to a case already closed is never
  dealt (core leads.ts drawLead). Two plain cases with a pool lead each and oneWay "on": pass, 60 boards. 83f528156.
- B's words-at-rest-fight line: d2f2511ad (red before by restoring the old check file).
- C's art.ts kept line: 6c4e7b70b.
- A's launch() line: openInSlot in packages/lock, launch() uses it. 3 tests. Covered processes (gfx, gfx:input, the
  gate's records) set the cover in process.env, so no nested wait.
- B's shell line (GamePageFacts.ahead): the shell had no field, so screen.map-shows-ahead's ahead-undeclared would fail
  every template game and delve at G2 on a fact no lane could state. Built page.ts AheadFacts, RunLayer.ahead, hooks
  hand-over, template layerOf + AheadRow (490fdaaaa). Browser proof: pending (item 8).
- screen.seam-unshown (B) failed screen stages on content only A4 writes: delve (T5 passed before the check) would be
  held at G2. Removed the fault from the screen check (named in evidence); content.act-seams keeps the rule (fd...).
- B's text lines: straightOn and junk says built (2601bfecf); ahead and harder marks in the text game not built.
- A's docs lines: WORDS.md speech, DESIGN.md 1.3 and 2.4 (e0f14fac2).
