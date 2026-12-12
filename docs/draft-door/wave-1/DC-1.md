# DC-1: Generated output, one-off scripts, stale doc lines, and the tool-path census

Wave 1. Depends on nothing. Later units that need it: every deletion unit (they use `scripts/safety/suite_diff.py` and `tests/test_tool_paths.py`). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Delete the checked-in generated reports and the one-off scripts that wrote them, fix the doc lines that state false things about the tree, give the deletion proof tool a home in the repo, and add a test that fails when a skill, launcher or the spectator names a repo path that does not exist.

## Read first

- `dead-code.md` §A rows 1-3, §D row 1 (the 18 D1 scripts), §H rows on `ARCHITECTURE.md` and `CLAUDE.md:168`/README/AGENTS, "Order of deletion" item 1; `mtg.md §5` rows 1-2; PLAN §2.1 (third addition), §2.6.
- The census scripts in `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/` (`scriptcensus.py`, `families.json`) and the proof tool `suite_diff.py` with `direct_run_files.txt` there.

## Files you own

- Deleted: `.phase1_reports/`, `.phase2_reports/`, `.trigger_empty_reports/`, `.missing_reports/`, `.orphan_reports/`; `tests/fixtures/fan_set_card_text_snapshot.json`; `artifacts/cats_llm_tournament.json`; the D1 scripts `scripts/{aggregate_missing_reports,aggregate_orphan_reports,classify_mtg_orphans,find_missing_interceptors,wire_trivial_orphans,analyze_noop_cards,build_noop_cleanup_worksheet,build_trigger_empty_briefings,strip_gratuitous_setups,build_phase1_briefings,build_phase3_briefings,build_phase4_briefings,resolve_additive_conflicts,snapshot_fan_set_text,smoke_hs_secret_fix,audit_scp_orphan_triggers}.py`, `scripts/play/round9_wet_test.py`, `scripts/play/round10a_wet_test.py`; and from `mtg.md §5` row 1, `scripts/build_cardsrealm_extra_context.py` and `scripts/gen_ecl_interceptor_tests.py`. Keep `scripts/play/ai_strategy_benchmark.py` (MTG-1 uses its scenarios).
- Edited: `ARCHITECTURE.md` (":7" four-mode → the ten games; ":39" tests run under pytest; ":93" the chain module is unplayed; ":129" the pipeline is the package `src/engine/pipeline/`), `README.md:41` and `AGENTS.md:106` (`tests/test_lorwyn.py` → `tests/test_fae_but_mid.py`), `.claude/commands/test-interceptors.md:77` (the same name only).
- New: `scripts/safety/suite_diff.py`, `scripts/safety/direct_run_files.txt` (copied from the scratch folder), `tests/test_tool_paths.py`, `tests/fixtures/tool_paths_baseline.txt`.

## Do not touch

`CLAUDE.md` (its line 168 is left to the coordinating session), `scripts/ci_quick.sh` (T2), every `src/` file, every other skill line, `docs/rulebooks/` and the rulebook PDFs (owner call 8), the art helpers `dead-code.md` says to keep.

## Change

1. Re-run `scriptcensus.py` at your base on the scripts above; delete only those still with no caller (by the grep rule below), one commit per family (reports; D1 scripts; the two extra MTG scripts). The report folders and `artifacts/` sit outside a sparse checkout's cone (tracked, not on disk): delete them with `git rm -r --sparse`.
2. Edit the stale lines named above, saying only what is true now.
3. Copy the proof tool and its list into `scripts/safety/`.
4. `tests/test_tool_paths.py`:
   - It reads `.claude/commands/*.md`, `.claude/skills/**/*.md`, every tracked file under `.codex/` (with `git show HEAD:<path>` when the sparse checkout hides it), `scripts/*.sh`, and `src/server/spectator.py` (parsed with `ast`, never imported).
   - From the text it takes every concrete repo path token (`(src|tests|scripts|prompts|docs|frontend|data)/…` with a file extension), skipping placeholder tokens (containing `<`, `*`, `{` or `$`, or the literal `test_X.`); a token under `src/` that only exists as `frontend/src/…` counts as that.
   - A path exists if `git ls-files` lists it or it is on disk (sparse checkouts hide tracked files).
   - From `spectator.py` it reads `SUPPORTED_GAME_MODES` and requires `prompts/ultra_ai/<mode>.md` for each.
   - It fails on any missing path not in `tests/fixtures/tool_paths_baseline.txt`. Write the baseline at your base after your own edits: the paths already missing at `c86569bdf`, one per line with the file that names it. A path you just fixed (`test_lorwyn`) is not in it.

## Proof

- suite_diff: zero differences beyond the new `test_tool_paths` ids (deleted scripts had no tests).
- `tests/test_tool_paths.py` passes; it fails on a planted reference to `scripts/play/no_such_script.py` in a temporary copy of a command, and fails when `prompts/ultra_ai/mtg.md` is moved away (do both in a temporary directory or with monkeypatched paths, not in the repo).
- `python -c "import src.server.main"`.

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
- The baseline's size and its five most-cited missing paths (each is a broken skill line for its owner).
