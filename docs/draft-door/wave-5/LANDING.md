# Wave 5's landing

## Time bounds

Written 2026-12-15 by the seat that built the coordinator's D1 (time bounds) and D2 (slow tests), on `hd-w5-all`.
Scratch files are under `<scratch>/hd/w5/_land/`, with the notes in `bounds.notes.md`.

**What is true now.** Every time bound in the plan and the briefs is a bound on the reference machine: the
owner's Mac (an Apple M4 Max) with nothing else running (PLAN §4.2). `tests/time_bounds.py` reads a bound on any
machine and at any load. Each repetition times a fixed calibration workload and then the work, both in CPU time in
the same thread. The reading is the median of the repetitions' work/calibration ratios, times the calibration's
cost on the reference machine, `REFERENCE_CALIBRATION_MS = 1.71`. Work too long to repeat (HS-7's legal-list
check) is read in parts, each converted with a calibration taken right before it. Every fork-cost test reads its
bound this way: Cats, Clankers, Depths, Magic, SCP's two, and `assert_fork_is_cheap`, which FIN-7 also calls.
HS-7's legal-list test and the Hearthstone cost check read their 30 s this way too. No bound's number changed:
15 ms of CPU for a fork at turn 8, no slower than a deep copy, and 30 s for each Hearthstone check, all on the
reference machine. A test that takes over five
minutes on the suite box is marked `slow`. `ci_quick.sh` deselects it, and the whole suite runs it. The whole
suite at `f99a3f5d2` fails exactly the base's 249 tests (section 5).

### 1. The fault, reproduced before any change

Suite box, head `d6369cc12`, each test alone in its own process, rounds interleaved (`box/repro_head.txt`, 10
rounds at load 8.3-10.4; `box/repro_head_partial.txt`, 5 more at load 6.6-9). Fork readings are the turn-8 CPU
time, best of 7.

| Test | Bound | 10 rounds at load 8-10 | 5 rounds at load 7-9 |
|---|---|---|---|
| Depths `test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` | 15 ms CPU | 23.04-24.03 ms (deep copy 18.70-19.75): 10 failed | 1 passed (12.39 ms, deep copy 10.02), 4 failed |
| Magic `test_a_fork_of_the_core_fixture_at_turn_8_costs_at_most_15_ms_of_cpu` | 15 ms CPU | 19.56-20.42 ms: 10 failed | 2 passed (10.61, 10.66 ms), 3 failed |
| SCP `tests/ai/scp/test_fork.py` turn-8 test | 15 ms CPU, no slower than a deep copy | 12.74-13.35 ms (deep copy 19.91-21.01): 10 passed | 5 passed, 6.90-13.19 ms |
| SCP `test_scp_actions.py::test_fork_is_independent_and_cheap` | the same | 10.89-13.05 ms: 10 passed | 5 passed, 6.72-12.34 ms |
| HS-7 `test_the_legal_list_lists_exactly_the_moves_the_rule_takes` | 30 s wall | 28.10-28.50 s wall, 30.11-30.64 s user: 10 passed | 4 passed, 21.20-27.60 s |

**The theory written before the runs, and where it was wrong** (the notes file holds it as written).

- Right: the two speeds are hyperthreading, not clock. The box is an i7-7700 (4 cores, 8 threads, siblings 0/4,
  1/5, 2/6, 3/7). Other jobs (`node`, nice 19) keep 5-7 threads busy, and a test thread whose sibling runs one of
  them gets about half the core. Every core read 3.9-4.0 GHz then, so clock could not explain 1.9 times.
- Right: CPU time carries the slowdown. HS-7's wall time equals its user time (28.97 s against 28.70 s), so no
  time was lost waiting, and its CPU time still moved 21 to 30 s.
- Wrong: there are not two speeds but at least three. From about 10:45 box time all eight cores ran at 900 MHz
  (`/proc/cpuinfo`, `scaling_cur_freq`) at load 3-10, with the package at 35 °C, about 8 W, no throttle count,
  `scaling_max_freq` 4.2 GHz and `balance_performance`. The cause is not known. A test's CPU time is then 16-31
  times its reading on the reference machine, against about 2.7 (sibling idle) and 4-6 (sibling busy) at 4 GHz.
  HS-7's check took 52-112 s of CPU time in that state (section 3), where its old test allowed 30 s of wall time.
