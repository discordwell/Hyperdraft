# CORE-4: The fork shares card code instead of copying it, the time bounds' calibration moves under `src`, and the ladder's meter reads the reference machine

Wave 6, an early unit: cut from `hd-bots` at the wave's base, `910384974`, and built in the first batch (the coordinator, PLAN §4.5), beside CORE-5 (disjoint: CORE-5 holds `src/ai/core/planner.py` and `tests/ai/core/test_planner*.py`). Needs CORE-3 (wave 3), merged; its time bounds are the wave-5 landing's (`tests/time_bounds.py`, `wave-5/LANDING.md`). Ten units of this wave are late and wait for it (PLAN §4.5): YGO-7, MC-9 and CATS-10 add fork tests; FIN-9, DEP-10, MTG-11, SCP-8, HS-9 and PKM-8 read their fork tests and set their budgets from the fork's cost (all but CATS-10, YGO-7 and MC-9 also wait for CORE-5). Each reads, at its cut, what this unit leaves: the fork in `src/ai/core/fork.py`, `tests/time_bounds.py`'s `fork_cost`, `assert_fork_is_cheap`, `FORK_LIMIT_MS` and `Meter`, `bench`'s meter, and the calibration module's name, with no waiver of its own. Plan: `docs/draft-door/PLAN.md` §4.6 row CORE-4; §1.2 (the `fork.py` row), §1.3 (the fork and its tests), §4.2 ("Time bounds and slow tests"), §4.3 rows `src/ai/core/*`, `tests/time_bounds.py` and the Finance and Depths fork tests; §4.13, the row "FIN-7, DEP-8 (the coordinator, 2026-12-15)"; §4.14 items 18, 21, 24, 25, 30 and 31; §5, the row "What redeal and replays cost per game". Brief written 2026-12-15. Every line number below was read at `910384974` (the plan's commit `5da127173` changes only `docs/draft-door/PLAN.md`).

## Goal

The owner asked for a good non-LLM bot per game. Every new bot searches on forks of the live game (PLAN §1.3), so the fork's cost sets every bot's budget, and two games' forks fail the plan's bound today.

- **The fork copies card code on every fork.** `fork` pickles the whole `Game` with cloudpickle (`fork.py:75-92`). A card's interceptors are closures, and cloudpickle pickles each closure by value: its code object, its name, its referenced globals in a new dict, its submodules list. A deep copy shares all of that, and pays for it in correctness: its closures still point into the original (`closure_census`). `Game.create_object` registers every card's interceptors in every zone, so at turn 8 a Finance fork pickles 415 functions (113 distinct code objects), and 256 KB of its 267 KB pickle is interceptors (FIN-7's report, round 3). Finance's and Depths' forks are 1.2 to 1.3 times a deep copy (the landing), so their gate test `assert_fork_is_cheap` is a strict expected failure under the waiver `DEEP_COPY_CLAUSE_WAIVED` (PLAN §4.13). This unit makes the fork cheap and deletes the waiver.
- **The time bounds' calibration lives in `tests`.** `bench`, under `src`, cannot import it, so the ladder times bot calls in wall time (`bench.py:111-124`, `time.perf_counter`): CATS-7's Hard read 43-49 ms at p95 in its proof runs and 81-90 ms at load 10-15, and SCP-7's Hard Foundation turn 3.24 s in wall time on the box. No time criterion of the bar can be read from it. The calibration moves to a module under `src/ai/core/`, and `bench`'s meter reads each call's CPU time converted to the reference machine through it.
- **Three notes of the landing's verifier** (§4.14 item 30): the reference constant holds only for the pinned cloudpickle and Python, which nothing checks; the waiver's strict mark has no `raises`, so any exception in the two gate tests reads as expected; and §4.2's sentence on how near the suite box reads the reference machine (already written by the coordinator).

What a caller sees when it is done:

- `fork(game)` is a coherent copy, as today, and at turn 8 it costs no more than a deep copy of the same game in every ported game (Cats, Clankers, Depths, Finance, Magic, SCP's two fork tests), and at most 15 ms of CPU on the reference machine. Finance's and Depths' gate tests pass with no mark; the mark and its name are gone.
- `tests/time_bounds.py` keeps `fork_cost`, `assert_fork_is_cheap`, `FORK_LIMIT_MS`, `ForkCost` and `Meter` with their meanings, and fails, naming `REFERENCE_CALIBRATION_MS`, when run under another cloudpickle or Python than the constant was read with. `python -m tests.time_bounds` still prints the calibration's best on this machine.
- `bench.run`'s `timing` gives each label's calls at p50 and p95 in ms on the reference machine, and a seat's whole turn (its `main` calls of one turn summed) at p50 and p95, so the bar's criterion 5 (PLAN §1.4: a whole Hard turn under 3 s at p95, any other Hard decision under 1 s) can be read from a ladder run. SCP-8 reads its Hard Foundation turn there.
- No game plays differently and nothing the server sends changes: the fork copies the same state, by another route.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 (the `fork.py` and `bench.py` rows), §1.3 whole (the fork, "cuts every server attachment", the fork test and its 15 ms), §1.4 (the budgets and the time targets), §1.10 "The harness" (the output's ms "read through §4.2's calibration (CORE-4)");
  - §2.1 (the proof rule); §4.2: "Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Proof greps", "Late units";
  - §4.3 rows `src/ai/core/*`, `tests/time_bounds.py, tests/test_time_bounds.py`, `tests/ai/finance/test_fork.py, tests/ai/depths/test_fork.py`; §4.5 (wave 6's late units); §4.6 rows CORE-3, CORE-4, CORE-5;
  - §4.13, the row "FIN-7, DEP-8 (the coordinator, 2026-12-15)" (the waiver, and the readings it rests on); §4.14 items 18, 21, 24, 25, 30, 31; §5, the row "What redeal and replays cost per game"; §6 ask 14 (the reference constant).
- `docs/draft-door/wave-5/LANDING.md`, "Time bounds", whole: how a reading is taken (median of per-repetition ratios), why the calibration is a cloudpickle round trip, the constant 1.71 ms, the box against the Mac, and the plants (sections 1 to 3 and 6).
- Reports:
  - `wave-5/reports/FIN-7.md`, "Round 3" (lines 409-428): the census of the functions a Finance fork pickles, and the table "As is / This unit's functions free / Every card function free" (every card function cut to `None`: about half a deep copy, a bound, not a usable fork).
  - `wave-5/reports/SCP-7.md`, "Breaks met that belong to another unit" (the pickler: `reducer_override` 38% of a Hard plan's fork time) and "SCP's costs (step 2)".
  - `wave-5/reports/INTEGRATION.md`, "Waits on the coordinator" (the Depths census: 346 functions, 189 code objects, 477 cells at turn 8).
  - `wave-1/reports/CORE-1.md` (how the fork cuts server attachments; the costs then) and `wave-3/reports/CORE-3.md` ("The shapes as built": `fork_world`'s mark).
- The code at `910384974`:
  - `src/ai/core/fork.py` (341 lines): the module docstring `:1-15`; `_ATTACHMENT_MODULES` `:37-40`; `_type_verdicts` `:45`; `_WORLD_MARK` `:47`; `_is_attachment` `:54-68`; `_cut` `:71-72`; `_ForkPickler` `:75-82`; `_dumps` `:85-88`; `fork` `:91-92`; `fork_for_seat` `:95-100`; `fork_world` `:103-111`; `closure_census` `:301-333`.
  - cloudpickle 3.1.2 (pinned in `requirements-server.txt:9`), in your environment's `site-packages/cloudpickle/cloudpickle.py`: `Pickler.reducer_override` (about `:1355`), `_function_reduce` and `_dynamic_function_reduce` (about `:1258-1276`), `_function_getnewargs` (about `:1278-1310`: a new `base_globals` dict per module per dump, empty cells), `_function_getstate` (about `:707-745`: name, qualname, annotations, defaults, doc, closure, the referenced globals and submodules, all pickled per function), `_function_setstate` (about `:1130`).
  - `src/ai/core/bench.py` (449 lines): the docstring's "Time." paragraph `:51-52` and `timing` keys `:66`; `Meter` `:111-128`; `play_port` `:153-179` (the call at `:169-170`); `run` `:194-232` (`ms` `:198`, `timing` `:226-231`); `_play_one` `:250` (`Meter(labels, ms)`); `bar` `:402-449` (criterion 5's text `:445-448`).
  - The registries that time calls with `meter.call(seat)`: `src/ai/mtg/registry.py:191`, `:233`; `src/ai/depths/registry.py:162`, `:212`; `src/ai/finance/registry.py:156`, `:217`; `src/ai/scp/registry.py:153`, `:208`, `:226`; Cats and Clankers through `play_port`. `scripts/ladder.py:59-63` prints `timing`.
  - `tests/time_bounds.py` (171 lines) and `tests/test_time_bounds.py` (96 lines), whole.
  - The gate tests: `tests/ai/finance/test_fork.py` (its docstring `:1-9`, the import `:23`, the 15 ms test `:89-94`, the gate under the mark `:97-102`); `tests/ai/depths/test_fork.py` (`:1-6`, `:25`, `:108-117`, `:120-124`); `tests/ai/mtg/test_fork.py:259-268` (the core fixture's gate) and `:223` (a served pairing's costs, recorded, not gated); `tests/ai/scp/test_fork.py:72-77`; `tests/test_scp_actions.py:591-612`; `tests/ai/cats/test_fork.py:93-114`; `tests/ai/clankers/test_fork.py:91-111`.
  - The pickle-content tests your pickler must keep passing: `tests/ai/cats/test_fork.py:74-90` and `tests/ai/clankers/test_fork.py:72-88` (a fork's pickle names only the game's core, its bot package and the standard library).
  - Other users of `fork` and `_dumps`: `tests/ai/core/conftest.py:16`, `:52-61` (`_measure`, the blob size); `tests/test_finance_actions.py:17`, `:207-211` (one dump loaded `n` times); `tests/hearthstone/test_hs7_legal.py:128` and `tests/test_hearthstone_cost.py:566` (long checks read through `Meter`); every `tests/ai/<game>/puzzle_setup.py`.
  - `tests/ai/core/test_fork.py` (124 lines) and `tests/ai/core/test_bench.py` (391 lines; `test_clocks_jumping_an_hour_per_call_change_no_game` `:84-93` asserts that the meter read `perf_counter`).
  - `scripts/ci_quick.sh:76-91` (`is_shared`: `src/ai/core/*` and `tests/time_bounds.py` already run everything).
- The brief writer's probes, in `<scratch>/hd/w6/_plan/core/`: `probe_share.py` with `share_helpers.py` (outputs `probe_share.r2.txt`) and `probe_share2.py` (output `probe_share2.r1.txt`, with a profile). Run from a checkout at the base with `PYTHONPATH=.:<that folder>`.

## Files you own

- `src/ai/core/fork.py`.
- `src/ai/core/bench.py`: the meter, `play_port`'s call of it, `run`'s `timing`, the docstring's "Time." paragraph and `timing` line, and `bar`'s criterion-5 text. Nothing else in it.
- A new module under `src/ai/core/` for the calibration (suggested name `calibration.py`; your report names it, since three late units' briefs read it by your report).
- `tests/ai/core/test_fork.py`, `tests/ai/core/test_bench.py`, and new test files `tests/ai/core/test_fork_<name>.py` and `tests/ai/core/test_bench_<name>.py` (for example `tests/ai/core/test_fork_sharing.py`; `tests/ai/core/test_planner*.py` are CORE-5's).
- `tests/time_bounds.py`, `tests/test_time_bounds.py`.
- In `tests/ai/finance/test_fork.py` and `tests/ai/depths/test_fork.py`: the `DEEP_COPY_CLAUSE_WAIVED` mark, its import, and the docstring sentences that state the waiver (Finance `:5-9`, Depths `:3-6`). Nothing else in those files (FIN-9 and DEP-10 hold them after you, as late units).
- Your report: `docs/draft-door/wave-6/reports/CORE-4.md`.

## Scope against the plan's row

- **The two fork tests' docstrings.** The row gives the marks only. Each file's module docstring says the gate "carries PLAN §4.13's waiver" and that "CORE-4 removes" it; with the marks gone that is false, so the sentences go with the marks. FIN-9 and DEP-10 are cut after you merge, so no one else edits those lines this wave.
- **A whole turn on the meter.** The row asks the meter to read each call through the calibration. PLAN §1.4's time target is a whole Hard turn (re-plans included) under 3 s and any other Hard decision under 1 s, and SCP-8's row reads "a Hard Foundation turn ... through `bench`'s meter (CORE-4)". A per-call p95 is not a turn's. So the meter also records each call's decision kind and turn when its caller gives them, and `timing` reports a seat's whole turn; `play_port` gives them, and each game's driver that calls `meter.call` itself passes them in its own unit (SCP-8, FIN-9, DEP-10, MTG-11).
- **`bar`'s criterion-5 line** (`bench.py:445-448`) prints the per-call times; it also prints the turn times when present. Criterion 5 stays "not judged here" in the time half.
- **Not yours:** `scripts/ladder.py` (it prints `timing` as it finds it; its wording "ms per call" stays true); `src/ai/core/planner.py` (CORE-5); every game's registry and fork test but the two marks; `tests/conftest.py`, `scripts/ci_quick.sh`, `pytest.ini`.

## Do not touch

- `src/ai/core/planner.py`, `tests/ai/core/test_planner*.py` (CORE-5); `budget.py`, `port.py`, `determinize.py`, `evaluate.py`, `seeds.py`, `src/ai/core/__init__.py` (export nothing new: importers name the calibration module directly).
- `tests/ai/core/conftest.py` and `duel.py`; every `tests/ai/<game>/` file but the two marks; `tests/test_scp_actions.py`, `tests/test_finance_actions.py`, the Hearthstone time tests. A test of theirs that your change flips is reported (§4.2), not edited.
- `src/engine/**`, `src/cards/**`, `src/server/**`, every `src/ai/<game>/`. The fork is made cheap in the core, never by rewriting card closures to suit it (FIN-7's report: about 200 closures, card by card, while the cause sits in one place).
- The reference constant's value, 1.71 ms (§6 ask 14 is the owner's). The calibration workload moves unchanged; step 2 proves it reads the same.
- `tests/fixtures/**`, `tests/server/snapshot_recorder.py`, `CLAUDE.md`.

## The contract the late units read (keep it)

- `src.ai.core.fork`: `fork`, `fork_for_seat`, `fork_world`, `redeal_pools`, `game_ids`, `renumber`, `state_digest`, `closure_census` with their signatures and meanings; `_dumps` still returns the bytes `fork` loads (two tests use it).
- `tests/time_bounds.py`: `REFERENCE_CALIBRATION_MS` (re-exported from the calibration module), `FORK_LIMIT_MS`, `calibration`, `cpu_ms`, `at_reference`, `Meter` (with `part()`, `cpu_ms`, `reference_ms`), `ForkCost`, `fork_cost(game, n=7)`, `assert_fork_is_cheap(cost)`; `python -m tests.time_bounds`.
- `src.ai.core.bench`: `Meter(labels, sink)` keeps its signature and `call(seat)` still works with one argument (six registries and several tests build and call it); `run`'s JSON keeps every key, and `timing.labels.<label>` keeps `calls`, `p50_ms` and `p95_ms` (now reference-machine ms) and gains the turn keys.

## Change

Paths: `<scratch>` is the run's scratch folder, whose full path the run's prompt gives; your own folder in it is `<scratch>/hd/w6/CORE-4/`. Do the steps in this order and commit each green step on its own.

### Step 0. Reproduce at the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -s tests/ai/core tests/test_time_bounds.py tests/ai/cats/test_fork.py tests/ai/clankers/test_fork.py tests/ai/depths/test_fork.py tests/ai/finance/test_fork.py tests/ai/mtg/test_fork.py tests/ai/scp/test_fork.py "tests/test_scp_actions.py::test_fork_is_independent_and_cheap"`. Keep the output with the printed readings: fork CPU, deep copy, fork per deep copy and the reference reading at turns 4, 8 and 12, for each game, with the load average.
2. The same two gate tests with the mark ignored: `python3 -m pytest -q -p no:cacheprovider --runxfail -s tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8 tests/ai/depths/test_fork.py::test_the_fork_is_cheap_at_turn_8`. Both fail on the first clause (`fork_per_deep_copy` 1.2-1.3 in the landing's readings).
3. The pickle census, for Finance's gate game (seed 8, Derivatives against Dark Arbitrage) and Depths' (Wolfpack against Carrier), at turn 8: the functions pickled by value per fork, the distinct code objects, the pickle's size and the share of it under `state.interceptors` (FIN-7 counted 415 functions, 113 code objects, 256 KB of 267 KB for Finance). Write your own script; FIN-7's `fn_census.py` is gone with the old scratch.
4. The waiver's hole: a gate test under `DEEP_COPY_CLAUSE_WAIVED` that raises `TypeError` reads as xfailed (a scratch test file run in a subprocess).
5. The meter reads wall time: `bench.run` of a planted bot that sleeps 50 ms a call (no CPU) reads about 50 ms a call today.
6. The probe table, as the brief writer read it at `5da127173` on this Mac at load 50-58 (paired medians of 21 repetitions, each a fork by the core, a fork by the probe and a deep copy of the same game at turn 8, all CPU time; single runs, so a guide, not a bar):

   | Game at turn 8 | Core fork per deep copy | Probe 1 per deep copy | Probe 2 per deep copy | Every card function cut (a bound) | Pickle KB, core and probe 1 |
   |---|---|---|---|---|---|
   | Finance, Derivatives against Dark Arbitrage, seed 8 | 1.27 (1.58 in probe 2's run) | 0.90 (1.04 in probe 2's run) | 0.87 | 0.49 | 262, 112 |
   | Finance, the last served pairing (FINX Voltron Premium mirror) | 1.29 | 0.95 | not run | 0.53 | 229, 105 |
   | Depths, Wolfpack against Carrier | 1.48 (1.43) | 1.00 (0.95) | 0.73 | 0.79 | 176, 84 |

   Probe 1 shares every code object by reference (a process-local table) and every function's module globals by reference (the real module dict, when `func.__globals__` is `sys.modules[func.__module__].__dict__`), and pickles a closure's cells, defaults, keyword defaults and `__dict__` by value, two-phase as cloudpickle does (empty cells first, filled after the function is memoized, so a cell that holds the function itself or the game is safe). Probe 2 adds one globals reference per module per dump and a cells-only state for a function with no defaults or `__dict__`. Both kept `closure_census` at 0 cells into the original, gave the copy the original's digest, and left the original's digest unchanged when the copy was stepped two turns. Probe 2's profile (Finance, 30 forks) puts the time in the per-function state call, the `_is_attachment` and `reducer_override` chain (about 1,800 calls a fork) and cloudpickle's `_lookup_module_and_qualname`.

### Step 1. The waiver's mark refuses any other exception (`tests/time_bounds.py`)

`DEEP_COPY_CLAUSE_WAIVED` (`tests/time_bounds.py:159-166`) gains `raises=AssertionError`. **Regression test** (in `tests/test_time_bounds.py`): a scratch test file in `tmp_path` that uses the mark and raises `TypeError`, run with `python3 -m pytest` in a subprocess (`PYTHONPATH` the repository), reports `failed`, not `xfailed`; a second that raises `AssertionError` reports `xfailed`. It fails at the base (step 0.4). This step stands until step 3 deletes the mark; the test goes with it, and your report shows both runs from this step's commit.

### Step 2. The calibration moves under `src/ai/core/`, and checks its versions

1. Move the calibration from `tests/time_bounds.py` into the new module: `REFERENCE_CALIBRATION_MS` with its docstring, the workload (`_Card`, `_effects`, `_graph`, `_GRAPH`, `calibration`), `cpu_ms` and `at_reference`, unchanged in body. `tests/time_bounds.py` imports them, keeps the rest (`FORK_LIMIT_MS`, `Meter`, `ForkCost`, `fork_cost`, `assert_fork_is_cheap`, its `__main__`) and stays the module tests import. `src` imports nothing from `tests`.
2. **The versions.** The module records the versions the constant was read with: cloudpickle `3.1.2` and Python `(3, 12)` (the landing; `sys.version_info[:2]`). A function in it raises `AssertionError` when either differs from the running one, naming `REFERENCE_CALIBRATION_MS`, both versions and the command that reads the constant again (`python -m tests.time_bounds`, on the reference machine with nothing else running, §4.2). `tests/time_bounds.py` calls it at every reading (`at_reference`, `Meter.part`, `fork_cost`), so a test that reads a bound under other versions fails. `bench` does not stop a run for it (step 4).
3. **The workload reads the same.** Moving it changes the module its closures pickle under. Interleave the base's calibration (a scratch copy of the base's `tests/time_bounds.py`) and the moved one, 600 runs each, on this Mac: their best readings must agree within 2%. If they do not, find why (the workload is the same code; what differs is the module its functions pickle under and the globals they reference there) and make the moved one read as the base's. The constant is the owner's (§6 ask 14), and this unit never changes it. If they still differ, finish the unit with the moved workload, put both readings first in your report, and stop there: the coordinator decides before the late units are cut (the checker, 2026-12-15).
4. **Tests** (in `tests/test_time_bounds.py`): **regression test** (§4.14 item 30): with `cloudpickle.__version__` patched to `"3.1.3"`, and separately with `sys.version_info` patched to `(3, 13, 0, "final", 0)`, `fork_cost` of a small game, `at_reference` and `Meter.part` each raise `AssertionError` naming `REFERENCE_CALIBRATION_MS`; it fails at the base (nothing checks). The five landing tests pass, with only their monkeypatch targets moved if the names they patch moved.

### Step 3. The fork shares card code (`src/ai/core/fork.py`)

How it shares it is yours (the row: a code object and its module globals by reference, say, or a card's interceptors rebuilt on the copy from its definition), as long as the copy keeps no reference into the original game. The probes above show one route that reaches about a deep copy and what it still spends; your bar is below.

1. **What must hold of the pickler, whatever its route:**
   - The server-attachment cut runs first and is unchanged (`_is_attachment`, `fork.py:54-68`): `tests/ai/core/test_fork.py::test_fork_cuts_a_live_server_session` and every game's live-session fork test pass.
   - A function is shared only where sharing is exact: its code object, and its globals only when `func.__globals__` is its module's own dict in `sys.modules`. Any other function (made by `exec`, in `__main__`, in a module no longer imported, a dynamic class's method) is pickled as cloudpickle pickles it today.
   - A closure's cells, defaults, keyword defaults and `__dict__` are copied by value, so they point into the copy (they hold game objects: `obj=obj` defaults, captured states). Cells that hold the function itself, or an object that leads back to it (an `Interceptor` whose handler it is), must load: create first, fill after.
   - A reference that only this process can resolve (a table of code objects) must never resolve to the wrong object in another process. `fork` loads in the process that dumped it; `_dumps`'s blob loaded elsewhere must fail with an error that says so (a token per process in each reference, say), never bind other code.
   - Card modules' globals are now the live module dicts, shared by the copy, the original and every other game in the process, as they already are between two games the server runs at once. Today a fork gets its own snapshot of the referenced globals. A card or engine closure that writes module state during play would now write through. Step 5's proof finds any such write by its effect.
   - The Cats and Clankers forks still pickle no name outside their core, their bot package and the standard library (`tests/ai/cats/test_fork.py:84-90`, `tests/ai/clankers/test_fork.py:82-88`): a helper your pickler names must not appear in a pickle that holds no function.
2. **The bar** (the row; PLAN §1.3, §5): for every ported game (Cats, Clankers, Depths, Finance, Magic's core fixture, SCP's `tests/ai/scp/test_fork.py` and `tests/test_scp_actions.py::test_fork_is_independent_and_cheap`), `assert_fork_is_cheap` at turn 8 passes: the fork's CPU time per deep copy's, the median of the repetitions' ratios, is at most 1, and the fork reads at most 15 ms of CPU on the reference machine through `tests/time_bounds.py`. A gate that passes one run and fails the next is not met: it must pass in every run of proof 3's series on both machines. Probe 1 passed Depths at 1.00, which is no margin; aim lower, and report each game's ratio range. No numeric margin is set beyond that (the checker, 2026-12-15): a route whose ratio sits near 1 will not pass every run of 20 on the box and 5 on the Mac, so the series is the margin.
3. **The marks.** When the fork is cheap, Finance's and Depths' gate tests pass, and their strict mark turns the pass into a failure. In the same commit as the pickler change: delete `DEEP_COPY_CLAUSE_WAIVED` from both tests (the decorator and its import; the import line keeps `FORK_LIMIT_MS`, `assert_fork_is_cheap` and `fork_cost`), the docstring sentences that state the waiver, the name and its docstring in `tests/time_bounds.py` (`:159-166`), and step 1's test of the mark.
4. **`fork.py`'s docstring** (`:1-15`) says what is shared and what is copied, and why the copy is still coherent.
5. **Further levers, only with their proof.** PLAN §1.2 allows `CardDefinition`s to be shared by reference "once each game's cards are proved immutable"; that needs a test per game that no code changes a `CardDefinition` in play (Hearthstone's Silence replaces a card's definition, HS-7b's row): leave it out unless a game misses the bar without it, and then only for that game, with the test.

### Step 4. The meter reads the reference machine (`src/ai/core/bench.py`)

1. **`Meter.call(seat, kind=None, turn=None)`**: it reads the call's CPU time in this thread (`time.thread_time`; no bot call runs work in another thread today: `src/ai` and `src/engine` start no thread or executor) and converts it to the reference machine with a calibration taken in the same thread (`at_reference`'s formula). A calibration before every call would cost 1.7 ms of reference time each, more than a random-legal call by a hundredfold, and a random-legal run makes most of a run's calls. So calibrate at the meter's first call and again after a set amount of the thread's CPU time has passed (for example 250 ms: a guess; choose on the overhead you measure and say why). Each call's reading uses the latest calibration. The calibration pauses the collector and leaves nothing to collect (its docstring), so it changes no game.
2. **The sink.** `Meter(labels, sink)`'s `sink[label]` still receives one number per call (now reference ms). The kind and turn of a call, when given, go where `run` can read them; how is yours.
3. **`play_port`** passes `kind=decision.kind` and `turn=turn(game)` (`bench.py:169`).
4. **`run`'s `timing`:** per label `calls`, `p50_ms`, `p95_ms` (each call, reference ms); `turns`, `turn_p50_ms`, `turn_p95_ms` (a seat's `main` calls of one turn summed) and `other_p95_ms` (every other kind) when the calls carried kind and turn; a `reference` entry naming the constant and whether the running cloudpickle and Python match it (a run under other versions finishes, and says its ms are not the reference machine's); `cpu_s` and `cpu_ms_per_game` as today. Write the keys in the docstring (`:51-52`, `:66`).
5. **`bar`'s criterion-5 line** (`:445-448`) prints the turn times beside the per-call times when present.
6. **Tests** (`tests/ai/core/test_bench.py`):
   - **Regression test** (§4.14 item 24, the wall-time meter): a planted bot that sleeps 50 ms a call and does almost no work reads near 0 ms, not 50 (it fails at the base, step 0.5); a planted bot whose every call does a fixed CPU workload twice reads 1.8 to 2.2 times the same bot doing it once, at p50.
   - **The same run reads the same at two speeds:** with the thread's clock replaced by one whose rate the test sets (as `tests/test_time_bounds.py`'s `Thread` does), one seeded run at rate 1 and at rate 1.9 reads the same `p95_ms` and `turn_p95_ms`.
   - A seeded Duel or pile-toy run through `play_port` reports `turns` and `turn_p95_ms` equal to the sum of its `main` calls per seat and turn.
   - `test_clocks_jumping_an_hour_per_call_change_no_game` (`:84-93`) keeps its first assertion (no game changes when every clock jumps); its last line, which checks that the meter read `perf_counter`, is rewritten to show that the meter read the patched thread clock. Name the change in your report.
   - `test_the_same_run_twice_gives_the_same_json_but_for_timing` and every registry's run-equality test (`tests/ai/{cats,clankers,depths,finance}/test_registry.py`, which drop `timing`) pass unchanged.

### Step 5. Nothing plays differently (proofs of the fork's coherence)

1. **Forked and stepped, or never forked, the game ends the same** (new test in your file under `tests/ai/core/`): on Finance, Depths, SCP and Magic (the four ported games on the shared engine whose cards carry interceptors), one seeded random-legal game through the game's own decision, legal and apply functions (`src/engine/finance_actions.py:139`, `:173`, `:350`; `src/engine/depths_actions.py:184`, `:199`, `:569`; `src/engine/scp_actions.py:109`, `:123`, `:233`; `src/ai/mtg/port.py:1259`, `PORT`) to its end or turn 20, twice: once plain, and once taking a fork at every fifth decision and stepping that fork two turns before going on. The two end digests (`state_digest` with the game's facts) are equal, and so are the two event-type sequences. It catches a closure that writes shared module state through the fork.
2. **The same choices:** `bench.run` of the rungs that search on forks gives the same JSON but for `timing` at the base and at your head: `bench.run(bench.load("cats"), "hard", "random", 10)` and `bench.run(bench.load("scp"), "regular", "random", 4, run_seed=101)` (scratch scripts; the base run from a checkout at `910384974`).
3. **A blob does not cross processes:** `_dumps(game)` written by one process and loaded in another fails with your error.
4. **A function outside a module's dict** (made with `exec` into a fresh namespace, set as an interceptor's handler on the core fixture's game) forks by value and the copy stays coherent (`closure_census` 0 cells into the original).

## Open items the planner gave this unit

Reproduce each first (step 0).

| Item | Found by | Step |
|---|---|---|
| §4.14 item 18: `assert_fork_is_cheap`'s first clause waived for Finance and Depths; this unit deletes both marks itself | FIN-7, DEP-8, the landing | 3 |
| §4.14 item 24: `bench`'s meter reads wall time and has no owner; the calibration moves under `src` | CATS-7's verifier, the landing | 2, 4 |
| §4.14 item 25: the suite box reads forks at 0.82-0.99 of the reference Mac | the landing's verifier | proof 3 (both machines; a bound a game comes near is read on the Mac, §4.2) |
| §4.14 item 30: assert the versions; `raises=AssertionError` on the mark | the landing's verifier | 1, 2 |
| §4.14 item 21, for SCP-8: SCP's Hard Foundation turn read in wall time (3.24 s) | SCP-7, the closing | 4 (the turn on the meter; SCP-8 passes kind and turn from its driver and reads it) |
| SCP-7's pickler finding (`reducer_override` 38% of a Hard plan's forks; §4.13, SCP-7's row) | SCP-7 | 3 (report SCP's fork before and after) |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2's form: reverse only that step's source change in your worktree, run the test, restore with `git checkout -- <files>`). Paste both runs for: the TypeError test (base against step 1's commit); the versions test; the two gate tests (`--runxfail` at the base, plain at your head); the sleeping-bot and doubled-work meter tests.
2. **The gates on this Mac.** Step 0.1's command at your head (without the two marks), with `-s`: every test passes. A table per game: fork CPU, deep copy, fork per deep copy, the reference reading and the pickle's size at turns 4, 8 and 12, base beside head, with the load average.
3. **The gates on the suite box.** Each gate test of step 3.2, 20 runs, each alone in its own process at the box's low priority, through a copy of `<scratch>/hd/remote_suite.sh` whose run line runs them (as the landing did; at most two processes at once there). Every run passes. Give each game's range of fork per deep copy and of the reference reading, and the box's states as the landing names them. On this Mac, 5 runs of each gate test, all passing.
4. **Coherence.** Every game's fork test passes in full: `python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/cats/test_fork.py tests/ai/clankers/test_fork.py tests/ai/depths/test_fork.py tests/ai/finance/test_fork.py tests/ai/mtg/test_fork.py tests/ai/scp/test_fork.py tests/test_scp_actions.py tests/test_depths_actions.py tests/test_finance_actions.py -m "not slow"`, and step 5's four tests.
5. **The other fork users.** Every `tests/ai/*/test_puzzles.py`, `tests/hearthstone/test_hs7_legal.py::test_the_legal_list_lists_exactly_the_moves_the_rule_takes`, `tests/test_hearthstone_cost.py::test_the_three_paths_agree_on_every_served_card`, `tests/test_pokemon_apply.py`, `tests/test_engine_rng.py`, `tests/test_scp_bot_seams.py` pass; give HS-7's check's reference reading at the base and at your head.
6. **Nothing plays differently.** Step 5.2's JSONs are equal but for `timing`. `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/play` shows the base's outcomes.
7. **The meter.** Step 4's tests pass; one real run, `bench.run(bench.load("cats"), "hard", "random", 20)`, at two loads on this Mac (once at `nice -n 19` as it is, once beside four CPU-bound processes of your own that you stop by their process ids): Hard's `p95_ms` both times, within 10% of each other (the landing's spread inside one machine state is about 4%). The meter's overhead: the run's `cpu_s` with and without calibrations, on that Cats run and on `bench.run(bench.load("scp"), "legacy", "legacy-medium", 12)`.
8. **The calibration reads the same** (step 2.3): the two best readings and their ratio.
9. **The mark is gone.** `git grep -n DEEP_COPY_CLAUSE_WAIVED -- src tests scripts .claude` prints nothing at your head. At the base it prints exactly the lines you remove: `tests/ai/depths/test_fork.py:25` and `:119`, `tests/ai/finance/test_fork.py:23` and `:97`, `tests/time_bounds.py:159`. The docstring sentences: `git grep -n "waiver" -- tests/ai/finance/test_fork.py tests/ai/depths/test_fork.py tests/time_bounds.py` prints nothing at your head (at the base: Depths `:4`, `:6`; Finance `:6`, `:9`; `tests/time_bounds.py:160`, `:164`).
10. **Imports.** `python3 -c "import src.server.main"` exits 0; `tests/ai/core/test_fork.py::test_core_imports_no_server_code`, `tests/ai/core/test_bench.py::test_bench_imports_no_server_code` and `::test_bench_imports_no_game` pass; `tests/ai/core/test_seeds.py::test_core_never_calls_the_global_random` passes (it reads every file in `src/ai/core/`, the new module included).
11. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows nothing the base did not.
12. **suite_diff** (PLAN §2.1) against the wave's base files (below). The only allowed differences: your new test ids, all passed; the two gate tests, `skipped` (junit's expected failure) at the base and `passed` at your head; any id your change flips in a file you do not own, named with its cause (§4.2). A differing id that changes between two runs of one commit is flaky: rerun it twice at the base and twice at your head.

## What must not change, and the recording rule

- What a fork holds: the same objects, values and order as today, with no reference into the original game (`closure_census`, `reachable`); the server cut; `fork_for_seat`'s and `fork_world`'s marks; `state_digest`, `renumber`, `game_ids` and `redeal_pools`, untouched.
- The contract above, for the late units.
- `REFERENCE_CALIBRATION_MS`'s value and the calibration workload; `FORK_LIMIT_MS`; `assert_fork_is_cheap`'s two clauses.
- Every game's play and what the server sends: no recording and no corpus changes. Run the recordings test, the Depths event log and the corpora at your head (proof 6); a difference is a defect to find before you go on. Never record with `--write` and never commit a recording (PLAN §4.2).

## Rules every wave-6 unit follows

- **Base.** `910384974` on `hd-bots` (wave 5 merged with its landing). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded (load about 50 when this brief was written). While building, run only the tests this brief names and the ones you write; a change under `src/ai/core/` or to `tests/time_bounds.py` makes `scripts/ci_quick.sh` escalate to the whole suite, so use pytest on the files above, and run the full suite once, at the end, for suite_diff. Profiles and runs under 10 CPU-minutes run here at `nice -n 19`, one at a time. Proof 3's box runs go through a copy of `<scratch>/hd/remote_suite.sh`, at the box's low priority, leaving everything else on it alone. Start no ladder beyond the runs named here and no long-lived process; stop only processes you started, by their ids. A time bound is read through `tests/time_bounds.py`; one a game comes near is read on the reference machine (§4.2).
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The wave's base files are `<scratch>/hd/base6/base.xml` and `base_direct.txt`, made at `910384974` on the Linux suite box (pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/CORE-4 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, profiles, XML and runs go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's readings and census, filled in again at your head.
- As built:
  - the pickler: what is shared by reference and how it is resolved on load, what is copied, the fallbacks, the guard against another process, and the profile of one fork at turn 8 (Finance) before and after;
  - the calibration module's name and contents, the version check and where it is called;
  - the meter: when it calibrates and why, its overhead, the `timing` keys with an example, and what a driver passes to give its turns.
- Per ported game, both machines: turn-8 fork CPU, deep copy, fork per deep copy (range), reference reading (range), pickle size, before and after; also the core fixture's Hearthstone game and Magic's served pairing (`tests/ai/mtg/test_fork.py:223`, recorded, not gated: MTG-11 gates it after you).
- Every test id added, changed in body, removed or replaced, with the reason; every id your change flips in another unit's file, with the expectation it should now hold.
- What the late units read from this one, in one paragraph: the fork, `tests/time_bounds.py`'s names, the meter's keys and call, the calibration module's name.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include: for SCP-8, FIN-9, DEP-10 and MTG-11, that their drivers' `meter.call(k)` (`src/ai/{scp,finance,depths,mtg}/registry.py`, lines above) must pass `kind` and `turn` for a turn's time; any card or engine closure step 5.1 found writing module state.
