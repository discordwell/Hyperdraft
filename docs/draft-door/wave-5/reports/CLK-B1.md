# CLK-B1 report: the Clankers port, its ladder registry, and the block solver and attack chooser on the core

Branch `hd-w5/CLK-B1`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 5's base; its tree differs from the brief's `ce560a848` only in `docs/draft-door/wave-5/`). Brief: `docs/draft-door/wave-5/CLK-B1.md`.

## What a caller sees now

No player sees anything different: the server keeps the old engine and its bot until CLK-7 and CLK-10.

- `src/ai/clankers/port.py`: `PORT`, the `GamePort` over `src/engine/clankers_core.py`, and `ClankersGame`, its game.
- `src/ai/clankers/combat.py`: a snapshot of a combat, the pure model `resolve`, the block solver, the attack chooser, and `attack_solver` and `block_solver` for `PlannerBot(solvers=...)`.
- `src/ai/clankers/registry.py`: Clankers on the ladder. `python3 scripts/ladder.py run --game clankers --a combat --b random` runs, with two rungs, `random` and `combat`.
- The seven combat positions of `tests/ai/clankers/puzzles.yaml` pass on the core.

`$S` below is this unit's scratch folder, `hd/w5/CLK-B1/` in the run's scratch directory, outside the repository.

## Commits

