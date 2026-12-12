# T1c: Yu-Gi-Oh, Beyond Ravnica and Beyond Kamigawa gates into pytest; demo scripts out of tests

Wave 1. Depends on nothing. Later units that need it: T2, YGO-2 (it ports the Beyond Kamigawa tests this unit makes visible). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Make the Yu-Gi-Oh regression gates and the two unreachable sets' gates run under pytest, and move the MTG demo and stress scripts out of `tests/`, so that what lives in `tests/` is a test.

## Read first

- `tests.md §1` and its table, §5 T1; `mtg.md §5` rows on `test_ai_pain_points`, `test_ai_game(s)`, `test_netdecks`, `test_stress_*`; PLAN §6 asks 5 and 6 (the sets themselves stay untouched).
- Module-level skips in `tests/test_ygo_lord_atk_swings.py`, `test_ygo_recovery_fixes.py`, `test_beyond_ravnica.py`, `test_beyond_ravnica_full.py`, `test_beyond_kamigawa.py` (42 test functions), `test_beyond_kamigawa_full.py`.

## Files you own

- `tests/test_ygo_lord_atk_swings.py`, `tests/test_ygo_recovery_fixes.py`, `tests/test_beyond_ravnica.py`, `tests/test_beyond_ravnica_full.py`, `tests/test_beyond_kamigawa.py`, `tests/test_beyond_kamigawa_full.py`.
- Moved with `git mv` to `scripts/stress/`, dropping the `test_` prefix: `tests/test_ai_game.py`, `test_ai_games.py`, `test_decks_direct.py`, `test_stress_netdecks_random.py`, `test_stress_standard_random.py`.
- Deleted: `tests/test_ai_pain_points.py` (prints at import, asserts nothing), `tests/test_netdecks.py` (needs a live server, no test function).

## Do not touch

`src/**` including `src/cards/yugioh/beyond/**` and the Beyond Ravnica cards (owner calls 5 and 6), `tests/test_beyond_kamigawa_depth.py` and the Yu-Gi-Oh engine tests (YGO-2), `tests/test_ai.py` and `tests/test_ai_strategy_refinement.py` (MTG-1), `scripts/ci_quick.sh`, `pytest.ini`.

## Change

1. Drop the module-level skips; give the files with no test function a `parametrize` over their existing check list; keep every assertion.
2. Move the five demo and stress scripts to `scripts/stress/` without the `test_` prefix; fix their imports if they imported from `tests`; each must still run with `python scripts/stress/<name>.py --help` or its smallest argument set (state which).
3. Delete the two non-tests.
4. Each check that now fails is `xfail(strict=True)` with its reason.

## Proof

- `pytest --collect-only -q` on the six gate files lists their tests (report counts).
- `pytest -q` on them: pass or strict xfail with a reason.
- Each moved script starts (a smoke start, under 10 s each).
- suite_diff, expecting only new ids from the six files and the moved and deleted files' ids.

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
- Counts per file; each xfail with its reason; how each moved script was started.
