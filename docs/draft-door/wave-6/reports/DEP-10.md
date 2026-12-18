# DEP-10 report: Depths' rules a player meets, its port, combat model and planner bot, and the bar's first runs

Goal (the owner's): a good non-LLM bot per game, built on how the game is played well; the breaks a player meets fixed; what happens in a game made clear. This unit fixed six rules a person meets in Depths' engine files, then built Depths' port, an exact model of combat with the defender's best reply, and a planner bot at Regular and Hard on that fixed engine, and began the bar's runs.

Branch `hd-w6/DEP-10`, cut at `b536b3938bb97a92b379ffd7048b9f14e968a22c` (`hd-w6-all` with CORE-4 and CORE-5 merged). Scratch files named below are under `<scratch>/hd/w6/DEP-10/`. This Mac ran at load averages 6 to 160 during the unit (other sessions); every time below is CPU time converted to the reference machine through `src/ai/core/calibration.py`, unless it says wall time.

## What a player sees now

- **Skipjack Drone asks.** When a person's Skipjack Drone sinks and they hold a Torpedo charge, the board asks "Pay 1T: 1/1 Drone?" with two buttons, "Don't pay" first. Paying spends 1T and makes a 1/1 Drone at Surface; declining or letting the prompt time out makes nothing. At 0T nothing is asked and no Drone is made. Before: a free 2/1 Drone, nothing asked.
- **A volley never hits a sunk Vessel.** Two attackers at one 2/1 Wolf-cub: the first sinks it, the second deals nothing and stays tapped. Before: 6 damage on the card in the graveyard, sunk twice.
- **A Vessel that attacked is not attacking next turn**, so Pack Leader U-99 and Sea Wolf Scout count only the Submarines attacking now.
- **"Listening Post: Has Defender"** in place of "Listening Post: Defender: can't attack".
- **An ability's use writes its line**: "Human used Salvage Diver." before "Human's Salvage Diver dove to Periscope.".
- **A card goes only where its rules let it**: a Vessel does not attach ("Not a Crew or Weapon"), a Crew does not attach to the Flagship ("Can't attach to a Flagship"), a card that takes no target is refused one ("Takes no target"), an ability is refused more targets than it takes. Nothing is spent on a refusal.
- The bot a person meets is still the legacy one (DEP-11 seats this one).

## What a caller sees now

- `src/ai/depths/port.py`: `PORT` and `ENGINE_PORT`, `GamePort`s over `depths_actions` in the core's types.
- `src/ai/depths/combat.py`: the pure combat model (`snapshot_of`, `resolve`, `best_reply`, `rank_volleys`), equal to the engine on 200 seeded positions.
- `src/ai/depths/bot.py`: `Bot(seat, difficulty, rng)` at `regular` and `hard`, CORE-5's `PlannerBot` with Depths' evaluation (`features.py`, `weights.json`).
- The registry's rungs: `random` (over the engine's whole list), `regular`, `hard`, `legacy`, `legacy-easy`.
- `depths_actions`: the `pay` decision and its two actions, `owe_offer`, `offers`, `legacy_move`, the offers in `state_facts`; `depths.activate_ability` emits `ACTIVATE`.
- The bar: Hard beats legacy 0.9325 [0.9075, 0.955] over 200 pairs with no fleet flagged, passes all 15 positions, makes no error, and reads a whole turn at p95 2.26 s.


## Commits (in order)

