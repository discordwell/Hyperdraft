# YGO-3: Each bot seat plays its own deck, one card per name, legal decks, one turn line, and a Concede that ends the match

Wave 3. Depends on YGO-2 (merged in wave 2). Later units that need it: YGO-4 (wave 4) starts from these card files; SRV-3 (wave 5) deletes the `chain_links` response field once this unit removes the prompt line that names it. PKM-3 makes the same two server fixes for Pokémon in `src/server/modes/pkm.py` this wave (one bot adapter per seat, one turn line per turn and seat); neither unit edits `src/server/modes/base.py`. Plan: `docs/draft-door/PLAN.md` §4.7, row YGO-3. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for a good bot per game, the breaks a player meets fixed, the badly written code torn out and what happens in a game made clear. Yu-Gi-Oh!'s server hands both bot seats one adapter with one deck's plan, its three card modules define twelve cards twice, two of its eight decks break the copy rule, four of them carry Extra Deck cards nothing can summon, its log repeats the turn line after every move, and Concede leaves the server waiting.

What a player or a caller sees when it is done:

- **Each bot plays its own deck.** Today, in Watch bot vs bot and in a bot-against-bot match, one adapter serves both seats with bot 1's deck strategy and bot 1's difficulty (`src/server/modes/ygo.py:43-58`, `src/server/routes/match.py:494-505`, `src/server/routes/bot_game.py:353-356`; `games/yugioh.md` §3 "Measurement break"). So bot 2 plays its deck with the other deck's priorities, and any self-play number is wrong. After: each seat has its own adapter, its own deck's strategy and its own difficulty.
- **One turn line per turn.** Today "Turn N - Human's turn." is written again after every human move (`modes/ygo.py:76-85`): 11 of 31 log entries in the play note's game, 34% of the log's words (`yugioh.play.md` lines 240-243). After: one line per turn and seat.
- **Concede ends the match at once, in every mode.** Today `POST /api/match/{id}/concede` sets `is_finished` and the winner but releases nothing, so the game loop keeps waiting on the human's prompt until its 300 s timeout (`match.py:1400-1431`; SRV-2's report, "Breaks met"). After: the route returns within 1 s, the loop has ended, the other seat is the winner, and every seat is sent the final state.
- **One card per name, one deck table.** Today Dark Hole, Mirror Force, Marshmallon and nine more names each have two definitions with different text or code, and which one a player meets depends on the deck. Swords of Revealing Light flips face-down monsters in Yugi's deck and does nothing in the five others that run it. After: each name has one definition, and the eight decks are read from one table by the match route, the bot-game route, `/ygo-decks` and the puzzle loader.
- **Legal decks.** Today Yugi holds 5 Celtic Guardian and 4 Feral Imp, and Kaiba 4 La Jinn and 4 Blade Knight, against `DeckRules(max_copies=3)` (`yugioh.md` §6 break 11). Yugi, Kaiba, Warrior and Spellcaster carry Fusion, Synchro and Xyz monsters in an Extra Deck that nothing can summon, so the bar reads "ED: 1" over an empty window (`yugioh.play.md` break 12). After: every offered deck passes `DeckRules`, every Extra Deck is empty, and `yugioh_summon.py` (562 lines, no caller in play) is deleted with its tests.
- **The deckbuilder sees the real cards.** Today its Yu-Gi-Oh! pool is 65 cards and misses the 45 that only the four Optimized decks use (`src/cards/yugioh/__init__.py:26`), and every card's level, ATK, DEF and attribute reads `null`, because `_yugioh_extras` reads attributes `CardDefinition` does not have (`src/server/services/game_registry.py:190-198`). After: the pool is exactly the 106 cards of the eight decks, each with its numbers, and the deck stats fill their attribute chart.
- **Less false text.** The Ultra prompt stops naming the dead `chain_links` field (`prompts/ultra_ai/yugioh.md:49`), and `ARCHITECTURE.md:93` stops describing the deleted summon manager.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §2.1 (the proof rule), §2.2 row 4 (`yugioh_summon.py` goes in YGO-3), §3.1 (the Yu-Gi-Oh! row, and "Concede leaves the server waiting" under the table), §4.2 ("Machine", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.3 (the rows for `routes/match.py`, `routes/bot_game.py`, `game_registry.py`, `ARCHITECTURE.md`, `session.py`, `models.py`), §4.7 rows YGO-3 and YGO-4, §4.9 items 24, 40 and 120.
- `docs/draft-door/games/yugioh.md`: §3 "Measurement break" (line 236), §5 rows "Duplicate card definitions", "`_yugioh_extras`", "Deck tables copied" and "`yugioh_summon.py`" (lines 356-370), §6 breaks 8 and 11 (lines 450-459), §7 units U1, U3 and U5 (lines 499-503). Its line numbers are from `c86569bdf`; this brief's win.
- `docs/draft-door/games/yugioh.play.md` lines 127-135 (a new match after Concede), 162-163 (the Extra Deck count) and 240-243 (the repeated turn line).
- Wave-2 reports: `wave-2/reports/INTEGRATION.md` (the sections "YGO track", "PKM-3 / YGO-5 (or PKM-6 / YGO-12)" and "Board units (Concede)", and the `yugioh` row of the recordings table under "Closing"); `wave-2/reports/YGO-2.md` whole (what it deleted, and its `ARCHITECTURE.md:93` wording); `wave-2/reports/SRV-2.md` ("The answer contract as built", "The log", "Breaks met that belong to another unit": the turn line, Concede and `chain_links`); `wave-2/reports/PUZ-ygo.md` ("Which deck each play-note card came from" and the position table: the puzzle loader builds positions from the deck table this unit replaces).
- The code: `src/server/modes/ygo.py` whole; `src/server/modes/base.py:163-169` (`broadcast_state`) and `:204-294` (the shared loop and prompt); `src/server/session.py:286-294` (`_player_difficulty`), `:447-465` (`finish_match`), `:495-505` and `:705-706` (how the client state reads the end); `src/server/routes/match.py:122-146`, `:273-360`, `:439-512`, `:998-1008`, `:1400-1431`; `src/server/routes/bot_game.py:243-268`, `:294-356`, `:635-693`; `src/server/services/game_registry.py:113-141`, `:190-198`, `:355-357`, `:536-541`, `:595-626`; `src/engine/yugioh_turn.py:56-67` (the AI handler and `ai_players`), `:165-174` (the engine's own turn line for a bot seat), `:240-290` and `:998-1000` (the three calls it makes on its AI handler); `src/ai/yugioh_adapter.py:23-60` and `:110-165` (the adapter, its `strategy` and how a Hard adapter orders summons); `src/cards/yugioh/{__init__,ygo_starter,ygo_classic}.py` whole and `ygo_optimized.py:340-380`, `:810-860`, `:1250-1260`, `:1405-1430`, `:1795-1972`; `tests/ai/yugioh/puzzle_setup.py:1-80`; `tests/server/snapshot_recorder.py:176-206` and `:440-466`.

## Files you own

- `src/server/modes/ygo.py`
- `src/server/routes/match.py`: the Yu-Gi-Oh! parts (`list_ygo_decks` `:122-146`, the `yugioh` branch of `create_match` `:439-512`) and `concede_match` (`:1400-1431`). No other wave-3 unit edits this file.
- `src/server/routes/bot_game.py`: the `yugioh` branch of `start_bot_game` (`:294-356`).
- `src/server/services/game_registry.py`: the Yu-Gi-Oh! reads only (`_yugioh_extras` `:190-198`, `_ygo_level` `:355-357`, the attribute read at `:538`).
- `src/cards/yugioh/__init__.py`, `ygo_starter.py`, `ygo_classic.py`, `ygo_optimized.py`, and new `src/cards/yugioh/decks.py`. Not `beyond/**`, `deck_builder.py` or `deck_quality.py`.
- Deleted: `src/engine/yugioh_summon.py`, `tests/test_yugioh_summons.py`.
- `prompts/ultra_ai/yugioh.md`: line 49 only.
- `ARCHITECTURE.md`: line 93 only.
- `tests/test_yugioh_cards.py`: only the summon-manager import (`:15`), `test_fusion_blue_eyes_ultimate` (`:392-417`), its entry in the runner list (`:444`), the docstring's "Blue-Eyes Ultimate Fusion" (`:5`), and the imported names only that test used. Not in the plan's row: YGO-2's brief left these lines to this unit, and no other wave-3 unit owns the file.
- `tests/ai/yugioh/puzzle_setup.py`: only the `DECKS` table (`:69-77`), its imports (`:45-52`) and the docstring lines that name `match.py:441-457` (`:12-13`, `:69`). Not in the plan's row: PLAN §4.2 ("Puzzle files move with the change") gives the unit that changes what the loader builds from the job of fixing the loader, and no other wave-3 unit owns it. `tests/ai/yugioh/puzzles.yaml` is YGO-7's (wave 6): if a position must change, stop and report it.
- New: `tests/test_yugioh_seats.py`, `tests/test_yugioh_decks.py` (both fall to the yugioh domain by `tests/conftest.py`'s rule), `tests/server/test_concede.py` (shared, under `tests/server/`).

## Do not touch

- `src/server/session.py` (MTG-5 this wave). `GameSession.ygo_ai_strategy` (`:211-212`) keeps its definition, though after step 1 nothing reads or writes it; list it. `finish_match` is used as it is.
- `src/server/models.py` and `frontend/src/types/game.ts` (SCP-4 this wave). The `chain_links` field stays until SRV-3 (wave 5); the `YGO_CHAIN_*` action and event types stay until YGO-8.
- `src/server/modes/base.py` (no wave-3 owner). The turn-line rule goes in `ygo.py`'s own `on_human_prompt`.
- `src/engine/yugioh_{turn,combat,helpers,legal_actions,types}.py` (YGO-4 from wave 4, then YGO-6 and YGO-7), `src/engine/game.py` (ENG-RNG), `src/engine/mode_adapter.py` (MC-3), `src/engine/types.py` (no unit).
- `src/ai/yugioh_adapter.py` (YGO-11 deletes it). The per-seat dispatcher lives in `modes/ygo.py`.
- `src/cards/yugioh/beyond/**`, `deck_builder.py`, `deck_quality.py`, every file under `scripts/` (their own deck tables and dispatchers, `scripts/play/variant_tournament.py:670-685` among them, stay until YGO-11), the frontend (no client change; `frontend/src/draft/yugioh.ts`'s "4 optimized and 4 starter decks" stays true), `frontend/src/data/rulesSheets/yugioh.md` (YGO-13).
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, `tests/server/test_mode_loop.py` and `tests/fixtures/**` (import from them; never edit; never commit a recording).
- Every other test file, the other `tests/test_yugioh*.py` and `tests/test_beyond_kamigawa*.py` among them. A test this unit's deliberate change flips goes in your report (PLAN §4.2), not in an edit.
- `CLAUDE.md`, `docs/**` (apart from this brief's report).

## Change

Do the steps in this order and commit each green step on its own, so a recording difference can be traced to one commit.

### Step 0. Reproduce at the base

Before any edit, keep each output in your scratch folder:

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh` prints `360 passed, 1 xfailed` (measured at `2851400b8`). Also run `tests/server tests/test_deckbuilder_multigame.py tests/test_depth_calibration.py tests/test_depth_rubric.py tests/test_mode_adapter_dead_llm.py tests/test_non_mtg_mode_health.py tests/test_tool_paths.py` and keep the result.
2. The shared adapter: in a bot game from `start_bot_game(StartBotGameRequest(mode="yugioh", bot1_deck_id="goat_control", bot2_deck_id="dragon_beatdown", bot1_difficulty="medium", bot2_difficulty="hard", delay_ms=0), BackgroundTasks())`, after `await session.start_game()`, `session.game.turn_manager.ygo_ai_handler` is one `YugiohAIAdapter` with Goat Control's strategy and difficulty `medium`. Measured at `2851400b8` with both seats at `hard`: one adapter with Goat Control's strategy, and with step 1.4's hand both seats summon Tribe-Infecting Virus.
3. The duplicates: a probe that walks the module-level `CardDefinition`s of the three card modules finds 12 names with two definition objects each: Dark Hole, Mystical Space Typhoon, Monster Reborn, Mirror Force, Swords of Revealing Light, Summoned Skull, Giant Soldier of Stone, Luster Dragon, Spear Dragon, Mountain, Enemy Controller, Marshmallon.
4. The copy rule: `game_registry.validate("yugioh", <deck as [{"card", "qty"}]>, [])` fails for `yugi` (Celtic Guardian 5, Feral Imp 4) and `kaiba` (La Jinn the Mystical Genie 4, Blade Knight 4) and passes for the other six.
5. The registry: `card_to_data("yugioh", "Dark Magician", get_card_pool("yugioh")["Dark Magician"])["extras"]` has every value `None`; `len(get_card_pool("yugioh"))` is 65.
6. The turn line: in a seeded human-against-bot match, three moves by the human in one turn leave three or more `turn_start` lines for that turn and seat in `session._game_log`. The committed recording shows it: `tests/fixtures/client_state/yugioh.json.gz`, last snapshot, turns 4, 6 and 8.
7. Concede: in a seeded human-against-bot match, once the server waits on the human, `await concede_match(match_id, human)` returns at once, but the loop task is still running 1 s later. Measured at `2851400b8` (recorder seed, step 8.2's driver): still running in Yu-Gi-Oh!, MTG, Hearthstone, Pokémon, Minecraft, Finance and Depths; ended in Cats, Clankers and SCP, which wait on nothing. In all ten the winner was the bot and a later move was refused.
8. `git grep -n chain_links -- prompts` prints `prompts/ultra_ai/yugioh.md:49`. Save the JSON that `await list_ygo_decks()` returns: step 3 must leave it unchanged.

### Step 1. One bot adapter per seat (the former YGO-1, `yugioh.md` U1)

1. `modes/ygo.py`: add a small dispatcher class with the handler interface the turn manager calls (`get_main_phase_action(player_id, state, turn_state)`, `get_battle_action(player_id, state, turn_state)`, `should_enter_battle(player_id, state)`; `yugioh_turn.py:246-247`, `:285-286`, `:999-1000`). It holds `adapters: dict[str, YugiohAIAdapter]`, one per seat, and sends each call to the adapter of `player_id`. A seat with no adapter raises `KeyError`; there is no fallback. It defines no `make_choice`: `pending_choice_helpers.py:98` checks for one, the legacy adapter has none, and the heuristic pick stays as today. `scripts/play/beyond_kamigawa_wet_test.py:47-60` and `scripts/play/variant_tournament.py:670-685` are two existing copies of this class; leave them.
2. `setup_game` (`modes/ygo.py:43-58`): build one `YugiohAIAdapter` per seat in `session.player_ids` that is not in `session.human_players`, with `difficulty=session._player_difficulty(pid)` and `strategy=(session.ai_profiles_by_player.get(pid) or {}).get("ygo_strategy")`, and register the dispatcher with `set_ai_handler`. Keep `detach_ultra_from_engine_ai_sets()` after it, as today (`:62`). Stop reading `session.ygo_ai_strategy`.
3. The routes write each seat's strategy into its profile, under `"ygo_strategy"`, and stop writing `session.ygo_ai_strategy`: `match.py:491-492` (the AI seat gets the AI deck's strategy), `match.py:502-505` (each seat gets its own deck's), `bot_game.py:353-356` (each bot its own). A Starter deck's strategy is `None`, as today.
4. Regression tests (`tests/test_yugioh_seats.py`):
   - Decision: the bot game of step 0.2, both seats at `hard`. For each seat, give it a hand of one Tribe-Infecting Virus and one Luster Dragon, an empty field, Main Phase 1 and its Normal Summon unused, and ask `turn_manager.ygo_ai_handler.get_main_phase_action(seat, state, turn_manager.ygo_turn_state)`. Goat Control's seat summons Tribe-Infecting Virus and Dragon Beatdown's summons Luster Dragon (each is first in its own deck's `summon_priority`, `ygo_optimized.py:954` and `:1914`; `yugioh_adapter.py:140-150`). At the base both seats summon Tribe-Infecting Virus.
   - Per seat: with `bot1_difficulty="medium"` and `bot2_difficulty="hard"`, each seat's adapter in `ygo_ai_handler.adapters` has its own difficulty and its own deck's strategy, from `start_bot_game` and from `create_match(mode="bot_vs_bot", player_deck_id=..., ai_deck_id=...)`, in both deck orders.
   - Unchanged: a human-against-bot match gives the bot seat the AI deck's strategy and the request's difficulty.
   - Remove each session from `session_manager`, `active_bot_games` and `completed_replays` afterwards, as `tests/test_cats_bot_game.py:76-79` does. Show the decision test failing at the base and passing at your head. Commit.

### Step 2. One turn line per turn and seat (PLAN §4.9 item 24)

`on_human_prompt` (`modes/ygo.py:76-85`) compares only with the last log entry, which after a move is the move's own line. Write the turn line only if `session._game_log` holds no `turn_start` entry with this turn number and this seat (the entry's `turn` and `player`; `log_entry` stamps `turn_manager.turn_number`, `base.py:36-56`). The bot seat's line is the engine's (`yugioh_turn.py:169-173`) and is unchanged. PKM-3 writes the same rule in `pkm.py`.

Regression test (`tests/test_yugioh_seats.py`): a seeded human-against-bot match made by `create_match` (patch nothing else; build it as `tests/server/snapshot_recorder.py:176-206` does), the loop started as a task; on a human turn, submit three moves that do not end the turn, picked from `legal_yugioh_actions` as the recorder's `_ygo_move` does (`snapshot_recorder.py:332-355`). The log then holds exactly one `turn_start` line for that turn and the human seat. Show it failing at the base. Commit.

### Step 3. One deck table (`yugioh.md` U3, the registry half; no behavior change)

1. New `src/cards/yugioh/decks.py` with `YGO_DECKS`: the eight offered decks, keyed and ordered as today's tables (`goat_control`, `monarch_control`, `chain_burn`, `dragon_beatdown`, `yugi`, `kaiba`, `warrior`, `spellcaster`), each with its display name, archetype, description, whether it is Optimized, its main deck, its Extra Deck and its strategy (`None` for a Starter deck). Build it from the module constants (`YGO_OPTIMIZED_DECKS`, `YUGI_DECK` and the rest), which stay: tests and scripts import them. The order matters: `create_match` picks a deck the request left out with `random.choice` over these keys, and the seeded recorder relies on it.
2. Point every server copy at it: `list_ygo_decks` (`match.py:122-146`; its answer stays equal to step 0.8's JSON, field for field and in order: Optimized decks with the strategy's name, archetype and description, then "Yugi Starter", "Kaiba Starter", "Warrior Starter", "Spellcaster Starter" with archetype "Starter" and "Classic … deck"); the `yugioh` branch of `create_match` (`match.py:439-512`); `start_bot_game` (`bot_game.py:294-351`), whose deck-key lookup by tuple equality (`:336-341`) becomes the key `YGO_DECKS` resolved.
3. `tests/ai/yugioh/puzzle_setup.py`'s `DECKS` (`:69-77`) is built from `YGO_DECKS`, and its docstring names `src/cards/yugioh/decks.py`.
4. Proof for this step: the yugioh recording at this commit equals your step-2 recording (record to scratch with `python3 -m tests.server.snapshot_recorder yugioh --out <file>` and compare whole), `tests/ai/yugioh` gives `118 passed, 1 xfailed`, and `git grep -n -w -E "YUGI_DECK|KAIBA_DECK|WARRIOR_DECK|SPELLCASTER_DECK|YGO_OPTIMIZED_DECKS" -- src/server tests/ai/yugioh` prints nothing. Commit.

### Step 4. One definition per name (`yugioh.md` U3, §5 "Duplicate card definitions")

The rule: every card is defined once. A card that more than one card module lists is defined in the lowest of them in the import order `ygo_starter` (imports no sibling) < `ygo_classic` (may import `ygo_starter`) < `ygo_optimized` (imports both, as it already does at `:348-378`), and the others bind the name by import. Imports stay one-way, so no module imports in a cycle.

| Name | Definition kept (body) | Text kept | Defined in | Its other definitions, deleted | Play that changes |
|---|---|---|---|---|---|
| Dark Hole | identical in both | "Destroy all monsters on the field." | starter (`:320-328`) | classic `:234-242` | none |
| Mystical Space Typhoon | identical | as now | starter (`:330-341`) | classic `:258-269` | none |
| Monster Reborn | identical | classic's "…from either player's GY." | starter (`:361-373`) | classic `:244-256` | none |
| Mirror Force | identical | starter's | starter (`:393-402`) | classic `:281-290` | none |
| Swords of Revealing Light | classic's `_swords_resolve` (`ygo_classic.py:205-232`), moved to starter | classic's | starter (`:343-347`, which has no resolve today) | classic `:205-232` | Goat Control, Chain Burn, Dragon Beatdown, Warrior and Spellcaster: it now flips the opponent's face-down monsters face-up, as it already does in Yugi's deck. The three-turn attack lock stays undone (YGO-9) |
| Summoned Skull | Normal monster | classic's "A fiend summoned from the depths." (starter's "requiring one tribute" is a rules note, PLAN §3.2 rule 4) | starter (`:89-94`) | classic `SUMMONED_SKULL_CLASSIC` `:67-72` | none |
| Giant Soldier of Stone | Normal monster | starter's | starter (`:40-45`) | classic `GIANT_SOLDIER_OF_STONE` `:60-65` | none |
| Luster Dragon | Normal monster | optimized's (the printed card's) | starter (`:75-80`) | optimized `:1801-1807` | none |
| Spear Dragon | no effect wired | optimized's | starter (`:174-179`) | optimized `:1809-1815` | none |
| Mountain | no effect wired | optimized's | starter (`MOUNTAIN_FIELD`, `:355-359`) | optimized `:1858-1862` | none |
| Enemy Controller | no effect wired | optimized's | classic (`:393-397`) | optimized `:1254-1258` | none |
| Marshmallon | optimized's: `_marshmallon_flip` and `setup_interceptors=_battle_indestructible_setup` (`ygo_optimized.py:1410-1429`, `:818-855`), both moved to classic | optimized's | classic (`:82-98`) | optimized `:1410-1429`; classic's `_marshmallon_classic_flip` `:82-89` | Yugi's copies gain the battle-indestructible interceptor. It changes nothing in play yet: battle destruction emits no `YGO_DESTROY` until YGO-4 (YGO-2's report). Spirit Reaper (`ygo_optimized.py:866`) imports the moved helper |

1. Delete each definition the table marks, and the resolve and flip helpers only it used. Bind the names other code imports to the kept object, as `ygo_optimized.py:363-378` already does: `ygo_classic.{DARK_HOLE, MIRROR_FORCE, MONSTER_REBORN, MYSTICAL_SPACE_TYPHOON, SWORDS_OF_REVEALING_LIGHT}`, `ygo_starter.MOUNTAIN_FIELD`, `ygo_optimized.{MOUNTAIN, MARSHMALLON}` and the rest; list them first with `git grep -n "from src.cards.yugioh.ygo_\(starter\|classic\|optimized\) import" -- src tests scripts`. Drop a name nothing reads (`SUMMONED_SKULL_CLASSIC`, `GIANT_SOLDIER_OF_STONE`) and use the kept name in the module's own deck list and registry.
2. `ALL_YGO_CARDS` (`__init__.py:26`) becomes exactly the cards of `YGO_DECKS`, main and Extra Deck, by name. Today it is the Starter and Classic registries merged, 65 names, so the 45 cards only the Optimized decks hold are missing from the deckbuilder, and where two definitions share a name the later one wins.
3. `ygo_optimized.py:1852-1856`, Dragon's Mirror: a Fusion spell in no deck and in no other file, which step 2 would otherwise put in the pool as a card that does nothing. Delete it and its registry entry.
4. The three module registries (`YGO_STARTER_CARDS`, `YGO_CLASSIC_CARDS`, `YGO_OPTIMIZED_CARDS`) stay, because `src/depth/report.py:418-420` reads them, and hold the kept objects.
5. Regression tests (`tests/test_yugioh_decks.py`): across the three modules' definitions, `YGO_DECKS` and `ALL_YGO_CARDS`, every name maps to one object, and `ALL_YGO_CARDS[name]` is the object every deck holds (fails at the base on the 12 names); `set(ALL_YGO_CARDS)` equals the names in `YGO_DECKS` (fails at the base: 65 names, 45 missing); Goat Control's Swords of Revealing Light, activated through `turn_manager._execute_action` with an opposing face-down monster on the field, turns it face-up (fails at the base). Commit.

### Step 5. Legal decks (`yugioh.md` U5) and the summon manager deleted (PLAN §2.2 row 4)

1. **Copy counts.** Default fill, each a working Level 4 Normal monster or a working spell already in the deck at fewer than 3 copies: Yugi (`ygo_classic.py:565-576`) goes to 3 Celtic Guardian and 3 Feral Imp, and adds one Beta The Magnet Warrior, one Marshmallon and one Mystical Space Typhoon; Kaiba (`:580-592`) goes to 3 La Jinn the Mystical Genie and 3 Blade Knight, and adds one Y-Dragon Head and one Z-Metal Tank. Both stay at 40. Write each list with one count per card, so the counts can be read, not as a list followed by "Padding". A builder who finds a better fill from working cards may use it and says why (deck tuning to pinnacles comes with the new bot, PLAN §1.10).
2. **Extra Decks.** Nothing in play can summon from the Extra Deck. `YUGI_EXTRA_DECK` and `KAIBA_EXTRA_DECK` (`ygo_classic.py:578`, `:594`), `WARRIOR_EXTRA_DECK` and `SPELLCASTER_EXTRA_DECK` (`ygo_starter.py:531`, `:544`) become `[]`. Delete the cards only they held: `BLUE_EYES_ULTIMATE_DRAGON` (`ygo_classic.py:126-133`), `FLAME_SWORDSMAN_FUSION`, `STARDUST_WARRIOR` and `UTOPIA_KNIGHT` (`ygo_starter.py:464-487`), with their registry entries. Their names stay in the art tables `frontend/src/data/ygoCardArt.ts`, `scripts/fetch_ygo_art.py` and `scripts/beyond_kamigawa/fetch_ygo_refs.py` (strings, not callers; YGO-11 deletes the first two).
3. **The summon manager.** Grep with the rule under "Rules" for `yugioh_summon|YugiohSummonManager`: at `2851400b8` the hits are `src/engine/yugioh_summon.py`, `tests/test_yugioh_summons.py`, `tests/test_yugioh_cards.py:15` and `:395`, and `ARCHITECTURE.md:93`. Delete `src/engine/yugioh_summon.py` and `tests/test_yugioh_summons.py` (15 tests); in `tests/test_yugioh_cards.py` delete the import, `test_fusion_blue_eyes_ultimate`, its runner entry and the docstring's mention, and the imported names only that test used. Delete `ARCHITECTURE.md:93` and one of the blank lines around it.
4. `_ritual_resolve`'s docstring (`ygo_starter.py:377`) says the summon manager does the ritual. Say what is true: nothing performs a Ritual Summon; the spell only emits a marker. Polymerization (Kaiba, 2 copies), Black Illusion Ritual and Relinquished (Spellcaster) stay in their decks as cards that do nothing: YGO-9 implements or cuts every blank card in the offered decks. List them.
5. Regression tests (`tests/test_yugioh_decks.py`): every deck of `YGO_DECKS` passes `game_registry.validate("yugioh", …)` (fails at the base for `yugi` and `kaiba`); every Extra Deck is empty (fails at the base for four decks); every deck holds 40 main-deck cards. Commit.

### Step 6. The registry's numbers (`yugioh.md` §5, `_yugioh_extras`)

`game_registry.py` reads the fields `CardDefinition` really has (`src/engine/types.py:1376-1390`): `_yugioh_extras` (`:190-198`) sends `attribute`, `ygo_monster_type`, `level`, `atk`, `def_val` and, for a Spell or Trap, `ygo_spell_type` or `ygo_trap_type`, under today's keys (`attribute`, `monster_type`, `level`, `atk`, `def`, `spell_trap_kind`); `_ygo_level` (`:355-357`) sorts by `level`; the attribute chart reads `attribute` (`:538`). The client already reads `attribute_distribution` (`frontend/src/games/yugioh.tsx:31`).

Regression test (`tests/test_yugioh_decks.py`): every monster in `get_card_pool("yugioh")` has `attribute`, `level`, `atk` and `def` non-`None` in `card_to_data`'s `extras` (Dark Magician: DARK, 7, 2500, 2100), every Spell and Trap a `spell_trap_kind`, and `compute_stats` for Goat Control gives a non-empty `attribute_distribution`. Fails at the base. Commit.

### Step 7. The Ultra prompt (PLAN §4.9 item 40)

Delete `prompts/ultra_ai/yugioh.md:49` ("`chain_links` — current chain stack."). The prompt stays (the spectator loads it, ask 2; `tests/test_tool_paths.py` checks it exists). Afterwards `git grep -n chain_links -- prompts .claude .codex scripts src/server/modes frontend/src` finds only `frontend/src/types/game.ts` (SRV-3's). Commit.

### Step 8. Concede ends the match (PLAN §4.9 item 120)

1. `concede_match` (`match.py:1400-1431`): call `session.finish_match()`, then set `session.winner_id` to the other seat, with no `await` between them, then `await broadcast_state(session)` (`src/server/modes/base.py:163-169`). `finish_match` releases every waiter and cancels the prompt the game loop waits on (`session.py:447-465`), and sets the winner from the engine, which is `None` on a concede, so the order matters. With no `await` between the two lines, the cancelled loop cannot run before the winner is set, and `run_game_session`'s replay archive (`match.py:998-1030`) records the right winner. A later move is refused by `session._handle_action_body` (`session.py:834-836`, "Game is already over.").
2. Regression test (`tests/server/test_concede.py`), parametrized over the ten modes (`mtg`, `hearthstone`, `pokemon`, `yugioh`, `cats`, `clankers`, `depths`, `finance`, `minecraft`, `scp`): a human-against-bot match made as the recorder makes it (`snapshot_recorder._new_session`, `:176-206`; import it, do not edit it), its loop started as a task (`session.start_game()`, then `session.run_until_human_input()`; not `run_game_session`, which writes a replay archive). Answer a pending mulligan as the recorder does, then wait until the server waits on the human for an action (`_waiting_on` `:443-452`), or until the loop task has ended, which is how Cats, Clankers and SCP wait (they apply a move inside the request). Then `await concede_match(match_id, human)`. Assert: it returns within 1 s; the loop task is done within 1 s with no exception; `session.is_finished`; `session.winner_id` and `get_client_state(human).winner` are the bot's seat and `is_game_over` is true; `on_state_change` (a recorder you install) received a final state for each seat; `session.handle_action` of any move answers `(False, "Game is already over.")`. Patch `src.server.routes.match._spawn_ultra_subprocess` if any case could reach it.
3. Report the base result per mode. Expected, from step 0.7: the seven modes with a waiting loop fail at the base, and Cats, Clankers and SCP pass. A probe of step 8.1's two lines at `2851400b8` ended the loop within 1 s in all ten modes, with the bot the winner. If a mode's loop survives `finish_match` at your head (a guess to check: a concede while an MTG or Minecraft mulligan is pending resolves it as kept and the engine may ask the human again), report it with the mode's file and owner; do not edit `session.py` or another mode's file. Commit.

## Open items the planner gave this unit

Each is reproduced in step 0 before it is fixed.

| Item | Found by | Step |
|---|---|---|
| Both bot seats share one adapter, one strategy and one difficulty (`yugioh.md` U1, the former YGO-1) | reader's note | 1 |
| "Turn N - X's turn." after every human move (PLAN §4.9 item 24) | SRV-2 | 2 |
| Three copies of the deck table (`yugioh.md` §5) | reader's note | 3 |
| Twelve names with two definitions; `ALL_YGO_CARDS` misses the Optimized cards (`yugioh.md` U3) | reader's note | 4 |
| Yugi and Kaiba over 3 copies; unsummonable Extra Deck cards; `yugioh_summon.py` and its tests (`yugioh.md` U5, PLAN §2.2 row 4) | reader's note | 5 |
| `ARCHITECTURE.md:93` names the summon manager YGO-2 left | YGO-2 | 5 |
| `YugiohSummonManager` import and `test_fusion_blue_eyes_ultimate` in `tests/test_yugioh_cards.py` | YGO-2's brief | 5 |
| `_yugioh_extras` reads attributes that do not exist | reader's note | 6 |
| `prompts/ultra_ai/yugioh.md:49` names the dead `chain_links` (PLAN §4.9 item 40) | SRV-2 | 7 |
| Concede leaves the game loop waiting (PLAN §4.9 item 120) | SRV-2 | 8 |

## Proofs

Each is a command and what its output must show. Run from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at your head** (steps 1, 2, 4, 5, 6, 8). PLAN §4.2's method: `git diff <base>..HEAD -- src/server src/cards/yugioh src/engine/yugioh_summon.py | git apply -R`, run the new test files, then `git checkout -- src/server src/cards/yugioh src/engine/yugioh_summon.py` and check `git status --short` is clean. Paste both runs.
2. **The Yu-Gi-Oh! tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_yugioh*.py tests/test_ygo_*.py tests/test_beyond_kamigawa*.py tests/ai/yugioh` passes: the base's `360 passed, 1 xfailed`, less the 16 deleted summon tests, plus your new ones. `tests/ai/yugioh/test_puzzles.py` alone still gives `118 passed, 1 xfailed`.
3. **Other users.** `python3 -m pytest -q -p no:cacheprovider tests/server tests/test_deckbuilder_multigame.py tests/test_depth_calibration.py tests/test_depth_rubric.py tests/test_mode_adapter_dead_llm.py tests/test_non_mtg_mode_health.py tests/test_tool_paths.py` passes as at the base, apart from the `[yugioh]` recording id ("Recordings").
4. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "import src.cards.yugioh, src.cards.yugioh.decks, src.cards.yugioh.beyond.kamigawa, src.ai.yugioh_adapter, src.depth.report"` exit 0.
5. **Nothing deleted has a caller.** At your last commit:
   `git grep -n -w -E "yugioh_summon|YugiohSummonManager|test_yugioh_summons|test_fusion_blue_eyes_ultimate|BLUE_EYES_ULTIMATE_DRAGON|FLAME_SWORDSMAN_FUSION|STARDUST_WARRIOR|UTOPIA_KNIGHT|DRAGONS_MIRROR|_marshmallon_classic_flip|SUMMONED_SKULL_CLASSIC|GIANT_SOLDIER_OF_STONE|ygo_ai_strategy" HEAD -- src tests scripts frontend/src .claude .codex prompts Makefile deploy.sh Dockerfile ARCHITECTURE.md README.md`
   prints only `src/server/session.py:212` (`ygo_ai_strategy`, MTG-5's file; listed). At `2851400b8` the same command hits 52 lines, all in files this brief edits or deletes, and that one. `git grep -n -E '"ygo_(level|attribute|atk|def|type|spell_trap_kind)"' -- src` prints nothing (the attribute names `game_registry.py` read and `CardDefinition` lacks). `git grep -n chain_links -- prompts` prints nothing.
6. **One deck table.** `git grep -n -w -E "YUGI_DECK|KAIBA_DECK|WARRIOR_DECK|SPELLCASTER_DECK|YGO_OPTIMIZED_DECKS" -- src/server tests/ai/yugioh` prints nothing. `list_ygo_decks()` equals step 0.8's JSON.
7. **Lint.** `ruff check --no-cache --select F --output-format concise` on each Python file you edited reports no more errors than at the base. At `2851400b8`: `src/cards/yugioh/__init__.py` 12, `ygo_starter.py` 0, `ygo_classic.py` 0, `ygo_optimized.py` 0, `src/server/modes/ygo.py` 0, `src/server/routes/match.py` 3, `bot_game.py` 1, `game_registry.py` 1, `tests/test_yugioh_cards.py` 16, `tests/ai/yugioh/puzzle_setup.py` 0. Your new files report none.
8. **The recording**, as under "Recordings".
9. **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave-3 base; the run's prompt names their paths. Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted tests/test_yugioh_summons.py --direct <base_direct.txt> <after_direct.txt>`. Each difference must be one of these:
   - one id gone: `tests.test_yugioh_cards::test_fusion_blue_eyes_ultimate`;
   - your new ids, all passed;
   - `tests.server.test_client_state_snapshots::test_client_state_matches_recording[yugioh]`, passed to failure, on purpose;
   - any other id whose outcome changed, named with its cause (a test that reads a card's text or a Starter deck's list may move; report it under PLAN §4.2 "Tests a deliberate change flips", do not edit it).
   The direct-run files (`tests/test_beyond_kamigawa.py`, `test_beyond_kamigawa_full.py`, `test_ygo_lord_atk_swings.py`, `test_ygo_recovery_fixes.py` among them) exit as at the base. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed and does not count.

`scripts/ci_quick.sh --base <wave base> yugioh` escalates to a full run here, because `routes/match.py` and `game_registry.py` are shared paths (`ci_quick.sh:69-81`); suite_diff's full run covers it.

## What must not change

- How a human-against-bot match plays, apart from the deliberate changes: Swords of Revealing Light's flip in five more decks (step 4), Yugi's and Kaiba's lists and every empty Extra Deck (step 5), and the log's turn line (step 2). The bot seat of a human-against-bot match keeps the AI deck's strategy and the request's difficulty.
- `/ygo-decks`: the same eight ids, names, archetypes and descriptions, in the same order. The server's pick for a deck the request left out: same keys in the same order, so one seed picks one deck.
- The names other code imports from the three card modules still resolve to a definition (step 4's grep). `CardDefinition` objects are not copied.
- Beyond Kamigawa, the engine files, the legacy adapter, the scripts and every file under "Do not touch".
- **The recording rule** (PLAN §4.2): a deliberate change to how a game plays or to what the server sends is re-recorded to a scratch file and every difference is checked and named; no recording is committed.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Yu-Gi-Oh! client state at every decision point of one seeded human-against-bot game with `tests/fixtures/client_state/yugioh.json.gz`. That game deals Yugi's deck to both seats (both Extra Decks read 1; the hands hold Celtic Guardian, Feral Imp, Dark Magician Girl, Kuriboh). So:

1. After each step, record with `python3 -m tests.server.snapshot_recorder yugioh --out <scratch>/yugioh.<step>.json` and compare with the previous step's recording, every snapshot and path, not only the first difference.
2. Name each difference with its cause. Expected, as a guess to check: steps 1 and 3 none; step 2 fewer `turn_start` lines in `game_log`; step 4 the text of Mirror Force, Giant Soldier of Stone and Marshmallon wherever they are on screen (Yugi's other shared cards keep their text), and a bot choice only if the legacy bot reads a changed text; step 5 `extra_deck_sizes` 0 for both seats, and, since Yugi's list changes, a different deal and a different game from snapshot 0; steps 6 to 8 none. Because step 5 changes the whole game, check its share by putting back only the deck-list lines and recording again: the differences must reduce to those of steps 2 and 4.
3. Do not commit a recording. List `test_client_state_matches_recording[yugioh]` as changed on purpose. The wave's integration re-records Yu-Gi-Oh! once on the merged head; ENG-RNG's shuffle change may move the same recording there.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in your own git worktree; in a sparse checkout, include `src tests scripts docs prompts` (`tests/test_beyond_kamigawa_depth.py` imports a module from `scripts/`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed, and the source lines deleted per file.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The kept definition, text and home module of each of the 12 names, and every name you bound by import.
- The Yugi and Kaiba lists as you wrote them, and why, if you changed the default fill.
- Concede, per mode: the base and head results and times; any mode whose loop survives `finish_match`, with its owner.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Every recording difference, with its cause and the step that made it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: `GameSession.ygo_ai_strategy` (`session.py:211-212`) with no reader or writer, and its comment; Polymerization, Black Illusion Ritual and Relinquished doing nothing (YGO-9); the rules sheet's Extra Deck line (`frontend/src/data/rulesSheets/yugioh.md`, YGO-6 or YGO-13); the client's Extra Deck counter and window, now always 0 and empty (YGO-6 or YGO-12); the docstring at `yugioh_turn.py:779` that names Extra Deck mechanics (YGO-4); Marshmallon's battle-indestructible interceptor, which needs YGO-4's battle events.
