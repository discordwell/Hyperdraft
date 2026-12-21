# PKM-3: One Pokémon rules path with a legality gate, one bot per seat, one turn line

Wave 3. Needs PKM-2 (merged in wave 2: the state RNG) and SRV-2 (merged in wave 2: the answer contract `human_action_result`). Later units that build on it: PKM-4 (W4, the human chooses; its choices ride on the action dicts this unit makes the only way in), PKM-5 (W5, the card effects), PKM-6 (W5, the log from engine events; it deletes `_check_and_log_kos`), PKM-7 (W6, the board reads legal actions and refusal reasons), PKM-8 (W6, the port wraps `legal_pokemon_actions`, `refusal_reason` and `apply_pokemon_action`), PKM-9 (W7, deletes the legacy bot, `lethal.py` and the shim). Plan: `docs/draft-door/PLAN.md` §4.7, Pokémon table, row PKM-3 (`PLAN.md:607`). Brief written 2026-12-13. Every line number below was read at `hd-bots` `2851400b8` (wave 2 merged).

## Goal

The owner asked for the breaks a player meets to be fixed and for "normal mechanics": a card costs what it says, an attack needs its Energy, a refused move says why. Today the Pokémon engine checks almost nothing on the human path, the bot plays through private methods, and the server cannot say what the engine did. This unit makes one rules function, `apply_pokemon_action`, that every caller goes through, and makes `legal_pokemon_actions` list exactly what it accepts.

What a player or a caller sees when it is done:

