# MTG-1: Dead MTG bot code and two MTG bot bugs

Wave 1. Depends on nothing. Later units that need it: MTG-8, and the MTG bot track. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Delete the MTG bot functions and the Phyrexian card frame that nothing calls, fix the bot crash on a graveyard activation without a mana cost, and stop the bot spending actions on pure mana abilities.

## Read first

- `ai-core.md §1` "Dead code" and the latent crash (`engine.py:1464` calls `self._get_mana_value`, which `AIEngine` does not define), `ai-core.md §8` units 1-2; `mtg.md §5` rows 3-8, §7 unit 2 (filter mana abilities in `_score_actions_staged`).
- `src/ai/engine.py`, `src/ai/heuristics.py`, `src/ai/evaluator.py`, `src/ai/strategies/{base,aggro,control,midrange,ultra}.py`; `frontend/src/components/game/PhyrexianCardFrame.tsx` and the `.phx-*` rules in `frontend/src/index.css` (from line 385 to about 575).

## Files you own

`src/ai/engine.py`, `src/ai/heuristics.py`, `src/ai/evaluator.py`, `src/ai/strategies/*.py`, `tests/test_ai.py`, `tests/test_ai_strategy_refinement.py`, `frontend/src/components/game/PhyrexianCardFrame.tsx` (deleted), `frontend/src/index.css` (the `.phx-*` block only); new `tests/test_ai_regressions_w1.py`.

## Do not touch

`src/ai/__init__.py`, `src/ai/llm/**`, `src/ai/layers/**`, `src/ai/reactive.py`, `src/ai/benchmark*.py` (MTG-13), every other adapter, `src/server/**`, the files T1c moves (`tests/test_ai_game.py`, `test_ai_games.py`, `test_ai_pain_points.py`), `scripts/play/ai_strategy_benchmark.py` (run it, do not edit it).

## Change

1. Before deleting, run `scripts/play/ai_strategy_benchmark.py` at your base and save its 10 scenario results.
2. Delete the `ai-core.md §1` and `mtg.md §5` list: `create_ai_action_handler`, `create_ai_attack_handler`, `create_ai_block_handler`, `create_aggro_bot`, `create_midrange_bot`, `create_hard_bot`, `prepare_for_match_sync`, `choose_targets` with `_should_target_creature`, the unused `get_mulligan_decision`, `_score_action`, the first `_get_opponent_id`, `should_attack_with_all`, `cast_priority_score`, `should_counter` and its two overrides, the no-op refine hooks and the three uncalled base methods, `ultra.py`'s `evaluate_action_async` chain, `count_blockers`. The test-only users (`create_random_strategy_bot`, `create_control_bot`, `should_block`, `get_lethal_attackers`) go with the tests that only test them; list each.
3. Fix the crash: graveyard activations with no `mana_cost` are scored without calling a method `AIEngine` lacks.
4. Pure mana abilities (`{T}: Add …`) are never scored as actions; mana is paid when a spell is cast.
5. Delete the Phyrexian frame and its CSS block.

## Proof

- Regression tests in `tests/test_ai_regressions_w1.py`: scoring a graveyard-activation `LegalAction` with no `mana_cost` does not raise (raises at the base); with only mana abilities legal the bot passes (activates a land at the base).
- `scripts/play/ai_strategy_benchmark.py` gives the same 10 results as at the base.
- `git grep` finds no caller of any deleted name.
- `pytest -q tests/test_ai.py tests/test_ai_strategy_refinement.py tests/test_targeting_integration.py tests/test_ai_regressions_w1.py`; `cd frontend && npm run build`.
- suite_diff: only the deleted tests' ids and the new ids.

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
- The 10 benchmark results at the base and at your head.
