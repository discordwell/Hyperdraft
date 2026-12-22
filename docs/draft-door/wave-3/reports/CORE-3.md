# CORE-3 report: the turn planner, the hidden-card sampler and the evaluation; a self-play floor that measures something; `GamePort.facts`

Branch `hd-w3/CORE-3`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. Code head (suite run): `7d3b3a8b34d0d3127e2ca1c783c8331764f7cfea`.

## What a caller sees now

- `PlannerBot(seat, evaluate, budget, rng, ...)` answers `decide(game, decision, port)`, the call `bench.play_port` makes. A port can put it on the ladder with no search code of its own. The Duel registry does this with `"regular"` and `"hard"`.
- On its own turn the bot plays a lethal line only when that line wins in every world it dealt. Otherwise it plays the line with the best mean over `budget.worlds` worlds, up to and including the line's first `chance` action, and then plans again.
- Every copy it searches comes from the seat's view (`fork_for_seat`, then `fork_world` inside a world). Two true games that the seat cannot tell apart get the same plan, line and score.
- The same seed gives the same plan in any process and whatever order the ids are in. The planner reads no clock. A server passes `clock=`.
- `LinearEval` scores a position from per-game features, with weights read from JSON by deck plan. `sample_world` deals a seat's unseen cards from its public list.
- `GamePort.facts` and `state_digest(game, facts)` make a game's own numbers count, and a player id inside facts keeps its seat.
- A self-play floor run now plays two games per pair whenever the bot draws on its seed. The pile floor went from `0.5 [0.5, 0.5]` to `0.5 [0.417, 0.583]`.
- `redeal_pools` sorts pooled cards by (name, id), so two true orders of same-named hidden cards deal identical worlds.
- No game plays differently. No recording changed.

## Commits

| # | Commit | Step |
|---|---|---|
| 1 | `c8173e4a652eb6e8af21915af5d07c7761dbb8f9` fix(ai-core): key ladder bot seeds by slot, so a self-play floor run plays two games per pair | 1 |
| 2 | `58532ef392fa7d24b1a82a32915ff8e0833ebabf` feat(ai-core): GamePort.facts and Action's chance, attackers and blocks | 2 |
| 3 | `684732b774b58d1f7fe7587446d31682c60c6b2c` feat(ai-core): state_digest hashes a port's facts; fork_world; redeal sorts same-named cards by id | 3 |
| 4 | `9c4dbabcbff121f43f123a5aa71e91474001cfb4` feat(ai-core): LinearEval, a weighted sum of per-game features with weights per deck plan from JSON | 4 |
| 5 | `22a44807c268a9871ecf5fcde73a4f36e8463a71` feat(ai-core): sample_world deals a seat's unseen cards from the public lists and the view | 5 |
| 6 | `4e402426a0625057249e381e226da629739ebfe7` test(ai-core): Duel, a small two-seat card game on the shared state shape, with its port, weights and registry | 6 |
| 7 | `06e13789715f8dbdac67c5caf41a77e94f7becaa` feat(ai-core): plan_turn and choose, the one search every new bot runs (PLAN 1.4) | 7 |
| 8 | `7d3b3a8b34d0d3127e2ca1c783c8331764f7cfea` test(ai-core): PlannerBot on play_port: lethal, re-plans after chance, the turn's cap, the deadline, strength | 8 |
| 9 | this report | — |

Step 9, the mutation check, changes no file. Its script is `S/mutate.py`. In this report, `S` is this unit's scratch folder, `scratchpad/hd/w3/CORE-3`, outside the repository.

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `src/ai/core/__init__.py` | 9 | 1 |
| `src/ai/core/bench.py` | 15 | 6 |
| `src/ai/core/determinize.py` | 47 | 0 |
| `src/ai/core/evaluate.py` | 55 | 0 |
| `src/ai/core/fork.py` | 49 | 9 |
| `src/ai/core/planner.py` | 389 | 0 |
| `src/ai/core/port.py` | 23 | 1 |
| `tests/ai/core/duel.py` | 376 | 0 |
| `tests/ai/core/duel_weights.json` | 5 | 0 |
| `tests/ai/core/test_bench.py` | 12 | 1 |
| `tests/ai/core/test_determinize.py` | 63 | 0 |
| `tests/ai/core/test_digest_facts.py` | 60 | 0 |
| `tests/ai/core/test_duel.py` | 70 | 0 |
| `tests/ai/core/test_evaluate.py` | 52 | 0 |
| `tests/ai/core/test_fork.py` | 14 | 1 |
| `tests/ai/core/test_planner.py` | 331 | 0 |
| `tests/ai/core/test_planner_bot.py` | 157 | 0 |
| `tests/ai/core/test_port.py` | 30 | 0 |
| `tests/ai/core/test_redeal.py` | 16 | 0 |
| `docs/draft-door/wave-3/reports/CORE-3.md` | this file | 0 |

## Proofs

All runs are at the code head, from the worktree root with `PYTHONPATH=.`, unless marked base.

### Step 0: reproduced at the base

```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core        # base
44 passed in 19.57s
$ python3 S/step0/floor_probe.py                                 # base: bench.run(PileRegistry, "random", "random", 30)
share {'share': 0.5, 'low': 0.5, 'high': 0.5, 'pairs': 30}
pairs whose two games have one digest: 30 of 30
$ python3 S/step0/redeal_tie_probe.py                            # base: libraries ['b1','s1','b2'] and ['b2','s1','b1'], one rng
world A library ['b2', 's1', 'b1']
world B library ['b1', 's1', 'b2']
digests equal True
ids equal place by place False
```

