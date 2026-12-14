# DEP-8: Depths' forward model (one synchronous `apply`, one legal-actions list), its RNG, one combat manager, the defender's true prices, and the ladder's registry

Wave 5. Needs DEP-6, DEP-7 and DEP-13 (wave 4, merged on `hd-bots` at `ce560a848` with wave 4's closing). Runs beside DEP-9 (∥, the board, the log and `depths_mode.py`) and DEP-6b (∥, the cards); none of the three touches another's files, and none needs another: DEP-9's X request and the `detectable` key below meet this unit's work only on the merged head. Later units that build on it: DEP-10 (wave 6: the port and the planner bot, over this unit's `decision`, `legal_actions`, `apply` and `state_facts`, with no engine file of its own), DEP-11 (wave 7: the bar and the swap, on this unit's registry). Plan: `docs/draft-door/PLAN.md` §4.7 row DEP-8; §1.2, §1.3, §1.10; §4.10 items 83 to 85 (wave 3's finds, in the row); §4.11 (the DEP-6 rows: X); §4.12 items 62, 63 and 71; §5 (fork cost, id order, redeal and replay cost). Brief written 2026-12-14. Every line number below was read at `ce560a848`; if one has moved at your base, find the code by name.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well; for the badly written code to be torn out; and for the breaks a player meets to be fixed. A Depths bot that searches needs a forward model: a game it can copy mid-turn, ask "what can I do now", and step one decision at a time. Depths has none. Its turn is one async coroutine (`DepthsTurnManager.run_turn`, `src/engine/depths_turn.py:345-422`) that pulls moves from bot handlers and a person's handler, so a copy taken mid-turn cannot be played on; the only list of legal moves is the legacy bot's own, incomplete one (`src/ai/depths_adapter.py:1412-1489`, no attacks, detections or interceptions). The same game also keeps two combat managers, deals from the global `random`, lets a bot's attack target depend on raw `uuid4` values, and offers a person a detection price for an attacker that cannot be detected.

**What a player sees when it is done:**

- **Iron Discipline (Silent Hunter, served).** When the bot attacks with a Vessel at DEEP while its Iron Discipline is in play, a person is no longer offered a detection of it, and a person who sends one anyway is told why ("Bottom-Crawler Probe can't be detected"). Today the prompt prices it at 4 Sonar and answers a detection of it "1 detected", while nothing is detected and nothing is spent.
- **Refusals in a player's words.** A refused attack says "Coastal Raider: Deployed this turn", not "summoning sick"; "Tapped", not "vessel is tapped"; and so on (step 1.3's table).
- **Nothing else a player meets changes.** The requests, the prompts, the answers and every legacy bot's choices stay as they are, apart from two seeded-replay fixes named below (the deal in a script-built game, and one tie the medium bot broke by raw id).

**What a caller sees when it is done:**

- **`src/engine/depths_actions.py`**: `start(game)`, `decision(game)`, `legal_actions(game, seat)` (enabled and disabled, each with its reason), `apply(game, action)` (synchronous; the only rules path), `state_facts(game)`, plus `from_request` and `legacy_answer` for the two kinds of seat today's turn loop asks. Between two decisions the whole game is data on the `Game`, so `src.ai.core.fork.fork(game)` copies a game mid-turn and `apply` on the copy plays on.
- **`run_turn` drives that model.** It asks each decision's seat (a legacy adapter, or a person through the server's handlers) and calls `apply`. The server, the legacy bots, the ladder and the tests reach the rules through one function.
- **One `DepthsCombatManager` per game**: the turn manager's is `game.combat_manager`.
- **The attack and intercept checks own their seats.** `_validate_attacker` refuses a Vessel the attacking seat does not control, and `can_intercept` refuses one on the attacker's side, so the bots and the puzzle loader, which call them directly, meet the same rule as a person.
- **A seeded game is a function of its seed.** No Depths step draws from the global `random` once the game's RNG exists, no medium-bot choice depends on raw id values, and the legacy adapter never seeds itself from the OS.
- **The ladder has Depths** (`src/ai/depths/registry.py`): `random`, `legacy` (today's hard tier, which plays medium) and `legacy-easy`, each seeded, so a ladder run replays.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 (package layout), §1.3 (the port, `facts`, `redeal`, the fork test every port adds, "the callback-driven turn managers expose decision points instead of calling the bot"), §1.4 (what the planner does with `decision`, `legal` and `apply`), §1.10 (the ladder, its rungs and its first tests);
  - §2.1 (the proof rule);
  - §3.1, the Depths row;
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files";
  - §4.3 rows `src/ai/core/*` (SCP-7 edits `fork.py` this wave; you only read it), `tests/server/snapshot_recorder.py` (SRV-3's this wave), the fixtures;
  - §4.7 rows DEP-8 to DEP-12; §4.12 items 62 to 71 and 96; §5 rows "Fork cost", "id values", "What redeal and replays cost".
- `docs/draft-door/games/depths.md` §3 (the legacy bot, lines 55-84), §4 (a bot for this game, lines 86-104: your own turn is a perfect-information subgame; the defender's reply is public), §7 units 15 and 16 (lines 195-196). Its line numbers into the code are stale; use this brief's.
- Wave-4 reports: `wave-4/reports/DEP-6.md` ("As built": the detect event, `deploy_cost`, `cast_spell`'s `x` and targets, `target_refusal`; "Breaks for other units": the DEP-8 lines; the last bullet, module-level state), `wave-4/reports/DEP-7.md` ("The request contract as built"; "Breaks met": the DEP-8 lines), `wave-4/reports/DEP-13.md` ("The policy as built"; "Breaks for other units"; `hd/w4/DEP-13/bvb.py` in the run's scratch folder rebuilds a seeded `/bot-game`), `wave-4/reports/INTEGRATION.md` (the Depths rows of "Breaks for others" and of "The recordings").
- The sibling unit in this wave, `docs/draft-door/wave-5/FIN-7.md`, builds the same kind of module for Finance ("The shape" and step 6). Keep the names parallel where the games allow, so DEP-10 and FIN-9 read alike; this brief wins where they differ.
- The model of a rules API: `src/engine/scp_actions.py` (whole, 353 lines) and `wave-2/reports/SCP-3.md` ("The API as built"). The model of a registry: `src/ai/scp/registry.py` (whole) and `src/ai/cats/registry.py`. The model of a fork test: `tests/ai/scp/test_fork.py` (whole), with `fork_cost` and `assert_fork_is_cheap` at `tests/test_scp_actions.py:603-622` (import them; do not copy them).
- The code at `ce560a848`:
  - `src/engine/depths_turn.py` (1,302 lines), whole. Above all: the handler contract in the module docstring (`:31-73`); `__init__` (`:164-192`: `self._combat_mgr = DepthsCombatManager()` at `:186`); `setup_game` (`:272-340`: a second shuffle from the global `random` at `:304-308`; the coin flip at `:310-315` from `state._rng` or `random.Random(rng_seed)`, which is OS-seeded when `rng_seed` is None); `run_turn` (`:345-422`); `phase_dive` (`:427-496`); `_engage` (`:526-585`); `_ask_detection` (`:597-613`); `_ask_defender` (`:622-644`); `_read_detection` (`:646-658`); `_read_interception` (`:660-682`, its own ownership check `:671-672`); `_interceptors_for` (`:693-713`); `_combat_context` (`:715-744`); `_run_action_loop` (`:841-920`); `_volley` (`:922-970`, its own ownership check `:941-942`); `_normalise_action` (`:976-1055`); `execute_action` (`:1057-1118`, the cast dispatch `:1083-1087` passes no X); `_check_sba` (`:1124-1159`); `_discard_to_hand_limit` and `_ask_discards` (`:1165-1246`).
  - `src/engine/depths_combat.py` (931 lines): `detection_cost` (`:133-148`); `legal_targets_for` (`:177-208`); `can_intercept` (`:211-260`); `DepthsCombatManager` (`:434-910`): `declare_attackers` (`:468-513`), `_validate_attacker` (`:515-561`), `resolve_detection` (`:564-631`), `declare_interceptors` (`:634-683`), `assign_damage` (`:686-750`), `resolve_combat` (`:837-897`).
  - `src/engine/depths.py` (read only; SRV-3 holds it this wave): `DepthBand` (`:65`), `DepthsChargeSystem` (`:216`, `can_pay`, `shortfall`, `pay_cost`), `detection_cost(band)` (`:527`), `detect_event` (`:541`), `detection_cost_raise` (`:590`), `deploy_cost` (`:696-703`), `deploy_vessel` (`:706-744`), `dive_vessel` (`:747-792`), `surface_vessel` (`:795-836`), `lay_mine` (`:839-873`), `attach` (`:876-911`), `TARGET_RULES` and `target_refusal` (`:933-975`), `cast_spell` (`:978-1055`, `x` since DEP-6), `activate_ability` (`:1058-1124`), `setup_depths_player` (`:1131-1206`), the mode adapter's `check_loss` (`:1702-1719`) and its docstring (`:1602-1604`: "a game holds two", which this unit makes false).
  - `src/engine/turn_state.py:126-139` (`_get_rng`); `src/engine/game.py:101-145` (the subsystems are built, then `_connect_subsystems` sets `turn_manager.combat_manager`), `:1290-1294` (`shuffle_library`).
  - `src/cards/depths/submarine_fleet/silent_hunter.py:466-505` (Iron Discipline: a PREVENT interceptor whose filter takes a `DEPTHS_DETECT` of its controller's Vessel at DEEP; read only, DEP-6b's this wave).
  - `src/engine/pipeline/core.py:208-230` (`_run_prevent_phase`) and `src/engine/queries.py` (`interceptor_is_live`): read only.
  - `src/ai/depths_adapter.py` (1,590 lines): `__init__` (`:439-450`, the RNG line `:442`); `_medium_attackers` (`:1081-1145`; the tie at `:1135`); every other `sort`, `max` and `min` in the file.
  - `src/ai/core/bench.py:1-72` (the registry contract), `Caps`, `Played`, `Meter`, `RandomLegal`, `play_port`, `load`; `src/ai/core/fork.py` (`fork`, `closure_census`, `state_digest`, `renumber`, `game_ids`); `src/ai/core/seeds.py`.
  - `src/server/modes/depths_mode.py` (read only; DEP-9's this wave): how the server wires the handlers (`:165-210`) and maps a person's request to an action dict (`:252-368`).
  - `src/server/routes/match.py:688-718` (read only): the server deals with `setup_depths_player` at `/create` and never calls `DepthsTurnManager.setup_game`; `Game.start_game` keeps seat order (`mode_adapter.py:281-287`), so a person always moves first.
  - `scripts/new_set/_adapters/depths_tournament_adapter.py:440-480` (read only): builds a `DepthsTurnManager(game.state)` apart from its `Game`, then `setup_game`.
  - Tests that call the turn manager's pieces, which must keep working: `tests/test_depths_turn_server.py` (the harness `_match`, `_running`, `_prompt`, `:56-121`), `tests/test_depths_human_combat.py`, `tests/test_depths_client_play.py`, `tests/test_depths_regroup.py:114`, `tests/test_depths_bot_regroup.py:174-175`, `tests/test_depths_bot_imports.py:86`, `tests/cards/depths/test_depths_card_gains.py:332`, `tests/test_depths_smoke.py`, `tests/test_subs.py:695-760`, `tests/test_depths_event_log_unchanged.py` (whole: the seeded game every later step is checked against), `tests/ai/depths/puzzle_setup.py`.

## Files you own

- New `src/engine/depths_actions.py`.
- `src/engine/depths_turn.py`.
- `src/engine/depths_combat.py`: `_validate_attacker`, `can_intercept` and a refusal function beside each, the reasons, `resolve_combat` only if the ownership check needs it, and one function that says whether a Vessel can be detected now. DEP-6 owned the rest last wave; nothing else in it is asked of you.
- `src/ai/depths_adapter.py`: the RNG line (`:442`) and every order the replay test shows depends on raw ids (`:1135` among them). Nothing else; its policies are DEP-10's to replace.
- New `src/ai/depths/__init__.py` (a docstring only) and `src/ai/depths/registry.py`.
- New `tests/test_depths_actions.py`, `tests/ai/depths/test_fork.py`, `tests/ai/depths/test_registry.py`.
- `tests/test_depths_human_combat.py`: only the assertions that pin a reason this unit rewords (`:226`, `:427`).
- `tests/ai/depths/{puzzle_setup.py,puzzles.yaml}`: only where your change moves a position's answer or what the loader builds (PLAN §4.2), each named in your report.
- Your report: `docs/draft-door/wave-5/reports/DEP-8.md`.

## Scope against the plan's row

- **"One legal-actions function" is read as the whole forward model.** DEP-10 (wave 6) builds the port and the planner and owns only `src/ai/depths/*` and the puzzle loader. A port needs `decision`, `legal` and an `apply` that steps a fork synchronously through the turn, including the attack, the defender's answers and the discard (PLAN §1.3, §1.4: "a line ends when the decision passes to another seat"). Only the owner of `depths_turn.py` can give it that, and this is the last Depths unit that owns it. The plan's "forward-model check" is then this unit's proof that the model is today's game: legacy games play identically through it (step 3's proof) and a fork plays on without touching the live game (step 4). FIN-7 reads its row the same way this wave.
- **"Differential over a few hundred positions"** (the row's proof) is read as two checks, since this unit builds no combat model (that is DEP-10's `src/ai/depths/combat.py`): at a few hundred positions the legal list agrees with the engine in both directions (step 3.6), and the model's game equals the turn loop's game at every decision of the legacy-digest games (step 3's proof).
- **Files beyond the row.** `src/ai/depths/__init__.py` (the registry's package); `tests/ai/depths/test_registry.py` (the row's "two ladder games against legacy with one seed give one digest"); two lines of `tests/test_depths_human_combat.py` that pin today's reasons; the puzzle files only if a position moves. No other wave-5 unit touches any of them (checked by `hd/w5/_plan/dep/files_dep.py` in the run's scratch folder: the planner's `files.py` with the Depths briefs' additions, still disjoint).
- **The X dispatch reads `"x"`.** DEP-9, in parallel, makes the server send a person's `x_value` in the action dict as `"x"` (its brief says the same). At your head no request carries it; your tests send it in the dict or through `apply`.
- **The `detectable` key.** DEP-9, in parallel, stops drawing the detection checkbox for a context row whose `detectable` is `false`, and reads a missing key as `true`. Add the key to every row of `depths_combat.attackers`; keep `cost` the price the engine would charge.
- **`depths.py`'s docstring** (`:1602-1604`, "The turn manager still runs combat on its own instance, so a game holds two") becomes false. `depths.py` is SRV-3's file this wave; name the line in your report for the coordinator. Do not edit it.
- **Who moves first.** A server match puts the person first every time (`Game.start_game`, seat order); only script-built games flip a coin (`setup_game`). This brief does not change it: DEP-11 (W7) makes a served match flip (the checker's decision).

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **Size.** The unit stays whole, its steps in order. If it stops after step 3, DEP-10 (W6) takes the fork test and the registry.
- **`depths.py:1602-1604`** (two combat managers) is SRV-3's file this wave: give the line's new words in your report; the wave's integration applies them.
- **Who moves first.** A served match flips for the first player, as normal mechanics and the script-built game do. DEP-11 (W7) makes that change; you change nothing.
- **`tests/test_subs.py` and `tests/test_depths_rules.py`:** the wave's integration applies the two lines your report names (PLAN §4.2).

## Do not touch

- `src/engine/depths.py` (SRV-3's), `src/cards/depths/**` (DEP-6b's), `src/server/**` and every frontend file (DEP-9's and others'), `src/engine/types.py`, `src/engine/game.py` (MTG-9's), `src/engine/turn_state.py`, `src/engine/pipeline/**`, `src/ai/core/*` (SCP-7 edits `fork.py`; read the rest).
- `tests/server/snapshot_recorder.py` (SRV-3's), `tests/test_depths_event_log_unchanged.py`, every fixture. Never commit a recording.
- `scripts/new_set/_adapters/depths_tournament_adapter.py` (DEP-11's): it must keep running (proof 9).
- `tests/test_depths_*.py` other than the two lines named, `tests/cards/depths/*` (DEP-6b's), `tests/test_subs.py`: they must pass; a flip goes in your report (PLAN §4.2).

## What is true now

Probed by the brief writer at `ce560a848` with scratch scripts under `hd/w5/_plan/dep/` in the run's scratch folder (`probe_dep8.py`, `probe_raw_ids.py`, `probe_raw_ids_dump.py`, `probe_module_state.py`). Write your own and reproduce each in step 0.

| Probe | At `ce560a848` |
|---|---|
| Iron Discipline in the bot's play; its Bottom-Crawler Probe at DEEP attacks; the person has 5S. `_combat_context("detection_resolution", …)`'s row for the Probe | `cost` 4, `detected` False: the prompt offers it |
| the same; `_read_detection(person, {"detect_targets": [probe]})` | `(True, "1 detected")` |
| the same; `resolve_detection` with the price | not detected, 5S left: the "1 detected" was false |
| `Game(mode="depths")`: `game.combat_manager is game.turn_manager._combat_mgr` | False (two `DepthsCombatManager`s) |
| `_validate_attacker` of the other seat's Vessel, `state.active_player` me | `(True, "ok")` |
| `can_intercept` by a Vessel on the attacker's own side, the attacker detected and in range | True |
| `_validate_attacker` reasons for a Vessel deployed this turn, one tapped, one firing below its band, a target of its own side | `"summoning sick"`, `"vessel is tapped"`, `"firing depth deeper than vessel depth"`, `"cannot target own permanent"` |
| `tm.execute_action(me, {"action_type": "DEPTHS_CAST_SPELL", "card_id": <Contingency Plan>, "x": 2})` with 4T 4S | `(False, "Choose X")` |
| two `setup_game`s, `rng_seed` 7 both, the global `random` seeded 1 and then 2 before each: the top 5 of seat 0's library and the first seat | differ |
| two `DepthsAIAdapter("easy")` with no `rng`: their first `rng.random()` | differ (OS entropy) |
| the event-log game (`tests/test_depths_event_log_unchanged.py`'s `record`, seed 20261212) in three fresh processes, the game's id stream seeded 20261212, 1 and 2 | three different renumbered logs (`cae921030fea`, `7bf34567ba46`, `5727824a4a80`), all 32 turns and 711 events |
| the same, streams 1 and 2: the first differing event | event 247 of 711, an `ATTACK_DECLARED` whose `target_id` is `#25` in one and `#4` in the other: `_medium_attackers` sorts `(score, target id)` tuples (`depths_adapter.py:1135`), so equal scores break by raw id |
| `record(20261212)`, then three other seeds, then `record(20261212)` again in one process | different (711 and 712 events): the second run draws ids from the stream the first left (`seed_ids` rebinds `uuid.uuid4`, which `src.engine.types` bound at import) |

## Open items the planner gave this unit

Reproduce each first (step 0) and keep the output.

| # | Item | Found by | Step |
|---|---|---|---|
| §4.12 item 62 | The defence context prices an attacker Iron Discipline protects; a person who pays detects nothing (`depths_turn.py:715-745` reads `detection_cost`) | DEP-6 | 1.4 |
| §4.12 item 63 | `DepthsAIAdapter.__init__` builds `random.Random()` from the OS when no `rng` is passed; the registry seeds the legacy adapter | DEP-13 | 2.3, 5 |
| §4.12 item 71 | Some module-level state outlives a `Game` in one interpreter | DEP-6 | 2.2, 4.4 |
| §4.10 item 84 | Two `DepthsCombatManager`s per game | DEP-4, DEP-5 | 1.1 |
| §4.10 item 85 | The attacker and interceptor ownership checks live in `_volley` and `_read_interception`, not in `_validate_attacker` and `can_intercept` | DEP-5 | 1.2 |
| §4.10 item 83 | Attack refusals in engine words | DEP-5 | 1.3 |
| row (wave 4 checker) | The dispatch passes no X to `cast_spell` (`depths_turn.py:1083-1087`) | DEP-6 | 1.5 |

Item 71's guess: DEP-6 met a game that played differently after other games in the same interpreter, and named a card's `characteristics` passed to `create_object` as the cause. The brief writer's probe points elsewhere: `create_object` and `setup_depths_player` deep-copy characteristics (`game.py:310`, `depths.py:1169`), and the same seed with two id streams plays two games, from a tie the medium bot breaks by raw id. Step 2.2 removes that tie; step 4.4's replay test then shows whether any module-level state is left.

## The contract DEP-9 and the old callers read (must not change)

DEP-9 builds on `ce560a848` in the same wave; its server code meets yours only on the merged head. Keep each of these working, with its name, signature and meaning:

- **The handlers the server wires** (`depths_mode.py:165-210`): `set_ai_handler(handler, player_id)`, `set_ai_player(pid)`, `ai_players`, `depths_ai_handlers`, `human_action_handler(pid, state)` (awaited for each of a person's main moves and defence answers), `defence_prompt_seats`, `human_choice_handler(pid, state)` (awaited while a person owes the Surface discard), `human_action_result` (stored as `(ok, reason)` before anything that can wait on a person runs).
- **The action dicts a person sends** (`depths_mode.py:274-362`): `DEPTHS_DEPLOY_VESSEL` (`card_id`, `depth_band`), `DEPTHS_DIVE` and `DEPTHS_SURFACE_VESSEL` (`vessel_id`), `DEPTHS_LAY_MINE` (`card_id`, `depth_band`), `DEPTHS_ATTACH` (`card_id`, `target_id`), `DEPTHS_CAST_SPELL` (`card_id`, `targets`, and from DEP-9 `x`), `DEPTHS_ACTIVATE_ABILITY` (`source_id`, `ability_index`, `targets`), `DEPTHS_DECLARE_ATTACKERS` in Maneuver (`attackers`: `{attacker_id, target_id, firing_band}` rows, checked whole, ending Maneuver), `DEPTHS_DETECT` (`detect_targets`), `DEPTHS_DECLARE_INTERCEPTORS` (`interceptors`: `{attacker_id, interceptor_id}` pairs), `DEPTHS_END_TURN` (ends every main phase left this turn, and passes a defence prompt). Every answer and refusal string a person gets today stays, but for the reasons step 1.3 rewords and the detection refusal step 1.4 adds.
- **What the server reads**: `turn_state.phase` (`PRECOMBAT_MAIN`, `COMBAT`, `POSTCOMBAT_MAIN`, …), `state.depths_combat_context` while a defence prompt is open (its keys, plus `detectable`), `state.pending_choice` at the discard.
- **The bot handler contract** (`depths_turn.py:31-56`): `choose_maneuver_action`, `choose_regroup_action`, `choose_attackers`, `choose_detections`, `choose_interceptors`, `choose_discards`, asked at the same points with the same state as today. A legacy bot's detection dict reaches `resolve_detection` as it is (a short commitment is spent and wasted, as today).
- **Old callers outside your files**: `setup_game`, `run_turn(player_id=None)` (one whole turn), `phase_dive`, `phase_maneuver`, `phase_engagement`, `phase_regroup`, `phase_surface`, `execute_action` (awaitable, `(ok, message, events)`), `_normalise_action`, `set_ai_handler`, `set_ai_player`, and `DepthsTurnManager(game.state)` built apart from its `Game` and set as `game.turn_manager` (the tournament adapter, `tests/test_subs.py:709-710`, `tests/test_depths_smoke.py:238`). Each keeps today's effect; each may become a thin wrapper over the model's synchronous steps.
- **`DepthsCombatManager`'s public methods and `can_intercept`, `detection_cost`, `legal_targets_for`, `is_detected`, `mark_detected`** keep their names and signatures (the bot, the loader and the card tests call them).

## The shape

Names are suggestions; the behavior is the brief. Write the data shape before the logic (step 3).

```python
# src/engine/depths_actions.py: the one rules path of a Depths game (PLAN §1.3). Imports only src.engine.

Kind = Literal["main", "attack", "detect", "intercept", "discard"]

@dataclass(frozen=True)
class DepthsDecision:
    seat: str            # the player id that owes it
    kind: Kind           # main: the active seat's Maneuver or Regroup
    phase: str           # attack: the active seat's volley, at Engagement's start
                         # detect, intercept: the defender's answers to the declared volley
                         # discard: the active seat over the hand limit at Surface

@dataclass(frozen=True)
class DepthsAction:
    kind: str                         # main: deploy | mine | cast | attach | dive | surface | activate | end_phase | end_turn
                                      # attack: fire | attack_done; detect: detect | detect_done
                                      # intercept: intercept | intercept_done; discard: discard
    seat: str
    card: Optional[str] = None        # the hand card; the Vessel (dive, surface, fire, intercept's interceptor,
                                      # detect's attacker); an ability's source
    targets: tuple[str, ...] = ()     # cast, activate: its targets in order; attach: (host,);
                                      # fire: (target,); intercept: (attacker,)
    band: Optional[str] = None        # deploy, mine: the band; fire: the firing band (a DepthBand name)
    index: int = 0                    # activate: the ability's index in obj.state.activated_abilities
    x: int = 0                        # cast: X
    disabled_reason: Optional[str] = None
    # plus `id` (stable, JSON-able, built from the fields, no label in it) and `label` (a player's words, at most 6)

def start(game) -> list[Event]                          # a dealt game to its first decision (turn 1's Dive done)
def decision(game) -> Optional[DepthsDecision]          # None once the game is over; pure
def legal_actions(game, seat) -> list[DepthsAction]     # [] when the seat owes nothing; pure
def apply(game, action) -> tuple[bool, str, list[Event]]
                                                        # refuse and change nothing, or act and run every automatic
                                                        # step to the next decision; never starts an event loop
def state_facts(game) -> dict                           # JSON values state_digest cannot read (step 3.5)
def from_request(game, seat, action_dict) -> list[DepthsAction]
                                                        # today's action dicts (the contract above) as actions
def legacy_answer(game, adapter, d) -> list[DepthsAction]
                                                        # a DepthsAIAdapter's answer, by the calls run_turn makes today
```

- **Where progress lives.** Between two decisions every fact the game needs is on the `Game`: the step the turn is at (Maneuver, the attack, detect, intercept, Regroup, the Surface discard), the staged volley, the chosen detections and interceptions not yet resolved, the turn-end flag, and the combat in `game.combat_manager`. No coroutine holds progress, so a fork between decisions is a whole game. Today's `self._declared_attack` and `self._turn_end_requested` (`:189-192`) move there.
- **The turn boundary.** `apply` called by a bot, a test or the ladder runs on through Surface into the next turn's first decision, so `decision(game)` is None only when the game is over. `run_turn` keeps today's boundary: it returns after `TURN_END` and before the next `TURN_START`, so the server's per-turn frame and broadcast (`modes/base.py:205-235`) show what they show today. One internal step function with a stop-at-turn-end flag, or a `begin_turn` that both call, does it.
- **The attack.** At Maneuver, `end_phase` moves to the `attack` decision (after `PHASE_END maneuver` and `PHASE_START engagement`, as today). `fire` stages one Vessel's attack (target and firing band); a staged Vessel is not offered again. `attack_done` declares the staged volley through `combat_manager.declare_attackers` (an empty volley is no attack). A person's `DEPTHS_DECLARE_ATTACKERS` in Maneuver is checked whole first, with today's answers (`_volley`'s), then applied as `end_phase`, its fires and `attack_done`. `end_turn` at Maneuver skips the attack, as a person's End does today. (Today a bot seat would still be asked `choose_attackers` after its own End, `_engage` `:543-548`; no legacy policy returns End, only `Done`, so the model need not copy that.)
- **The defender.** After a volley, `detect` chooses one attacker at its price (disabled when the Sonar left after those already chosen is short, or when it cannot be detected, step 1.4), and `detect_done` resolves the chosen ones through `resolve_detection`. Then `intercept` pairs an interceptor with a detected attacker (each once), and `intercept_done` declares them, deals the damage and runs the state-based checks. Who is asked follows today's rules, in `run_turn` (step 3.3): a bot always; a person in `defence_prompt_seats` only when `_ask_detection` or `_ask_interception` would ask; any other seat answers `*_done` with nothing.
- **The discard.** One `discard` at a time until the hand is at the limit. `run_turn` answers it for a legacy seat with `choose_discards`, topped up with the newest cards as `_discard_to_hand_limit` does (`:1185-1192`), and for a person through the one `discard` PendingChoice and `human_choice_handler` (`:1213-1246`).
- **The legacy answer table** (`legacy_answer`, used by `run_turn` and by the registry's mixed driver):

  | Decision | Today's call | Actions |
  |---|---|---|
  | main (Maneuver) | `choose_maneuver_action(state, pid)` through `_normalise_action` | its move; `end_phase` for `Done`, `None` or `DEPTHS_END_MANEUVER`; `end_turn` for `DEPTHS_END_TURN` |
  | main (Regroup) | `choose_regroup_action(state, pid)` | the same; `end_phase` ends Regroup |
  | attack | `choose_attackers(state, pid)` | one `fire` per spec, then `attack_done` |
  | detect | `choose_detections(state, defender, attackers)` | the dict to `resolve_detection` as it is (step 3.3) |
  | intercept | `choose_interceptors(state, defender, attackers)` | one `intercept` per pair the engine takes, then `intercept_done` |
  | discard | `choose_discards(state, pid, excess)` | one `discard` per card, topped up with the newest |

  A legacy move the engine refuses is today's no-op: the main loop asks again, to `_ACTION_LOOP_CAP` (`:105`) and the adapter's own `MAX_ACTIONS_PER_PHASE` (`depths_adapter.py:165`). Keep that, so legacy games stay identical (step 3's proof).

## Change

Do the steps in this order and commit each green step on its own. Steps 1 and 2 are the open items and come first, so the model of step 3 is built on a fixed game. Write each step's regression tests first and show them failing at the base.

### Step 0. Reproduce at the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths tests/ai/core "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]"`; keep the output.
2. Record both Depths recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`. Each must equal its committed fixture.
3. Write `<scratch>/legacy_digests.py` (not committed). For each of the 16 ordered pairings of the four served decks (`SUBS_wolfpack`, `SUBS_silent_hunter`, `SUBS_carrier`, `SUBS_deep_strike`) and seeds 1 to 3 (48 games): a fresh process per game, or one process with the id streams of `tests.server.snapshot_recorder.seed_ids` reset per game; `Game(mode="depths")`, `rng_seed` set, the global `random` seeded, `DepthsAIAdapter("medium")` and, in a second batch over seeds 1 and 2, `DepthsAIAdapter("easy", rng=random.Random(<seed>))` on both seats; `setup_game`, then `run_turn` to game over or 80 turns; after every turn a renumbered `sha256` of the event log (the event-log test's renumbering). Run it into `legacy.base.txt`.
4. Write and run the probes of "What is true now"; keep the output.
5. `ruff check --select F --output-format concise` on each Python file you will edit; keep the counts.

### Step 1. The rules a person and a bot meet in combat (no game plays differently)

1. **One combat manager.** The turn manager's combat manager is `game.combat_manager`, which `Game._connect_subsystems` sets on it (`game.py:134`) after `__init__` runs (`:101-103`). A turn manager built apart from its `Game` (the tournament adapter, three test files) uses its game's (`state._game.combat_manager`). Delete the private one (`:186`). Combat state between two of a person's prompts lives in that one manager, which a fork copies with the game. Regression test: `game.turn_manager`'s manager `is game.combat_manager`, for `Game(mode="depths")` and for a turn manager set on a game after it is built; base: False.
2. **Ownership in the checks.** `_validate_attacker` refuses a Vessel not controlled by `state.active_player` (the attacking seat; with none set, no Vessel may attack). `can_intercept` refuses a Vessel controlled by the attacker's controller. Give `can_intercept` a twin that returns the reason, for example `intercept_refusal(interceptor, spec, state) -> Optional[str]`, with `can_intercept` as `intercept_refusal(...) is None`. Then `_volley` and `_read_interception` drop their own ownership checks (`:941-942`, `:671-672`) and answer with these reasons, prefixed by the Vessel's name as today. Regression tests: the two probes of "What is true now" refused (base: accepted). Run every direct caller listed under "Read first"; one that never sets the active seat and now flips is named in your report with the one line it needs (PLAN §4.2), not guarded in the engine. Expected from the brief writer's probe: `tests/test_subs.py::test_crash_boat_pilot_sac_behavior` resolves combat right after `setup_game`, where `state.active_player` is still None, so it flips; it needs `g.state.active_player = p1.id`.
3. **Reasons in a player's words.** Each reason of `_validate_attacker` and of the interception refusal, at most five words, true in every case its check covers. A suggestion, yours to change: "No such Vessel", "Not in play", "Not a Vessel", "Not your Vessel", "The Flagship does not attack" (kept: `tests/test_depths_human_combat.py:88`, `:213` pin it), "Tapped", "Deployed this turn", "Defender: can't attack", "Can't fire from below its band", "No such band", "No such target", "Your own Vessel", "The Flagship does not intercept", "Intercepts once", "Not detected", "Out of range". Update the two assertions of `tests/test_depths_human_combat.py` that pin a reworded one (`:226`, `:427`). Regression test: a table test over every reason; base: the engine words.
4. **What cannot be detected is not offered** (item 62). Add to `depths_combat.py` one pure function, for example `detection_refusal(vessel, state) -> Optional[str]`, that says "Can't be detected" when a live PREVENT interceptor's filter takes the detection event combat would emit for that Vessel (`depths.detect_event(vessel.id, vessel.id, <defender>)`; live as `queries.interceptor_is_live` says). It calls no handler and emits nothing: a PREVENT handler may change state (DEP-6's Brace handler spends counters on DAMAGE), and the rule this rests on, that a PREVENT interceptor on `DEPTHS_DETECT` prevents it, holds for every card today (Iron Discipline is the one; say so in the docstring). Then:
   - `_combat_context` (`:715-744`): each row gains `"detectable": <bool>`; `cost` stays the price;
   - `_ask_detection` (`:597-613`) does not ask when no undetected attacker is both detectable and worth detecting;
   - `_read_detection` (`:646-658`) refuses a detection of an undetectable attacker with `"<name> can't be detected"` (your words) and nothing changes;
   - the `detect` action is disabled with the same reason (step 3).
   Regression tests: the three Iron Discipline probes; base: price 4, "1 detected", the prompt opens.
5. **X reaches the card** (the row). The cast dispatch (`:1083-1087`) passes `x=int(a.get("x") or a.get("x_value") or 0)` to `cast_spell`. Regression test: Contingency Plan cast through `execute_action` with `"x": 2` from 4T 4S leaves the pools its text says (DEP-6's case, `tests/cards/depths/test_depths_card_gains.py`); base: "Choose X".
6. **Proof for this step.** `legacy_digests.py` equals `legacy.base.txt`; both recordings equal the base apart from the `detectable` key in `depths_combat.attackers[]` (name the count of paths). Commit.

### Step 2. A seeded game is a function of its seed

1. **The deal and the coin flip** (`setup_game`, `:304-315`). Delete the second shuffle: `setup_depths_player` already shuffled each library with the game's RNG (`depths.py:1172-1173`). Draw the first seat from `_get_rng(self.state)`. Regression test: step 0's deal probe gives one deal and one first seat for both global seeds; base: two.
2. **Ties by raw id.** `_medium_attackers` sorts `(score, target id)` (`depths_adapter.py:1135`): break equal scores by board order (the order `legal_targets_for` returns), never by id. Search the adapter, `depths_turn.py` and `depths_combat.py` for every other `sort`, `sorted`, `max` and `min` whose key or tuple holds an id, and for iteration over a `set` of ids; fix each the same way. A tie in a file you do not own (`depths.py`, a card file) goes in your report with the probe that shows it, and the same-seed tests of steps 4.3 and 5.2 name it as their known failure. Regression test (`tests/test_depths_actions.py`): the event-log game played in two child processes whose game id streams are seeded differently (copy `probe_raw_ids.py`'s method: `seed_ids(<stream>)` before `src` is imported, the game's own `seed_ids` call skipped) gives one renumbered log; base: they differ at event 247.
3. **The legacy adapter's RNG** (item 63, `:442`). With no `rng` passed, the adapter builds `random.Random(0)`, a fixed stream, and the docstring says so; the registry passes `bot_rng(seed)`. Medium and hard never draw on it (only easy does, `:549-634`). Regression test: two `DepthsAIAdapter("easy")` with no `rng` draw the same first numbers; base: they differ.
4. **What changes, named.** Every game built by `setup_game` (the event-log test, the tournament adapter, the smoke tests, the registry) plays another deal from here, and every game where the medium bot met a tie plays on differently from that tie. A server match deals at `/create` with `setup_depths_player` alone, so its deal does not change; its play changes only where the medium bot met a tie.
5. **Proof for this step.** Run `legacy_digests.py` into `legacy.step2.txt`: this is the reference for every later commit. Both recordings to scratch: name each difference with its cause (expect the event log from its first event, and the client state from the recorded game's first medium-bot tie, if it meets one). Commit.

### Step 3. The model: `decision`, `legal_actions`, `apply`, `start`, `state_facts`; `run_turn` drives it

1. **The data first.** Write `DepthsDecision`, `DepthsAction`, `id` and `label`, and where each piece of progress lives, before any logic; show them in your report.
2. **`apply` and the automatic steps.** Split today's phases into synchronous steps the model and `run_turn` share: turn start and Dive; a main move (today's `execute_action` dispatch, the X of step 1.5 included); `end_phase` and `end_turn`; the attack; detection; interception, damage and the state-based checks; Regroup; Surface (the discard, `DEPTHS_PING_DECAY`, the end-of-turn sweep, `PHASE_END`, `TURN_END`, the next seat). Every event in today's order. `apply` refuses with the engine's reason and changes nothing (no event, no charge, no state), or acts and runs on to the next decision. It never starts an event loop: `apply` runs inside the server's running loop and in plain code alike.
3. **`run_turn` drives the model** with the legacy table above and the person's handlers: for each decision of this turn, a bot seat's answer comes from `legacy_answer`; a person's from `human_action_handler` (mapped by `from_request`; its `(ok, reason)` stored in `human_action_result`, with today's strings) or `human_choice_handler`; a seat with neither answers as today (no prompt, no attack, no defence, the newest cards discarded). A legacy bot's detection dict goes to the shared detection step as it is. The phase methods, `execute_action` and `_normalise_action` keep working for their callers (the contract above).
4. **`legal_actions(game, seat)`.** Every action of the deciding seat: enabled ones applying, and a disabled entry, with the engine's reason word for word, for each card or Vessel the seat might try that the rules refuse now (a hand card it cannot pay for at a band, a Vessel that cannot fire or dive, a used ability, an undetectable attacker). Targets of a cast come from `depths_target` through `depths.target_refusal`, X from 1 to the most the pools pay; an ability's targets through `target_refusal` with its `target_kind`. Order is board and hand order, never an id order. A `fire` is listed for each own Vessel, each legal target and each firing band from SURFACE to its own band (DEP-10 prunes the dominated bands).
5. **`state_facts(game)`**: everything `state_digest` does not read (`src/ai/core/fork.py:228-262` reads life, armor, counters, zones as card names, damage, tapped, owner and controller): each seat's Torpedo and Sonar in seat order; the active seat, turn number and the turn's step; the staged volley, the chosen detections and interceptions; the turn-end flag; every battlefield object's band, `detected` and `detected_until`, summoning sickness, attached host, Weapon charges, abilities' use this turn and this game, and the per-turn records (`depths_fired_turn`, `depths_intercepted`); `state.depths_detection_raise`. Plain JSON, ids as they are (the digest renumbers them).
6. **The legal list agrees with the engine (the row's differential).** In `tests/test_depths_actions.py`, over at least 300 decisions drawn from seeded games across the 16 pairings (legacy medium against legacy easy, both seats, a fixed list of seeds): at each, every listed enabled action applies on a fork; every listed disabled action is refused on a fork with exactly its reason and changes nothing (`state_digest(fork, state_facts(fork))` before and after); and every candidate in a brute-force set (each hand card at each band, on each host, with each target set and X up to 3; each own Vessel's dive, surface, each ability, each fire at each Vessel and Flagship from each band; each detect and intercept pair) that the engine accepts on a fork is listed enabled. Give the number of positions and candidates and the time. The suite runs every test of this unit's files: keep the committed tests under about 60 s together on this Mac (a sample of positions, with its size in the test's docstring), and run the full 300 or more as a scratch run with the same code, reported.
7. **Property and replay** (`tests/test_depths_actions.py`). Random play through `apply` (a chooser seeded per game over the enabled actions) on 32 seeds across the pairings: no exception; every decision has an enabled action; every applied enabled action is accepted; each game ends or reaches 80 turns; the same seed twice gives the same `state_digest(game, state_facts(game))` at every decision. Then the same under `PYTHONHASHSEED` 1 and 2 in two child processes: equal digests.
8. **Report-only against the puzzle loader.** For every position of `tests/ai/depths/puzzles.yaml`, compare the loader's `legal_now` with `legal_actions`' enabled actions, normalized as the loader normalizes them. List each difference for DEP-10, which owns the loader next wave; gate nothing on it.
9. **Proof for this step.** `legacy_digests.py` equals `legacy.step2.txt` after every commit of this step: the model is today's game. Both recordings equal step 2's. `tests/test_depths_turn_server.py`, `tests/test_depths_human_combat.py`, `tests/test_depths_client_play.py`, `tests/test_depths_regroup.py`, `tests/test_depths_bot_regroup.py` and the puzzle tests pass. Commit.

### Step 4. The fork, a live session, and the cost of a step

In `tests/ai/depths/test_fork.py`, modelled on `tests/ai/scp/test_fork.py`:

1. On a seeded random-legal game through `apply`: after 8 turns `closure_census(fork, game)` is `(0, n)`; stepping a fork 2 turns through `apply` leaves the original's `state_digest(game, state_facts(game))` unchanged; a fork taken at a `detect`, an `intercept` and a `discard` decision plays on through `apply` and leaves the original unchanged.
2. **A fork of a live game plays on without touching it.** Start a server session (`tests/test_depths_turn_server.py`'s `_running`), run its loop task until `tests.play.walk.waits_on_person(session, person)`, fork `session.game`: the fork holds no `GameSession`, future or event (copy `tests/ai/scp/test_fork.py:79-134`'s method); `decision(fork)` is the person's Maneuver; play the fork to its end through `apply`; the live game's digest is unchanged, its pending future not done, and a person's End then plays the live game on.
3. **The same seed gives the same digest twice**, in one process and in two.
4. **Item 71.** In one process, play seed A, then seeds B, C and D, then A again, each with the game's id stream reset (as the event-log test seeds it, in a way that rebinds what `src.engine.types` holds), and compare A's two digests. If they differ, find the module-level state that carried over (a `CardDefinition` attribute a card writes, a cache, a counter): a fix in your files is made with a regression test; a fix outside them goes in your report with the probe that shows it.
5. **Costs, recorded** (PLAN §5; DEP-10 budgets its planner on them): the fork's round trip, a deep copy beside it and the fork's CPU time at turns 4, 8 and 12 with `fork_cost`, and `assert_fork_is_cheap` at turn 8 (15 ms of CPU time); `apply` per action and `legal_actions` per decision at p50 and p95 over 20 random-legal games; one whole random-legal game's decisions, turns and time. Report the machine's load average.

### Step 5. The registry (`src/ai/depths/registry.py`) and one digest per seed

1. To the contract in `src/ai/core/bench.py:1-72`, modelled on `src/ai/scp/registry.py`:
   - `GAME = "depths"`; `pairings()`: the 16 ordered pairings of the four served decks (`frontend/src/draft/depths.ts`'s `FLEETS`, `routes/match.py:692`), mirrors included; `deck_list(deck)`.
   - `BOTS`: `random` (`RandomLegal(seat, bot_rng(seed))` over a minimal port in this file mapping `decision`, `legal` and `apply` onto `depths_actions`; DEP-10's port replaces it), `legacy` (`DepthsAIAdapter("hard", rng=bot_rng(seed))`, which plays medium) and `legacy-easy`.
   - `build_match(seed, deck_a, deck_b, bot_a, bot_b)`: `Game(mode="depths")`, two players in seat order, `state.rng_seed = seed` before any shuffle, `setup_game` with the two decks and SUBS Flagships (`asyncio.run` is fine here: `build_match` runs outside any loop), each legacy seat registered with `set_ai_handler` and `set_ai_player`; bots kept off the game in a `Match`, so no fork copies a bot.
   - `play`: all legacy, `run_turn` until game over or a cap; any port bot, the decision loop, each decision answered by its seat (port bot: `decide` then `apply`; legacy: `legacy_answer` then `apply`). Meter and count every bot call. The cause names how it ended: a Flagship sunk, a fleet wiped, a draw from an empty library, or a cap.
   - `casts`, `in_play`, `digest` (the renumbered event log, as SCP's `digest` and `_plain`).
   - `CAPS`: `turns` is ceil(1.5 × the longest of 100 legacy-against-legacy games over the pairings, run seed 1); `decisions` ceil(1.5 × the most bot calls in those games and in 32 random-against-random games). Write how in the docstring, with the numbers and the date.
2. **Tests** (`tests/ai/depths/test_registry.py`): `bench.run(bench.load("depths"), "legacy", "random", 2)` twice gives the same JSON but `timing`; the same seed's legacy game gives one digest in two processes under `PYTHONHASHSEED` 1 and 2 (the row's "two ladder games against legacy with one seed give one digest"); one pair of each rung against `legacy` finishes with no error; a mixed game asks the legacy seat through `legacy_answer` (a spy); `tests/ai/core/test_bench.py` passes unchanged.
3. **Measured, not gated.** `python3 scripts/ladder.py run --game depths --a legacy --b random --pairs 32 --out <scratch>/legacy_vs_random.json` and `--a legacy --b legacy-easy --pairs 32`: the shares with intervals, the per-deck table, the causes, errors (must be 0). Run each under `nice -n 19`, one at a time.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** Reverse only the step's source change in your worktree (`git diff <base>..<step commit> -- <its source files> | git apply -R`), run the step's tests, then `git checkout -- <those files>`. Paste both runs for steps 1 and 2, with the counts. A run with `PYTHONPATH=<hd-bots>` is not a base run (PLAN §4.2).
2. **The model is today's game.** `legacy_digests.py` equals `legacy.base.txt` after step 1, and `legacy.step2.txt` from step 2's commit to your head; 80 lines each (48 medium games and 32 easy ones, one line per game holding its per-turn digests).
3. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths tests/ai/core` passes, twice, apart from the recording ids and any flip you name; give the counts.
4. **The legal list and the property test** (steps 3.6, 3.7): the positions, candidates, games and times.
5. **Fork and costs** (step 4): the round trips, CPU times and step costs.
6. **The registry** (step 5.2) and the two ladder runs' numbers (5.3).
7. **The server imports.** `python3 -c "import src.server.main"` exits 0.
8. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0's counts did not.
9. **The old callers run.** `python3 -m scripts.new_set._adapters.depths_tournament_adapter --decks SUBS_deep_strike,SUBS_carrier --games 1 --out <scratch>/tournament.json` finishes with `completed: true` and no error (DEP-13's proof 3).
10. **`ci_quick`.** `scripts/ci_quick.sh --base ce560a848 depths`; if it escalates to the full suite, show the run green by proof 11, not by its exit code (PLAN §4.2, "Proof words").
11. **suite_diff** (PLAN §2.1), against the wave's base files the run's prompt names (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way. The only allowed differences: your new ids, all passed; the two recording ids (changed on purpose); the two `test_depths_human_combat.py` ids whose reason you reworded, still passing; any flip you name. Rerun every other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change, and the recording rule

- How a legacy bot chooses, but for the ties of step 2.2; the policies are DEP-10's to replace.
- Every request, prompt, answer and refusal a person gets, but for step 1.3's reasons and step 1.4's detection refusal; the server's per-turn frames.
- The cards and `depths.py`: no rule of the game changes.
- `state_digest(g) == state_digest(g, {})` and its blindness to id values (the core's tests).
- **Recordings** (PLAN §4.2). This unit changes how seeded Depths games play (step 2) and what the server sends (step 1.4's key), so both Depths recordings change.
  1. After each step, record both to scratch (step 0's commands with `--out <scratch>/depths.<step>.json` and `<scratch>/events.<step>.json.gz`) and compare each with the previous step's, every differing path grouped.
  2. Name each difference with its cause and step. Expected, a guess to check: step 1, the client state's `depths_combat.attackers[].detectable` at each defence prompt of the recorded game and nothing else; step 2, the event log from its first event (the deal), and the client state only from a medium-bot tie the recorded game meets, if any; steps 3 to 5, nothing.
  3. Never pass `--write` and never commit a fixture. List `test_client_state_matches_recording[depths]` and `test_seeded_medium_game_event_log_matches_base_fixture` as changed on purpose. SRV-3 (the recorder's Depths human) and DEP-9 (what the server sends) change the Depths recording this wave too; the integration re-records once on the merged head.
- **The corpus.** DEP-9 commits Depths' first corpus this wave; your step 2 changes the bot's play in it on the merged head. Name it for the integration, which re-walks with `--write`.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names; its code equals `hd-bots` at `ce560a848`. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Runs over 10 CPU-minutes go to the Linux suite box through a copy of the coordinator's `hd/remote_suite.sh` (the owner allowed it for HYPERDRAFT jobs, PLAN §6 ask 9), one at a time, at its low priority; shorter ones stay here at `nice -n 19`. Start no long-lived process, and never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **New test files** are named so that `tests/conftest.py`'s rules give them their game (`tests/test_depths*`, `tests/ai/depths/`), PLAN §4.2.
- **A tool names no generated path** (PLAN §4.2): a comment, docstring or script line you write names no build output or installed folder.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run, and a Mac run only with a Mac run; a rerun of a differing id at the base and at your head is two Mac runs. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML, JSON runs and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Step 0's reproductions and probe table, filled in again at your head.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- As built: `DepthsDecision`, `DepthsAction` with its `id` form and label rule, where each piece of progress lives, the turn boundary, `from_request`'s map, `legacy_answer`'s table, `state_facts`' keys, `detection_refusal` and `intercept_refusal`, the reason table (old and new), the combat manager's wiring.
- The legal list's numbers (positions, candidates, any disagreement found and fixed), the property and replay results, the puzzle-loader comparison for DEP-10.
- The fork and step costs (PLAN §5's row), with the load average.
- The registry: the rungs, the minimal port, `CAPS` with how it was set, the two ladder runs' shares, per-deck tables and causes.
- Item 71's answer: what carried over between games, or that nothing did once step 2.2's ties were gone.
- Every recording difference, grouped, with its cause and step; every test id added, deleted or whose outcome changed, with the reason; every flip in a file you do not own, with the line it needs.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: `depths.py:1602-1604`'s docstring (SRV-3's file this wave); the stale comment in `tests/test_depths_rules.py:224-231` ("depths_turn … builds its own manager"); who moves first (a server match always seats the person first); every medium-bot weakness you met, for DEP-10.
