# DEP-13 report: the medium Depths bot saves for the body its ratio skips and lands it in Regroup

Base `360f486bf` (branch `hd-w4/DEP-13`). Every command ran from the unit's worktree root with `PYTHONPATH=.`; scratch files (scripts, logs, recordings) are in the run's scratch folder under `hd/w4/DEP-13/`, outside the repository.

## Commits

| Commit | Step | What |
|---|---|---|
| `c90432e1f` | 1 | `_ability_can_activate` reads `once_per_game_used` for an Exhaust ability, as `depths.activate_ability` does. Tests 1-4 of the new file. |
| `6937e81c5` | 2 | The medium Maneuver keeps the kept body's charges; Regroup deploys the kept body first once payable. Tests 5-9. `_regroup_pick_skipped_body` folded into `_medium_regroup`. |
| `b46fb7060` | 3 | The tournament wrapper's `choose_regroup_action` calls `self.inner.choose_regroup_action`. |
| `06ea69a1f` | — | This report (the suite ran at this commit). |
| last | — | The report's suite section. |

## Files changed (`360f486bf..b46fb7060`)

| File | + | − |
|---|---|---|
| `src/ai/depths_adapter.py` | 117 | 82 (about 45 of each are the Maneuver rules re-indented under one `with`) |
| `tests/test_depths_bot_regroup.py` (new) | 188 | 0 |
| `scripts/new_set/_adapters/depths_tournament_adapter.py` | 1 | 1 |

## What a player sees now

- A medium or hard bot holding Black Demon X-7 (Deep Strike) or Fleet Admiral Yamamoto (Carrier) stops spending the charges that body costs, across turns, and deploys it in its second main phase once the pools hold its cost above the Sonar reserve. In 22 seeded `/bot-game` games, Yamamoto landed in Regroup in 4 of the 8 Carrier games (0 at the base). Black Demon X-7 landed in none of the 7 Deep Strike games (see "Why the Demon lands less often").
- While it saves, the bot plays only what it can pay above the saved charges.
- Tournament play (the `/new-set` balance adapter) answers Regroup with the bot's Regroup policy, as the server does.

## The policy as built

- **The kept body** (`_kept_body`, module level): among the Vessels in the seat's hand whose `_value_ratio` is below `MEDIUM_DEPLOY_VALUE_RATIO` (1.5), the one with the most printed hull, ties to the higher printed power (first in hand order on a full tie), affordable or not. In the served decks only Black Demon X-7 (`{4T,4S}`, 6/4, ratio 1.25) and Fleet Admiral Yamamoto (`{6T,2S}`, 3/8, ratio 1.375) qualify. It reads printed characteristics and `parse_charge_cost` only, so it builds no `Event` and draws no id.
- **Which charges, in which phases**: in `_medium_maneuver`, so in both main phases (Maneuver, and Regroup when Regroup falls through to the rules), the rules run inside `_withheld(player, tc=cost.torpedo, sc=cost.sonar)`, which lowers each pool by `min(pool, fixed cost in that pool)` and restores it in a `finally`. A hybrid or X part of the cost is not kept (no served body has one). With no kept body the withheld amounts are 0 and every choice is the base's.
- **Regroup's order** (`_medium_regroup`): (1) lower Sonar by `_regroup_sonar_reserve` (unchanged rule, now through the same `_withheld`); (2) if the kept body is payable from what is left, count the call against the `"regroup"` cap (`_note_action_call`) and answer `DeployVessel` for it (`Done` once the cap is spent); (3) otherwise run the Maneuver rules, which keep its charges; their `Done` ends the phase. The base's "after the rules answer Done, deploy the most-hull affordable skipped body" step is gone: the kept body is tried first instead.
- **The Exhaust check** (`_ability_can_activate`): an ability with `once_per_game` or `is_exhaust` is usable only while `once_per_game_used` is false; the `activations_this_turn` read is gone. The once-per-turn guard is unchanged (`last_activation_turn`).
- Unchanged: the easy policy, the combat policies, `_enumerate_legal_actions`, the reserve rule, the per-phase cap, the `__init__` RNG, the action dataclasses and every public name.