- Wrong: the kind of calibration matters. At 900 MHz a deep-copy calibration read the forks 7-14% low against its
  own 4 GHz reading; a cloudpickle round trip of objects and closures, which is what a fork is, stayed within 3%
  (`box/box_thr_gcon.json` against `box/box_nat_gcon.json`, median ratios). The helper uses the cloudpickle one.
- Wrong: "best of several" is not a usable reading when the clock changes inside one reading. The best fork over
  the best calibration spread 25-54% across windows of 7 in the 900 MHz state, and the best per-repetition ratio
  read 11% low with a 10% spread at 4 GHz. The median of the per-repetition ratios spread 2-4% in both.
- Wrong: the calibration's own cost depended on the process. With the collector on, a process holding 300,000
  objects runs collections at other times than a small one. The calibration now pauses the collector while it runs
  and builds a graph without cycles, so it leaves nothing to collect (`test_time_bounds.py` checks both).
- Not foreseen: the reference Mac has slow moments of its own. From 03:13 local time, under other work, its threads
  read the calibration at 6-20 ms where its fast moments read 1.71-1.90 ms, whatever the thread's QoS class. Only
  the best of many short runs reads the fast cores.

### 2. The helper and the reference constant

`tests/time_bounds.py`:

- `calibration()`: a cloudpickle round trip of 400 small card-like objects, their lists and 60 pairs of closures
  (an 80 KB pickle), with the collector paused. It touches no game code; changing it, or the pinned cloudpickle
  (3.1.2) or Python (3.12), changes the constant.
- `fork_cost(game)` and `assert_fork_is_cheap(cost)`: 7 repetitions, each timing a calibration, a fork and a deep
  copy of the same game. `ForkCost` holds the fork's and the deep copy's best CPU times here, the fork's cost per
  deep copy (median of the repetitions' ratios) and the fork's CPU time on the reference machine.
- `Meter`: a long check in parts, each converted with a calibration taken right before it.
- `python -m tests.time_bounds` prints the best of 2,000 calibrations on the machine it runs on.

Left as they are, with their margins on the box: the redeal medians (`tests/ai/mtg/test_redeal.py` under 50 ms,
`tests/ai/scp/test_redeal.py` under 15 ms) and Clankers' core clone medians (`tests/test_clankers_core.py`, under
15 ms three times), whose whole tests took 0.1-0.7 s; and the server tests' 1 s answers
(`tests/server/test_mode_loop.py`, `tests/test_finance_human_prompts.py`), which check that a move does not hang for
30 s rather than what it costs.

**The constant, 1.71 ms.** Measured on this Mac on 2026-12-15 while it ran other work, all at nice 0: the best of
600 interleaved runs read 1.709 ms at load 33.9 (`newold.py`). 1,500 runs between forks read 1.72-1.77 at best
(`box/mac_cal2_c.json`), and `python -m tests.time_bounds` read 1.744 and 1.740 ms at load 148-180. The old
deep-copy calibration in the same 600-run interleave read 4.449 ms against its best of the day, 4.407 ms at load 20,
so that run sat on a fast core. The best fast-core readings stayed between 1.71 and 1.75 ms from load 20 to 180,
so the constant is taken as the idle one. If an idle Mac reads lower, every reading here is higher by the same
factor, so this constant reads no bound looser than the idle Mac would.

**Where the code took another shape than D1's wording, and why.**

- The reading is the median of per-repetition ratios, not the best of the repetitions (see "Wrong" above).
- `assert_fork_is_cheap`'s first clause, no slower than a deep copy, keeps its meaning but is read in CPU time,
  as the median of the repetitions' fork/deep-copy ratios. Best wall times counted preemption: on this Mac at load
  21 an SCP fork read 105 ms of wall time against 27 ms of CPU and a deep copy's 81, and failed.
- Magic's fixture test now calls `assert_fork_is_cheap`, so it also asserts the first clause, which it meets (0.70
  of a deep copy). It is renamed `test_a_fork_of_the_core_fixture_at_turn_8_is_cheap`. Cats and Clankers call it
  too (0.4-0.5 of a deep copy). Depths still asserts only the 15 ms clause: its fork is 1.1-1.3 times a deep copy,
  and the strict expected failure D3 names is the D3 seat's.

