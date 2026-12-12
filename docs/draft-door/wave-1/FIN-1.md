# FIN-1: Finance: the bot never blocks

Wave 1. Depends on nothing. Later units that need it: FIN-2, FIN-3. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

An AI defender in Finance blocks: the turn manager passes its arguments to `choose_blockers` in the order the adapter takes them.

## Read first

- `finance.md §7` unit 1; `finance.play.md` (the bot never blocks).
- `src/engine/finance_turn.py:465-476` (calls `choose_blockers(state, opponent_id, attackers)`), `src/ai/finance_adapter.py:1125` (`choose_blockers(self, state, attacker_ids, player_id)`), the two wrappers `scripts/play/finance_tournament.py:167-168` and `tests/test_finance_smoke.py:108-109`, and `_call_ai` (whether it swallows the error).

## Files you own

`src/engine/finance_turn.py`, `scripts/play/finance_tournament.py`, `tests/test_finance_smoke.py`; new `tests/test_finance_block_regression.py`.

## Do not touch

`src/ai/finance_adapter.py`, `src/server/modes/finance.py` (SRV-1), `src/engine/finance.py` and `finance_combat.py` (FIN-3), the Finance cards and frontend. The human block step is FIN-4's.

## Change

1. Call `choose_blockers(state, attackers, opponent_id)`; make the two wrappers match the adapter's signature.
2. If `_call_ai` swallows a `TypeError` from a wrong call, note where in the report (FIN-3 removes the scaffolding).

## Proof

- Regression test: `_run_combat` with an AI defender holding a wall against an attacker it can block yields `BLOCK_DECLARED` and the blocker takes the damage (fails at the base).
- `pytest -q tests/test_finance*.py`.
- suite_diff: zero differences beyond the new ids, plus any Finance test whose outcome changes because the bot now blocks, named.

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
