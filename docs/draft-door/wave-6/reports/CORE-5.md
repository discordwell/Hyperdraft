# CORE-5 report: the planner keeps the order that takes its chance action last, and a turn's re-plans stay inside their cap

Branch `hd-w6/CORE-5`, cut at `8ea9e5a81` (hd-bots: `910384974` plus the wave-6 briefs; no source file differs). Scratch files are under `<scratch>/hd/w6/CORE-5/`.

## What a caller sees now

- Of the lines that reach one position in the search world, the planner keeps the one that takes its chance action latest. On the Duel, with Scout and Grunt in hand and 3 energy, the bot plays Grunt and then Scout; at the base it played Scout first.
- Two lines that take their chance actions in a different order are never merged (step 3, kept). Both are replayed in the other worlds when they rank in the top `replay_lines`, and the one that holds up there wins: on the step-3 toy game the bot draws before it runs a cell that may hold a trap.
- For a budget under Regular's 96 search nodes, a turn's plans spend at most `2 × N(budget)` copies: 100 of 100 with a 48-node budget (154 at the base), 60 of 60 with SCP's Hard Foundation budget (130 at the base). Budgets at or above Regular's keep PLAN §1.4 step 5's rule: `test_re_plans_share_twice_the_plans_copies` still gives `[256, 256, 96]`.
- When the cap cannot pay one search copy, the bot deals and copies nothing more that turn. It plays the rest of its last plan's line while each next action is enabled, then the first enabled action in `legal` order.
- No served game plays differently: no served bot plans with this planner (proof 6). SCP's new bots, which only the ladder seats, now spend about half the copies per turn and play differently (step 4).

## Commits (in order)

| Commit | Step | What |
|---|---|---|
| `eab4649e5` | 1 | The beam keeps, of the lines that reach one position, the one that takes its chance action latest; `test_planner_merge.py` (5 ids) |
| `10c0ebb16` | 2 | Under Regular's search nodes a turn's re-plans stay inside `2 × N`; a spent cap plays on without a deal; 3 ids in `test_planner_bot.py` |
| `1fae19962` | 3 | Lines that take their chance actions in another order are not merged; the toy game and its test in `test_planner_merge.py` |
| the commit that adds this file | | This report |

## Files changed (base to head, lines added, removed)

| File | + | − |
|---|---|---|
| `src/ai/core/planner.py` | 72 | 24 |
| `tests/ai/core/test_planner_bot.py` | 58 | 2 |
| `tests/ai/core/test_planner_merge.py` (new) | 170 | 0 |
| `docs/draft-door/wave-6/reports/CORE-5.md` (new) | 295 | 0 |

## Proofs

Each run is from the worktree root with `PYTHONPATH=.` under `nice -n 10`, on this Mac (16 cores) at load 13 to 30.

### 1. Each regression test fails at the base and passes at the head

The base run reverses only the source change in the worktree (`git diff 8ea9e5a81..HEAD -- src/ai/core/planner.py | git apply -R`), runs the test, then `git checkout -- src/ai/core/planner.py`; `git status --short` was empty after each.

**The merge (step 1)**, `tests/ai/core/test_planner_merge.py`:

```
# base
FAILED tests/ai/core/test_planner_merge.py::test_the_bot_plays_its_grunt_before_its_scout[0]
FAILED tests/ai/core/test_planner_merge.py::test_the_bot_plays_its_grunt_before_its_scout[1]
FAILED tests/ai/core/test_planner_merge.py::test_the_beam_keeps_the_grunt_first_line_and_merges_as_often_as_before
E       AssertionError: [['Scout', 'Grunt']]
3 failed, 2 passed in 13.67s
# head (eab4649e5)
5 passed in 10.44s
```

The two that pass at the base are `test_a_turn_with_no_chance_action_merges_as_at_the_base[hard|regular]`: they pin the base's plan and merges on a turn with no chance action, and hold at the head.

**The cap (step 2)**, `tests/ai/core/test_planner_bot.py`:

```
# base
E       assert 154 <= (2 * 50)
E       assert 130 <= (2 * 30)
E       assert 154 == (2 * 50)
FAILED tests/ai/core/test_planner_bot.py::test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies[48 nodes]
FAILED tests/ai/core/test_planner_bot.py::test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies[24 nodes, as SCP's Hard Foundation]
FAILED tests/ai/core/test_planner_bot.py::test_once_the_turns_cap_is_spent_the_bot_deals_nothing_and_still_ends_its_turn
3 failed in 7.05s
# head (10c0ebb16), with test_re_plans_share_twice_the_plans_copies
4 passed in 8.28s
```