**How close a reading is to the reference machine.** Turn-8 readings on the reference machine, in ms (HS-7 in s).
The Mac ran the tests at `8cf2463e1`: once at nice 0, then once at nice 10 under load 34-64. The box columns come from
the proof runs below (`alone_ref224.txt` and `plants_ref224_r1.txt`, read at the provisional constant 2.24 and scaled
by 1.71/2.24; `alone20_final.txt` at 1.71). A run's state is its CPU time per reference ms: 3.6-7 at 4 GHz, 15-23
at 900 MHz, with 1.71 as the constant.

| Test | This Mac | Suite box at 4 GHz | Suite box at 900 MHz | Box against the Mac |
|---|---|---|---|---|
| Depths | 4.71, 4.63 | 4.37-4.75 | 4.18-4.48 | -11% to +3% |
| Magic fixture | 4.23, 4.04 | 3.66-3.98 | 3.58-3.63 | -15% to -1% |
| SCP (`tests/ai/scp`) | 3.26, 3.02 | 2.25-2.35 | 2.24-2.38 | -31% to -21% |
| SCP (`test_scp_actions`) | 3.41, 3.00 | 2.49-2.54 | 2.26-2.47 | -34% to -15% |
| Cats (round 8) | 0.174 | 0.18-0.20 | 0.17-0.18 | -2% to +15% |
| Clankers | 0.268 | 0.25-0.26 | 0.24-0.25 | -10% to -3% |
| HS-7 (s) | 6.0 | 4.96-5.42 | 4.30-4.43 | -28% to -10% |

Inside one state on one machine, a reading repeats within about 4%; between the box's states it moves by up to
18% (HS-7). Between the machines the box reads lower than the Mac, by up to a third for SCP's forks. So a cost the
Mac reads at the bound reads up to a third under it on the box: the box's verdict near a bound is not the reference
machine's. Every fork here is at most a third of its 15 ms, and HS-7's check at most a fifth of its 30 s, on either
machine, so no verdict in this suite depends on that gap. A bound that a game approaches is read on the reference
machine.

### 3. Proofs on the suite box

All at `8cf2463e1`, whose `fork_cost` and `Meter` are the head's (`0abd64825` removed only an unused function,
and `f99a3f5d2` moved the Hearthstone cost check onto `Meter`). Each test ran in its own process at `nice -n 19
ionice -c3`, beside other people's jobs (load 1-55) and beside the suite run. A run's speed is its CPU time per
reference ms. It was 2.7-5.9 at 4 GHz, about 11 at 900 MHz with an idle sibling, and 16-31 at 900 MHz with a busy
one, so the readings below span a twelvefold range of the thread's speed.

**Alone, 20 runs each** (`box/alone20_final.txt`, `box/alone10_final_b.txt`; two checkouts run side by side). All
144 runs passed. Readings on the reference machine:

| Test | Passed | Reading | Speed |
|---|---|---|---|
| Depths turn 8 | 21 of 21 | 4.11-4.51 ms (fork/deep copy 1.09-1.23, not asserted) | 4.4-22.9 |
| Magic fixture turn 8 | 21 of 21 | 3.62-3.66 ms, fork/deep copy 0.61-0.65 | 12.8-27.4 |
| SCP (`tests/ai/scp`) turn 8 | 21 of 21 | 2.21-2.40 ms, 0.49-0.55 | 4.6-26.4 |
| SCP (`test_scp_actions`) turn 8 | 21 of 21 | 2.26-2.67 ms, 0.53-0.67 | 3.7-21.5 |
| Cats round 8 | 20 of 20 | 0.17-0.20 ms, 0.42-0.54 | 4.3-31.5 |
| Clankers turn 8 | 20 of 20 | 0.23-0.26 ms, 0.38-0.48 | 4.4-22.4 |
| HS-7's legal list | 20 of 20 | 4.2-5.7 s | 5.4-26.6 |

