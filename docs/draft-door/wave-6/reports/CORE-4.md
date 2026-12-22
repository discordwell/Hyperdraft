# CORE-4 report: the fork shares card code, the calibration moves under `src`, and the ladder's meter reads the reference machine

Branch `hd-w6/CORE-4`, base `8ea9e5a8192226df999ba28d4fe82279396f83cb` (`910384974`'s code with the wave-6 briefs). Every step of the brief is built, in order. Scratch files named below are under `<scratch>/hd/w6/CORE-4/`.

## First: the moved calibration's readings (step 2.3, proof 8)

The brief asks that the base's calibration and the moved one read within 2% at their best, and that both readings come first here when they do not. On this Mac at `nice -n 10` and load 15-18 (the prompt's rule for any probe), the process never reached a fast core: the best of 600 read 5.9-7.5 ms against the landing's 1.71 ms at nice 0. At that speed the best of 600 is noise, and its sign flips from run to run on the same two workloads (`cal_interleave.py`, `step2_3.cal.txt`):

| Run (interleaved, CPU time in one thread) | Base best | Moved best | Moved / base, bests | Median of per-pair ratios moved / base |
|---|---:|---:|---:|---:|
| 600 pairs | 7.530 ms | 7.869 ms | 1.045 | not taken |
| 600 pairs | 7.423 | 6.231 | 0.840 | not taken |
| 600 pairs | 5.892 | 7.040 | 1.195 | not taken |
| 600 pairs | 7.108 | 7.554 | 1.063 | not taken |
| 2,000 pairs | 5.780 | 6.437 | 1.114 | 0.9997 |
| 2,000 pairs | 7.124 | 6.865 | 0.964 | 0.9926 |
| 2,000 pairs (load 13-19, later) | 6.087 | 7.158 | 1.176 | 0.9864 |
| 2,000 pairs | 5.488 | 6.210 | 1.132 | 0.9952 |
| 2,000 pairs | 5.245 | 5.786 | 1.103 | 0.9915 |

- The bests do not agree within 2% (0.84 to 1.20, both signs), and neither does the base's best with itself across runs (5.24-7.53 ms). The paired median of 2,000 interleaved pairs agrees within 1.4% in all five long runs (0.986-1.000), and the 1st percentile of each side within 0.2-4.1% (the moved one higher in all five: 1.028, 1.005, 1.002, 1.041, 1.026). Whether that last 2% is real cannot be read at this speed: the fast tail is where the slow cores' noise sits.
- Why the workloads are the same: the code is the same, and the pickles differ by 192 bytes of 80 KB (80,612 against 80,420), the module name and file path strings the closures' globals name (`tests.time_bounds` against `src.ai.core.calibration`). The closures read no module global, so nothing else moved.
- Not changed: `REFERENCE_CALIBRATION_MS` stays 1.71 (PLAN §6 ask 14). A best-of reading near 1.71 needs a fast core: nice 0, or the reference Mac idle. The coordinator decides whether that reading is wanted before the late units are cut.

## What a caller sees now

- `fork(game)` copies the same state by another route. At turn 8 every ported game's gate reads 0.27-0.66 of a deep copy of the same game, in every run of the series on both machines (175 runs), and 0.12-3.2 ms of CPU on the reference machine; Magic's served pairing, recorded and not gated, 0.45-0.69 (bests) and 2.98-3.85 ms. Finance's and Depths' gate tests pass with no mark; `DEEP_COPY_CLAUSE_WAIVED` is gone.
- `tests/time_bounds.py` keeps `fork_cost`, `assert_fork_is_cheap`, `FORK_LIMIT_MS`, `ForkCost`, `Meter`, `at_reference`, `cpu_ms`, `calibration` and `REFERENCE_CALIBRATION_MS`, and every reading fails under another cloudpickle or Python, naming the constant and how to read it again. `python -m tests.time_bounds` prints the calibration's best, now with the versions it ran under.
- `bench.run`'s `timing` gives each label's calls at p50 and p95 in ms on the reference machine; with a driver that passes kind and turn (`play_port` does), a seat's whole turn at p50 and p95 and every other decision at p95; and `timing.reference` says whether the running cloudpickle and Python are the constant's.
- No game plays differently: the searching rungs' runs give the base's JSON but for `timing`, and the recordings, the Depths event log and the corpora pass at the head.

## Commits

| Commit | Step |
|---|---|
| `e727ca455` test(time-bounds): the deep-copy waiver expects only the clause's AssertionError | 1 |
| `362c26aaf` feat(ai-core): the time bounds' calibration moves to src/ai/core/calibration.py and checks its versions | 2 |
| `e18839bf2` perf(ai-core): the fork shares card code instead of copying it, and the deep-copy waiver goes | 3 |
| `ab967ebeb` feat(ai-core): bench's meter reads each bot call's CPU time on the reference machine, and a seat's whole turn | 4 |
| `3b4497ecf` test(ai-core): a fork that shares card code still plays exactly as the game it copies | 5 |
| `80fb58b4c` perf(ai-core): a run's meters share one calibration instead of taking one per game | 4, after proof 7 measured the per-game calibration |
| `57fc66ffe` docs(ai-core): the fork's and the meter's comments say what is true | comments only |
| this report | — |

## Files changed (`git diff --numstat 8ea9e5a81..57fc66ffe`)