| Who | Today (measured at `2851400b8` unless marked) | After PKM-3 |
|---|---|---|
| A player attacks without the Energy | It lands. A 0-Energy Growlithe's Bite put a damage counter on the bot's Active; the play note's 1-Energy Flare hit Lapras for 30 (`pokemon.play.md:54-60`) | Refused. No damage, the turn goes on, and the toast the client already has (`PKMGameView.tsx:219-229`) names why |
| A player's Pokémon is Asleep or Paralyzed | `legal_pokemon_actions` lists its attack and the attack lands (an Asleep Squirtle with 3 Energy hit for 40) | Not listed, and refused with a reason |
| The player going first attacks on turn 1 | Nothing happens, the turn ends, and the log says "Growlithe attacked with Bite for 10!" (`pokemon.play.md:92-95`, `:96-102`) | Refused with the rule named; the turn goes on; no log line |
| A wrong evolution (Wartortle dragged onto Lapras) | Nothing happens; the log says "Player evolved into Wartortle!" (`pokemon.play.md:89-91`) | Refused with a reason; no log line |
| An evolution card that is not in the player's hand | `can_evolve` accepts a card in the library (`(True, '')`) | Refused |
| Rare Candy with no pair, or in the first two turns; Ultra Ball with fewer than 2 other cards in hand | The card goes to the discard and does nothing (`pokemon.play.md:103-109`) | Refused; the card stays in the hand |
| Retreat to a Pokémon that is not on the player's Bench | The Energy is discarded and nothing moves (Energy 3 → 2) | Refused; the Energy stays |
| An Ability used twice in one turn | Its effect ran twice on the human path; the engine never set `ability_used_this_turn` there | The engine sets the flag and refuses the second use |
| The log | A move's line is written before the engine decides, and "Turn N - Human's turn." follows every move: in the committed recording's last snapshot, 25 of the 50 log lines are that line | A line only for a move the engine took; one turn line per turn and seat |
| A bot-against-bot match with two difficulties (`bot_game.py`'s `bot1_difficulty` and `bot2_difficulty`) | Both seats play at the first seat's difficulty (bot1 easy, bot2 hard: both easy). If the first seat is an Ultra agent, the other plays the heuristic "ultra" profile (T1a, read from the code) | Each seat at its own |
| The legacy bot | Calls the turn manager's private methods. On game turn 2 the "ultra" profile spends Rare Candy with Squirtle in play and Blastoise ex in hand: the card leaves the hand and nothing evolves | Calls `apply_pokemon_action`; a move the gate refuses costs it nothing |
| A caller (PKM-8's port, the Codex referee, the puzzle loader, tests) | Four copies of the dispatch (`_run_human_turn`, the bot, the referee, the puzzle loader) and seven copies of the first-turn arithmetic in four files | `apply_pokemon_action(game, player_id, action) -> (ok, reason, events)`, `refusal_reason(game, player_id, action) -> str | None`, and one first-turn rule |

Nothing else about play changes: every move that is legal today stays legal and does what it did, card effects stay as they are (PKM-4, PKM-5), and live matches stay random.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN §1.3 (`apply` is the only rules path; `legal` and its reasons), §2.1 (proof rule), §2.4 ("Pokémon's human path", `PLAN.md:266`), §3.1 Pokémon row (`:315`), §3.3 item 3, §4.2 ("Files", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.3 (wave-3 owners of shared files), §4.7 rows PKM-3 to PKM-9 (`:607-613`), §4.8 row "The Pokémon server builds one bot adapter for every seat" (`:736`), §4.9 items 24 and 27 (`:833`, `:836`).
- `docs/draft-door/games/pokemon.md`: §1 items 1 and 8; §3 "Where it is plainly wrong", item 9 (`:183-186`); §5 item 11, the referee (`:368-369`); §6 breaks 1, 2, 5, 6 and 14 (`:448-505`); §7 U4 (`:541-553`), and U6 and U8 for what to leave. This brief overrides the note where they differ.
- `docs/draft-door/games/pokemon.play.md` breaks 1, 6, 7, 8 and 12 (`:54-60`, `:88-109`, `:137-140`).
- Reports: `wave-2/reports/SRV-2.md` "The answer contract as built" (`:147-156`) and its turn-line break (`:209`); `wave-2/reports/PKM-2.md` (the seeded transcript and how the recording was re-recorded with a counterfactual); `wave-2/reports/PUZ-pkm.md` (`:14-16`, the loader copies the referee's dispatch; the position table); `wave-2/reports/INTEGRATION.md` `:351-353`, `:601`, `:642`; `wave-1/reports/T1a.md:161-165` (one adapter for every seat). `wave-2/PUZ-schema.md` checks 6 and 7, `after` and `guarded`.
- The code: `src/engine/pokemon_turn.py` whole; `src/engine/pokemon_legal_actions.py` whole; `src/server/modes/pkm.py` whole; `src/server/modes/base.py:251-365`; `src/ai/pokemon/adapter.py:710-909`, `:984-986`, `:1028-1029`, `:1089-1090`, `:1132-1160`, `:1492-1533`, `:1630-1682`, `:1715-1772`; `src/ai/pokemon/lethal.py:138-165`; `src/cards/pokemon/sv_starter.py:15-84`, `:197-432`, `:1145-1157`; `scripts/play/pokemon_codex_match.py:177-360`; `tests/ai/pokemon/puzzle_setup.py:499-575`; `tests/server/test_action_result.py`; `tests/server/test_mode_loop.py:33-95` (the session helpers your server tests reuse).

## Open items the planner gave this unit

Reproduce each one at your base before you change anything (step 0).

| Item | Found by | Where now | Step |
|---|---|---|---|
| The server builds one bot adapter for every seat, from the first profile's difficulty (PLAN §4.8; the row cites `pkm.py:28-41`) | T1a | `src/server/modes/pkm.py:45-58` | 6 |
| "Turn N - X's turn." is written after every human move (§4.9 item 24): `on_human_prompt` checks only the last log entry | SRV-2 | `pkm.py:73-83` | 6 |
| `tests/test_pokemon_deck_quality.py:71` imports `FIRE_ENERGY` unused (§4.9 item 27; `INTEGRATION.md:642` names PKM-10, the plan places it here) | PKM-2 | ruff F401 at `:71` | 6 |

## Files you own

From the plan's row:

- `src/engine/pokemon_turn.py`
- `src/engine/pokemon_legal_actions.py`
- `src/server/modes/pkm.py`
- `src/ai/pokemon/adapter.py`: its calls into the engine only (the lines listed in step 5c), and `_do_abilities`' own flag at `:907`
- `tests/test_pokemon_deck_quality.py`: the import at `:71` only

Beyond the row, each needed by the row's own change; no other wave-3 unit owns any of them:

- `src/cards/pokemon/sv_starter.py`: `_rare_candy_effect`'s pair search and first-turn check (`:320-404`), and two play conditions (step 3d). Rare Candy's "only with a target" must be the card's own rule, or the gate and the card disagree. The Ultra Ball condition comes from PLAN §3.1 ("cards spent with no effect (Rare Candy, Ultra Ball, Judge) → PKM-3, PKM-5"); Judge has no code and stays PKM-5's.
- `src/ai/pokemon/lethal.py`: its two calls at `:145-148` and `:153-155` only. They are the bot's, and "the bot calls it" needs them.
- `scripts/play/pokemon_codex_match.py`: the dispatch in `apply_action_id` (`:310-347`, `:355`) and the first-turn check in `begin_turn_if_needed` (`:197-200`). PLAN §1.3 and `pokemon.md` U4 fold the referee's apply loop into the engine; PKM-2's brief left it to this unit.
- `tests/ai/pokemon/puzzle_setup.py`: `_dispatch` (`:516-547`) only, which copies the referee's dispatch (PLAN §4.2, "Puzzle files move with the change"). `tests/ai/pokemon/puzzles.yaml` only if a position stops passing (step 5e).
- `tests/server/test_action_result.py`: the `ABSENT` branch of `_reporting_session` (`:37-38`) only. Your change makes the Pokémon turn manager report, which flips `test_the_answer_is_the_engines[not-reporting]`; the case must keep testing a turn manager that does not report.
- New: `tests/test_pokemon_legality.py`, `tests/test_pokemon_apply.py`, `tests/test_pokemon_server.py` (the `test_pokemon*` name gives them the pokemon domain in `tests/conftest.py`).
- Existing `tests/test_pokemon*.py`: only the setup of a test that builds a position the gate now refuses (step 5f), each named in the report.

## Do not touch

- `src/server/session.py` (MTG-5), `src/server/models.py` and `frontend/src/types/game.ts` (SCP-4), `src/server/routes/{match,bot_game}.py` (YGO-3: your tests call them, never edit them), `src/engine/mode_adapter.py` (MC-3), `src/engine/{game,turn,turn_state}.py` (ENG-RNG), `src/ai/core/*` (CORE-3), `src/server/modes/base.py` (no owner this wave; the contract you adopt is already there).
- `src/engine/pokemon_combat.py`, `pokemon_status.py`, `pokemon_energy.py`: the gate reads them (`get_available_attacks`, `can_attack`, `can_retreat`, `can_pay_cost`). PKM-4 owns `pokemon_combat.py` in W4.
- `sv_starter.py` beyond the lines above: `_choose_ai_*` (`:23-84`) and the choice inside each card are PKM-4's; effects, Judge, Artazon and Choice Belt are PKM-5's. Keep `_rare_candy_effect`'s pair scoring (`:377-401`) and its no-target marker (`:353-362`) as they are.
- `src/ai/pokemon_adapter.py` (the shim) and its importers, including the import at `pkm.py:43` (PKM-9). The bot's scoring and choices beyond its engine calls.
- `PokemonModeAdapter._check_and_log_kos` (`pkm.py:249-262`): PKM-6 replaces it with the event log.
- Every frontend file (PKM-7). `prompts/ultra_ai/pokemon.md` (ask 2).
- `tests/server/snapshot_recorder.py` (no owner this wave; `ci_quick.sh` treats it as shared) and every fixture under `tests/fixtures/`: never commit a recording.
- Beyond Ravnica: `src/cards/pokemon/beyond/**`, `src/cards/pokemon/_helpers.py`, `scripts/beyond/**`, and its tests `tests/test_beyond_ravnica*.py`, `tests/test_brv_*.py` (ask 6). A BRV test your change flips is reported, not edited.
- `CLAUDE.md`.

## Change

Do the steps in this order. Commit each green step on its own, so a recording difference can be traced to one commit.

### Step 0. Reproduce at the base

1. Two test sets, kept for later comparison. Measured by the brief writer at `2851400b8`, with `PYTHONPATH=.`:
   - Set A: `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py tests/ai/pokemon` → `274 passed, 8 xfailed`.
   - Set B: `python3 -m pytest -q -p no:cacheprovider tests/server/test_action_result.py tests/server/test_mode_loop.py tests/test_match_replay.py tests/test_mode_adapter_dead_llm.py tests/test_brv_gap_v3.py tests/test_brv_spice_v1.py tests/test_brv_spice_v2.py tests/test_beyond_ravnica.py tests/test_beyond_ravnica_depth.py tests/test_non_mtg_mode_health.py tests/test_phase4_routes.py` → `152 passed, 7 xfailed`.
   - `scripts/ci_quick.sh --base <wave-3 base> pokemon`: keep its last lines.
2. `ruff check --isolated --select F --output-format concise` over every Python file you will edit. At the base it reports 2: `src/engine/pokemon_legal_actions.py:15` (`ZoneType` unused) and `tests/test_pokemon_deck_quality.py:71` (`FIRE_ENERGY` unused).
3. Record the Pokémon client state: `python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.base.json`. It equals `load_fixture("pokemon")` (64 snapshots).
4. Reproduce each break and keep the output. The brief writer's probes are in the run's scratch folder, `hd/w3/_plan/pkm3/probe_gate.py`, `probe_bot_candy.py` and `probe_human_path.py`; copy what you need into your tests, never import them. Their output at `2851400b8`:
   - 0-Energy Bite through `_execute_attack`: `['PKM_ATTACK_DECLARE', 'PKM_PLACE_DAMAGE_COUNTERS']`, the opponent's counters 0 → 1.
   - An Asleep Squirtle with 3 Energy: `legal_pokemon_actions` lists `Attack with Squirtle: Water Gun for 20`, and the attack takes the opponent from 0 to 4 counters.
   - `_retreat(pid, "no-such-id")` with a retreat cost of 1: no event, Energy 3 → 2.
   - `can_evolve(charmander_active, charmeleon_in_a_library)` → `(True, '')`.
   - `_run_human_turn` with a scripted handler: the first player's Bite on game turn 1 changes nothing and the handler is asked once (the turn ended); a test-local Ability used twice runs its effect twice.
   - `probe_bot_candy.py`, "ultra" profile, Squirtle in play a turn, Rare Candy and Blastoise ex in hand: on game turn 2 `_do_play_items` returns `['PKM_PLAY_ITEM']`, Rare Candy has left the hand and Squirtle is still Squirtle. On game turn 3 with no Wartortle anywhere in that game it returns `['PKM_PLAY_ITEM', 'PKM_REVEAL']` (see "Rare Candy's pair rule" below). Ultra Ball with one other card in hand: `['PKM_PLAY_ITEM']`, Ultra Ball in the discard, hand size 1.
   - A real session (`new_match("pokemon")` from `tests/server/test_mode_loop.py`): two Basics and an Energy submitted in one human turn answer `(True, 'Action accepted')` three times, and the log then holds 4 turn lines for that turn and seat.
   - `start_bot_game` with `bot1_difficulty="easy"`, `bot2_difficulty="hard"`, then `session.start_game()` and four turns: both seats' turns are played by the adapter whose `difficulty` is `"easy"`.

Facts the probes met that your tests need: a bare `Game(mode="pokemon")` has `prizes_remaining = 0` (`src/engine/types.py:1221`), which `check_win_conditions` reads as game over (`pokemon_turn.py:727-733`), so `_run_human_turn` asks nothing until both players have Prizes; an effect that draws from an empty library ends the game; `ObjectState` has no `ability_used_this_turn` until `_reset_turn_flags` (`:774`) sets it, so read it with `getattr(..., False)`; and a fork copies card definitions (`obj.card_def is RARE_CANDY` is True in the game and False in a `src.ai.core.fork.fork` copy, measured), so the gate never identifies a card by identity.

### Step 1. Tests first

Write `tests/test_pokemon_legality.py` and `tests/test_pokemon_server.py` (lists under "Proofs", items 1 and 2) and run them at the base. Every test drives an entry point that exists at the base: `PokemonTurnManager._run_human_turn` with a scripted `human_action_handler`, the bot's phase methods, or the server. A scripted turn gives both players Prizes (`prizes_remaining = 6`), hands `_run_human_turn` a handler that records `getattr(tm, "human_action_result", None)` each time it is asked and returns the next scripted action, and ends the script with `PKM_END_TURN`. Each test asserts the board first (damage counters, Energy, zones, which Pokémon is Active, whether the handler was asked again) and the answer second, so the base run fails on the board where the base breaks a rule, and on an assertion where it does not (compare the whole answer, `assert answer == (False, ANY)`-style, so a `None` at the base fails the assertion rather than raising). A case the base already refuses silently (a Supporter on the first player's first turn) fails at the base on the answer only; say so in its docstring. Do not import a name the base lacks in these two files. Commit the tests with the step that makes each pass, not before.

### Step 2. One first-turn rule (no behavior change)

1. Add two methods to `PokemonTurnState` (`pokemon_turn.py:33-43`), each the only place its rule is written:
   - `is_first_players_first_turn(player_id) -> bool`: `game_turn_count == 1 and player_id == first_player_id`. The player going first skips the draw and may not attack or play a Supporter.
   - `in_opening_turns() -> bool`: `game_turn_count <= 2`. No Pokémon evolves and Rare Candy cannot be played.
2. Replace every copy with a call: `pokemon_turn.py:194-197` (draw), `:299-302` (attack; the function goes in step 5a, so change it there or here), `:386-388` (`can_evolve`), `:482-485` (`_play_trainer`); `pokemon_legal_actions.py:162-168` (delete `_is_first_player_first_turn`, repoint its callers at `:308` and `:351`); `sv_starter.py:326-330` (Rare Candy, through `state._game.turn_manager.pkm_turn_state` as today); `scripts/play/pokemon_codex_match.py:197-200` (the referee's draw).
3. Proof for this step alone: sets A and B as at step 0, and the Pokémon recording equals `pokemon.base.json`. Commit.

### Step 3. The one legality rule, the list on it, and `apply_pokemon_action`

All in `src/engine/pokemon_legal_actions.py` unless named. Rewrite the module docstring (`:1-6`): it is the Pokémon rules API now, not a Codex packet module. The module must not import `random` (`tests/test_pokemon_rng.py`'s guard reads it).

a. `refusal_reason(game, player_id, action: dict) -> str | None`. `action` is the payload form `legal_pokemon_actions` already uses (`{"action_type": "PKM_ATTACK", "attack_index": 1, "targets": []}`, `{"action_type": "PKM_EVOLVE", "card_id": ..., "target_id": ...}`, and so on). It returns None when the move is legal and a reason otherwise. It reads the state and changes nothing. It does not check whose turn it is: the server refuses an off-turn move at `pkm.py:91-93`, the turn manager asks only the active player, and the bot tests build positions with no active player (`tests/test_pokemon_strategy_iteration.py:21-28`). Per action type:
   - `PKM_ATTACK`: not `is_first_players_first_turn`; the seat has an Active; it is not Asleep or Paralyzed (`pokemon_status.can_attack`; Confused may attack); `attack_index` names one of its attacks; the attached Energy pays that attack's cost (`PokemonEnergySystem.can_pay_cost`, as `get_available_attacks` does).
   - `PKM_RETREAT`: not retreated this turn; an Active that `can_retreat` allows; `bench_pokemon_id` is in the seat's own Bench zone; the retreat cost is payable. The target is checked before the cost.
   - `PKM_USE_ABILITY`: the Pokémon is the seat's, in play; it has an Ability with an `effect_fn`; `ability_used_this_turn` is not set.
   - `PKM_EVOLVE`: the card is in the seat's own hand and evolves from something; the target is the seat's own Pokémon in play; then `turn_manager.can_evolve` (step 4c) and its reason.
   - `PKM_PLAY_BASIC`: a Basic Pokémon in the seat's own hand; the Bench holds fewer than 5.
   - `PKM_ATTACH_ENERGY`: no Energy attached this turn; an Energy card in the seat's own hand; the target is the seat's own Pokémon in play.
   - `PKM_PLAY_ITEM`, `PKM_PLAY_SUPPORTER`, `PKM_PLAY_STADIUM`: the card is in the seat's own hand and its type matches the action (an Item or a Tool for `PKM_PLAY_ITEM`, as `_play_trainer` routes them); a Tool needs a Pokémon of the seat's without a Tool (`:294-298`); a Supporter needs none played this turn and not `is_first_players_first_turn`; a Stadium needs none played this turn; then the card's `play_condition`, if it has one (step 3d).
   - `PKM_END_TURN`: always None.
   - Any other type: a reason.
   Reasons are short sentences a player understands, true, with no ids and no `PKM_` names. Suggested: "Growlithe needs more Energy for Flare.", "Squirtle is Asleep.", "The player going first can't attack on turn 1.", "Wartortle evolves from Squirtle.", "Choose one of your Benched Pokémon.", "Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand.", "Ultra Ball needs 2 other cards in your hand.". The wording is yours; tests check the key word, not the sentence.

b. `legal_pokemon_actions` (`:171-370`) keeps its candidates, labels, tags, order and the entry shape (`id`, `type`, `payload`, `label`, `tags`); the recorder (`tests/server/snapshot_recorder.py:296-323`), the referee, the puzzle loader and `visible_pokemon_packet` read it. It keeps a candidate only when `refusal_reason` returns None, and numbers ids over the kept list as `add` does now (`:181-182`). What the list newly leaves out: an Asleep or Paralyzed Active's attacks, and an Item whose `play_condition` refuses. `validate_pokemon_action` (`:446-462`) stays.

c. `apply_pokemon_action(game, player_id, action: dict) -> tuple[bool, str, list[Event]]`, synchronous:
   - If `refusal_reason` gives a reason, return `(False, reason, [])` and change nothing.
   - `PKM_END_TURN`: return `(True, "", [])`. Ending the turn is the caller's (the turn manager's loop, the referee's `end_turn`).
   - `PKM_ATTACK`: `game.combat_manager.declare_attack(active_id, attack_index, action.get("targets") or [])`, as `_execute_attack` does at `:310-318`. The caller ends the turn after an accepted attack.
   - Every other type: the turn manager's executor (`_play_basic`, `evolve_pokemon`, `_attach_energy`, `_play_trainer` with `'item'`, `'supporter'` or `'stadium'`, `_retreat`, `_use_ability`).
   - After an accepted action other than `PKM_END_TURN`, append `turn_manager._check_pokemon_knockouts()`, as `_run_human_turn` does at `:289-290`.
   - An executor that returns no event after the gate passed is a mismatch between the gate and the executor: return `(False, "The game did not take the move", [])`. The property test (Proofs, item 3) shows it never happens for a listed action.
   - Accepted: `(True, "", events)`.

d. **Rare Candy's pair rule** (`sv_starter.py`). Move the pair search of `_rare_candy_effect` (`:337-375` and the matching test inside `:379-391`) into one function, `rare_candy_pairs(state, player_id) -> list[tuple[str, str]]` (Basic id, Stage 2 id), with its meaning unchanged: a Basic of the seat's in play with `turns_in_play >= 1` and not evolved this turn, and a Stage 2 in the seat's hand whose Stage 1, found as an object in `state.objects` by name, evolves from that Basic. `_rare_candy_effect` scores the pairs it returns as it does now. Then give two cards a play condition, a function `(state, player_id) -> str | None`, assigned on the definition as the Hearthstone cards assign `dynamic_cost` (`src/cards/hearthstone/classic.py:2969`); `CardDefinition` has no such field and `src/engine/types.py` is edited by no unit (§4.3). An attribute on the definition survives a fork, where a name table or an identity check would not.
   - `RARE_CANDY.play_condition`: a reason when `in_opening_turns()`, or when `rare_candy_pairs` is empty.
   - `ULTRA_BALL.play_condition`: a reason when the hand holds fewer than 2 cards besides this Ultra Ball (the effect needs 2 to discard after the card has left the hand, `:206-207`).
   The measured quirk (step 0): the pair rule needs a Stage 1 object somewhere in the game, and `evolve_pokemon` deletes the card it evolves with (`pokemon_turn.py:433-435`). In a served game the deck's Wartortles are objects in some zone, so a served game meets this only after every Wartortle has been used up (a guess). Do not change it; PKM-5's evolution stacks keep the lower cards. Report it.

e. Tests in `tests/test_pokemon_apply.py` (Proofs, item 3). Commit.

### Step 4. The executors' own faults (each with its regression test from step 1)

a. `_retreat` (`:593-666`): check that `bench_pokemon_id` is on the seat's own Bench before the cost is computed or paid (today the Energy is discarded at `:623-631` and the target checked at `:633-638`).
b. `_use_ability` (`:668-699`): return no event when `ability_used_this_turn` is set; set it after the effect runs. The engine now owns the flag (`pokemon.md` U4).
c. `can_evolve` (`:363-390`): the evolution card is in the hand of the target's controller (its zone is `HAND` and its id is in `hand_<controller>`), and the target is in the Active Spot or on the Bench. Keep its signature: the bot (`adapter.py:1072`, `lethal.py:91`) and the list call it.
d. Proof for this step: sets A and B (a test that now flips is named, step 5f); the Pokémon recording compared with step 2's. Expected (a guess): unchanged, since no recorded move retreats to a missing Pokémon, uses an Ability (no served Ability has code) or evolves from outside the hand. Commit.

### Step 5. Every caller onto `apply_pokemon_action`

a. **The human path.** In `PokemonTurnManager.__init__` (`:58-63`) define `self.human_action_result: tuple[bool, str] | None = None` as an instance attribute (the contract of `base.py:313-318`; DEP-3 does the same at `depths_turn.py:133`). In `_run_human_turn` (`:222-292`), replace the dispatch (`:235-290`) with one call of `apply_pokemon_action(self.state._game, player_id, action)` per action, then store `self.human_action_result = (ok, reason)` before asking again. `PKM_END_TURN` stores `(True, "")` and ends the loop. An accepted `PKM_ATTACK` ends the loop; a refused one asks again in the same turn. Delete `_execute_attack` (`:294-320`) once 5c to 5e have moved its last callers (proof 4).
b. **The contract's test.** In `tests/server/test_action_result.py:37-38`, the `ABSENT` case now meets a turn manager that reports. Add an `else:` that deletes `tm.human_action_result`, with a comment that the case models a turn manager that does not report. Every id of that file keeps its outcome.
c. **The bot, calls only.** In `src/ai/pokemon/adapter.py`, replace each direct call with `apply_pokemon_action(state._game, player_id, {...})` and keep its events: `:903-907` (and delete the flag set at `:907`: the engine sets it), `:984-985`, `:1028-1029`, `:1089-1090`, `:1132-1133`, `:1159-1160`, `:1532-1533`, `:1630-1631`, `:1681-1682`, `:1768-1772` (the `_execute_attack` call and the `combat_mgr.declare_attack` fallback both become the one call). In `src/ai/pokemon/lethal.py`, the same for `:145-148` and `:153-155`. Keep every method's signature: `tests/test_pokemon_strategy_iteration.py` calls `_do_play_supporter`, `_do_play_items` and `_do_play_basics` directly. The bot's choices change only where the gate refuses what it did (proof 7).
d. **The Codex referee.** In `apply_action_id`, replace the dispatch (`:310-347`) with `apply_pokemon_action(game, player_id, payload)`; keep `end_turn(referee)` after `PKM_END_TURN` and after an accepted attack, keep its validation and fallback (`:286-302`), and set `entry["engine_ok"]` (`:355`) to the answer's `ok`. `tests/test_pokemon_codex_playtest.py` stays green, its determinism test included.
e. **The puzzle loader.** `tests/ai/pokemon/puzzle_setup.py` `_dispatch` (`:516-547`) applies through `apply_pokemon_action` and raises `PuzzleError` with the reason when it refuses; `_end_turn` stays. Run `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/pokemon/test_puzzles.py` twice: `107 passed, 1 xfailed` (the xfail names PKM-4) as at the base. If a position's `avoid` action is no longer offered, give it `guarded:` naming your test (PUZ-schema check 7); if its `expect` stops matching, stop and report. `pokemon-rare-candy-blastoise` carries `after: [PKM-3]`; it should still pass, and you leave its `after` as it is.
f. A test your change flips in a file you do not own (a BRV test, any other) is not edited: name it in the report with its cause and the expectation it should hold (PLAN §4.2). A test in `tests/test_pokemon*.py` that flips because it builds a position the gate now refuses is yours to fix in its setup; name it.
g. Commit (one commit per caller is fine).

### Step 6. The server: one bot per seat, one turn line, the stray import

a. **One bot per seat.** In `PokemonModeAdapter.setup_game` (`pkm.py:42-71`), call `session.detach_ultra_from_engine_ai_sets()` first, then build one `PokemonAIAdapter` for each seat left in `session.game.turn_manager.ai_players` (which `session.add_player` fills through `mode_adapter.py:663-665`), at that seat's difficulty: `session.ai_profiles_by_player[seat]["difficulty"]`, else `session.ai_difficulty`, else `PokemonAIAdapter.DEFAULT_DIFFICULTY`, normalized as `:53-55` does. An Ultra seat is driven through the human handler and gets no heuristic bot. Hand the turn manager one object, defined in `pkm.py`, that holds the bots by seat and forwards every method the engine and the cards look up on `pokemon_ai_handler`, by the `player_id` each call carries: `take_turn` (`pokemon_turn.py:999`), `choose_setup_active` (`:882`), `choose_promote` (`pokemon_combat.py:414`, `sv_starter.py:32`), `choose_boss_target` (`sv_starter.py:48`), `choose_potion_target` (`:64`), `choose_nest_ball_target` (`:80`) and `make_choice` (`pending_choice_helpers.py:97-100`). Grep `pokemon_ai_handler` once more for any reader this list misses. Explicit methods, not `__getattr__`: a missing method should fail loudly. YGO-3 makes the same fix for Yu-Gi-Oh! this wave.
b. **One turn line per turn and seat.** `on_human_prompt` (`:73-83`) writes "Turn N - X's turn." only when `session._game_log` holds no `turn_start` entry with that turn and that player. The adapter is one instance for every session (`src/server/modes/__init__.py:36-41`), so keep nothing on it. Reporting alone does not fix this: `submit_human_action` inserts a reported move's lines at the log's length as of the submit (`base.py:332`, `:362-364`), so from the second move on the last entry at the next prompt is the previous move's line, not the turn line (read from the code, not run).
c. Delete the unused `FIRE_ENERGY` import at `tests/test_pokemon_deck_quality.py:71`.
d. Commit.

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`.

1. **Regression tests, engine and bot** (`tests/test_pokemon_legality.py`). At your head all pass. Then the base run, PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/pokemon_turn.py src/engine/pokemon_legal_actions.py src/ai/pokemon/adapter.py src/ai/pokemon/lethal.py src/cards/pokemon/sv_starter.py | git apply -R`, run the file, `git checkout -- <those files>`. Each test fails on its own assertion (none on an import or another exception), except the one marked as passing at the base. The cases, each its own test:
   - a 0-Energy Bite: the opponent's counters unchanged, the handler asked again in the same turn, the answer `(False, ...)` naming Energy;
   - the play note's 1-Energy Flare (Growlithe with one Fire Energy against Lapras, `attack_index` 1): Lapras keeps 0 counters, the answer names Energy; then Bite (`attack_index` 0) is accepted, lands and ends the turn;
   - an Asleep and a Paralyzed Active with its Energy (parametrized): no damage, no attack in `legal_pokemon_actions`;
   - the player going first attacks on game turn 1: no damage, the turn goes on (asked again);
   - retreat to a missing id and to the opponent's Benched Pokémon: the Energy count and the Active unchanged;
   - a test-local Basic with an Ability whose `effect_fn` counts its calls and returns no event: used twice, the effect runs once and `getattr(state, "ability_used_this_turn", False)` is True;
   - an evolution card from the seat's library and from the opponent's hand, and an evolution onto the opponent's Pokémon: nothing evolves;
   - Rare Candy with no Stage 2 in hand, and Rare Candy on game turn 2 with a pair: the card stays in hand and nothing evolves; with a pair on game turn 3 (put a Wartortle in the library, see 3d) it evolves the Squirtle into Blastoise ex (passes at the base too);
   - Ultra Ball with one other card in hand: it stays in hand, the hand unchanged;
   - the bot (`PokemonAIAdapter("ultra")`, `probe_bot_candy.py`'s position, game turn 2): after `_do_play_items` Rare Candy is still in its hand and Squirtle is Squirtle;
   - a Supporter on the first player's first turn: refused with a reason (fails at the base on the answer only).
2. **Regression tests, server** (`tests/test_pokemon_server.py`; reuse `new_match` and `wait_for_human_turn` from `tests/server/test_mode_loop.py`, as `tests/server/test_game_log.py:18` does). Base run as in item 1, with `src/server/modes/pkm.py` added to the reversed files:
   - a refused attack reaches the client: the human's Active with no Energy and `game_turn_count` set past 2, `session.handle_action(PKM_ATTACK)` returns `(False, reason)` naming Energy, the route `submit_action` answers `success=False` with that message, `_game_log` gains no `attack` line, the opponent's Active is undamaged, and the human is still the one asked, in the same turn (at the base: `(True, "Action accepted")`, the attack lands);
   - three accepted moves in one human turn leave exactly one `turn_start` entry for that turn and seat (4 at the base);
   - `start_bot_game` with bot1 easy and bot2 hard, `session.start_game()`, four turns with a spy on `PokemonAIAdapter.take_turn`: each seat's turns are played by the bot of its own difficulty (at the base both by "easy"). Seed `state.rng_seed` and the global `random`; remove the session from `session_manager` afterwards.
3. **The list and `apply` agree** (`tests/test_pokemon_apply.py`; a new API, so no base run). Drive 4 seeded referee games (`initialize_referee(p1_deck="svs:fire", p2_deck="svs:water", seed=s)` for s in 1 to 4, then `current_packet`, `choose_fallback_action`, `apply_action_id`; the first and last are coroutines, run with `asyncio.run`) for up to 40 decisions each. At every decision:
   - every listed action, applied with `apply_pokemon_action` on a `src.ai.core.fork.fork` copy, returns `ok` with at least one event (`PKM_END_TURN` excepted);
   - every candidate not listed is refused with a non-empty reason and leaves both seats' boards unchanged (zones in order, damage counters, attached Energy, status, the turn flags; the shared digest misses counters and Energy, `INTEGRATION.md:365`). Candidates: each card in either hand as `PKM_PLAY_BASIC`, `PKM_PLAY_ITEM`, `PKM_PLAY_SUPPORTER` and `PKM_PLAY_STADIUM`; each Energy and Pokémon card in either hand against each Pokémon in play on either side as `PKM_ATTACH_ENERGY` and `PKM_EVOLVE`; `PKM_RETREAT` to each Pokémon in play and to a missing id; `PKM_USE_ABILITY` for each Pokémon in play; `PKM_ATTACK` with `attack_index` 0 to 3. Build each candidate in the list's payload form (an attack carries `"targets": []`), so payload equality decides whether it is listed.
   Add unit tests of the two first-turn methods and of `refusal_reason`'s answer for each action type. Report the property test's time; keep it under 30 s on this machine (fewer decisions if not).
4. **Nothing deleted has a caller.** `git grep -n -e _execute_attack -e _is_first_player_first_turn HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints only the 4 lines of `src/ai/hearthstone_adapter.py` (`:219`, `:1660`, `:1691`, `:2101`, its own `_execute_attack` and `_execute_attacks`). At the base it also prints 9 Pokémon lines.
5. **One path into the rules.** `git grep -nE "(turn_mgr|turns|tm)\.(_play_trainer|_attach_energy|_retreat|_use_ability|_play_basic|evolve_pokemon|_execute_attack)\(|\.declare_attack\(" -- src/ai/pokemon scripts/play/pokemon_codex_match.py tests/ai/pokemon src/server/modes/pkm.py` prints nothing. At the base it prints 31 lines (`adapter.py` 11, `lethal.py` 2, the referee 9, the puzzle loader 9).
6. **One first-turn rule.** `git grep -nE "game_turn_count *(==|<=) *[12]|== *[a-z_.]*first_player_id|first_player_id *==" -- src/engine/pokemon_*.py src/cards/pokemon/sv_starter.py src/ai/pokemon scripts/play/pokemon_codex_match.py` prints only the two return lines of the methods of step 2. At the base it prints 12 lines.
7. **What the gate changes for the bot.** Over 20 seeded games (Fire against Water, `PokemonAIAdapter("hard")` on both seats, `state.rng_seed` and the global `random` seeded; each game takes under a second), count the bot's calls `apply_pokemon_action` refused, by action type and reason (a scratch wrapper, not committed). Report the table and both seats' win counts at the base and your head. This is a record, not a gate.
8. **Lint.** `ruff check --isolated --select F` over every Python file you edited prints `All checks passed!` (2 findings at the base, step 0).
9. **Pokémon tests, three runs.** Sets A and B of step 0, three times each at your head: green, with the base counts plus your new tests and minus nothing; no test varies between runs. `scripts/ci_quick.sh --base <wave-3 base> pokemon`: green, or failing only where the base fails. `tests/test_pokemon_rng.py`: 4 passed.
10. **Imports.** `python3 -c "import src.server.main"` exits 0. `python3 -m scripts.play.pokemon_codex_match --help` exits 0.
11. **The recording** (below).
12. **suite_diff** (PLAN §2.1) with the base files the coordinator hands you: the differences are your new ids (passed), `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` (passed → failed, on purpose), and any test you named in step 5f, each with its cause. No id deleted. Direct-run exit codes unchanged. Rerun every other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change, and the recording rule

- Every move that is legal today stays legal and does the same thing; card effects, prizes, KOs and promotion are untouched; the bot's scores and choices are untouched except where the gate refuses a move (proof 7).
- Live matches stay random (no seed on the server path). The answer contract in `base.py` is used as SRV-2 built it, not changed.
- The other nine client-state recordings and the Depths event log: this unit touches no other game's code, so they pass at your head.
- `tests/ai/pokemon/test_puzzles.py`: `107 passed, 1 xfailed`, as at the base.

`tests/fixtures/client_state/pokemon.json.gz` records one seeded human-against-bot Pokémon game (64 snapshots at the base). This unit changes it on purpose. Record after each of steps 2 to 6 with `python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.<step>.json`, record your head twice (the two files must be byte-identical), and compare each with the one before it (`load_fixture`, `first_difference`, then a whole-recording diff of your own; read every difference). Name each with its cause and its step. Expected, as guesses to check: step 2 none; step 4 none; step 3 where the recorder's human (who plays the first untried listed action, `snapshot_recorder.py:296-323`) loses an option the list now leaves out: the base recording shows the human playing Rare Candy on turn 3, so that turn may differ from there on; step 5 the log lines of a move are written after the engine answers (`base.py:362-364`), so the turn lines that followed each move move or go, and the bot's refused Rare Candy or Ultra Ball changes the game from that turn on; step 6 no "Turn N - Human's turn." beyond one per turn and seat. For each step whose recording differs, a counterfactual: reverse only that commit's source files (`git apply -R`), record again, and show it equals the previous step's recording; then restore the files. Do not commit a recording. List the recording id as changed on purpose; the wave's integration re-records it once on the merged head (PLAN §4.2).

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names; its code is `hd-bots` at `2851400b8`. Work in your own git worktree. Under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it needs `src`, `tests`, `scripts`, `docs` and `data`).
- **Precedence.** This brief wins over `PLAN.md` and the notes where they differ. Never edit `CLAUDE.md`.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it.
- **Git.** Commit each green step at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit or delete the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; the seeded games and recordings here take seconds. `scripts/ci_quick.sh` always with `--base <wave-3 base>`.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (PLAN §4.2's form). Show both runs.
- **Deleting a name.** First `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff.** The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base; the run's prompt names their folder. At your head run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`. Keep the XML out of the repository.
- **Public repository.** No key, token or absolute path of this machine in anything you commit. Name scratch files relative to the run's scratch folder.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test (items 1 and 2).
- `refusal_reason`'s reasons as written, one per check, and the signatures of `refusal_reason` and `apply_pokemon_action`.
- The list of methods the per-seat object forwards, and the grep that found them.
- The property test's decision count and time.
- Proof 7's table: the bot's refused calls by type and reason, and the win counts at the base and your head.
- Every recording difference, per step, with its cause and its counterfactual result; both snapshot counts.
- Every test id whose outcome changed and every test you edited, with the reason; any test in a file you do not own that your change flips (step 5f).
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: Rare Candy's pair rule needs a Stage 1 object in the game (PKM-5, with the evolution stacks); a Pokémon Tool sent as `PKM_PLAY_CARD` answers "Unknown card type for PKM_PLAY_CARD" (`pkm.py:126-127`; PKM-4, "Tools playable"); `_check_and_log_kos` (PKM-6).
