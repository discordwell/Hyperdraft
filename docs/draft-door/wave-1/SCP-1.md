# SCP-1: Dead SCP tooling and retired-game leftovers

Wave 1. Depends on nothing. Later units that need it: SCP-3. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Delete the SCP scripts, functions, documents and files that belong to the retired game or have no caller, with the SCP tests unchanged.

## Read first

- `scp.md §5` table rows at `:159-169`, §7 units 1-2; `dead-code.md §H` row "Retired-SCP leftovers".
- `src/engine/scp.py:63` (`BREACH_FREE_MULTIPLIER = 1.0`, read at `:902`), `:120` (`rec`), `:340` (`add_liberation`), `:345` (`add_containment`); `tests/test_scp_selfplay.py:117` (`test_report_win_split`); `docs/design/scp_rules.md:331`.

## Files you own

- Deleted: `scripts/play/scp_archetype_winreasons.py` (imports a function that no longer exists), `scripts/play/scp_breach_probe.py`; `docs/decks/{veil_control,antimemetic_cold_war,goi_frontline,secure_contain_research}_plan.md`; `docs/sets/foundations_beyond.md`, `foundations_beyond_art_prompts.txt`, `foundations_beyond_dread_tone_report.md`; `frontend/public/scp_art_manifest.json` (802 retired cards, no reader).
- Edited: `src/engine/scp.py` (delete `rec`, `add_liberation`, `add_containment`; inline the 1.0 multiplier at `:902` so the value is unchanged, keeping `int(round(...))` if `breach` can be fractional); `tests/test_scp_selfplay.py` (delete `test_report_win_split`); `docs/design/scp_rules.md:331` (the probe sentence says the probe was removed, or goes).

## Do not touch

`scripts/play/diagnose_card_fire.py` and `tests/test_card_fire_debug.py` (T1a), `scripts/audit_scp_orphan_triggers.py` (DC-1), `prompts/ultra_ai/scp*.md`, `src/server/**` and the SCP frontend (SCP-2), `frontend/public/scp-art/` (owner call 7), every other `src/engine/scp*.py`.

## Change

1. Grep each path and name by the rule below.
2. Delete in two commits: scripts and documents; then the `scp.py` functions with the test.

## Proof

- `git grep -n "BREACH_FREE_MULTIPLIER\|add_liberation\|add_containment\|scp_art_manifest\|scp_breach_probe\|scp_archetype_winreasons"` finds nothing but history docs you list; `\brec(` finds no call.
- `pytest -q tests/test_scp*.py`.
- suite_diff: only `test_report_win_split` gone.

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
