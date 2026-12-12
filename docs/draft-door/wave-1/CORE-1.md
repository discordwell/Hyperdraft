# CORE-1: Bot core: types, fork, redeal and seeds

Wave 1. Depends on nothing. Later units that need it: CORE-2, CORE-3, every port unit. Plan: `docs/draft-door/PLAN.md` §4.4. Brief written 2026-12-12.

## Goal

Build `src/ai/core/{port,fork,seeds,budget}.py` as PLAN §1.2-1.4 describe: the game-port protocol with `redeal`, a fork that cuts every server attachment, a redeal helper so no bot can search the true hidden future, an id-free state digest, seeds, and the two budget presets. Prove the fork and the redeal on real MTG and Hearthstone games.

## Read first

- PLAN §1.2, §1.3 (whole, `redeal` included), §1.4 (steps 0-5 and the budget table), §8 rows "Bot 1", "Bot 3" and "Bot (probe)"; `ai-core.md §7.1-7.4`; `research/search.md §1.1`, §4.
- Probes: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/architect/probe_pickle_fork.py` (Hearthstone fork, closure census, digest), `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/critic-bot/probe_fork_leak.py` (a fork carries both libraries' order and the state RNG), `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/critic-bot/probe_mtg_fork.py` (a `Game` attached to a `GameSession` with a pending future fails to pickle; the recipe is at its lines 97-123).
- `src/engine/turn_state.py:125-143` (`_get_rng`, `state._rng`); `src/engine/types.py:17-18` (`new_id`).

## Files you own

- New: `src/ai/core/__init__.py`, `src/ai/core/port.py`, `src/ai/core/fork.py`, `src/ai/core/seeds.py`, `src/ai/core/budget.py`, `tests/ai/__init__.py` and `tests/ai/core/__init__.py` if the suite needs them, `tests/ai/core/test_fork.py`, `tests/ai/core/test_redeal.py`, `tests/ai/core/test_seeds.py`, `tests/ai/core/conftest.py` (fixtures).
- `requirements-server.txt` (one line: `cloudpickle==3.1.2`, the version installed here).

## Do not touch

`src/ai/__init__.py`, `src/engine/**` (no engine edit: the fork, the attachment cut and the redeal live in the core), `src/server/**`, every legacy adapter. No planner, determinizer or evaluation (CORE-3).

## Change

1. `port.py`: the `GamePort` protocol of PLAN §1.3 (`decision`, `legal`, `apply`, `view`, `outcome`, `known_lists`, `redeal`) and the frozen, hashable, JSON-able types `Decision`, `Action` (stable id, short label, targets and modes as fields), `Result(ok, reason, events)`, `View`, `Outcome`.
2. `fork.py`:
   - `fork(game) -> Game`: a cloudpickle round trip through a pickler whose `persistent_id` maps every server attachment to a token that loads as `None`: the `GameSession`, asyncio futures, events, locks and loops, `contextvars.Context`, socket and FastAPI objects, and bound methods or functions whose `__self__` is one of those. Detect them by type and module (`src.server`, `asyncio`, `socketio`, `engineio`, `fastapi`, `starlette`); do not import `src.server` from the core.
   - `redeal_pools(game, seat, rng, pools, pinned=frozenset())`: for each pool (a list of zone keys), gather the objects in those zones that are not pinned, sort them by card name, shuffle with `rng`, and deal them back so each zone keeps its size and its pinned cards stay put; then set `state._rng = random.Random(rng.getrandbits(64))`. The result must depend only on what the seat may see and on `rng`.
   - `fork_for_seat(game, seat, port, rng)`: `fork`, then `port.redeal(copy, seat, rng)`. The planner (CORE-3) may call only this.
   - `state_digest(game) -> str`: sha256 of, in order: life, armor and counters per player in seat order; then every zone, keys sorted after the player id in each key is replaced by the seat index, as the list of its cards in zone order, each card as its name, damage, counters and tapped state; then the interceptor and event-log counts. Any id that is left in those values (an attachment, a target) is renumbered by the rule below. Raw ids never enter the hash. `closure_census(copy, original) -> (to_original, to_copy)` as in the architect's probe.
3. `seeds.py`: `seed_for(run_seed, matchup, index)` with `zlib.crc32` over a canonical string, never `hash()`; `bot_rng(seed) -> random.Random`. Nothing in `src/ai/core` calls the global `random`.
4. `budget.py`: `Budget(search_nodes, beam, worlds, replay_lines, wall_ceiling_s)`, frozen; `REGULAR = Budget(96, 8, 4, 3, 1.0)` and `HARD = Budget(256, 16, 8, 6, 3.0)` (PLAN §1.4).
5. Fixtures (in `tests/ai/core/conftest.py`): a seeded MTG game (two decks from `src.decks.standard_decks`, as in `probe_fork_leak.py`) and a seeded Hearthstone game (Mage against Warrior, as in `probe_pickle_fork.py`), each advanced 8 turns by the legacy bots; a pool list for each (own library; opponent hand plus opponent library).

**The renumbering rule** (PLAN §2.1; SRV-1, DEP-1 and CORE-1 each write it, and T2 merges the copies in wave 2, so keep this exact contract): collect every object, player, zone, interceptor and card-instance id the game holds; walk the value depth-first, lists and tuples in order, dicts in insertion order, each key before its value; replace every occurrence of a known id inside any string (dict keys and log text included) by `#<n>`, where `n` counts ids in order of first appearance; an id first met inside a set becomes `#?`, and a set is written as a sorted list. Run each side of a comparison in a subprocess with `PYTHONHASHSEED=0`, `random.seed(<seed>)` and `state.rng_seed = <seed>`.

## Proof

All in `tests/ai/core/`, run with `pytest tests/ai/core -q`:
- **Fork** (MTG and Hearthstone): 0 closure cells in the fork point at the original; stepping the fork 2 turns leaves the original's `state_digest` unchanged; fork time recorded at turns 4 and 8 (printed, not asserted).
- **Server attachment:** a `Game` held by a `GameSession` with a pending action future, an `asyncio.Event` and an `on_state_change` callback (the critic's recipe) forks; the fork holds no reference to the session (walk it with `gc.get_referents` or check the handler attributes are `None`); the original session and its future are untouched. The same test asserts that a plain `cloudpickle.dumps` of that game raises, so the case it guards is real (the critic's probe saw `TypeError: cannot pickle '_contextvars.Context' object`).
- **No leak:** over 50 `fork_for_seat` calls with different seeds, the fork's top 5 object ids of each library equal the true game's top 5 in at most 2 of 50 forks, and its next 3 `state._rng` draws never equal the true game's.
- **Canonical redeal:** build two true games with the same view for the seat (swap a card between the opponent's hand and library; permute both libraries); `fork_for_seat` with the same seed gives the same `state_digest`.
- **Seeds:** `seed_for` gives the same values in two subprocesses with `PYTHONHASHSEED` 1 and 2.
- `python -c "import src.ai.core"`; suite_diff: zero differences beyond the new test ids.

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
- Fork and redeal times per game at turns 4 and 8, and the blob size.