HS-7's check took 26.7-111.9 s of CPU time on the box in those runs. Its old 30 s of wall time would have failed
19 of the 20. Before the constant was final, 48 more runs at `8508d9d94` (constant 2.24) all passed
(`box/alone_ref224.txt`).

**Plants** (`box/plant_patch.py`, applied to scratch checkouts on the box; `box/plants_final_free.txt`,
`box/plants_final_pinned.txt`, `box/hs7plants_*.txt`). `twice` makes a fork do its round trip twice: real work,
about double. `pad:k` pads each fork's CPU time to k times its own, within the same call, so it is exactly k
times in whatever state the thread is in. Two rounds ran free, and one ran with the test pinned to CPU 3 while a
spinner of ours held its sibling, CPU 7. "Against none" is the reading over the same round's unplanted reading.

| Plant | Depths | Magic | SCP | SCP actions | Cats | Clankers |
|---|---|---|---|---|---|---|
| none | 4.30-4.41, passed 3 | 3.58-3.80, passed 3 | 2.21-2.33, passed 3 | 2.41-2.56, passed 3 | 0.17-0.18, passed 3 | 0.24-0.25, passed 3 |
| twice, against none | 1.98-2.06x, passed 3 | 1.96-2.03x, failed 3 | 1.95-2.18x, failed 3 | 1.77-1.88x, failed 3 | 1.91-1.99x, passed 3 | 2.02-2.04x, passed 3 |
| pad:1.3, against none | 1.28-1.36x, passed 3 | 1.24-1.34x, passed 3 | 1.20-1.36x, passed 3 | 1.25-1.32x, passed 3 | 1.32-1.36x, passed 3 | 1.28-1.38x, passed 3 |
| past 15 ms (pad) | pad:4.5, 18.97-19.48, failed 3 | pad:5, 17.98-18.72, failed 3 | pad:8.5, 19.36-19.76, failed 3 | pad:8.5, 20.20-20.81, failed 3 | pad:200, 34.22-36.71, failed 3 | pad:100, 23.79-24.51, failed 3 |

- **A doubled fork.** Where a doubled fork breaks a bound, it fails: SCP's two tests and Magic fail the first
  clause, at fork/deep copy 1.02-1.28. Depths, Cats and Clankers pass it, because a doubled fork there is still
  within the bound on the reference machine: 8.6-8.9 ms, 0.34-0.36 ms and 0.48-0.51 ms against 15. Depths asserts
  no first clause, which is D3's. D1 asked that a doubled fork fail every one of them. That cannot hold without
  lowering the bound, since these forks cost a third or less of their 15 ms. What the doubling shows is that the
  reading doubles (1.77-2.18x).
- **Past the bound.** Every test fails, in every round, free and pinned, at speeds 4.5-21.8, which is 4 GHz and
  900 MHz with the sibling busy. No crossing plant happened to run with the sibling idle (speed about 2.7 or 11);
  the unplanted readings in those states (Cats at 2.7, Clankers at 11.4, HS-7 at 5.4-10) read as the others do.
- **1.3 times.** The reading moved 1.20-1.38x for a 1.3x fork. The spread is the noise of comparing two readings,
  each within about 4% in one state, or up to 18% when the pair straddles a change of state. So a 1.3x slowdown
  is seen as a change in any state. It fails a test exactly when the slowed reading crosses 15 ms, and every fork
  here is a third of that or less.
- **HS-7.** Its time is mostly forks (846 of them), so its plant is the fork's. Free: none 5.1 s, `twice` 8.3 s
  (passed), `pad:1.3` 5.7 s (passed), and `pad:10` 39.8 s on the reference machine, failed against 30 s (876 s of
  CPU on the box). Pinned, the unplanted run read 4.4 s (86 s of CPU); the pinned plant runs were stopped to give
  the suite run the core. Padding `play_refusal` 30 times moved the check only 1.48-1.56x (6.5-7.0 s, passed):
  that function is a small share of it.

### 4. Slow tests (D2)

- `pytest.ini`: `slow` means a test takes over five minutes on the suite box. `scripts/ci_quick.sh` passes
  `-m "not slow"` for a domain and for `full`; `run_suite.py`'s plain `pytest -q` runs every test.