| Commit | Step |
|---|---|
| `a1bbe8014` fix(depths): a sunk Skipjack Drone asks its controller to pay {1T} for a 1/1 Drone | 1.1 |
| `b3bbc7ede` fix(depths): a volley's later shot at a Vessel an earlier shot sank deals nothing | 1.2 |
| `36726ef26` fix(depths): a Vessel that attacked is not attacking next turn | 1.3 |
| `3017605f0` fix(depths): the Defender refusal reads "Has Defender" | 1.4 |
| `7579420b3` fix(depths): an ability's use emits ACTIVATE and writes its own log line | 1.5 |
| `1c7503208` fix(depths): a card goes only where its rules let it; the engine takes what legal_actions lists | 1.6 |
| `9a8b23c32` feat(depths-ai): Depths' port in the core's types, its attack chooser, and the registry on it | 2 (and 4's model) |
| `056b5edc5` test(depths-ai): the redeal keeps nothing the seat cannot see, and a live session's world plays out | 3 |
| `544585e51` test(depths-ai): the combat model equals the engine on 200 seeded detection positions | 4 |
| `688a8a9b9` feat(depths-ai): Depths' planner bot at Regular and Hard, on the ladder | 5 |
| `c77d2abc4` test(depths-ai): the puzzle loader poses its decision through depths_actions, and the bot passes every position | 6 |
| `aa28ddc4c` docs(depths-ai): the Depths AI files name no unit | proof 12 |
| `22a0deeea` perf(depths-ai): Hard plans with 128 search nodes; the budgets and caps say how they were set | 7, 8 |
| (the commit that adds this file) | report |

## Files changed (`git diff --numstat b536b3938..22a0deeea`; this report is added after)

| File | + | − |
|---|---:|---:|
| `frontend/src/games/depths.test.tsx` | 41 | 0 |
| `frontend/src/games/depths.tsx` | 3 | 2 |
| `src/ai/depths/bot.py` | 193 | 0 |
| `src/ai/depths/combat.py` | 402 | 0 |
| `src/ai/depths/features.py` | 153 | 0 |
| `src/ai/depths/port.py` | 294 | 0 |
| `src/ai/depths/registry.py` | 38 | 66 |
| `src/ai/depths/weights.json` | 23 | 0 |
| `src/cards/depths/submarine_fleet/carrier.py` | 18 | 4 |
| `src/engine/depths.py` | 49 | 11 |
| `src/engine/depths_actions.py` | 162 | 14 |
| `src/engine/depths_combat.py` | 15 | 6 |
| `src/engine/depths_turn.py` | 62 | 4 |
| `src/server/modes/depths_mode.py` | 11 | 0 |
| `tests/ai/depths/puzzle_setup.py` | 112 | 122 |
| `tests/ai/depths/test_bot.py` | 212 | 0 |
| `tests/ai/depths/test_bot_puzzles.py` | 80 | 0 |
| `tests/ai/depths/test_combat.py` | 156 | 0 |
| `tests/ai/depths/test_port.py` | 220 | 0 |
| `tests/ai/depths/test_redeal.py` | 177 | 0 |
| `tests/cards/depths/test_depths_card_census.py` | 3 | 4 |
| `tests/test_depths_ability_line.py` | 60 | 0 |
| `tests/test_depths_actions.py` | 15 | 9 |
| `tests/test_depths_combat_flags.py` | 90 | 0 |
| `tests/test_depths_defender_words.py` | 25 | 0 |
| `tests/test_depths_engine_takes_what_it_lists.py` | 109 | 0 |
| `tests/test_depths_skipjack_offer.py` | 198 | 0 |
| `tests/test_depths_volley_sunk.py` | 67 | 0 |

## Step 0 at the cut, and the probes at the head

- `tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths tests/ai/core` with the Depths recording and the Depths walk, `-m "not slow"`: `2 failed, 2266 passed in 117.48s`. The two fail at the cut and in the box's base run (`base6b/base.xml`): `tests/test_depths_log_lines.py::test_each_template_writes_its_line` and `tests/play/test_walk_depths.py::test_the_committed_corpus_is_a_fresh_walk[20]`, both PKM-7's (its report names them). `tests/ai/depths/test_fork.py::test_the_fork_is_cheap_at_turn_8` passes with no mark.
- Recordings at the cut against the committed fixtures (`rdiff.py`): client state 0 differing paths; event log 0; corpus seeds 35 and 40 0; seed 20 238 paths (PKM-7's "Walker lost: empty deck." line, its 50-line window).
- Legacy digests (`legacy_digests.py`, DEP-8's method rebuilt: 48 medium games over the 16 pairings and seeds 1-3, 32 easy over seeds 1-2, a fresh process each under `PYTHONHASHSEED=0`, a renumbered sha256 of the event log after every turn): `legacy.cut.txt`, 80 lines. In those games the legacy bot sent a target to a card that takes none 26 times; it sent no ability an extra target and attached nothing to a Flagship or that is not a Crew or Weapon.
- `ruff check --select F` on each file to be edited: 0 findings each (`ruff.cut.txt`).

| Probe (`probes.py`, the brief writer's) | At the cut (`b536b3938`) | At the head |
|---|---|---|
| Skipjack Drone sunk, its controller at 3T | in the graveyard; 3T; one 2/1 Drone; no choice | in the graveyard; 3T; no Drone yet: an offer is owed (pay leaves 2T and one 1/1 Drone, decline 3T and none: `tests/test_depths_skipjack_offer.py`) |
| Wolf-cub shot by two attackers | 2 `DAMAGE`; graveyard, damage 6; 2 `OBJECT_DESTROYED` | 1 `DAMAGE`; graveyard, damage 3; 1 `OBJECT_DESTROYED` |
| Seed 3, Wolfpack mirror, a fire whenever enabled | turn 4's Maneuver: Sea Wolf Scout still attacking | no Vessel attacking at any Maneuver through turn 30 |
| `read_volley` of a Listening Post | `(False, "Listening Post: Defender: can't attack")` | `(False, "Listening Post: Has Defender")` |
| `depths.attach` of a Coastal Raider to its own Flagship | `(True, "Attached")` | `(False, "Not a Crew or Weapon")` |
| a Crew: `legal_actions`' attach onto the own Flagship; `attach` | listed enabled; `(True, "Attached")` | listed disabled "Can't attach to a Flagship"; `(False, "Can't attach to a Flagship")` |
| `cast_spell` of Saturation Strike sent an enemy Vessel | `(True, "Spell cast")`, `SPELL_CAST` names it | `(False, "Takes no target")` |
| Salvage Diver's ability sent a target | `(True, ...)`; events `DEPTHS_DIVE` only | `(False, "Takes no target")`; sent none: `ACTIVATE` then `DEPTHS_DIVE` |

The open items: §4.14 item 5 (1.1-1.3), item 15 (1.4, 1.5), item 37 (1.6, the port's kinds, the bot), item 18 (the fork test passes with no mark), §4.10 item 88 (the loader, step 6), §4.12 items 65-67 (step 0.4 measured; step 5's tests) are all closed at the head as the rows below say.

### Step 0.4 and 1.7: the legacy bot measured (200 pairs, run seed 1, `nice -n 19` here)

| Run | At the cut | After step 1 (`legacy.step1.txt`'s engine) |
|---|---|---|
| legacy against random | 0.850 [0.818, 0.880]; won 340, lost 60; Flagship sunk 329, empty library 71; Wolfpack 0.865, Silent Hunter 0.826, Carrier 0.826, Deep Strike 0.831, none flagged; legacy p95 0.100 ms a call | 0.858 [0.825, 0.887]; won 343, lost 57; Flagship sunk 322, empty library 78; 0.888, 0.815, 0.843, 0.843, none flagged |
| legacy against legacy-easy | 0.823 [0.787, 0.858]; won 329, lost 71; Flagship sunk 338, empty library 62; 0.803, 0.815, 0.814, 0.808 | 0.835 [0.800, 0.870]; won 334, lost 66; Flagship sunk 341, empty library 59; 0.820, 0.815, 0.849, 0.814 |

Longest game 52 turns at both; most calls 337-339.

## As built

### Step 1: the rules a person meets

- **The offer** (1.1). `depths_actions.DepthsOffer(seat, source, cost, effect, label)`; `owe_offer(state, offer)` records it in `state.depths_offers` (on the state, so a fork copies it, with or without a turn record; a design call against the brief's "on `state.depths_turn`": one place for both cases) only while the seat can pay. Skipjack Drone's death trigger calls it with `{1T}` and `skipjack_drone_paid`, which bumps Air Group Doctrine's count and makes the printed 1/1 (`_create_drone_event(..., power=1, hull=1)`). `decision` returns the oldest owed offer before any other decision, as `pay` of its seat (phase: the turn's); `legal_actions` lists `pay` (disabled with `charges.shortfall`'s words once the Torpedo is gone) and `decline`; `apply` pays and emits the effect's events, or makes nothing. Surface holds the turn's end (step `closing`) while an offer is owed; the answer then ends the turn. `state_facts["offers"]`. A legacy seat pays when it can (`legacy_actions`); `depths_turn._offer` asks a bot seat that way, a person through one `modal` `PendingChoice` whose options are "Don't pay" then "Pay 1T: 1/1 Drone" (the server's timeout answer, the first option, pays nothing), any other seat declines. The board's banner shows the person's modal prompt and `ChoiceModal` mounts for the person's own choice of either type.
- **The shot rule** (1.2). An unintercepted shot whose target is no longer in play deals nothing and emits nothing; its attacker stays tapped. The intercepted exchange as found at the cut and kept: the attacker fires at its interceptor, then the interceptor fires back with the power read before that shot, even when the shot sank it (`test_an_interceptor_the_attackers_shot_sinks_still_fires_back` passes at the cut and the head); the return fire now checks that the attacker is still in play. The docstring says so. `depths_mode._damage_line`'s skip stays: in the head's event-log game no `DAMAGE` meets a destroyed object (0, counted), so the skip meets no case there; it still guards a damage event a card emits at a Vessel another effect sank.
- **The flags** clear in `depths_actions._close_engagement`, on every path to Engagement's end.
- **The reasons**: `DEFENDER_CANT_ATTACK = "Has Defender"`; `depths.NOT_AN_ATTACHMENT = "Not a Crew or Weapon"`, `HOST_NOT_A_VESSEL = "Host is not a Vessel"`, `HOST_IS_FLAGSHIP = "Can't attach to a Flagship"`, `TAKES_NO_TARGET = "Takes no target"`, `too_many_targets(n)` ("At most n targets"); `move_refusal` reads them in the handlers' order.
- **`ACTIVATE`**: after paying and counting the use, before the effect: payload `object_id`, `player`, `ability_index`, `targets`. No Depths card or system interceptor listens to it (`git grep -n "EventType.ACTIVATE\b" HEAD -- src/cards/depths src/engine/depths*.py` printed nothing at the cut). Its line, `_ability_line`: "<seat> used <source>.", icon `ability`, the source's id, no amount.
- **The legacy targets**: `depths_actions.legacy_move` drops a target sent to a card with no `depths_target` or an ability that takes none; `legacy_actions` and a bot seat's `execute_action` use it. 25 such targets were dropped in the 80 legacy games (the 26 of the cut, less one game the flags changed); those 16 games differ only in `SPELL_CAST`'s targets and play the same number of turns.


### Step 2: the port (`src/ai/depths/port.py`)

- **Kinds**: main -> `main`, attack -> `attack`, detect -> `respond`, intercept -> `block`, discard and pay -> `choice`.
- **The action mapping**: `id` is the `DepthsAction`'s own (an ability's index is its `:#n`); `kind`, `source` = card, `targets`, `placement` = band, `x` (None for 0), `disabled_reason`, `label`, `chance`, `attackers` (a fire's Vessel), `blocks` (an interception's pair). `apply` decodes the action from those fields and the index; `test_each_engine_action_round_trips_through_the_port` checks every action of 8 random games (every 3rd decision, over 1,000 actions).
- **Order**: `ENGINE_PORT` keeps the engine's order. `PORT` lists a main decision's end of phase first: the planner breaks ties, and plays on once a turn's copies are spent, by `legal` order, and a free surface first made a spent turn surface a Vessel band by band (seen in a built position before the change).
- **The attack**: `PORT` lists "No attack" (`attack_done`) and `VOLLEYS = 8` whole volleys of `combat.rank_volleys`, kind `volley`, `attackers` and `targets` in declaration order, `placement` the bands joined by commas, id `volley:<a>@<t>/<BAND>;...`. A function of the public board, so one id in every world. `ENGINE_PORT` lists the per-fire actions; the registry's `random` rung uses it (random over the rules, DEP-8's numbers stand: the same list in the same order).
- **Whole answers**: `apply` takes `detections` (targets) and `interceptions` (blocks), checks the whole with the engine's own checks (`_combat_refusal`, the Sonar), then applies the per-item actions and the `*_done`; a step refused after the whole was checked raises.
- **`view`** keys: `seat`, `turn`, `active`, `order`, `phase`, `record` (the turn's record), `combat`, `raise`, `pools`, `cap`, `flagships` (hull left), `board` (per object in board order: id, controller, name, power, hull, damage, tapped, then `state_facts`' band, detection, sickness, flags, attachments, modifiers, Depths records, ability uses), `graveyards`, `hand_sizes`, `library_sizes`, `hand` (the seat's own: id and name), `offers` (the seat's). No library id, no other hand's id (`test_two_states_that_differ_only_in_what_the_seat_cannot_see_give_one_view`).
- **`facts`** = `depths_actions.state_facts` (with the offers). **`outcome`** = the registry's `cause`, moved here. **`known_lists`**: each seat's cards but its Flagship and tokens, sorted.
- **`CHANCE_CARDS`**: Pressure Hull Veteran (dive, surface: "Crush-Dive: draw 1.") and Sea Wolf Scout (attack alongside another Submarine: "draw 1"). Found by text over the served cards (only these and Diesel Whisper and Recon Drone draw; those two draw for the other seat in the seat's line) and by `chance_probe.py`, which applied every enabled action of every 2nd decision of 32 legacy games on a fork (3,165 positions): only Pressure Hull Veteran's moves drew for the acting seat; Crush-Depth Charges and `intercept_done` drew for the other seat (a Recon Drone sunk). No served card reads the state RNG in play. The census test (`test_no_action_that_draws_for_its_seat_is_left_unmarked`, every 6th decision of 16 legacy games) finds no unmarked draw, and a planted Pressure Hull Veteran with its entry removed is named.
- **The registry**: `_Port` and its docstring lines are gone; `PORT`, `ENGINE_PORT` and `cause` come from `port.py`; `BOTS` holds `random` (`RandomLegal` over `ENGINE_PORT`), `regular`, `hard` (`Bot(seat, tier, bot_rng(seed))`), `legacy`, `legacy-easy`. `_Driver`: a port bot is asked at its own port's decision (`ENGINE_PORT` for random, else `PORT`) and applied through it; a legacy seat through `legacy_answer` as before; every call is metered with its kind and turn. `CAPS` stand (below).

### Step 3: the redeal

`redeal_pools(fork, seat, rng, [[library_<seat>], [hand_<other>, library_<other>]])`, nothing pinned: no served card moves a card from a public zone back to a hidden one (`grep` over the SUBS cards: no zone change to a hand or library). Tests (`tests/ai/depths/test_redeal.py`, 6): over 50 redeals no library's top five matched more than twice and no RNG draw matched; two games the seat cannot tell apart deal one world; a Vessel dealt into the hand deploys and the library's cards run no handler; a live session's world plays to its end, the live game unchanged. The redeal costs 0.096 ms median at turn 6 (wall, this Mac). The fork through `fork_cost` on the reference machine: turn 4 1.87 ms, turn 8 2.40, turn 12 2.30; a deep copy here 5.73, 6.10, 6.47 ms of CPU; the fork per deep copy 0.57, 0.61, 0.42 (`fork_costs.step3.txt`).

### Step 4: the combat model (`src/ai/depths/combat.py`)

- **The snapshot** (`snapshot_of`): each Vessel in play with power (`get_power`, so a declaration's pump is in it once declared), hull left, band, homing (printed keywords, as the damage modifier reads them), reach, Flagship, Defender, tapped, sick, intercept-once used, detected, the price to detect now and as if undetected.
- **`resolve`** follows `assign_damage` after step 1.2: shots in declaration order, a sink at once, the depth modifier (bands between firing band and target, at least 1; none for homing), the intercepted exchange as the engine does it (above), an attacker whose interceptor an earlier shot sank hits its target, detections paid in volley order within the Sonar. An attacker no longer in play when the defender answers (Crash-Boat Pilot sacrificed as it attacks) is left out of the declared volley.
- **`best_reply`**: every 1:1 matching of legal interceptors (untapped, not sick, not a Flagship, intercept-once unused, within 1 band of the attacker's target, 2 with reach) to detectable-within-Sonar or detected attackers; it detects exactly what it intercepts (detecting another only spends Sonar); exact up to 6 and 6, greedy above. Scored by `exchange`: Vessels by power plus printed hull, Flagships by `hull_worth(h) = h - 20/(h+1)` (steeper near 0, -1000 sunk), Sonar spent at 0.5.
- **`rank_volleys`**: each ready Vessel aims at each opposing Vessel or the Flagship from the dominated band (the target's when at or above its own, else its own; homing its own). Built greedily one shot at a time against `best_reply`, less 0.25 a tapped attacker, then improved by moving one shot to another target or home until nothing improves; every volley scored is ranked. Overkill is only a worse score.
- **The differential** (`tests/ai/depths/test_combat.py`): 200 positions at a fresh detection decision of random-legal games over the 16 pairings, the model's reply and three others each (none, two random): 800 replies, 49 with blocks, `resolve` equal to the engine on a fork in every one (damage per Vessel, sunk set, Flagship damage). Nothing left out by name: no position met an effect the model leaves out. `best_reply` p50 0.003 ms, p95 0.038 ms; `rank_volleys` p50 0.13 ms, p95 0.46 ms on the reference machine. No listed volley of `PORT` is refused: `test_every_volley_port_lists_is_taken` (seeds 1 and 2, the first 8 pairings, at least 50 volleys each).

### Step 5: the bot (`bot.py`, `features.py`, `weights.json`)

- **Features**, each the seat's less the other's, in the combat model's units: `hull` (`hull_worth` of the Flagship), `race` (the other seat's clock to sink the seat's Flagship with every Vessel firing unblocked from the Flagship's band, less the seat's; at most 10 turns), `board` (each Vessel's power, worth 15% more per Sonar of its detection price up to 4, plus hull left; 30% less when an opposing ready Vessel sinks it with one shot), `charges`, `guard` (an interceptor ready next turn and the Sonar to detect the other seat's most powerful Vessel), `hand`, `library` (up to 8). While the seat's turn is on, the other seat's charges, hand and library count its coming Dive, so a line that ends the turn compares with one the search stopped inside it (found in a built position: every line that ended the turn lost a charge of material to the other seat's resupply).
- **Weights** (hand, from `depths.md` §2 and §4, each reason in `weights.json`'s `why`): hull 1.0, race 1.5, board 1.0, charges 0.3, guard 1.5, hand 1.0, library 0.5. No fit was made.
- **The threat**: the other seat's best volley next turn by `rank_volleys` on `combat.next_turn` (its Vessels untapped and ready, the seat's as left, the seat's Sonar), to the other seat, at least 0. The damage the other seat's hand could deal is not in it.
- **The leaves**: at the other seat's detection or interception, `reply` (the exact best) applied on a copy and the position after the damage scored, following at most 4 answers; at its pay offer, the worse of its two answers; at the seat's own Maneuver or attack (the beam stopped before the attack), the evaluation less the threat plus the chooser's best volley from there (`attack_to_come`); else the evaluation less the threat.
- **The prior**: end of a phase -10, a deploy whose hull beats the other seat's best power 3, another deploy 2, a cast, ability, attachment or mine 1.5, a dive with 2 Sonar 1.5 (else 0.5), a volley 1, no attack 0.
- **The solvers**: `respond` and `block` the exact reply as one whole answer on the dealt world; `attack` outside a plan the chooser's best volley when its value is above 0, else no attack; `choice` through `planner.choose`.
- **`Bot`** is CORE-5's `PlannerBot` with the above; no planner, fork or meter change was needed.


### Step 6: the loader and the positions

The loader (`tests/ai/depths/puzzle_setup.py`) sets the turn's record at the position's step and plays a combat position's prelude through `depths_actions.apply`, so the attack is `game.combat_manager`'s and `depths_actions.decision` is the position's decision (checked in `_check_invariants`). `legal_now`'s main actions are `depths_actions.legal_actions`' enabled ones in the loader's shape (a cast with each target set and X it takes, an ability with its targets: item 88); attack, respond and block stay whole declarations, matchings and Sonar sets, read from the game's manager; `apply_now` applies the engine's actions in order. The loader's own manager, `_main_candidates`, `_call`, `_accepted` and `_made_its_change` are gone (no caller outside the file: `git grep -n "puzzle_setup" -- src tests scripts .claude` names only the Depths tests that import `build`, `legal_now`, `apply_now`, `matches`, `resolve`, `seat_view`, unchanged). `normalised(action, game)` maps a port's action (a volley to `declare_attackers`, a whole detection to `detect` at its prices, a whole interception to `declare_interceptors`, end of phase or turn to `end_turn`, an ability's index into `x`). `test_puzzles.py` is unchanged and passes but for the one flip of step 1.6 (below); no position's answer moved, so no `guarded:`.

**The positions** (`tests/ai/depths/test_bot_puzzles.py -rA`, at the final budgets, `puzzles.final.txt`): Hard passes all 15 over bot seeds 0 to 4 (75 of 75), Regular all 15, and the twin pair gets one action. Criterion 4 is met: both `blunder` positions and 13 of 13 `play_well`.

| Position | Hard's action (seeds 0-4) | Regular |
|---|---|---|
| depths-banked-charges-play-a-vessel (blunder) | Deploy Pressure Hull Veteran at Crush (1.6-2.2 s wall here) | the same |
| depths-deploy-hull-over-their-power (twin) | Deploy Escort Carrier at Periscope (0.6-1.4 s) | the same |
| depths-deploy-hull-over-their-power-other-hand (twin) | Deploy Escort Carrier at Periscope (0.7-1.0 s) | the same |
| depths-detect-the-one-you-can-block | Detect 1 (0.01 s) | the same |
| depths-dive-the-drone-without-homing | Dive Recon Drone (0.9-1.1 s) | the same |
| depths-dive-the-two-power-cub | Dive U-Boat Wolf-cub (0.7-0.9 s) | the same |
| depths-fire-from-the-flagship-band | 1 at Flagship (0.01 s) | the same |
| depths-fire-from-the-target-band-to-sink | 1 at U-Class Stalker (0.01 s) | the same |
| depths-no-blocker-keep-the-sonar | No detection (0.01 s) | the same |
| depths-saturation-strike-before-combat | Cast Saturation Strike (1.5-1.8 s) | the same |
| depths-shallow-attacker-picks-the-shallow-target | 1 at Snorkel Stalker (0.01 s) | the same |
| depths-sink-the-new-vessel-then-the-flagship | Attack with 2 (0.01-0.04 s) | the same |
| depths-sink-the-sick-frigate | Attack with 2 (0.01-0.14 s) | the same |
| depths-spend-idle-sonar (blunder) | Deploy Bottom-Crawler Probe at Deep (0.9-1.3 s) | the same |
| depths-wall-blocks-the-small-attacker | Intercept 1 (0.01 s) | the same |

Times are wall time on this Mac at load 60 to 160, not readings on the reference machine.

**Step 5.6's tests** (`tests/ai/depths/test_bot.py`, all pass at Hard): no Defender Vessel named (a Listening Post stays home, the Raider attacks); with only the Flagship opposite it deploys the Coastal Raider and casts no Crush-Depth Charges (the cast at the Flagship is listed disabled); it keeps the Sonar Black Demon X-7 needs rather than dive the Raider; a Carrier seat with Yamamoto and a Pilot Cadet at 1T deploys the Cadet; a 3-power Vessel at Deep fires at the Flagship from Periscope; a 2/1 at Surface attacks the Flagship for 1; a Coastal Raider with 2S dives to Periscope and hits for 3; two attackers and a 2/1 opposite take two targets; Black Demon X-7 is deployed (under the medium 1.5 ratio); Battery Reroute's "{2T}: gain 1 SC." buys the Raider's dive (Frogman Squad's tap, the brief's example, does nothing at this engine: below); the defender's answer names only attackers the engine took. The same view with the other seat's hand and library swapped gets one action at Hard from one seed; Hard on both seats plays 12 turns of two pairings through the registry.


### Step 7: tuning (run seeds 101-104 only)

Each candidate played Hard against legacy on the same 48 pairs (run seeds 101 and 102, pairs 0-23 of each), two shards on the suite box (`<scratch>/hd/w6/DEP-10/bar/`: `shard.py`, `merge.py`, `remote_ladder.sh`, `queue.sh`; a candidate's weights and budgets are read by the shard from a file, `candidates/*.json`, at commit `c77d2abc4`):

| Candidate | Games won of 96 | CPU s a game on the box | Most calls, turns |
|---|---|---|---|
| hand weights, Hard 64/6/3/3 (the step before) | 84 | 18-21 | |
| hand weights, Hard 128/8/3/3 | 86 | 31-42 | 266, 45 |
| race 3.0, guard 1.0, Hard 128/8/3/3 | 85 | 30-37 | 271, 45 |

The three are within each other's noise at 96 games (the memory's ~15-point run-to-run spread; a binomial 95% half-width of about 6 points at 0.88), so the hand weights stay and no fit was made. Hard keeps 128 nodes: it costs twice 64 and won as often against legacy, but criterion 3b asks Hard to beat Regular (24 nodes), and a wider gap in search is the lever this bot has; its whole turn still reads 2.22 s at p95 (step 8). No scripted line (`plans.py`) was written: every position the search could be shown to miss passed without one (step 6), the Black Demon and Crush-Depth loops were not measured as missed, and Wolfpack payoffs need no order (`declare_attackers` marks every attacker before any `ATTACK_DECLARED`, `depths_combat.py`'s two passes; checked: Pack Leader's count reads the flags set in the first pass). The volley constant (8) and the prior were not varied. Hard against random on run seeds 103 and 104 (20 pairs, for the caps): 39 of 40 won.

### Step 8: budgets

In `bot.py`'s docstring: per-call costs (`costs.step8.txt`, turns 4, 8 and 12 of three seeded games, median of 7, reference ms): fork 1.6-2.1, `fork_world` 1.6-2.6, redeal under 0.1, `PORT.apply` about 0.1, `PORT.legal` 0.3-0.5 (main) and 0.2-1.6 (attack, the chooser), `state_digest` with facts 0.2-0.3, evaluation 0.2-0.5, threat 0.2-0.9, a leaf 0.3-2.2, a leaf at the defender's reply 6-9. One 64-node Hard plan under cProfile (`profile.step8.txt`): 0.75 s wall at load 140, 87 forks 0.49 s of it. `BUDGETS`: Regular 24/4/2/2 (26 copies a plan), Hard 128/8/3/3 (134). Read through `bench`'s meter on the suite box over the c128 tuning run (988 Hard turns, 96 games): a whole Hard turn p50 1.09 s, p95 2.22 s; any other Hard decision p95 0.12 s; the reference constant's versions matched. `wall_ceiling_s` is the presets'.

### Step 9: the bar

Played on the frozen bot `22a0deeea` on the suite box, two shards at its low priority (`remote_ladder.sh`, `shard.py` playing pairs `[lo, hi)` with `bench._play_one`, `merge.py` rebuilding `run`'s JSON with bench's own functions; proven on 4 pairs, `prove_merge.txt`). Each shard's `.sha` file names `22a0deeea32ebfb53180a96ec26202519575a841`. A Hard game against legacy costs 32.6 s of CPU on the box (30-42 s across the tuning runs), so the first run took about 2 h 20 min of wall time at two shards.

| Criterion | Run | Result | Verdict |
|---|---|---|---|
| 1 | `hard` against `legacy`, 200 pairs, run seed 1 (`hard_legacy.json`) | 0.9325, 95% interval [0.9075, 0.955]; Hard won 373, lost 27, 0 draws, 0 errors | pass (`ladder.py bar --vs-legacy`: "pass 1 against legacy") |
| 2 | that run's deck table | Wolfpack 0.938 (89 pairs, 78 up, 0 down), Silent Hunter 0.927 (89, 76, 0), Carrier 0.913 (86, 71, 0), Deep Strike 0.936 (86, 75, 0); no fleet flagged by Holm at 5% | pass |
| 3a | `hard` against `random`, run seeds 1, 111-114, 1,000 pairs pooled | not played (DEP-11); on the tuning seeds 103 and 104 Hard won 39 of 40 | not judged |
| 3b | `hard` against `regular`, 200 pairs, run seed 1 | not played (DEP-11) | not judged |
| 4 | the positions | both blunder positions and 13 of 13 play-well, Hard over seeds 0-4 and Regular; the twin rule holds | pass |
| 5 | every run's errors and times | 0 errors; a whole Hard turn p50 1.12 s, p95 2.26 s over 3,976 turns, any other Hard decision p95 0.11 s, read through `bench`'s meter on the suite box (which reads 0.82-0.99 of the reference machine, PLAN §4.2, so on the reference machine the turn's p95 would read at most about 2.75 s, still under 3 s) | pass on this run; the bound is near enough that DEP-11 reads it on the reference machine |

Causes in the criterion-1 run: Flagship sunk 388, a draw from an empty library 12 (all 12 Hard's losses: a Hard seat that runs its library out while ahead on board, a fault for DEP-11's tuning: the `library` weight, 0.5, does not keep it from drawing out). Hard's 15 other losses were Flagships sunk. Longest game 51 turns, most bot calls 282, the mean 19.5 turns. Legacy's calls p95 0.11 ms. The fire census (cards Hard never played, by fleet): Wolfpack Admiral Dönitz, Hammerhead U-505, Pack Leader U-99, Type-VII Veteran, Wolfpack Doctrine; Silent Hunter Iron Discipline, Type-XXI Phantom; Carrier Air-Sea Coordinator, Fleet Admiral Yamamoto, Fleet Carrier "Hiryu"; Deep Strike Triton-Class. Black Demon X-7 was played twice and Crush-Depth Doctrine 12 times in 400 games: the dear finishers rarely come down in games of about 20 turns that Hard wins early.

**The runs left, for DEP-11** (on `22a0deeea`, before its swap): 3a (1,000 pairs against random over run seeds 1 and 111-114; Hard games against random ran 18-26 turns, about 20 s of CPU each on the box: about 11 CPU-hours), 3b (200 pairs Hard against Regular, both seats searching: about 5 CPU-hours), the self-play floor (Regular against Regular, 200 pairs) and Regular against legacy (200 pairs). None was started; no extension was needed (criterion 1's share is far above 0.60).


## Recordings and corpus, by fix

Recorded to scratch after each fix (`record.sh`: `snapshot_recorder depths --out`, `test_depths_event_log_unchanged.py --out` under `PYTHONHASHSEED=0`, `tests.play.walk depths --seed 20 --seed 35 --seed 40 --out`) and compared with the step before (`rdiff.py`, every differing path grouped):

| Fix | Client state | Event log | Corpus 20 | Corpus 35 | Corpus 40 |
|---|---|---|---|---|---|
| 1.1 the offer | 0 | 0 | 0 | 0 | 0 |
| 1.2 the shot rule | 0 | from event 129: the second shot's `DAMAGE` and `OBJECT_DESTROYED` at `#19`, which event 126 had sunk, are gone; 660 events to 618, 30 turns both, the same winner | 0 | 0 | 0 |
| 1.3 the flags | 0 | 0 | from state 44: Walker's hand 8 to 7 and library 17 to 18 (Sea Wolf Scout's draw on a stale ally is gone), the rest of the walk follows | 0 | 0 |
| 1.4 the Defender words | 0 | 0 | 0 | 0 | 0 |
| 1.5 `ACTIVATE` and its line | 0 | 0 | 0 | from state 47: "Walker used Battery Reroute." before "Walker gained 1S from Battery Reroute.", the 50-line window shifting | 0 |
| 1.6 the refusals | 0 | 2 paths: two `SPELL_CAST` payloads lose the legacy bot's target for a card that takes none | 0 | 0 | 0 |
| steps 2-8 (the head) | 0 | 0 | 0 | 0 | 0 |

At the head against the committed fixtures: client state 0; event log 2,917 paths (1.2, 1.6); corpus 20 10,839 paths (PKM-7's at the cut, and 1.3); corpus 35 7,109 paths (1.5); corpus 40 0. No fixture was written. The recorder needs no patch for the offer: the recorded game meets none (the recorder answers a choice by its first options, as the server's timeout does).

Legacy digests by fix (`ldiff.py`, each against the step before, naming each changed game and the turn after which its digest first differs; `legacy.step1.txt` = after 1.6): 1.1 32 of 80 games differ, every one a Carrier game (the offer's 1T and the 1/1), first after turns 3 to 23; 1.2 79 of 80 (the legacy medium bot overkills), turns 5 to 34; 1.3 10 of 80, every one a Wolfpack game (Wolfpack payoffs and Sea Wolf Scout's draw), turns 11 to 27; 1.4 0; 1.5 18 of 80 (the `ACTIVATE` event, turn counts unchanged), turns 8 to 30; 1.6 16 of 80, exactly the games with a dropped target (25 targets), turn counts unchanged, turns 9 to 38. The per-game lines are `ldiff.step1.1.txt` to `ldiff.step1.6.txt`. At the head `legacy_digests.py` equals `legacy.step1.txt` (80 lines; `cmp`).


## Tests added, deleted, renamed, and whose outcome changed

- **Added** (all pass at the head): `tests/test_depths_skipjack_offer.py` (7), `tests/test_depths_volley_sunk.py` (2), `tests/test_depths_combat_flags.py` (2), `tests/test_depths_defender_words.py` (1), `tests/test_depths_ability_line.py` (2), `tests/test_depths_engine_takes_what_it_lists.py` (5), `tests/ai/depths/test_port.py` (10), `tests/ai/depths/test_redeal.py` (6), `tests/ai/depths/test_combat.py` (3), `tests/ai/depths/test_bot.py` (14), `tests/ai/depths/test_bot_puzzles.py` (91: Hard on 15 positions over 5 seeds, Regular on 15, the twin), `tests/ai/depths/test_registry.py::test_each_rung_plays_a_pair_against_legacy[regular]` and `[hard]` (the rungs are new); `frontend/src/games/depths.test.tsx` "DepthsGameBoard offers" (1 vitest).
- **Deleted**: none.
- **Renamed**: `tests/test_depths_actions.py::test_each_attack_refusal_is_in_a_players_words[Defender: can't attack]` is now `[Has Defender]` (step 1.4), passing.
- **Changed on purpose** (the integration re-records): `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` (1.2, 1.6); `tests/play/test_walk_depths.py::test_the_committed_corpus_is_a_fresh_walk[35]` (1.5); `[20]` already failed at the cut (PKM-7) and now also differs by 1.3. The Depths client-state recording does not change.
- **Flips in parts of files this unit does not own** (the expectation each should now hold):
  - `tests/cards/depths/test_depths_card_census.py::test_every_spell_is_cast_with_a_vessel_on_each_side[<45 cards>]` (`1c7503208`): it sends every spell the opposing Raider as a target, "which they ignore"; a card with no `depths_target` is now refused one ("Takes no target"). Expectation: `targets=[target.id] if spec else []` at its line 79. This file is this unit's only for Skipjack Drone's lines.
  - `tests/ai/depths/test_puzzles.py::test_loader_places_attachments_doctrines_and_attach_choices` (`1c7503208`): a Crew is no longer legal onto the Flagship. Expectation: `attaches == {(host.id,)}` at its line 407.
- **Base failures met** (not this unit's): the five other modes' recordings (`[mtg]`, `[hearthstone]`, `[pokemon]`, `[yugioh]`, `[minecraft]`), `tests/test_depths_log_lines.py::test_each_template_writes_its_line` and corpus `[20]`, all failing in `base6b/base.xml`.

## Proofs

Each from the worktree root with `PYTHONPATH=.`, under `nice -n 10` on this Mac unless named.

1. **Each regression test fails at the cut and passes at the head** (`proof1.sh`, `proof1.txt`): each fix's source change reversed in this worktree (`git diff <fix>~1 <fix> -- <its source files> | git apply -R`), its tests run, `git checkout -- <files>`, `git status` empty after each.
   - 1.1 base `7 failed in 2.01s`, head `7 passed in 1.90s`; the vitest (depths.tsx reversed): base `Tests 1 failed | 2 passed | 34 skipped`, head `Tests 3 passed | 34 skipped`.
   - 1.2 base `1 failed, 1 passed` (the second shot; the exchange test passes at the cut, as it should), head `2 passed`.
   - 1.3 base `2 failed`, head `2 passed`. 1.4 base `1 failed`, head `1 passed`. 1.5 (1.6 reversed first) base `2 failed`, head `2 passed`.
   - 1.6 base `6 failed` (the five tests and `test_the_legal_list_agrees_with_the_engine` with the widened candidates: "accepted but not listed enabled"), head `6 passed in 6.68s`. Passed.
2. **The legacy games are the reference**: `legacy_digests.py` at `c77d2abc4` (the bot's code does not reach legacy games) into `legacy.head.txt`, 80 lines, `cmp` equal to `legacy.step1.txt`; each line that differs from `legacy.cut.txt` is named above by fix. Passed.
3. **The legal list agrees with the engine**: the committed sample (`test_the_legal_list_agrees_with_the_engine`, widened) `{'disabled': 1109, 'enabled': 433, 'candidates': 5665, 'positions': 49}`, passed; the scratch run (`full_differential.py`, every 25th decision of the 32 legacy games of seeds 1 and 2): `{'disabled': 5591, 'enabled': 1953, 'candidates': 34889, 'positions': 254, 'main': 148, 'attack': 54, 'detect': 22, 'intercept': 22, 'discard': 8} 26.9 s wall, 20.5 s CPU`, no disagreement. Passed.
4. **The port and the redeal**: `test_port.py` (10 passed; `ENGINE_PORT: {'enabled': 37436, 'disabled': 108079, ...}` at every decision before the 4th-decision cut, `PORT: {'enabled': 5422, 'disabled': 21454, 'main': 597, 'attack': 87, 'respond': 68, 'block': 62, 'choice': 42}`), `test_redeal.py` (6 passed), `test_fork.py` (11 passed), `test_registry.py` (8 passed). Costs: above (step 3). Passed.
5. **The combat differential**: 200 positions, 800 replies, 49 blocked, no difference, no exclusion. Passed.
6. **The bot's tests and the positions**: `test_bot.py` 14 passed, `test_bot_puzzles.py -rA` 91 passed (`puzzles.final.txt`, the table above). Passed.
7. **The bar**: criterion 1 run (`hard_legacy.json`, merged from two shards at `22a0deeea`) and `python3 scripts/ladder.py bar --vs-legacy <scratch>/hd/w6/DEP-10/hard_legacy.json`: `pass 1 against legacy: hard against legacy: 0.932 [0.907, 0.955] over 200 pairs`, `pass 2 every deck: no deck flagged`, `not judged 3a`, `not judged 3b`, `pass 5 errors: 0 errors in 1 runs`, exit 0. The table is in step 9 above. Passed for 1, 2, 4 and 5; 3a and 3b not played.
8. **The tests**: the named set (`tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths tests/ai/core tests/server tests/play/test_walk_depths.py`), twice at `22a0deeea` (`proof8.run1.txt` at `c77d2abc4`, `proof8.run2.txt` at `22a0deeea`): `55 failed, 2514 passed in 481.02s` and `55 failed, 2514 passed in 375.54s`, the same 55 ids both times: the event log and corpus `[35]` (changed on purpose), corpus `[20]`, the log-lines template and the five other modes' recordings (all failing in the base run), and the 46 flips named above. Passed but for those. `npx vitest run src/games/depths.test.tsx src/test/corpus/depths.test.tsx`: `Test Files 2 passed (2) Tests 41 passed (41)`; `npx tsc --noEmit`: exit 0 (through a scratch config that moves only `cacheDir`, `--minWorkers=1 --maxWorkers=2`).
9. **The old callers run**: `python3 -m scripts.new_set._adapters.depths_tournament_adapter --decks SUBS_deep_strike,SUBS_carrier --games 1 --out <scratch>/hd/w6/DEP-10/tournament.json`: exit 0; `meta.completed_games 1`, `meta.errored_games 0`, `raw_results[0].completed True`, `error None`. Passed.
10. **The server imports**: `python3 -c "import src.server.main"` exit 0. Passed.
11. **No new lint**: `ruff check --select F --output-format concise` on each of the 25 edited and new Python files: 0 findings each (`proofs_9_11.txt`), as at the cut. Passed.
12. **Nothing names the deleted port**: at the cut `git grep -n "class _Port\|_Port()" b536b3938 -- src/ai/depths tests/ai/depths scripts` prints `registry.py:53:class _Port:` and `registry.py:73:PORT = _Port()`; at the head it prints nothing. `git grep -n "DEP-10" HEAD -- src/ai/depths tests/ai/depths` prints nothing (`aa28ddc4c` removed the two lines this unit had written). Passed.
13. **`ci_quick`**: `scripts/ci_quick.sh --base b536b3938bb97a92b379ffd7048b9f14e968a22c depths` did not escalate (domain depths): untracked-but-imported check OK; backend `50 failed, 2229 passed in 374.22s`, exit 1, the 50 being the 46 flips, the event log, corpus `[20]` and `[35]` and the log-lines template named above, so its frontend step did not run; run apart: vitest 41 passed, `tsc --noEmit` exit 0, `vite build` exit 0 (`built in 1.95s`, a scratch config moving `cacheDir` and `outDir`). Shown green by proof 14, not by its exit code (§4.2).
14. **suite_diff**: `SUITE_TOOLS=<scratch>/hd/base6b <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/DEP-10 <scratch>/hd/w6/DEP-10 after-DEP-10` at `22a0deeea` (the code's head; the next commit adds only this report), label `after-DEP-10` (above), files copied to `after.xml`, `after_direct.txt`; then `python3 <scratch>/hd/base6b/suite_diff.py <scratch>/hd/base6b/base.xml <scratch>/hd/w6/DEP-10/after.xml --deleted --direct <scratch>/hd/base6b/base_direct.txt <scratch>/hd/w6/DEP-10/after_direct.txt` (no test file deleted). The box: base `350 failed, 20118 passed, 223 skipped, 155 xfailed` in 2678 s (the base for this late cut has 350, not 249: the early units' merged changes), head `398 failed, 20215 passed, 223 skipped, 155 xfailed` in 3505 s. `20846 base ids, 20991 after, 195 differences`: 146 new ids, all passed (this unit's); 48 changed passed to failure, each named above (the 45 census flips and the loader flip of step 1.6; corpus `[35]` and the event log, changed on purpose); 1 missing, `test_each_attack_refusal_is_in_a_players_words[Defender: can't attack]`, renamed `[Has Defender]` and passing. The 17 direct-run files exit as at the base. No base failure was fixed and no other failure appeared (base failures 350, head 398 = 350 + 48). The 48 changed ids rerun here twice at the base (this unit's source reversed in its worktree) and twice at the head (`rerun_differing.txt`): base `66 passed` both times, head `48 failed, 18 passed` both times; none is flaky. Passed, but for the named ids.


## Design calls, and the brief's decisions changed

- **Offers live on `state.depths_offers`**, not on `state.depths_turn`: one place whether or not a turn record exists; a fork copies it either way.
- **`PORT` lists a main decision's end of phase first.** CORE-5's planner, once a turn's copies are spent, plays "the first enabled action in `legal` order"; with the engine's order that was a free surface, played band by band (seen in a built position). The core's rule is CORE-5's; the order is the port's.
- **Two evaluation terms the brief did not name**: the attack still to come at a leaf the beam stopped before the attack, and the other seat's coming Dive while the seat's turn is on. Each was found on a built position where the bot chose wrong without it (the tap that opens an attack; every line that ended the turn scored a charge and a card below one that did not).
- **Step 5.6's non-damage ability is Battery Reroute's, not Frogman Squad's**: Frogman Squad's tap does nothing at this engine (`TAP_TARGET` has no handler), so no position can show the bot using it to effect. The test asserts the brief's behaviour on the served card whose ability does something.
- **`test_port.py` checks every 4th decision of its 20 `ENGINE_PORT` games** (every decision took 300 s here, 37,436 forks; the 5 `PORT` games check every decision). DEP-8's differential covers the same list over the legacy games.
- **The suite's label**: `after-DEP-10`, not `after`: another unit's `after` suite was running on the box when this unit's code was ready, and two runs of one label share one worktree and one output folder there. The files were copied to `after.xml` and `after_direct.txt` before `suite_diff.py`, which ran as given.
- **Proof 1 for 1.5** reverses 1.6 first: 1.6 edits the lines right after 1.5's in `activate_ability`, so 1.5's diff does not reverse alone.
- None of "Decided in this brief" was changed.


## What this brief asked that was not done, and why

- **The bar's runs but criterion 1's** (step 9): 3a, 3b, the self-play floor and Regular against legacy were not played: a Hard game costs about 20-42 s of CPU on the suite box, so they hold about 18 CPU-hours, about 9 hours at two shards. They go to DEP-11 on the frozen bot `22a0deeea`, through `<scratch>/hd/w6/DEP-10/bar/` (`remote_ladder.sh`, `shard.py`, `merge.py`, `queue.sh`; the merger proven on 4 pairs: the merged JSON without `timing` equals `bench.run`'s). `ladder.py bar` was run with `--vs-legacy` only, since no `--vs-random` or `--vs-regular` run exists.
- **The threat leaves out the damage the other seat's hand could deal** with its next turn's charges (the brief's step 5.2 asks it); it is the other seat's best volley only.
- **No weight fit** (allowed) and **no `plans.py` line** (no position the search provably misses was found).
- **The non-damage ability test uses Battery Reroute**, since Frogman Squad's tap does nothing at this engine (breaks below).


## Breaks for other units

- **DEP-11**: `src/cards/depths/submarine_fleet/decks.py:181`'s comment says Skipjack Drone is a "2/1 with sink-spawn-Drone death trigger"; it is now a 2/1 whose sinking offers a 1/1 Drone for {1T}.
- **DEP-11**: the board can draw its highlights and disabled reasons from `depths_actions.legal_actions` (now with the `pay` decision's two actions) or from `src/ai/depths/port.py`'s `ENGINE_PORT` (the same list in the core's types).
- **DEP-11 (cards) / the census owner**: Frogman Squad's "{1S}: tap target Vessel." emits `TAP_TARGET`, which no engine handler applies, so its target stays untapped; the card is not in a served deck and is missing from `tests/cards/depths/test_depths_card_census.py`'s `UNDONE`.
- **DEP-11**: the combat differential found no rule the engine applies against a card's text in combat (no exclusion was needed).
- **DEP-12** (manual and glossary): shots resolve one at a time in declaration order and a shot at a Vessel already sunk does nothing; an intercepted attacker and its interceptor both fire, the interceptor even when the attacker's shot sank it; only a Crew or a Weapon attaches, to your own Vessel that is not the Flagship; Skipjack Drone's offer ("Pay 1T: 1/1 Drone?", "Don't pay" if unanswered).
- **CORE (planner)**: when a turn's copies are spent, `PlannerBot` plays "the first enabled action in `legal` order"; every port must order its list so that this is harmless (Depths lists the end of the phase first). No planner, fork or meter change was needed.
- **HS-8 (the recorder)**: no patch; the recorded Depths game meets no offer.
- **The integration**: re-record the Depths event log and the corpus seeds 20 and 35; apply the two flips above.
- **DEP-11 (the bar and tuning)**: the runs left (3a, 3b, the floor, Regular against legacy) on `22a0deeea`; all 12 of Hard's empty-library losses in criterion 1's run were games it led on board, so the `library` feature (0.5 a card under 8) does not keep it from drawing out; the dear finishers (Black Demon X-7, Yamamoto, Hiryu, Pack Leader U-99) are rarely or never played.
- **Every unit (the suite box)**: `remote_suite.sh`'s label `after` is shared; two units' runs at once share one worktree and output folder on the box.





