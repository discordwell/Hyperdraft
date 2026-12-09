# Harness HG: the integrator's running notes

2026-12-09. Branch `yard-hg-a`, the integrator's worktree. Builders' reports: `harness-HG-a.md`, and on their branches
`harness-HG-b.md`, `harness-HG-c.md`.

## Plan

1. Merge origin/yard-hg-b, origin/yard-hg-c, origin/yard-hf, origin/yard-trunk.
2. The builders' leftovers: A's contract patch (figures), FIX duty + `ask` in the shapes, the progress rule's files,
   stops 2 and 3's play items; B's players' lines; C's stop page lines, hover words, shell words.
3. Run everything once at the merged head.
4. Write `harness-HG.md`.

## Log

- Started. A, B, C tips fetched; A already holds yard-hf and yard-trunk.
- Merged B and C (clean; no file touched by two builders). yard-hf and yard-trunk already in. `pnpm typecheck` 27 clean.
- d532cedc3: A's contract patch (figures), doc comment moved to its type; FigureFacts re-exported from game.ts;
  template test holds facts.figures against the page (plant: a wrong glyph fails it).
- 3e6719e61: FIX duty + `ask` in ITEMS (common.js, pasted to the nine shapes); `open` line in briefs names `ask`.
- 36778ae7c: policy.ts and policy.test.ts deleted with their COPY.json entries; page.ts comment names start.spec.
- bcc98b615: stops 2 and 3 name the game as tuned and its other variants by pack names (regression test).
- 9ad72dfc5: advisory lists' lines on the runner page and the stop page (C item 1), with a test.
