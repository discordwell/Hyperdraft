# A1 r2 p0 fixer notes

- Start. Lane yard-trunk-lanes/gameplay at 3953ef0b3, fix seat's 22 files uncommitted. Scratch:
  yard-trunk-lanes/delve/scratch/A1/r2/p0/fixer. Late notes: 140 rows (LN1..LN162), last read at start.
- To take: verifier findings 1 to 9 (pictures replay on lay/lift; trader removal row says what the engine does not
  do; no test presses CONTINUE or plays two steps on one store; trader heading after removal; rest heal unsaid and
  restedOf untested; smaller missed breaks; relic word with no gold in paySays; stale measure; LN154 unreported).
- Fixed in the lane (uncommitted): slice.tsx (a lay or lift keeps the pictures' count; restedOf from the stops a step
  took; wentStraightOn through a rest), bar.tsx (Rested mark on the bar, every page), views.tsx (trader draws only the
  engine's legal removals, says claims, traderLine true now; RunHead mark moved to the bar), facts.tsx (where: deck cards
  at the trader), protocol text.ts paySays (no money clause). Tests: map-run.test.tsx (18 pass), run-page.test.tsx (17
  pass), game-words.test.ts (new case). Late notes: 140 rows, nothing new.
- Next: whole client suite, protocol tests, breaks on a scratch copy, gate, LN154 probe.
- Client suite 13 files, 384 pass, 1 expected fail; protocol + delve fast tests 77 files pass. Breaks (28, tools/breaks.json)
  running on the scratch copy; gate running in the lane; LN154 readings: default player Regular 100 runs (0 cannot end,
  88 of 100 runs end in Act 1, so thin), strongest player Regular 100 runs running. Filed ask A1-says-unclaimed (harness).
  Late notes: 140 rows at this read.
- Gate in the lane: 9 of 9 gates pass (says-true 110,049 claims). mechanic.contract pass (7). Breaks: 27 of 27 caught
  (R3 and T3 caught after two tests were sharpened), control missed. Client suite 385 pass, 1 expected fail; fast 77 files
  pass; tsc clean. LN154: strongest player Regular 100 runs, 854 fights, 0 long (no run passes Act 2's boss); Act 3 carried
  probe 60 fights, all ended, longest 23. Late notes 140 at last read. Report next.
- Report written: results/A1/r2/p0/fixer.md. Late notes 140 at the last read (LN1 to LN162).
