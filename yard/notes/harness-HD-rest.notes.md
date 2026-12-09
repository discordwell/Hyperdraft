# Harness HD, the checks and the walk: running notes

2026-12-08. Branch `yard-hd`. My part: the wiring check (1), the whole-game record's bound (2), the players' gates
(3), the dry run on sparse lanes (4), `yard status --for final` and a variant flag on `pnpm gfx` (5), one tuning on
screen (6). Another builder holds harness/readers and the reader stage in this worktree.

## Progress

- Started. Read HC-check and HC.
- Item 2 done: graph.ts `heldActs(stage, of, plan.built)`; `Plan.built`; `Ctx.stage` (yard check passes it);
  whole.ts record `held`, `runFaults(r, held)`, `heldText`; recording-replays reads it and fails a record held to
  fewer acts than its stage; loops/whole.ts `--stage`, pickSeed against the bound; J1/F6 jobs pass `--stage`;
  plant `screen.whole-held-short`; J1.md and F6.md say it. At every act a run must now win in the last act (a death
  there stops inside a held act); before, a loss in the last act passed.
