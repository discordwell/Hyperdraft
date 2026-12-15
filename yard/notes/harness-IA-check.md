# Harness unit IA, the checker (merge of builders A and B, and the attempt to refute their claims)

## Progress

- Merged origin/yard-ia-b (5b136cbbe) into yard-ia-a (e4c09ed7e): no conflict (a8336e6df). origin/yard-trunk
  (656a68683) was already in yard-ia-a.
- The merge's own lines (each builder's "for the checker"): cmd/advance.ts uses play-copy.ts `playNowLine` with `now`
  (its own deleted); run/keep.ts imports `keepPlayable` statically; run/verdict.ts `holdsStageOf` deleted, cmd/check.ts
  and cmd/advance.ts call the registry's `holdsStage`; test/hz-play-now.test.ts reads the new line; LN385 bound to
  harness/checks/registry.ts and LN386 to harness/run/play-copy.ts, both lines gone from intake/carry.json.