The facts probe (`S/step0/facts_probe.py`) builds two Duel positions that differ only in energy (1 and 2). Base `fork.py` and `__init__.py` on the left, head on the right:

```
--- base fork.py                                  --- head
energy 1 and 2                                    energy 1 and 2
state_digest(g) equal: True                       state_digest(g) equal: True
state_digest takes no facts at this commit        state_digest(g, port.facts(g)) equal: False
```

At the head the floor probe gives `share {'share': 0.5, 'low': 0.4166666666666667, 'high': 0.5833333333333334, 'pairs': 30}` and `pairs whose two games have one digest: 4 of 30`. The redeal probe gives `['b2', 's1', 'b1']` for both libraries and `ids equal place by place True`.

### Proof 1: the core's tests

```
$ time python3 -m pytest -q -p no:cacheprovider tests/ai/core
97 passed in 25.00s
```

The base's 44 tests (CORE-1's 23 and CORE-2's 21) all still pass, beside 53 new ones.

### Proof 2: the floor regression test, base beside head

```
$ git diff 7851c1f6f..HEAD -- src/ai/core/bench.py | git apply -R
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core/test_bench.py::test_a_random_legal_floor_run_has_an_interval_of_nonzero_width
FAILED tests/ai/core/test_bench.py::test_a_random_legal_floor_run_has_an_interval_of_nonzero_width
1 failed in 0.30s
$ git checkout -- src/ai/core/bench.py && git status --short          # (nothing)
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core/test_bench.py::test_a_random_legal_floor_run_has_an_interval_of_nonzero_width
1 passed in 0.21s
```

### Proof 3: SCP measures the same

`S/proof3/scp_run.py` runs `bench.run(bench.load("scp"), "legacy", "legacy-medium", 20)`. It writes the JSON without `timing` and without each game's `bot_seeds`.

```
$ git diff 7851c1f6f..HEAD -- src/ai/core/bench.py | git apply -R; python3 S/proof3/scp_run.py S/proof3/base.json
share {'share': 0.65, 'low': 0.55, 'high': 0.75, 'pairs': 20} outcomes {'win': 26, 'loss': 14, 'draw': 0, 'error': 0}
$ git checkout -- src/ai/core/bench.py; python3 S/proof3/scp_run.py S/proof3/head.json
share {'share': 0.65, 'low': 0.55, 'high': 0.75, 'pairs': 20} outcomes {'win': 26, 'loss': 14, 'draw': 0, 'error': 0}
$ cmp S/proof3/base.json S/proof3/head.json && echo "JSON equal without timing and bot_seeds"
JSON equal without timing and bot_seeds
```

`src/ai/scp/registry.py` is unchanged. The SCP mirror test keeps its assertions: each pair is one game, with share 0.5 and width 0, because the legacy tiers draw nothing on their seed. Its comment now gives that reason.

### Proof 4: the planner, on the Duel fixture

Each item is a named test, and all of them pass in Proof 1's run.

| Item | Test |
|---|---|
| a | `test_planner.py::test_lethal_on_board_is_found_by_the_lethal_pass`, `test_planner_bot.py::test_the_bot_takes_lethal_on_board_and_wins_that_turn` |
| b | `test_planner.py::test_a_lethal_that_needs_the_search_worlds_draw_is_refused` |
| c | `test_planner.py::test_a_plan_spends_exactly_its_budget[regular]`, `[hard]`, `test_a_refused_lethal_line_adds_one_replay_per_other_world` |
| d | `test_planner.py::test_the_same_seed_gives_the_same_plan`, `test_the_same_seed_gives_the_same_plan_under_two_hash_seeds_and_any_id_order` |
| e | `test_planner.py::test_two_true_states_with_one_view_get_one_choice` |
| f | `test_planner.py::test_the_planner_copies_only_through_fork_for_seat_and_fork_world`, `test_fork.py::test_fork_world_copies_only_a_world[mtg]`, `[hearthstone]`, `test_determinize.py::test_determinize_imports_nothing_from_the_engine` |
| g | `test_planner.py::test_a_line_with_a_scout_in_the_middle_is_executed_up_to_the_scout`, `test_planner_bot.py::test_after_a_scout_the_bot_plans_again_in_the_same_turn`, `test_a_turn_with_no_chance_action_is_one_plan_played_whole` |
| h | `test_digest_facts.py`, all 9 |
| i | `test_planner.py::test_choose_scores_each_option_in_each_world_and_discards_the_least_valued_card`, `test_choose_with_a_solver_deals_one_world_and_copies_nothing_else`, `test_choose_with_one_enabled_option_deals_nothing` |
| j | `test_planner_bot.py::test_re_plans_share_twice_the_plans_copies` |
| k | `test_planner_bot.py::test_a_clock_past_the_ceiling_stops_the_plan_early[1.0]`, `[0.02]`, `test_with_no_clock_the_bot_reads_no_time` |
| l | `test_planner_bot.py::test_regular_beats_random_legal_on_the_duel`, and the 50-pair run under "Measured" |
| m | `test_determinize.py` (3 more), `test_evaluate.py` (4) |
| n | `test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds[mtg]`, `[hearthstone]` |

What each test asserts where the brief left room:

- **a.** The plan has `lethal`, the line `Bolt, Spark` and the score `WIN`. Through `play_port` the bot plays `Bolt, Spark` and wins in turn 3: `Played(winner=0, cause='life', turns=3)`. Without the lethal pass, the narrow beam follows Grunt and the test fails (Proof 5).
- **b.** With bot seed 9, the four worlds' top library cards are `Bolt, Grunt, Grunt, Grunt`, and the test asserts that first. Then `lethal` is False, `refused_lethal` is `Scout, Spark, Bolt`, `execute` is `Scout`, and `replay_copies` is `(3 + 1) × 3 = 12`.
- **c.** Spies wrap `planner.fork_for_seat` and `planner.fork_world`. A `fork_world` of a dealt world 2..W counts as a replay copy, and every other one as a world-1 copy. At Regular: 4 deals, 96 world-1 copies, 9 replay copies. At Hard: 8, 256 and 42. Each spy count equals `Plan`'s count, and `merged > 0`. On item b's position the replay copies are `3 × 3 + 3`.
- **d.** Two subprocesses, under `PYTHONHASHSEED` 1 and 2 and with uuid ids, build positions 3 and 4 from their seeds and plan with bot seed 5. Each executes the plan and prints the labels and the id-free `state_digest(game, facts)`. The outputs are equal: `PLAN 3 ['Spark', 'Bolt', 'Scout'] fed1d46d...` and `PLAN 4 ['Spark', 'Bolt', 'Scout'] 0fc21666...`. The order of uuids is luck, so the test also builds position 3 twice in one process, once with ids rising in creation order and once with them falling. It asserts one line and one score, with Spark before Ember. `S/probe/ties_and_times.py` counted the ties over every ranking the plan makes: 15 groups of equal score holding 53 lines, in position 3 and in position 4. The raw-id mutation fails this test on every run (Proof 5).
- **e.** State A is item b's position with my library ordered Bolt first. State B is a `fork` of A with my library rotated so the Bolt is last, and with the opponent's Grunt in hand swapped for the Bolt in its library. The true digests differ and the views are equal. For bot seeds 0 to 4, `plan_turn` gives equal `execute`, `line` and `score`, and a fresh `PlannerBot.decide` gives equal actions. On the discard position and its pair, `choose` and `decide` give one action for seeds 0 to 4.
- **f.** The AST check finds that `planner.py` imports `fork_for_seat` from `src.ai.core.fork`. It finds no name, attribute or call `fork`, no import of `pickle`, `cloudpickle`, `copy` or `time`, and no `deepcopy`, `perf_counter` or `monotonic`.
- **g.** With bot seed 0, the line is `Spark, Scout, Bolt, End` and `execute` is `Spark, Scout`. Through `play_port`, the record holds two plans in turn 3. On the chance-free position there is one plan, and its line `Bolt, Grunt, Spark, End` is what was played.
- **h.** Duel positions with energy 1 and 2 have equal `state_digest(g)` and different `state_digest(g, port.facts(g))`. Facts `{"active": seat 0}` and `{"active": seat 1}` give different digests, also when the facts name both seats' zones. A facts-only game hashes equal facts equally, whatever their key order, and different facts differently. It refuses `facts=None`. `state_digest(g) == state_digest(g, {}) == state_digest(g, None)` holds on the MTG and Hearthstone tables. Ids inside facts are renumbered: a table played again, with other uuids, gives the same digest. A value that is not JSON raises `TypeError`.
- **i.** The six-card discard makes 4 deals and then 6 options × 4 worlds = 24 copies, and it discards Scout. A solver gets one dealt world, never the true game, and no other copy is made.
- **j.** At Hard, with three Scouts, the record of turn 5 shows budgets of 256, 256, 96 and 96 nodes. The first plan spent `256 + 42 = 298`. Each later plan's `search_nodes` equals `min(256, max(2 × 298 − spent − 42, 96))`.
- **k.** With a clock that steps 1 s per call, the first deadline check, before the first deal, is already past Regular's 1 s. The plan deals no world, makes no copy and returns an enabled action. With a step of 0.02 s, it makes some copies but fewer than a whole plan. With no clock, and `time.perf_counter`, `time.time` and `time.monotonic` patched to raise, the plan is the same as unpatched.
- **l.** `bench.run(DuelRegistry, "regular", "random", 10)` has 0 errors and a share of 0.9 [0.75, 1.0].
- **m.** `sample_world` deals each list minus its seen cards, in `known_lists`' order; the test's seat ids sort the other way. It deals the same whatever order the seen cards come in. It raises `ValueError`, naming the seat and the counts, on a count that does not match and on a card the list lacks.
- **n.** Base beside head:

```
$ git diff 7851c1f6f..HEAD -- src/ai/core/fork.py src/ai/core/__init__.py | git apply -R
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core/test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds
FAILED tests/ai/core/test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds[mtg]
FAILED tests/ai/core/test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds[hearthstone]
2 failed in 2.40s
$ git checkout -- src/ai/core/fork.py src/ai/core/__init__.py && git status --short   # (nothing)
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core/test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds
2 passed in 1.09s
```

`__init__.py` is reversed together with `fork.py` because it imports `fork_world`. Reversing `fork.py` alone fails at import, which proves nothing.

### Proof 5: each test fails when what it guards is removed

`python3 S/mutate.py <worktree>` breaks one thing at a time, runs `tests/ai/core`, and restores the file with `git checkout`:

| Mutation | Tests that failed |
|---|---|
| the planner copies with `fork` (a plain fork, marked as a world) instead of `fork_for_seat` | 8: `test_two_true_states_with_one_view_get_one_choice`, `test_the_planner_copies_only_through_fork_for_seat_and_fork_world`, `test_a_lethal_that_needs_the_search_worlds_draw_is_refused`, `test_a_plan_spends_exactly_its_budget[regular, hard]`, `test_a_refused_lethal_line_adds_one_replay_per_other_world`, `test_choose_scores_each_option_in_each_world_and_discards_the_least_valued_card`, `test_choose_with_a_solver_deals_one_world_and_copies_nothing_else` |
| the lethal line is accepted without its replays | 3: `test_a_lethal_that_needs_the_search_worlds_draw_is_refused`, `test_a_refused_lethal_line_adds_one_replay_per_other_world`, `test_two_true_states_with_one_view_get_one_choice` |
| the lethal pass is removed | 5: `test_lethal_on_board_is_found_by_the_lethal_pass`, `test_the_bot_takes_lethal_on_board_and_wins_that_turn`, `test_a_lethal_that_needs_the_search_worlds_draw_is_refused`, `test_a_refused_lethal_line_adds_one_replay_per_other_world`, `test_re_plans_share_twice_the_plans_copies` |
| ties are broken by raw id (line keys and `choose`'s tie-break use `Action.id`) | 3: `test_the_same_seed_gives_the_same_plan_under_two_hash_seeds_and_any_id_order`, `test_after_a_scout_the_bot_plans_again_in_the_same_turn`, `test_with_no_clock_the_bot_reads_no_time` |
| `execute` is the whole line | 4: `test_a_line_with_a_scout_in_the_middle_is_executed_up_to_the_scout`, `test_after_a_scout_the_bot_plans_again_in_the_same_turn`, `test_a_lethal_that_needs_the_search_worlds_draw_is_refused`, `test_the_same_seed_gives_the_same_plan_under_two_hash_seeds_and_any_id_order` |
| a copy goes uncounted (the replay count) | 5: `test_a_plan_spends_exactly_its_budget[regular, hard]`, `test_a_refused_lethal_line_adds_one_replay_per_other_world`, `test_a_lethal_that_needs_the_search_worlds_draw_is_refused`, `test_re_plans_share_twice_the_plans_copies` |
| children are not merged by digest | 3: `test_a_plan_spends_exactly_its_budget[regular, hard]`, `test_the_same_seed_gives_the_same_plan_under_two_hash_seeds_and_any_id_order` |
| facts are renumbered in their own walk | 2: `test_facts_naming_seat_0_and_seat_1_differ[mtg, hearthstone]` |
| bench seeds are keyed by seat again | 2: `test_a_random_legal_floor_run_has_an_interval_of_nonzero_width`, `test_duel.py::test_random_legal_play_always_reaches_an_outcome_or_a_cap` |
| `redeal_pools` sorts by name alone | 2: `test_two_orders_of_same_named_hidden_cards_deal_identical_worlds[mtg, hearthstone]` |

The script printed `clean: True` after the last restore. The full output is in `S/mutate.out`.

### Proof 6: the core's rules

These four tests pass in Proof 1's run:

- `test_seeds.py::test_core_never_calls_the_global_random`, which reads the three new files.
- `test_fork.py::test_core_imports_no_server_code`.
- `test_bench.py::test_bench_imports_no_server_code`.
- The new `test_planner_bot.py::test_planner_imports_no_server_code`: a subprocess that imports `src.ai.core.planner` loads no `src.server` module.

### Proof 7: lint

```
$ ruff check --select F --output-format concise src/ai/core tests/ai/core      # head
All checks passed!
$ (in hd-bots, the base) ruff check --select F --output-format concise src/ai/core tests/ai/core | tail -1
Found 19 errors.
```

The 19 findings at the base are F401 in `src/ai/core/__init__.py`. The package now lists its exports in `__all__`.

### Proof 8: suite_diff

```
$ python3 <base3>/run_suite.py <worktree> S after && git -C <worktree> rev-parse HEAD > S/after.head
pytest exit 1
direct files 17
(after.pytest.log: 249 failed, 14510 passed, 205 skipped, 163 xfailed in 270.11s;
 base.pytest.log:  249 failed, 14457 passed, 205 skipped, 163 xfailed in 258.64s)
$ cat S/after.head
7d3b3a8b34d0d3127e2ca1c783c8331764f7cfea
$ python3 <base3>/suite_diff.py <base3>/base.xml S/after.xml --direct <base3>/base_direct.txt S/after_direct.txt
NEW      tests.ai.core.test_bench::test_a_random_legal_floor_run_has_an_interval_of_nonzero_width: passed
... (53 NEW lines, every one an id in tests/ai/core, every one passed)
15074 base ids, 15127 after, 53 differences
$ diff <base3>/base_direct.txt S/after_direct.txt && echo "direct identical"
direct identical
```

`--deleted` is left out because no test was deleted. `suite_diff.py` exits 1 because it counts new ids as differences. The 53 differences are exactly the new tests: no existing id changed outcome, so no id needed the reruns for flakiness. `tests/server/test_client_state_snapshots.py`, `tests/test_depths_event_log_unchanged.py` and the ten `tests/ai/<game>/test_puzzles.py` keep their base outcomes. Nothing was re-recorded.

## The shapes as built

**`port.py`.**

- `Action` gains three fields after `disabled_reason`: `chance: bool = False`, `attackers: tuple[str, ...] = ()` and `blocks: tuple[tuple[str, str], ...] = ()`, each pair being (blocker id, attacker id).
- `GamePort.facts(self, game) -> dict[str, Any]` holds JSON values only. It is `{}` when there is none, and the whole position for a game that is not on the shared engine.
- `DecisionKind` and every existing field are unchanged.

**`fork.py`**, the public names:

- `fork(game) -> Game`, unchanged.
- `fork_for_seat(game, seat, port, rng) -> Game` works as before, and also marks its copy as a world.
- `fork_world(world) -> Game` is a `fork` of a world. It raises `ValueError` on any other game.
- `redeal_pools(game, seat, rng, pools, pinned=frozenset()) -> None` now sorts by `(name, id)`.
- `game_ids(game) -> set[str]`, `renumber(value, ids) -> Any` and `closure_census(copy, original) -> tuple[int, int]`, unchanged.
- `state_digest(game, facts=None) -> str`.

**How a world is marked.**

- `fork_for_seat` sets the attribute `_core_world_seat`, holding the seat id, on the copied game object. It uses `object.__setattr__`, so a frozen dataclass takes it too.
- The pickle round trip carries the attribute, so a `fork_world` copy is a world as well.
- The mark is on the game, not the state, so `state_digest` and `game_ids` never see it, and `fork` copies as before.
- A plain `fork` of a world keeps the mark, because it is still a dealt world.

**`determinize.py`.** `sample_world(view: View, known_lists: Mapping[str, Sequence[str]], rng: random.Random) -> dict[str, list[str]]`.

**`evaluate.py`.**

- `LinearEval(features: Mapping[str, Feature], weights: Mapping[str, float])`, with `Feature = Callable[[Any, str], float]`.
- `__call__(game, seat) -> float` and `vector(game, seat) -> dict[str, float]`.
- `LinearEval.load(path, features, plan="default") -> LinearEval`.
- The attributes `features` and `weights`.

**`planner.py`.**

- `WIN = 1e9`. A loss scores `-WIN` and a draw 0.
- `class PortError(RuntimeError)`: an action that `legal` listed as enabled and `apply` refused, or a seat with no enabled action.
- `Plan` is a frozen dataclass:
  - `line: tuple[Action, ...]` and `execute: tuple[Action, ...]`;
  - `score: float`, `lethal: bool` and `refused_lethal: Optional[tuple[Action, ...]]`;
  - the counts `search_nodes`, `replay_copies`, `worlds`, `merged` and `replays_ended_early`, all `int`.
- `plan_turn(game, seat, port, evaluate, budget, rng, *, threat=None, prior=None, deadline=None) -> Plan`.
- `choose(game, decision, port, evaluate, budget, rng, *, threat=None, solver=None, deadline=None) -> Action`.
- `PlannerBot(seat, evaluate, budget, rng, *, threat=None, prior=None, solvers=None, turn=None, clock=None)`, with `decide(game, decision, port) -> Action` and `record: list[tuple[int, Budget, Plan]]`.
- Type names:
  - `Evaluate = Callable[[Any, str], float]`
  - `Prior = Callable[[Any, str, Action], float]`
  - `Deadline = Callable[[], bool]`
  - `Solver = Callable[[Any, Decision, GamePort], Action]`

**How the copies are counted.** Each plan or choice keeps its counters in one `_Search` object:

- `worlds` counts each `fork_for_seat`.
- `search_nodes` counts each `fork_world` made to apply one action in world 1. This covers the lethal pass and the beam alike, merged children included.
- `replay_copies` counts each `fork_world` of worlds 2..W: one per replayed line per world, the refused lethal line's included.
- `merged` counts the children dropped because their digest was already known. `replays_ended_early` counts the replays that stopped before their last action.
- A choice's copies of its options go through the same `search_nodes` counter. `choose` returns an action, not a `Plan`.

The spies of Proof 4c match these counts exactly.

## The Duel fixture as built (`tests/ai/core/duel.py`)

**Rules.**

- Two seats, 20 life each. Each has a 12-card library from the one list `duel` (3 Bolt, 2 Spark, 2 Ember, 2 Scout, 3 Grunt) and 3 cards in hand.
- At the start of its turn, a seat's Grunts each deal 1 to the opponent. Its energy refills to min(its own turn count, 3), and it draws 1 (nothing from an empty library).
- Bolt costs 1 and deals 3. Spark and Ember cost 0 and deal 1. Scout costs 1 and draws a card; it is a `chance` action. Grunt costs 2 and enters the battlefield.
- End passes the turn. A seat that ends with more than 5 cards discards down to 5, one `choice` decision per card.
- A seat at 0 life loses.

**Changed from the brief's starting point, and why.** The fixture now has 20 life instead of 10, and one list for both seats instead of two. The first build had a Bolt-heavy list and a Grunt-heavy list at 10 life. There, Regular against random-legal measured 0.70 [0.55, 0.85] over 10 pairs and 0.62 [0.56, 0.68] over 50, below the brief's 0.75. `S/probe/why.py` measured why:

- The Bolt-heavy list won 164 of 200 random-legal games, 88 of 100 games of Regular against random, and 59 of 60 games with Regular in both seats.
- A pair scores 0.5 whenever one deck wins both of its games, whoever pilots it, so the decks' gap capped the share.
- At 10 life, a game also ended within 10 half-turns. That is too few turns for random-legal's early Ends to cost much.

With one list at 10 life the share was 0.79 [0.72, 0.86]. With one list at 20 life it was 0.85 at run seed 1 and 0.89 at run seed 2 (`S/probe/life.py`). The threshold was not lowered.

**State.**

- `state.players` in seat order, each with `life`, `armor` and `counters`.
- `state.zones`: `hand_<id>`, `library_<id>`, `graveyard_<id>` and `battlefield`.
- `state.objects`, each with `name`, `owner`, `zone` and `state.damage`, `state.counters` and `state.tapped`.
- `state.interceptors = {}`, `state.event_log` with one entry per applied action, `state.turn_number`, `state.rng_seed` and `state._rng`.
- Ids come from `uuid4` (`str(uuid4())[:8]`, as in the engine). Energy lives in `game.energy[seat]`, outside objects and zones.

**Port.**

- `legal` lists the plays in hand order, disabled ones with "needs N energy", then End. At a discard it lists one action per card.
- `apply` refuses what is not enabled, with the reason.
- `view` holds my hand's names, both boards, life, energy, graveyards, hand and library sizes, and `seen` and `hidden`.
- `redeal` calls `redeal_pools` over my library, and over the opponent's hand with its library.
- `facts` holds the active seat, whether a seat is discarding, energy by seat, turns taken by seat, and the battlefield's owners in order.

**Evaluation** (`duel_weights.json`, plan `default`):

| Feature | What it counts | Weight |
|---|---|---|
| `life` | my life minus the opponent's | 1.0 |
| `hand` | cards in my hand | 0.2 |
| `hand_value` | Bolt 3, Grunt 2, Spark 1, Ember 1, Scout 0.5, summed over my hand | 0.4 |
| `grunts` | my Grunts minus the opponent's | 1.5 |

The threat is the opponent's Grunt count.

**Registry.** `DuelRegistry` has:

- `GAME = "duel"`.
- `CAPS = Caps(turns=30, decisions=300)`: 1.5 times the longest of 600 random-legal games, which ran 20 half-turns. The most bot calls in one game was 41.
- `BOTS = {random, regular, hard}` and `pairings() = [("duel", "duel")]`.
- `build_match` returns a `Match(game, bots)`, so no fork copies the bots.

**Positions.** Seat 0 is me, to move. Lists give the top card first.

| Position | My hand | My library | Opponent hand | Opponent library | Life | Energy | Turn | Used by |
|---|---|---|---|---|---|---|---|---|
| lethal on board | Grunt, Bolt, Spark | Scout, Grunt | Ember | Bolt, Spark | 10, 4 | 2, 0 | 3 | 4a: budget of 96 nodes, beam 1, 4 worlds, 3 lines; evaluation life 0.1, grunts 10, the others 0; bot seed 1 |
| lethal if Scout draws the Bolt | Scout, Spark | Grunt, Bolt, Grunt, Grunt, Grunt | Grunt, Ember | Bolt, Spark, Grunt | 10, 4 | 2, 0 | 5 | 4b and 4c at Regular, bot seed 9; 4e as A, with my library Bolt first |
| wide turn | Spark, Ember, Bolt, Scout, Spark, Grunt, Ember | Bolt, Grunt, Spark, Scout, Ember, Bolt | Grunt | Bolt, Spark, Ember, Grunt | 10, 20 | 3, 0 | 5 | 4c (bot seed 2), 4k (bot seed 4) |
| ties, seed 3 or 4 | Spark, Ember, Bolt, Scout, Grunt | the duel list shuffled by `random.Random(seed)` | Ember, Spark | the same rng's next shuffle | 10, 20 | 3, 0 | 5 | 4d, bot seed 5 |
| discard six (discarding) | Bolt, Bolt, Spark, Grunt, Scout, Ember | Grunt, Bolt, Ember | Grunt | Bolt, Spark, Ember, Grunt | 10, 20 | 0, 0 | 5 | 4e (seeds 0 to 4), 4i (bot seed 3) |
| Scout in the middle | Spark, Scout, Bolt | Grunt, Grunt, Ember | Ember | Bolt, Spark | 10, 20 | 2, 0 | 3 | 4g, bot seed 0 |
| no chance | Bolt, Spark, Grunt | Scout, Grunt | Ember | Bolt, Spark | 10, 20 | 3, 0 | 5 | 4g, bot seed 0 |
| three Scouts | Scout, Scout, Scout, Spark, Ember | Spark, Ember, Bolt, Spark, Ember, Grunt, Bolt, Spark | Ember | Bolt, Spark | 20, 30 | 3, 0 | 5 | 4j at Hard, bot seed 1 |
| one enabled | Grunt | Bolt | (none) | Bolt | 20, 20 | 1, 0 | 1 | `choose` and `plan_turn` with one enabled action |

In 4e, B is a `fork` of A with my library rotated by one, so the Bolt is last, and with the opponent's hand card swapped for a library card of another name. The discard pair is made the same way.

## Measured

**Copies and ms per plan**, on this shared machine (`S/strength/strength50.py`, `S/probe/ties_and_times.py`):

| | Regular | Hard |
|---|---|---|
| Whole-budget plan (wide turn, 20 bot seeds): copies | 105 every time | 298 every time |
| ms per plan, p50 / p95 | 27.5 / 29.9 | 75.4 / 97.5 |
| In self-play against random-legal (796 and 798 plans): copies, p50 / p95 | 23 / 61 | 36 / 104 |
| ms per plan, p50 / p95 | 5.5 / 16.3 | 8.2 / 25.4 |
| plans that reached the world-1 budget | 0 of 769 that dealt worlds | 0 of 772 that dealt worlds |

**50-pair strength runs against random-legal** (`S/strength/strength50.out`):

| Bot | Share | 95% interval | Won, lost, drawn, errors | Replays | Ended early | Lethal plans | Refused lethal | CPU |
|---|---|---|---|---|---|---|---|---|
| Regular | 0.82 | [0.74, 0.89] | 82, 18, 0, 0 | 5,910 | 592 (10.0%) | 26 | 1 | 5.5 s |
| Hard | 0.82 | [0.74, 0.89] | 82, 18, 0, 0 | 19,173 | 1,921 (10.0%) | 27 | 1 | 8.7 s |

- One replay in ten ended early. Almost all of these stopped at an action that names a card drawn in world 1.
- Hard and Regular measure the same here because no Duel turn fills either budget: both search the turn's whole tree.
- So the Duel cannot rank Hard above Regular. Hard against Regular measured 0.52 [0.50, 0.55] over 30 pairs, at 20 life with one list.

**The floor, before and after.** The "before" runs reverse this unit's change to `bench.py`.

| Run | Before | After |
|---|---|---|
| Pile, random against random, 30 pairs | 0.5 [0.5, 0.5]; 30 of 30 pairs one game | 0.5 [0.417, 0.583]; 4 of 30 |
| Duel, Regular against Regular, 50 pairs | 0.5 [0.5, 0.5]; 50 of 50 | 0.52 [0.50, 0.55]; 28 of 50 |
| SCP, legacy against legacy (the mirror test, 200 pairs) | 0.5 [0.5, 0.5] | unchanged, because the legacy tiers draw nothing on their seed |

## Test ids added

There are 53 new ids, all in `tests/ai/core/`, and all passed at the head (Proof 1, Proof 8):

- `test_bench.py::test_a_random_legal_floor_run_has_an_interval_of_nonzero_width`
- `test_determinize.py::test_a_count_that_does_not_match_or_a_card_the_list_lacks_raises`
- `test_determinize.py::test_determinize_imports_nothing_from_the_engine`
- `test_determinize.py::test_the_deal_is_canonical_whatever_order_the_seen_cards_come_in`
- `test_determinize.py::test_the_deal_is_the_list_minus_the_seen_cards_in_list_order`
- `test_digest_facts.py::test_a_facts_only_game_hashes_its_facts`
- `test_digest_facts.py::test_facts_naming_seat_0_and_seat_1_differ[hearthstone]`
- `test_digest_facts.py::test_facts_naming_seat_0_and_seat_1_differ[mtg]`
- `test_digest_facts.py::test_facts_that_are_not_json_values_raise[hearthstone]`
- `test_digest_facts.py::test_facts_that_are_not_json_values_raise[mtg]`
- `test_digest_facts.py::test_ids_inside_facts_are_renumbered[hearthstone]`
- `test_digest_facts.py::test_ids_inside_facts_are_renumbered[mtg]`
- `test_digest_facts.py::test_no_facts_is_todays_digest[hearthstone]`
- `test_digest_facts.py::test_no_facts_is_todays_digest[mtg]`
- `test_digest_facts.py::test_two_duel_positions_that_differ_only_in_energy`
- `test_duel.py::test_ending_with_six_cards_asks_for_a_discard`
- `test_duel.py::test_random_legal_play_always_reaches_an_outcome_or_a_cap`
- `test_duel.py::test_redeal_and_the_view_see_the_same_hidden_cards`
- `test_duel.py::test_the_rules_as_the_docstring_states_them`
- `test_evaluate.py::test_a_missing_or_extra_weight_raises_naming_it[weights0-missing ['board']]`
- `test_evaluate.py::test_a_missing_or_extra_weight_raises_naming_it[weights1-extra ['tempo']]`
- `test_evaluate.py::test_an_unknown_top_level_key_or_a_missing_plan_raises`
- `test_evaluate.py::test_load_reads_the_plan_and_vector_agrees_with_the_score`
- `test_fork.py::test_fork_world_copies_only_a_world[hearthstone]`
- `test_fork.py::test_fork_world_copies_only_a_world[mtg]`
- `test_planner.py::test_a_lethal_that_needs_the_search_worlds_draw_is_refused`
- `test_planner.py::test_a_line_with_a_scout_in_the_middle_is_executed_up_to_the_scout`
- `test_planner.py::test_a_plan_spends_exactly_its_budget[hard]`
- `test_planner.py::test_a_plan_spends_exactly_its_budget[regular]`
- `test_planner.py::test_a_refused_lethal_line_adds_one_replay_per_other_world`
- `test_planner.py::test_an_enabled_action_that_apply_refuses_is_a_port_bug`
- `test_planner.py::test_choose_scores_each_option_in_each_world_and_discards_the_least_valued_card`
- `test_planner.py::test_choose_with_a_solver_deals_one_world_and_copies_nothing_else`
- `test_planner.py::test_choose_with_one_enabled_option_deals_nothing`
- `test_planner.py::test_lethal_on_board_is_found_by_the_lethal_pass`
- `test_planner.py::test_one_enabled_action_is_returned_without_a_deal`
- `test_planner.py::test_the_planner_copies_only_through_fork_for_seat_and_fork_world`
- `test_planner.py::test_the_same_seed_gives_the_same_plan`
- `test_planner.py::test_the_same_seed_gives_the_same_plan_under_two_hash_seeds_and_any_id_order`
- `test_planner.py::test_two_true_states_with_one_view_get_one_choice`
- `test_planner_bot.py::test_a_clock_past_the_ceiling_stops_the_plan_early[0.02]`
- `test_planner_bot.py::test_a_clock_past_the_ceiling_stops_the_plan_early[1.0]`
- `test_planner_bot.py::test_a_turn_with_no_chance_action_is_one_plan_played_whole`
- `test_planner_bot.py::test_after_a_scout_the_bot_plans_again_in_the_same_turn`
- `test_planner_bot.py::test_planner_imports_no_server_code`
- `test_planner_bot.py::test_re_plans_share_twice_the_plans_copies`
- `test_planner_bot.py::test_regular_beats_random_legal_on_the_duel`
- `test_planner_bot.py::test_the_bot_takes_lethal_on_board_and_wins_that_turn`
- `test_planner_bot.py::test_with_no_clock_the_bot_reads_no_time`
- `test_port.py::test_an_action_with_every_field_set_is_json_able_and_hashable`
- `test_port.py::test_the_new_fields_come_last_with_defaults`
- `test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds[hearthstone]`
- `test_redeal.py::test_two_orders_of_same_named_hidden_cards_deal_identical_worlds[mtg]`

## Test outcomes changed

None. No existing id changed outcome (Proof 8). No test was deleted.

## Choices the brief left open

- **The mark** is an attribute on the game object, `_core_world_seat`, holding the seat.
- **Replays match by `Action.id`.** A replay looks for the id among the world's enabled actions and applies that world's own `Action`. `PlannerBot`'s queue matches the same way and returns the true game's `Action`.
- **The refused lethal line** is a candidate, scored by its mean over all worlds, and takes no replay slot. The best `replay_lines` other lines are replayed beside it. So item b's replay copies are `replay_lines × (W − 1) + (W − 1)`, as the brief counts them.
- **Candidates when the beam stops** are the ended lines and the open ones: the children made so far, and the frontier lines not yet expanded. A line that was expanded whole is represented by its children.
- **A draw scores 0.** `Plan.score` is 0.0 when no line was scored: one enabled action, or a deadline before any child.
- **The deadline** is checked before deals too, because a deal is a copy.
  - All world seeds are drawn from `rng` first, so a deadline never shifts the bot's stream.
  - A deadline before world 1 plays the first enabled action in `legal` order, since there is no world to read a prior on.
  - `choose` under a deadline takes each option's mean over the worlds it got.
  - `PlannerBot` gives `choose` the clock's deadline too.
- **The re-plan cap.** A re-plan gets `min(budget.search_nodes, max(2N − spent − replays, min(REGULAR.search_nodes, budget.search_nodes)))`. The outer `min` keeps a re-plan from exceeding a plan when an earlier plan of the turn spent little. A plan with one enabled action spends 0, which would otherwise give `2S + R`. For Regular and Hard this is exactly the brief's rule.
- **`state_digest` with facts** dumps the renumbered value with sorted keys, so the key order of a facts dict does not matter. A facts-only game is hashed as sorted-key JSON. `facts=None` on such a game raises `ValueError`, because it has nothing else to hash.
- **`PortError`** names the port's broken contract.
- **Lint.** `__init__.py` lists its exports in `__all__`.
- **Test files.**
  - The `fork_world` test sits beside the fork tests in `test_fork.py`.
  - The redeal tie sits beside the same-view test in `test_redeal.py`.
  - The `Action` checks are in a new `test_port.py`.
  - The fixture's rules are in `test_duel.py`.
- **The Duel's facts** hold turns taken and the battlefield's owners, beside energy and whose turn it is. The digest reads no owner (see "Breaks met").

## Not done

Nothing the brief asked is left undone. There are three departures from its letter, each covered above:

- The Duel's life and lists differ from the starting point, to meet Proof 4l's threshold as found.
- Proof 4n reverses `__init__.py` together with `fork.py`.
- Proof 4d adds an in-process id-order check, so that the raw-id mutation fails by construction rather than by uuid luck.

## Breaks met that belong to another unit

- **SCP-6:** `scp_digest` (`tests/test_scp_actions.py:138-139`) renumbers SCP's facts in a walk of their own, so `active_player` is `#1` whichever seat it names. Probed at the head:
  - `renumber({"active_player": a}, ids)` and `renumber({"active_player": b}, ids)` both give `{'active_player': '#1'}`;
  - `state_digest(g, {"active_player": a})` and `state_digest(g, {"active_player": b})` differ.

  SCP-6 moves SCP onto `GamePort.facts` and `state_digest(game, port.facts(game))`.
- **Every port unit (MTG-9, HS-9, PKM-8, YGO-10, SCP-6, CLK-B1, DEP-10, FIN-9, MC-11; CATS-6):** `state_digest` reads no card's owner or controller. On a shared battlefield, a Grunt of seat 0's and one of seat 1's give one digest. Probed: equal without facts, different with the Duel's facts. A port with a shared battlefield should put controllers in `facts`. Otherwise its beam merges positions that differ in who controls a card.
- **PKM-8:** fill `facts` with damage counters and attached Energy (PLAN §4.9 item 26).
- **Port units, a note for the budget table (PLAN §5):** replays match actions by id. A line that plays a card drawn in world 1 therefore stops at that card in the other worlds. On the Duel, 10% of replays ended early this way. A port whose actions name hidden cards by object id will see the same.
- **CATS-7 and the other Hard-bot units:** the Duel cannot separate Hard from Regular, because no turn fills either budget. It is not a benchmark for a Hard bot.
- **SCP-4 (this wave):** it changes SCP's engine, so `test_bench.py`'s SCP numbers and Proof 3's JSON may move on the merged head. Proof 3 compares the base and the head of this branch only.
