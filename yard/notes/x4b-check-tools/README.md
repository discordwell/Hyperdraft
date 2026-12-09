# The X4b check's tools

Run from `yard/`. None writes the repository but `plants.py` and `revert.py`, which put back each file they change.

- `cut/`: the X4 check's rough cut of delve's `course` and `noise` (`notes/x4-check-tools/delve-cut`), brought onto the
  contract as X4b left it, as a scratch game `x4bcut` (content ids `cut_`). Not delve's modules. To run it, copy it to
  `yard/games/x4bcut/` (it imports the engine three folders up) and, from `yard/`:
  - `node_modules/.bin/vitest run --config games/x4bcut/vitest.config.ts`: its checks (`check/*.test.ts`, kept out of
    `test/` so `pnpm game` never runs them): 20 fights by each player with and without `value`, the built dig turns,
    the seam's share as the ore's worth moves, the forge on three whole runs (tier, price, text game, replay), every
    face's words, ten typed fights in the text game and what the screen says.
  - `node games/x4bcut/check/gate.ts`: `mechanic.contract` on the cut and on 19 planted copies, as the gate runs it
    (`yard check` would write a verdict under `yard/runs`).
  - `node games/x4bcut/check/probe-reach.ts`: how far the gate's random probe got on the cut before the check's fix.
  - `node games/x4bcut/check/same.ts`: whether the greedy and the searching player take the same row every turn.
  Delete `yard/games/x4bcut/` after: it is not a game of the repository.
- `plants.py [--fast] [name ...]`: 38 engine plants, finer than the builder's `notes/x4b-tools/plants.py`, against the
  builder's tests of X4b and the gate's (or, `--fast`, a wider lock-free set: core, mechanics, protocol, wiki, the sim's
  contract, save and key tests). Never kill it mid-plant: the file's copy stays beside it.
- `revert.py`: undoes each of the check's fixes in turn; each has a test that fails without it.
- `saves-play.ts <yard> <saves.json> <out.json>`: real schema-12 saves (made by the build before X4 with
  `notes/x4-check-tools/saves.ts make`) loaded and played on by a build; run at the trunk and at the head and compare.
- `trace-shard.ts <yard> <shard> <shards>`: the trace gate's items by the sim's own `traceLine`, one shard in one
  process, each line compared with the game's record. It needs no worker pool, so it runs while long sims hold the
  machine's worker lock; two shards at once are the gate's work on two workers.
