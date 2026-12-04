# core2-a1 notes

Task: make the merged base of `yard-core2` green, then step A1 of audit.md 5.1 (the subtraction).
Started 2026-12-03.

## Progress
- [ ] read docs
- [ ] base: run full suite, fix merge breakage, baseline
- [ ] A1: delete Heat, Stalling, Survive, Defeat "all", Scene filler, Reeling

## 1. The base (2f064738), 2026-12-03

Measured, all green with no fixes needed:
- `pnpm typecheck`: clean.
- `pnpm test`: 152 files, 2746 tests, all pass (68 s, machine load ~10).
- `pnpm lint`: 20 pass. `pnpm wiki:check`: all ok (174 rules, 160 covered, 55 examples, 59 enemy statements, manual 11,977 words). `pnpm client:build`: ok.
- So the merges broke nothing the suite sees; nothing to fix at the cause.

Baseline, expert (t2) Act 1, 200 dev seeds, `pnpm sim:fights --skill expert --runs 200 --seeds dev --workers 4 --task-size 25` (85 s wall), measured:
- 200/200 won, 8.00 fights a run, act damage 17.9 [16.7, 19.2], HP at boss 69.5.
- normal 1071 fights: 0.4 HP, median 0, P90 2, median 2 turns, 14% one-turn.
- elite 329: 7.4 HP, median 6, P90 16, median 6 turns, 0% one-turn.
- boss 200: 3.9 HP, median 2, P90 10, median 7 turns.
- Stalling 0.1 HP/elite fight, Heat 0.0 everywhere.
- Full table: notes/core2-a1.base-fights.txt.