## Open items at the base

1. **The medium bot takes no REGROUP action in play.**
   - The verifier's `hd/w3/_close/verify/bvb.py` is not in the scratch folder (a search of the whole scratch tree for `bvb*` finds nothing). I rebuilt it as `hd/w4/DEP-13/bvb.py`: `start_bot_game` (medium against medium, `delay_ms=0`, decks dealt by the route from the global `random`), `state.rng_seed = 11` before `run_bot_game`, `random.seed(<global seed>)` and `uuid.uuid4` drawn from `random.Random("uuid4:<global seed>")` before `src` is imported (the event-log recorder's convention). Its measuring wrappers run with the id RNG saved and restored and read the reserve the policy itself computed; a game played with and without them has the same event-log digest (seeds 1, 3, 4, 5 checked). The rebuilt games do not replay the verifier's: global seed 1 gives 30 Regroup phases, one holding an event (a Wolfpack-lean Maneuver-rule action, no skipped body in either deck); global seed 2 gives 24, none holding an event (the verifier: 35 and 21, none). Both games are Wolfpack against Wolfpack-lean, so neither seat ever holds a skipped body. Five id-seed variants (`uuid4:11`, `uuid4:1`, `11`, `1`, `uuid4:20261212`) gave 30-32 and 24 phases; none matched. A guess: the verifier ran at `7b94c4506` or seeded ids differently.
   - `proto_keep.py 40 base` at the base: 0 Regroup actions in every pairing, the same table as the planner's `proto_keep.out` base row, number for number (below, proof 5).
   - Proof 4's 22 games at the base: a seat began 172 Maneuvers holding a skipped body and 0 Regroups able to pay for it; 0 bodies landed.
2. **`_ability_can_activate` misreads an Exhaust ability.** `hd/w4/DEP-13/open_item2.py` builds the ability with `make_activated_ability(..., once_per_game=True)` on a Coastal Raider, sets `once_per_game_used = True`, `activations_this_turn = 0`:

   ```
   == base
   once_per_game_used True activations_this_turn 0
   _ability_can_activate: True
   depths.activate_ability: (False, 'Already used')
   == head
   once_per_game_used True activations_this_turn 0
   _ability_can_activate: False
   depths.activate_ability: (False, 'Already used')
   ```

## Proofs

1. **Regression tests fail at the base, pass at the head.** `git diff 360f486bf..HEAD -- src/ai/depths_adapter.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider tests/test_depths_bot_regroup.py`, then `git checkout -- src/ai/depths_adapter.py` (`git status --short` empty after):

   ```
   FAILED tests/test_depths_bot_regroup.py::test_a_used_exhaust_ability_cannot_be_activated
   FAILED tests/test_depths_bot_regroup.py::test_the_medium_bot_does_not_choose_a_used_exhaust_ability
   FAILED tests/test_depths_bot_regroup.py::test_the_maneuver_keeps_the_skipped_bodys_charges_for_regroup
   FAILED tests/test_depths_bot_regroup.py::test_the_maneuver_keeps_the_charges_while_the_body_is_not_yet_affordable
   FAILED tests/test_depths_bot_regroup.py::test_a_server_bot_saves_through_maneuver_and_lands_the_body_in_regroup
   5 failed, 4 passed in 1.43s
   ```

   The 4 that pass at both are the ones the brief says hold at both: an unused Exhaust ability is usable (`_ability_can_activate` and `_medium_pick_activate`), the Raider at 6T 4S, and the hand with no skipped body. Each step's tests were also run before that step's source change: step 1 `2 failed, 2 passed`; step 2 `3 failed, 6 passed` (the server test failed with the Demon in hand: `(HAND, ..., 0)`). Head: `9 passed`.