- What qualifies: a test over five minutes in any whole-suite run on the box this wave (`slow_scan.py` over the 36
  junit files with over 15,000 cases, this landing's included). Clankers'
  `test_mirth_fuzz_800_random_games_hold_the_invariants_every_effect_fires_and_the_window_shuts_at_4` (208-404 s;
  242 s here) keeps its mark. Clankers' `test_fuzz_400_random_games_hold_the_invariants_and_every_effect_fires`
  took 87-178 s in the 35 earlier runs and 1,192 s in this landing's, so it keeps its mark too. FIN-7's
  `tests/test_finance_actions.py::test_legal_actions_and_apply_agree_over_66_random_games` (188-1030 s; 879-1030 s
  in the last three runs) is not on this branch. It takes the mark when FIN-7 merges.
- Marks removed from tests that never took five minutes, so that `ci_quick` keeps running them: Clankers' ETHOS
  600-game fuzz (at most 268 s; 185 s here) and the 127 Hearthstone unhappy-path files (13 s together). No other
  test took over 240 s in any run.
- `tests/test_suite_census.py::test_ci_quick_deselects_a_slow_test_and_the_whole_suite_runs_it`: a scratch
  repository with one Cats test marked slow. `ci_quick.sh cats` gives `1 passed, 1 deselected`, and plain
  `pytest -q` gives `2 passed`. With the base's `ci_quick.sh` it fails (`1 failed`); with this one it passes.

### 5. The whole suite at the final commit

`SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <checkout> <scratch>/hd/w5/_land bounds` at
`f99a3f5d2`, the last commit that changes how a test runs. The commits after it change docs and add one `slow`
mark, which `run_suite.py` does not read. Result: `249 failed, 19806 passed, 223 skipped, 154 xfailed, 50 warnings
in 11400.16s (3:10:00)`. The base gives `249 failed, 16693 passed, 216 skipped, 158 xfailed`. The 17 direct-run
files exit as at the base (`diff base_direct.txt bounds_direct.txt` prints nothing).

The run took over four times the closing's 2,533 s. The box capped its `user.slice` at 4 CPUs (`cpu.max`
`400000 100000`), shared with other people's jobs, and ran every core at 800-900 MHz for most of the run. pytest
got 27-54% of a core, and the first half of the tests took about two hours. The time-bound tests passed inside it:
HS-7's check took 213 s of wall time and passed, where its old bound was 30 s.

`suite_diff.py` against the base: `17316 base ids, 20432 after, 3764 differences`.

