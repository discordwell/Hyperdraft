# CLK-2: Clankers dead code and honest server answers

Wave 2. Depends on CLK-1 (merged in wave 1). No other wave-2 unit's work is needed. Later units that build on it: CLK-3 (wave 3, the rules-as-data core, starts from this smaller engine), CLK-7 (the switch to the core), CLK-8 and CLK-9 (the board). Plan: `docs/draft-door/PLAN.md` §4.7, Clankers row CLK-2, and §4.8. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for the dead code to be torn out and the breaks a player meets to be fixed. This unit deletes the Clankers code that nothing runs, and makes the server tell the truth about four things the board shows.

What a player or a caller sees when it is done:

- **A card you cannot afford is refused, with the reason.** Today `play_card_from_hand` returns `[]` when the printed cost is above the pool (`src/engine/clankers.py:1075-1076`), and the mode answers `(True, "Action accepted")`, logs "played X" and records a frame anyway (`src/server/modes/clankers.py:311-321`). After: `(False, "Costs 5 compute, you have 4")` (wording yours), no log line, no frame, nothing spent. CLK-1's board already shows a refusal's message.
- **An attack outside Combat is refused, with the reason.** Today the attack handler sets the phase to Combat on every request (`modes/clankers.py:364`), so two quick ATTACK clicks put two attackers through, the second one in Reassemble (`clankers.play.md` break 3, measured in a browser: 15 to 3). After: an attack in Assemble or Reassemble is refused and changes nothing. One attacker per click stays (CLK-8 builds the multi-select).
- **Turns count from 1, and each seat gets the compute the rules give for its turn number: `min(10, 3 + turn)`.** Today the server opens the human's first turn as turn 1 with 4 compute (`modes/clankers.py:147`, `:438-497`), then `session.start_game` calls `game.start_game()` (`src/server/session.py:423`), which ends in `TurnManager.start_game` and sets the count back to 0 (`src/engine/turn.py:137`). The header reads "Turn 0", the human then gets 4, 5, 7, 9, 10 and the bot 4, 6, 8, 10 (measured by CLK-1). After: the human, who goes first, plays turns 1, 3, 5, ... with 4, 6, 8, 10 compute, and the bot plays turns 2, 4, 6, ... with 5, 7, 9, 10. That is the rule the bot harness already plays (`clankers.md §1` line 3).
- **The board gets the numbers CLK-1's client already reads and the server never sends.** Each player's `workshop_integrity_max` (the bar and the maximum appear), a `compute_cost` on chassis, parts and structures on the floor, and a structure labelled `"Structure"` instead of `"Part"` (today the client turns "Part" into a chassis, `useClankersGame.ts:266-273`).
- **Less code.** The Clankers LLM adapter and its tournament, the candidate decks and their tournament, the rulebook builder, the turn manager's fallbacks for "an agent that has not shipped yet", the combat module's second copy of solo-part stats, two process documents, the balance plan's 950 lines, and uncalled bot members go. About 4,000 lines in all (a guess from file sizes).

