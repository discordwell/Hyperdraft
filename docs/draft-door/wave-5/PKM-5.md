# PKM-5: Pokémon evolutions keep their cards, the SV pool does what it prints, and every Pokémon event reaches the game's log

Wave 5. Needs PKM-4 (merged in wave 4: every choice through `src/engine/pokemon_choices.py`, the bot answering by kind, Rare Candy's pair from the card table). Runs beside PKM-6 (the log written from engine events). The two units' files are disjoint, and both build to one event contract, written below and in PKM-6's brief alike. Later units that build on this one: PKM-7 (W6, the board; it maps a person's request for a Stadium's use and draws the cards under a Pokémon), PKM-8 (W6, the port; its fork, redeal and `facts` read the stacks), PKM-10 (W8, the decks; it may add the Grass and Psychic lines this unit makes play as printed), PKM-11 (W9, the wiki; it registers this unit's card tests by `text_sha`). Plan: `docs/draft-door/PLAN.md` §4.7, Pokémon row PKM-5 (`PLAN.md:635`); §4.9 item 25 (`:865`); §4.10 item 27 (`:1024`). Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`; the code is the same on `hd-w5-plan`).

## Goal

The owner asked for the breaks a player meets to be fixed, and for normal mechanics: a card does what it prints. In the pool the Draft door deals (`src/cards/pokemon/sv_starter.py`, 41 definitions, the Fire and Water decks) ten attack texts, three Abilities, Judge, Artazon and Choice Belt have no code. The card is played, and its text does nothing. An evolution deletes the card it evolves with, so a knocked-out Stage 2 puts one card in the discard pile, not three, and Super Rod can never bring the Basic back. Pidgeot ex evolves from "Pidgeotto", which no pool holds. And the engine puts only part of what it does into `state.event_log`, the list the server's log reads (`ModeAdapter.log_line`, `src/server/modes/base.py:368-376`; `GameSession._drain_event_log`, `src/server/session.py:723-732`): a Basic benched from the hand, an evolution from the hand, an Energy attached, a retreat, a Prize taken and a bot's promotion never reach it, so PKM-6's log could not show them.

What a player or a caller sees. "Base" was measured at `ce560a848` by the brief writer's probes, `hd/w5/_plan/pkm/probe_cards_base.py`, `probe_research_empty.py`, `probe_event_log.py` and `probe_fire.py` in the run's scratch folder:

| Who | Base | After PKM-5 |
|---|---|---|
| A player whose Blastoise ex uses Twin Cannons with 3 Water attached | 560 to a Fire Active, and all 3 Energy stay | The same damage, then 2 Energy go to the discard pile |
| Charmander's Ember with 1 Fire attached | 30 damage, the Energy stays | 30 damage, the Energy is discarded |
| Arcanine's Heat Tackle | 120 damage, Arcanine takes none | 120 damage, then 30 to Arcanine (3 damage counters, no Weakness or Resistance) |
| Charizard ex's Burning Dark when its opponent has taken 4 Prizes | 180 | 180 + 4 × 30 = 300, before Weakness and Resistance |
| Lapras's Icy Wind | 30 damage, no status | 30 damage, and the opponent's Active is Asleep |
| Judge | The Supporter is spent; probe: hands 3 and 3 become 2 and 3 (only the Judge left) | Each player shuffles their hand into their deck and draws 4 |
| Professor's Research with 3 cards left in the deck | The player draws 3 and loses the game at once (`probe_research_empty.py`: `has_lost True`, game over): the pipeline's draw handler applies Magic's rule, `state.empty_library_draw_loses` (`types.py:1624`, true by default; `mode_adapter.py:162-163`) | The player draws 3 and the game goes on. A player loses for an empty deck only when they cannot draw at the start of their turn (`pokemon_turn.py:228-241`), as in the card game |
| A Squirtle evolved into Wartortle | The Wartortle card object is deleted: 3 objects become 2 | No card leaves the game: the Squirtle card stays under Wartortle |
| That Wartortle knocked out | The discard pile holds `['Wartortle']`, carrying 10 damage counters | It holds Wartortle and Squirtle, neither with damage counters |
| Super Rod after a Stage 2 was knocked out | Only the top card can come back | The Basic and the Stage 1 can come back too |
| Venusaur ex, Pikachu, Raichu, Lucario, Kirlia, Gardevoir ex, Artazon, Choice Belt (in no served deck) | Their attack texts and Trainer effects do nothing; Kirlia's and Gardevoir ex's Abilities are refused ("… can't be used.", `pokemon_legal_actions.py:270-271`) | Each does what it prints |
| Pidgeot ex | In the pool, evolving from a card no pool holds | Gone from the pool |
| `state.event_log` in 40 seeded bot games (20 at hard, 20 at ultra) | Returned by the turn but never logged: 610 Energy attachments, 157 evolutions and 190 Basics from the hand, 171 promotions, 81 retreats, 233 Prizes taken, 36 mulligans, 40 first-player events | Every event a turn returns is in the log exactly once |
| A person's opening, Ultra Ball's discards and search, Super Rod's picks | Answered with no event at all, so no log can say what happened | Each answer makes an event (the contract below) |
| The puzzle loader | Builds an evolution as one object with the lower cards gone; leaves Ultra Ball's two discards and Super Rod's picks open after the play | Builds the stack the engine builds; answers a several-card pick with the card's own pick and lists what follows |

The served cards' texts already fire in seeded self-play, so after this unit their effects fire too. Base counts over 100 games (seeds 1 to 50, hard and medium on both seats, `probe_fire.py`): Burning Dark 74, Ember 52, Heat Tackle 20, Icy Wind 155, Twin Cannons 105, Judge played 166.

What does not change: every move legal at the base stays legal and asks what it asked; the choices PKM-4 built keep their kinds, options and defaults; the legacy bot's code; the server and the client; Beyond Ravnica's cards and helpers (ask 6); live matches stay random.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §1.3 (decision kinds); §3.1, the Pokémon row (`PLAN.md:319`: "cards spent with no effect (Rare Candy, Ultra Ball, Judge) → PKM-3, PKM-5", "card text not applied (Twin Cannons, Heat Tackle, Icy Wind) → PKM-5"); §3.5 items 1-3 (`:370-382`, how a card's behavior test is registered, which waits for the Pokémon wiki); §3.6 (normal mechanics); §4.2 (`:416-430`): "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"; §4.7 Pokémon rows PKM-5 to PKM-11 (`:635-641`); §4.9 item 25; §4.10 item 27; §4.12 items 2 and 23 to 26 (`:1172`, `:1193-1196`).
- `docs/draft-door/games/pokemon.md`: §1 items 7 and 8 (`:29-34`); §2 (`:41-119`, how each card should play: Twin Cannons, Burning Dark, Prize math); §6 breaks 5, 8, 9 and 10 (`:473-488`); §7 U7 and U9 (`:567-588`).
- `docs/draft-door/games/pokemon.play.md`: breaks 8, 9 and 11 (`:103-136`; break 11's third bullet: knocked-out Pokémon in the discard view keep their damage badges).
- Reports: `wave-4/reports/PKM-4.md` whole, above all "The data shape as built" (`:73-111`) and "Breaks for others" (`:232-240`); `wave-4/reports/INTEGRATION.md`, "### Pokémon" (`:227-232`) and the pokemon row of "The recordings" (`:335`); `wave-3/reports/PKM-3.md`, "The API" (`:55-121`); `wave-2/reports/PUZ-pkm.md`, "Breaks met" and "Choices the brief left open" (`:195-207`); `wave-2/PUZ-schema.md` (`guarded`). PKM-6's brief (`wave-5/PKM-6.md`), "The event contract", which is this brief's.
- The code at `ce560a848`: `src/engine/pokemon_turn.py` whole (1,052 lines); `src/engine/pokemon_combat.py:89-501`; `src/engine/pokemon_legal_actions.py:187-507`; `src/engine/pokemon_choices.py` whole; `src/engine/pokemon_energy.py:37-208`; `src/engine/pokemon_status.py:27-196`; `src/cards/pokemon/sv_starter.py` whole; `src/cards/pokemon/_tool_helpers.py:35-138`; `src/engine/game.py:3003-3055` (`make_trainer_stadium`, `make_pokemon_tool`); `src/engine/pipeline/core.py:40-80` (`emit` appends every processed event to `state.event_log`); `tests/ai/pokemon/puzzle_setup.py` whole; `tests/test_pokemon_rng.py:1-130` (`play_transcript`); `src/ai/pokemon/adapter.py:169-198` (`make_choice`); `scripts/play/pokemon_codex_match.py:230-261` (`answer_open_choices`).

## Files you own

From the plan's row:

- `src/engine/pokemon_turn.py`
- `src/cards/pokemon/sv_starter.py`
- `tests/cards/pokemon/` (new folder)
- `tests/ai/pokemon/puzzle_setup.py`

Beyond the row, each needed by the row's own change. None is a file of another wave-5 unit (checked against the planner's table, `hd/w5/_plan/files.py`, with these added):

- `src/engine/pokemon_combat.py`: a knockout discards the whole stack (U7's proof); attack effects before and after damage; Choice Belt's bonus; the Prizes and the bot's promotion reach the log.
- New `src/engine/pokemon_stack.py`: the one place a card goes on top of a Pokémon and a stack leaves play (step 3). A leaf module (it imports only `src/engine/types.py`), so the turn manager, the combat manager, the Rare Candy card and the puzzle loader can all import it without a cycle.
- `src/engine/pokemon_legal_actions.py`: an Ability's condition and "as often as you like" (`_ability_refusal`, `:262-274`), a Stadium's use (a new move), the lethal tag with the attack's bonus (`:448-462`).
- `src/engine/pokemon_choices.py`: four new kinds in `PokemonChoice` (`:27-41`), nothing else.
- `tests/ai/pokemon/test_puzzles.py` (new loader tests) and `tests/ai/pokemon/puzzles.yaml` (only if a position stops passing, PLAN §4.2 "Puzzle files move with the change").
- New `tests/test_pokemon_event_log.py` and `tests/test_pokemon_stacks.py`.
- Existing Pokémon tests, only to correct an expectation your change flips, each named in the report: `tests/test_pokemon.py`, `test_pokemon_apply.py`, `test_pokemon_legality.py`, `test_pokemon_choices.py`, `test_pokemon_choice_api.py`, `test_pokemon_choices_server.py`, `test_pokemon_rng.py`, `test_pokemon_codex_playtest.py`, `test_pokemon_ai.py`, `test_pokemon_strategy_integration.py`, `test_pokemon_strategy_iteration.py`, `test_pokemon_deck_quality.py`, `test_pokemon_gatherer.py`. Never `tests/test_pokemon_server.py` or `tests/test_pokemon_log.py` (PKM-6's).
- Your report: `docs/draft-door/wave-5/reports/PKM-5.md`.

## Scope against the plan's row

- **Added: every Pokémon event reaches `state.event_log` once (step 2).** The row's PKM-6 says an event the engine does not emit goes to its report, because `pokemon_turn.py` is this unit's. The probe shows that eight kinds never reach the log, among them the Energy attachment PKM-6's proof names. No later Pokémon row names these engine files, so the emission is done here, in the files this unit already holds, and PKM-6 writes the lines for it. The contract below is the hand-off; both briefs carry it unchanged.
- **Added: the events of three answers and the opening (step 2).** Ultra Ball's discards, its search, Super Rod's picks and the opening are answered with no event, so no log line can say what happened (§4.12 item 23, PKM-6's row). Their resolve functions are in this unit's files.
- **Added: a card that draws past the deck does not lose the game (step 5).** Found while writing this brief: Professor's Research, served in both decks, ends the game for the player who plays it with fewer than 7 cards left. Judge (step 5) and Refinement (step 8) draw the same way. The fix is one line in `pokemon_turn.py`.
- **Added: a card that leaves play for the discard pile carries no damage counters (step 3).** The play note's break 11 (the damage badges in the discard view); the same lines move the stack.
- **Decided: Pidgeot ex is dropped, not fixed (step 8).** The row says "fixed or dropped". It is in no deck, and the Stage 1 it names exists in no pool and in no file of the repository, so fixing it means writing a Stage 1 from no source here. PKM-10, which builds the decks, may bring a Pidgeot line back from a printed card.
- **Decided: the card tests are plain pytest tests now, registered later.** §3.5 registers a behavior test by the `text_sha` of the text as the built wiki prints it. The Pokémon wiki (`src/wiki/pokemon.py`) is PKM-11's, so that text does not exist yet. Each test here names its card and quotes the sentence it proves in its docstring, and PKM-11 adds `card_test` and `covers`.
- **Not here: a person's request for Artazon's use.** The move is built in the engine (step 8). The server's request mapping is in `src/server/modes/pkm.py`, which is PKM-6's this wave; Artazon is in no deck, so no person meets it before PKM-10. It goes to the report for PKM-7.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **Size.** The unit stays whole, its steps in order; step 8 (the cards no deck serves) is last, and the report names any step left.
- **Pidgeot ex** is dropped as written. PKM-10 may add any printed line it measures as stronger.

## Do not touch

- `src/server/**`: `modes/pkm.py` and the new `modes/pkm_log.py` are PKM-6's; `modes/base.py`, `models.py` and the routes are SRV-3's; `session.py` is MTG-9's.
- `src/engine/game.py` (MTG-9), `src/engine/types.py` (no unit: no new `EventType`, no new field), `src/engine/pending_choice_helpers.py`, `src/engine/pipeline/**`.
- `src/engine/pokemon_energy.py` and `src/engine/pokemon_status.py`: read them, call them, never edit them. `attach_energy`, `discard_energy` and `apply_status` return their events unemitted, and the callers this unit owns emit them; `run_checkup` emits its own.
- `src/ai/**`, above all the legacy bot (`src/ai/pokemon/*`, `src/ai/pokemon_adapter.py`): PKM-8 and PKM-9.
- `scripts/play/pokemon_codex_match.py`: it needs no edit (its `open_owed_promotion` call keeps working, step 2).
- Beyond Ravnica (ask 6): `src/cards/pokemon/beyond/**`, `src/cards/pokemon/_helpers.py`, `src/cards/pokemon/_tool_helpers.py`, `scripts/beyond/**`, `tests/test_beyond_ravnica*.py`, `tests/test_brv_*.py`. A BRV test your change flips is reported, not edited.
- `frontend/**`, `prompts/**`, `tests/server/**`, every fixture under `tests/fixtures/` (never commit a recording), `CLAUDE.md`.

## The event contract (shared with PKM-6)

What the Pokémon engine puts into `state.event_log` once this unit is merged. PKM-6 writes one template per row; this unit makes the "After PKM-5" column true. A change to a payload is reported, never made silently: PKM-6 builds to these keys in parallel.

| Event | Payload keys | Made by (at `ce560a848`) | In the log at the base | After PKM-5 |
|---|---|---|---|---|
| `TURN_START`, `TURN_END` | `player`, `turn_number` | `_emit_turn_start`, `_emit_turn_end` (`pokemon_turn.py:952-980`) | yes | yes |
| `PKM_SETUP` | `first_player`, `second_player` | `setup_game` (`pokemon_turn.py:136-142`) | no | yes, before `GAME_START` |
| `PKM_MULLIGAN` | `player`, `mulligan_number` | `_check_mulligan` (`:816-819`) | no | yes |
| `PKM_PROMOTE_ACTIVE` | `player`, `pokemon_id`, `reason: "opening"` | new: the opening (step 2) | — | one per seat |
| `PKM_PLAY_BASIC` | `player`, `pokemon_id`, `pokemon_name`, `reason: "opening"` | new: the opening (step 2) | — | one per benched Basic |
| `PKM_PLAY_BASIC` | `player`, `pokemon_id`, `pokemon_name` | `_play_basic` (`:338-346`); Nest Ball (`sv_starter.py:133-136`); Artazon (new) | Nest Ball's yes; from the hand no | yes |
| `PKM_EVOLVE` | `pokemon_id`, `from_name`, `to_name`, `player`, and `via: "Rare Candy"` for Rare Candy | `evolve_pokemon` (`:436-445`); Rare Candy (`sv_starter.py:384-394`) | Rare Candy's yes; from the hand no | yes |
| `PKM_ATTACH_ENERGY` | `player`, `energy_id`, `target_id`, `energy_type` | `PokemonEnergySystem.attach_energy` (`pokemon_energy.py:72-81`), through `_attach_energy` (`pokemon_turn.py:447-451`); Psychic Embrace (new, from the discard pile) | no | yes |
| `PKM_PLAY_ITEM`, `PKM_PLAY_SUPPORTER`, `PKM_PLAY_STADIUM` | `player`, `card_id`, `card_name` | `_play_trainer` (`:486-498`) | yes | yes |
| `PKM_ATTACH_TOOL` | `tool_id`, `holder_id`, `holder_controller`, `source` | `attach_tool` (`_tool_helpers.py:83-93`) | yes | yes |
| `PKM_DETACH_TOOL` | `tool_id`, `former_holder_id`, `reason` | `handle_knockout` (`pokemon_combat.py:356-367`) | yes | yes |
| `PKM_RETREAT` | `player`, `retreated_id`, `promoted_id` | `_retreat` (`pokemon_turn.py:654-662`) | no | yes |
| `PKM_DISCARD_ENERGY` | `pokemon_id`, `energy_id` (one per card) | `discard_energy` (`pokemon_energy.py:199-206`), for a retreat's cost and an attack's discard | no | yes |
| `PKM_SWITCH` | `player` (the seat whose Active changes), `old_active`, `new_active` | Switch, Boss's Orders (`sv_starter.py:416-420`, `:499-503`) | yes | yes |
| `PKM_PROMOTE_ACTIVE` | `player`, `pokemon_id`, `reason: "knockout"`; with no Pokémon to promote only `player`, `reason` | `_place_promoted` (`pokemon_combat.py:427-434`), `_promote` (`:411`) | a person's answer yes; a bot's, or one with a single Benched Pokémon, no | yes |
| `PKM_USE_ABILITY` | `player`, `pokemon_id`, `ability_name`; a Stadium's use: `player`, `stadium_id`, `ability_name` | `_use_ability` (`pokemon_turn.py:679-690`); a Stadium's use (new) | yes | yes |
| `PKM_ATTACK_DECLARE` | `attacker_id`, `attack_name`, `attack_index`, `targets` | `declare_attack` (`pokemon_combat.py:122-139`) | yes | yes |
| `PKM_COIN_FLIP` | `result`, `reason`, `pokemon_id` | Confusion (`:105-113`); Thunder Shock (new, `reason: "Thunder Shock"`) | yes | yes |
| `PKM_PLACE_DAMAGE_COUNTERS` | `pokemon_id`, `count`, `total_counters` | `place_damage_counters` (`:220-242`); Heat Tackle, Aura Sphere, Psychic Embrace (new) | yes | yes |
| `PKM_HEAL` | `pokemon_id`, and `hp_healed` (`heal`, `:255-265`) or `amount` (Potion, `sv_starter.py:578-581`; Giant Bloom, new) | as named | yes | yes |
| `PKM_APPLY_STATUS` | `pokemon_id`, `condition` | `apply_status` (`pokemon_status.py:56-63`): Icy Wind, Thunder Shock (new) | none in served play | yes |
| `PKM_CHECKUP_POISON`, `PKM_CHECKUP_BURN` | `pokemon_id`, `counters`, `total_counters` | `run_checkup` (`pokemon_status.py:119-149`) | yes | yes |
| `PKM_CHECKUP_SLEEP` | `pokemon_id`, `flip_result` | `run_checkup` (`:162-177`) | yes | yes |
| `PKM_CHECKUP_PARALYSIS` | `pokemon_id` (every checkup while Paralyzed; not whether it was cured) | `run_checkup` (`:179-196`) | yes | yes |
| `PKM_KNOCKOUT` | `pokemon_id`, `owner`, `prize_count`, `was_active` | `handle_knockout` (`pokemon_combat.py:316-328`) | yes | yes |
| `PKM_TAKE_PRIZE` | `player` (the taker), `card_id` (hidden: never shown), `prizes_remaining` (one per Prize card) | `_take_prizes` (`:492-499`) | no | yes |
| `PKM_PRIZE_TAX` | `player`, `absorbed`, `remaining_tax` | `_take_prizes` (`:462-469`), Beyond Ravnica only | no | yes |
| `PKM_REVEAL` | `player`, `result`, and per result: `professors_research_partial_draw` (`requested`, `available`), `ultra_ball_no_basic_in_deck`, `rare_candy_no_target` | Professor's Research, Ultra Ball, Rare Candy (`sv_starter.py:74-82`, `:223-226`, `:335-338`) | yes | yes |
| `PKM_REVEAL` | `player`, `result: "ultra_ball_discard"`, `card_ids` (the two discards, public) | new: Ultra Ball's discard answer | — | yes |
| `PKM_REVEAL` | `player`, `result: "ultra_ball_search"`, no card (the card is hidden) | new: Ultra Ball's search answer when a Pokémon is found | — | yes |
| `PKM_REVEAL` | `player`, `result: "super_rod"`, `card_ids` (from the public discard pile) | new: Super Rod's answer when it returns at least one card | — | yes |
| `DRAW` | `player`, `count`, and what the pipeline adds | the turn's draw, Professor's Research, Judge (new) | yes | yes |
| `GAME_START` | `players` | `setup_game` (`:144-151`) | yes | yes |

Left out, and why: `PLAYER_LOSES` from a deck-out (`pokemon_turn.py:234-241`) stays returned only, since the pipeline has a handler for it (`pipeline/handlers/__init__.py:115`) and the end screen names the cause; the checkup's Burn flip and its status removals (`pokemon_status.py:151-160`, `:193-195`) stay unlogged, since that file is not this unit's and no served card burns or paralyzes. `PKM_REMOVE_STATUS` from an evolution or a retreat stays unlogged.

## The data shape

Name these before code.

**A stack** (`src/engine/pokemon_stack.py`). The Pokémon in play keeps its object id through every evolution: its damage counters, Energy, Tool and the id every caller holds (the bot's plan, the client, a choice's options) stay. The evolution card's object takes the place beneath.

```python
def put_on_top(state, pokemon, card, *, stages: int) -> None
    # `card` (an evolution card, taken out of its zone list: the hand) goes on top of `pokemon`. `pokemon` takes the card's name,
    # definition and characteristics (deep-copied, as evolve_pokemon does at pokemon_turn.py:403-407);
    # `card`'s object takes the covered card's name, definition and characteristics and goes beneath:
    # in no zone list, zone BATTLEFIELD (as attached Energy and a Tool are), linked from
    # pokemon.state.evolved_from_id (types.py:1057, "Previous stage object ID"), its own
    # evolved_from_id the next card down. stages is 1 for an evolution, 2 for Rare Candy
    # (evolution_stage_num += stages). Re-registers the Pokémon's interceptors from its new definition
    # (today only evolve_pokemon does, pokemon_turn.py:422-434; Rare Candy does not).
def cards_beneath(state, pokemon) -> list   # top down: a Stage 2's Stage 1, then its Basic
def leave_play_for_discard(state, pokemon) -> list[str]
    # The Pokémon and every card beneath it go to the owner's discard pile, the Pokémon's card first,
    # then the cards beneath top down. Each card loses its play state: damage counters, status,
    # Energy list, Tool, stack link, turns in play, stage count. Returns the ids moved.
```

Why the swap, and what lost: the faithful model (the evolution card's object becomes the Pokémon in play) changes the in-play id at every evolution. The legacy bot plans a turn with ids (it evolves, then attaches to the same id), the client keys its highlights and floaters on ids, and a Tool and its holder point at each other by id. Swapping the two objects' faces keeps every id that anything holds and still keeps every card in the game. `rare_candy_pairs` (`sv_starter.py:235-293`) needs no change: it reads the Stage 1 from the card table (PKM-4).

**An attack's effects** (`declare_attack`, `pokemon_combat.py:89-177`). Two optional keys of an attack dict beside `discard_cost`, which `declare_attack` already reads (`:163-171`):

- `damage_bonus(attacker, defender, state) -> int`: added to the attack's damage before Weakness and Resistance (Burning Dark).
- `after_damage(attacker, defender_id, state) -> list[Event]`: runs after the damage and the `discard_cost`, before the knockout check; returns events it did not emit (Heat Tackle, Icy Wind, Giant Bloom, Thunder Shock, Thunderbolt, Aura Sphere).

`calculate_damage(attacker_id, defender_id, base_damage, attack=None)` (`:179-205`) adds the attack's `damage_bonus` and the attacker's Tool's bonus (Choice Belt: a `damage_bonus` attribute on the Tool's card definition, set as `ULTRA_BALL.play_condition` is at `sv_starter.py:978`) before Weakness and Resistance. The existing `effect_fn` (before damage, `:147-154`) stays as it is for Beyond Ravnica.

**An Ability's rules**, keys of the `ability` dict beside `effect_fn`: `once_per_turn` (default true) and `condition(pokemon, state) -> str | None`, a refusal reason or none. `_ability_refusal` (`pokemon_legal_actions.py:262-274`) reads both; `_use_ability` (`pokemon_turn.py:664-699`) sets `ability_used_this_turn` only when `once_per_turn`.

**A Stadium's use.** A Stadium whose card definition has an `ability` (the declared field, `types.py:1370`, with `ability_type: "Stadium"`; `serialize_card` already sends `ability_name` and `ability_text`) can be used once during each player's turn by that player: a new move `{"action_type": "PKM_USE_STADIUM"}`, listed by `legal_pokemon_actions`, refused by `refusal_reason`, made by `apply_pokemon_action`, its event `PKM_USE_ABILITY` with `stadium_id`. The per-player flag is set on the `Player` object and cleared in `_reset_turn_flags` (`pokemon_turn.py:757-774`), as `ability_used_this_turn` is on a Pokémon's state (`:669-671`).

**Four new choice kinds** in `PokemonChoice`: `AURA_SPHERE = "aura_sphere"`, `REFINEMENT = "refinement"`, `PSYCHIC_EMBRACE = "psychic_embrace"`, `ARTAZON = "artazon"`. The bot answers a kind with no chooser with the choice's default (`adapter.py:194-198`), so the bot needs no edit; `choice_kind` raises on a value missing from the enum, so every kind a card opens must be in it.

**Emit once.** An event is emitted once, where its change is made, and a function that emits an event does not also hand it to a caller that emits what it gets back. Today `place_damage_counters`, `heal`, `handle_knockout`, `run_checkup`, `_play_trainer`, `_use_ability` and `declare_attack` emit their own events; `apply_status`, `discard_energy`, `attach_energy`, `_take_prizes`, `_play_basic`, `evolve_pokemon`, `_retreat` and every card function (a Trainer's `resolve`, an attack's `effect_fn`, an Ability's `effect_fn`, a choice's resolve) return theirs unemitted. Card code never emits: it returns events, and the engine function that runs it emits them (`_play_trainer` `:511-520`, `_use_ability` `:692-697`, `declare_attack` `:150-154`), as does `game.submit_choice` for a person's answer (`game.py:1475-1480`). A card effect that places damage counters or heals builds its event as Potion's resolve does (`sv_starter.py:571-581`) rather than calling `place_damage_counters` or `heal`.

## Change

Do the steps in this order and commit each green step on its own, so a changed bot game or a recording difference traces to one commit. Steps 2 to 7 are the served play; step 8 is the cards no deck serves. If time runs short, stop at a step boundary and report what is left.

### Step 0. Reproduce at the base (no commit)

1. Test sets, kept for later comparison. Measured by the brief writer at `ce560a848`, `PYTHONPATH=.`:
   - Set A: `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py tests/ai/pokemon` → `371 passed, 7 xfailed` (the 7 are `test_beyond_ravnica_full.py`'s stale size checks).
   - Set B: `python3 -m pytest -q -p no:cacheprovider tests/server/test_action_result.py tests/server/test_mode_loop.py tests/server/test_game_log.py tests/test_match_replay.py tests/test_mode_adapter_dead_llm.py tests/test_brv_gap_v3.py tests/test_brv_spice_v1.py tests/test_brv_spice_v2.py tests/test_beyond_ravnica.py tests/test_beyond_ravnica_depth.py tests/test_non_mtg_mode_health.py tests/test_phase4_routes.py` → `152 passed, 7 xfailed`.
   - `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/pokemon/test_puzzles.py` → `108 passed`.
   - `scripts/ci_quick.sh --base ce560a848 pokemon`: keep its last lines.
2. `ruff check --isolated --select F --output-format concise` over every Python file you will edit: keep the count.
3. `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.base.json`. It must equal `load_fixture("pokemon")` (116 snapshots, seed 20261212).
4. Copy the brief writer's probes from `hd/w5/_plan/pkm/` into your scratch folder (never import them) and run each from your worktree with `PYTHONHASHSEED=0 PYTHONPATH=.`. Their output at `ce560a848`:
   - `probe_cards_base.py`: Twin Cannons with 3 Water against Arcanine → `(True, '', 3, 0, 56, [])` (3 Energy left, 56 counters on the target); Ember with 1 Fire → 1 Energy left; Heat Tackle → 0 counters on Arcanine; Burning Dark with the opponent at 2 Prizes left → 18 counters; Icy Wind against Venusaur ex → status `[]`; Squirtle evolved into Wartortle → objects `3 -> 2`, the Wartortle card object gone; that Wartortle knocked out → discard `['Wartortle']` with 10 damage counters; Judge → hands `(3, 3) -> (2, 3)`; Artazon and Choice Belt have no `resolve` and no `setup_interceptors`; Pidgeot ex evolves from `Pidgeotto`, which is not in `SV_STARTER_CARDS`; Kirlia, Gardevoir ex and Pidgeot ex have Abilities with no `effect_fn`; ten attacks have text and no code.
   - `probe_research_empty.py`: `empty_library_draw_loses: True`, then `played: True | hand 3 | has_lost True | game over: True`.
   - `probe_event_log.py` (40 games): the kinds returned and never logged, with the counts in the Goal's table.
   - `probe_fire.py 50` (100 games): the base fire counts in the Goal.
5. The puzzle loader: build `pokemon-free-ko` (`tests/ai/pokemon/puzzles.yaml`) and count its Charmeleon line's objects: one object, the Charmander card gone (`puzzle_setup.py:188-200`). Play Ultra Ball for a seat in any position that holds one: the discard choice is left open after the play (PKM-4's report, "Breaks for others").

### Step 1. Tests first

Write the regression tests of Proofs 1 to 4 and run them at the base. Drive entry points the base has: `apply_pokemon_action`, `legal_pokemon_actions`, `refusal_reason`, `PokemonTurnManager.setup_game` and `run_turn`, `combat_manager.check_knockouts`, `game.submit_choice`, `tests.test_pokemon_rng.play_transcript`, and the puzzle loader's `build`, `legal_now`, `apply_now`. Read a choice's kind as `choice.callback_data.get("pkm_choice")`, a string, and import no name the base lacks (`pokemon_stack`, a new `PokemonChoice` member): each test must fail at the base on its own assertion. Give both seats Prizes (`prizes_remaining = 6`). Commit each test with the step that makes it pass.

### Step 2. Every Pokémon event reaches the log once (no game changes)

1. Emit, where the change is made, each event that is returned today and never logged (through `self.pipeline.emit`, guarded by `if self.pipeline` as the turn manager's other emits are, `:149-150`):
   - `pokemon_turn.py`: `setup_game`'s `PKM_SETUP` (before `GAME_START`); `_check_mulligan`'s `PKM_MULLIGAN`; `_play_basic`'s `PKM_PLAY_BASIC`; `evolve_pokemon`'s `PKM_EVOLVE`; `_attach_energy`, the event `attach_energy` returns; `_retreat`'s `PKM_RETREAT` and the `PKM_DISCARD_ENERGY` of its cost (`discard_energy`'s return at `:634` is dropped today: return it too).
   - `pokemon_combat.py`: `declare_attack`'s `discard_cost` events (`:170-171`); `_take_prizes`' `PKM_PRIZE_TAX` and `PKM_TAKE_PRIZE`; in `handle_knockout`, the events `_promote` returns (a bot's promotion, or one with a single Benched Pokémon, resolves at once and is returned, `:387-388`).
   - The owed promotion: split `open_owed_promotion` (`:437-441`) into an inner function that opens the next owed promotion and returns its events, which `_place_promoted` calls (it runs inside a choice's answer, whose events the answerer emits), and the public `open_owed_promotion`, which calls it and emits what it returns. The turn manager (`_await_human_choices`, `:296-297`) and the Codex referee (`pokemon_codex_match.py:242`) call the public one and need no edit.
2. The opening's events. `_place_opening` (`pokemon_turn.py:901-917`) emits and returns, per seat, `PKM_PROMOTE_ACTIVE` with `reason: "opening"` for the Active and `PKM_PLAY_BASIC` with `reason: "opening"` for each benched Basic; `setup_game` adds them to its events after every seat has chosen (`:123-124`), so neither seat's opening is in the log before both are placed.
3. The three answers with no event (`sv_starter.py`): `_ultra_ball_discard` (`:186-216`) returns, with the search choice's events, `PKM_REVEAL {player, result: "ultra_ball_discard", card_ids}`; `_ultra_ball_search` (`:219-232`), when it moves a Pokémon, returns `PKM_REVEAL {player, result: "ultra_ball_search"}` with no card; `_super_rod_resolve` (`:558-568`), when it returns at least one card, returns `PKM_REVEAL {player, result: "super_rod", card_ids}`. Keep both whiff markers as they are (`tests/test_brv_spice_v2.py:620-643`, `:711-743` read them).
4. **Parity** (Proofs 3): in a fresh process with `PYTHONHASHSEED=0`, `play_transcript(seed, 0)` for seeds 1 to 20 ("ultra" on both seats), and a scratch copy of it with "hard" on both seats, at the base and after this step. With the step's new events (the opening's, the three `PKM_REVEAL` results) left out of both, the 40 transcripts are identical. Emitting changes no game: no interceptor in `src` filters on the emitted kinds (`git grep -n -E "EventType\.PKM_(ATTACH_ENERGY|EVOLVE|PLAY_BASIC|RETREAT|PROMOTE_ACTIVE|TAKE_PRIZE|MULLIGAN|SETUP|DISCARD_ENERGY|PRIZE_TAX)" -- src` prints only the lines that build them), and the pipeline has no handler for a `PKM_*` kind. Commit.

### Step 3. Evolutions keep their cards

1. Write `src/engine/pokemon_stack.py` as "The data shape" says.
2. `evolve_pokemon` (`pokemon_turn.py:377-445`) calls `put_on_top(..., stages=1)` in place of the hand removal (`:392-397`), the face change (`:399-407`), the stage count and link (`:410-411`), the deletion (`:418-420`) and the re-registration (`:422-434`): no object is deleted. `evolved_this_turn` (`:412`) and the status removal (`:414-416`) stay. `_rare_candy_resolve` (`sv_starter.py:364-394`) calls `put_on_top(..., stages=2)` in place of `:368-382`, keeping its flags and status clear. The `PKM_EVOLVE` payloads stay as they are.
3. `handle_knockout` (`pokemon_combat.py:296-390`) moves the Pokémon to the discard pile with `leave_play_for_discard` (in place of `:369-375`); Energy and the Tool go as they do now.
4. The puzzle loader (PLAN §4.2, "Puzzle files move with the change"; §4.9 item 25): `_deal_seat` (`puzzle_setup.py:188-200`) builds each evolution with `put_on_top`, from the upper cards created in the hand, so the loader cannot drift from the engine again; the seat keeps its whole deck in the game (`consumed`, `:187`, `:199`, `:241`, goes); `_check_invariants` (`:326-371`) counts a card beneath a Pokémon in play, reached through `evolved_from_id`, as placed, and expects each seat to own its whole deck (`:356-358`); the docstring at `:14-20` says how an evolution is built now. `_evolution_steps` (`:119-134`) stays.
5. **Parity record** (not a gate): list each of the 40 seeds whose transcript changes and its first differing turn; it must follow a knockout of an evolved Pokémon (the discard pile grows) or a Super Rod (its default reads the discard pile). Commit.

### Step 4. The served attacks

1. `declare_attack`: the damage is `calculate_damage(attacker_id, defender_id, base_damage, attack=attack)`; after the damage and the `discard_cost`, the attack's `after_damage` runs and `declare_attack` emits its events; then the knockout check (`:173-175`).
2. `calculate_damage` as "The data shape" says. `legal_pokemon_actions`' lethal tag passes the attack (`pokemon_legal_actions.py:455`). The label's "for N" stays the printed damage (PKM-7 draws the damage after Weakness).
3. The cards (`sv_starter.py`):
   - Ember (`:617-618`): `discard_cost` of one Energy.
   - Twin Cannons (`:725-726`): `discard_cost` of two Energy. The engine picks which (`select_energy_for_cost`); every served deck runs one Energy type, so no player meets that choice.
   - Burning Dark (`:648-649`): `damage_bonus` of 30 for each Prize card the defending player has taken, that is 6 less that player's `prizes_remaining` (`_set_prize_cards` deals 6, `pokemon_turn.py:929`).
   - Heat Tackle (`:664-665`): `after_damage` puts 3 damage counters on Arcanine (no Weakness or Resistance on itself); if that knocks it out, the opponent takes its Prize in the same knockout check.
   - Icy Wind (`:740-741`): `after_damage` makes the defending Active Asleep through `apply_status` (it applies only to an Active, `pokemon_status.py:37-39`).
4. Commit.

### Step 5. A draw past the deck, then Judge

1. `PokemonTurnManager.__init__` (`pokemon_turn.py:72-87`) sets `state.empty_library_draw_loses = False`: a card's draw from a deck with too few cards draws what is there (the pipeline's draw handler then asks the mode adapter nothing that ends the game, `mode_adapter.py:151-163`), and the turn's own draw keeps its loss (`_run_draw_phase`, `:228-241`, sets `has_lost` itself and draws through no handler when the deck is empty). Commit this alone: it changes the seeded games in which a player drew past the deck (record which).
2. `JUDGE` (`sv_starter.py:1030-1034`) gets a `resolve`: each player shuffles their hand into their deck (as Iono does, `:448-478`, with `_get_rng(state)`), then a `DRAW` of 4 for each player, as Professor's Research draws (`:64-67`; the pipeline's draw handler moves the cards). Commit.

### Step 6. The puzzle loader answers a several-card pick (open item 2)

`_listed` (`puzzle_setup.py:416-436`) and `_apply` (`:527-538`): after a play on a fork, a several-card choice of the seat's (`choice_type == "pkm_select"`: Ultra Ball's two discards, Super Rod) is answered with the card's own pick (`pokemon_choices.default_answer`), as the Codex referee answers (`pokemon_codex_match.py:246-247`); then a single pick that follows (Ultra Ball's search) is listed once per option, as a target choice is today. The play's normalized action keeps its `targets` empty for the answered pick. Add `use_stadium` to `KINDS` (`:59-60`) and to `_normalize` (`:388-402`), so a listed Stadium use cannot raise "unknown Pokémon action type". Update the docstring at `:22-29`. Run `tests/ai/pokemon/test_puzzles.py -rxX` twice: `108 passed` plus your new loader tests. A position that stops passing gets `guarded:` naming your test where its avoided action is no longer offered; an `expect` that stops matching stops the step and goes to the report. Commit.

### Step 7. Measure the served cards (scratch, no commit)

Run your copy of `probe_fire.py 50` at your head and add the effect counts: Ember's and Twin Cannons' `PKM_DISCARD_ENERGY` from an attack, Burning Dark's damage above 180 before Weakness, Heat Tackle's counters on Arcanine, Icy Wind's `PKM_APPLY_STATUS`, and a Judge after which each hand holds 4 (or the deck's rest). Each must be above 0 over the 100 games. A count of 0 is reported with the `/card-fire-debug` walk (Pokémon), never hidden; the legacy bot is not edited here.

### Step 8. The cards no deck serves

Each in its own commit, each with its behavior test (Proofs 4):

1. Venusaur ex's Giant Bloom (`:789-790`): `after_damage` heals 30 from Venusaur ex (a `PKM_HEAL` with `amount`, built as Potion's).
2. Pikachu's Thunder Shock (`:808-809`): `after_damage` flips a coin from `_get_rng(state)` (`PKM_COIN_FLIP`, `reason: "Thunder Shock"`); heads makes the defending Active Paralyzed.
3. Raichu's Thunderbolt (`:823-824`): `after_damage` discards every Energy attached to Raichu.
4. Lucario's Aura Sphere (`:907-908`): `after_damage` opens an `AURA_SPHERE` choice for the attacker's seat over the opponent's Benched Pokémon, pick 1 (none on the Bench: nothing). Its resolve puts 3 damage counters on the chosen one (no Weakness or Resistance on the Bench). The default is the one 30 knocks out, else the one with the least HP left. A person answers after the attack; the knockout of that Benched Pokémon is found by the turn's knockout check after the checkup (`pokemon_turn.py:207-209`). Never call `check_knockouts` inside a resolve (it emits, and the answer's events are emitted again).
5. Kirlia's Refinement (`:858`): once per turn; `condition`: a card in the hand. Its effect opens a `REFINEMENT` choice over the hand, pick 1 (the decision to use the Ability is the "may"); the resolve discards the card and returns a `DRAW` of 2. The default is the card Ultra Ball's own pick would discard first: lift `keep_score` (`:163-176`, a closure over the hand and the board) into a module-level function of them and share it.
6. Gardevoir ex's Psychic Embrace (`:875`): `once_per_turn: False`; `condition`: a Basic Psychic Energy in the discard pile and a Psychic Pokémon in play. Its effect opens a `PSYCHIC_EMBRACE` choice over the seat's Psychic Pokémon, pick 1; the resolve attaches the first Psychic Energy of the discard pile to it (`PKM_ATTACH_ENERGY`, the same payload as from the hand; the turn's Energy attachment is not used up) and puts 2 damage counters on it. A Pokémon this knocks out goes in `apply_pokemon_action`'s knockout check (`pokemon_legal_actions.py:507`).
7. Choice Belt (`:1042-1046`): `damage_bonus` 30 when the defender is the opponent's Active and an ex (`is_ex`).
8. The Stadium path, then Artazon (`:1036-1040`):
   - `_play_trainer`'s Stadium branch (`pokemon_turn.py:561-576`) registers the new Stadium's `setup_interceptors` as `evolve_pokemon` registers a Pokémon's (`:422-434`), and removes the replaced Stadium's (its `interceptor_ids`). No SV or Beyond Ravnica Stadium has `setup_interceptors` today (the 10 BRV Stadiums use `resolve` only), so no game changes; the test uses a Stadium made in the test.
   - Artazon gets its `ability` ("Once during each player's turn, …", `ability_type: "Stadium"`). `PKM_USE_STADIUM` is listed as "Use Artazon" and refused with a reason when no Stadium in play has a use ("No Stadium in play can be used."), when the player used it this turn, or when their Bench is full. Its effect opens an `ARTAZON` choice over the Basic Pokémon in the deck without a Rule Box (not `is_ex`, no `rule_box`), one per name, pick 0 to 1, default as Nest Ball's (`:110-111`); the resolve benches it and shuffles, as Nest Ball's does (`:119-136`). `_TRAINER_KIND`, `_REFUSALS` and `apply_pokemon_action` (`pokemon_legal_actions.py:338-349`, `:471-507`) gain the move; its event is `PKM_USE_ABILITY` with `stadium_id`.
9. Pidgeot ex dropped: delete `PIDGEOT_EX` (`:933-949`) and its entry (`:1093`). Proofs 6 greps first. Pidgey stays (both decks serve it).

## Open items the planner gave this unit

Reproduce each at your base before you change anything (step 0).

| Item | Found by | Where now | Step |
|---|---|---|---|
| Evolution stacks change what the puzzle loader's `_deal_seat` must build (§4.9 item 25) | PUZ-pkm | `puzzle_setup.py:188-200`, `:241`, `:347-358` | 3 |
| The puzzle loader leaves a Trainer's choice open for a seat that is not a bot (§4.10 item 27, the loader half): since PKM-4, Ultra Ball's two discards and Super Rod's picks | PKM-3, PKM-4 | `_listed`, `puzzle_setup.py:416-436`; `_apply`, `:527-538` | 6 |
| "PKM-5 owns `rare_candy_pairs` next" (PKM-4's "Later units") | PKM-4 | `sv_starter.py:235-293` | 3: no change; it reads the card table, and a Stage 1 beneath a Beyond Ravnica Pokémon is now an object its fallback may find, which is right |

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`. "Base run" is PLAN §4.2's: `git diff ce560a848..HEAD -- src/engine/pokemon_turn.py src/engine/pokemon_combat.py src/engine/pokemon_stack.py src/engine/pokemon_legal_actions.py src/engine/pokemon_choices.py src/cards/pokemon/sv_starter.py tests/ai/pokemon/puzzle_setup.py | git apply -R`, run the test file, then `git checkout -- <those files>` (the new `pokemon_stack.py` is removed by the reversal; delete it by hand if the checkout leaves it, and restore it from your commit). Each regression test must fail at the base on its own assertion, never on an import or another exception.

1. **The log contract** (`tests/test_pokemon_event_log.py`):
   - over 40 seeded bot games (seeds 1 to 20, ultra and hard on both seats, as `play_transcript` builds them), every event `setup_game` and `run_turn` return is in `state.event_log`, and no event object is in it twice (compare by identity; the message names the first kind missing). At the base it fails: eight kinds are missing.
   - PKM-4's owed-promotion case (`tests/test_pokemon_choices.py::test_a_promotion_owed_behind_a_persons_choice_keeps_its_events`, built the same way in your file): after the person's answer, each event once.
   - a person's opening (`opening_choice_seats` and a scripted `human_choice_handler`, as PKM-4's engine test does), Ultra Ball's two answers and Super Rod's answer through `game.submit_choice`: each writes its contract event once, with the contract's keys, and the search's event names no card. At the base none of these events exists.
2. **Stacks** (`tests/test_pokemon_stacks.py`): an evolution keeps every card (object count unchanged; the in-play id unchanged; `cards_beneath` gives the Basic); a knocked-out Stage 2 puts 3 cards in its owner's discard pile, none with damage counters, status or Energy; a Rare Candy Stage 2 knocked out puts 2; Super Rod then offers the Basic; a retreat and a Switch carry the stack with the Pokémon; the Energy and Tool still go as before. At the base: 1 card in the discard, with 10 counters.
3. **Parity** (scratch, not committed): identical at step 2 with the new events left out (40 of 40); at step 3, the seeds that change and why (step 3.5); a record from steps 4 to 8.
4. **The cards** (`tests/cards/pokemon/`, one file per group, a small rig of your own such as `pokemon_card_rig.py`, following `tests/cards/depths/`): one behavior test per SV card left in the pool, through `apply_pokemon_action` or the turn manager, each named for its card, its docstring quoting the printed sentence it proves. For a card with no text beyond its attacks' damage, the test is the printed damage after Weakness and Resistance. The regression tests among them (each failing at the base on its assertion): Ember, Twin Cannons, Burning Dark (the opponent at 2 Prizes left: 300, before Weakness), Heat Tackle, Icy Wind, Judge, Professor's Research with 3 cards left in the deck (the player draws 3 and the game goes on; a turn's draw from an empty deck still loses), Giant Bloom, Thunder Shock (a seeded flip each way), Thunderbolt, Aura Sphere (the choice, then the counters; for a bot seat, its default), Refinement and Psychic Embrace (listed, refused with the condition's reason, used twice in one turn for Psychic Embrace and refused a second time for Refinement), Choice Belt (+30 against an ex Active, nothing against a non-ex), the Stadium path (a test-made Stadium's interceptor is live while it is in play and gone once another Stadium replaces it), Artazon (listed once a turn, refused with each reason, benches a non-Rule-Box Basic), and `test_every_evolution_names_a_card_of_the_pool` (fails at the base on Pidgeot ex).
5. **The loader** (`tests/ai/pokemon/test_puzzles.py`): a position with a Stage 2 builds the stack the engine builds (three cards, `cards_beneath` gives the two lower) and passes `_check_invariants`; Ultra Ball is listed once per search option after the card's own discard pick, and `apply_now` leaves no choice open; Super Rod is listed once and leaves no choice open. Then `-rxX` twice: all passed, no xfail.
6. **Nothing deleted has a caller.** `git grep -n -E "PIDGEOT_EX|Pidgeot ex|Pidgeotto|Quick Search|Blustery Wind" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (docs may name them). The `del self.state.objects[...]` lines of `evolve_pokemon` and `_rare_candy_resolve` are gone: `git grep -n "del state.objects\|del self.state.objects" HEAD -- src/engine/pokemon_turn.py src/cards/pokemon/sv_starter.py` prints nothing.
7. **Fire counts** (step 7): the table at your head beside the base's.
8. **Lint.** `ruff check --isolated --select F` over every Python file you edited or added: no finding beyond the base's count in those files.
9. **Pokémon tests, three runs.** Sets A and B of step 0, three times each at your head: the base counts plus your new tests, no test varying between runs. `scripts/ci_quick.sh --base ce560a848 pokemon`: green, or failing only where the base fails; if it escalates to a full run, suite_diff is the proof, not its exit code (PLAN §4.2, Proof words).
10. **Imports.** `python3 -c "import src.server.main"` and `python3 -m scripts.play.pokemon_codex_match --help` exit 0.
11. **The recording** (below).
12. **suite_diff** (PLAN §2.1), with the base files the run's prompt names (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` by `hd/remote_suite.sh`: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). The differences are your new ids (passed), `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` (changed on purpose), and every test you edited or flipped, each with its cause. Rerun every other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every move legal at the base stays legal and asks what it asks now; the new moves are a Stadium's use and the two Abilities that gain code. PKM-4's choices keep their kinds, options, picks and defaults.
- No game changes at step 2 (Proofs 3).
- The legacy bot's code, the server, the client and the Codex referee are not edited.
- Beyond Ravnica's cards and helpers are not edited. Its Pokémon evolve through `evolve_pokemon` too, so their knockouts now discard their stacks; a BRV test that flips is reported with the expectation it should hold, not edited. `pkm_skip_evolution_stage` (`_helpers.py:439`) still rewrites a BRV Basic in place: report it.
- Live matches stay random (no seed on the server path).

## Recordings

`tests/fixtures/client_state/pokemon.json.gz` records one seeded person-against-bot game (116 snapshots), and this unit changes it on purpose. Record after each of steps 2 to 8 with the recorder at your base (SRV-3 edits it this wave): `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon.<step>.json`; record your head twice (the two files byte-identical); compare each with the one before it (`load_fixture`, `first_difference`, then a whole-recording diff of your own) and read every difference. Expected, as guesses to check:

- step 2: none. `state.event_log` is not in the client state, and at this unit's head the Pokémon mode writes no line from it (`log_line` is PKM-6's).
- step 3: the discard piles from the first knockout of an evolved Pokémon, and no damage counters on a knocked-out card in the discard pile.
- steps 4 and 5: the game from the first Ember, Twin Cannons, Burning Dark, Heat Tackle, Icy Wind or Judge the recorded game plays, or from a draw past the deck.
- steps 6 to 8: none (the loader and cards no served deck holds).

For each step whose recording differs, run a counterfactual: reverse only that commit's source files, record again, show it equals the previous step's recording, restore the files. Do not commit a recording. List the recording's id as changed on purpose; the wave's integration re-records it once on the merged head, where PKM-6's log lines join it (PLAN §4.2).

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree; its sparse checkout includes `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's `hd-bots` checkout, where two servers run.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run or a counterfactual.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; the 40 and 100 seeded games of Proofs 3 and 7 take seconds; run them at `nice -n 19`. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). A bug this brief does not name: reproduce it, report it, and fix it only if it is in a file you own and the fix is small.
- **Deleting a name.** First `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** Make your head's files with the script the base was made with, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py`. Compare a Linux run only with a Linux run, a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch scripts, XML and recordings go in your scratch folder (`hd/w5/PKM-5/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed or added, with the lines added and removed.
- The data shape as built: `pokemon_stack.py`'s signatures, the attack keys, the Ability keys, the Stadium use and the four kinds, marking anything built otherwise than this brief writes, and why.
- The event contract as built: the table's "After PKM-5" column checked row by row, every emit site with its file and line, and any payload that differs from the table (PKM-6 builds to it).
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Each open item's reproduction at the base and its test passing at your head.
- Proofs 3's parity record (with the seeds step 5.1 changes) and Proofs 7's fire counts.
- Every recording difference, per step, with its cause and its counterfactual; the snapshot counts at the base and your head.
- Every test id whose outcome changed and every test you edited, with the reason. Any test in a file you do not own that your change flips (a BRV test above all), with the expectation it should hold.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each with its next owner. Include at least: a person's request for a Stadium's use (`PKM_USE_STADIUM`) has no mapping in `src/server/modes/pkm.py` (PKM-7); the checkup's Burn flip and status removals stay out of the log (`pokemon_status.py`, no owner); `PLAYER_LOSES` from a deck-out stays out of the log; the engine picks which Energy an attack or a retreat discards (PKM-7's board, if a deck ever mixes types); PKM-8's fork and redeal must keep the cards beneath a Pokémon public and in place; Beyond Ravnica's own evolution helper still rewrites a Basic in place (ask 6).
