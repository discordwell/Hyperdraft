# CATS-2: Dead Cats LLM path and stale process documents

Wave 1. Depends on nothing. Later units that need it: none. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Delete the Cats LLM adapter that no server path reaches, its two scripts and its mock-only test, and the Cats process logs whose numbers were measured on truncated games with dead effects.

## Read first

- `cats.md §5` ("Engine and bot files", "Documents that are stale"), §7 unit 4; PLAN §4.4 row CATS-2 (why `docs/games/cats.md` and `docs/strategy/cats.md` stay until CATS-9).

## Files you own

- Deleted: `src/ai/cats_llm_adapter.py` (638 lines), `scripts/play/cats_llm_demo.py`, `scripts/play/cats_llm_tournament.py`, `tests/test_cats_llm.py`.
- Deleted: `docs/games/cats_punchlist.md`, `cats_phase1_retro.md`, `cats_phase2_retro.md`, `cats_5phase_skills_analysis.md`, `cats_10phase_skills_analysis.md`, `cats_llm_tournament_results.md`, `cats_deckbuilding_pass.md`, `cats_claude_strategy.md` (all in `docs/games/`).

## Do not touch

`docs/games/cats.md`, `docs/strategy/cats.md`, `docs/cats_rulebook.*` (CATS-9), `prompts/ultra_ai/cats.md` (CATS-3), `artifacts/cats_llm_tournament.json` (DC-1), `src/ai/clankers_llm_adapter.py` and `scripts/play/clankers_llm_tournament.py` (CLK-2; they mention the Cats files only in comments), every `src/engine` and `src/server` file.

## Change

1. Grep each path by the rule below; the known mentions outside these files are comments in the Clankers LLM files and the Cats prompt, which do not import anything. Report them.
2. Delete the code files in one commit and the documents in a second.

## Proof

- `git grep -n "cats_llm_adapter\|CatsLLMAdapter"` finds nothing in code.
- `pytest -q tests/test_cats*.py`.
- suite_diff: only `tests/test_cats_llm.py`'s ids gone.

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
