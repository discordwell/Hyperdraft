# DEP-8 report: Depths' forward model, its RNG, one combat manager, the defender's true prices, and the ladder's registry

Goal (the owner's): a good non-LLM bot per game, built on how the game is played well; the badly written code torn out; the breaks a player meets fixed. A Depths bot that searches needs a game it can copy mid-turn, ask "what can I do now" and step one decision at a time. Depths now has one: `src/engine/depths_actions.py`. `DepthsTurnManager.run_turn` drives it for the server and the legacy bots, the 80 legacy games of the brief play identically through it, a fork between two decisions plays on without touching the original, and the ladder has Depths.

Branch `hd-w5/DEP-8`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (its code equals `hd-bots` at `ce560a848`). Every number below was measured on this Mac unless it says the Linux suite box. The Mac's load average ran between 20 and 175 during the unit.

## Commits

| Commit | Step |
|---|---|
| `23464f6ad` | 1: one combat manager; ownership and a player's words in `_validate_attacker` and `can_intercept`; no offer to detect what cannot be detected; X through the dispatch |
| `99df6973f` | 2: a seeded game is a function of its seed (the deal, the first seat, the medium bot's tie, the adapter's RNG) |
| `cf354ff1e` | 3: `depths_actions.py`; `run_turn` drives it |
| `6d4fa0d60` | 3.6, 3.7: the differential, random play and the one-game-per-seed tests |
| `78f5ebded` | 4: the fork tests, item 71, step costs |
| `08d610dd4` | 5: the registry and its tests |
| `e04abf66d` | tidy-up, no behavior change: labels built per kind, the attacker refusals one constant |
| (this file) | the report |

## Files changed (`876b2401..e04abf66d`)

| File | Added | Removed |
|---|---|---|
| `src/engine/depths_actions.py` (new) | 1,315 | 0 |
| `src/engine/depths_turn.py` | 233 | 916 |
| `src/engine/depths_combat.py` | 163 | 80 |
| `src/ai/depths_adapter.py` | 6 | 4 |
| `src/ai/depths/__init__.py` (new) | 1 | 0 |
| `src/ai/depths/registry.py` (new) | 291 | 0 |
| `tests/test_depths_actions.py` (new) | 589 | 0 |
| `tests/ai/depths/test_fork.py` (new) | 242 | 0 |
| `tests/ai/depths/test_registry.py` (new) | 79 | 0 |
| `tests/test_depths_human_combat.py` (the two reworded reasons) | 2 | 2 |

`depths_turn.py` went from 1,302 lines to 619: its phases, action loop, volley and defence readers, dispatch, checks and sweep moved into `depths_actions.py` as synchronous steps. The puzzle files did not move (no position's answer or build changed; the comparison below agrees on all 15).

## What a player sees now

- **Iron Discipline.** When the bot attacks with a Vessel at DEEP while its Iron Discipline is in play, the person is not prompted to detect it; with another attacker that can be detected, the prompt's row for the protected one carries `detectable: false` (its `cost` stays the price, 4), and a detection of it is refused "Bottom-Crawler Probe can't be detected", spending nothing. At the base the prompt opened at price 4 and answered "1 detected" while nothing was detected.
  Shown through a live server session (`session_iron.py` in the scratch folder: a person's End, then the bot attacks with the Probe at DEEP under Iron Discipline and a Coastal Raider; the person holds 5S and a Surface Skirmisher). Base: the detection prompt's rows `(Probe, cost 4, no key)`, `(Raider, cost 2, no key)`; `DEPTHS_DETECT [Probe]` answers `(True, "1 detected")`, 5S left, not detected. Head: rows `(Probe, cost 4, detectable False)`, `(Raider, cost 2, detectable True)`; the same request answers `(False, "Bottom-Crawler Probe can't be detected")`, 5S left.
- **Refusals in a player's words** (table below): "Coastal Raider: Deployed this turn", "Tapped", "Can't fire from deeper", "The Flagship does not intercept".
- **Nothing else changes** for a person: the requests, prompts, answers and the served match's play (its recording differs only by the `detectable` key). Seeded script-built games (`setup_game`) deal differently from step 2; the medium bot breaks a tie between equal targets by board order.

## Step 0 at the base, and the same probes at the head

`tools/probes.py` in the run's scratch folder (`hd/w5/DEP-8/`), base and head outputs kept as `probes.base.txt` and `probes.head.txt`.

| Probe | Base (`876b2401`) | Head |
|---|---|---|
| Iron Discipline: the context row of the Probe at DEEP, the person at 5S | cost 4, detected False, no `detectable` key | cost 4, detected False, `detectable` False |
| the same: a detection of the Probe | `(True, "1 detected")` | `(False, "Bottom-Crawler Probe can't be detected")` |
| the same: does the detection prompt open (a blocker in range) | yes | no |
| the same: `resolve_detection` at the price | not detected, 5S left | not detected, 5S left |
| `Game(mode="depths")`: the turn manager's combat manager is `game.combat_manager` | False (it has its own `_combat_mgr`) | True (no `_combat_mgr`) |
| `_validate_attacker` of the other seat's Vessel, me active | `(True, "ok")` | `(False, "Not your Vessel")` |
| `can_intercept` by a Vessel of the attacker's side | True | False |
| reasons: deployed this turn, tapped, below its band, own target | "summoning sick", "vessel is tapped", "firing depth deeper than vessel depth", "cannot target own permanent" | "Deployed this turn", "Tapped", "Can't fire from deeper", "Your own Vessel" |
| `execute_action` of Contingency Plan with `"x": 2` from 4T 4S | `(False, "Choose X")`, pools (4, 4), card in hand | `(True, "Spell cast")`, pools (4, 4), card in the graveyard |
| two `setup_game`s, `rng_seed` 7, the global `random` seeded 1 then 2 | different deal or first seat | same |
| two `DepthsAIAdapter("easy")` with no `rng`: the first draw | different | same |
| the event-log game in 3 processes, game id streams 20261212, 1, 2 | `cae921030fea`, `7bf34567ba46`, `5727824a4a80` (711 events, 32 turns) | `d799f4e8bb8e` three times (660 events, 30 turns) |
| first differing event between streams 1 and 2 | 247: an `ATTACK_DECLARED`, target `#25` against `#4` | none |
| `record(20261212)`, three other seeds, `record(20261212)` in one process | different (711 and 712 events) | equal (`d799f4e8bb8e`, 660 events) |

Step 0 also: `tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths tests/ai/core` and the Depths recording at the base, `1201 passed in 44.71s`; both recordings made at the base equal their committed fixtures (0 differences each); `ruff check --select F` found 0 in each file to be edited (`ruff.base.txt`).

## The model as built

### The data

```python
@dataclass(frozen=True)
class DepthsDecision:
    seat: str     # the player id that owes it
    kind: str     # "main" | "attack" | "detect" | "intercept" | "discard"
    phase: str    # "maneuver" | "regroup" (main); "engagement" (attack, detect, intercept); "surface" (discard)

@dataclass(frozen=True)
class DepthsAction:
    kind: str                  # main: deploy | mine | attach | cast | dive | surface | activate | end_phase | end_turn
                               # attack: fire | attack_done; detect: detect | detect_done
                               # intercept: intercept | intercept_done; discard: discard
    seat: str
    card: Optional[str] = None # the hand card; the Vessel (dive, surface, fire, detect's attacker, intercept's
                               # interceptor); an ability's source
    targets: tuple = ()        # cast, activate: targets in order; attach: (host,); fire: (target,); intercept: (attacker,)
    band: Optional[str] = None # deploy, mine: the band; fire: the firing band (a DepthBand name)
    index: int = 0             # activate: the ability's index
    x: int = 0                 # cast: X
    answer: tuple = ()         # a whole answer (below): attack_done, detect_done, intercept_done
    disabled_reason: Optional[str] = None
    label: str = field(default="", compare=False)   # a player's words, at most 6, no ids

@dataclass
class DepthsTurn:              # state.depths_turn: a turn's progress between two decisions
    seat: str                  # the active seat
    step: str                  # "maneuver" | "attack" | "detect" | "intercept" | "regroup" | "discard" | "ended"
    scope: str = "turn"        # "phase" when one phase method runs alone
    defender: Optional[str] = None
    volley: list               # the staged fires (AttackerSpec)
    named: list                # the volley as the attacking seat named it, refused attacks included
    spends: dict               # the chosen detections {attacker: sonar}
    blocks: list               # the chosen interceptions (BlockerSpec)
    ending: bool = False       # an End in a main phase: the turn's later main phases end with no decision
```

**`id`**: the kind, then each field that is set, each with its own mark, joined by `:`: `deploy:<card>/MID`, `cast:<card>@<t1>,<t2>:x2`, `fire:<vessel>@<target>/DEEP`, `activate:<source>@<target>:#0`, `intercept:<interceptor>@<attacker>`, `detect_done:=[["<attacker>",2]]`. The seat is not part of it. **Label rule**: a short sentence by kind ("Deploy Coastal Raider at Mid", "Coastal Raider at B Flagship from Deep", "Detect Pack Runner", "End Maneuver"), cut to 6 words.

**Where progress lives.** The turn's step, staged volley, named volley, chosen detections and interceptions, defender and turn-end flag are `state.depths_turn`; the declared combat is `game.combat_manager.combat`; the turn number, phase and turn order are the turn manager's, which the fork copies with the game. `self._declared_attack` and `self._turn_end_requested` are gone from the turn manager. Nothing is held by a coroutine.

**The whole answers.** The legacy bots answer the attack, detection and interception steps with what the combat manager takes whole: a volley of which `declare_attackers` takes what it can, a `{attacker: sonar}` dict that `resolve_detection` reads as it is (less than the price is a failed ping that spends what it commits), and interceptor-attacker pairs `declare_interceptors` filters. `attack_done`, `detect_done` and `intercept_done` carry such an answer in `answer`; they are not listed. Two measured reasons they are needed for the legacy games to play identically: the medium bot names Defender Vessels as attackers (433 of 2,720 named attacks in the 48 medium games, 63 whole volleys), and today's defender is handed the attacker's raw list, refused attacks included, which the easy defender shuffles with its RNG and the medium one projects damage from (11 Sonar commitments to non-attackers). So `turn.named` keeps the raw list and the legacy defender is asked about it.

**The turn boundary.** `apply` runs through Surface into the next turn's first decision, so `decision` is None only once the game is over. `step(game, action, stop_at_turn_end=True)` stops after `TURN_END`; `run_turn` uses it, so it returns after `TURN_END` and before the next `TURN_START`, as before. Between two `run_turn` turns `decision` is None and `start` begins the next turn.

### The functions

- `start(game) -> list[Event]`: the next turn to its first decision (turn 1 of a game `setup_game` dealt, or the turn after `run_turn`'s). Nothing while a decision is pending.
- `decision(game) -> DepthsDecision | None`, pure.
- `legal_actions(game, seat) -> list[DepthsAction]`, pure: main lists each hand card by type (a Vessel deployed at each of the five bands, a Mine laid at each band, a cast with each target set its `depths_target` allows and each X from 1 to the most the pools pay, a Crew or Weapon onto each own Vessel), each own Vessel's dive and surface, each own permanent's abilities with their target sets, then `end_phase` and `end_turn`; attack lists a fire for each own Vessel not staged, each opposing Vessel and Flagship, each band from SURFACE to its own (one refused fire for a Vessel that cannot attack at all), then `attack_done`; detect lists each undetected attacker not chosen, then `detect_done`; intercept lists each unpaired attacker with each of the defender's unused Vessels, then `intercept_done`; discard lists each hand card. Order is board and hand order. Disabled entries carry the handler's reason word for word (`move_refusal` reads each handler's checks in their order).
- `apply(game, action) -> (ok, reason, events)`: a main move goes to its `depths.py` handler (`perform`), whose refusal changes nothing, then the state-based checks; the others are checked by `attack_refusal`, `detection_refusal` and the Sonar left, `intercept_refusal`, or hand membership, then staged or resolved. Never an event loop.
- `state_facts(game) -> dict`, keys: `pools` (each seat's `[tc, sc, has_lost]` in seat order), `active`, `turn_number`, `order` (`[turn_order, current_player_index]`), `phase` (the turn manager's phase and step names), `turn` (`seat`, `step`, `scope`, `defender`, `volley`, `named`, `spends`, `blocks`, `ending`), `combat` (the manager's attackers and interceptors), `battlefield` (per object in board order: id, band, `detected`, `detected_until`, summoning sickness, `attacking`, `blocking`, `attached_to`, `attachments`, `pt_modifiers`, every `depths_*` state attribute (Weapon charges, `depths_fired_turn`, `depths_intercepted`, `depths_dive_cost_zero`), and each ability's `[activations_this_turn, last_activation_turn, total_activations, once_per_game_used]`), `raise` (`state.depths_detection_raise`). Ids as they are.
- `from_request(game, seat, action_dict) -> list[DepthsAction]`:

  | Request | Actions |
  |---|---|
  | `DEPTHS_DEPLOY_VESSEL` (`card_id`, `depth_band`) | `deploy` at the band (none: the card's default band) |
  | `DEPTHS_LAY_MINE` | `mine` at the band (none: PERISCOPE, the handler's default) |
  | `DEPTHS_ATTACH` (`card_id` or `attachment_id` or `source_id`, `target_id`) | `attach` |
  | `DEPTHS_CAST_SPELL` (`card_id`, `targets` or `target`, `x` or `x_value`) | `cast` |
  | `DEPTHS_DIVE`, `DEPTHS_SURFACE_VESSEL` (`vessel_id` or `source_id`) | `dive`, `surface` |
  | `DEPTHS_ACTIVATE_ABILITY` (`source_id` or `vessel_id`, `ability_index` or `ability_idx`, targets) | `activate` |
  | `DEPTHS_END_MANEUVER`, `DEPTHS_END_REGROUP`, `END_PHASE` | `end_phase` |
  | `DEPTHS_END_TURN` | `end_turn` |
  | `DEPTHS_DECLARE_ATTACKERS` (checked whole by `read_volley`, today's answers) | `end_phase`, a `fire` per entry, `attack_done` |
  | `DEPTHS_DETECT` (checked whole by `read_detection`) | a `detect` per undetected attacker named, `detect_done` |
  | `DEPTHS_DECLARE_INTERCEPTORS` (checked whole by `read_interception`) | an `intercept` per pair, `intercept_done` |
  | a request refused whole, or of no type above | `[]` |
- `legacy_answer(game, adapter, d) -> list[DepthsAction]`, by the calls `run_turn` makes (`legacy_call`, then `legacy_actions`):

  | Decision | Call | Actions |
  |---|---|---|
  | main (Maneuver) | `choose_maneuver_action(state, pid)` through `normalise` | the move; `end_phase` for `Done`, `None` or `DEPTHS_END_MANEUVER`; `end_turn` for `DEPTHS_END_TURN`; `[]` for a move no action takes |
  | main (Regroup) | `choose_regroup_action(state, pid)` | the same, `DEPTHS_END_REGROUP` ending it |
  | attack | `choose_attackers(state, pid)` | `attack_done` carrying the specs |
  | detect | `choose_detections(state, defender, named)` | `detect_done` carrying the dict as it is |
  | intercept | `choose_interceptors(state, defender, named)` | `intercept_done` carrying the pairs |
  | discard | `choose_discards(state, pid, excess)` if the adapter has it | a `discard` per card, topped up with the newest |

  A refused legacy main move is today's no-op: the seat is asked again, up to 200 asks a phase (`run_turn`'s cap) and the adapter's own 30.
- Also public: `read_volley`, `read_detection`, `read_interception` (a person's whole request, with today's answer strings), `normalise`, `move_of`, `perform`, `move_refusal`, `begin_turn`, `open_phase`, `dive`, `check_sba`, `sweep_eot_modifiers`, `discards`, `legacy_call`, `legacy_actions`.

### `run_turn` and the old callers

`run_turn` calls `begin_turn` and answers each decision until the turn ends: a bot seat (`_is_bot`) through `legacy_call`; a person through `human_action_handler` (main moves, the attack declared in Maneuver, the defence prompts when `_ask_detection` or `_ask_interception` would ask, with `state.depths_combat_context` set before each ask and every answer string as before) or `human_choice_handler` (the Surface discard); any other seat with nothing (End, no attack, no defence, the newest cards). A bot's or a person's main move goes through `execute_action`, which on the seat's own main decision is `depths_actions.step` and outside a turn the handler alone (`perform`), so callers that wrap `execute_action` (`tests/test_depths_bot_imports.py`, `scripts/play/depths_wet_test.py`) still see every move. `phase_dive`, `phase_maneuver`, `phase_engagement`, `phase_regroup` and `phase_surface` run one phase alone (`open_phase`, scope "phase"); `_normalise_action` is `depths_actions.normalise`; `setup_game`, `set_ai_handler`, `set_ai_player` and a turn manager built apart from its `Game` keep working.

### `detection_refusal` and `intercept_refusal`

- `detection_refusal(vessel, state) -> Optional[str]` (`depths_combat.py`): "Can't be detected" when a live PREVENT interceptor's filter takes the `DEPTHS_DETECT` that `resolve_detection` would emit for the Vessel (defender: the other seat). It reads filters only, calls no handler, emits nothing, and builds its probe event with a fixed id (an `Event` built with no id draws from `uuid4`, and one more draw moves every later id of a seeded game; a test holds the probe equal to the emitted event). The docstring names the rule it rests on: a PREVENT interceptor that takes a `DEPTHS_DETECT` prevents it; Iron Discipline is the one such card today.
- `intercept_refusal(interceptor, spec, state) -> Optional[str]`, with `can_intercept` as `intercept_refusal(...) is None`; `attack_refusal(state, spec) -> Optional[str]`, with `_validate_attacker` as `(True, "ok")` or `(False, reason)`. `_volley` and `_read_interception` (now `read_volley`, `read_interception`) dropped their own ownership checks and answer with these reasons, prefixed by the Vessel's name. `can_intercept` also refuses a non-Vessel now ("Not a Vessel"). Nothing plays differently: at the base a laid Mine was refused anyway, as summoning sick (the Dive clears sickness only for Vessels), and the bots and the loader only ever pass Vessels.

### The reasons

| Check | Base | Head |
|---|---|---|
| attack: no such object | "no such vessel" | "No such Vessel" |
| attack: not on the battlefield | "vessel not on battlefield" | "Not in play" |
| attack: not a Vessel | "not a vessel" | "Not a Vessel" |
| attack: not the attacking seat's (new; none active refuses all) | (accepted) | "Not your Vessel" |
| attack: the Flagship | "The Flagship does not attack" | kept |
| attack: tapped | "vessel is tapped" | "Tapped" |
| attack: deployed this turn | "summoning sick" | "Deployed this turn" |
| attack: Defender | "defender keyword" | "Defender: can't attack" |
| attack: no band | "no depth band" | "Has no band" |
| attack: firing band not a band | "invalid depth band" | "No such band" |
| attack: firing band below its own | "firing depth deeper than vessel depth" | "Can't fire from deeper" |
| attack: no such target | "no such target" | "No such target" |
| attack: own target | "cannot target own permanent" | "Your own Vessel" |
| attack: target not a Vessel | "target not a vessel" | "Target is not a Vessel" |
| attack: target with no band | "target has no depth" | "Target has no band" |
| intercept: none, not in play, not a Vessel | (False) | "No such Vessel", "Not in play", "Not a Vessel" |
| intercept: the attacker's side (new) | (accepted) | "Not your Vessel" |
| intercept: Flagship, intercept-once used, tapped, deployed this turn | (False) | "The Flagship does not intercept", "Intercepts once", "Tapped", "Deployed this turn" |
| intercept: attacker not detected; out of range or no band | (False) | "Not detected", "Out of range" |
| a person's interception refused by the check | "<Vessel>: cannot intercept <attacker>" | "<Vessel>: <reason>" |
| a person's volley or interception naming no object | "<id>: no such Vessel", "<id>: not your Vessel" | "<id>: No such Vessel" |
| a person's detection of what cannot be detected (new) | "1 detected" | "<attacker> can't be detected" |

Every reason is at most five words (`test_each_*_refusal_is_in_a_players_words`).

### The combat manager's wiring

`DepthsTurnManager.__init__` builds no manager. The turn's combat runs on `game.combat_manager` (`depths_actions` reads it; the turn manager's `_combat` is `self.combat_manager or self.state._game.combat_manager`, so one built apart from its `Game` reads the game's). A fork copies it with the game.

## Proofs

1. **Each regression test fails at the base and passes at the head.** Step 1 (`git diff 876b2401..23464f6ad -- src/engine/depths_combat.py src/engine/depths_turn.py | git apply -R`, run, `git checkout --`, `git status` clean): `33 failed, 1 passed in 1.50s` (the one passing is the kept "The Flagship does not attack" row); head `34 passed in 1.45s`. Step 2 (`git diff 23464f6ad..99df6973f -- src/engine/depths_turn.py src/ai/depths_adapter.py | git apply -R`): `3 failed, 34 deselected in 3.31s` (the deal, the id values, the adapter's stream); head `3 passed, 34 deselected in 2.77s`. Passed.
2. **The model is today's game.** `legacy_digests.py` (80 games: 48 medium over the 16 pairings and seeds 1 to 3, 32 easy over seeds 1 and 2, one fresh process each, a renumbered sha256 of the event log after setup and every turn): step 1 `cmp legacy.base.txt legacy.step1.txt` equal; from step 2 the reference `legacy.step2.txt` (reproduced twice), and `cf354ff1e` (the model) and the head `e04abf66d` both equal it, 80 lines. Passed.
3. **The tests.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths tests/ai/core`, twice at the head: `3 failed, 1252 passed in 111.86s` and `3 failed, 1252 passed in 124.47s`, the same three both times: `test_seeded_medium_game_event_log_matches_base_fixture` (changed on purpose), `test_a_type_error_inside_a_bot_reaches_the_turn` and `test_crash_boat_pilot_sac_behavior` (flips, below). At step 0 the same command, with the recording, gave `1201 passed`. Passed but for those.
4. **The legal list and the property test.** Committed sample: 49 positions (27 main, 10 attack, 4 detect, 6 intercept, 2 discard), 490 enabled and 909 disabled actions, 3,628 candidates, 8.2 s. Full run, the same code over every 10th decision of 32 legacy games (seeds 1 and 2, `full_differential.py`): 634 positions (404 main, 92 attack, 57 detect, 64 intercept, 17 discard), 4,657 enabled actions applied, 14,553 disabled ones refused with their exact reason and no change, 42,200 candidates, no disagreement, 88.6 s wall (81.3 s CPU). Random play: 32 seeds, 7,799 decisions, no stall, every taken action accepted, every game ended (none reached turn 80), per-decision digests equal here and in two children under `PYTHONHASHSEED` 1 and 2 (15.3 s); the same seed twice in one process is `test_fork.py`'s `test_the_same_seed_gives_the_same_digests_twice_in_one_process`. Passed.
5. **Fork and costs** (`tests/ai/depths/test_fork.py -s`), best of 7, ms, as (fork, deep copy, fork CPU): turn 4 (7.02 to 7.52, 5.41 to 6.31, 6.81 to 7.43), turn 8 (6.77 to 7.60, 5.98 to 8.03, 6.56 to 7.41), turn 12 (6.85 to 9.07, 6.07 to 9.07, 6.68 to 8.16), over four runs at load averages 20 to 33. Turn 8's CPU time is under PLAN §5's 15 ms. The fork is not under the deep copy timed beside it (`assert_fork_is_cheap`'s first clause failed three times of three); the test asserts the 15 ms and shows why the deep copy is no bound for Depths: `closure_census(deepcopy(game), game)` is `(88, 0)`, every card closure of the copy still holds the original's objects, while the fork's is `(0, 88)`. Step costs over 20 random-legal games, 4,563 actions: `apply` p50 0.098 ms, p95 0.844 ms; `legal_actions` p50 0.39 ms, p95 0.935 ms; one whole game 210 decisions, 35 turns, 121 ms (load average about 25). Passed, with the deep-copy clause replaced (Not done).
6. **The registry.** `tests/ai/depths/test_registry.py` 6 passed; `tests/ai/core/test_bench.py` passes unchanged (in proof 3). Ladder runs below. Passed.
7. **The server imports.** `python3 -c "import src.server.main"` exit 0. Passed.
8. **No new lint.** `ruff check --select F` on every edited and new file: 0 findings each (`ruff.head.txt`). Passed.
9. **The old callers run.** `python3 -m scripts.new_set._adapters.depths_tournament_adapter --decks SUBS_deep_strike,SUBS_carrier --games 1 --out <scratch>/tournament.json`: exit 0, `completed_games: 1`, `errored_games: 0`, the game `completed: true`, `error: null`. Passed.
10. **`ci_quick`.** `scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 depths` did not escalate (domain depths, frontend skipped): untracked-but-imported check OK; `3 failed, 1150 passed in 78.12s`, exit 1 on the same three tests. Passed but for those.
11. **suite_diff.** `remote_suite.sh` at `e04abf66d` (the code's head; the later commit adds only this report) on the Linux suite box: `253 failed, 16744 passed, 216 skipped, 158 xfailed` in 1006 s, against the base's `249 failed, 16693 passed, 216 skipped, 158 xfailed`. `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt` (no test file deleted): 17,316 base ids, 17,371 after, 59 differences: 55 new ids, all passed (39 in `tests/test_depths_actions.py`, 10 in `tests/ai/depths/test_fork.py`, 6 in `tests/ai/depths/test_registry.py`), and 4 changed, each named: the two recordings (changed on purpose) and the two flips below. The 17 direct-run files exit as at the base. Each changed id rerun twice at the base checkout and twice here (`rerun_differing.txt`): base `4 passed` both times; head `3 failed, 1 passed` then `4 failed`. The one that moved is `tests/test_subs.py::test_crash_boat_pilot_sac_behavior`: its game is dealt unseeded, and it returns early, passing, when the deal put Crash-Boat Pilot in the opening hand; otherwise it fails at the head as named below. Passed, but for the four named ids.

## The legal list against the puzzle loader (for DEP-10)

All 15 positions of `tests/ai/depths/puzzles.yaml` agree: the loader's `legal_now`, normalized to single moves, fires, detections and interception pairs, equals `legal_actions`' enabled actions on a fork set to the loader's decision (7 main, 5 attack, 2 respond, 1 block; `puzzle_compare.py`, `puzzle_compare.txt`). The loader still casts each card once with no target and offers abilities with no targets (PLAN §4.10 item 88); no position holds a targeted card or ability, so the difference does not show.

## Item 71: what carried over between games

Nothing, once step 2's tie was gone. At the base, the event-log game replayed after three other seeds with the game's id stream reset per game (`src.engine.types.uuid4` rebound, `item71.py`) plays the same game (`cae921030fea` twice); the difference DEP-6 and the brief writer met came from the second game drawing ids from where the first left the stream, which the medium bot's raw-id tie turned into another game. At the head the same replay gives `d799f4e8bb8e` twice, and so does the brief writer's probe with no reset at all (`module_state.head.txt`). DEP-6's guess about `create_object` and a definition's own `characteristics` does not hold on the served paths: `setup_depths_player` and `create_object` deep-copy them; only the card-test rig passes a definition's `characteristics` itself.

## The registry and the ladder runs

- **Rungs:** `random` (`RandomLegal(seat, bot_rng(seed))` over the minimal port `PORT`: `decision`, `legal`, `apply` and `outcome` on `depths_actions`), `legacy` (`DepthsAIAdapter("hard", rng=bot_rng(seed))`, which plays medium), `legacy-easy` (`DepthsAIAdapter("easy", rng=bot_rng(seed))`).
- **Play:** all legacy: `run_turn` with each adapter its seat's handler, wrapped to count and time each `choose_*` call. Any port bot: a decision at a time from `start`; a port bot's `decide` then `PORT.apply` (a refusal is an error); a legacy seat's `legacy_answer` then `apply`, a refused main move asked again. The cause of a finished game: "Flagship sunk", "fleet wiped" or "drew from an empty library", from the loser's state.
- **`CAPS = Caps(turns=78, decisions=504)`**, measured 2026-12-14 through the registry with no cap in reach: 100 legacy-against-legacy games (50 pairs, run seed 1), the longest 52 turns, so ceil(1.5 x 52) = 78; the most bot calls in those (249) and in 32 random-against-random games (336), so ceil(1.5 x 336) = 504 (`caps.txt`).
- **`legacy` against `random`, 32 pairs, run seed 1:** paired share 0.875, 95% interval [0.797, 0.953]; legacy won 56, lost 8, no draw, 0 errors. Per deck: Wolfpack 0.857, Silent Hunter 0.857, Carrier 0.821, Deep Strike 0.929 (14 pairs each, none flagged). Causes: Flagship sunk 54, drew from an empty library 10. Longest game 52 turns, most calls 337. ms per call: random p50 0.364, p95 1.341 (5,780 calls); legacy p50 0.069, p95 0.300 (4,356 calls); 94.9 ms CPU per game.
- **`legacy` against `legacy-easy`, 32 pairs:** paired share 0.844, [0.750, 0.922]; won 54, lost 10, 0 errors. Per deck: Wolfpack 0.821, Silent Hunter 0.786, Carrier 0.857, Deep Strike 0.857 (none flagged). Causes: Flagship sunk 57, drew from an empty library 7. ms per call: legacy-easy p50 0.026, p95 0.095; legacy p50 0.056, p95 0.250; 65.2 ms CPU per game.

Both run under `nice -n 19`, one at a time (`legacy_vs_random.json`, `legacy_vs_easy.json` in the scratch folder).

## Recordings, by step

Each step recorded both to scratch and compared with the step before (`rdiff.py`, every differing path grouped):

- **Step 1:** client state, 42 paths, all `.snapshots[].state.depths_combat.attackers[].detectable` (missing to `true`): the new key at each defence prompt of the recorded game. Event log: 0 differences.
- **Step 2:** client state, 0 (the served match deals with `setup_depths_player` at `/create`, and the recorded game met no tie the change breaks otherwise). Event log: from event 20, turn 1's draw (`setup_game`'s second shuffle is gone, so another card is drawn; it shows at event 23, where the base deploys the drawn card), 711 events to 660, 32 turns to 30, the same winner seat.
- **Steps 3 to 5:** 0 and 0.
- At the head against the committed fixtures: client state the 42 `detectable` paths only; the event log from event 23.

Changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` and `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`. No fixture is committed; the wave's integration re-records both on the merged head. DEP-9's first Depths corpus is walked from served matches; step 2 changes the bot's play in it only where the medium bot meets a tie between equal targets, which the integration's re-walk shows.

## Tests added, deleted, flipped

- Added: `tests/test_depths_actions.py` (39: the combat manager x2, ownership x2, the reason tables 15 + 9 + 2, the reach range, Iron Discipline x3, X, the deal, the id values, the adapter's stream, the differential, random play), `tests/ai/depths/test_fork.py` (10), `tests/ai/depths/test_registry.py` (6). All pass.
- Deleted: none.
- Reworded on purpose (still passing): `tests/test_depths_human_combat.py::test_a_firing_band_deeper_than_the_vessel_is_refused` and `::test_an_interception_that_cannot_be_made_is_refused`.
- Flips in files this unit does not own (the integration applies the line):
  - `tests/test_subs.py::test_crash_boat_pilot_sac_behavior` (`23464f6ad`): it resolves combat right after `setup_game`, with `state.active_player` still None, so no Vessel may attack. It needs `g.state.active_player = p1.id` before `mgr = DepthsCombatManager()` (line 744); checked by running the function with that line (`check_subs_line.py`: passes). Its game is dealt unseeded and it returns early, passing, when the opening hand holds the Pilot, so at the head it fails on most runs, not all: one pass in the eight runs on this Mac since step 1, and a failure on the suite box (`SUBS_carrier` holds one Pilot, so about one deal in six puts it in the hand).
  - `tests/test_depths_turn_server.py::test_a_type_error_inside_a_bot_reaches_the_turn` (`cf354ff1e`): its `_engine_game` deals empty libraries, so both seats have lost before the engagement, and the model owes no decision in a finished game, so the bot is never asked. It needs `for player in game.state.players.values(): player.has_lost = False` after `game, seat, _other = _engine_game()`; checked: the TypeError then reaches the caller.
  - `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` and the `[depths]` recording: changed on purpose, above.

## Not done, and why

- **`assert_fork_is_cheap` at turn 8.** Its first clause (no slower than a deep copy) fails for Depths at every run (fork about 1.15 to 1.25 times the deep copy), because a deep copy shares the card closures a fork must rebuild. The test asserts the second clause, PLAN §5's 15 ms of CPU time, and proves the deep copy incoherent with `closure_census`. Whether Depths needs a game-specific fork is PLAN §5's call for DEP-10; by its stated rule (over 15 ms) it does not.
- **The legacy answers to the attack, detection and interception steps** are one `attack_done`, `detect_done` or `intercept_done` carrying the whole answer, not "one `fire` per spec" and "one `intercept` per pair": the reasons are measured above (refused Defender attacks named, and the defender handed the raw list). A person's requests and port bots use the one-at-a-time actions.

## Breaks for other units

- `src/engine/depths.py:1602-1604` (SRV-3's file this wave): the docstring "The turn manager still runs combat on its own instance, so a game holds two." is false. New words: "``game.combat_manager`` is a ``DepthsCombatManager``, the one the turn's combat runs on (``depths_actions``)."
- `tests/test_depths_rules.py:224-231`: the comment "depths_turn binds the class when it is imported and builds its own manager from it; import it first, so the spy counts only the adapter's call" is stale (the turn manager builds none); the test still passes; the import and the comment can go (integration, PLAN §4.2).
- The two flips above (`tests/test_subs.py`, `tests/test_depths_turn_server.py`) and the two recordings (integration).
- Who moves first: a served match still seats the person first every time (`Game.start_game` keeps seat order); DEP-11 makes it flip (PLAN §4.13).
- The engine is looser than the legal list (SRV-3 holds `depths.py`; for DEP-11's board): `depths.attach` checks neither the attachment's type nor that the host is a Vessel, so any hand card attaches to any own permanent (a Mine, a Doctrine, the Flagship); `cast_spell` takes targets for an untargeted card and puts them in `SPELL_CAST`'s payload. `legal_actions` lists only Crew and Weapons onto own Vessels and targets only for `depths_target` cards; `apply` still takes what the handler takes.
- Pre-existing, kept for identity (DEP-10, DEP-6b): the turn's combat never clears `attacking` and `blocking` (only `resolve_combat` and three Wolfpack card effects do), so a Vessel that attacked once reads as attacking for the rest of the game; `state_facts` shows the flags.
- For DEP-10, the medium bot met: it names Defender Vessels as attackers (`_is_ready_to_attack` does not read Defender: 433 of 2,720 named attacks refused, 63 whole volleys); its defender projects damage from, and commits Sonar to, attackers the engine refused (11 commitments in 48 games); it fires every Vessel from its own band; a tie between equal targets now falls to board order. Legacy against random scores 0.875, against easy 0.844 (32 pairs each).
- For DEP-10, the port: `src/ai/depths/registry.py`'s `PORT` returns `DepthsDecision` and `DepthsAction` as they are (the bench reads `seat`, `kind`, `id`, `label`, `disabled_reason`); the core's `Decision` kinds have no `detect`, `intercept` or `discard`, so DEP-10's port maps them.
- `scripts/play/depths_wet_test.py` (DEP-11's to delete) wraps `tm.execute_action`; it still sees every main move.
