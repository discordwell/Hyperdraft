# HU check: notes

The checker's and merger's progress, appended as it goes.

- 2026-12-11: started. Fetched origin. No earlier notes.
- Merged origin/yard-hu-b (3110890dc) and origin/yard-hu-c (55ea6539f); origin/yard-trunk (ea07c502e) already in both.
  One conflict each, harness/ledger/rows.json: both sides added rows after B5.29-fights-end. Resolved with
  scratch tools/union-rows.mjs (every row of one side, the other side's own rows placed after the row they follow;
  LN138/LN139 differ between A's trunk merge and B's later one: kept the trunk's later text). typecheck 37 clean,
  ledger check ok.
- Delve is past stop 1 now: the trunk holds "checkpoint(delve G1): G1 r1" (A1 and G1 running).