1. `380e3daa1` step 1: the port, with `test_port.py`, `test_fork.py`, `test_redeal.py` and the helper `seeded.py`.
2. `69d311d88` step 2: `combat.py` (the snapshot and the model; the solvers' code is in the file too) and the differential in `test_combat.py`.
3. `b39a97a80` step 3: the solvers' tests, `core_puzzles.py` and `test_combat_puzzles.py`.
4. `087d3b35e` step 4: `registry.py` and `test_registry.py`.
5. `d1b8b130b` step 4's measured run found an attack decision of 75 s; this commit bounds the block solver and the crack-back (see "The solvers' time").
6. This report.

## Files changed (lines added, removed; base to `d1b8b130b`)

| File | + | − |
|---|---|---|
| `src/ai/clankers/__init__.py` (new) | 1 | 0 |
| `src/ai/clankers/port.py` (new) | 539 | 0 |
| `src/ai/clankers/combat.py` (new) | 813 | 0 |
| `src/ai/clankers/registry.py` (new) | 126 | 0 |
| `tests/ai/clankers/seeded.py` (new) | 73 | 0 |
| `tests/ai/clankers/core_puzzles.py` (new) | 202 | 0 |
| `tests/ai/clankers/test_port.py` (new) | 400 | 0 |
| `tests/ai/clankers/test_fork.py` (new) | 110 | 0 |
| `tests/ai/clankers/test_redeal.py` (new) | 168 | 0 |
| `tests/ai/clankers/test_combat.py` (new) | 310 | 0 |
| `tests/ai/clankers/test_combat_puzzles.py` (new) | 74 | 0 |
| `tests/ai/clankers/test_registry.py` (new) | 62 | 0 |
| `docs/draft-door/wave-5/reports/CLK-B1.md` (new) | this file | 0 |

## Proofs

Run from the worktree root with `PYTHONPATH=.`, under `nice -n 10` (the measured run under `nice -n 19`). The load average on this shared Mac was between 15 and 30 for the timed runs and about 160 for step 0.

### 1. The tests, twice

`python3 -m pytest -q -p no:cacheprovider -rA tests/ai/clankers tests/ai/core` (`$S/proof1_run1.txt`, `$S/proof1_run2.txt`)

```
294 passed, 7 skipped, 2 xfailed in 61.81s (0:01:01)
294 passed, 7 skipped, 2 xfailed in 58.21s
```

The sorted per-id outcomes of the two runs are equal (`diff` prints nothing). The 2 xfails are `test_puzzles.py`'s `clankers-forge-discount-buys-the-foreman`, as at the base; the 7 skips are the `main` positions (proof 8). CORE's tests are unchanged and pass.

### 2. The open items

**Item 1 (§4.10 item 73): `to_json` is `facts`, and the view hides ids.** At the base, the brief writer's `probe_hidden.py` (`$S/step0_probe_hidden.out`):

```
p1 hand ids ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7'] | library ids ascending: True | first library ids ['o8', 'o9', 'o10']
p2 hand ids ['o62', 'o63', 'o64', 'o65', 'o66', 'o67', 'o68'] | library ids ascending: True | first library ids ['o69', 'o70', 'o71']
to_json names p2's top library card: Bulwark Frame | and p2's hand: ['Bulwark Frame', 'Bulwark Frame', 'Heuristic Loop']
```

At the head: `test_port.py::test_facts_are_the_cores_json_and_the_digest_reads_them`, `::test_no_view_of_20_games_names_a_hidden_card_or_its_id` (2,000+ views, no id of a hidden card), `::test_two_states_that_differ_only_in_hidden_cards_give_one_view`. All pass.

**Item 2 (§4.12 item 57): the `Pending` mapping, `facts`, `view` and `redeal` details.** At the base, the same probe:

```
pending: Pending(seat='p1', kind='choice') | choice.seen: ['o124', 'o125', 'o126'] -> ['Apex Hulk', 'Patch', 'Heuristic Loop']
first labels: ['Keep Apex Hulk, then Patch, then Heuristic Loop on top', 'Keep Apex Hulk, then Heuristic Loop, then Patch on top']
to_json carries the choice: {"seat": "p1", "source": "o123", "effect": 0, "info": {"targets": []}, "seen": ["o124", "o125", "o126"], "play": {"next": 1, "targets": []}}
```

At the head: `test_port.py::test_each_core_kind_maps_to_its_decision_and_the_refill_is_a_choice_of_take_or_decline`, `::test_the_scry_waits_as_a_choice_of_its_player_open_item_2`, `::test_a_choice_can_belong_to_the_seat_whose_turn_it_is_not`, `::test_at_a_waiting_scry_only_the_seat_that_scries_sees_the_cards`, `::test_after_a_scry_the_seat_knows_the_cards_it_kept_on_top_in_order_until_they_leave`, `test_redeal.py::test_a_redeal_keeps_the_seats_own_waiting_scry_and_deals_the_other_seats_scry_new_cards`, `::test_a_redeal_moves_no_card_the_seat_can_see_and_keeps_every_zone`. All pass.

Neither item is a bug in existing code: both are what the new port must do, and its tests could not run at the base (the module did not exist).

### 3. The fork

`test_fork.py`'s four ids pass (`$S/proofs_head.txt`): no mutable object shared after 8 turns (4 games), the original's digest unchanged after the fork steps two turns, the pickle naming only `src.engine.clankers_core`, `src.ai.clankers.port` and the standard library, and the round trip:

```
clankers turn 4: fork best of 7 0.358 ms CPU; fork_for_seat (fork and redeal) median 0.848 ms CPU; load average 22.8
clankers turn 8: fork best of 7 0.339 ms CPU; fork_for_seat (fork and redeal) median 0.651 ms CPU; load average 22.8
clankers turn 12: fork best of 7 0.429 ms CPU; fork_for_seat (fork and redeal) median 0.722 ms CPU; load average 22.8
```

The test asserts under 15 ms at turn 8. The holder adds little to the brief writer's 0.56 ms for a bare holder (`probe_fork.py`, rerun at the base: 0.62 ms at turn 8, `$S/step0_probe_fork.out`).

### 4. The same seed gives the same digest twice

`test_port.py::test_a_seeded_game_through_the_port_replays_step_for_step_across_hash_seeds` plays game 13 in two subprocesses, `PYTHONHASHSEED` 1 and 2, and compares `state_digest(game, PORT.facts(game))` after every step:

```
replay of game 13 under PYTHONHASHSEED 1 and 2: 88 steps, final digests 304fe313003739fd69fdd3e753e6cd0d9575172c71de1bbde60ba374ec099266 and 304fe313003739fd69fdd3e753e6cd0d9575172c71de1bbde60ba374ec099266
```

### 5. The cost of a step

`$S/probe/step_costs.py` over 200 random-legal games of the four pairings (21,735 steps; a fork and a redeal every 10th step), CPU time (`time.process_time`), load average 15.0 (`$S/step_costs.out`):

```
apply   n= 21735  p50 0.090 ms  p95 0.260 ms  max 1.27 ms
legal   n= 21735  p50 0.043 ms  p95 0.154 ms  max 2.13 ms
digest  n= 21735  p50 0.216 ms  p95 0.306 ms  max 0.73 ms
fork    n=  2256  p50 0.430 ms  p95 0.588 ms  max 27.86 ms
redeal  n=  2256  p50 0.081 ms  p95 0.112 ms  max 0.26 ms
```

- `apply` is `PORT.apply`: the core's apply (which lists the legal actions to match the id) plus the bookkeeping (hand and library sets before, `known`, `plays`, the event digest).
- `legal` is `PORT.legal`: the core's `legal_actions` mapped, with `chance` for each enabled action.
- `digest` is `state_digest(game, PORT.facts(game))`: `to_json` and a sha256 of its canonical JSON.
- `fork` is `src.ai.core.fork.fork` of the holder (a cloudpickle round trip); `redeal` is `PORT.redeal` on that fork.

### 6. The redeal

`test_redeal.py`'s eight ids pass. For a state where neither seat knows its top cards (game 17 after 60 steps), the chance that one redeal puts a library's true top 5 names on top in order is the product over the five places of (copies of that name left) / (cards left): 2.31e-07 for p1's pool of 52 and 2.55e-07 for p2's of 51. Over 50 redeals that is 1.2e-05 expected matches; the test allows at most 1 and asserts the expectation is under 1e-3. Seen: 0 matches for either library, 0 matches of the RNG's next 3 numbers, from each seat. The "keeps what the seat sees" test checked 3,138 redeals, 323 of them with a known top and 41 with the seat's own scry waiting.

### 7. The differential, and three planted faults

`test_combat.py::test_the_model_resolves_every_combat_as_the_core_does`, 24 random games of the `CLAN_forge` and `CLAN_ethos` pairings (named in the test):

```
differential: 756 positions (573 attack, 183 block), 3963 cases; with armor 1622, shields 0, a cascade 1054, an attack trigger's number 224
```

No case differed (units destroyed, damage on every unit that lives, armor exhausted, shields used, each Core). No FORGE or ETHOS deck card puts a shield counter (Reinforced Bay is in no deck), so shields are checked by `test_shields_prevent_first_then_armor_in_object_id_order` on a built position. The full 120-game run found no difference either (3,864 positions, 20,247 cases); the test runs 24 games to stay near 5 s.

Planted faults, each a one-line scratch edit of `combat.py`, then `git checkout -- src/ai/clankers/combat.py` (`$S/proof7.txt`):

```
== (a) the model skips armor
FAILED tests/ai/clankers/test_combat.py::test_the_model_resolves_every_combat_as_the_core_does
1 failed in 4.22s
== (b) the model forgets marked damage
FAILED tests/ai/clankers/test_combat.py::test_the_model_resolves_every_combat_as_the_core_does
1 failed in 4.43s
== (c) the model deals hits in order: a blocker the attacker destroys does not hit back
FAILED tests/ai/clankers/test_combat.py::test_the_model_resolves_every_combat_as_the_core_does
1 failed in 4.13s
== restored
.                                                                        [100%]
1 passed in 5.54s
```

(`git status --short` printed nothing after the restore.)

### 8. The combat positions

`python3 -m pytest -q -p no:cacheprovider -rA tests/ai/clankers/test_combat_puzzles.py` (`$S/proofs_head.txt`):

```
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_file_holds_the_seven_combat_positions
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-hold-one-back]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-block-free-kill]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-block-free-kill-other-hand]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-no-chump-with-a-loaded-chassis]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-chump-with-a-solo-part]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-race-a-faster-clock]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-hold-back-against-the-crack-back]
PASSED tests/ai/clankers/test_combat_puzzles.py::test_twins_get_one_declaration
PASSED tests/ai/clankers/test_combat_puzzles.py::test_a_declaration_is_the_same_for_any_bot_seed
SKIPPED [7] tests/ai/clankers/test_combat_puzzles.py:74: a main decision: CLK-B2's deploy search answers it
10 passed, 7 skipped
```

Each declaration, and at an attack every subset weighed (race score; the line it expects; the defender's counter-attack it expects):

| Position | Declaration |
|---|---|
| `clankers-hold-one-back` | attack with `foreman`, `salvager`; Heavy Assembly stays home |
| `clankers-block-free-kill` | `frame` blocks `foreman` |
| `clankers-block-free-kill-other-hand` | `frame` blocks `foreman` (the twin's answer is the same) |
| `clankers-no-chump-with-a-loaded-chassis` | no blocks |
| `clankers-chump-with-a-solo-part` | `spike` blocks `hulk` |
| `clankers-race-a-faster-clock` | attack with `foreman`, `heavy` |
| `clankers-hold-back-against-the-crack-back` | no attack |

```
clankers-hold-one-back:
  ['foreman', 'salvager']: survives, race 5.00 (dealt 5, material 0, our Core 3 to 3); their counter-attack []
  ['foreman']: survives, race 4.00 (dealt 4, material 0, our Core 3 to 3); their counter-attack []
  ['heavy']: survives, race 3.00 (dealt 5, material -2, our Core 3 to 3); their counter-attack ['engine']
  ['foreman', 'heavy']: survives, race 1.67 (dealt 9, material -2, our Core 3 to 1); their counter-attack ['engine', 'sentry-a', 'sentry-b']
  ['salvager']: survives, race 1.00 (dealt 1, material 0, our Core 3 to 3); their counter-attack []
  []: survives, race 0.00 (dealt 0, material 0, our Core 3 to 3); their counter-attack []
  ['heavy', 'salvager']: survives, race -3.33 (dealt 6, material -4, our Core 3 to 1); their counter-attack ['engine', 'sentry-a', 'sentry-b']
  ['foreman', 'heavy', 'salvager']: dies to the all-in, race -0.33 (dealt 10, material 0, our Core 3 to -1); their counter-attack ['engine']
clankers-race-a-faster-clock:
  ['foreman', 'heavy']: survives, race 5.37 (dealt 9, material 0, our Core 20 to 17); their counter-attack ['frame']
  ['heavy']: survives, race 1.37 (dealt 5, material 0, our Core 20 to 17); their counter-attack ['frame']
  ['foreman']: survives, race 0.37 (dealt 4, material 0, our Core 20 to 17); their counter-attack ['frame']
  []: survives, race -3.63 (dealt 0, material 0, our Core 20 to 17); their counter-attack ['frame']
clankers-hold-back-against-the-crack-back:
  []: survives, race -9.37 (dealt 0, material 0, our Core 7 to 2); their counter-attack ['heavy']
  ['frame']: dies to the all-in, race -14.37 (dealt 3, material 0, our Core 7 to 0); their counter-attack ['heavy', 'plant']
```

**The hold-one-back position: the Salvager-7 line beside the Heavy Assembly line.** The score holds Heavy Assembly, so the position is not disputed. The defender's three units are exhausted in the position (they attacked last turn), so none blocks now. Holding Heavy Assembly and attacking with the other two deals 5 (11 to 6); in the crack-back the defender's best one-level counter-attack is none, because each of its units that attacks into Heavy Assembly dies for at most 2 damage. Race 5.00. Holding Salvager-7 (attacking with Heavy Assembly and Ironclad Foreman) deals 9 (11 to 2); the defender's best counter-attack is all three, Salvager-7 chumps Loop Engine, and we are left at 1. Race 9 − 2 − (life(3) − life(1)) = 9 − 2 − 5.33 = 1.67. With a flat life weight (`Race(life_k=0)`) the two lines tie at 5.0 and the tie goes to holding Salvager-7 by the core's order; the steep weight near 0 decides it, as the brief foresaw (checked with `rank_attacks(..., Race(life_k=0), every=True)` on the built position). Attacking with Heavy Assembly alone scores 3.00: the defender's Loop Engine then attacks and Salvager-7 must chump it.

### 9. The solvers' time

`$S/probe/solver_times.py` replays the measured run's 200 games (same seeds and bots) and times each solver call, CPU time, load average 17.5 (`$S/solver_times.out`):

| Decision | Calls | p50 | p95 | Max |
|---|---|---|---|---|
| `attack` | 2,084 | 0.83 ms | 14.25 ms | 642 ms (10 ready units against 5) |
| `block` | 917 | 1.15 ms | 4.09 ms | 31.7 ms |

Both are under PLAN §1.4's 1 s at p95 for a Hard decision that is not a turn plan. `budget.py` is unchanged. What was cut, in commit 5: the first measured run met an attack decision of 74.6 s (10 ready units against 5; the defender's block enumeration for each attack subset had 63,591 assignments) and a block decision of 2.0 s. The block solver now sums independent pairs, searches the helpful pairs first, cuts by a bound and stops at 20,000 nodes; the attack chooser scores the race only for the subsets of the best kind and tries 16 counter-attacks whole, else 2n+2 of them. The 200 games' results are unchanged by the cut (138 won, 62 lost before and after).

### 10. The measured run

`nice -n 19 python3 scripts/ladder.py run --game clankers --a combat --b random --pairs 100 --out $S/combat_vs_random.json` (`$S/measured_run.out`). The first 4 pairs took 1.64 s of CPU, so 100 pairs fit well inside 10 CPU-minutes; it ran whole.

```
clankers: combat against random, 100 pairs, run seed 1, caps 44 turns and 456 decisions
paired share of combat: 0.690, 95% interval [0.640, 0.740] over 100 pairs
games of combat: 138 won, 62 lost, 0 drawn (none), 0 errors
per deck, combat's paired share (one-sided sign test that it is worse; Holm at 0.05):
  CLAN_forge                         0.667  pairs   75  above   26  below    1  p 1
  CLAN_ethos                         0.640  pairs   75  above   21  below    0  p 1
ms per combat call: p50 0.090, p95 3.608 over 11232 calls
ms per random call: p50 0.040, p95 0.168 over 10395 calls
cpu per game: 96.42 ms (19.28 s in all)
```

Games by pairing (combat's result): FORGE mirror 42 won 8 lost; ETHOS mirror 38 won 12 lost; combat on FORGE against ETHOS 26 won 24 lost; combat on ETHOS against FORGE 32 won 18 lost. Causes: combat 190, Big Swing 5, deathclock 4, Reroute Power 1. The longest game was 30 turns and the most bot calls 289, inside the caps. The combat rung plays its `main` and `choice` decisions at random, so this measures combat alone; it is reported, not gated. The clone confirmation ran at 577 block decisions of these games and changed the model's pick at none.

### 11. The suite's own checks

- `python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/ai/core/test_seeds.py`: `14 passed in 76.98s`.
- `scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 clankers` (the wave base the run's prompt names; no shared path changed, so it did not escalate): `563 passed, 51 skipped, 2 xfailed in 160.87s`, `ci_quick: clankers passed.`, exit 0.
- `python3 -c "import src.server.main"`: exit 0.
- `ruff check --select F --output-format concise` on each of the twelve files added: `All checks passed!`
- `test_port.py::test_a_game_through_the_port_never_calls_the_global_random` plays two seeded games through the port with the global `random` patched to raise; `test_combat.py::test_the_solvers_draw_no_random_number` calls both solvers with `random.Random`'s methods patched to raise.

### 12. Nothing else moved

Step 0's list, `python3 -m pytest -q -p no:cacheprovider -rA tests/ai/core tests/ai/clankers tests/test_clankers_core.py tests/cards/clankers`: base `432 passed, 2 xfailed`, head `494 passed, 7 skipped, 2 xfailed`. `comm -23` of the sorted base and head outcome lines prints nothing: every base id has the same outcome. The 63 new lines are all in this unit's six test files.

`git diff --stat 876b2401914e0e6478f44cd9dac55ba9a194e253 HEAD` lists the twelve files of the table above and this report, nothing else.

### 13. suite_diff

The whole suite at the code head `d1b8b130b90adf9caf28c027ff8a67a290c7ebe5` (this report's commit adds only this file), on the suite box, made the same way as the wave's base files:

`SUITE_TOOLS=<base5> <hd>/remote_suite.sh <worktree> $S after`, then
`python3 <base5>/suite_diff.py <base5>/base.xml $S/after.xml --direct <base5>/base_direct.txt $S/after_direct.txt` (`$S/suite_diff.out`; `<base5>` and `<hd>` are the run's scratch folders the prompt names)

```
NEW      tests.ai.clankers.test_combat::test_a_free_kill_is_blocked: passed
NEW      tests.ai.clankers.test_combat::test_a_loaded_chassis_does_not_chump_out_of_lethal_range: passed
... (69 lines, every one NEW in this unit's six test files: 62 passed, 7 skipped)
NEW      tests.ai.clankers.test_registry::test_the_forge_and_ethos_pairings_are_among_the_ordered_pairings: passed
17316 base ids, 17385 after, 69 differences
```

Exit 1, as it must be when new ids appear. The 7 skipped are the `main` positions of `test_combat_puzzles.py`. No base id changed its outcome, so nothing needed a rerun for flakiness; `diff base_direct.txt after_direct.txt` prints nothing (17 direct-run files, the same exit codes). Head's pytest summary: `249 failed, 16755 passed, 223 skipped, 158 xfailed`; the 249 failures are the base's. `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[clankers]` has its base outcome: no recording changed, and this unit touches nothing the server or the recorder runs.

## The port as built (for CLK-B2 and CLK-7)

- **Holder:** `ClankersGame(state, known, plays, digest)`, a plain dataclass. `state` is the core's `State`, mutated by `core.apply`. `known` is `{seat: {"hand": [...], "top": [...]}}`. `plays` is one `{card name: times played}` per seat in seat order, from the `play` events. `digest` is `sha256(previous + canonical JSON of the events)` per taken action. `new_game(seed, seats)` deals one.
- **Decision kinds:** core `main` → `main`, `attack` → `attack`, `block` → `block`, `refill` → `choice` (its actions are `take_refill` and `decline_refill`), `choice` → `choice`. `None` once the core's `pending` is `None`.
- **Action mapping:** one port `Action` per core action, field for field (`id`, `label`, `kind`, `source`, `targets`, `modes`, `placement`, `x`, `disabled_reason`), then `chance`; `attackers` and `blocks` stay empty. `legal` returns `[]` off the pending decision. `apply` sends `core.Action(a.id, ...)` to `core.apply`, which matches the id; a refusal returns the core's reason and changes nothing (`known`, `plays` and `digest` included). The port's `Result.events` are the core events' kinds.
- **`chance`** is true for an enabled action when what follows it, to the next decision and through every automatic step, can resolve an effect of the acting seat's that draws, scries or scraps its top card. A "may" that asks first (may-scrap the top card; scrap from hand, then draw) marks its yes answer, not the action that asks. Read from the card data by action kind (the module docstring has the list); conditions, once-each-turn uses and played-this-turn checks are read, heap and host-damage checks taken as holding. The refill counts as chance only when it draws more than the seat knows on top. Census (`test_chance_census...`, 200 games, 21,608 actions): 2,454 marked actions moved or showed a library card; 201 marked actions moved and showed nothing (100 `choose`, 58 `play`, 32 `confirm_attack`, 11 `end_phase`); 18,953 unmarked actions moved nothing; **0 unmarked actions moved or showed one**. "Moved" counts a card that left the acting seat's library and was not known to it (its kept top or its scry's cards).
- **View keys:** `seat`, `turn`, `active`, `phase`, `deathclock`, `result`, `attackers`, `blocks`, `temps`, `waiting`, `once`; `seats` (per seat: `core` {id, name}, `integrity`, `compute`, `scrap`, `played`, `add_ons_locked`, `discounts`, `floor` (every field of each object plus its name), `scrap_heap` (ids and names in order), `hand_size`, `library_size`); `hand` (own, ids and names); `other_hand` (the other hand's slots in order: a known card named, every other slot `None`); `library_top` (own known top in order: kept after a scry, and its own waiting scry's cards); `resolving` (a transient stopped mid-play); `choice` (seat, source, effect, info, play; `seen` only for the seat that chooses). No RNG, no `next_id`. The other hand is a slot list so that the places of known cards are in the view, and a world dealt from the view puts them back where they are.
- **`known`:** after each apply, by comparing hands and libraries before and after: `hand` is the cards in the other seat's hand that came there from neither its hand nor its library (so from a floor, a scrap heap or resolving), kept until they leave that hand; `top` is the longest prefix of the seat's own library made of cards it knew on top before, plus the cards it kept with its own scry's answer. A seat's own waiting scry's cards are read from `state.choice`.
- **`redeal`:** pool 1 is the other hand's unknown slots (in hand order) then the other library from the top; pool 2 is the seat's own library below its known top (the waiting scry's cards included in the top). Each pool's slots take the pool's ids in ascending number, then those objects take the pool's names, sorted and shuffled with `rng`. Then `state.rng = Random(rng.getrandbits(64))`, the other seat's waiting scry (if any) looks at its new top cards, and the other seat's `known` is emptied.
- **`facts`** is `core.to_json(state)`; `outcome` is `core.outcome` as `Outcome(winner, cause, turns)`; `known_lists` is each seat's 60 card names, sorted.

## The solvers as built

- **Snapshot fields** (`Unit`): `id`, `owner`, `power`, `bonus` (the `COMBAT_DAMAGE` temps), `attack_power` and `attack_bonus` (what the unit's parts' host-attacks triggers add if it attacks from this decision: Foundry Bracer +1 power, Anvil Drone +1 combat damage; 0 at a block decision, where the core already applied them), `integrity`, `damage`, `shields`, `armor` (each ready armor part in object-id order: part, N, and the integrity its exhausting takes, measured by exhausting it on a clone), `ready`, `value`, `parts`, `locks` (a Containment Lance on it), and the crack-back's numbers: `rest_power`, `rest_integrity`, `rest_armor` (all temps gone, exhaustion as now) and `boot_power`, `boot_integrity`, `boot_armor` (the defender's units with every part ready again). `Snapshot` holds the seats, the active seat, the phase, the units, each Core's integrity and the attackers and blocks declared so far.
- **Value of a unit:** printed cost plus its parts' costs (`unit_value`), the brief's default.
- **Block solver rules**, in order: survive; the least value of chump blockers; the most gain from blocks that destroy their attacker (its value, less the blocker's if it dies too); the least Core damage plus damage marked on blockers that live; ties to the fewest declares, then the core's `declare_blocker` order. The fourth rule adds the marked damage because "Marked damage stays" and "Block only to kill or to stop lethal" (`clankers.md` §2 item 3): a plain soak that marks as much as it saves is not made, one that armor or shields absorb is.
- **Pruning:** blockers of one profile are tried once per attacker. Each pair resolves alone, so an assignment's numbers are sums over its pairs. The search first allows only the pairs that can help out of lethal range (a kill for a gain, or a block that marks less than it saves; never a chump); adding any other pair never ranks an assignment higher, so when the best of these survives it is the best of all. Otherwise every pair is allowed. Both searches are depth first, the biggest attacker first, with a bound on the four keys (forced damage when attackers outnumber free blockers, the best possible gain and the least possible cost of the rest); past `NODES` (20,000) nodes the best found stand.
- **Attack chooser:** each subset of the ready units holding the declared attackers. With 2^n over 256, units of one profile are grouped and their number varies; if that is still over 256, each profile goes all or none, strongest first, and the profiles past the eighth stay home. For each subset: the host-attacks numbers, the defender's best blocks (the model's block solver), the combat's result, then the crack-back. **Crack-back model:** the defender's surviving units ready at its Boot with every part ready (a Containment Lance lock keeps its add-ons exhausted, armor used in this combat included); bonuses until end of turn end at Cleanup, and a unit whose damage then reaches its integrity dies there; the attacker's units that stayed home block with their next-turn numbers, its attackers stay exhausted. **Survival** is judged against the all-in (an attack with more units never lets less through the best blocks). **The race** uses the defender's best counter-attack one level deep: every subset of its units up to 16, else none, all-in, all-in less each unit and each unit alone, each against the attacker's block solver, scored by the defender as its damage to the attacker's Core plus its material, a kill first. Only the subsets of the best kind (winning now, else surviving) get a race score.
- **Score** (`Race`, a parameter of `best_attack`, `rank_attacks` and `make_attack_solver`): `damage × dealt + material × swing − (life(our Core before) − life(our Core after the crack-back))`, with `life(h) = h + life_k × H(h)` (H the harmonic number): a point of your Core at h costs `1 + life_k / h` points of damage dealt. Defaults `damage` 1, `material` 1 (a point of value is a point of compute), `life_k` 4: a point costs twice as much at 4 or less, where one unblocked chassis of the starter decks (4 to 7 power) ends the game, and five times at 1. The swing counts this combat, Cleanup and the crack-back.
- **K** (`CONFIRM`) is 4. `block_solver` applies each of the model's best 4 to a core clone with the confirm, reads the damage, prevent and destroyed events, and ranks them again by what the core did. `combat.CONFIRMATIONS` counts the confirmations and the changed picks: 181 block positions of the differential's games and 577 of the measured run, 0 changed.
- **The solvers' steps:** each returns the next undeclared step in the core's list order, or the confirm. A whole declaration made with nothing declared is cached by its snapshot, so the later steps of it reuse the answer.
- **Limits, not modeled (CLK-B2's):** the cards the defender may play from its hidden hand before its crack-back (CLK-B2's 8 sampled hands); plays in the attacker's Reassemble; the deathclock tick; draws and choices combat triggers ask for (Memory Blade, Soft-Cycle Ridge, Recursion Hook); statics that read a host's damage (Patient Frame, in no deck); the defender's own crack-back beyond one level; a unit tied to another unit's presence (CLK-5's Synchronize), which only the clone confirmation sees, and only at block decisions.

## The registry

- **Rungs:** `random` is `RandomLegal(seat, bot_rng(seed))`; `combat` is `CombatBot`: at `attack` and `block`, `planner.choose(game, decision, PORT, (no evaluation), REGULAR, rng, solver=...)`, which deals one world with `fork_for_seat` and asks the solver; at `main` and `choice`, a random enabled action with `bot_rng(seed)`. No `legacy` rung (the checker's decision: CLK-7).
- **`pairings()`:** the ordered pairings, mirrors included, of the `CLAN_STARTER_DECKS` decks whose Core is a Core in `clankers_core.catalog()` and whose 60 cards are all in it. Today `CLAN_forge` and `CLAN_ethos` (4 pairings); MIRTH joins on the merged head once CLK-5's cards are in the catalog, with no edit.
- **`CAPS`** = `Caps(turns=44, decisions=456)`: over 400 random-legal games (200 pairs, run seed 1) through this registry with caps that never bind, measured 2026-12-14 (`$S/caps.out`), the longest game was 29 turns and the most bot calls 304; ceil(1.5 ×) each. The measurement is in the module docstring.

## Test ids added

`tests/ai/clankers/test_port.py` (20), `test_fork.py` (4), `test_redeal.py` (8), `test_combat.py` (15), `test_combat_puzzles.py` (17, of which 7 skip), `test_registry.py` (5):

- `tests/ai/clankers/test_port.py::test_each_core_kind_maps_to_its_decision_and_the_refill_is_a_choice_of_take_or_decline`
- `tests/ai/clankers/test_port.py::test_a_choice_can_belong_to_the_seat_whose_turn_it_is_not`
- `tests/ai/clankers/test_port.py::test_the_scry_waits_as_a_choice_of_its_player_open_item_2`
- `tests/ai/clankers/test_port.py::test_legal_maps_every_core_action_field_for_field_and_nothing_off_the_decision`
- `tests/ai/clankers/test_port.py::test_apply_refuses_a_disabled_or_unlisted_action_with_the_cores_reason_and_changes_nothing`
- `tests/ai/clankers/test_port.py::test_apply_takes_an_enabled_action_and_names_the_core_events`
- `tests/ai/clankers/test_port.py::test_actions_are_hashable_json_and_their_ids_stable_across_two_builds`
- `tests/ai/clankers/test_port.py::test_chance_census_every_action_that_moved_or_showed_a_library_card_was_marked`
- `tests/ai/clankers/test_port.py::test_chance_marks_a_scry_the_refill_and_the_heuristic_sentrys_yes_but_not_its_play_or_a_declaration`
- `tests/ai/clankers/test_port.py::test_no_view_of_20_games_names_a_hidden_card_or_its_id`
- `tests/ai/clankers/test_port.py::test_two_states_that_differ_only_in_hidden_cards_give_one_view`
- `tests/ai/clankers/test_port.py::test_at_a_waiting_scry_only_the_seat_that_scries_sees_the_cards`
- `tests/ai/clankers/test_port.py::test_after_a_scry_the_seat_knows_the_cards_it_kept_on_top_in_order_until_they_leave`
- `tests/ai/clankers/test_port.py::test_a_transient_returned_to_hand_by_garbage_collector_is_named_in_the_other_seats_view`
- `tests/ai/clankers/test_port.py::test_a_known_card_is_forgotten_once_it_leaves_the_hand`
- `tests/ai/clankers/test_port.py::test_facts_are_the_cores_json_and_the_digest_reads_them`
- `tests/ai/clankers/test_port.py::test_outcome_on_a_finished_game_matches_the_core`
- `tests/ai/clankers/test_port.py::test_known_lists_are_each_seats_60_cards_by_name`
- `tests/ai/clankers/test_port.py::test_a_seeded_game_through_the_port_replays_step_for_step_across_hash_seeds`
- `tests/ai/clankers/test_port.py::test_a_game_through_the_port_never_calls_the_global_random`
- `tests/ai/clankers/test_fork.py::test_a_fork_after_8_turns_shares_no_mutable_object_with_the_original`
- `tests/ai/clankers/test_fork.py::test_stepping_a_fork_two_turns_leaves_the_original`
- `tests/ai/clankers/test_fork.py::test_the_pickle_names_only_the_core_the_clankers_bot_package_and_the_standard_library`
- `tests/ai/clankers/test_fork.py::test_fork_round_trip_time_at_turns_4_8_and_12`
- `tests/ai/clankers/test_redeal.py::test_redeals_match_the_true_libraries_and_random_draws_no_more_often_than_chance[p1]`
- `tests/ai/clankers/test_redeal.py::test_redeals_match_the_true_libraries_and_random_draws_no_more_often_than_chance[p2]`
- `tests/ai/clankers/test_redeal.py::test_two_true_states_with_one_view_and_one_rng_deal_one_world[p1-ids-move]`
- `tests/ai/clankers/test_redeal.py::test_two_true_states_with_one_view_and_one_rng_deal_one_world[p1-names-swap]`
- `tests/ai/clankers/test_redeal.py::test_two_true_states_with_one_view_and_one_rng_deal_one_world[p2-ids-move]`
- `tests/ai/clankers/test_redeal.py::test_two_true_states_with_one_view_and_one_rng_deal_one_world[p2-names-swap]`
- `tests/ai/clankers/test_redeal.py::test_a_redeal_moves_no_card_the_seat_can_see_and_keeps_every_zone`
- `tests/ai/clankers/test_redeal.py::test_a_redeal_keeps_the_seats_own_waiting_scry_and_deals_the_other_seats_scry_new_cards`
- `tests/ai/clankers/test_combat.py::test_the_model_resolves_every_combat_as_the_core_does`
- `tests/ai/clankers/test_combat.py::test_shields_prevent_first_then_armor_in_object_id_order`
- `tests/ai/clankers/test_combat.py::test_armor_that_exhausts_can_destroy_its_host_as_the_core_does`
- `tests/ai/clankers/test_combat.py::test_every_hit_is_computed_before_any_is_dealt_so_a_dying_blocker_still_hits_back`
- `tests/ai/clankers/test_combat.py::test_marked_damage_counts_and_a_cascade_takes_the_parts`
- `tests/ai/clankers/test_combat.py::test_an_attack_triggers_numbers_and_an_unblocked_hit_reach_the_core`
- `tests/ai/clankers/test_combat.py::test_a_free_kill_is_blocked`
- `tests/ai/clankers/test_combat.py::test_a_loaded_chassis_does_not_chump_out_of_lethal_range`
- `tests/ai/clankers/test_combat.py::test_at_lethal_the_cheapest_chump_is_chosen`
- `tests/ai/clankers/test_combat.py::test_an_attack_triggers_numbers_are_counted_foundry_bracer_makes_lethal`
- `tests/ai/clankers/test_combat.py::test_armor_that_exhausts_is_counted_thick_hides_host_does_not_block_a_5`
- `tests/ai/clankers/test_combat.py::test_the_block_solver_steps_through_its_declaration_and_confirms`
- `tests/ai/clankers/test_combat.py::test_the_clone_confirmation_never_changed_the_models_pick_on_the_differentials_block_positions`
- `tests/ai/clankers/test_combat.py::test_same_view_same_choice_after_a_redeal_with_another_seed`
- `tests/ai/clankers/test_combat.py::test_the_solvers_draw_no_random_number`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_file_holds_the_seven_combat_positions`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-hold-one-back]`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-block-free-kill]`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-block-free-kill-other-hand]`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-no-chump-with-a-loaded-chassis]`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-chump-with-a-solo-part]`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-race-a-faster-clock]`
- `tests/ai/clankers/test_combat_puzzles.py::test_the_solver_passes_the_position[clankers-hold-back-against-the-crack-back]`
- `tests/ai/clankers/test_combat_puzzles.py::test_twins_get_one_declaration`
- `tests/ai/clankers/test_combat_puzzles.py::test_a_declaration_is_the_same_for_any_bot_seed`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-bolt-driver-for-lethal]`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-forge-discount-buys-the-foreman]`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-spread-weapons-against-forge]`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-forge-turn-one-foreman]`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-no-targetless-transient]`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-mirth-keeps-three-synchronize]`
- `tests/ai/clankers/test_combat_puzzles.py::test_main_positions_wait_for_the_deploy_search[clankers-patch-the-damaged-wall]`
- `tests/ai/clankers/test_registry.py::test_the_bench_loads_the_clankers_registry`
- `tests/ai/clankers/test_registry.py::test_the_forge_and_ethos_pairings_are_among_the_ordered_pairings`
- `tests/ai/clankers/test_registry.py::test_every_pairing_deals_through_build_match`
- `tests/ai/clankers/test_registry.py::test_five_pairs_of_combat_against_random_have_no_error_and_replay_exactly`
- `tests/ai/clankers/test_registry.py::test_the_combat_bot_answers_main_and_choice_with_its_own_rng`

## Test outcomes changed

None. Every id at the base has the same outcome at the head (proofs 12 and 13).

## What the brief asked that I did not do

- Step 2's commit holds the solvers' code beside the model (written together); their tests are step 3's commit.
- The open items' tests were not run "failing at the base" by reversing the source: the port is new code, so at the base the tests cannot import it. The base's state is shown by the brief writer's probe instead (proof 2).
- Nothing else.

## Breaks for others

- **CLK-B2:** the port as built (above); fork 0.43 ms p50, redeal 0.08 ms, apply 0.09 ms, legal 0.04 ms, digest 0.22 ms (proof 5); the solvers' time (proof 9: an attack decision on a wide board can take 0.6 s, so a Hard plan that reaches the attack step should hand it to the solver); `Race` as the score parameter; the limits listed under "The solvers as built". `PlannerBot`'s beam goes on through the seat's own attack steps, because a line ends only when the decision passes to another seat; CLK-B2 decides whether a plan stops at the attack.
- **CLK-7 and CLK-8:** the port's `Result` has no `notes` (a part that "landed solo"); the server reads them from the core's `apply`.
- **CLK-7:** `registry._decks` and `tests/ai/clankers/seeded.deck` read the deck lists from `CLAN_STARTER_DECKS`, whose import loads the old card modules and the old engine; each imports it inside a function. CLK-7 moves the lists.
- **CLK-7:** `tests/ai/clankers/core_puzzles.py` builds the combat positions on the core beside `puzzle_setup.py`; when CLK-7 deletes the old engine, `test_puzzles.py`'s combat checks can move onto it.
- **CLK-5:** the differential names its decks, so MIRTH does not join it on the merged head; extending it to `CLAN_mirth` is CLK-B2's. Synchronize ties units together in combat, which the model does not see (the clone confirmation covers block decisions only).
- **CLK-6, a core rule that reads as wrong once the solvers play it:** automatic armor makes a host weaker than its printed integrity whenever an add-on's integrity bonus exceeds its armor: Tungsten Carapace (+4, Armor 3) and Thick Hide (+3, Armor 2) take away more integrity than they prevent, so the block solver treats a Workshop Prototype with Thick Hide (2/6) as a chump against 5 power (`test_armor_that_exhausts_is_counted_thick_hides_host_does_not_block_a_5`). CLK-6 decides armor's "may".
- **CLK-12 (decks):** Scrap Salvo (2 compute and 3 scrap) was played 0 times in the ETHOS deck by either bot over the 200 measured games; ETHOS gains scrap only from Long-Memory Husk's Reclaim 2.