| File | + | − |
|---|---:|---:|
| `src/ai/core/fork.py` | 172 | 2 |
| `src/ai/core/bench.py` | 123 | 17 |
| `src/ai/core/calibration.py` (new) | 118 | 0 |
| `tests/time_bounds.py` | 16 | 86 |
| `tests/test_time_bounds.py` | 22 | 0 |
| `tests/ai/core/test_bench.py` | 4 | 2 |
| `tests/ai/core/test_bench_meter.py` (new) | 217 | 0 |
| `tests/ai/core/test_fork_sharing.py` (new) | 220 | 0 |
| `tests/ai/finance/test_fork.py` | 3 | 7 |
| `tests/ai/depths/test_fork.py` | 5 | 6 |

## As built

### The pickler (`src/ai/core/fork.py`)

- **Shared by reference.** A function cloudpickle would pickle by value, whose `__globals__` is its own module's dict in `sys.modules` (and whose module is not `__main__` or `__mp_main__`), pickles as `_shared_function(token, key)`. `key` indexes a table of this process, `(code, module globals, number of cells, annotations)`, keyed by `(id(code), id(globals))` under a lock; the table holds both objects, so their ids stay theirs. On load, `_shared_function` makes `types.FunctionType(code, globals, None, None, <fresh empty cells>)` and gives it a copy of the entry's annotations (those of the first function the table met with that code).
- **Copied by value.** The cells' contents, and `__defaults__`, `__kwdefaults__`, `__dict__`, and any `__name__`, `__qualname__`, `__module__`, `__doc__`, `__annotations__` or `__type_params__` that differs from what the new function gets, go in the function's state. The state is set by `_fill_cells` (cells only) or `_fill_function` after the function is memoized, so a cell that holds the function itself, or the game that leads back to it, loads (cloudpickle's two phases). An empty cell travels as `_EmptyCell` and stays empty.
- **Fallbacks.** Any other function goes to cloudpickle's `_dynamic_function_reduce` unchanged: made by `exec` into its own namespace, in `__main__`, in a module no longer in `sys.modules` or reloaded under another dict. A function cloudpickle pickles by reference (importable by its qualified name) still is. A method of a class cloudpickle copies by value follows the same rule as any function: its code and module dict are shared when they are exact, and cloudpickle's class round trip is unchanged.
- **The guard against another process.** Each reference carries `_TOKEN`, 8 bytes from `os.urandom` at import, renewed in a forked child by `os.register_at_fork(after_in_child=...)`. A blob loaded where the token differs raises `pickle.UnpicklingError("this fork was dumped by another process: ...")` before it touches the table.
- **Two lookups moved to C.** The C pickler calls `reducer_override` for every object it does not handle itself (not dicts, lists, tuples, strings or numbers). For a type `_is_attachment` has judged "not an attachment", that is not a class or a function, the override now returns `NotImplemented` from one set lookup (`_PLAIN_TYPES`, filled from `_is_attachment`'s own verdicts). The pickler's dispatch table is one dict built per dump from cloudpickle's `ChainMap` (`dispatch_table.maps`, same precedence), instead of the `ChainMap`, whose `__getitem__` ran in Python and raised two `KeyError`s for every game object. A `<locals>` function goes straight to the shared route: cloudpickle's name lookup always fails on it (pickle refuses a `<locals>` path), after formatting an error message.
- **Unchanged.** `_is_attachment`, `_cut`, `fork`, `fork_for_seat`, `fork_world`, `_dumps` (still the bytes `fork` loads), `redeal_pools`, `game_ids`, `renumber`, `state_digest`, `closure_census`. A pickle with no function names none of the new helpers (`test_a_fork_with_no_function_names_none_of_the_pickler_s_helpers`). Cats' and Clankers' pickle-content tests pass (they pickle with `cloudpickle.dumps`).
- **What the copy now shares.** Card and engine closures in the copy read and write their module's live globals, as the original's do and as two games the server runs at once already do. Step 5.1's test plays Finance, Depths, SCP and Magic with a fork stepped two turns at every fifth decision and finds no difference, so no closure those games run writes module state through it. Two closures that share one cell get one cell each in the copy, as cloudpickle gave them (`nonlocal` is written in four places in `src`, none in a closure a game holds).

**The census of one turn-8 fork** (`census.py`; `census.base.txt`, `census.head.txt`):

| Game at turn 8 | | Functions met | Pickled by value (code objects) | Shared (code objects) | `reducer_override` calls | Pickle | `state.interceptors` alone | The interceptors' share |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Finance, Derivatives against Dark Arbitrage, seed 8 | base | 520 | 416 (114) | 0 | 2,137 | 262 KB | 252 KB | 193 KB |
| | head | 504 | 0 | 416 (114) | 1,233 | 98 KB | 94 KB | 31 KB |
| Depths, Wolfpack against Carrier, seed 8 | base | 346 | 249 (92) | 0 | 1,503 | 176 KB | 172 KB | 110 KB |
| | head | 317 | 0 | 249 (92) | 896 | 75 KB | 72 KB | 18 KB |

"The interceptors' share" is the pickle's size less the pickle of the same game with `state.interceptors` emptied.

**One Finance fork at turn 8, before and after** (`profile_fork.py finance`: medians of 21 paired repetitions, then cProfile over 30 forks):

Base and head back to back at load 6.5 (`profile.finance.base2.txt`, `profile.finance.head2.txt`):

| | Base | Head |
|---|---:|---:|
| Dump, median CPU | 27.16 ms | 7.30 ms |
| Load, median CPU | 14.48 ms | 8.69 ms |
| Deep copy, median CPU | 29.98 ms | 30.43 ms |
| Fork per deep copy, median of pairs | 1.42 | 0.58 |
| Pickle | 262 KB | 98 KB |
| 30 forks under cProfile | 1,429,981 calls, 4.21 s | 444,301 calls, 1.23 s |

The base's largest own times: `_pickle.loads` 0.48 s, `_in_modules`' generator 0.47 s (31,200 calls), `Pickler.dump` 0.46 s, cloudpickle's `_function_setstate` 0.44 s (12,480 calls, one per function), `_function_getstate` 0.19 s, `reducer_override` 64,110 calls (2.00 s with what it calls), `_lookup_module_and_qualname` 16,710 calls, the `ChainMap`'s `__getitem__` 47,670 calls. The head's: `enum.__hash__` 0.38 s, which is the collector's time (Python 3.12 runs a collection at the next Python call after the C unpickler has allocated, and the first one here is an enum key's hash; the base's `random.Random.__init__` 0.32 s is the same thing), `_pickle.loads` 0.23 s, `Pickler.dump` 0.15 s, then `_fill_cells`, `_own_attributes`, `_shared_function`, `reducer_override` (36,990 calls, 0.33 s with what it calls) at 0.04 s each.

### The calibration (`src/ai/core/calibration.py`)

`REFERENCE_CALIBRATION_MS = 1.71` with its docstring; the workload `_Card`, `_effects`, `_graph`, `_GRAPH`, `calibration`; `cpu_ms`; `at_reference`; all unchanged in body. New: `READ_WITH = ("3.1.2", (3, 12))`, `READ_AGAIN` (the command), `running_versions()`, `versions_match()` and `assert_versions()`, which raises `AssertionError("REFERENCE_CALIBRATION_MS (1.71 ms) was read with cloudpickle 3.1.2 and Python 3.12; this runs cloudpickle 3.1.3 and Python 3.12, so it reads no bound until the constant is read again: python -m tests.time_bounds, on the reference machine with nothing else running (PLAN §4.2)")`. `tests/time_bounds.py` calls `assert_versions()` in `at_reference` (a wrapper over the module's), `Meter.part` and `fork_cost`. `bench` reads `versions_match()` into `timing.reference` and never stops a run for it. The suite box runs cloudpickle 3.1.2 and Python 3.12.3 (`box/gates20/r1_cats.log`), so its readings pass the check.

### The meter (`src/ai/core/bench.py`)

- `Meter.call(seat, kind=None, turn=None)` reads the call's CPU time in its thread (`time.thread_time`) and multiplies it by `REFERENCE_CALIBRATION_MS / <the latest calibration's CPU ms>`. The calibration is taken before the call's clock starts, so it is never inside a reading.
- **When it calibrates, and why.** A run's `Timings` (the sink `run` passes) holds one `_Calibration` for its thread, which every meter of the run shares: taken at the run's first bot call, and again before a call once 250 ms of the thread's CPU time has passed since the last (`RECALIBRATE_MS`), or when the thread changes. A meter on any other sink keeps its own. The first build calibrated once per meter, that is once per game; proof 7 measured that at 19-22% of the CPU of an SCP legacy run of short games, so the run shares one now. 250 ms follows a change of the thread's speed within a quarter second of its work.
- **Its overhead** (`meter_proof.py`, `proof7.overhead.txt`, the calibration's own CPU summed against the run's `cpu_s`, two runs each, threads 4-6 times slower than the reference machine): Cats Hard against random-legal, 20 pairs: 73-74 calibrations, 0.742-0.755 s of 24.9-25.1 s, 3.0%; with calibrations replaced by a constant, `cpu_s` 23.7-24.6 s. SCP legacy against legacy-medium, 12 pairs: 4-5 calibrations, 0.039-0.057 s of 1.10-1.19 s, 3.5-4.8%; without, 1.03-1.16 s. On a thread as fast as the reference machine's it is 1.71 ms per 250 ms, 0.7%.
- **`timing`**, for example Cats Hard against random-legal over 10 pairs at the head:

  ```json
  {"labels": {"random": {"calls": 225, "p50_ms": 0.0073, "p95_ms": 0.0246, "turns": 90, "turn_p50_ms": 0.0053,
                         "turn_p95_ms": 0.0131, "other_p95_ms": 0.0278},
              "hard": {"calls": 294, "p50_ms": 0.492, "p95_ms": 33.86, "turns": 90, "turn_p50_ms": 0.074,
                       "turn_p95_ms": 36.46, "other_p95_ms": ...}},
   "reference": {"constant": "REFERENCE_CALIBRATION_MS", "calibration_ms": 1.71,
                 "read_with": {"cloudpickle": "3.1.2", "python": "3.12"},
                 "running": {"cloudpickle": "3.1.2", "python": "3.12"}, "matches": true},
   "cpu_s": ..., "cpu_ms_per_game": ...}
  ```

  `turns`, `turn_p50_ms`, `turn_p95_ms` and `other_p95_ms` appear for a label whose calls carried kind and turn; `other_p95_ms` is `None` when every such call was `main`. Under other versions `reference` also has `note`, and `bar`'s criterion-5 line says the ms are not the reference machine's.
- **What a driver passes for its turns.** `meter.call(seat, decision_kind, turn_number)`: the kind as the port names it (`"main"` is summed into the seat's turn) and the turn in progress. `play_port` passes `decision.kind` and `turn(game)`. The SCP, Finance, Depths and Magic registries' own drivers call `meter.call(k)` and so get calls only, until their units pass both.
- `bar`'s criterion 5 prints `<label> p50 .. ms, p95 .. ms, a whole turn p50 .. ms, p95 .. ms over N turns` when the turns are there; criterion 5 stays "not judged here" in its time half.

## Proofs

Every command ran from the worktree's root with `PYTHONPATH=.` under `nice -n 10` on this Mac, one at a time, unless it says the box. Outputs are in `<scratch>/hd/w6/CORE-4/`.

**1. Each regression test fails at the base and passes at the head.** Base runs reverse only the step's source change in the worktree (`git diff 8ea9e5a81..HEAD -- <files> | git apply -R`), then `git checkout -- <files>`; `git status --short` was empty after each.

- The `TypeError` under the mark (`step1.regression.txt`), `python3 -m pytest -q -p no:cacheprovider "tests/test_time_bounds.py::test_the_waiver_expects_only_the_clauses_assertion_error"`. Base (`tests/time_bounds.py` reversed): `FAILED tests/test_time_bounds.py::test_the_waiver_expects_only_the_clauses_assertion_error[TypeError-1 failed]` / `1 failed, 1 passed in 55.45s` (the scratch gate's own run reported `1 xfailed` where the test wants `1 failed`). Head `e727ca455`: `2 passed in 63.77s`.
- The versions (`step2.regression.txt`), `... "tests/test_time_bounds.py::test_every_reading_fails_under_another_cloudpickle_or_python_naming_the_constant"`. Base (`src/ai/core/calibration.py` and `tests/time_bounds.py` reversed): `Failed: DID NOT RAISE <class 'AssertionError'>` twice, `2 failed in 7.30s`. Head `362c26aaf`: `2 passed in 7.76s`.
- The two gate tests (`proof1.gates.txt`), each file's 15 ms test and gate test, `-s`. Base (`src/ai/core/fork.py` reversed; the marks are gone at the head, so this is the `--runxfail` run): `Finance ... 8: (43.9, 25.67, 1.45, 6.78)`, `Depths ... 8: (27.67, 24.29, 1.31, 4.49)`, `FAILED tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8`, `FAILED tests/ai/depths/test_fork.py::test_the_fork_is_cheap_at_turn_8`, `2 failed, 2 passed in 37.48s`. Head `3b4497ecf`: `Finance ... 8: (16.8, 27.05, 0.56, 2.86)`, `Depths ... 8: (12.38, 21.91, 0.57, 2.39)`, `4 passed in 28.12s`.
- The meter (`proof1.meter.txt`), the sleeping-bot and doubled-work tests. Base (`src/ai/core/bench.py` reversed): `AssertionError: {'calls': 16, 'p50_ms': 150.19268749892944, 'p95_ms': 155.7411042495005}`, `FAILED tests/ai/core/test_bench_meter.py::test_a_bot_that_sleeps_50_ms_a_call_reads_its_cpu_time_not_the_wall_clock`, `1 failed, 1 passed in 8.82s`. The doubled-work test passes at the base too: a wall clock also reads doubled work as about double. Head `3b4497ecf`: `2 passed in 8.79s`.

**2. The gates on this Mac.** Step 0.1's command and proof 4's three action files in one run at `80fb58b4c` (`proof2_4.head.txt`, load 13.2 at the start and 12.0 at the end): `python3 -m pytest -q -p no:cacheprovider -s tests/ai/core tests/test_time_bounds.py tests/ai/cats/test_fork.py tests/ai/clankers/test_fork.py tests/ai/depths/test_fork.py tests/ai/finance/test_fork.py tests/ai/mtg/test_fork.py tests/ai/scp/test_fork.py tests/test_scp_actions.py tests/test_depths_actions.py tests/test_finance_actions.py -m "not slow"` → `244 passed, 1 deselected in 1127.94s (0:18:47)` (the deselected test is `tests/test_finance_actions.py`'s one `slow` test, FIN-7's 66-game property run). The tables are under "Step 0's readings".

**3. The gates in series.** The box: `box/remote_gates.sh` (a copy of `remote_suite.sh` whose run line runs `box/gates_loop.sh`: each of the seven gate tests 20 times, each alone in its own process, two at once, `nice -n 19 ionice -c3`, in a worktree whose sparse set holds `src tests scripts data prompts`) at `e18839bf2` → `140` logs, every one passed (`box/gates20.summary.txt`). This Mac: `mac_gates.sh` (the same seven, 5 rounds, one process at a time) at `57fc66ffe` → 35 of 35 passed (`macgates5.summary.txt`). Ranges under "Per ported game at turn 8".

**4. Coherence.** Proof 4's command ran inside proof 2's run (above): every fork test passes. Step 5's four tests: `python3 -m pytest -q -p no:cacheprovider tests/ai/core/test_fork_sharing.py` → `10 passed in 75.23s` (the slowest, Magic's forked game, 29.4 s).

**5. The other fork users** (`proof5.head.txt`): `python3 -m pytest -q -p no:cacheprovider -s tests/ai/*/test_puzzles.py "tests/hearthstone/test_hs7_legal.py::test_the_legal_list_lists_exactly_the_moves_the_rule_takes" "tests/test_hearthstone_cost.py::test_the_three_paths_agree_on_every_served_card" tests/test_pokemon_apply.py tests/test_engine_rng.py tests/test_scp_bot_seams.py` → `1497 passed, 5 xfailed in 411.88s` (the five are the base's expected failures; suite_diff shows no change in these files). HS-7's check, base (`fork.py` reversed) against head, back to back (`proof5.hs7.txt`): `43.7 s of CPU here, 6.7 s on the reference machine` → `27.1 s of CPU here, 3.9 s on the reference machine`; the Hearthstone cost check 1.3 s both times.

**6. Nothing plays differently.** `same_choices.py` writes `bench.run(bench.load("cats"), "hard", "random", 10)` and `bench.run(bench.load("scp"), "regular", "random", 4, run_seed=101)` but for `timing`, at the head and with `fork.py`, `bench.py` and `calibration.py` reversed (`proof6.choices.txt`): `cmp same_choices.base.json same_choices.head.json` → `identical (125362 bytes)`; Cats Hard won 19 of 20, SCP Regular 6 of 8, both times. `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/play` → `83 passed in 803.79s` (`proof6.recordings.txt`), the base's outcomes; no recording or corpus was written.

**7. The meter.** Its tests: `tests/ai/core/test_bench_meter.py` 8 passed and `tests/ai/core/test_bench.py` 22 passed (in proof 2's run). A real run, `bench.run(bench.load("cats"), "hard", "random", 20)` at `nice -n 19` (`meter_proof.py`, `proof7.loads.txt`, `proof7.overhead.txt`), with the run-shared calibration:

| Run | The run's `cpu_s` (its thread's speed) | Hard `p95_ms` | Hard `turn_p95_ms` |
|---|---:|---:|---:|
| as the machine was, load 13.4 | 17.3 s | 31.02 | 32.62 |
| beside two CPU-bound processes of this agent's, stopped by pid (70818, 70819) | 5.45 s | 31.61 | 31.57 |
| overhead run 1, load 12.2 | 24.9 s | 31.21 | 32.56 |
| overhead run 2, load 12.4 | 25.1 s | 33.57 | 36.50 |

The two loads read within 1.9% while the thread's speed differed 3.2 times; the four runs span 31.0-33.6 ms (8%) over a 4.6-fold speed range. The same runs' raw CPU here, with calibrations replaced by a constant, read Hard's p95 at 175.4 and 181.6 ms. The overhead is under "The meter" above.

**8. The calibration reads the same.** The first section of this report.

**9. The mark is gone** (`proof9.txt`). `git grep -n DEEP_COPY_CLAUSE_WAIVED -- src tests scripts .claude` at the head prints nothing (exit 1); at the base it prints exactly `tests/ai/depths/test_fork.py:25`, `:119`, `tests/ai/finance/test_fork.py:23`, `:97`, `tests/time_bounds.py:159`, and nothing else in `.claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. `git grep -n "waiver" -- tests/ai/finance/test_fork.py tests/ai/depths/test_fork.py tests/time_bounds.py` prints nothing at the head; at the base, Depths `:4`, `:6`, Finance `:6`, `:9`, `tests/time_bounds.py:160`, `:164`.

**10. Imports** (`proof10.txt`): `python3 -c "import src.server.main"` → exit 0; `tests/ai/core/test_fork.py::test_core_imports_no_server_code`, `tests/ai/core/test_bench.py::test_bench_imports_no_server_code`, `::test_bench_imports_no_game`, `tests/ai/core/test_seeds.py::test_core_never_calls_the_global_random` → `4 passed in 7.79s`.

**11. No new lint** (`proof11.txt`): `ruff check --select F --output-format concise` on the ten edited and new files at the head → `All checks passed!`; on the seven that exist at the base (from `git show`) → `All checks passed!`.

**12. suite_diff.** The command as the prompt gives it could not run as is: the box's repository now hands a new worktree, and its `after` worktree, a YARD-only sparse checkout (CORE-5's notes: `No files were found in testpaths`). This unit ran `box/remote_suite_core4.sh`, a copy of `remote_suite.sh` that differs in one line, which sets the worktree's sparse set to a unit worktree's (`src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude`), with the label `CORE-4-after`; the run itself is `run_suite.py` from `<scratch>/hd/base6`, as the base's. A first run at `80fb58b4c` with the whole checkout (`suite_diff.1.txt`, `253 failed`) differed from the base in 8 ids beside this unit's: 7 that the art moves, since with the card art and the YARD catalogs present Depths' and Minecraft's recordings and Depths' three corpus walks send an `image_url` the base's run did not (`.state.hand[0].image_url: NoneType != str`) and `tests/test_pinned_art.py`'s two tests pass; and the auto-repair test below. So the base's checkout held what a unit's worktree holds, and the second run's does too.

At `57fc66ffe` (`after.head`; files `after.xml`, `after_direct.txt`, `after.pytest.log`): `250 failed, 19915 passed, 223 skipped, 154 xfailed, 50 warnings in 2482.38s (0:41:22)`. `python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/CORE-4/after.xml --direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/CORE-4/after_direct.txt` → `20522 base ids, 20542 after, 23 differences` (`suite_diff.txt`), exit 1:

- 20 `NEW ... passed`: this unit's tests, listed above.
- `CHANGED tests.ai.depths.test_fork::test_the_fork_is_cheap_at_turn_8: skipped -> passed` and the same for Finance: the marks removed.
- `CHANGED tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure`: not this unit's. It runs `python3 -m pytest` through whatever `python3` the PATH gives (`/usr/bin/python3` on the box), not the suite's interpreter. Rerun on the box twice at the base and twice at the head, each commit in a worktree made as the suite's (`box/remote_ids.sh`, `suite_rerun_auto_repair.txt`): failed all four times (`assert False is True`, `1 failed in 4.50s` at `8ea9e5a81`), so the box's environment moved since the base's run; on this Mac it passes twice at the head (`1 passed in 147.17s`, `1 passed in 61.64s`).
- The 17 direct-run files exit as at the base.
- The 250 failures are the base's 249, less none, plus the auto-repair test.

## Step 0's readings and census, at the base and at the head

This Mac, one run each: the base at load 20-35 (`step0_1.base.txt`, step 0.1's command at `8ea9e5a81`), the head at load 11-15 (`proof2_4.head.txt`, proof 2's run at `80fb58b4c`). Each cell is fork CPU / deep-copy CPU (best of the repetitions, ms here), fork per deep copy (the median of the paired ratios), the fork on the reference machine (ms), and the fork's pickle (`pickle_sizes.py`, `pickle_sizes.base.txt` and `.head.txt`). Cats is read at rounds 2, 4 and 8.

| Game | Turn | Base | Head |
|---|---|---|---|
| Cats | 2 / 4 / 8 | 1.01/1.57, 0.66, 0.17; 1.16/1.98, 0.76, 0.19; 0.96/1.99, 0.68, 0.18; 6 KB each | 0.71/1.62, 0.48, 0.14; 0.70/1.26, 0.56, 0.16; 0.63/1.29, 0.53, 0.12; 6 KB each |
| Clankers | 4 / 8 / 12 | 1.27/2.78, 0.51, 0.22; 1.49/2.79, 0.59, 0.27; 1.47/2.86, 0.55, 0.22; 12 KB each | 1.23/3.03, 0.45, 0.28; 1.40/2.84, 0.48, 0.25; 1.23/2.63, 0.59, 0.28; 12 KB each |
| Depths | 4 / 8 / 12 | 32.0/29.1, 1.18, 4.84, 169 KB; 36.2/25.7, **1.65**, 4.86, 176 KB; 39.8/23.2, 1.58, 5.18, 183 KB | 12.4/22.2, 0.57, 2.26, 68 KB; 14.8/21.7, **0.62**, 2.28, 75 KB; 15.7/22.3, 0.79, 2.99, 83 KB |
| Finance | 4 / 8 / 12 | 45.4/29.9, 1.53, 6.66, 257 KB; 50.2/30.1, **1.65**, 7.53, 262 KB; 57.4/31.9, 1.47, 7.22, 270 KB | 14.7/25.3, 0.70, 3.09, 91 KB; 14.9/31.8, **0.50**, 2.62, 98 KB; 17.5/25.7, 0.62, 3.15, 106 KB |
| Magic, the core fixture's decks | 4 / 8 / 12 | 30.4/34.0, 0.94, 3.98, 140 KB; 22.8/37.1, 0.89, 4.34, 147 KB; 24.3/33.7, 0.76, 4.21, 151 KB | 13.4/30.9, 0.40, 2.08, 82 KB; 15.5/31.5, 0.61, 2.88, 89 KB; 14.1/30.6, 0.42, 2.34, 94 KB |
| Magic, a served pairing (recorded, not gated) | 4 / 8 / 12 | 63.1/42.5, 8.91, 245 KB; 61.7/45.1, 7.45, 245 KB; 63.1/48.4, 7.99, 249 KB | 21.1/41.9, 3.79, 113 KB; 18.4/32.0, 3.39, 113 KB; 20.5/36.5, 3.86, 117 KB |
| SCP (`tests/ai/scp`) | 4 / 8 / 12 | 26.3/27.3, 1.06, 4.22, 85 KB; 24.1/27.3, 0.95, 3.63, 90 KB; 29.9/26.7, 1.27, 4.06, 96 KB | 9.5/21.2, 0.46, 1.66, 60 KB; 10.6/18.7, 0.43, 1.79, 65 KB; 8.5/24.7, 0.38, 1.64, 70 KB |
| SCP (`test_scp_actions`) | 4 / 8 / 12 | 24.6/21.0, 1.24, 3.25, 85 KB; 23.7/22.5, **1.08 (failed)**, 3.64, 90 KB; 26.6/26.3, 0.95, 3.60, 95 KB | 10.9/23.5, 0.46, 1.80, 60 KB; 11.2/21.0, 0.39, 1.79, 65 KB; 12.3/27.7, 0.44, 1.83, 69 KB |
| The core fixture's Magic game (`fixture_fork.py`, 15 repetitions) | 8 | 17.3/28.3, 0.75, 4.21, 149 KB | 12.2/27.2, 0.39, 2.21, 92 KB |
| The core fixture's Hearthstone game (the same) | 8 | 25.0/19.0, **1.36**, 4.63, 150 KB | 11.1/18.7, 0.52, 1.97, 71 KB |

At the base on this Mac, step 0.1's command gave `1 failed, 149 passed, 2 xfailed`: the failure was `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` at 1.08 of a deep copy, a base failure under this load that the box does not show (the landing read it at 0.53-0.67 there). The Hearthstone fixture, which no test gates, was 1.36 times a deep copy. The machine was faster for the head's run in Cats' and Clankers' deep copies and slower in Finance's, which is why the ratios, not the times, compare.

**Per ported game at turn 8, both machines.** After: this unit's series at the head's pickler, the suite box 20 runs each (`box/gates20.summary.txt`, at `e18839bf2`, whose pickler is the head's), this Mac 5 runs each (`macgates5.summary.txt`, at `57fc66ffe`), each run alone in its own process. Before: the landing's box series at `8cf2463e1` (20-21 runs, "Alone", whose fork is the base's) and §4.13's FIN-7 and DEP-8 readings for Finance; on this Mac, step 0's run and §4.13's.

| Game | Box before: fork / deep copy, reference ms | Box after: fork CPU, deep copy, fork / deep copy, reference ms | Mac before: fork / deep copy, reference ms | Mac after: fork CPU, deep copy, fork / deep copy, reference ms | Pickle, before and after |
|---|---|---|---|---|---|
| Cats | 0.42-0.54, 0.17-0.20 | 0.38-0.40, 0.86-0.92, 0.37-0.46, 0.14-0.16 | 0.68, 0.18 | 0.66-0.78, 1.22-1.36, 0.53-0.66, 0.12-0.22 | 6 KB, 6 KB |
| Clankers | 0.38-0.48, 0.23-0.26 | 0.52-0.56, 1.37-1.55, 0.36-0.41, 0.20-0.22 | 0.59, 0.27 | 0.82-1.07, 1.92-2.76, 0.27-0.53, 0.17-0.25 | 12 KB, 12 KB |
| Depths | 1.09-1.23 (1.24-1.28 in §4.13), 4.11-4.57 | 4.51-4.96, 9.41-10.26, 0.45-0.57, 1.65-2.05 | 1.18-1.24 (§4.13), 1.65 (step 0); 4.54-4.86 | 9.94-13.51, 17.58-23.27, 0.50-0.60, 1.88-2.42 | 176 KB, 75 KB |
| Finance | 1.29-1.33, 6.18-6.45 (§4.13) | 6.23-6.51, 12.30-12.85, 0.47-0.58, 2.34-2.76 | 1.21-1.27 (§4.13), 1.65 (step 0); 6.61-7.53 | 13.50-18.63, 24.76-33.56, 0.50-0.66, 2.59-3.17 | 262 KB, 98 KB |
| Magic, the core fixture's decks | 0.61-0.65, 3.62-3.66 | 5.23-6.31, 13.65-14.33, 0.43-0.47, 1.95-2.31 | 0.89, 4.34 | 11.36-14.84, 26.49-37.98, 0.41-0.47, 2.21-2.55 | 147 KB, 89 KB |
| Magic, a served pairing (recorded) | not read | 7.32-8.42, 15.56-16.53, 0.45-0.53 (bests), 2.98-3.56 | 1.37 (bests), 7.45 | 16.79-22.88, 31.59-37.14, 0.51-0.69 (bests), 3.56-3.85 | 245 KB, 113 KB |
| SCP (`tests/ai/scp`) | 0.49-0.55, 2.21-2.40 | 3.65-3.95, 10.13-10.78, 0.34-0.47, 1.37-1.79 | 0.95, 3.63 | 7.38-10.42, 18.44-23.96, 0.39-0.63, 1.57-2.36 | 90 KB, 65 KB |
| SCP (`test_scp_actions`) | 0.53-0.67, 2.26-2.67 | 3.49-3.99, 9.81-10.59, 0.35-0.47, 1.33-1.69 | 1.08 (failed), 3.64 | 7.55-10.19, 16.68-23.08, 0.38-0.54, 1.70-2.04 | 90 KB, 65 KB |

Every after run passed: 140 of 140 on the box, 35 of 35 on this Mac. The highest fork per deep copy in any run is 0.66 (Cats and Finance on this Mac); the highest reference reading of a gate is 3.17 ms (Finance on this Mac) against 15. The box's state through its series: 3.6-4.1 GHz at each test's start, load 2.9-4.5, a speed (CPU ms there per reference ms) of 2.1-3.1, the landing's "4 GHz, sibling idle" state; it never entered its 900 MHz state while these ran, so the series does not show that state. This Mac's speed through its series was 3.0-6.5 (nice 10 at load 8-16). As in the landing, the box reads the reference machine lower than this Mac (Finance 2.34-2.76 against 2.59-3.17), and no gate is near its bound on either.

**SCP-7's pickler finding** (`reducer_override` 38% of a Hard plan's fork time): the override ran two more Python calls for every object it was asked about, and the `ChainMap` miss after it two caught `KeyError`s. It now returns from one set lookup for every game object and never reaches the `ChainMap`; a Finance fork asks it 1,233 times where it asked 2,137 (the census above). SCP's forks read 0.34-0.47 of a deep copy on the box at the head against 0.49-0.55 before, and 1.33-1.79 ms of reference CPU against 2.21-2.67.

## Tests added, changed in body, removed

Added (20 test ids, all passing at the head on both machines):

- `tests/test_time_bounds.py::test_every_reading_fails_under_another_cloudpickle_or_python_naming_the_constant[cloudpickle 3.1.3]` and `[Python 3.13]`: regression test, §4.14 item 30 (step 2).
- `tests/ai/core/test_bench_meter.py` (step 4): `test_a_bot_that_sleeps_50_ms_a_call_reads_its_cpu_time_not_the_wall_clock` (regression test, §4.14 item 24), `test_a_bot_that_does_its_work_twice_reads_about_twice_the_ms`, `test_one_run_reads_the_same_at_two_speeds_of_the_thread`, `test_a_whole_turn_is_the_seats_main_calls_of_that_turn_summed` (Duel through `play_port`), `test_a_driver_that_gives_no_kind_or_turn_gets_calls_only_and_the_bar_prints_turns_when_given`, `test_a_run_under_another_cloudpickle_finishes_and_says_its_ms_are_not_the_reference_machines`, `test_the_meter_calibrates_at_its_first_call_and_again_once_its_interval_of_cpu_has_passed`, `test_a_run_of_short_games_calibrates_once_not_once_a_game`.
- `tests/ai/core/test_fork_sharing.py` (step 5): `test_a_game_forked_and_stepped_along_the_way_ends_as_one_never_forked[finance]`, `[depths]`, `[scp]`, `[mtg]` (5.1); `test_a_shared_function_keeps_its_code_and_module_and_copies_what_it_holds`; `test_a_fork_with_no_function_names_none_of_the_pickler_s_helpers`; `test_a_blob_dumped_in_another_process_fails_to_load_and_says_why` (5.3); `test_a_blob_dumped_before_the_process_token_changed_fails_to_load`; `test_a_function_made_by_exec_forks_by_value_and_the_copy_stays_coherent[mtg]`, `[hearthstone]` (5.4, on the core fixture's games).

Changed in body:

- `tests/ai/core/test_bench.py::test_clocks_jumping_an_hour_per_call_change_no_game`: it also makes `time.thread_time` jump an hour per read, and its last line, which checked that the meter read `perf_counter` (`p50_ms == 3_600_000`), now checks that it read the thread clock: a call and the calibration before it each read one hour, so the call reads `REFERENCE_CALIBRATION_MS` (1.71 ms). Its first assertion, no game changes, is as it was.
- `tests/ai/finance/test_fork.py::test_the_fork_is_cheap_at_turn_8` and `tests/ai/depths/test_fork.py::test_the_fork_is_cheap_at_turn_8`: the mark `@DEEP_COPY_CLAUSE_WAIVED` and its import are gone, and the module docstrings' sentences that stated the waiver are rewritten; the bodies are as they were. Each goes from expected failure (junit `skipped`) to passed.

Added and removed inside the unit: `tests/test_time_bounds.py::test_the_waiver_expects_only_the_clauses_assertion_error[TypeError-1 failed]` and `[AssertionError-1 xfailed]` (step 1's regression test of the mark), deleted in step 3 with the mark, as the brief says. No test file is deleted.

Flipped in another unit's file: none in the suite box's run. On this Mac, `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` failed at the base under load (1.08 of a deep copy) and passes at the head (0.38-0.54 in six runs); on the box it passes at both.

## What the late units read from this one

`fork(game)` (and `fork_for_seat`, `fork_world`, `_dumps`) keep their signatures and meanings, and at turn 8 cost 0.27-0.66 of a deep copy and 0.12-3.2 ms of reference CPU in every ported game's gate (Magic's served pairing 0.45-0.69 and up to 3.85 ms); a blob loads only in the process that dumped it. A game's fork test reads it with `tests.time_bounds.fork_cost(game, n=7)` and `assert_fork_is_cheap(cost)`, with `FORK_LIMIT_MS = 15.0`, and no waiver exists. A long check reads in parts with `tests.time_bounds.Meter` (`part()`, `cpu_ms`, `reference_ms`). The calibration module is `src.ai.core.calibration` (`REFERENCE_CALIBRATION_MS`, `READ_WITH`, `assert_versions`, `versions_match`, `calibration`, `cpu_ms`, `at_reference`); `src.ai.core.__init__` exports nothing new. `bench.Meter(labels, sink).call(seat, kind=None, turn=None)`: a driver that passes the decision's kind and the turn in progress gets `timing.labels.<label>.turns`, `turn_p50_ms`, `turn_p95_ms` and `other_p95_ms` beside `calls`, `p50_ms` and `p95_ms`, all in ms of CPU on the reference machine, and `timing.reference.matches`.

## Not done

- **Proof 8's 2% on the bests** is not met as read: at the prompt's `nice -n 10` this Mac gave the probe no fast core, and the best of 600 or 2,000 read 5.2-7.5 ms, with run-to-run noise of ±20% on one workload. Both readings are first in this report, as the brief asks; the paired medians agree within 1.4%. The coordinator decides whether a fast-core reading (nice 0, or the Mac idle) is wanted before the late units are cut.
- **Proof 7's second load** ran beside two CPU-bound processes, not four: the run's rule allows at most two workers on this Mac. The two runs' threads still ran 3.2 times apart.
- **suite_diff** ran through a copy of `remote_suite.sh` that sets its worktree's sparse set, with its own label, not the exact command: the box's worktrees are YARD-only now (proof 12). Its one difference outside this unit, `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`, fails at the base too on the box today.
- **The "before" columns on the box** are the landing's and §4.13's series at the base's fork code (`8cf2463e1`, `6339a2bc1`), not a series run by this unit.
- Left out by design (step 3.5): `CardDefinition`s are not shared by reference; no game needed it to meet the bar.

## Breaks for other units

- SCP-8, FIN-9, DEP-10, MTG-11: the registries' drivers call `meter.call(k)` with the seat only (`src/ai/scp/registry.py:153`, `:208`, `:226`; `src/ai/finance/registry.py:156`, `:217`; `src/ai/depths/registry.py:162`, `:212`; `src/ai/mtg/registry.py:191`, `:233`), so their runs give per-call times and no turn. Each passes the decision's kind and the turn in progress, `meter.call(k, kind, turn)`, to read criterion 5's whole turn from `timing.labels.<label>.turn_p95_ms`.
- No card or engine closure was found writing module state through the shared globals (step 5.1, four games).
- The coordinator: the suite box's repository hands a new worktree a YARD-only sparse checkout, so `remote_suite.sh` with a new label collects no test, and its `after` worktree is the same (CORE-5's notes). This unit ran it through a copy whose worktree holds the folders a unit's worktree holds (proof 12).