- No failure the base lacks. The four time bounds the closing left failing (Depths' and SCP's two fork tests,
  HS-7's legal list) pass, and so does Magic's renamed fork test.
- 3,431 NEW passed and 7 NEW skipped (CLK-B1's positions, which skip by design), 4 CHANGED skipped → passed, and
  322 MISSING: the closing's 321 and the renamed choice-route test's old id. Its section "Final numbers" names
  each.
- Against the closing's run after the verifier (`w5mend`, at `1ac12de52`): 12 differences. Depths' and SCP's two
  fork tests and HS-7's legal list go failure → passed; Magic's fork test is renamed (1 MISSING, 1 NEW); and 6 more
  tests are new here: the five in `tests/test_time_bounds.py` and the `slow` test in `tests/test_suite_census.py`.

### 6. Open

- The box reads a fork up to a third lower than the Mac does (SCP's forks; Depths and Magic up to 15%). No test
  here is near its bound, so no verdict depends on it. A bound a game approaches is read on the reference machine.
  If a closer proxy is wanted, the calibration is the place: a workload whose cost moves with the clock and the
  machine as the forks' does.
- FIN-7 (`b54940fd2`) imports `FORK_LIMIT_MS`, `assert_fork_is_cheap` and `fork_cost` from
  `tests/test_scp_actions.py`; `FORK_LIMIT_MS` now lives only in `tests/time_bounds.py`, so its import moves there on
  merge. Read through the helper on the Mac (`<scratch>/hd/w5/_land/fin7probe/probe.py`, run in FIN-7's checkout),
  its turn-8 fork is 7.48 ms on the reference machine, within 15, and 1.51-1.63 times a deep copy. So of
  `assert_fork_is_cheap`'s two clauses it fails only the first.
- No plant that crosses a bound ran while the box gave the thread an idle sibling (speed about 2.7 at 4 GHz, 11
  at 900 MHz). Unplanted readings in those states match the others.

## FIN-7

Written 2026-12-15 by the seat that landed the coordinator's D3 (FIN-7), D4 (CATS-7) and D5 (the docs), on
`hd-w5-all`. Scratch files are under `<scratch>/hd/w5/_land/merge/`, with the notes in `merge.notes.md`.

**What is true now.** FIN-7 (`b54940fd2`) is merged (`f67054566`): it shares no file with the branch, so the merge
had no conflict. FIN-8's breaks for FIN-7 are closed on the merged head (`32b1d9aa6`). Each has a regression test,
red at `f67054566` (`fin8_breaks_red.txt`: 3 failed) and green after (`fin8_breaks_green.txt`: 3 passed).

| FIN-8's break | The fix | The test, and how it failed at the merge |
|---|---|---|
| A combat kill writes no "went bankrupt" line | `finance_combat._check_bankruptcy`, which set `has_lost` with no event, is deleted. The turn's game-over check runs right after combat damage and writes `PLAYER_LOSES` (bankruptcy) | `tests/test_finance_log_lines.py::test_a_bankruptcy_by_combat_ends_the_log_with_who_went_bankrupt`: the log ended `['Raider attacks.', 'Raider hit Human.']` |
| Monopoly Position's alternate win does not end the game | `PLAYER_WINS` gets a pipeline handler (`pipeline/handlers/misc.py`): a winner still in the game wins, and every other player loses | `::test_monopoly_position_at_20_portfolio_value_wins_the_game`, which replaces `test_a_win_that_did_not_end_the_game_writes_no_line` (that test held the broken state): `is_game_over()` was False |
| A bot's pending choice is never answered | `FinanceTurnManager._answer_bot_choice` answers a pending choice of a seat in `ai_players` in `_advance` and emits what the answer does. Dark Inventory Position names the bot's pick, the first Dark Pool Order in its Book, as the search event's `heuristic_pick`; `library_search.py`'s handler passes it to the choice, and no other card sets it | `tests/test_finance_person_choices.py::test_a_bots_library_search_is_answered_at_once`: the `library_search` choice stayed pending; with only the answer added, the Order stayed in the library |
| `action_log_handler` has no setter | Deleted, with its seven calls | (no behavior) |

The `PLAYER_WINS` handler reaches past Finance: four custom-set cards emit it (Eternal Dragon's Wish, Rabbit
Escape, Ponyo and Shuna), and their games now end there, as the cards print. Their test files pass. The old
Clankers engine sends `player_id`, not `player`, so the handler does nothing for it. Two of FIN-8's items stay as
PLAN places them: a refused response ends the person's window (§4.13, this wave), and a person's activation has no
engine event (FIN-9).

**The fork.** `tests/ai/finance/test_fork.py` reads through `tests/time_bounds.py` (`6339a2bc1`). Its
`test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8` asserts the 15 ms clause, and
`test_the_fork_is_cheap_at_turn_8` asserts `assert_fork_is_cheap` under the strict mark
`tests/time_bounds.py::DEEP_COPY_CLAUSE_WAIVED`. Depths' gate test gets the same mark, so DEP-8 is held to the same
two tests as FIN-7. PLAN §4.13 records the waiver, and §4.6 adds CORE-4 (W6), the unit that removes it. Turn-8
readings, as fork CPU ms on the reference machine and fork per deep copy:

| Where | Finance | Depths | Runs |
|---|---|---|---|
| This Mac, load 19-20 (`mac_forks.txt`) | 6.61-6.71 ms, 1.21-1.27 | 4.54-4.74 ms, 1.18-1.24 | 3 each |
| Suite box, alone, load 1-2 (`box/forks20_alone.txt`) | 6.18-6.45 ms, 1.29-1.33 | 4.28-4.57 ms, 1.24-1.28 | 20 each |
| Suite box, beside the whole suite, load 2-4 (`box/forks20_insuite.txt`) | 6.34-6.58 ms, 1.26-1.38 | 4.36-4.62 ms, 1.26-1.33 | 20 each |

Every run passed the 15 ms test and failed the gate as expected. On the box a Finance fork's own CPU time is
15.2-15.9 ms, over 15, so the old reading would have failed there. The waiver's strict mark turns into a failure
only when a fork reads no slower than a deep copy, which no run came near: the lowest ratio was 1.18.

**Recordings** (`6cd7c63f7`). I recorded and walked scratch copies of `3de07bb37` (before FIN-7), `f67054566` (FIN-7
merged) and `6339a2bc1`, and diffed them path by path (`rec/`, `jdiff.py`):

- Before FIN-7 equals the committed fixtures exactly. FIN-7 alone leaves the recording as it was, as its report says.
- FIN-7 changes corpus seed 0 from state 208 on: the person is asked "Pay 2 Liquidity, or Momentum Ignition is
  countered", which the engine used to pay for them (PLAN §4.12 item 75), so the walk has one more answer state.
- The combat kill's line changes the recording's six end snapshots (190-195) and the corpus's last state: the log
  ends "Human went bankrupt." and "AI Opponent went bankrupt.", so its 50-line window moves by one.
- Corpus seed 12 is unchanged. `tests/server/test_client_state_snapshots.py` and `tests/play/test_walk_finance.py`:
  `39 passed`.

**Slow.** FIN-7's `test_legal_actions_and_apply_agree_over_66_random_games` carries `slow`, so `ci_quick.sh` leaves it
out and the whole suite runs it.

## CATS-7

**The bar's reading.** PLAN §1.10 now says that a criterion whose margin is under 0.05 is read on a pooled run of at
least 1,000 pairs over run seeds fixed before the run and never tuned on (`4171e29d5`). CATS-7 tuned on run seeds
101-110. Its held-out runs are run seed 1 (its proof seed, played once with the design that merged) and 111-130
(round 3). Together they make 1,200 pairs, so no pair was missing and none was played here. Pooled with
`r2/probes/paired.py`, CATS-7's paired bootstrap over pairs (`cats7/paired_untuned.out`, `cats7/untuned_share.out`):

| Seeds | Pairs | Hard against random-legal | The hidden-card search | The search minus Hard |
|---|---:|---|---|---|
| 1 and 111-130 | 1,200 | 0.9556 [0.9473, 0.9633] | 0.9694 [0.9627, 0.9762] | +0.0138 [+0.0044, +0.0231] |
| 111-130 | 1,000 | 0.9577 | 0.9680 | +0.0103 [-0.0003, +0.0208] |
| 1 (the proof seed alone) | 200 | 0.945 | 0.976 | +0.031 |

Criterion 3a is met under that reading: Hard's share is at least 0.95, and it is within 0.02 of the search. The bar's
numbers did not change. PLAN §5 and §4.13 record it. The gap's own interval reaches 0.0231. Hard replays the
held-out games at the merged head: run seed 111, 50 pairs, gives the same 100 games in seed, outcome and digest as
CATS-7's round-3 file (`cats7/repro/`).

**The merge** (`6b75d8c6e`) had no conflict: CATS-7 shares no file with the branch.

**Recordings** (`bf44cbf2f`). Only CATS-7's `cats_core.py` and `cats_adapter.py` changed the source since the Cats
recording last passed (`4171e29d5`). The new recording equals the fixture in snapshots 0-9, and differs in 730 paths
over snapshots 10-27, the same count as CATS-7's base-to-head comparison. At snapshot 10 the person's last card wins,
and the log reads "Human drew 5 to refill." before "Human drew 1 (Duchess Velvet).". The game goes on from that
hand. The corpus walks change the same way: seed 0 gains "Walker drew 5 to refill." at state 9. In seed 1 the
person's hand refills at state 5 (2 cards to 7), and the person now wins. So no seed held the bot's win, and
`test_the_corpus_seeds_hold_every_frame_the_vitest_reads` failed, as CATS-8 foresaw. Walks of seeds 0 to 15
(`catsseeds/`) show that seed 3 holds the bot's win and that seeds 0 and 3 together hold all seven frames, so
`CORPUS_SEEDS` and the corpus vitest read (0, 3). The Cats tests give `520 passed`, the frames test passes, and
`cats.test.tsx` gives `36 passed`.

**Time.** CATS-7 has no time-bound test. Its 50 ms p95 (criterion 5) is the ladder's per-decision wall meter
(`bench`), read in its proof runs on this Mac, so it does not go through `tests/time_bounds.py`.

## The docs

80 paths under `docs/`, in 50 files, named this machine's scratch folder, with the account in it: 76 in 47 files
under `docs/draft-door` and 4 in 3 files under `docs/yard`. Each now reads `<scratch>/...`. Three wave-1 reports named four worktree
paths under the home folder, and each now reads `<worktrees>/...`. The closing's line in `reports/INTEGRATION.md`
quoted the folder in its command, and it is reworded (`3476f3212`). `tests/test_doc_paths.py` fails on any
scratch path (under the system's temporary folder) or home-folder path in a tracked file under `docs/draft-door`,
and names the file and the line. It
failed before the change (`1 failed`) and passes after it (`1 passed`). It is a shared test (`tests/conftest.py`).

Not changed, and outside the test's folder: the old paths remain in the branch's history, since only a rewrite of
published history removes them. At `3476f3212`, 152 tracked files under `docs/yard` and 1,720 outside `docs/` (1,359 under
`art-runs`, 350 under `yard/`) name the home folder with the account in it.

## The whole suite and the client at `3476f3212`

`SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <checkout> <scratch>/hd/w5/_land merge` at
`3476f3212`, the last commit that changes a test or the source: `249 failed, 19894 passed, 223 skipped, 156 xfailed,
50 warnings in 2649.58s (0:44:09)`, the box at load 2-4. The base gives `249 failed, 16693 passed, 216 skipped, 158
xfailed`. The 17 direct-run files exit as at the base (`diff base_direct.txt merge_direct.txt` prints nothing).

`suite_diff.py` against the base: `17316 base ids, 20522 after, 3856 differences`, and no failure the base lacks.
Against this landing's time-bounds run (`bounds`, at `f99a3f5d2`): 96 differences (`merge_vs_bounds.txt`), each named:

- 91 NEW, passed. FIN-7's 46: `tests/ai/finance/` `test_fork` 5, `test_registry` 5 and `test_replay` 2;
  `tests/test_finance_actions.py` 7, with the slow 66-game property test (976 s here); `test_finance_activation` 8;
  `test_finance_leverage_counters` 8; `test_finance_person_choices` 11. CATS-7's 40: `tests/ai/cats/` `test_hard` 7,
  `test_legacy` 1, `test_puzzles` 23 and `test_registry` 2; `tests/test_cats_core.py` 7, its renamed refill test
  among them. This landing's 5: the three regression tests of FIN-8's breaks, `tests/test_doc_paths.py` and
  `test_walk_cats.py::test_the_committed_corpus_is_a_fresh_walk[3]`.
- 2 NEW, skipped: the two strict expected failures under `DEEP_COPY_CLAUSE_WAIVED`, Finance's (FIN-7's test, under
  its own name) and Depths' (new here). junit writes an expected failure as `skipped`; pytest's xfail count goes
  from the bounds run's 154 to 156.
- 3 MISSING: `test_cats_core::test_an_empty_hand_refills_to_5_while_the_other_hand_keeps_its_cards`, which CATS-7
  renamed; `test_walk_cats::test_the_committed_corpus_is_a_fresh_walk[1]`, now `[3]`; and
  `test_finance_log_lines::test_a_win_that_did_not_end_the_game_writes_no_line`, replaced by the Monopoly Position
  test.

Every time-bound test passed in the run, as did the Finance and Cats recordings and corpora.

**The client**, from `frontend/` at `3476f3212`, with a scratch `cacheDir` and `--outDir` (configs that import the
real ones, as `ci_quick.sh` writes them): `npx tsc --noEmit` exit 0, no output; `npx vitest run --minWorkers=1
--maxWorkers=2`: `Test Files 76 passed (76)`, `Tests 756 passed (756)`; `tsc && vite build`: exit 0, `built in
8.17s`. The three tests more than the closing's 753 are the Cats corpus vitest's word-gate tests, one per corpus
state: seeds 0 and 3 hold 28 states, where seeds 0 and 1 held 25.
