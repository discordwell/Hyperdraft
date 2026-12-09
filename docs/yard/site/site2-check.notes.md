# Site 2, the independent check: notes

Worktree `yard-site2-main`, branch `yard-site2-main`. Report: `docs/yard/site/CHECK2.md`. Progress is appended below
as it happens; a later session continues from the last line.

## Log

- 2026-12-08: started. yard-site2-main at `4f67d13f` (= origin). origin/yard-site2 at `f9d090ef`, holding
  origin/yard-trunk `f26eaf99`. Outside yard/, the trunk side adds only docs/yard (delve mechanic drafts, harness docs).
- Join: merged origin/yard-site2 as 7e76b8b8. Two conflicts, yard/harness/cmd/shelf-build.ts and its test: took the
  trunk side's. yard/ now equals origin/yard-site2's but for four-dollars' game.json, cover.webp, release.json (main
  side's, untouched by the trunk side). origin/yard-trunk f26eaf99 was already in: merging it again is a no-op.
  pnpm install: up to date. `pnpm game --workers 2` started (scratchpad pnpm-game.log).
- Art: this worktree's art-runs are LFS pointers. The primary worktree (big-fluffy) holds B-frozen-story3 smudged
  (549 files, none under 200 B); mounted read-only as the host's art-runs. At J, the pinned build ships 499 files;
  B-frozen-story3 lacks none and differs on none (test_pinned_art's functions at J).
- Fixture commits, never on a branch (commit-tree, a scratch index): F1 db0e1098 = J + Her Mark's pin at J;
  F2 3c5ec444 = F1 + the stub pinned at J (art null). The branch's pin stays 41eae9bc throughout.
- local-site.sh up F2 started (scratchpad up-F2.log), COMPOSE_BUILD_TIMEOUT=900.
- Site Python tests at J (server, build, check-shelf, deploy steps, pinned art, fetch): 44 passed.
- games-json.mjs forged (scratch entries): one save key, one storage prefix, a pin without storage falling back to the
  other's prefix: each refused. Nested prefixes (yard.a. and yard.a.x.; yard. ; "") are listed: they share no key,
  since every key is <prefix><one of save, settings, player, runs, run.<r-id>, outbox, tried> and no client enumerates
  keys by prefix (grep), so not a defect.
- DEFECT (read, then proved below): the service stores a run under any ID_PATTERN id (8-64 letters, digits, dashes);
  fetch-runs.sh's archive check takes only r-<6..62>.jsonl and refuses the whole archive otherwise. One forged chunk
  under "forged00" would stop every fetch. Fixed in fetch-runs.sh (names by ID_PATTERN; the total counts every
  .jsonl), regression test tests/test_fetch_runs.py (fails before: 1 failed, 3 passed; after: 4 passed).
- Not a defect by design: setup.profile's keys are each game's own (the shell's profile is {runs, seen}, the first
  game's {runsPlayed, coldOpensSeen}), so the allowlist stops at setup. To measure on the site.
