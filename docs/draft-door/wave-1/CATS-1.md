# CATS-1: Cats softlock

Wave 1. Depends on nothing. Later units that need it: CATS-3. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

No Cats game can stop before round 9: a player with an empty hand is refilled, and a player with no card at all loses the trick instead of the game hanging.

## Read first

- `cats.md §5`, §6 "Breaks the code shows" (softlock at about round 6, 2 of 2 probe games), §7 unit 1; `cats.play.md` (the hang at round 6-7 with no way out).
- `src/engine/cats.py` (`end_round` and the round flow), `src/server/modes/cats.py` (`CatsModeAdapter.handle_action`, read only).

## Files you own

`src/engine/cats.py`; new `tests/test_cats_softlock.py`.

## Do not touch

`src/server/modes/cats.py` (SRV-1 owns it this wave; call it, do not edit it), `src/engine/cats_turn.py` and `cats_combat.py` (unplayed; CATS-3 deletes them), `src/ai/cats_adapter.py`, the Cats cards and frontend. Do not touch the Moods, piles or scoring (CATS-4 rewrites the engine).

## Change

1. In `end_round`, refill any empty hand to 5 (today only when both are empty).
2. If a player has no card at all when a trick needs one, the other player wins that trick.
3. Nothing else in the round flow changes.

## Proof

- Regression test `tests/test_cats_softlock.py`: 200 seeded human-against-bot games through `CatsModeAdapter.handle_action`, with a scripted human that plays its first legal card and claims its first legal pile, every game reaching `game_over` at round 9. Show it failing at the base (some games stuck) and passing at your head.
- `pytest -q tests/test_cats*.py`.
- suite_diff: only the new test ids, and any Cats test whose outcome changed because games now finish, each named with the reason.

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
- At the base, how many of the 200 games stuck and at which round.