**The toy game (step 3)**, `test_planner_merge.py::test_lines_that_draw_and_run_in_either_order_are_both_replayed_and_the_draw_first_one_is_played`:

```
== base
E       AssertionError: assert (['Run', 'Draw'] == ['Draw', 'Run']
1 failed in 8.01s
== steps 1 and 2 only (git diff 10c0ebb16..HEAD -- src/ai/core/planner.py | git apply -R)
E       AssertionError: assert (['Run', 'Draw'] == ['Draw', 'Run']
1 failed in 4.71s
== head (1fae19962)
1 passed in 4.62s
```

### 2. The core's tests

`python3 -m pytest -q -p no:cacheprovider tests/ai/core` at `1fae19962`:

```
115 passed in 503.27s (0:08:23)
```

The base has 106 there (the base suite file); the 9 more are this unit's (below). The time is this Mac's wall time at load about 15 with `nice -n 10` (152 s of user CPU). No CORE-3 planner test changed in body.

### 3. The planner's users

Step 0.1 at the base (`step0_1_base.txt`):

```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/ai/clankers tests/ai/mtg/test_combat_model.py
905 passed, 7 skipped, 2 xfailed in 81.86s (0:01:21)
```

At the head (`1fae19962`, `proof3.head.txt`):

```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/scp tests/ai/clankers tests/ai/mtg tests/ai/cats -rfE
2121 passed, 7 skipped, 4 xfailed in 1677.36s (0:27:57)
```

The base suite file has the same counts for these four folders (`tests/ai/scp` 237 passed; `tests/ai/clankers` 193 passed, 7 skipped, 2 xfailed; `tests/ai/mtg` 1,433 passed, 2 xfailed; `tests/ai/cats` 258 passed). No outcome changed, so no test of another unit's file flips.

### 4. The mutation check

`<scratch>/hd/w6/CORE-5/mutate.py` breaks one thing at a time, runs `tests/ai/core/test_planner.py`, `test_planner_bot.py` and `test_planner_merge.py`, and restores with `git checkout -- src/ai/core/planner.py` (clean after the runs).

