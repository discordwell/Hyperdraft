# DEP-1: Depths bot imports, fallbacks and the broken Hard tier

Wave 1. Depends on nothing. Later units that need it: DEP-2, DEP-3. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

The Depths bot imports the real engine types instead of private fallback copies, the parallel-agent fallbacks are gone, and Hard, whose search crashes and plays no card, maps to the medium logic until DEP-10 builds the new bot.

## Read first

- `depths.md §5` (the introspection helpers), §7 unit 1; `depths.play.md` break 3 (Hard plays no card; its `deepcopy` fails); `dead-code.md §I` row 2 (`depths_turn.py` 31 markers, `depths_combat.py` 13); PLAN §2.1 (identical means id-free), §2.2 row 5.
- `src/ai/depths_adapter.py` (2,132 lines), `src/engine/depths_combat.py:63-121`, `:209-259`, `:762-771`, `src/engine/depths_turn.py` (the guarded imports and introspection helpers).

## Files you own

`src/ai/depths_adapter.py`, `src/engine/depths_combat.py`, `src/engine/depths_turn.py`; new `tests/test_depths_bot_imports.py`, `tests/test_depths_event_log_unchanged.py` and its fixture under `tests/fixtures/depths/`.

## Do not touch

`src/engine/depths.py` (DEP-2), `src/server/modes/depths_mode.py` (SRV-1 this wave), `scripts/new_set/_adapters/depths_tournament_adapter.py` (read it: if it asks for Hard, Hard now means medium; do not edit it), the Depths cards and frontend. No rule change.

## Change

1. First, at the base: record one seeded medium-against-medium Depths game's event log (type and payload per event), ids renumbered, as a fixture. Commit it.
2. Import `DepthBand` and the combat and turn types from `depths.py` and `depths_combat.py` directly; delete the fallback blocks and the introspection helpers.
3. Delete the Hard tier's search; `difficulty="hard"` builds the medium logic. Say so in one line where the difficulty is read.

**The renumbering rule** (PLAN §2.1; SRV-1, DEP-1 and CORE-1 each write it, and T2 merges the copies in wave 2, so keep this exact contract): collect every object, player, zone, interceptor and card-instance id the game holds; walk the value depth-first, lists and tuples in order, dicts in insertion order, each key before its value; replace every occurrence of a known id inside any string (dict keys and log text included) by `#<n>`, where `n` counts ids in order of first appearance; an id first met inside a set becomes `#?`, and a set is written as a sorted list. Run each side of a comparison in a subprocess with `PYTHONHASHSEED=0`, `random.seed(<seed>)` and `state.rng_seed = <seed>`.

## Proof

- `tests/test_depths_bot_imports.py`: `depths_adapter.DepthBand is depths.DepthBand`; a medium LayMine meant for MID lands at MID.
- Regression test: a seeded Hard bot game deploys at least one Vessel (none at the base).
- `tests/test_depths_event_log_unchanged.py`: the same seeded medium game's log equals the base fixture.
- `pytest -q tests/test_depths*.py`.
- suite_diff: zero differences beyond the new ids, plus any Depths test that exercised the Hard search, named.

## Rules every wave-1 unit follows

- **Base.** The wave-1 base commit the coordinator names (origin/main when wave 1 is dispatched). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-1 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for the proof. No tournament, no ladder, no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path.** First grep for the path and its basename in `.claude/`, `.codex/` (read tracked files with `git show HEAD:<path>` if the sparse checkout hides them), `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/` and `frontend/src/`. A hit outside the files you own stops that deletion; report it.
- **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base. If you have none, make them at your base before your first edit, with the two commands at the top of `suite_diff.py`. At your head, run the same into `after.xml` and `after_direct.txt`, then `python <suite_diff.py> base.xml after.xml --deleted <test files you deleted> --direct base_direct.txt after_direct.txt`. Use `scripts/safety/suite_diff.py` and `scripts/safety/direct_run_files.txt` if DC-1 has landed at your base, else `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/suite_diff.py` and `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/direct_run_files.txt`. Rerun each differing test id twice at the base and twice at your head: one whose outcome changes between runs of one commit is flaky, is listed, and does not count. Keep the XML files out of the repo.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
- Lines removed per file, and the marker count left in `depths_turn.py` and `depths_combat.py` (`grep -c "Agent \|in flight\|_HAS_"`).
