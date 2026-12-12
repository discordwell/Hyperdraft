# T1a: Pokémon gates into pytest

Wave 1. Depends on nothing. Later units that need it: T2, PKM-2 (no Pokémon engine change before these tests run). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Make the Pokémon core-rule checks run under pytest, delete the dead SCP half of the fire-gate tool, and move the MTG Pokémon Horizons tests out of the Pokémon file glob, so `scripts/ci_quick.sh pokemon` tests Pokémon.

## Read first

- `tests.md §1` (the invisible files; `diagnose_card_fire.py:560-561` imports three things the retired SCP engine had; `test_card_fire_debug.py:301-306` asks for a deck that is gone), `tests.md §5` T1; `pokemon.md` section 5 item 8 and U3.
- `tests/test_pokemon.py` (1,173 lines, 161 `check(...)` calls, module skip at `:19-21`), `tests/test_pokemon_ai.py` (692), `tests/test_pokemon_ui.py` (217), `tests/test_card_fire_debug.py` (358), `scripts/play/diagnose_card_fire.py`, `.claude/commands/card-fire-debug.md` (`:23-24` and `:154` claim SCP support).

## Files you own

- `tests/test_pokemon.py`, `tests/test_pokemon_ai.py`, `tests/test_pokemon_ui.py` (deleted), `tests/test_card_fire_debug.py`, `scripts/play/diagnose_card_fire.py`, `.claude/commands/card-fire-debug.md`.
- `tests/test_pokemon_horizons.py`, `tests/test_pokemon_horizons_depth.py`, `tests/test_pokemon_horizons_interceptors.py`, `tests/test_pokemon_horizons_spice.py`, renamed with `git mv` to `tests/test_mtg_pokemon_horizons*.py` (and the run line in the interceptors file's docstring).

## Do not touch

`src/**` (no engine or bot change; a failing check is marked, not fixed), `scripts/ci_quick.sh` and `pytest.ini` (T2), every other test file, `docs/sets/pkh_mtg_spice_loop.md` (a history log).

## Change

1. `test_pokemon.py`: drop the module-level skip; turn each group of `check(...)` calls into a pytest test function (one per rule tested; about 71 per `tests.md`), asserting what `check` printed. Keep the file runnable with `pytest` only.
2. `test_pokemon_ai.py`: keep the checks that test a decision the bot still makes (scorers it calls in play); port them to test functions; delete the rest with a list in the report. Drop its module skip.
3. Delete `test_pokemon_ui.py` (it asserts that `GameLogEntry` stores its own arguments, `pokemon.md` item 8).
4. `test_card_fire_debug.py` keeps its Pokémon half and loses the SCP tests (4-6); `diagnose_card_fire.py` loses its SCP path (`:560` on); the command file says Pokémon only (`:23-24`, `:154`, and any SCP example).
5. Rename the four Pokémon Horizons files (an MTG custom set) to `test_mtg_pokemon_horizons*.py`.
6. Every check that now fails is marked `@pytest.mark.xfail(strict=True, reason="<the break, file:line>")`, not fixed and not deleted.

## Proof

- `pytest --collect-only -q tests/test_pokemon.py tests/test_pokemon_ai.py tests/test_card_fire_debug.py` lists the new tests (about 71 from `test_pokemon.py`).
- `pytest -q` on those files and the four renamed files: everything passes or is a strict xfail with a reason.
- `python scripts/play/diagnose_card_fire.py --help` (or its Pokémon example from the command file) still runs.
- suite_diff, expecting: the renamed files' ids moved (same outcomes under new names), `test_pokemon_ui.py` deleted, the SCP fire tests deleted, new Pokémon ids. List every one.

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
- Every strict xfail with its reason: each is a defect report for the Pokémon track.
