# SRV-1: Split the session's client state by game

Wave 1. Depends on nothing. Later units that need it: SRV-2, every game's server and board units (they add fields to `mode_state` instead of editing `session.py`). Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Move every per-game branch of `GameSession.get_client_state` into that game's server mode, behind one hook, so that later units change one game without touching `session.py`, and add one `mode_state` slot for every new per-game field. No behavior change: the client receives exactly what it receives today, proved by snapshots of whole seeded games.

## Read first

- PLAN §2.3 row 1, §2.1 ("identical" means id-free), §4.4 row SRV-1; `dead-code.md §G` (31% of server-mode lines are clones).
- `src/server/session.py:463` on (`get_client_state`), its per-game blocks at `:652` (Pokémon), `:706` (Yu-Gi-Oh), `:787` (Minecraft), `:813` (Finance), `:851-862` (Cats, Clankers, SCP), `:867` (Depths), the response built at about `:926-928`, and `_serialize_scp_state` (`:2483`), `_serialize_cats_state` (`:2593`), `_serialize_clankers_state` (`:2806`).
- `src/server/models.py` `GameStateResponse` (from `:513`); `src/server/modes/base.py`; `frontend/src/types/game.ts`.

## Files you own

- `src/server/session.py`, `src/server/models.py`, `src/server/modes/*.py` (base, cats, clankers, depths_mode, finance, hs, mc, mtg, pkm, scp, ygo), `frontend/src/types/game.ts`.
- New: `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/fixtures/client_state/**`.

## Do not touch

`src/engine/**`, `src/ai/**`, `src/server/routes/**`, `src/server/spectator.py`, every frontend file but `types/game.ts`. Do not rename or reshape any field the client reads today; only where the code lives changes. Do not fix bugs you find in the moved code: list them (SRV-2 and the game units own them).

## Change

1. **Recorder first, at the base, before any move.** `tests/server/snapshot_recorder.py` plays one seeded game per mode (MTG, Hearthstone, Pokémon, Yu-Gi-Oh, Minecraft, Finance, Depths, Cats, Clankers, SCP) through a real `GameSession`: a scripted human seat that takes the first offered legal action, the mode's bot in the other seat, to the end or 80 decision points. At each decision point it records `get_client_state()` for both seats' viewers. Reuse the session builders of the existing server tests (`grep -rl "GameSession(" tests/`). A mode that cannot be driven with a scripted human runs bot against bot with a snapshot after each bot action; its human-only branches then come from step 2's fixtures. Set every pacing delay (`spectator_delay_ms`, `delay_ms`) to 0. Wall-clock values (the log entries' `timestamp`, `session.py:3055` writes `time.time()`; `models.py:510`, `:685`) are written as `<t>`; list each field you blank.
2. **Coverage of what moves.** Run the recorder at the base under `coverage run` (installed locally, 7.13.4; a dev tool only, not added to requirements) and confirm every line inside the blocks you will move ran at least once. A branch no seeded game reaches gets a constructed state (build it, call `get_client_state`) recorded as an extra snapshot. Expect to need these for the Finance stack with a pending response, the Depths combat context, the Yu-Gi-Oh chain fields and the Cats claim phase. Report the moved-line coverage before and after the fixtures; the target is every moved line.
3. Commit the recorder and its fixtures (made at the base) as the first commit.
4. Add `client_fields(self, session, game_state, viewer_id) -> dict` to the server-mode base class, returning `{}`. Move each per-game block and the three `_serialize_*_state` methods into its mode's `client_fields`, returning the same keys and values. `get_client_state` asks the active mode and merges the result. No `game_mode == "<game>"` branch remains inside `get_client_state`.
5. Add `mode_state: dict` (default empty) to `GameStateResponse` and the matching optional field to the TS type, following the file's naming. Nothing fills it yet. The recorder ignores an empty `mode_state` so the snapshots stay comparable.

**The renumbering rule** (PLAN §2.1; SRV-1, DEP-1 and CORE-1 each write it, and T2 merges the copies in wave 2, so keep this exact contract): collect every object, player, zone, interceptor and card-instance id the game holds; walk the value depth-first, lists and tuples in order, dicts in insertion order, each key before its value; replace every occurrence of a known id inside any string (dict keys and log text included) by `#<n>`, where `n` counts ids in order of first appearance; an id first met inside a set becomes `#?`, and a set is written as a sorted list. Run each side of a comparison in a subprocess with `PYTHONHASHSEED=0`, `random.seed(<seed>)` and `state.rng_seed = <seed>`.

## Proof

- At your head, `pytest tests/server/test_client_state_snapshots.py` re-runs the recorder and every snapshot equals the committed fixture.
- The base coverage report: every moved line executed.
- `grep -n 'game_mode ==' src/server/session.py` shows no line inside `get_client_state`.
- `python -c "import src.server.main"`; `cd frontend && npx tsc --noEmit`.
- suite_diff: zero differences (the new snapshot tests are the only new ids).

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
- Snapshots per mode and viewer, the moved-line coverage before and after fixtures, and which branches needed a constructed state.
