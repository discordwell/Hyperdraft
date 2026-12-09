# The X4 check's tools

Run from `yard/`. Each prints what it found; none writes the repository.

- `trace-both.ts <yard> <shard> <shards>`: plays the trace gate's items once and hashes each two ways, in schema 12's
  shapes (to compare with a record made before X4) and as `packages/sim/src/trace.ts` hashes (the new record).
- `trace-verify.ts <yard> <item>...`: the same items by `packages/sim`'s own `traceLine`, to check the second hash.
- `saves.ts <yard> make <file>` at a build before X4, then `saves.ts <yard> play <file>` at the head: real schema-12
  saves loaded through `migrateSave` and played on, step for step against the old build.
- `plants.py <yard>`: one engine fault at a time against the contract's tests (point it at a scratch copy: it edits
  the engine and puts it back).
- `delve-cut/`: the rough first cut of delve's two modules the check wrote against the contract, as T4 would, with
  the engine unchanged: kept as evidence, not delve's modules (T4 writes those). Copy it to `yard/games/delve/` in a
  scratch worktree to run it; every reach around the contract is marked `REACH`. `test/x4-check-plants.test.ts` is
  the L62 and gate plants, for `yard/harness/test/`.
- `revert.py <yard>`: undoes each of the check's fixes in turn and runs its regression tests (point it at a scratch
  copy).