2. **The new file passes twice** at the head: `9 passed in 1.08s`, `9 passed in 1.03s`.
3. **The Depths tests** (step 0's command, plus the new file): base `173 passed in 6.45s`; head `182 passed in 5.56s` (173 + 9). DEP-4's four Regroup tests and the 131 puzzle positions pass unchanged.
4. **The plan's measurement**: table below. The bar holds: at the head, 4 Regroup phases began with the kept body payable, and all 4 hold an action (each a `DeployVessel` of Fleet Admiral Yamamoto). Base 0 and 0.
5. **The prototype's pairings**: `PYTHONHASHSEED=0 python3 proto_keep.py 40 base` at the head gives the planner's `keep` row exactly, in every pairing and every count (table below). No pairing differs.
6. **Recordings**: `python3 -m tests.server.snapshot_recorder depths --out depths.head.json` and `PYTHONHASHSEED=0 python3 tests/test_depths_event_log_unchanged.py --out events.head.json.gz`: each equals step 0's base recording and the committed fixture (`equal`; the event log `651 events 30 turns, winner #7`). Neither recorded deck holds a skipped body, and the kept-body helper makes no query, so no id moved. Nothing re-recorded or committed.
7. **Lint**: `ruff check --select F --output-format concise src/ai/depths_adapter.py scripts/new_set/_adapters/depths_tournament_adapter.py`: `All checks passed!` at the base and at the head (also on the new test file).
8. **`ci_quick`**: `scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 depths` (planned domain `depths`, no escalation, frontend skipped): `691 passed, 1 xfailed in 7.63s`, `ci_quick: depths passed.`, exit 0.
9. **The server imports**: `python3 -c "import src.server.main"`: exit 0.
10. **suite_diff**: 9 differences, each a new id of this unit that passed ("Suite" at the end).

Step 3's proof: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_optimized_decks.py`: `9 passed in 0.60s`; `python3 -m scripts.new_set._adapters.depths_tournament_adapter --decks SUBS_deep_strike,SUBS_carrier --games 1 --out tournament.json` finished: `completed: true`, 48 turns, `error: null`, winner `SUBS_deep_strike`.

Recording test on this machine (the Linux box fails four modes at the base): `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py`: base checkout `14 passed in 30.38s`, head `14 passed in 30.08s`. `tests/test_build_yard.py` reads nothing this unit touched and was not run.

## Proof 4: 22 seeded `/bot-game` games, base (B) and head (H)

`rng_seed` 11, global seeds 1 to 22, through the rebuilt `bvb.py` (open item 1). Columns: Regroup phases; those holding any event (from the event log, `PHASE_START regroup` to its `PHASE_END`); Maneuvers begun holding a skipped body; Regroups begun with the kept body payable above the Sonar reserve; of those, holding an action; bodies landed (`name@turn/phase`, all in Regroup); won. Seven games deal Deep Strike and eight deal Carrier, so no seeds were added.

| seed | seat | deck | B rg | B rg ev | B mvr body | B rg payable | B payable ev | B landed | B won | H rg | H rg ev | H mvr body | H rg payable | H payable ev | H landed | H won |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Bot 1 | wolfpack_lean | 15 | 1 | 0 | 0 | 0 | - |  | 15 | 1 | 0 | 0 | 0 | - |  |
| 1 | Bot 2 | wolfpack | 15 | 0 | 0 | 0 | 0 | - | W | 15 | 0 | 0 | 0 | 0 | - | W |
| 2 | Bot 1 | wolfpack | 12 | 0 | 0 | 0 | 0 | - | W | 12 | 0 | 0 | 0 | 0 | - | W |
| 2 | Bot 2 | wolfpack_lean | 12 | 0 | 0 | 0 | 0 | - |  | 12 | 0 | 0 | 0 | 0 | - |  |
| 3 | Bot 1 | wolfpack_lean | 20 | 0 | 0 | 0 | 0 | - |  | 20 | 0 | 0 | 0 | 0 | - |  |
| 3 | Bot 2 | silent_hunter | 19 | 0 | 0 | 0 | 0 | - | W | 19 | 0 | 0 | 0 | 0 | - | W |
| 4 | Bot 1 | wolfpack_lean | 24 | 0 | 0 | 0 | 0 | - | W | 24 | 0 | 0 | 0 | 0 | - | W |
| 4 | Bot 2 | carrier | 23 | 0 | 1 | 0 | 0 | - |  | 23 | 0 | 1 | 0 | 0 | - |  |
| 5 | Bot 1 | deep_strike | 10 | 0 | 10 | 0 | 0 | - |  | 9 | 0 | 9 | 0 | 0 | - |  |
| 5 | Bot 2 | silent_hunter | 9 | 0 | 0 | 0 | 0 | - | W | 8 | 0 | 0 | 0 | 0 | - | W |
| 6 | Bot 1 | deep_strike | 20 | 0 | 11 | 0 | 0 | - | W | 19 | 0 | 10 | 0 | 0 | - | W |
| 6 | Bot 2 | wolfpack | 19 | 0 | 0 | 0 | 0 | - |  | 18 | 1 | 0 | 0 | 0 | - |  |
| 7 | Bot 1 | silent_hunter | 17 | 0 | 0 | 0 | 0 | - | W | 17 | 0 | 0 | 0 | 0 | - | W |
| 7 | Bot 2 | wolfpack_lean | 16 | 1 | 0 | 0 | 0 | - |  | 16 | 1 | 0 | 0 | 0 | - |  |
| 8 | Bot 1 | wolfpack_lean | 22 | 2 | 0 | 0 | 0 | - |  | 25 | 0 | 0 | 0 | 0 | - |  |
| 8 | Bot 2 | carrier | 22 | 0 | 14 | 0 | 0 | - | W | 24 | 1 | 6 | 1 | 1 | Fleet@t28/re | W |
| 9 | Bot 1 | carrier | 16 | 0 | 16 | 0 | 0 | - |  | 20 | 1 | 6 | 1 | 1 | Fleet@t11/re | W |
| 9 | Bot 2 | silent_hunter | 15 | 0 | 0 | 0 | 0 | - | W | 20 | 0 | 0 | 0 | 0 | - |  |
| 10 | Bot 1 | deep_strike | 15 | 0 | 6 | 0 | 0 | - |  | 15 | 0 | 6 | 0 | 0 | - |  |
| 10 | Bot 2 | wolfpack | 14 | 0 | 0 | 0 | 0 | - | W | 14 | 0 | 0 | 0 | 0 | - | W |
| 11 | Bot 1 | carrier | 24 | 0 | 24 | 0 | 0 | - |  | 14 | 1 | 6 | 1 | 1 | Fleet@t11/re | W |
| 11 | Bot 2 | deep_strike | 24 | 0 | 13 | 0 | 0 | - | W | 14 | 0 | 3 | 0 | 0 | - |  |
| 12 | Bot 1 | carrier | 14 | 0 | 0 | 0 | 0 | - |  | 14 | 0 | 0 | 0 | 0 | - |  |
| 12 | Bot 2 | silent_hunter | 13 | 0 | 0 | 0 | 0 | - | W | 13 | 0 | 0 | 0 | 0 | - | W |
| 13 | Bot 1 | silent_hunter | 20 | 0 | 0 | 0 | 0 | - | W | 6 | 0 | 0 | 0 | 0 | - | W |
| 13 | Bot 2 | carrier | 20 | 0 | 20 | 0 | 0 | - |  | 6 | 0 | 6 | 0 | 0 | - |  |
| 14 | Bot 1 | wolfpack | 16 | 1 | 0 | 0 | 0 | - |  | 16 | 1 | 0 | 0 | 0 | - |  |
| 14 | Bot 2 | silent_hunter | 15 | 0 | 0 | 0 | 0 | - | W | 15 | 0 | 0 | 0 | 0 | - | W |
| 15 | Bot 1 | wolfpack_lean | 18 | 0 | 0 | 0 | 0 | - |  | 18 | 0 | 0 | 0 | 0 | - |  |
| 15 | Bot 2 | wolfpack | 18 | 0 | 0 | 0 | 0 | - | W | 18 | 0 | 0 | 0 | 0 | - | W |
| 16 | Bot 1 | silent_hunter | 13 | 0 | 0 | 0 | 0 | - | W | 13 | 0 | 0 | 0 | 0 | - | W |
| 16 | Bot 2 | deep_strike | 13 | 0 | 9 | 0 | 0 | - |  | 13 | 0 | 9 | 0 | 0 | - |  |
| 17 | Bot 1 | deep_strike | 24 | 0 | 13 | 0 | 0 | - | W | 16 | 0 | 5 | 0 | 0 | - |  |
| 17 | Bot 2 | carrier | 23 | 0 | 22 | 0 | 0 | - |  | 15 | 1 | 6 | 1 | 1 | Fleet@t14/re | W |
| 18 | Bot 1 | wolfpack_lean | 15 | 0 | 0 | 0 | 0 | - | W | 15 | 0 | 0 | 0 | 0 | - | W |
| 18 | Bot 2 | wolfpack | 15 | 0 | 0 | 0 | 0 | - |  | 15 | 0 | 0 | 0 | 0 | - |  |
| 19 | Bot 1 | wolfpack | 10 | 0 | 0 | 0 | 0 | - | W | 10 | 0 | 0 | 0 | 0 | - | W |
| 19 | Bot 2 | wolfpack_lean | 10 | 0 | 0 | 0 | 0 | - |  | 10 | 0 | 0 | 0 | 0 | - |  |
| 20 | Bot 1 | wolfpack_lean | 11 | 0 | 0 | 0 | 0 | - | W | 11 | 0 | 0 | 0 | 0 | - | W |
| 20 | Bot 2 | carrier | 11 | 0 | 5 | 0 | 0 | - |  | 11 | 0 | 5 | 0 | 0 | - |  |
| 21 | Bot 1 | wolfpack_lean | 9 | 0 | 0 | 0 | 0 | - | W | 9 | 0 | 0 | 0 | 0 | - | W |
| 21 | Bot 2 | deep_strike | 9 | 0 | 8 | 0 | 0 | - |  | 9 | 0 | 8 | 0 | 0 | - |  |
| 22 | Bot 1 | wolfpack_lean | 17 | 0 | 0 | 0 | 0 | - |  | 17 | 0 | 0 | 0 | 0 | - |  |
| 22 | Bot 2 | silent_hunter | 16 | 0 | 0 | 0 | 0 | - | W | 16 | 0 | 0 | 0 | 0 | - | W |

| Totals | Regroup phases | holding an event | Maneuvers holding a body | Regroups begun payable | of those holding an action | bodies landed |
|---|---|---|---|---|---|---|
| Base | 713 | 5 | 172 | 0 | 0 | 0 |
| Head | 659 | 8 | 86 | 4 | 4 | 4 (Yamamoto, all in Regroup) |

Wins by deck (seats): base Carrier 1/8, Deep Strike 3/7, Silent Hunter 9/9, Wolfpack 5/8, Wolfpack-lean 4/12; head Carrier 4/8, Deep Strike 1/7, Silent Hunter 8/9, Wolfpack 5/8, Wolfpack-lean 4/12. At 22 games this is direction only.

The 11 games whose event log changed are exactly those where a seat held a skipped body and the keep withheld a play (5, 6, 8, 9, 10, 11, 13, 16, 17, 20, 21). Game 4 (Carrier held Yamamoto in one Maneuver, which had nothing to spend either way) and the ten games with no skipped body are byte-identical (same event-log digest).

## Proof 5: the prototype's pairings (40 seeds each, seat A holds the body)

| Pairing (A–B) | Regroup deploys of the body, prototype `keep` | built | games A landed it, prototype | built | A wins of 40, base | prototype | built |
|---|---|---|---|---|---|---|---|
| Deep Strike–Wolfpack | 11 | 11 | 10 | 10 | 15 | 14 | 14 |
| Deep Strike–Silent Hunter | 0 | 0 | 0 | 0 | 5 | 2 | 2 |
| Deep Strike–Carrier | 31 | 31 | 25 | 25 | 40 | 22 | 22 |
| Carrier–Wolfpack | 20 | 20 | 20 | 20 | 12 | 26 | 26 |
| Carrier–Silent Hunter | 7 | 7 | 7 | 7 | 0 | 5 | 5 |
| Carrier–Deep Strike | 24 | 24 | 24 | 24 | 0 | 22 | 22 |

Turns and Regroup action counts match too (`proto_keep.head.out` against `proto_keep.out`'s `keep` row). The built rule makes the same choices as the monkeypatch prototype in all 240 games; no pairing differs, by 15 or by 1.

## Bot choices the change altered (proof 4's games), by cause

From a per-choice log of both runs (`bvb.py` with `BVB_CHOICES`, base run with the adapter reversed in the worktree and restored after; each run's event-log digest equals its proof-4 run).

1. **The Maneuver withholds the kept body's charges**: the holder answers `Done` (or a smaller play) where the base spent them. This is the first changed choice in all 11 changed games. Example: seed 5 (Deep Strike against Silent Hunter), turn 1: base `DeployVessel(Bathyscaphe Mite)` at 1T 1S; head `Done`, because Black Demon X-7 keeps 1T 1S. Others: seed 6 turn 19 `CastAction(Crush-Depth Doctrine)` → `Done`; seed 9 turn 1 `DeployVessel(Recon Drone)` → `Done` (Yamamoto). Over the 11 games (both seats): Maneuver deploys 235 → 167, Battery Reroute activations 53 → 20, Actions and Doctrines cast 27 → 19, Crew attached 15 → 11.
2. **Regroup deploys the kept body**: seed 8 turn 28, seed 9 turn 11, seed 11 turn 11, seed 17 turn 14, each `DeployVessel(Fleet Admiral Yamamoto)` as the first Regroup action, at 6T and 8S, 4S, 6S, 7S. Regroup deploys over the 11 games: 2 → 5.
3. **Downstream**: every later choice of both seats in those 11 games (a different board, different ids). Seed 13 is the largest: the Carrier seat held Yamamoto from its first turn, played nothing from turn 4 on, and Silent Hunter won at turn 13 instead of turn 41.

No choice changed in a game where neither seat held a skipped body.

## Why the Demon lands less often than Yamamoto

The Maneuver keeps exactly the body's cost (as the brief specifies), and Regroup then lowers Sonar by the reserve before it checks the body. So while the reserve is above 0 and the Maneuver has a 1-Sonar play, the Demon (`4S`) is one or two Sonar short at every Regroup. Seed 6, Deep Strike seat, turns 29 to 37: Sonar 4 at each Regroup with reserve 1; at turn 31 the Maneuver began at 7T 5S and spent the fifth Sonar on Bathyscaphe Mite, leaving exactly the kept 4. Its detections spent no Sonar in those turns. Yamamoto needs only 2S, so the same shortfall rarely stops it. This is the prototype's "Deep Strike–Silent Hunter 0" cause, and the same pattern keeps the Demon down in Wolfpack games. Keeping the reserve as well in the Maneuver would close it; the brief fixes the kept amount to the body's own cost and allows one batch of games, so I did not build or probe it. Filed for DEP-10 below.

## Tests

- Added, all passing at the head (`tests/test_depths_bot_regroup.py`): `test_a_used_exhaust_ability_cannot_be_activated` (fails at base), `test_an_unused_exhaust_ability_can_be_activated`, `test_the_medium_bot_does_not_choose_a_used_exhaust_ability` (fails at base), `test_the_medium_bot_chooses_an_unused_exhaust_ability`, `test_the_maneuver_keeps_the_skipped_bodys_charges_for_regroup` (fails at base), `test_the_maneuver_keeps_the_charges_while_the_body_is_not_yet_affordable` (fails at base), `test_the_maneuver_plays_what_it_can_pay_above_the_kept_charges`, `test_with_no_skipped_body_the_maneuver_spends_as_before`, `test_a_server_bot_saves_through_maneuver_and_lands_the_body_in_regroup` (fails at base).
- Deleted: none.
- Outcomes changed in files I do not own: none. `tests/test_depths_regroup.py`'s four tests pass unchanged.

## Recordings

Proof 6: both Depths recordings equal step 0's and the committed fixtures. No recording id changes.

## The keep rule: kept

Kept as the brief decided (keep across turns). Evidence: the built rule reproduces the prototype's 240 games exactly (proof 5): Regroup deploys of the body in 5 of the 6 pairings where there were none, seat A's wins over the six pairings 72 → 91 of 240, with Deep Strike down against Silent Hunter (5 → 2) and Carrier (40 → 22, where Carrier now lands its own body) and Carrier up in all three. In proof 4's 22 games, Carrier seats won 1 → 4 of 8 and Deep Strike seats 3 → 1 of 7; at these sample sizes both are direction only. Nothing here argues for reversing it; the Deep Strike side points at the reserve shortfall above, not at saving itself.

## Not done

- The verifier's exact games (open item 1): its script is not in the scratch folder, and my rebuilt script's games with global seeds 1 and 2 do not replay its 35 and 21 Regroup phases (they give 30 and 24, Wolfpack against Wolfpack-lean, no skipped body). The measurement is reported on the rebuilt script for both base and head, which is what proof 4 compares.
- No probe of "keep the reserve too" (above): outside the brief's kept amount and its one batch of games.

## Breaks for other units

- DEP-10: the Maneuver keeps only the body's own cost and Regroup then takes the Sonar reserve from it, so Black Demon X-7 (`4S`) is short at Regroup while the reserve is above 0 (0 of 40 against Silent Hunter, 10 of 40 against Wolfpack; 0 of 7 Deep Strike games in proof 4).
- DEP-10: saving starts whenever the body is in hand, from turn 1; a Carrier seat that drew Yamamoto early played nothing from turn 4 and lost to Silent Hunter at turn 13 (seed 13; at the base it lost at turn 41). Over 40 seeds Carrier–Silent Hunter still went 0 → 5 wins.
- DEP-10: `_medium_pick_activate` gives a target only to an ability whose description mentions damage, so a targeted utility ability (Frogman Squad's tap) is chosen with none and refused; the medium bot never chooses a firing band or attack order; the 1.5 ratio itself (brief, "Not this unit's").
- DEP-8: `DepthsAIAdapter.__init__` builds `random.Random()` from OS entropy when no RNG is passed.
- DEP-6 / DEP-10: `_medium_pick_surface` reads the `bottom_crawler` keyword as before; DEP-6 gives it its rule this wave.
- DEP-10: anything DEP-6's engine changes make the medium bot do worse (for example a deploy below a card's default band costs Sonar; the medium bot deploys at the default band). Not measured here; the integration reruns both units' tests.
- Draft-door coordinator: the verifier's `hd/w3/_close/verify/bvb.py` named by this brief is missing from scratch; this unit's rebuilt `hd/w4/DEP-13/bvb.py` is there for the next unit that measures `/bot-game` games.

## Suite

Run at `06ea69a1f` (the report's first commit; the only later change is this section) on the Linux suite box by the coordinator's `remote_suite.sh` with `SUITE_TOOLS=hd/base4`, against the wave's base files made the same way.

- pytest: `253 failed, 15621 passed, 216 skipped, 162 xfailed, 50 warnings in 470.57s` (base `253 failed, 15612 passed, 216 skipped, 162 xfailed`).
- `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`: `16243 base ids, 16252 after, 9 differences`, all `NEW ... passed`, the nine ids of `tests/test_depths_bot_regroup.py` listed under "Tests". No base id changed its outcome, so no id needed a rerun. The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing). No test file deleted (`--deleted` not passed).