| Mutation | Result | Tests that failed |
|---|---|---|
| The merge keeps the first reached (`if False:` for the replacement) | 3 failed, 30 passed | `test_the_bot_plays_its_grunt_before_its_scout[0]`, `[1]`, `test_the_beam_keeps_the_grunt_first_line_and_merges_as_often_as_before` |
| The merge keeps the earliest chance action (`>` to `<`) | 3 failed, 30 passed | the same three |
| The floor is `min(REGULAR.search_nodes, budget.search_nodes)` again (the base's `_next_budget`) | 3 failed, 30 passed | `test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies[48 nodes]`, `[24 nodes, as SCP's Hard Foundation]`, `test_once_the_turns_cap_is_spent_the_bot_deals_nothing_and_still_ends_its_turn` |
| A re-plan with nothing left deals a world (`return None` to a 0-node, 1-world budget) | 1 failed, 32 passed | `test_once_the_turns_cap_is_spent_the_bot_deals_nothing_and_still_ends_its_turn` |
| Lines merge across chance orders again (the key's chance ids to `()`) | 1 failed, 32 passed | `test_lines_that_draw_and_run_in_either_order_are_both_replayed_and_the_draw_first_one_is_played` |

### 5. The core's rules

```
$ python3 -m pytest -q -p no:cacheprovider tests/ai/core/test_planner.py::test_the_planner_copies_only_through_fork_for_seat_and_fork_world tests/ai/core/test_planner_bot.py::test_planner_imports_no_server_code tests/ai/core/test_seeds.py::test_core_never_calls_the_global_random -v
3 passed in 5.92s
```

The planner still copies only through `fork_for_seat` and `fork_world`, imports no server code, calls no global `random` and reads no clock; the spent path deals nothing.

### 6. No served game changes

```
$ python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/play -rfE
83 passed in 829.62s (0:13:49)
```

The base suite file has the same: 15, 2 and 66 passed. No recording or corpus changed, none was written, and none is committed.

### 7. No new lint

```
$ ruff check --select F --output-format concise src/ai/core/planner.py tests/ai/core   # head
All checks passed!
$ (the same in a tree of the base's files)
All checks passed!
```

### 8. suite_diff

Against the wave's base files (`<scratch>/hd/base6/base.xml`, `base_direct.txt`; the box's `249 failed, 19894 passed, 223 skipped, 156 xfailed`), at `1fae19962` (the last code commit; this report's commit adds only this file), on the suite box.

Three box runs, in order:

1. The prompt's command with the label `after`, and before it the same with the label `CORE-5-after`: the box gave the new worktree a YARD-only sparse checkout, so pytest found no `tests/` (`No files were found in testpaths`), exited 2 with 10 collection errors from `art-runs/` and `docs/yard/` in 10 s, and every direct file was "missing" (`suite_diff.broken.txt`: 20,522 base ids, 10 after). Not a result.
2. `<scratch>/hd/w6/CORE-5/remote_suite_core5.sh` (the script plus `git -C $wt sparse-checkout disable` in its own worktree, as CORE-4's copy does), label `CORE-5-after`: `253 failed, 19899 passed, 223 skipped, 156 xfailed`. Besides the 9 new ids, 8 differed (`suite_diff.full-checkout.txt`): `tests/play/test_walk_depths.py::test_the_committed_corpus_is_a_fresh_walk[20]`, `[35]`, `[40]` and `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`, `[minecraft]` passed to failed, each at `hand[0].image_url: NoneType != str`; `tests/test_pinned_art.py`'s two tests failed to passed; and `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` passed to failed. The whole checkout holds the card art (as LFS pointer files), and Minecraft's cards set `image_url` for every picture that exists on disk (`src/cards/minecraft/__init__.py:43-55`), which the recordings, made without the art, do not hold; the pinned-art checks find their pictures.
3. `<scratch>/hd/w6/CORE-5/remote_suite_core5b.sh`, the same with the worktree's sparse list set to this run's (`src tests frontend/src frontend/public/sounds scripts docs data prompts codex-pokemon-strategy .claude`) in place of `disable`, label `CORE-5-after`; the files copied to `after.xml`, `after_direct.txt`, and `after.head` = `1fae199620b19e215b2c8b0d07f75b2b3a313dac`:

```
$ tail -1 after.pytest.log
250 failed, 19902 passed, 223 skipped, 156 xfailed, 50 warnings in 3195.79s (0:53:15)
$ python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/CORE-5/after.xml --deleted --direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/CORE-5/after_direct.txt
CHANGED  tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure
NEW      tests.ai.core.test_planner_bot::test_once_the_turns_cap_is_spent_the_bot_deals_nothing_and_still_ends_its_turn: passed
NEW      tests.ai.core.test_planner_bot::test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies[24 nodes, as SCP's Hard Foundation]: passed
NEW      tests.ai.core.test_planner_bot::test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies[48 nodes]: passed
NEW      tests.ai.core.test_planner_merge::test_a_turn_with_no_chance_action_merges_as_at_the_base[hard]: passed
NEW      tests.ai.core.test_planner_merge::test_a_turn_with_no_chance_action_merges_as_at_the_base[regular]: passed
NEW      tests.ai.core.test_planner_merge::test_lines_that_draw_and_run_in_either_order_are_both_replayed_and_the_draw_first_one_is_played: passed
NEW      tests.ai.core.test_planner_merge::test_the_beam_keeps_the_grunt_first_line_and_merges_as_often_as_before: passed
NEW      tests.ai.core.test_planner_merge::test_the_bot_plays_its_grunt_before_its_scout[0]: passed
NEW      tests.ai.core.test_planner_merge::test_the_bot_plays_its_grunt_before_its_scout[1]: passed
20522 base ids, 20531 after, 10 differences
```

The 9 new ids are this unit's, all passed; no id was deleted and every direct file exits as at the base. The one other difference, `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`, is not this change's. The test runs `python3 -m pytest` on a one-line test in a subprocess; on the box it now fails in 0.019 s (0.905 s and passed at the base), the same in runs 2 and 3, and `src/server/auto_repair.py` imports nothing of the planner. Rerun on this Mac, as the rule for a differing id says, with the other 7 ids of run 2 (`rerun.base.txt`, `rerun.head.txt`; the base by `git apply -R` of the planner's diff in the worktree, restored after):

```
== base run 1
FAILED tests/test_pinned_art.py::test_each_pin_names_a_folder_that_holds_every_picture_its_build_ships
FAILED tests/test_pinned_art.py::test_the_check_catches_a_freeze_older_than_the_build
2 failed, 6 passed in 179.18s (0:02:59)
== base run 2
(the same two) 2 failed, 6 passed in 193.40s (0:03:13)
== head run 1
(the same two) 2 failed, 6 passed in 213.09s (0:03:33)
== head run 2
(the same two) 2 failed, 6 passed in 115.58s (0:01:55)
```

Each of the 8 has one outcome at the base and at the head, `test_verify_fix_runs_pytest_when_test_exists` passing in all four runs, and the pinned-art pair failing as at the box's base. A guess, not checked (I ran nothing else on the box): the box's `python3` on the run's `PATH` no longer imports pytest.

## Step 0's probe table, at the base and at the head

`<scratch>/hd/w6/CORE-5/probe0.py` (the brief writer's positions; `probe0.base.txt`, `probe0.head.txt`).

| Probe | At the base | At the head |
|---|---|---|
| Duel, hand Scout and Grunt, library top Grunt, energy 3, Regular, bot seeds 0 and 1 | line `Scout, Grunt, End`; `execute` `[Scout]`; `merged` 2; played `Scout, Grunt, End` | line `Grunt, Scout, End`; `execute` `[Grunt, Scout]`; `merged` 2; played `Grunt, Scout, End` |
| The same, library top Bolt, seed 0 | `Scout, Grunt, End`; `[Scout]`; played `Scout, Bolt, End` | `Grunt, Scout, End`; `[Grunt, Scout]`; played `Grunt, Scout, End` |
| The same, library top Ember, seeds 0 to 3 | seed 0 `Scout, Grunt, End`, `[Scout]`; seeds 1 to 3 already `Grunt, Scout, Ember, End` | seed 0 `Grunt, Scout, End`; seeds 1 to 3 `Grunt, Scout, Ember, End`; `execute` `[Grunt, Scout]` at every seed; played `Grunt, Scout, Ember, End` |
| Duel, hand Scout and Spark, energy 1 | `merged` 0: the two orders leave the graveyard in another order | the same: `merged` 0, line `Scout, Spark, End` |
| `Budget(48, 4, 2, 2)` (N = 50, cap 100), three Scouts, bot seed 1, turn 5 | five plans given 48 search nodes each; copies 50, 50, 26, 20, 8 = 154 | three plans: (48 nodes, 2 worlds, 2 lines) 50, (47, 2, 2) 49, (1, 1, 0) 1 = 100; the spies count 100 copies and 5 deals; played the same `Scout, Spark, Ember, Spark, Scout, Scout, Ember, End` |
| `Budget(24, 3, 3, 3)` (N = 30, cap 60), the same position | five plans given 24 each; copies 30, 30, 30, 30, 10 = 130 | three plans: (24, 3, 3) 30, (22, 3, 3) 28, (2, 1, 0) 2 = 60; 7 deals; played the same `Scout, Scout, Scout, Spark, Ember, Spark, Ember, End` |

### Step 0.3: SCP's trap position without `TrapGuard`

`<scratch>/hd/w6/CORE-5/probe_scp.py`: `scp-trap-bare-cell-one-card` and `-real` built with `puzzle_setup.build`, the bot seeded as `first_action` does (key `scp-trap-read`), the Hard Insurgency planner asked without `TrapGuard` (`bot.planner = bot._build(game)`, then `bot.planner.decide`), and as served for comparison. Both twins give the same rows. `*` marks a chance action.

| Bot seed | Without `TrapGuard`: action | line | merged | score | With `TrapGuard`: action |
|---|---|---|---|---|---|
| 0 | run HQ* | run HQ*, run cell 1* | 0 | 17.96 | run HQ* |
| 1 | play Sabotage* | play Sabotage*, run Research* | 0 | 7.87 | play Sabotage* |
| 2 | run HQ* | run HQ* | 0 | −0.136 | run HQ* |
| 3 | run cell 1* | run cell 1*, run HQ* | 0 | 15.66 | run HQ* |
| 4 | run cell 1* | run cell 1*, run HQ* | 0 | −6.67e8 | run HQ* |

The rows are the same at the base, after steps 1 and 2, and after step 3 (`probe_scp.base.txt`, `.step2.txt`, `.step3.txt`; `diff` prints nothing). The probe asks for the turn's first plan, which step 2 does not change, so the run after steps 1 and 2 is step 1's. The plan merges nothing in this position at SCP-7's Hard Insurgency budget (16 search nodes, beam 3, 3 worlds): SCP-7's −1.25e8 was read at an earlier budget with 8 worlds. Here the bare cell is run first at bot seeds 3 and 4 because only the top `replay_lines` lines of world 1 are replayed and every one of them runs the cell, not because of a merge. At seed 4 the chosen line scores −6.67e8: it burns out in 2 of 3 worlds and was still the best replayed line.

## As built

**The merge** (`_Search.beam`). The beam keeps one line per (position, chance order): `reached` maps `(state_digest(child, port.facts(child)), the Action.ids of the line's chance actions in order)` to the line kept for it. When a child's key is known:

- if the kept line has the child's length (it was made at this depth, so it is in this depth's `nxt` or `ended` and not yet expanded), the two are compared by `_chance_places`: the places of their chance actions, then the line's length, as a tuple. The greater wins: its first chance action later, on a tie its second, and so on, no chance action left counting as latest. On a full tie the kept line stays. The winner overwrites the kept `_Line` in place (its actions, `key`, node and score), so it takes the loser's place in `nxt` or `ended`;
- otherwise (a shorter line holds it, whose children already carry its actions) the child is dropped.

Either way `merged` counts one and the child cost its copy, so a plan spends the copies it spent before. Lines with a different chance order are new keys, kept apart, and compete by score. The comparison reads places, and the key reads ids only for equality, never for order.

**The re-plan rule** (`PlannerBot._next_budget`, `decide`). The first plan of a turn gets the budget. A re-plan, `left = 2 × N(budget) − spent`, with `spent` the turn's `Plan.search_nodes + Plan.replay_copies` (deals and `choose` not counted):

- `budget.search_nodes ≥ REGULAR.search_nodes`: unchanged, `min(budget.search_nodes, max(left − replay_lines × (worlds − 1), REGULAR.search_nodes))`.
- under it: for each shape in order, from `(worlds, replay_lines)` down: `replay_lines` from the budget's down to 1 at the budget's worlds, then the same with one world fewer, down to 2 worlds, then 1 world with no replays; the first shape whose `left − (replay_lines + 1) × (worlds − 1)` is at least 1 gives the search nodes (capped at the budget's own). The `+ 1` pays a refused lethal line's replays, so the turn stays inside the cap even then. An unspent reservation rolls over to the next re-plan, since `spent` counts what was spent.
- When no shape leaves one search copy, `_next_budget` returns None: the bot makes no plan, deals no world and copies nothing. It plays the rest of its last plan's `line` after the `execute` (kept as `_rest`) while each next action is enabled (matched by `Action.id`, as the queue is), and then the first enabled action in `legal` order. I chose this over the prior's first action because `prior(game, seat, action)` reads the game it is given, and here that is the true game: the planner reads the true game only through `port.decision`, `port.legal`, `turn(game)` and `fork_for_seat`, so a prior there could read what the seat cannot see and break "the same view, the same choice". `plan_turn`'s own fallback reads the prior on a dealt world, which this path has not dealt. On SCP the first enabled main action in `legal` order is Gain.

**Step 3: kept.** Its evidence, each item the brief names:

- `tests/ai/core` passes at `1fae19962`: 115 passed (proof 2).
- SCP's committed positions pass as served, with `TrapGuard` in place: `<scratch>/hd/w6/CORE-5/scp_positions.py` asks every position of `tests/ai/scp/puzzles.yaml` through `test_bot_puzzles.first_action` at Hard over bot seeds 0 to 4 and at Regular (seed 0), and checks each twin group's one action per run: 108 of 108 pass, every twin group gives one action, `FAILED 0` (`positions.head.txt`).
- Step 0.3's probe: the same action, line, `merged` (0) and score after step 1 and after step 3, at every bot seed (above).
- The cost on SCP, on step 4's deals: steps 1 and 2 alone (`10c0ebb16`) against step 3 (`1fae19962`), the same 8 Hard and 8 Regular games, every game's digest equal, so step 3 changed no move there. `merged` per plan falls for the Hard Insurgency, 0.261 to 0.091 (88 plans), and is unchanged for the Hard Foundation (0.193, 161 plans) and at Regular (Foundation 0.241, Insurgency 0.109). The beam is not crowded by orders of one set of actions: at Hard, of 495 lines replayed over 165 plans, 4 end at a search-world position that another line replayed in the same plan also ends at, in 2 plans (at most 2 in a plan); at `10c0ebb16` it is 0 of 495, as it must be when equal positions always merge (`scp_bench.py --crowding`).

## Step 4: what it changes on SCP

The deals of `bench.run(bench.load("scp"), <tier>, "random", 4, run_seed=101)`, the tuning seeds, at the base and at the head, through `<scratch>/hd/w6/CORE-5/scp_bench.py` (it wraps each new bot's `decide` to keep its `record` and each call's `time.thread_time`), at `nice -n 19` on this Mac, one run at a time; the base from a `git archive` of `8ea9e5a81`'s `src`, `tests` and `data`. Summaries by `analyze.py`; the JSON files are `step4/{base,step2,head}.{hard,regular}.json`. In each pair of games the new bot is the Foundation (Site-19 Containment) in one and the Insurgency in the other, against random-legal, so each row is 4 games. A turn is one of the new bot's own turns (one with a `main` decision); its CPU is the sum of its `decide` calls that turn.

| Tier, faction | Run | Turns | Plans per turn, mean (max) | Copies per turn p50 / p95 / max | Cap `2 × N` | `merged` per plan | CPU per turn p50 / p95 | CPU per copy |
|---|---|---|---|---|---|---|---|---|
| Hard, Foundation | base | 92 | 3.55 (5) | 60 / 120 / 120 | 60 | 0.281 | 3.75 / 7.73 s | 58.5 ms |
| Hard, Foundation | head | 55 | 2.93 (3) | 60 / 60 / 60 | 60 | 0.193 | 3.15 / 3.60 s | 49.4 ms |
| Hard, Insurgency | base | 19 | 4.26 (5) | 88 / 88 / 90 | 44 | 0.420 | 5.22 / 8.25 s | 68.6 ms |
| Hard, Insurgency | head | 31 | 2.84 (3) | 44 / 44 / 44 | 44 | 0.091 | 2.23 / 4.19 s | 53.2 ms |
| Regular, Foundation | base | 70 | 4.71 (5) | 56 / 56 / 56 | 28 | 0.070 | 3.11 / 3.72 s | 55.4 ms |
| Regular, Foundation | head | 49 | 2.88 (3) | 28 / 28 / 28 | 28 | 0.241 | 0.217 / 0.274 s | 8.1 ms |
| Regular, Insurgency | base | 28 | 4.57 (5) | 40 / 40 / 40 | 20 | 0.328 | 2.05 / 3.54 s | 61.0 ms |
| Regular, Insurgency | head | 38 | 2.89 (3) | 20 / 20 / 20 | 20 | 0.109 | 0.166 / 0.637 s | 13.7 ms |

- **Copies.** At the base each re-plan got the whole budget, so every turn of more than two plans passed the cap (a Hard Foundation turn up to 4 plans of 30 copies). At the head no turn passes it. The plans a turn made, as (search nodes, worlds, replay lines) given: Hard Foundation (24, 3, 3), then (22, 3, 3) in 53 of 55 turns, then (2, 1, 0) in 53; Hard Insurgency (16, 3, 3), then (14, 3, 3) in 27 of 31 turns (12 in 2), then (2, 1, 0) in 28; Regular Foundation (12, 2, 2), (11, 2, 2) in 46 of 49, (1, 1, 0) in 46; Regular Insurgency (8, 2, 2), (7, 2, 2) in 35 of 38 (6 in 1), (1, 1, 0) in 36. After the third plan the cap is spent, and the turn's later actions follow that plan's line, then Gain (SCP's first enabled action in `legal` order). SCP's lines are short (a beam of 2 or 3 at 8 to 24 nodes reaches the second action), so its turns re-plan after one or two actions even with no chance action, and a turn's last actions are now played this way (I did not count how many: the record keeps plans, not which decisions the queue answered).
- **CPU.** This Mac's readings at load 12 to 16, `nice -n 19`, labelled as such; no time bound is read from them. They do not compare across runs: the CPU one copy costs moved from 8 to 69 ms between runs of the same code (the head's Regular run read 8.1 ms a copy, the base's 55.4), as the scheduler put the low-priority process on slower or faster cores. Copies per turn is the cost that compares; a Hard turn's CPU on the reference machine is SCP-8's to read with CORE-4's meter.
- **Games.** Every game's digest differs from the base at both tiers, and every move difference comes from steps 1 and 2: step 3 changed no game (its runs' digests equal those of `10c0ebb16`). Hard: the new Foundation won 2, drew 2 at the 66-turn cap and lost 0 at the base, and won 3 and lost 1 at the head (the two capped deals were won by containment in 21 and 37 turns; the Black Queen Cell deal was lost by liberation in 26); the new Insurgency won all 4 both times. Regular: the Foundation won 2 and lost 2 at the base, won 3 and lost 1 at the head; the Insurgency won all 4 both times. Four games a cell do not measure strength; SCP-8 reads its bar on this planner.

## Test ids added, changed in body, or replaced

Added (all pass at the head):

- `tests/ai/core/test_planner_merge.py::test_the_bot_plays_its_grunt_before_its_scout[0]`, `[1]`: the regression test of the merge.
- `tests/ai/core/test_planner_merge.py::test_the_beam_keeps_the_grunt_first_line_and_merges_as_often_as_before`: the beam's kept line and `merged` (2, as at the base).
- `tests/ai/core/test_planner_merge.py::test_a_turn_with_no_chance_action_merges_as_at_the_base[hard]`, `[regular]`: a wide turn with no chance action gives the base's line, `merged` (14 and 44), search nodes and score.
- `tests/ai/core/test_planner_merge.py::test_lines_that_draw_and_run_in_either_order_are_both_replayed_and_the_draw_first_one_is_played`: step 3's toy game.
- `tests/ai/core/test_planner_bot.py::test_under_regulars_search_nodes_a_turns_plans_stay_inside_twice_a_plans_copies[48 nodes]`, `[24 nodes, as SCP's Hard Foundation]`: the regression test of the cap, copies counted by `Spies` and by `record`.
- `tests/ai/core/test_planner_bot.py::test_once_the_turns_cap_is_spent_the_bot_deals_nothing_and_still_ends_its_turn`.

Changed in body: none. `test_planner_bot.py` gained an import (`Budget`, `Spies`) and the helper `three_scouts`; `test_re_plans_share_twice_the_plans_copies` keeps its own copy of the position, unchanged. Replaced: none. Flipped in another unit's file: none (proofs 3 and 6).

## What later units read from this one

For SCP-8, FIN-9, DEP-10, MTG-11, HS-9 and PKM-8.

**The merge.** The beam merges two lines only when they reach one position (`state_digest` with the port's `facts`) and take the same chance actions, by `Action.id`, in the same order. Of two such lines of one depth, it keeps the one whose chance actions come later; on a full tie, the first reached. Lines with another chance order stay apart and compete by score, so orders of one set of draws and reveals can take several of a plan's top lines. On SCP at Hard, where draws and runs are all chance actions, that was 4 of 495 replayed lines (step 3's evidence); a port with many commuting chance actions and a wider beam should read it again. `merged` counts each child dropped or replaced; a plan spends exactly the copies it did.

**The re-plan rule.** A turn's first plan gets the budget. With `search_nodes` at or above 96, a re-plan gets what is left of `2 × N(budget)` after its replays, never less than 96 search nodes and never more than the budget's own (PLAN §1.4 step 5, unchanged; such a turn may pass the cap). Under 96, the turn never passes `2 × N(budget)` copies, a refused lethal line's replays included: a re-plan sets its replays aside first, `(replay_lines + 1) × (worlds − 1)`, and gets the rest as search nodes; when that is under one copy it replays fewer lines, then deals fewer worlds, down to one world. When even that leaves no copy, the bot deals and copies nothing more that turn: it plays its last plan's line on while each action is enabled, then the first enabled action in `legal` order. A port whose lines are shorter than its turns (the beam does not reach the turn's end) re-plans after each `execute` even with no chance action, so under 96 search nodes its later actions in a turn may be played this way: put a strong action first in `legal` order, or set a budget whose cap covers the turn.

## What this brief asked that I did not do

- **The suite run, as worded.** The prompt's `remote_suite.sh ... after` ran and gave no result: the box checked out no `tests/` (proof 8, "Breaks"). Proof 8 reads a run made the same way on the same box and base files by a copy of the script that sets the run's worktree to this run's sparse list (two added lines) and uses the label `CORE-5-after`.
- **Step 4's CPU times** are this Mac's at `nice -n 19`, and a copy's CPU moved by up to 8.5 times between runs, so they do not compare across runs; copies do. The reading on the reference machine is SCP-8's, with CORE-4's meter.
- Everything else the brief asks is done.

## Breaks for other units

- **SCP-8, `src/ai/scp/bot.py:31-34`.** The sentence "Since the plans of a turn share a cap that never falls below the plan's own search nodes when those are under 96 (``PlannerBot._next_budget``), each re-plan here gets the whole budget." is false since step 2. New wording for it: "With PLAN's presets (256 search nodes, at or above Regular's 96) a re-plan never gets fewer than 96 search nodes, so such a turn may pass its cap of twice a plan's copies. With the budgets below, all under 96, the cap holds (CORE-5, ``PlannerBot._next_budget``): a turn is the full plan, a re-plan with what is left once its replays are set aside, at most one more plan of a node or two on one world, and then the rest of the last plan's line, then Gain."
- **SCP-8, `src/ai/scp/plans.py:7-12`.** New wording: "Why the search misses it. The planner searches one dealt world and replays only its top ``replay_lines`` lines in the others. Where that world deals a real anomaly into the bare cell, every top line runs it, so no line that draws first is a candidate, and the bot runs into the trap the other worlds deal. Until CORE-5 the digest merge also kept the run-first order of a draw and a run, since its parent ranked higher; lines that take their chance actions in another order are now kept apart. Measured by SCP-7 on ``scp-trap-bare-cell-one-card`` at Hard with 8 worlds, bot seed ``seed_for(1, id, 0)``: the plan ran the cell and scored -1.25e8 (it burns out in one world of eight). At Hard's 16 search nodes, beam 3 and 3 worlds the plan merges nothing there; without this guard it runs the cell first at bot seeds 3 and 4 of 0 to 4 (-6.67e8 at seed 4), at the base and on CORE-5's planner alike."
- **SCP-8, whether step 0.3's probe still runs the bare cell without `TrapGuard`:** yes, at bot seeds 3 and 4 (not at 0, 1 or 2), the same as at the base; with `TrapGuard` it never does. The merge is not what runs it at SCP's budget: only the top lines of world 1 are replayed. Whether `TrapGuard` earns its place is SCP-8's call on its bar.
- **SCP-8, SCP's budgets.** The per-turn cap now binds for every SCP budget (all under 96 search nodes): a turn spends half the copies it did, and its late actions are played without a search (step 4's table). Every step-4 game changed. SCP-8's bar and budgets are read on this planner.
- **FIN-9, DEP-10, MTG-11, HS-9, PKM-8:** a budget under 96 search nodes now binds its turn's cap ("What later units read from this one").
- **Coordinator (the suite box).** A new worktree on the box, made from its main checkout, gets a YARD-only sparse checkout (`yard`, `docs/yard`, `art-runs`; seen in another session's box command, which runs `git sparse-checkout set yard docs/yard art-runs` there). `remote_suite.sh` then finds no `tests/`: pytest exits 2 with 10 collection errors from `art-runs/` and `docs/yard/`, and every direct file is "missing". My runs with the label `CORE-5-after` and then, as the prompt says, `after` both failed so, in 10 s. They left on the box the worktrees `hd/wt/CORE-5-after` and `hd/wt/after` (sparse), the branches `hd-suite/CORE-5-after` and `hd-suite/after`, and their `hd/out/` folders; I touched nothing else there. A copy that disables the sparse checkout in its own worktree (as CORE-4's copy does) checks out the card art, which changes 7 ids against the base (proof 8, run 2); the run proof 8 reads sets the worktree to this run's sparse list instead (`remote_suite_core5b.sh`). On that run `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` fails on the box (it passed there at the base, and passes on this Mac at the base and the head). Also: one label `after` for every unit makes two units that run at once share `hd/wt/after` and `hd/out/after` (the second's checkout and `rm -rf` land under the first's run).
