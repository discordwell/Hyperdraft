# T1b: Clankers and MTG gates into pytest

Wave 1. Depends on nothing. Later units that need it: T2; CLK-3 to CLK-6 (they bring Clankers behavior tests). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Make four per-card gates that only run as `__main__` scripts run under pytest, and delete the Clankers interceptor 'gate' that fires synthetic events and passes dead effects.

## Read first

- `tests.md §1` (the invisible files table), `tests.md §5` T1; `clankers.md §5` item 8 (why `test_clan_interceptors.py` proves nothing); `dead-code.md §F` row 1.
- `tests/test_clan_text_drift.py` (482 lines), `tests/test_mha_interceptors.py` (377), `tests/test_otj_interceptors.py` (479), `tests/test_one_piece_interceptors.py` (327): no `test_` function, a `__main__` block each. `tests/test_clan_interceptors.py` (1,669). The pattern that works today: `test_blb_interceptors.py` exposes its checks through `globals()`.

## Files you own

`tests/test_clan_text_drift.py`, `tests/test_mha_interceptors.py`, `tests/test_otj_interceptors.py`, `tests/test_one_piece_interceptors.py`, `tests/test_clan_interceptors.py` (deleted).

## Do not touch

`src/**` (a failing check is marked, not fixed), `scripts/ci_quick.sh`, `pytest.ini`, every other test file.

## Change

1. In each of the four files, wrap the existing per-card check list in `pytest.mark.parametrize` (one test id per card or per check), keeping each check's assertion. Remove the `__main__` runner once pytest runs them.
2. Delete `tests/test_clan_interceptors.py`. Its replacement is CLK-3 to CLK-6's behavior tests on the real turn path.
3. Each check that now fails is `xfail(strict=True)` with the break and its file and line.

## Proof

- `pytest --collect-only -q` on the four files collects their checks (report the counts).
- `pytest -q` on them: every test passes or is a strict xfail with a reason.
- suite_diff, expecting only the new ids and the deleted file.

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
- Counts collected per file, and each xfail with its reason.