Nothing else about how Clankers plays changes. The bot plays as before, cards do what they did, the human still cannot attach, block or attack twice, and player 1 may still attack on turn 1 (CLK-3 to CLK-8 change those).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §4.7, the Clankers table (CLK-2, and CLK-3 to CLK-11 to see what later units take); §2.1 (proof rule; "identical" means id-free); §2.2 row 5 (scaffolding: proved by one seeded game, identical before and after); §2.5 (bullet 4); §2.6 rows `/llm-match` and `/rulebook`; §3.1, the Clankers row; §3.6, the Clankers design calls (not this unit's: do not build them); §4.2 ("Machine", "A test that fails at the base", "Recordings"); §4.3 (owners of shared files in wave 2); §4.8, every row naming CLK-2; §6 asks 8 and 10.
- `docs/draft-door/games/clankers.md`: §1 lines 2-3 (starting integrity and compute on each path), §3 (the bot), §5 items 2-10, §6 breaks 3, 5, 6 and 8. This brief wins where they differ: §5 item 4's server line numbers moved in wave 1, and its line numbers in `src/ai/` and `src/engine/` are still right.
- `docs/draft-door/games/clankers.play.md`: breaks 3, 4 and 10.
- Wave-1 reports: `wave-1/reports/CLK-1.md` (what the client reads; "Not done"; "Breaks that belong to other units"; the rules-sheet table), `SRV-1.md` (the Clankers serializer moved whole into `ClankersModeAdapter.client_fields`; the recorder and its constructed Clankers states), `T1b.md` (`tests/test_clan_interceptors.py` is already gone), `CATS-2.md` (the Clankers LLM files cite deleted Cats files), `DC-1.md` (`scripts/safety/suite_diff.py`, `tests/test_tool_paths.py`), `INTEGRATION.md` (the Clankers section of "Breaks for others").
- The code: `src/server/modes/clankers.py` whole; `src/engine/clankers.py` lines 1-125, 281-345, 379-407, 1048-1100 and 1985-2060; `src/engine/clankers_turn.py` whole; `src/engine/clankers_combat.py` lines 1-200, 322-380 and 530-600; `src/ai/clankers_adapter.py` lines 1-200, 436-520 and the members named in step 1; `scripts/play/clankers_tournament.py` lines 79-255; `scripts/play/clankers_local_match.py` lines 60-160 (read only).

## Files you own

Deleted:

- `src/ai/clankers_llm_adapter.py`, `scripts/play/clankers_llm_tournament.py`
- `src/cards/clankers/CLAN/candidate_decks.py`, `scripts/play/clankers_candidate_tournament.py`
- `scripts/play/rebuild_clankers_rulebook.py`
- `docs/games/clankers_contract.md`, `engine_gaps_clan.md` (repository root)
- `tests/test_clan.py`

Edited:

- `src/ai/clankers_adapter.py`: the uncalled members of step 1 and the module docstring
- `src/engine/clankers_turn.py`: the fallbacks (step 2) and the docstrings
- `src/engine/clankers_combat.py`: the solo-part stat copy and the type checks (step 3), and the docstrings
- `src/engine/clankers.py`: the play refusal (step 5), the engine mode adapter's start hook (step 6), comments that name deleted files
- `src/cards/clankers/__init__.py`: `CLANKERS_CARDS`
- `src/server/modes/clankers.py`: `get_human_action`, the attack phase, the play refusal, `client_fields`
- `prompts/ultra_ai/clankers.md`
- `docs/sets/clan_balance_plan.md` (cut to one paragraph), `docs/games/clankers.md` (§13 only)
- `frontend/src/data/rulesSheets/clankers.md`: line 7 only
- `frontend/src/hooks/useClankersGame.ts`, `frontend/src/hooks/useClankersGame.test.ts`, `frontend/src/pages/ClankersGameView.tsx`: comments only
- `tests/test_clan_card_creation.py`: receives `tests/test_clan.py`'s deck check
- `tests/test_clankers_smoke.py`, `tests/test_clankers_activated_abilities.py`: docstrings only
- `scripts/play/clankers_tournament.py`: the comment at `:196-197` only
- `.claude/commands/llm-match.md`: the sentence at `:30-32` only

New: `tests/test_clankers_server.py`.

Not in the plan's row: `tests/test_clan_card_creation.py`, `tests/test_clankers_smoke.py`, `tests/test_clankers_activated_abilities.py`, `scripts/play/clankers_tournament.py`, `.claude/commands/llm-match.md`, `frontend/src/data/rulesSheets/clankers.md` and the new test file. Each is the smallest edit a deletion or a fix in the row forces; "Scope against the plan" below says which.

## Do not touch

- `src/server/session.py`, `src/server/models.py`, `src/server/modes/base.py`, `src/server/routes/match.py`, `src/engine/mode_adapter.py`, `frontend/src/types/game.ts`: SRV-2 owns them in wave 2. `src/engine/game.py`: ENG-ZONE. `src/engine/turn.py`: MTG-8. This is why the turn fix lives in the Clankers engine mode adapter (step 6). The new client fields go inside the `clankers` object that `client_fields` already returns, where CLK-1's client reads them, so `models.py` and `game.ts` need no change.
- `tests/server/snapshot_recorder.py` (T2 edits its renumbering lines), `tests/server/test_client_state_snapshots.py`, `tests/fixtures/client_state/*.json.gz` (only the wave's integration re-records; see "Recordings").
- `scripts/play/clankers_local_match.py` and the rest of `.claude/commands/llm-match.md`: CLK-7 rebases `/llm-match` on the core. Keep the names and signatures the harness calls on `ClankersAIAdapter`: `choose_assemble_action`, `choose_attackers`, `choose_blockers`, `choose_refill`, `choose_target` and `_legal_actions_for`.
- `tests/test_clankers_llm_harness.py`: its first half (`:29-113`) tests that harness's `_translate`, which stays until CLK-7.
- `docs/rulebooks/clankers_*`: CLK-11 deletes them when the wiki ships (ask 8). `docs/strategy/clankers.md`: `/llm-match` names it (`llm-match.md:39`); it is rewritten once the engine is corrected. `src/cards/clankers/CLAN/style.py`: `scripts/new_set/art_harness.py:125-136` loads it by path. `docs/sets/clan.md`.
- The card files `src/cards/clankers/CLAN/clan_*.py`, `decks.py` and every card's text (CLK-3 to CLK-6, CLK-9).
- The turn manager's broad exception guards that keep a bot turn going past a card error: `_emit` (`clankers_turn.py:640-650`), the `dispatch_exception` guard in `_run_action_loop` (`:1113-1146`), the AI-call guards (`:903-909`, `:1099-1102`), the `except Exception: return []` in the three dispatchers, and `_phase_combat`'s `combat_manager_exception` (`:1262-1277`). They hide card bugs, and CLK-7 deletes this engine; removing them now would end a player's game on the first card error. Only the fallbacks step 2 names go.
- `tests/ai/clankers/puzzles.yaml`: PUZ-clk writes it.
- Breaks this unit leaves, each to the unit named: the human cannot attach a part (CLK-8), cannot block (CLK-7), attacks with one unit per click (CLK-8), may attack on turn 1 as player 1 (CLK-7); the deathclock ticks only in the bot's Allocate (CLK-3's rule set); targeted transients fizzle (CLK-3 to CLK-6); the human's refill is forced (CLK-3's rule set); the server harness and the bot harness start at different integrity (CLK-3's rule set). Do not fix these.

## Change

Do the steps in this order. Steps 1 and 2 change no play. Step 3 changes play only where an effect reaches a solo part, and its check shows whether any game does. Steps 4 to 7 each fix one break and come with a regression test. Commit each green step on its own.

### Step 0. Record the base (no commit)

At your base, before any edit:

1. Reproduce each open item of the next section with a scratch script and keep the output.
2. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_clan*.py tests/test_clankers*.py tests/server/test_client_state_snapshots.py tests/test_tool_paths.py` and keep the output.
3. Record the Clankers client state: `python3 -m tests.server.snapshot_recorder clankers --out <scratch>/clankers.base.json`.
4. Coverage of what steps 1 and 2 delete (installed locally, `coverage` 7.13.4; a dev tool only, not added to requirements). The recorder re-executes itself unless `PYTHONHASHSEED=0` is already set, so set it:
   - `PYTHONHASHSEED=0 PYTHONPATH=. coverage run -p -m pytest -q -p no:cacheprovider tests/test_clan*.py tests/test_clankers*.py`
   - `PYTHONHASHSEED=0 PYTHONPATH=. coverage run -p -m tests.server.snapshot_recorder clankers --out <scratch>/cov_rec.json`
   - `PYTHONHASHSEED=0 PYTHONPATH=. coverage run -p scripts/play/clankers_tournament.py -t 1 -n 2 -d hard` (24 games, a few seconds; a coverage probe, not a tournament)
   - `coverage combine` then `coverage report -m --include='src/engine/clankers_turn.py,src/ai/clankers_adapter.py,src/server/modes/clankers.py'`

   Report, for each block step 1 and step 2 delete, how many of its lines ran other than its `def` line. Expected: none. A deleted line that ran is not dead: stop that deletion and report it.
5. The seeded event lists. Write `<scratch>/clk_events.py <seed> <out>` and run it in a subprocess with `PYTHONHASHSEED=0` and `PYTHONPATH=.`:
   - Before importing `src`, make `uuid.uuid4` draw from `random.Random(f"uuid4:{seed}")`, as `seed_ids` in `tests/test_depths_event_log_unchanged.py` does, and call `random.seed(seed)`.
   - Wrap `ClankersTurnManager.run_turn` to keep every event list it returns, with the turn manager's `state`.
   - Play two games with `scripts.play.clankers_tournament._play_one_game(seed, deck_a, deck_b, difficulty="hard", tracker=CastTracker())`: `CLAN_forge` against `CLAN_mirth` with seed 101, and `CLAN_ethos` against `CLAN_bulwark` with seed 7 (the note's probe games). This is the path with no `Game` and no pipeline that the tournament and `/llm-match` use; the server path is covered by the recording test.
   - Write each event as `[type name, payload]`, plus each game's winner and turn count, made JSON-able (`_jsonable` in `tests/server/snapshot_recorder.py` does it), with every id renumbered by `src.ai.core.fork.renumber` over the ids in `state.objects`, `state.zones`, `state.interceptors` and `state.players`.
   - Run it twice at the base. The two outputs must be equal; if not, the check is unsound: report it and stop steps 2 and 3.
6. Run `ruff check --select F --output-format concise` on each Python file you will edit and keep the counts.

### Step 1. Delete what nothing calls

- `src/ai/clankers_adapter.py`: delete `mulligan_decision` (`:154-168`), `_medium_mulligan` (`:1210-1219`), `_hard_mulligan` (`:1827-1845`), `_damage_marked` (`:512-518`) and `_attack_will_kill` (`:1979-1992`). No turn manager, combat manager, server or card calls them; the Clankers engine skips mulligans (`clankers.py:2030-2033`), and `clankers_local_match.py`'s own `mulligan_decision` (`:143-144`) does not delegate. Keep `choose_target` (`:170-191`), `_medium_choose_target` (`:1221-1255`), `_hard_choose_target` (`:1847-1881`) and `_assemble_score` (`:1562-1586`): the engine never asks for a target, but the `/llm-match` harness's `_BlockingHandler.choose_target` falls back to `ClankersAIAdapter.choose_target` (`clankers_local_match.py:158`), a CLK-7 file; they go with the adapter in CLK-10. Rewrite the module docstring (`:1-29`) to say what is true: it names the contract document and `mulligan_decision`, and says the adapter tolerates agents that "haven't shipped yet". The comment at `:796` names `engine_gaps_clan.md`: drop that reference.
- `src/server/modes/clankers.py`: delete `get_human_action` with its comment (`:226-232`). Nothing calls it (Clankers registers no human-action callback; `git grep "get_human_action"` lists the callers of the other modes). Keep the `CLANKERS_DECLARE_BLOCKERS` branch (`:375-391`) and `_HumanCombatShim.choose_blockers` (`:615-620`): CLK-7 replaces them.
- `src/cards/clankers/__init__.py`: delete `CLANKERS_CARDS` (`:11-13`), its name in `__all__` and the docstring sentence about it. Nothing imports it; `src/server/services/game_registry.py` imports `CLAN_CARDS` from `src.cards.clankers.CLAN`.
- Delete `src/ai/clankers_llm_adapter.py` and `scripts/play/clankers_llm_tournament.py` (each is the other's only user; both cite deleted Cats files, CATS-2), `src/cards/clankers/CLAN/candidate_decks.py` and `scripts/play/clankers_candidate_tournament.py` (likewise), and `scripts/play/rebuild_clankers_rulebook.py` (no caller; its outputs in `docs/rulebooks/` stay for CLK-11). `.claude/commands/llm-match.md:30-32` names `clankers_llm_tournament.py`: keep the sentence's point (the agents stay alive, so their context is cached and a decision is fast) and drop the comparison with the deleted script.
- Tests: move `tests/test_clan.py`'s deck check (`:35-58`: each starter deck builds 60 cards and a named Core) into `tests/test_clan_card_creation.py` as one test parametrized over `CLAN_STARTER_DECKS` (`src/cards/clankers/CLAN/decks.py:447`, the registry the server deals from), then delete `tests/test_clan.py`. Its other test, `test_every_card_loads`, is covered by `test_clan_cards_create_without_raising`. No other test checks the decks' size today.

Proof for this step: the step-0 pytest run gives the same outcomes apart from the moved tests, and `test_client_state_matches_recording[clankers]` still passes.

### Step 2. The turn manager's fallbacks

`src/engine/clankers_turn.py` imports the engine module unconditionally (`:107`), so every fallback "for when Agent 1's module is not importable" runs only on an exception path. Delete:

- the `_DEFAULT_*` constants and their comment (`:82-95`); `_import_clankers_module` (`:110-113`) and `_get_constant` (`:116-118`): read the constants from `_clankers_module` (or import them), and pass `_clankers_module` where `_import_clankers_module()` was called (`:675`, `:913`, `:1092`).
- In `setup_game`, the `try`/`except` that falls back to `_inline_setup_player` (`:302-315`): call `setup_clankers_player` directly.
- `_inline_setup_player` (`:383-456`) and the helpers only it or `_inline_refill` call: `_ensure_zone` (method, `:458-461`), `_create_card_object` (`:463-510`), `_resolve_zone_key` (`:512-536`), `_register_interceptor` (method, `:538-547`), `_move_top_n_to_hand` (`:549-574`). Keep `_zone_lookup` and `_get_rng`: live code calls them.
- `_check_workshop_breached`: the `hasattr` guard, the `except` and the fallback that reads the integrity dict (`:675-689`); call `check_workshop_breached` directly.
- `_phase_allocate`: the `hasattr` guard and the `TypeError` retry of `emit_refill_query` without `take` (`:913-925`), the `except` and `else` branches that fall back to `_inline_refill` (`:929-933`), and the guard, `except` and `else` around `activate_deathclock_if_needed` (`:942-952`).
- `_inline_refill` (`:959-1016`) and `_inline_deathclock` (`:1018-1070`). The second runs a retired rule (both libraries empty).
- `_dispatch_play_card`: the `hasattr` guard (`:1175-1176`) and the `TypeError` retry that calls `play_card_from_hand` again without its keyword arguments (`:1189-1195`). That retry would play a part solo after a `TypeError` inside the play. `_dispatch_attach`: the `hasattr` guard (`:1205-1206`). `_dispatch_activate`: the `clankers is None` guard (`:1241-1242`). Keep the three dispatchers' names and parameters, `clankers` included: `CastTracker.install_on_turn_manager` wraps `_dispatch_play_card(clankers, player_id, action)` (`scripts/play/clankers_tournament.py:137-147`), and `tests/test_clankers_activated_abilities.py:332` calls `_dispatch_activate(clankers_mod, ...)`.
- The async MTG no-op overrides and their comment (`:1385-1402`). `ClankersTurnManager.run_turn` is synchronous and overrides the base `run_turn`, the only caller of those four methods (`turn.py:178-197`).
- Rewrite the module docstring (`:1-59`) and the class docstring (`:126-138`) to what is true: no contract document, no parallel agents, the deathclock starts when either library holds 5 cards or fewer (not "both libraries empty"), the handler methods the turn manager calls (`choose_refill`, `choose_assemble_action`, `choose_attackers`, `choose_blockers`), and no Cats file that CATS-3 deletes this wave (`cats_turn.py` at `:38`, `CatsTurnManager` at `:137`).
- `scripts/play/clankers_tournament.py:196-197`: the comment says `setup_game` tolerates a missing `Game` "via `_inline_setup_player`". Say that `setup_clankers_player` needs no `Game`.

Proof for this step: the step-0 pytest run gives the same outcomes; `test_client_state_matches_recording[clankers]` passes; step 0's `clk_events.py` gives output equal to the base for both seeds.

### Step 3. Combat reads a unit's numbers from the engine

`src/engine/clankers_combat.py` keeps its own solo-part stats (`clankers.md §5` item 10): `_solo_part_effective_power` and `_solo_part_effective_integrity` (`:139-162`) add the printed bonus when `_has_clankers_keyword(obj, "self_mobile")` (`:120-132`), while the server and the bot read `compute_effective_power` and `compute_effective_integrity` (`clankers.py:621-688`), where the card's own interceptor adds the bonus and any other effect on the part applies too. A player can see one number and be hit by another.

- `_effective_power` and `_effective_integrity` (`:165-191`) read the engine queries for chassis and solo parts alike. Delete `_solo_part_effective_power`, `_solo_part_effective_integrity` and `_has_clankers_keyword`, and the `CLANKERS_SOLO_PART_*` imports if nothing else uses them.
- The type tests `_is_chassis`, `_is_weapon`, `_is_add_on` (`:63-87`) read `obj.characteristics` themselves; make them use the engine's card-definition predicates (`clankers._is_chassis(card_def)` and the rest, `clankers.py:98-123`), either in their bodies or at their call sites.
- The docstrings: drop the contract document (`:6`), the "Owns ONLY this file" agent text (`:31-35`) and `cats_combat` (`:241`, a file CATS-3 deletes).

Measured for this brief (`scratchpad/hd/w2/_plan/clk/probe_selfmobile.py`, at `2ecfae5aa`): each of the 10 cards with the `self_mobile` keyword, played solo onto an otherwise empty floor, gives the same power and integrity by both paths (for example Joybuzzer 2/1, Scout Drone 3/2, Magenta Coil 4/2). They can differ only when another effect changes a solo part. So: run `clk_events.py` for both seeds. If the output equals the base, say so. If it differs, find the first differing event, name the effect that caused it, and add a regression test: a solo part under that effect deals in combat the power `compute_effective_power` reports. Also run `test_client_state_matches_recording[clankers]`; if it fails, name the first difference and its cause the same way.

### Step 4. An attack only in Combat

In `handle_action`'s `CLANKERS_DECLARE_ATTACKERS` branch (`modes/clankers.py:357-373`), refuse the request unless `state.clankers_current_phase == "combat"`, with a reason that names Combat, and delete the unconditional `self._set_phase(session, "combat")` (`:364`). A refused attack logs nothing, records no frame and changes nothing.

Regression test in `tests/test_clankers_server.py`, through a real `GameSession` and `session.handle_action` (build the match as `_new_session` in `tests/server/snapshot_recorder.py:245-275` does, with `game_mode="clankers"`, then `await session.start_game()`). Play it on the human's second turn, so the test still holds after CLK-7 forbids player 1's turn-1 attack. Put two untapped chassis on the human's floor (play them through the engine with the pool raised, or another way you explain). Then:

- in Assemble, an attack is refused with a reason, and the bot's integrity and both chassis are unchanged;
- after `CLANKERS_END_PHASE` into Combat, an attack with the first chassis is accepted and the phase becomes Reassemble;
- a second attack with the other chassis is refused with a reason; that chassis stays untapped and the bot's integrity does not change.

At the base, the second attack is accepted (the "two quick clicks" break).

### Step 5. An unaffordable card is refused with its reason

Give the engine one place for the checks `play_card_from_hand` makes before it pays (`clankers.py:1066-1076`: the object exists and has a definition; its printed `compute_cost` is no more than the pool), returning a reason or `None`. A suggested shape: `play_refusal(state, player_id, card_obj_id) -> Optional[str]`. `play_card_from_hand` uses it and still returns `[]` on a reason, so the turn manager and the bot behave exactly as before. The mode's `CLANKERS_PLAY_CARD` branch (`modes/clankers.py:296-321`) asks it after the hand check and returns `(False, reason)` before calling `play_card_from_hand`. Write "played X" and record the frame only after a play that happened.

Keep the check on the printed cost. The cost discounts (FORGE-Δ, ETHOS-7, Subroutine Cascade, Heavy Forge) are transforms on `CLANKERS_COMPUTE_SPEND` that change state when they apply (`clan_ethos.py:164-215`, `:1665-1710`), so asking them for a price before paying would use them up. So the reason names the printed cost, which is the number on the card the player sees ("Costs 4 compute, you have 3"). A FORGE-Δ chassis printed one above the pool would cost one less, but the check compares the printed cost (`clankers.py:1075`), so by reading the code it is refused; the play note guessed the server would take it (`clankers.play.md` break 10). Reproduce it, and report what you find for CLK-3, whose core prices cards as data. Do not fix it here.

Regression test: with the human's pool set to less than a hand card's printed cost, `CLANKERS_PLAY_CARD` returns `False` and a reason with both numbers; the card stays in the hand; the pool is unchanged; no log entry or frame was added. At the base it returns `(True, "Action accepted")`.

### Step 6. Turns count from 1

In the Clankers engine mode adapter (`_clankers_mode_adapter_class`, `clankers.py:1988-2053`), make `Game.start_game()` leave a Clankers game as the server mode set it up. The suggested hook is `skips_turn_order_setup()` returning `True`: `Game.start_game` then returns at once (`game.py:910-911`), keeping the turn order and the count the server mode's `setup_game` set (`modes/clankers.py:87-102`, then `_open_player_turn`). `delegates_start_to_session()` would still call `set_turn_order`, with the order of `state.players`; the server mode already sets the order from `session.player_ids`, and one place for it is simpler. Either hook also skips the base `_emit_game_start()` (`turn.py:616-624`, one `GAME_START` event); confirm with `git grep -n "GAME_START" -- src/cards/clankers src/engine/clankers*.py src/server/modes/clankers.py` that nothing Clankers listens for it (at `2ecfae5aa` only `clankers_turn.py:342-350` emits it, on the bot-harness path). `src/engine/mode_metrics.py` lists no Clankers expectations. Do not edit `session.py`, `game.py`, `turn.py` or `mode_adapter.py`.

In the same commit, correct `frontend/src/data/rulesSheets/clankers.md` line 7, which states today's numbers: the human gets 4 on the first turn, then 6, 8 and 10; the bot gets 5, 7, 9, then 10. Check the line against a run, as CLK-1's report did for each sentence.

Regression tests, through a real session:

- after `start_game`, the human's client state reads `clankers.turn_number == 1` and the human's pool is 4;
- over the first three rounds, the pool each seat has when its turn opens equals `min(10, 3 + turn_number)` for that turn. Read the human's from the client state when its turn opens, and the bot's from the `CLANKERS_COMPUTE_GAIN` events with reason `boot_refresh` in `state.event_log` beside the bot's `TURN_START` turn numbers (or another way you explain).

At the base the first reads 0 and the second fails on the bot's first turn (4, not 5).

### Step 7. The serializer sends the missing numbers

In `client_fields` (`modes/clankers.py:685-917`):

- `_player_state` (`:862-891`) adds `workshop_integrity_max`: the printed `workshop_integrity` of the player's Core (FORGE-Δ 25, ETHOS-7 22, MIRTHBOT-1 23, BULWARK-9 27), or `None` when the player has no Core object (the recorder's constructed state `_clankers_edges` makes one). The server starts each workshop at that number (`clankers.py:327-330`), and the only heal stops at 27, BULWARK-9's number (`clan_bulwark.py:56`, `:90-95`), so no workshop goes above it in a served deck.
- `_part_dto` (`:711-728`) and `_chassis_dto` (`:730-759`) add `compute_cost`, the printed cost, as `_hand_dto` already sends it (`:817`). `_solo_part_dto` builds on `_part_dto`, and structures are serialized by `_part_dto` (`:886-888`), so solo parts, attached parts and structures all carry it.
- `_part_dto` labels a structure `"Structure"`. Use one kind function for `_part_dto` and `_hand_dto` (the hand already maps every type, `:798-813`), built on the `_is_type` guard (`:703-709`), so the recorder's constructed state `_clankers_card_type_missing` (a `CardType` without `CLANKERS_ADD_ON`) still serializes.

Regression test: on a session where the human has a chassis with a part, a solo part and a structure (built as in step 4), `session.get_client_state(human)` holds `workshop_integrity_max` for both seats equal to their Cores' printed numbers, a `compute_cost` equal to the printed cost on the chassis, the attached part, the solo part and the structure, and `kind == "Structure"` on the structure. At the base the keys are missing and the structure reads `"Part"`.

### Step 8. Text and documents

- `prompts/ultra_ai/clankers.md` (`launch_ultra_agent.sh` and `/llm-match` load it):
  - Line 7 says starting integrity is 30. That is true only on the bot-harness path that `/llm-match` and the tournament use (`clankers_turn.py:289-298` sets 30, and `setup_clankers_player`'s `setdefault` keeps it, `clankers.py:327-330`). A match on the site starts each workshop at its Core's number, 22 to 27. Say both, each with its path.
  - Every card the prompt names must exist in CLAN, and every number or claim it gives for a named card must match the card's definition and text. Check it with a scratch script over `CLAN_CARDS`. At `2ecfae5aa` this finds at least: Iron Frame and Heavy Iron do not exist (`:81`); BUZZSAW MK-III is +4/+0 and Modular Railgun +4/+0, not +2 and +3 (`:82`); Vault Chassis is 2/7, not 3/6 (`:108`); Burnout Cannon mills 1, not 5 (`:110`); Heavy Forge discounts all your Weapons, not "Forge weapons" (`:79`). Use real FORGE chassis for the curve at `:81`, for example Ironclad Foreman 4/5 for 4 and Heavy Assembly 5/6 for 5, each one less with FORGE-Δ.
  - Leave the prompt's other rules claims (armor absorbing, end-of-turn triggers): they describe what CLK-3 to CLK-6 build, and the prompt is rewritten from the corrected engine. List them in your report.
- Delete `docs/games/clankers_contract.md` and `engine_gaps_clan.md` (process documents of the `/new-game` build). Repoint every reference left: `src/engine/clankers.py:3-4`, `tests/test_clankers_smoke.py:3` and `:17`, `tests/test_clankers_activated_abilities.py:3` (steps 1 to 3 handled the adapter, turn and combat docstrings). The grep in "Proofs" item 5 must find none.
- `docs/sets/clan_balance_plan.md` (952 lines) becomes one dated paragraph of history: the decks were tuned in mirror tournaments of the legacy bots on the tournament path (30 integrity, no pipeline), and those results do not hold, because about 70 of 240 deck cards' abilities never fired and the bots never blocked (`clankers.md §1` line 9, §3). Cite its sources. This also removes `:856-858`, which cites the deleted Cats tournament and `prompts/ultra_ai/cats.md` (CATS-3 deletes it this wave). `docs/games/clankers.md:255` still points at the file.
- `docs/games/clankers.md`: delete §13 (`:284-354`, the build log, which also names `engine_gaps_clan.md`). The rest stays.
- `src/engine/clankers.py:1985` and `:2058` cite `cats.py:1233` and `:1270`, line numbers that no longer hold: drop the line numbers.
- Comments that name the moved serializer or the deleted mock: `frontend/src/hooks/useClankersGame.ts:233` and `useClankersGame.test.ts:4-5`, `:13` name `session.py _serialize_clankers_state`; it is `ClankersModeAdapter.client_fields` in `src/server/modes/clankers.py`. `frontend/src/pages/ClankersGameView.tsx:8-9` says "Currently mock-data only" and that the backend is not wired; say what is true.

## Open items the planner gave this unit

Reproduce each at your base first, keep the output, and put it in your report.

1. A play refused for too little compute answers "Action accepted" (CLK-1, `INTEGRATION.md`; PLAN §4.8). Step 5.
2. The Clankers state sends no `workshop_integrity_max` and no `compute_cost` on floor cards or structures, and structures come labelled "Part" (CLK-1). Step 7.
3. `game.start_game` resets the turn count to 0: the header reads "Turn 0" and compute skips steps (CLK-1). Step 6.
4. `prompts/ultra_ai/clankers.md:7` and `:81` are stale (CLK-1). Step 8.
5. Comments name the moved serializer or the deleted mock: `useClankersGame.ts`, `useClankersGame.test.ts`, `ClankersGameView.tsx:8` (SRV-1, CLK-1). Step 8.
6. `docs/sets/clan_balance_plan.md:856` cites a deleted Cats document (CATS-2). Step 8.
7. `src/ai/clankers_llm_adapter.py:43` and `scripts/play/clankers_llm_tournament.py:4` cite deleted Cats files (CATS-2). Both files go in step 1.
8. From the row: the server accepts an attack in any phase (`clankers.play.md` break 3). Step 4.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head**: steps 4, 5, 6 and 7, and step 3's if it needed one. Use PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/clankers.py src/engine/clankers_turn.py src/engine/clankers_combat.py src/server/modes/clankers.py | git apply -R`, run `tests/test_clankers_server.py`, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` from your worktree is not a base run: `pytest.ini`'s `pythonpath = .` imports your worktree's code.
2. **The Clankers tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_clan*.py tests/test_clankers*.py` passes, with the same outcomes as step 0 apart from the moved deck test and the new tests.
3. **Dead before deletion**: step 0's coverage numbers for every block steps 1 and 2 delete.
4. **No play changed in steps 1 to 3**: `clk_events.py` output equal to the base for both seeds after step 2 and after step 3 (or step 3's named difference and its test); `test_client_state_matches_recording[clankers]` passing after steps 1, 2 and 3.
5. **No caller is left for anything deleted.** Paste the output of both:
   - `git grep -n -E "clankers_contract|engine_gaps_clan|CLAN/candidate_decks|CLAN\.candidate_decks|CLAN_CANDIDATE_DECKS|clankers_candidate_tournament|clankers_llm_adapter|clankers_llm_tournament|ClankersLLMAdapter|rebuild_clankers_rulebook|CLANKERS_CARDS|_inline_setup_player|_inline_refill|_inline_deathclock|_import_clankers_module|_solo_part_effective|_has_clankers_keyword|_attack_will_kill|_hard_mulligan|_medium_mulligan|tests/test_clan\.py" HEAD -- . ':!docs/draft-door'` prints nothing. (The patterns are narrower than the file names because other games use the same words: `finance_wet_test.py` names `finance_candidate_decks`, and `cats_turn.py` defines its own `_get_constant`.)
   - `git grep -n -E "_get_constant|_DEFAULT_|mulligan_decision|_create_card_object|_move_top_n_to_hand|_resolve_zone_key|_run_beginning_phase" HEAD -- src/engine/clankers_turn.py src/ai/clankers_adapter.py` prints nothing.
6. **Lint.** `ruff check --select F --output-format concise` on each Python file you edited reports no more errors than at step 0.
7. **The server imports.** `python3 -c "import src.server.main"` exits 0.
8. **The client.** From `frontend/`: `npx tsc --noEmit` exits 0; `npx vitest run src/hooks/useClankersGame.test.ts src/games/clankers.test.tsx src/components/lab/RulesSheet.test.tsx` passes; `npm run build` exits 0. Use your own Vite `cacheDir` in your scratch folder, or your own `node_modules`, so Vite does not re-optimize into the coordinator's checkout (PLAN §4.2, "Machine").
9. **`tests/test_tool_paths.py`** passes (`llm-match.md` still names `prompts/ultra_ai/clankers.md` and `docs/strategy/clankers.md`, and both exist).
10. **The recording**, as "Recordings" below says.
11. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted tests/test_clan.py --direct <base_direct.txt> <after_direct.txt>`. The coordinator gives you `base.xml` and `base_direct.txt`, made at the wave-2 base; the run's prompt names their paths. Each difference must be one of these: the five `tests.test_clan::*` ids gone; your new ids, all passed; `tests.server.test_client_state_snapshots::test_client_state_matches_recording[clankers]`, passed to failed, changed on purpose; any other id whose outcome changed, named with its cause. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- The bot's play and every bot-against-bot game (proof 4): same choices, same cards, same combat, the same events in the same order once ids are renumbered.
- `/llm-match`: `scripts/play/clankers_local_match.py` still imports and runs against `ClankersAIAdapter` (`python3 -c "import scripts.play.clankers_local_match"` exits 0; `tests/test_clankers_llm_harness.py` passes).
- `scripts/play/clankers_tournament.py` still runs (step 0's 24-game command at your head ends with its report).
- The client payload apart from step 7's keys and the turn numbers of step 6; the card files and every card's text; the files under "Do not touch".

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Clankers client state at every decision point of one seeded human-against-bot game at medium with `tests/fixtures/client_state/clankers.json.gz`. Steps 5, 6 and 7 change it on purpose; steps 1 to 4 must not (the recorder never attacks).

1. After each of steps 5, 6 and 7, record with `python3 -m tests.server.snapshot_recorder clankers --out <scratch>/clankers.step<N>.json` and compare it with the previous step's recording (step 4's equals the base) using `first_difference` in `tests/server/snapshot_recorder.py`, then by reading on. Expected first differences: step 5, the first point where the recorder's candidate play costs more than the pool (it was "accepted" and counted as a move, and is now refused, so the recorder tries the next candidate); step 6, `turn_number` 0 against 1 at snapshot 0, then the compute and the play from the bot's first turn; step 7, the new keys at snapshot 0. Name each difference you read and its cause. A difference you cannot tie to the step is a defect: stop and report it.
2. At your head, put back only the four source files of proof 1 at the base (same `git apply -R` form) and record: the result must equal the committed fixture exactly. Then `git checkout -- <those files>`.
3. Do not commit a recording. List `test_client_state_matches_recording[clankers]` as changed on purpose. The wave's integration re-records Clankers once on the merged head (PLAN §4.2).

## Scope against the plan

Where this brief and the plan's row differ, and why:

- **Kept:** `ClankersAIAdapter.choose_target` and its three helpers (`clankers.md §5` item 2 lists them): the `/llm-match` harness falls back to `choose_target`, in a CLK-7 file. They go with the adapter in CLK-10.
- **Kept:** the harness half of `tests/test_clankers_llm_harness.py` (the row lists it): it tests `clankers_local_match._translate`, the live `/llm-match` harness, which stays until CLK-7. `clankers.md §5` item 8 counted it with the deleted LLM adapter.
- **Kept:** the rulebook files (`clankers.md §5` item 7): CLK-11 deletes them (ask 8). `docs/games/clankers.md` loses only §13; folding it to the rules as run waits for the wiki, because CLK-3 to CLK-7 change those rules. `docs/strategy/clankers.md` is not rewritten (it needs the corrected engine).
- **Kept:** the turn manager's broad exception guards (see "Do not touch").
- **Added files:** `tests/test_clan_card_creation.py` (receives the one check `test_clan.py` holds alone); `tests/test_clankers_smoke.py` and `tests/test_clankers_activated_abilities.py` (docstrings naming deleted documents); `scripts/play/clankers_tournament.py` (a comment naming a deleted method); `.claude/commands/llm-match.md` (a sentence naming a deleted script; no wave-2 unit edits commands, PLAN §4.3); `frontend/src/data/rulesSheets/clankers.md` (line 7 becomes false at step 6); `docs/games/clankers.md`; `engine_gaps_clan.md` and `docs/games/clankers_contract.md` (named outright); `tests/test_clankers_server.py`.
- **Widened:** the prompt's correction covers every card name, number and card claim, not only lines 7 and 81, since lines 79, 82, 108 and 110 are false in the same way.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`; this unit also needs `.claude` (for `llm-match.md`), which that list lacks: add it with `git sparse-checkout add .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no ladder and no long-lived process; the only games beyond the tests are step 0's 24-game coverage run (repeated once at your head) and the two `clk_events.py` games.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for the path, its basename and the names it defines, in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests docs ':!docs/draft-door'`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder (`scratchpad/hd/w2/CLK-2/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- Each open item's reproduction at the base: the command and what it printed.
- For each regression test, its base run (failing) and its head run (passing).
- Step 0's coverage numbers, block by block.
- `clk_events.py` at the base (twice), after step 2 and after step 3: equal or not, and for step 3 any difference with its cause.
- Each difference in the Clankers recording, with its step and cause, and the result of the put-back check.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Each corrected line of the Ultra prompt and the card definition or code line it rests on; the prompt's rules claims you left, one line each.
- The FORGE-Δ affordability finding of step 5, for CLK-3.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
