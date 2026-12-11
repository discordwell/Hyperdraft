# HR check — notes

The checker's log for unit HR (builders A, B, C; this worktree is A's and holds the merge).
Scratch: yard-hr-scratch/check/ (outside every checkout).

## Progress

- 2026-12-10: started. Fetched. HQ is not on the trunk yet (origin/yard-hq == trunk base). Read the reports first.
- Merged origin/yard-hr-b (8f258f524, clean) and origin/yard-hr-c (a27c759b1; rows.json conflict: both appended; kept trunk's LN72, B's B5.14-scene-shown and L57-figure-size, C's B5.24-scales-said and L52-examples, and C's rebinds of L26, L141, L142). Ledger check ok.
- Lines left for the checker: A's scales.check.ts moduleData taken, and the same gap in C's scales-said (blind to a card that speaks by a mech op on its face, and to the risk module's statement): 775e43dec, tests on the herd fixture red before, green after; delve's own scales.test.ts pins the evidence wording, kept. C's X4-contract line added (same commit). B's T7 line: T7.md is at 499 of 500 words (stage-texts.test.ts), so the line went to the recipe in notes/harness-X5.md step 6 (commit after).
- Trace gate started at a27c759b1 in the background (packages unchanged since).
