# HS-6: One play path for Hearthstone, with a reason for every refusal

Wave 4. Needs HS-4 (one cost function) and HS-5 (secrets, weapons and class on the board), both merged in wave 3. Later units that build on it: HS-7 (wave 5: target specs, complete legal actions with targets, choices and positions, Execute for any seat, Ignis Ascendant, Silence and cost auras), HS-8 (wave 6: the client takes playable, cost and targets from the server), HS-9 (wave 6: the port and the planner bot, which apply moves through this unit's functions), HS-14 (wave 9: the unhappy tests routed through `play_card`). Plan: `docs/draft-door/PLAN.md` §4.7, row HS-6; §4.9 item 19; §4.10 items 19 and 22. Brief written 2026-12-13. Every path and line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`); if one has moved at your base, find the code by name.

## Goal

The owner asked for the breaks a player meets to be fixed and the badly written code torn out. Hearthstone plays a card in three places that disagree: the human's turn (`HearthstoneTurnManager._execute_human_card_play`), the legal list's `apply_hearthstone_action`, and the legacy bot's own copy (`HearthstoneAIAdapter._execute_card_play`). The hero power is paid in three places too, and attacks have no reasons. HS-4 gave every path one price. This unit gives every path one rule: one `play_card`, one `use_hero_power` and one `attack`, each answering `(ok, reason, events)`, called by the person's turn, the bot and the legal list.

What a player sees when it is done (each measured at `aeefe21f6`, see "What is true now"):

- **A refused move says why, and costs nothing.** Today every Hearthstone move answers "Action accepted", whatever the engine did. After: the server answers with the engine's reason ("Needs 4 mana", "Attack a Taunt minion first", "Your board is full"), and the board shows it (`useHSGame.ts:53-57` already shows a refusal's `message`).
- **A targeted spell hits the target the request names.** Today the human path drops the target and casts Fireball with none: it spends 4 mana and does nothing (`hearthstone.play.md` break 3). After: a request that names a target hits it, and one that names none is refused with "Choose a target" and spends nothing. The board sends no spell target until HS-8 (wave 6), so from the board a Fireball is refused, not wasted.
- **A person's Secret goes into play.** Today the human path has no Secret branch: Explosive Trap stays in the hand. After: it goes into play and fires on the opponent's attack.
- **Arcane Intellect with 9 cards in hand draws 2.** Today every path resolves a spell while the card is still in the hand, so the second draw burns.
- **The hand never holds more than 10 cards.** Today the Riftclash Throne returns dead minions into a full hand ("Hand: 12", `hearthstone.play.md` break 8), and so does any return to the hand. After: a card that would go to a full hand goes to its owner's graveyard, as an overdrawn card does.
- **A minion that comes back to the hand from the graveyard is as printed.** Today Ember Channeler dies with +6 Attack, the Throne returns it, and it is replayed as an 8/4 (break 9). A minion returned from the battlefield is already reset; one returned from the graveyard is not.
- **Rift Conflagration's free Hero Power works** (Riftclash Pyromancer, served). Today its modifier is written and no path reads it. After: the next Hero Power that turn costs 0 on the legal list, for the bot and in the payment. The server sends `hero_power_cost` 0; the board still reads `hero_power_cost || 2` until HS-8 (HS-5's find), so it shows 2 and may block the click. Say so in your report.
- **Who goes first comes from the game's seed.** Today the coin toss draws from the global `random` (`mode_adapter.py:487-491`), the last Hearthstone draw that does (ENG-RNG).
- **A countered spell goes to the graveyard and does nothing.** Found while writing this brief: today a spell Counterspell counters stays in its caster's hand with its mana spent, and its effect function still runs (a countered Rift Conflagration still writes its Hero Power discount). Counterspell is in no served deck; the new spell order fixes it anyway.

What a caller sees:

- `src/engine/hearthstone_play.py`: `play_card`, `use_hero_power` and `attack`, synchronous, each returning `PlayResult(ok, reason, events)`, plus the refusal checks the legal list reads.
- `apply_hearthstone_action` returns `(ok, reason, events)`, as `apply_pokemon_action` does (PKM-3).
- `HearthstoneTurnManager` reports: it stores `human_action_result` after each move, so SRV-2's `submit_human_action` returns the engine's answer (`src/server/modes/base.py:313-365`).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §1.3 (`apply` is synchronous and the only rules path; `legal` and refusals); §2.1 (the proof rule, id-free comparisons); §2.4, the bullet "Hearthstone's three card-play paths and three cost functions"; §3.1, row Hearthstone; §3.3 items 2-3; §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "A tool names no generated path"); §4.3, the rows for `session.py`, `mode_adapter.py`, `routes/match.py`, `game.py`, `pipeline/**`, `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/test_zone_gating.py` and `tests/test_server_hearthstone_match_create.py`; §4.7 rows HS-6 to HS-9 and HS-14; §4.9 item 19; §4.10 items 19-23 (20, 21 and 23 are not yours: they show where your edges are); §7, the bullet on `Game.check_state_based_actions` and the Hearthstone lethal-damage check.
- `docs/draft-door/games/hearthstone.md`: §5, the rows "Three card-play paths", "Three cost functions" and "Hero-power activation in the bot"; §6, "What tells the player what happened" (the bullet "No reason is given when a move is refused") and breaks 1 and 3; §7 units 5 and 6. Its line numbers predate waves 1 to 3; use this brief's.
- `docs/draft-door/games/hearthstone.play.md`: breaks 3, 8 and 9 (lines 34-36, 50-51), "Refused moves give no reason" (lines 76-79).
- Reports:
  - `wave-3/reports/HS-4.md`: "The one function as built", "For HS-6", "Breaks met that belong to another unit" (the `permanent` interceptor and Ignis Ascendant are HS-7's, not yours).
  - `wave-3/reports/HS-5.md`: "The `mode_state` shape, as built" and "Breaks met that belong to another unit" (`hero_power_cost || 2`).
  - `wave-3/reports/PKM-3.md`: "The API" and step 5 of its commits: `apply_pokemon_action`, `refusal_reason`, and a turn manager that reports. Yours follows that shape.
  - `wave-3/reports/INTEGRATION.md`: lines 79 and 559 (the Hearthstone recording) and the section "### HS-6" (lines 260-264).
  - `wave-2/reports/SRV-2.md`: "The answer contract as built". `wave-2/reports/PUZ-hs.md`: line 153 (the full-hand position's `why` holds under both spell orders) and "Breaks met that belong to another unit" (lines 158-164; line 161 is Arcane Intellect).
- The code, read whole: `src/engine/hearthstone_turn.py:59-64`, `:273-453`, `:595-654`; `src/engine/hearthstone_legal_actions.py:115-149`, `:172-340`, `:343-432`; `src/engine/hearthstone_combat.py` (all, 429 lines); `src/engine/hearthstone_cost.py` (all); `src/ai/hearthstone_adapter.py:141-223`, `:660-832`, `:1437-1661`, `:2057-2061`; `src/engine/game.py:902-927` and `:1081-1129`; `src/engine/mode_adapter.py:170-183`, `:280-293` and `:335-596`; `src/server/modes/hs.py` (all, 190 lines); `src/server/modes/base.py:296-365`; `src/engine/pipeline/handlers/zone.py:486-553` and `:829-854`, `src/engine/pipeline/handlers/draw.py:15-123` (read only: they are MTG-19's this wave).
- Test fixtures to copy: `tests/test_hearthstone_cost.py:49-102` (engine games), `tests/server/test_mode_loop.py:33-56`, `:82-88`, `:130-160` and `tests/server/test_game_log.py:26-70` (a server session with a human), `tests/server/test_action_result.py:83-95` (the route's answer).

## Files you own

- New `src/engine/hearthstone_play.py`: the three functions and their refusal checks (step 2).
- `src/engine/hearthstone_turn.py`: `__init__` (`human_action_result`), `_run_human_turn`, the deletion of `_execute_human_card_play`, and a synchronous state-based check under `_check_state_based_actions`.
- `src/engine/hearthstone_combat.py`: `declare_attack`, `_resolve_attack`, and the new `attack_refusal` and `attack`.
- `src/engine/hearthstone_legal_actions.py`: `apply_hearthstone_action`, `_legal_play_card_actions`, `_legal_hero_power_actions`, `_legal_attack_actions`, the deletion of `_execute_card_play`, and the module docstring. Not `_chosen_spell_targets` (HS-7 removes its import of the bot).
- `src/engine/hearthstone_cost.py`: the docstring lines that say hero powers are not priced (`:23-24`) only.
- `src/ai/hearthstone_adapter.py`: `take_turn`'s two play loops (`:176-191`, `:204-217`), `_execute_card_play`, `_use_hero_power`, `_execute_attack`, and the hero-power cost reads at `:1089`, `:1188`, `:1451`, `:1495`.
- `src/server/modes/hs.py`: `handle_action` (`:58-89`) and `get_hero_power_cost` (`:177-184`).
- `src/engine/game.py`: `use_hero_power` (`:1081-1129`) only.
- `src/engine/mode_adapter.py`: `HearthstoneModeAdapter` (`:335-596`), and the "HS:" lines of the base class's docstrings for `shuffle_turn_order` (`:282`) and `on_leave_battlefield_to_hidden` (`:180-181`). No other adapter.
- `src/cards/hearthstone/riftclash.py`: the comment at `:1052-1053` ("No path prices hero powers through effective_cost until HS-6") only.
- `scripts/play/hearthstone_codex_match.py`: the `apply_hearthstone_action` call (`:304`) and `engine_ok` (`:316`) only. HS-13 deletes the script.
- `tests/hearthstone/unhappy/test_hs_unhappy96.py`: `TestNatPagle` (`:746-771`) only.
- New `tests/test_hearthstone_human_path.py` (server), `tests/test_hearthstone_play.py` (engine) and `tests/test_hearthstone_play_refusals.py` (the new module's own checks). The names give them Hearthstone's domain (`tests/conftest.py`, PLAN §4.2).
- Test files of the Hearthstone domain (the 162 files `scripts/ci_quick.sh --base <wave base> --plan hearthstone` lists) whose tests call a name you delete or assert behaviour your change fixes. Known: `tests/test_hearthstone_cost.py` (`_human_plays` `:111-114`, the bot branch of `_play` `:139-141`, the docstring `:1-15`, test 7 `:382-400`), `tests/test_hs_secret_fix.py` (the imports of `_execute_card_play` at `:121`, `:151`, `:178`, `:288`, `:307`), `tests/test_hs_token_keywords.py` (`:21`, `:66-71`), `tests/test_server_hearthstone_match_create.py` (`test_hs_end_turn_does_not_clear_next_pending_action_future`, `:314-379`), `tests/test_hearthstone_rng.py` (the docstring of `_play_case`, `:93-100`). Edit a test only where it calls a deleted name or asserted the old wrong behaviour; keep its id unless this brief renames it.
- `tests/ai/hearthstone/puzzle_setup.py`: `apply_now`'s call (`:398`) only. Change the rest only if a puzzle outcome changes (PLAN §4.2, "Puzzle files move with the change").
- Two lines outside the Hearthstone domain that call `_execute_human_card_play`: `tests/test_zone_gating.py:118` (`_play`) and `tests/test_mtg_engine_rules.py:413` (a Mirror Image test). Each becomes a call of `play_card`. No wave-4 unit owns either file (PLAN §4.3); change nothing else in them.
- Your report: `docs/draft-door/wave-4/reports/HS-6.md` (added by the wave-4 checker: the wave's report folder).

## Scope against the plan's row

- **The three functions are synchronous.** PLAN §1.3 asks for a synchronous `apply`, and HS-9 (wave 6) builds its port on these functions from inside the server's event loop, where `asyncio.run` cannot be used. HS-9 owns only `src/ai/hearthstone/*`, and no unit edits `hearthstone_turn.py` or `hearthstone_combat.py` between this unit and HS-12 (wave 8), so it has to be done here. Nothing on these paths waits on anything: `_check_state_based_actions`, `declare_attack`, `_resolve_attack` and `Game.use_hero_power` are `async def` but await only one another. Each existing `async` name that tests and scripts await stays, as a one-line entry point over the synchronous code; it holds no rule.
- **`hearthstone_combat.py` is not in the row.** An attack refused "with its reason" needs the reason where the rule is: `declare_attack` returns `[]` for every refusal today (`:79-107`). Writing the reasons in `hearthstone_play.py` instead would copy the attack rules a second time. No wave-4 unit owns the file; it is the Hearthstone track's (PLAN §4.2).
- **The coin toss moves into `HearthstoneModeAdapter.setup_starting_hands`, and `game.py`'s turn-order call is not edited.** The row puts the toss in `shuffle_turn_order` and its call at `game.py:915`. The hook takes no state, and giving it one breaks `FinanceModeAdapter.shuffle_turn_order(self, player_ids)` (`src/engine/finance.py:557`), which is FIN-6's file this wave. `setup_starting_hands(game, player_ids)` has the game, runs right after the turn order is set (`game.py:916-923`), and is where Hearthstone already decides who draws 3 and who draws 4 and The Coin. Clankers and Depths set their own turn order in their setup in the same way (`clankers_turn.py:265`, `depths_turn.py:318`).
- **The hand limit is a Hearthstone system interceptor.** The rule belongs in `pipeline/handlers/zone.py`'s zone change, which is MTG-19's this wave. `HearthstoneModeAdapter.register_system_interceptors` can rewrite a return into a full hand before it resolves, as `game.py`'s own BOUNCE rewrite does (`game.py:588-627`).
- **Small additions in Hearthstone files no other wave-4 unit owns:** `hearthstone_cost.py`'s docstring and `riftclash.py`'s comment become false with this change; `puzzle_setup.py`, the codex harness and the tests above call what this unit changes.
- **Not this unit's:** target specs per card, battlecry targets, Choose One, minion placement, Execute and the other `create_choice_and_resolve` cards for a person, the client, the log templates, Ignis Ascendant, Silence (HS-7, HS-8, HS-10). `play_card` takes `targets` only; HS-7 adds `position` and `choice`.

## Do not touch

- `src/engine/pipeline/**` (MTG-19 owns `core.py`, `handlers/zone.py` and `handlers/draw.py` this wave; HS-7 owns `handlers/misc.py` next wave).
- `src/engine/finance.py` (FIN-6), `src/server/session.py` (MTG-7), `src/server/models.py`, `src/server/routes/**`, `src/server/modes/base.py`, `src/engine/types.py` (no unit edits it).
- Every frontend file (HS-8, HS-10).
- `src/cards/hearthstone/*.py` beyond the one comment (HS-7). A card fix you need goes in your report.
- `tests/server/**`, the snapshot recorder and `tests/server/test_client_state_snapshots.py` (T4's this wave), `tests/fixtures/**`, `tests/ai/core/**`, `tests/conftest.py`, `pytest.ini`.
- `ARCHITECTURE.md` (SCP-6's this wave). Its line 79 names `_get_mana_cost`, stale since HS-4: the wave-4 checker gave that line to SCP-6, with its new wording.
- `scripts/play/stormrift_play.py`: it has its own play path (`:110-170`), and HS-13 deletes it. Leave it; it must still import.

## What is true now

Measured at `aeefe21f6` with `probe_hs6.py` (in the wave-4 planning scratch folder `hd/w4/_plan/hs6/`; the run's prompt gives the scratch root; its output is `probe_hs6.base.out` beside it). Rebuild it from this table if you cannot read it. Each case is a fresh two-seat game built as `tests/test_hearthstone_cost.py:49-72` builds one, with `state.rng_seed` 0. "Human path" is `game.turn_manager._execute_human_card_play`, which `_run_human_turn` calls; "legal" is `legal_hearthstone_actions` plus `apply_hearthstone_action`; "bot" is `HearthstoneAIAdapter(difficulty="hard")._execute_card_play`.

| Case | At `aeefe21f6` |
|---|---|
| A human Fireball, 6 mana, an enemy Chillwind Yeti in play | mana 6 → 2, Fireball in the graveyard, Yeti damage 0, enemy life 30. The server's target never reaches it: `_run_human_turn` reads only `card_id` (`hearthstone_turn.py:304-307`) and passes `[]` to the spell (`:404`) |
| A human Explosive Trap, 2 mana | mana 2 → 2, the trap stays in the hand (no Secret branch, `:354-448`) |
| `declare_attack` on the hero past an enemy Sen'jin Shieldmasta | 0 events, no reason, enemy life 30. The turn manager has no `human_action_result`, so the server answers "Action accepted" (`base.py:360-361`) |
| Arcane Intellect cast with 9 cards in hand (itself included), on each path | human, legal and bot alike: hand 9 after, 2 cards left the library, 1 burned |
| Rift Conflagration cast, then the Hero Power | modifier `(HERO_POWER, 99, uses 1)` written; the legal list offers the Hero Power at mana 2 and 3, not 0 or 1; the bot's `_get_mana_cost(hero power)` is 0 but `_should_use_hero_power` at 1 mana is False; `game.use_hero_power` with 1 mana is False |
| The Throne in play; Ember Channeler with +6 Attack dies while its owner holds 10 cards | hand 10 → 11; in the hand it has power 8 and `pt_modifiers` `[(6, 'permanent')]`; replayed, it has power 8 |
| A Yeti with +3 Attack returned from the battlefield (RETURN_TO_HAND) | in the hand at power 4 with no `pt_modifiers`: the reset works for battlefield to hand |
| A minion returned (RETURN_TO_HAND) to a 10-card hand | hand 11, the minion in the hand |
| Fireball (legal path) into an enemy Counterspell | Fireball stays in the HAND, mana 4 → 0, Counterspell fired, no damage. `game.py:561-571` prevents every later event whose source is the countered spell, the move to the graveyard included |
| Rift Conflagration into an enemy Counterspell, each path | the card stays in the hand, all 7 mana spent, and its Hero Power modifier is written anyway (the effect function writes it directly, `riftclash.py:1054-1062`) |
| `game.start_game()` with `state.rng_seed` 7 and the global `random` seeded 0 to 5 | first seat A, B, B, B, B, A: the toss reads the global stream |
| Freezing Trap on an attacking Yeti | the Yeti returns at `{4}`: the trap writes `{6}` into `characteristics.mana_cost` (`hunter.py:400-405`) before its RETURN_TO_HAND (`:406`), and the reset on the return restores the printed cost. Not this unit's (a card file; HS-7): report it |

Also true now, from the reports:

- `tests/hearthstone/unhappy/test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw` fails about 2% of runs: it seeds the global `random`, but Nat Pagle draws from `_get_rng(state)` (`classic.py:3417-3427`), which is unseeded there (HS-4's report).
- The hero-power cost reads at `hearthstone_legal_actions.py:259` and `hearthstone_adapter.py:1089`, `:1188`, `:1451`, `:1495`, `:1608` are `printed_cost(hp_obj) or 2`; `Game.use_hero_power` (`game.py:1096-1104`) and `HearthstoneModeAdapter.get_hero_power_cost` (`hs.py:177-184`) parse the printed cost themselves (HS-4's report, "For HS-6").
- `apply_hearthstone_action`'s Hero Power branch (`:132-141`) returns a HERO_POWER_ACTIVATE event it builds after the fact, not the one the pipeline resolved.
- The bot's `_use_hero_power` (`:1577-1612`) checks no mana before it emits, and deducts after.
- At the base the HS puzzles give `82 passed, 3 xfailed` (`tests/ai/hearthstone/test_puzzles.py`, run for this brief).

## Change

Reproduce first, write the tests before the source change, then change the source in separate commits. Commit each green step at once.

### Step 0. Reproduce at the base

1. Rebuild the table above (or run the probe) and keep the output in your scratch folder. Every row must reproduce.
2. Run the tests your change can reach and keep the per-test outcomes (`--junitxml`): `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider <the HS domain from scripts/ci_quick.sh --base <wave base> --plan hearthstone> tests/test_zone_gating.py tests/test_mtg_engine_rules.py tests/server tests/ai/core tests/test_mode_adapter_dead_llm.py tests/test_finance_smoke.py`.
3. Record the Hearthstone game to scratch: `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.base.json`.
4. Dump the legal list of every puzzle position: a scratch script that builds each position of `tests/ai/hearthstone/puzzles.yaml` with `puzzle_setup.build` and writes `legal_now(built)` to `<scratch>/puzzle_legal.base.json`. Step 4 must leave it equal.

### Step 1. Tests first

Regression tests reach the rule only through entry points that exist at the base, so that reversing your source shows them failing on behaviour, not on an import: the server (`session.handle_action` and the route `submit_action`), `apply_hearthstone_action` and `legal_hearthstone_actions`, the bot's `_execute_card_play`, `_use_hero_power` and `_execute_attack`, `game.use_hero_power`, emitted events and `game.start_game()`. Assert on the state (hand, mana, zones, damage, life) and the server's answer, never on `apply_hearthstone_action`'s return value, whose type changes. Neither regression file imports `hearthstone_play` (reversing the source deletes it); the unit tests of `hearthstone_play.py` itself go in `tests/test_hearthstone_play_refusals.py` and are listed as guards, not regression tests.

`tests/test_hearthstone_human_path.py` (server; copy the session fixture of `tests/server/test_mode_loop.py:33-56` and `tests/server/test_game_log.py:26-70`: a human against a bot, the loop running, the human prompted, cards placed with `create_object`):

1. `test_a_human_fireball_on_a_minion_deals_6`. The human holds Fireball with 4 mana and the bot has a Chillwind Yeti in play. `HS_PLAY_CARD` with `targets=[[yeti]]` answers ok; the Yeti took 6 and died; 4 mana spent; Fireball in the graveyard.
2. `test_a_human_fireball_with_no_target_is_refused_and_costs_nothing`. The same with no target answers `(False, "Choose a target")` (or your wording); mana and hand unchanged. At the base it answers ok and spends 4.
3. `test_a_humans_explosive_trap_goes_live`. The human plays Explosive Trap through `handle_action`: it answers ok, the trap is on the battlefield, 2 mana spent. Then cancel the loop task (as the other server tests do in their `finally`), make the bot the active seat (`state.active_player` and `hs_turn_state.active_player_id`), and have a ready bot minion attack the human's hero through the bot's `_execute_attack`: the bot's minions and hero each take 2. (Drive the attack directly: a medium bot's own choice of attack is not certain.)
4. `test_attacking_past_a_taunt_is_refused_with_its_reason`. The bot has a Taunt minion; the human's ready minion attacks the bot's hero through the route `submit_action`: `success` False, `message` the Taunt reason; nothing changed (no damage, the attacker's `attacks_this_turn` 0). At the base the answer is "Action accepted".
5. `test_a_refused_play_says_why`. Through the route: a card the human cannot afford answers `success` False with the mana reason; a minion onto a full board (7 friendly minions) answers the board reason. Each changes nothing.

`tests/test_hearthstone_play.py` (engine; copy `tests/test_hearthstone_cost.py:49-102`):

6. `test_arcane_intellect_with_nine_cards_draws_two[human|legal|bot]`. Arcane Intellect plus 8 other cards in hand, 5 in the library, 3 mana. Played through the server's `handle_action` for the human (the fixture of tests 1-5, imported from `tests/server/test_mode_loop.py` as `tests/server/test_game_log.py:18` does; `_execute_human_card_play` is deleted at your head and `play_card` does not exist at the base), through `apply_hearthstone_action` of the listed action, and through the bot's `_execute_card_play`: the hand holds 10, two cards left the library, none is in the graveyard but Arcane Intellect.
7. `test_the_next_hero_power_after_rift_conflagration_costs_0_on_every_path`. This replaces `tests/test_hearthstone_cost.py::test_hero_powers_stay_at_their_printed_cost_on_every_path` (delete that one; list both ids). After Rift Conflagration: the legal list offers the Hero Power with 0 mana; the bot's `_should_use_hero_power` is True with 0 mana (a Mage's Fireblast); `game.use_hero_power` with 0 mana succeeds, spends 0 and removes the modifier; the server's `HearthstoneModeAdapter.get_hero_power_cost` reads 0 before the use (it reads only `session.game`, so a stub with that attribute will do). After the turn's end phase, the Hero Power costs 2 on all three again. A guard beside it: with no Rift Conflagration, all three read 2.
8. `test_a_card_returned_to_a_full_hand_goes_to_the_graveyard`. With 10 cards in hand: a minion in play sent RETURN_TO_HAND, one sent BOUNCE, and one moved by a ZONE_CHANGE to the hand (as Dream does, `classic.py:2733-2742`) each end in its owner's graveyard; the hand stays at 10. With the Throne in play, a friendly minion that dies stays in the graveyard. With 9 cards, a return still reaches the hand.
9. `test_a_minion_returned_from_the_graveyard_is_as_printed`. The Throne in play, Ember Channeler with +6 Attack (a `PT_MODIFICATION`, duration `permanent`) dies with 5 cards in its owner's hand: it is in the hand at its printed 2/4 with no `pt_modifiers`, and replayed it is a 2/4 whose spell trigger still works (cast a spell: +1 Attack).
10. `test_the_first_player_comes_from_the_games_seed`. As the probe's last row: `state.rng_seed` fixed and the global `random` seeded 0 to 5 before `start_game()`: the same seat goes first every time. A guard beside it: over `rng_seed` 0 to 19, each seat goes first at least once.
11. `test_a_countered_spell_goes_to_the_graveyard_and_does_nothing[human|legal|bot]`. The three paths as in test 6. An enemy Counterspell in play: Fireball, aimed at an enemy minion, is in the graveyard, its 4 mana spent, no damage; a countered Rift Conflagration writes no Hero Power modifier. (Counterspell is in no served deck. This is a regression test of the new spell order.)

The Nat Pagle test (`test_hs_unhappy96.py:746-771`) is fixed in step 6; its proof is the 200-run loop of Proofs item 5.

### Step 2. The one rule, in its own commit

New module `src/engine/hearthstone_play.py`. It imports from `src.engine` only (never `src.ai`, never a card module, never `random`: `tests/test_hearthstone_rng.py::test_no_hearthstone_module_imports_random` scans `src/engine/hearthstone_*.py`). Names are suggestions except the three the plan names.

```python
class PlayResult(NamedTuple):
    ok: bool
    reason: str            # "" when ok
    events: list[Event]

def play_refusal(game, player_id, card_id, targets=()) -> str | None
def play_card(game, player_id, card_id, targets=()) -> PlayResult
def hero_power_refusal(game, player_id) -> str | None
def use_hero_power(game, player_id, target_id=None) -> PlayResult
def attack(game, player_id, attacker_id, target_id) -> PlayResult
```

A refused call changes nothing and returns `PlayResult(False, reason, [])`. Each accepted call ends with the synchronous state-based check (below). The reasons are words a player reads at the control: a short sentence of at most 8 words, numbers allowed. Suggested, in check order; use better words if you have them and report the table:

| Call | Check | Reason |
|---|---|---|
| `play_card` | the card is not in `hand_<player_id>` | "That card is not in your hand" |
| | `effective_cost` above the mana available | "Needs N mana" |
| | a minion while the player has 7 minions | "Your board is full" |
| | `card_def.requires_target` and no target | "Choose a target" |
| | a target that is not a minion or a hero on the battlefield | "Choose a minion or hero in play" |
| `use_hero_power` | no Hero Power | "You have no Hero Power" |
| | used this turn | "Hero Power already used this turn" |
| | `effective_cost` above the mana available | "Needs N mana" |
| | the text says "summon" and the board is full (moved from `_legal_hero_power_actions`, `:262-263`) | "Your board is full" |
| | the HERO_POWER_ACTIVATE event was prevented | "The Hero Power cannot be used now" |
| `attack` | see step 3 | |

- **`play_card`**, in this order:
  1. The refusal check.
  2. Take `pricing_modifiers` and `effective_cost`, take the cost from `mana_crystals_available`, and `spend_modifiers` the priced list (HS-4's contract, `hearthstone_cost.py:56-91`).
  3. A minion, weapon or Secret: the ZONE_CHANGE from the hand to the battlefield, as the three copies emit it today (`hearthstone_legal_actions.py:376-389`).
  4. A spell: first the ZONE_CHANGE from the hand to its owner's graveyard, then SPELL_CAST (`{"spell_id", "caster"}`). If SPELL_CAST was prevented (Counterspell), stop: the spell does not resolve. Otherwise call `spell_effect(card, state, list(targets))` with `pipeline.sba_deferred` set, emit each event, unset it, and run the state-based check. The card leaves the hand before it resolves: this is the Arcane Intellect fix (PUZ-hs) and the countered-spell fix.
  5. `cards_played_this_turn += 1` after the card resolved, as today, so a Combo card does not count itself.
  6. The state-based check.

  A target is checked only for existence and kind here: per-card target specs (Polymorph takes minions only, Backstab an undamaged one, an enemy in Stealth cannot be chosen) are HS-7's.
- **`use_hero_power`**: the refusal check; price the Hero Power object with `effective_cost` and take its `pricing_modifiers`; emit HERO_POWER_ACTIVATE (with `target` when given, as `game.py:1110-1112`); if it was prevented, refuse; else take the mana, set `hero_power_used`, `spend_modifiers`, and run the state-based check. Never `or 2`: a Hero Power that costs 0 costs 0.
- **Whose turn it is** is not checked in `play_card` or `use_hero_power`. The server refuses a seat that is not active (`hs.py:64-67`) and the legal list lists nothing for it (`hearthstone_legal_actions.py:21-22`); none of the three copies checks it today, and many Hero Power tests drive a seat while no seat is active (for example `tests/test_all_hero_powers.py:28-42`). `attack` keeps the combat manager's check (`hearthstone_combat.py:226-228`). If you check it anyway, list every test it flips.
- **The state-based check, synchronous.** Move the body of `HearthstoneTurnManager._check_state_based_actions` (`hearthstone_turn.py:595-654`) into a synchronous method (suggested `check_state_based_actions`); the `async` name stays as one line that calls it, for its callers in the bot, the legal actions, the turn manager, the scripts and the tests. (`PrioritySystem._check_state_based_actions`, `priority.py:4669`, is Magic's own method of the same name: leave it.)

Add the module's unit tests to `tests/test_hearthstone_play_refusals.py`: one per reason in the table (step 3's attack reasons included), each asserting that nothing changed.

### Step 3. Attacks with reasons (`hearthstone_combat.py`), in its own commit

- `attack_refusal(attacker_id, target_id) -> str | None`: the checks `declare_attack` and `_can_attack` make today (`:79-107`, `:212-260`), each with its reason, plus two it does not make: the target is the enemy hero or an enemy minion on the battlefield (today a minion may be declared on its own side's minion), and the attacker is on the battlefield. Suggested reasons: "Not your turn"; "That attacker is not in play"; "It is Frozen"; "It already attacked this turn"; "It has no Attack"; "It cannot attack the turn it is played"; "Your hero has no weapon"; "Attack an enemy minion or hero"; "Stealthed minions cannot be attacked"; "Rush attacks only minions this turn"; "Attack a Taunt minion first".
- `attack(attacker_id, target_id) -> tuple[bool, str, list[Event]]`: synchronous, the body of `declare_attack` after its checks. `_resolve_attack` becomes synchronous (its only caller is `declare_attack`, `:168`). `declare_attack` stays `async` and returns `self.attack(...)[2]`, so its awaiting call sites in `tests` (about 250, most in `tests/hearthstone/unhappy/`) keep working.
- `hearthstone_play.attack(game, player_id, attacker_id, target_id)` refuses an attacker its player does not control ("That is not your minion"), calls the combat manager's `attack`, then the state-based check.

### Step 4. Every caller on the one rule, in its own commit

- **The person's turn** (`hearthstone_turn.py:273-329`). Add `self.human_action_result: tuple[bool, str] | None = None` to `__init__`. In `_run_human_turn`, each action goes through one call and its answer is stored at once, before any `await`, as `pokemon_turn.py:232-252` does:
  - `HS_PLAY_CARD` → `play_card(game, player_id, card_id, targets)`, with `targets` from the action dict;
  - `HS_HERO_POWER` → `use_hero_power(game, player_id, target_id)`;
  - `HS_ATTACK` → `attack(game, player_id, attacker_id, target_id)`;
  - `HS_ATTUNE_CARD` → `await game.attune_card(...)`, answered `(True, "")` or `(False, "You cannot attune that card now")`;
  - `HS_END_TURN` → `(True, "Turn ended")`, then `await self.end_turn()` and stop;
  - anything else → `(False, "Unknown action")`.

  Delete `_execute_human_card_play` (`:331-453`). The 200-action cap stays as it is.
- **The server** (`hs.py:58-89`). The action dict carries `targets`: every id in `request.targets`, flattened, for `HS_PLAY_CARD` (the recorder and the Ultra prompt send `[[id, ...]]`; the board sends `[[id]]`, `useHSGame.ts:64-68`); `target_id` stays the first one, for the Hero Power and the attack. Keep the field checks at `:72-80`. `get_hero_power_cost` (`:177-184`) returns `effective_cost(hero_power, player.id, state)`.
- **The bot** (`hearthstone_adapter.py`). `_execute_card_play` keeps its signature: it chooses the spell's targets as today (`:739-741`), calls `play_card`, and returns its events; the rest of its body (`:668-830`) goes. `_use_hero_power` returns `use_hero_power(game, player_id).events`; its body (`:1585-1612`) goes. `_execute_attack` returns `attack(game, attacker.controller, attacker_id, target_id).events`. In `take_turn`'s two play loops (`:176-191`, `:204-217`), a refused play ends that loop, as finding no card does: today a refused card is chosen again up to 15 times and nothing else is played, so this changes no game. The four remaining Hero Power cost reads (`:1089`, `:1188` for the opponent's, `:1451`, `:1495`) become `self._get_mana_cost(hp_obj, state, <that seat>)`, with no `or 2`. Nothing else in how the bot decides changes.
- **The legal list and `apply_hearthstone_action`** (`hearthstone_legal_actions.py`).
  - `_legal_play_card_actions` offers a card when `play_refusal(game, player_id, card_id, targets)` is None, for the targets `_chosen_spell_targets` gives today; its own cost and board checks (`:180-194`) go.
  - `_legal_hero_power_actions` offers the Hero Power when `hero_power_refusal` is None; `:254-263` go.
  - `_legal_attack_actions` keeps its enumeration (`combat._get_legal_attackers` × `combat._get_legal_targets`) and keeps a pair when `combat.attack_refusal` is None; the Taunt and Rush filters (`:300-309`) go.
  - `apply_hearthstone_action` returns `(ok, reason, events)`: `HS_PLAY_CARD`, `HS_HERO_POWER` and `HS_ATTACK` call the three functions (the built-after event at `:132-141` goes); `HS_ATTUNE_CARD` and `HS_END_TURN` as in the person's turn. It stays `async` for `HS_END_TURN`. Delete `_execute_card_play` (`:343-432`). Its callers follow: `puzzle_setup.apply_now` (`:398`; it may assert `ok`), the codex harness (`:304`, and `engine_ok` becomes the answer's `ok`, `:316`), `tests/test_hearthstone_cost.py:137`.
  - The legal list must not change. Proof: step 0.4's dump, taken again, is equal.
- **`Game.use_hero_power`** (`game.py:1081-1129`) stays `async` and returns `bool` for its callers; its body becomes `return hearthstone_play.use_hero_power(self, player_id, target_id).ok`, imported inside the method.
- **Docs in code.** `hearthstone_cost.py:23-24` and `riftclash.py:1052-1053` say hero powers are not priced: they now are. The module docstring of `hearthstone_legal_actions.py` (line 1) names Codex playtests only; it is now the legal list and `apply` for every caller.
- **Tests that call a deleted name**: `test_hearthstone_cost.py`'s human path calls what `_run_human_turn` calls (`play_card`), and gives a spell that requires a target the enemy hero as its target, as a person's request now must (its tests 1-3 cast Fireball on the human path, `:264`, `:275`, `:291`; with no target they would now be refused at any mana); `test_hs_secret_fix.py` and `test_hs_token_keywords.py` call `play_card` where they imported `_execute_card_play` from the legal actions (the bot's method keeps its name); `test_zone_gating.py:118` and `test_mtg_engine_rules.py:413` call `play_card`. Keep every id, and keep each test's parametrize ids (`human_path`, `bot_path`).

### Step 5. `HearthstoneModeAdapter`, in its own commit

- **The coin toss.** Delete the `shuffle_turn_order` override (`mode_adapter.py:487-491`). At the start of `setup_starting_hands` (`:493-509`): shuffle a copy of `player_ids` with `_get_rng(game.state)` (`src/engine/turn_state.py:125`; import it inside the method), `game.turn_manager.set_turn_order(order)`, then deal by `order` (the first draws 3, the second 4 and The Coin). Update the base docstring at `:282` ("HS: random shuffle") and the docstring of `tests/test_hearthstone_rng.py::_play_case` (`:96-99`), which says the toss still reads the global `random`. Do not edit `game.py:915`.
- **The reset.** `on_leave_battlefield_to_hidden` (`:435-469`) resets a minion that moves into the hand or the library from any zone that is not the hand or the library: the battlefield as today, and the graveyard (the Throne's return, `riftclash.py:1255-1270`, which `pipeline/handlers/zone.py:829-854` moves with `from_zone_type` GRAVEYARD). Change only the guard at `:437-440` and the docstrings (`:180-181` in the base class). `zone.py:525` already calls the hook on every zone change; do not edit `zone.py`. A minion that comes back from the graveyard to the battlefield (resurrection) is left as it is: check whether a served card does it and report what you find.
- **The hand limit.** In `register_system_interceptors` (`:522-596`), add a TRANSFORM interceptor (`source` and `controller` "SYSTEM", duration "forever"): a RETURN_TO_HAND, BOUNCE or ZONE_CHANGE that would put a card into a hand already holding `hand_size_limit` cards (10) becomes a ZONE_CHANGE to its owner's graveyard, with a payload key that says why (suggested `"hand_full": True`). A card already in that hand is left alone. It emits no OBJECT_DESTROYED: a minion sent to the graveyard this way does not die, so it triggers no Deathrattle and the Throne does not try to return it again. The rule is a design call (an overdrawn card is burned the same way, `pipeline/handlers/draw.py:54-70`); the real game's handling of a return into a full hand is not checked here. The wave-4 checker accepted the call: as the checker reads the game, a card returned to a full hand is burned like an overdrawn card, with no Deathrattle (a reading, not checked against a source). State it in your report. `game.py`'s own BOUNCE rewrite (`game.py:593-627`) registers before the mode's interceptors (`game.py:869-870`), so a BOUNCE reaches yours as a ZONE_CHANGE: check it.

### Step 6. Nat Pagle's test, in its own commit

In `TestNatPagle::test_nat_pagle_50_percent_draw` (`test_hs_unhappy96.py:746-771`), each of the ten turns seeds the state's RNG (`game.state._rng = random.Random(seed)`), which Nat Pagle draws from, not the global `random`. The test then gives one draw count in every run; check that it lies in 2..8 and keep the bounds.

### Step 7. Tests the change flips, the recording

1. Rerun step 0.2's command. For each test whose outcome differs: if it called a deleted name or asserted the old wrong behaviour, fix it in a file you own (keep its id) and list it; otherwise your change is wrong. Expected:
   - `tests/test_server_hearthstone_match_create.py::test_hs_end_turn_does_not_clear_next_pending_action_future`. The turn manager now reports, so the test's stand-in for the engine must store an answer: set `session.game.turn_manager.human_action_result = (True, "Turn ended")` after `handle_action` starts (`:366-369`) and before `first_event.set()` (`:375`). Its point, that the next prompt's future is kept, is unchanged.
   - `tests/test_hearthstone_cost.py::test_hero_powers_stay_at_their_printed_cost_on_every_path`: deleted, replaced by step 1's test 7.
   - Tests that call the bot's `_use_hero_power` without the mana (`tests/test_all_hero_powers.py`, `tests/test_hero_power_effects.py`, `tests/test_weapon_mechanics.py`): the one rule checks mana now. A test that gave too little mana asserted a payment the rule refuses: list it with the mana it needs.
   - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`: changed on purpose (item 3).
   - These must keep passing, unedited (not your files): `tests/server/test_mode_loop.py::test_the_action_that_ends_the_game_returns_at_once[hearthstone]` (a lethal attack answers ok: store the answer before the loop sees the game is over); `tests/server/test_game_log.py::test_hearthstone_log_shows_both_seats`; `tests/server/test_action_result.py`.
2. A flipped test in a file you do not own: list it with the expectation it should now hold (PLAN §4.2). Do not edit it.
3. **The recording.** `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.head.json`, then compare the whole recording with `tests/fixtures/client_state/hearthstone.json.gz` (the recorder's `load_fixture`), every differing path grouped, as HS-5's report did (its proof 7). Expected, a guess to check: it changes, from the first snapshot if the toss now picks the other seat (the recorder sets `rng_seed`, `snapshot_recorder.py:186-190`, and seeds the global `random`, `:569`); the human's targeted spells now hit (the recorder sends the legal list's targets, `:268-285`); refused moves now answer False; `hero_power_cost` follows `effective_cost`. Name each difference with its cause. Never run `--write` and never commit a fixture.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Source | Step |
|---|---|---|
| A human Fireball spends its mana and does nothing | PLAN §3.1, `hearthstone.play.md` break 3 | 2, 4; tests 1-2 |
| The hand limit is not enforced | §3.1, break 8 | 5; test 8 |
| A returned minion keeps its buffs | §3.1, break 9 | 5; test 9 |
| The bot path resolves a spell from the hand (Arcane Intellect at 9 cards) | §4.9 item 19 (PUZ-hs) | 2; test 6 |
| Hero powers stay at their printed cost; Rift Conflagration does nothing | §4.10 item 19 (HS-4) | 2, 4; test 7 |
| Nat Pagle's test flakes (the state's RNG is unseeded there) | §4.10 item 22 (HS-4) | 6; Proofs 5 |
| The first-player shuffle draws from the global `random` | §4.8, the paragraph under the table (HS-3, ENG-RNG) | 5; test 10 |
| Refusals carry no reason; the server answers "Action accepted" | §2.3 (one action result), `hearthstone.md` §7 unit 6 | 2-4; tests 2, 4, 5 |
| Found while writing this brief: a countered spell stays in its caster's hand and its effect function still runs | probe rows 9-10 | 2; test 11 |
| Found while writing this brief: any return into a full hand (RETURN_TO_HAND, BOUNCE, a ZONE_CHANGE to the hand), not only the Throne's | probe row 8 | 5; test 8 |

Not yours, met on the way; report each in one line: Freezing Trap's "costs (2) more" is undone by the reset (probe row 12; `hunter.py`; placed on HS-7, wave 5, by the wave-4 checker); a Secret can be played twice and past five (the TODOs at `hearthstone_legal_actions.py:373-375` and `hearthstone_adapter.py:806-808`; real Hearthstone refuses both; placed on HS-7, with `hearthstone_play.py`'s refusal, by the wave-4 checker); the turn steps HS-9's port needs synchronously (end of turn, start of turn) are HS-9's, which the checker gave `hearthstone_turn.py` in wave 6; Execute and the other `create_choice_and_resolve` cards do nothing for a person (HS-7); the board's `hero_power_cost || 2` (HS-8).

## Proofs

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/hearthstone_play.py src/engine/hearthstone_turn.py src/engine/hearthstone_combat.py src/engine/hearthstone_legal_actions.py src/engine/hearthstone_cost.py src/engine/game.py src/engine/mode_adapter.py src/ai/hearthstone_adapter.py src/server/modes/hs.py src/cards/hearthstone/riftclash.py | git apply -R`, run `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_human_path.py tests/test_hearthstone_play.py -rA`, then `git checkout -- <those files>` (this restores the new module too) and show `git status --short` clean. Tests 1-11 fail at the base (tests 6 and 11 on each path); the guards beside tests 7 and 10 pass at both. `tests/test_hearthstone_play_refusals.py` imports the new module, so it cannot run at the base: it is a guard, run at your head only. Show both runs.
2. **The tests.** Step 0.2's command at your head: every test keeps its step-0 outcome, except your new tests (passed) and the ids your report lists, each with its reason.
3. **The domain.** `scripts/ci_quick.sh --base <wave base> hearthstone` escalates to `full`, since `game.py` and `mode_adapter.py` are shared files. A full run cannot exit 0 while the base's failures stand (PLAN §4.2, "Proof words"): show its last lines, and take suite_diff (item 10) as the verdict.
4. **The legal list did not move.** Step 0.4's dump at your head equals the base's (`diff` prints nothing). `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py`: `82 passed, 3 xfailed`, as at the base. If a position's answer moved, fix the file (PLAN §4.2) and say how.
5. **Nat Pagle.** A scratch script that calls `TestNatPagle().test_nat_pagle_50_percent_draw()` 200 times, each after `random.seed(i)` with a different `i`: 200 passes, and the draw count is the same every time (print it). Then `python3 -m pytest -q -p no:cacheprovider tests/hearthstone/unhappy/test_hs_unhappy96.py` passes.
6. **The legacy bot still plays.** `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_bot_vs_bot.py tests/test_hearthstone_rng.py` passes. Then a scratch run of 30 seeded games, legacy bot (hard) on both seats: 18 over the nine Vanilla class decks, built as `tests/test_hearthstone_rng.py:92-137` builds one, and 12 over the six variant decks, each built with its variant's heroes, hero powers, decks and `install_<variant>_modifiers` (`tests/ai/hearthstone/puzzle_setup.py:84-99` names them), with a cap of 60 half-turns: every game ends with a winner or at the cap, with no exception. Report the games' results and the number of plays the one rule refused the bot, by reason. This is not a tournament: 30 games at a few ms a turn.
7. **One rule, no copies.** Each prints nothing:
   - `git grep -n -w _execute_human_card_play HEAD -- .claude .codex scripts prompts src frontend/src tests`;
   - `git grep -n "hearthstone_legal_actions import.*_execute_card_play" HEAD -- scripts src tests`;
   - `git grep -n -e "mana_crystals_available -=" -e "spell_effect(" -e "HERO_POWER_ACTIVATE" HEAD -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py`;
   - `git grep -n -e "printed_cost(hp_obj)" -e "or 2$" HEAD -- src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py src/server/modes/hs.py src/engine/game.py`;
   - `git grep -n random HEAD -- src/engine/mode_adapter.py` (the base has three lines: the docstring at `:282` and the toss at `:488-490`).

   And `git grep -n "mana_crystals_available -=" HEAD -- src/engine/game.py src/engine/hearthstone_play.py` shows only `hearthstone_play.py`.
8. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "import src.cards.hearthstone"` exit 0; `python3 -m py_compile scripts/play/stormrift_play.py scripts/play/hearthstone_codex_match.py` exits 0.
9. **No new lint.** `ruff check --select F --output-format concise` on each Python file you edited shows no finding it did not show at the base (take the base counts in step 0).
10. **suite_diff** (PLAN §2.1, with the base files the run's prompt names): the only differences are your new ids (all passed), the deleted test 7 id of `test_hearthstone_cost.py`, and the ids your report names as flipped on purpose, the `[hearthstone]` recording among them. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Every card's text, stats and deck lists, and the 15 decks (`tests/test_hearthstone_one_definition.py` passes unedited).
- Every card's price on every path (HS-4's `test_the_three_paths_agree_on_every_served_card` passes, with its human path on `play_card`).
- What each Hero Power does; only its price changes.
- How the legacy bot decides, apart from the rule it now meets (a refused play ends its play loop).
- The legal list on every puzzle position (Proofs 4).
- The `async` signatures and return types of `Game.use_hero_power`, `HearthstoneCombatManager.declare_attack`, `HearthstoneTurnManager._check_state_based_actions`, `end_turn` and `run_turn`.
- Every other mode: Finance's `shuffle_turn_order`, the other adapters in `mode_adapter.py`, and every other function of `game.py`.
- **Recordings** (PLAN §4.2): a deliberate change to how a game plays or what the server sends changes that game's recording. Record to scratch, check every difference, name each with its cause, and list the recording test's id as changed on purpose. The wave's integration re-records on the merged head; no unit commits a recording.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names; its code equals `hd-bots` at `aeefe21f6`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and keep no alias for a deleted name. The `async` entry points of step 2 and 3 are kept names with many callers, each a one-line call into the rule, not aliases of deleted names.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process, and never stop a process by pattern. Proofs 6's 30 games are the one batch allowed.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **New test files** are named so that `tests/conftest.py`'s rules give them their game (`tests/test_hearthstone*`), PLAN §4.2.
- **A tool names no generated path** (PLAN §4.2): a comment, docstring or script line you write names no build output or installed folder.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The "What is true now" table at the base and again at your head.
- As built: `hearthstone_play.py`'s signatures and `PlayResult`; the reason table (`play_card`, `use_hero_power`, `attack`), in check order; the synchronous names under each kept `async` one; `apply_hearthstone_action`'s answer for each action type.
- The hand-limit rule as built (which events it rewrites, where the card goes, the payload key), and the reset's new guard.
- Proofs 6's game results and the bot's refused plays by reason.
- Every test id added, deleted or whose outcome changed, with the reason; every test edited, with the reason; every flipped test in a file you do not own, with the expectation it should now hold.
- The Hearthstone recording: each difference, grouped, with its cause.
- For HS-7: what `play_card` checks of a target and what it leaves to target specs; the `targets` the server passes. For HS-8: the server now answers with reasons and sends `hero_power_cost` 0 after Rift Conflagration. For HS-9: the synchronous calls a port can make, and what still needs the `async` turn manager (ending a turn and starting the next).
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, the four under "Open items" among them.
