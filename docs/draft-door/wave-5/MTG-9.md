# MTG-9: The Magic port, your own mulligan and discard, and a counterspell that no longer hangs the match

Wave 5. Needs MTG-7 (wave 4: the client's choices, the log and the "/choice answer is never older than the next ask" rule), CORE-3 (wave 3: the planner, `GamePort.facts`) and ENG-RNG (wave 3: the shared engine's shuffles on the game's RNG), all merged. It also builds on the wave-4 units whose finds it takes: MTG-6b, MTG-19, DEP-7 and the wave-4 closing. Runs beside MTG-10 (the combat model, `src/ai/mtg/combat.py`) and MTG-20 (the cast path and the card files); no file is shared. Later units that build on it: MTG-11 (wave 6: the planner bot on this port and MTG-10's solver), MTG-12 (the bar), MTG-13 (wave 8: the swap, which seats the new bot in the server). Plan: `docs/draft-door/PLAN.md` §4.7 row MTG-9; §4.12 items 37, 40, 41, 42, 89, 91 and 98; §4.11 row "YGO-4, the `YGO_SPECIAL_SUMMON` request type"; the §4.8 row "`redeal_pools` moves cards without a zone-change event". Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for a good non-LLM bot per game, for the breaks a player meets to be fixed, and for normal mechanics that work as printed. A bot built on the shared planner needs a forward model it can copy and step: Magic has none today. Actions run only inside the async priority loop (`mtg.md` §4, "What the engine gives a bot"), so no fork can play on. This unit gives Magic its `GamePort`, puts it on the ladder against the legacy bot, and fixes four breaks wave 4 found in the files it owns.

What a player sees when it is done:

- **You keep or mulligan your own opening hand, and choose what goes to the bottom.** Today the server's land-count rule decides for you (`session.py:2142-2166`), and the bottom cards are picked by counting `{` in their costs (`game.py:1019-1029`). After: a `mulligan` choice ("Keep 7" / "Mulligan to 6") and, after a mulligan, a `mulligan_bottom` choice of that many hand cards, both drawn by the existing `ChoiceModal`.
- **A seventh card is the most you keep (CR 514.1).** At cleanup with 9 cards you choose 2 to discard. Today the cleanup step builds that `DISCARD` and drops it (`turn.py:412-428`), so no hand size is enforced.
- **A counterspell cast while a triggered ability is on the stack counters its spell.** Today `_counter_spell_handler` reads `stack_item.card_id`, which a `TriggeredStackItem` lacks (`game.py:764`): the `AttributeError` ends the game loop and the match hangs (It'll Quench Ya!, Izzet, MTG-7's seed 20261213).
- **While your own choice is open, the panel offers only the choice.** Today you are sent Pass and your casts, and each is refused "Choose first: …" (`session.py:595-600`, `:886-889`).

What a caller sees:

- **`src/ai/mtg/port.py`: Magic's `GamePort`**, over a synchronous driver that keeps its place on the game. `decision`, `legal`, `apply`, `view`, `outcome`, `known_lists`, `redeal` and `facts` work on a fork, and a fork taken at any decision plays on exactly as the original would.
- **`src/ai/mtg/registry.py`: Magic on the ladder.** `scripts/ladder.py run --game mtg` plays the served decks with the rungs `legacy` (today's hard `AIEngine`), `legacy-medium` and `random`.
- **Dead code gone from `session.py`:** the `YGO_SPECIAL_SUMMON` entry, the `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` refusal, the two `card_def.depths_cost` reads, and its five ruff F findings.

What does not change: how the server runs a Magic game (its async loop stays until MTG-13 seats the new bot), how the legacy bot chooses, how the other nine games play, and what the server sends in every game but Magic.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2 and §1.3 (the package layout; the port; `facts`; `redeal`; the fork and redeal tests every port adds);
  - §1.4 (the search: how the planner uses `decision`, `legal`, `apply` and `chance`; budgets);
  - §1.10 (the ladder; this unit runs it, the bar is MTG-12's);
  - §2.1 (the proof rule; "identical" means id-free);
  - §3.1 the MTG row; §3.6 "Best reading";
  - §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files");
  - §4.3 rows `session.py`, `game.py`, `turn.py`, `src/ai/core/*`, `models.py`, `snapshot_recorder.py`;
  - §4.7 rows MTG-9 to MTG-13; §4.12 items 37-42, 89, 91, 98; §5 the rows on fork cost, redeal cost and id order; §7 "Left as they are" (the `game.py` state-based check).
- `docs/draft-door/games/mtg.md` §1 (lines 6-21), §3 "Other decisions" and items 6-7 (lines 84-95), §4 (lines 117-153).
- `docs/draft-door/games/mtg.play.md` break 1 (lines 61-66).
- `docs/draft-door/wave-2/PUZ-schema.md`: "Legal now" (lines 175-183), "How a consuming bot unit uses the file" (lines 211-215).
- Reports:
  - `wave-3/reports/CORE-3.md`: "The shapes as built" (lines 234-293), "The Duel fixture as built" (lines 294-361), "Measured" (lines 362-392).
  - `wave-4/reports/SCP-6.md`: "The port" and "The registry" under "As built" (lines 198-223, 276-292). It is the model of a port and of a registry that plays legacy and port bots in one game.
  - `wave-4/reports/MTG-7.md`, whole: the labels, the combat requests and the `/choice` rule this unit keeps; "Proofs" item 4 (the hang).
  - `wave-4/reports/MTG-6b.md`: "Spree as built" (lines 223-232), "Waterbend as built" (lines 241-248), "Breaks for others" (the cast path's mid-action choices).
  - `wave-4/reports/MTG-19.md`: "The DISCARD census … and the handler" (lines 132-162).
  - `wave-4/reports/INTEGRATION.md`: "Magic" under "Breaks for others" (lines 195-203); "Next owner of `src/engine/game.py`" (lines 178-181); the closing's recordings table (the `mtg` row) and "After the verifier" (the `_declare_blockers` fix).
  - `wave-1/reports/CORE-1.md:154` (the suspend cards and `redeal_pools`).
- The code at `ce560a848`:
  - `src/ai/core/port.py` whole; `fork.py`: `fork` `:91-92`, `fork_for_seat` `:95-100`, `fork_world` `:103-111`, `redeal_pools` `:114-143`, `state_digest` `:228-267`, `closure_census` `:287-319`; `bench.py`: the docstring `:1-66`, `RandomLegal` `:135-146`, `play_port` `:153-179`; `planner.py`'s docstring `:1-63`.
  - `src/ai/scp/registry.py` and `src/ai/scp/port.py`, whole: the models.
  - `tests/ai/core/conftest.py` `_mtg` (`:74-103`) and `tests/ai/core/test_fork.py` `test_fork_cuts_a_live_server_session` (`:86-117`).
  - `src/engine/turn.py`: `run_turn` `:139-204`, `_run_beginning_phase` `:233-266`, `_run_main_phase` `:268-283`, `_run_combat_phase` `:285-319`, `_run_ending_phase` `:345-364`, `_do_cleanup_step` `:407-537`. `src/engine/minecraft_turn.py:105` also calls `_do_cleanup_step`.
  - `src/engine/combat.py`: `run_combat` `:115-137`, `_declare_attackers_step` `:139-237` (it returns before its priority loop when nobody is declared, `:160-167`), `_declare_blockers_step` `:239-295`, `_combat_damage_step` `:306-352`, `_get_legal_attackers` `:461`, `_can_attack` `:514`, `_get_legal_blockers` `:549`, `check_blocks` `:580`, `_block_refusal` `:609`. Read only (MTG-20's file this wave).
  - `src/engine/priority.py`: `run_priority_loop` `:285-426`, `_was_offered` `:439-447`, `_auto_choice_fallback` `:492-510`, `get_legal_actions` `:1346`, `_execute_action` `:3159-3169`, `_handle_cast_spell_sync` `:3181` (pre-supplied targets `:3219-3230`, Spree `:3371-3413`), `_all_players_passed` `:4901`, `_get_next_player` `:4905`, `_check_state_based_actions` `:4918`, `_put_triggers_on_stack` `:4996`. Read only (MTG-20's).
  - `src/engine/game.py`: `_counter_spell_handler` `:751-771`, `_make_uncounterable_handler` `:793-805`, `start_game` `:902-927`, `_resolve_mulligans` `:929-964`, `_default_mulligan_decision` `:966-978`, `_shuffle_hand_into_library` `:980-998`, `_put_cards_on_bottom` `:1000-1041`, `set_mulligan_handler` `:1237-1247`, `create_choice` `:1418-1433`, `submit_choice` `:1435-1482`.
  - `src/engine/stack.py`: `StackItem` `:72-99`, `TriggeredStackItem` `:161-200`, `StackManager.counter` `:546-558`. Read only.
  - `src/engine/pending_choice_helpers.py`: how a choice for a seat in `ai_players` is answered inline (`:82-91`) and `create_choice_and_resolve` `:222-272`. Read only.
  - `src/engine/pipeline/handlers/draw.py`: MTG-19's `_handle_discard` and `_discard_chosen`. Read only.
  - `src/server/session.py`: imports `:23-27`; `_YGO_ACTION_TYPES` `:63-68`; handler wiring `:224-228`; `start_game` `:425-438`; the legal-action list `:595-600`; `handle_action`'s refusal `:871-874`; `_build_action` `:924-949`; `_coerce_action_targets` `:951-996`; `_get_human_action` `:997-1062`; `handle_choice` `:1064`; `_expect_seat_asked` `:1115`; `_get_or_create_ai_engine` `:1444`, `_get_or_create_choice_engine` `:1486`; `_declare_attackers` `:1950-2000`; `_declare_blockers` `:2002-2045`; `_await_combat_choice` `:2070-2115`; `_get_mulligan_decision` `:2117-2166`; the `depths_cost` reads `:2301-2308` and `:2351-2358`; `_auto_paid_mana_action` `:2480`.
  - `tests/ai/mtg/puzzle_setup.py`: `build` `:105`, `legal_now` `:380`, `_priority_actions` `:410-425`, `_target_choices` `:428-450`, `_block_actions` `:458-470`, `_choice_actions` `:473-482`, `_declare_attackers` `:552-579`, `_declare_blockers` `:582-597`, `seat_view` `:602`. Read only.
  - `tests/server/snapshot_recorder.py`: `_waiting_on` `:474-483` and `_play_future_mode` `:531-` (how the Magic recording answers a person's choice). Read only (SRV-3's this wave).
  - `src/decks/served.py` (the 8 served decks).
- The brief writer's probes, in the run's scratch folder under `hd/w5/_plan/mtg/`: `driver_probe.py` (a synchronous driver against `run_turn`), `fork_resume_probe.py` (forks taken mid-turn), `replay_probe.py`, `e2e_probe.py`. MTG-7's `hd/w4/MTG-7/counter_repro.py` and `proof4.py` are there too.

## Files you own

- New `src/ai/mtg/__init__.py` (a docstring, nothing else), `src/ai/mtg/port.py`, `src/ai/mtg/registry.py`.
- `src/engine/game.py`: `_counter_spell_handler`, `_make_uncounterable_handler`, `_resolve_mulligans`, `_put_cards_on_bottom`, and the new mulligan helpers beside them (step 3). Nothing else in it.
- `src/engine/turn.py`: `_do_cleanup_step` and two new helpers it calls (step 2). Nothing else in it.
- `src/server/session.py`: the mulligan and bottom requests; `_YGO_ACTION_TYPES`' `YGO_SPECIAL_SUMMON` entry (`:67`); the legal-action list while a person's own choice is open (`:595-600`); the refusal at `:871-874`; the two `depths_cost` reads; its ruff F findings.
- New tests: `tests/ai/mtg/test_port.py`, `test_driver.py`, `test_fork.py`, `test_redeal.py`, `test_registry.py`; `tests/test_mtg_mulligan_w5.py`; `tests/test_mtg_engine_rules_w5.py`. (The `test_mtg_*` and `tests/ai/mtg/` names give them the mtg marker. No name starts `tests/ai/mtg/test_combat`: that prefix is MTG-10's.)
- Your report: `docs/draft-door/wave-5/reports/MTG-9.md`.

## Scope against the plan's row

1. **`_make_uncounterable_handler` (`game.py:793-805`) is added.** It reads `stack_item.card_id` the same way (`:802`), so a `MAKE_UNCOUNTERABLE` while a trigger is on the stack raises too. It is the same class of bug, in the same block of `_register_*` glue, and no other wave-5 unit edits `game.py`. One helper serves both handlers (step 1).
2. **New helpers in `game.py` and `turn.py`.** The driver of step 5 must run a mulligan and a cleanup a step at a time, with a seat's decision between steps; the async functions run them in one go. So `_resolve_mulligans` and `_put_cards_on_bottom` become a loop over small synchronous steps that the port calls too (step 3), and `_do_cleanup_step` becomes its two halves (step 2). The new functions sit beside the ones the row names, and no other wave-5 unit edits either file (`files.py` counts both whole).
3. **The driver copies the turn's sequence, not its rules.** The row says "`apply` through the priority system". Every action, priority pass, resolution, state-based check, trigger, declaration and damage step goes through the engine's own functions. What the port copies is only their order: `run_turn`'s steps, `run_combat`'s and `_combat_damage_step`'s order, and `run_priority_loop`'s body, about 150 lines in all (a guess, from the probe's size). It must, because a fork is a pickled `Game` and cannot carry the suspended coroutine of a turn; the copy keeps its place on the game instead. The brief writer probed it (`driver_probe.py`, below): on three seeded games of one served pairing (Mono-Red Aggro against Golgari Midrange, seeds 7, 11 and 23, with attacks every turn) the copy played the same game as `run_turn`, turn by turn. The test of step 5 keeps the two equal. Retiring the async sequence needs `turn.py`, `combat.py` and `priority.py` in one unit; a question for the coordinator in the return.
4. **New files beyond the row**: `src/ai/mtg/__init__.py` and the test files above. The planner's `files.py` lists `test_fork`, `test_redeal`, `test_port` and `tests/test_mtg_mulligan_w5.py`; the rest go in your return for it.
5. **`session.py`'s `depths_cost` reads are at `:2301-2308` and `:2351-2358`**, not `:2254-2260` and `:2304-2310` as the row says.
6. **`tests/test_mtg_seat_choices.py::test_combat_declarations_through_action_point_to_the_choice` flips.** It asserts the refusal you delete. Do not edit it (MTG-5's test). Name it in your report: at your head alone the answer is `(False, "Unknown action")`; on the merged head SRV-3's request model refuses the type before the session sees it, so the integration deletes the test (SRV-3's brief, "Tests your change flips", says the same).
7. **`legal` lists enabled actions only.** The engine gives no reason for what it does not offer. A disabled list with reasons is the client's (MTG-14) or a later unit's.

## The contract with MTG-10

Worded the same in MTG-10's brief. Build your half to its words; a change you need is reported, not made.

- An attack is a tuple of `(attacker id, defender id)` pairs; a defender is the defending player's id or a planeswalker's id. A block assignment is a tuple of `(blocker id, attacker id)` pairs; the blockers of one attacker are in declaration order, which is the order the engine assigns that attacker's damage in (`combat.py:385-397`).
- In the port, an attack decision's `Action` holds the attackers in `attackers` and each one's defender at the same index in `targets`; a block decision's `Action` holds the pairs in `blocks`. MTG-11 maps the solver's choice onto these.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **Both turn sequences stay this wave.** MTG-13 (W8) gains `turn.py`, `combat.py` and `priority.py`, moves the server onto your driver and deletes the async copy. Keep the differential test that holds the two equal.
- **No split.** Steps 1 to 4 land first. If the port runs long, your report names the steps left, and MTG-11 (W6, `src/ai/mtg/*`) takes them.
- **MTG-20 adds optional casts** to `get_legal_actions` this wave (a `CAST_SPELL` with `ability_id` `hand:kicker` or `hand:additional`). Your ids carry `ab:<ability_id>`, so the merged head lists them; the wave's integration reruns `tests/ai/mtg` there.

## Do not touch

- `src/engine/{priority,combat,activated,mana,library_search}.py`, `src/engine/pipeline/core.py`, `src/cards/**`, `tests/test_mtg_deck_census.py`, `tests/test_mtg_cast_path_w4.py`, `tests/cards/mtg/`, `frontend/src/components/actions/ChoiceModal.tsx`: MTG-20's this wave.
- `src/ai/mtg/combat.py`, `tests/ai/mtg/test_combat*`: MTG-10's.
- `src/ai/core/*`: read only (SCP-7 edits `fork.py`'s `renumber`). A wider core type you need goes in your report.
- `src/server/models.py`, `frontend/src/types/game.ts`, `src/engine/mode_adapter.py`, `src/server/modes/base.py`, `src/server/routes/*`, `tests/server/snapshot_recorder.py`: SRV-3's. `src/server/modes/mtg.py`: no change is needed.
- `src/engine/pipeline/handlers/{zone,misc}.py`: HS-7's. `draw.py` and every other handler: read only.
- `tests/ai/mtg/{puzzles.yaml,puzzle_setup.py,test_puzzles.py}`: read only. A position your change moves is reported with its cause and fix (PLAN §4.2).
- `src/ai/{engine,evaluator,heuristics,reactive,scoring}.py`, `src/ai/strategies/*`: the legacy bot, read only until MTG-13 deletes it.
- `src/engine/types.py`, `CLAUDE.md`, every frontend file.

## Change

Do the steps in this order and commit each green step on its own. Steps 1 to 4 are the breaks a player meets and come first, so they land even if the port runs long.

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run the neighbours and keep the output: `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_session_w4.py tests/test_mtg_seat_choices.py tests/test_mtg_engine_rules*.py tests/test_mtg_cast_path_w4.py tests/test_mtg_resolution_w4.py tests/test_mtg_priority_rules.py tests/test_mtg_combat_rules.py tests/test_server_pending_choice_flow.py tests/test_summoning_sickness.py tests/ai/core tests/ai/mtg tests/server tests/test_minecraft*.py`.
2. Record every mode to scratch: `python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.base.json` for the ten modes.
3. Reproduce, each with a short probe of your own or the named one:
   - `PYTHONPATH=. python3 <run-scratch>/hd/w4/MTG-7/counter_repro.py` prints `AttributeError: 'TriggeredStackItem' object has no attribute 'card_id'` (the brief writer ran it at `ce560a848`). Then MTG-7's `proof4.py` with seed 20261213 stops at turn 20 on the same error.
   - The same with `MAKE_UNCOUNTERABLE` in place of `COUNTER_SPELL`.
   - A Magic game whose active player holds 9 cards at cleanup keeps 9 (no `DISCARD` in `state.event_log`).
   - A server session (`human_vs_bot`, Magic) never asks the person to keep or mulligan; `game._resolve_mulligans` with a handler that returns a coroutine keeps the hand (the coroutine is truthy, `game.py:951-956`).
   - With a person's pending choice open while they hold priority, `get_client_state(person).legal_actions` holds Pass and their casts.
   - `ruff check --select F --output-format concise src/server/session.py` prints 5 findings: F401 `Player`, `ZoneType`, `GameObject` (`:24-25`) and F821 `AIEngine` (`:1444`, `:1486`). Also count it for `game.py` (32 at the base) and `turn.py` (0), so you add none.
   - The driver probe: `PYTHONHASHSEED=0 PYTHONPATH=. python3 <run-scratch>/hd/w5/_plan/mtg/driver_probe.py 7 12` prints `equal per turn: True`, and `fork_resume_probe.py` (run with `PYTHONPATH=.:<run-scratch>/hd/w5/_plan/mtg`) prints four lines ending `fork == original after 4 turns True`. These are the brief writer's evidence that step 5's design holds at the base.

### Step 1. A counterspell finds its spell (`game.py`)

1. One helper, `_stack_item_for(spell_id)` (name yours), used by `_counter_spell_handler` and `_make_uncounterable_handler`. It returns the stack item whose `card_id` (`getattr`, since a `TriggeredStackItem` has none) equals the id; failing that, a `StackItem` (a spell or an activated ability, not a triggered item) whose `source_id` equals it, as today; failing that, an item whose own `id` equals it. A triggered item is never found by its `source_id`: "counter target spell" names a spell, and a trigger whose source is that spell (a cast trigger) must not be countered in its place.
2. **Regression tests** (`tests/test_mtg_engine_rules_w5.py`), each failing at the base:
   - a `COUNTER_SPELL` naming a spell while a `TriggeredStackItem` sits above it counters the spell, raises nothing and leaves the trigger;
   - a trigger whose `source_id` is the spell's own card id, above the spell: the spell is countered, the trigger stays;
   - the same for `MAKE_UNCOUNTERABLE` (the spell's `can_be_countered` turns False);
   - It'll Quench Ya! cast through the priority loop while a triggered ability is on the stack (build the position, or play MTG-7's seed 20261213 through a server session as `proof4.py` does): the spell resolves, its target is countered unless its controller pays, and the loop goes on to the next decision.

### Step 2. The maximum hand size (`turn.py`)

1. Split `_do_cleanup_step` (`:407-537`) into two synchronous helpers it calls in order:
   - `_discard_to_hand_size()`: in a Magic game (`state.game_mode == "mtg"`), when the active player's hand is over `state.max_hand_size`, emit through the pipeline `DISCARD {'player', 'count': excess, 'reason': 'cleanup'}`. MTG-19's handler (`draw.py`) makes that player choose (`discard` choice, min = max = excess), or discards at once for a seat in `ai_players` by its pick rule. Every other game builds no event, as today: Minecraft's turn manager runs this step (`minecraft_turn.py:105`) with a hand size of 999, and its recording must not move.
   - `_end_cleanup()` (name yours): today's lines `:430-535`, unchanged.
2. `_do_cleanup_step` calls the first; then, in a Magic game, while a pending choice is open for a seat outside `ai_players` and `priority_system.get_human_action` is set, it awaits `get_human_action(<that seat>, [])`. The session's handler waits for the person's `/choice` and returns None (`session.py:1006-1040`); a fork or a harness has no handler and does not wait. Then it calls the second.
3. Grep first which turn managers reach `_do_cleanup_step` (`git grep -n "_do_cleanup_step\|_run_ending_phase" HEAD -- src`); write the list in your report.
4. **Regression tests**, each failing at the base:
   - a person with 9 cards at their cleanup, in a server session, is asked a `discard` choice of 2; answering it discards the two chosen, and the next turn begins;
   - a seat in `ai_players` with 9 cards discards 2 at once, by MTG-19's pick rule;
   - with 7 cards nothing is asked; a Minecraft game's cleanup emits no `DISCARD` (a guard).

### Step 3. Your own mulligan and bottom cards (`game.py`, `session.py`)

1. **`game.py`.** Make the London mulligan (`_resolve_mulligans`, `:929-964`) a loop over synchronous steps the port's driver also calls. A suggestion: `_mulligan_deal(pid)` (draw `opening_hand_size`), `_mulligan_take(pid)` (`_shuffle_hand_into_library` and count it), `_mulligan_default_bottom(pid, n) -> list[str]` (today's scoring of `:1017-1033`, unchanged), and `_put_cards_on_bottom(pid, card_ids)` (moves exactly the named hand cards to the bottom, in that order, and refuses a card not in the hand; `_resolve_mulligans` checks that the count is the number of mulligans taken). `_resolve_mulligans` then: deal; ask the keep (await the handler's result when it is awaitable, the way `_get_player_attacks` does at `combat.py:712-716`); after a keep with N mulligans taken, ask the bottom cards through `getattr(self, "get_mulligan_bottom", None)` (awaited when awaitable), else the default pick. With no handler the default keep rule stays `_default_mulligan_decision`. A harness that sets neither handler plays exactly as today.
2. **`session.py`.** For a Magic person (`player_id in self.human_players`, `game_mode == "mtg"`), `_get_mulligan_decision` returns a coroutine that asks a `mulligan` choice and waits for `/choice`; `self.game.get_mulligan_bottom` (set beside the other handlers, `:224-228`) asks a person a `mulligan_bottom` choice and gives a bot seat the default pick. Build both on `_await_combat_choice`'s mechanism (`:2070-2115`), generalised to take `min_choices` (it fixes 0): the pending choice goes out in every client state, `_mark_seat_asked` is called, and MTG-7's `handle_choice` rule holds. Options carry `id` and `label`: `[{"id": "keep", "label": "Keep 7"}, {"id": "mulligan", "label": "Mulligan to 6"}]` (Keep first: the recorder answers a choice with its first options, `snapshot_recorder.py:544-550`, so the recording keeps its hand), and for the bottom each hand card `{"id", "label": <name>}`, min = max = N. A bot seat keeps today's land-count rule (`:2142-2166`); Minecraft's path (`:2133-2140`) is unchanged.
3. **Regression tests** (`tests/test_mtg_mulligan_w5.py`), each failing at the base: a person in a seeded Magic session is asked to keep or mulligan before turn 1; answering "mulligan" deals 7 new cards and asks again; keeping then asks which one card goes to the bottom, and the card chosen is the library's last; the person's opening hand is 6. A bot seat in the same session is asked nothing. A choice answered with two cards when one is due is refused with the validator's reason and stays open.

### Step 4. The session's list while a choice is open, and dead code (`session.py`)

1. `get_client_state` (`:595-600`) sends a person no legal action while their own pending choice is open (`self.game.get_pending_choice_for_player(player_id)`). **Regression test** (`tests/test_mtg_engine_rules_w5.py`, failing at the base): a person whose own choice is open holds priority and is sent `legal_actions == []` and the choice.
2. Delete `"YGO_SPECIAL_SUMMON"` from `_YGO_ACTION_TYPES` (`:67`; SRV-3 deletes the request type and YGO-5 the mode's branch this wave).
3. Delete the refusal at `:871-874` (SRV-3 deletes the two action types). See "Scope" item 6 for the test it flips.
4. Delete both `depths_cost` reads (`:2301-2308`, `:2351-2358`) and the `depths_cost=` arguments that pass them (`:2345`, `:2379`): no card definition has the attribute (`git grep -n "depths_cost" HEAD -- src/cards` prints nothing), so both always give `{}`, the model's default (`models.py:321`), and the Depths mode sets the field itself (`depths_mode.py:433`).
5. The five ruff findings: drop the three unused imports, and import `AIEngine` under `TYPE_CHECKING` for the two string annotations.
6. Proof: `ruff check --select F src/server/session.py` prints nothing; the Depths recording does not move (step 0.2's file against your head's).

### Step 5. The driver (`src/ai/mtg/port.py`)

The shape. Names are suggestions; the protocol is `src/ai/core/port.py:104-140`.

```python
class MTGPort:                                     # a GamePort over the shared Game in mode "mtg"
    def start(self, game) -> None                  # from decks loaded and shuffled to the first decision
    def adopt(self, game, kind: str) -> None       # a game built at a decision (the puzzle loader's) gets its cursor
    def decision(self, game) -> Optional[Decision] # the cursor's decision; None when the game is over
    def legal(self, game, d) -> list[Action]
    def apply(self, game, a) -> Result             # take a, then advance to the next decision
    def view(self, game, seat) -> View
    def outcome(self, game) -> Optional[Outcome]
    def known_lists(self, game) -> dict[str, list[str]]
    def redeal(self, fork, seat, rng) -> None
    def facts(self, game) -> dict
PORT = MTGPort()
```

1. **The cursor.** A JSON-able dict on the game's state (for example `game.state._mtg_port`), pickled with every fork: the segment of the turn, whether a priority window is open, the loop's last-actions log (`run_priority_loop`'s `action_log`, `:308`, `:351-366`), the first strikers of this combat, the mulligan's progress, and the open decision (seat and kind). Nothing else lives outside the game; the port object holds no game state.
2. **Segments**, in `run_turn`'s order and with its exact bookkeeping (`turn.py:147-175`, `:202`): turn start, untap, upkeep, draw (the first player skips the first draw, `:253-258`), main 1, beginning of combat, declare attackers, declare blockers, first-strike damage, combat damage, end of combat (attacking and blocking flags cleared, `:310-317`; extra combats, `:187-191`), main 2, end step, cleanup, turn end. Each calls the engine's own step functions: the turn manager's `_set_phase`, `_set_step`, `_emit_turn_start`, `_do_untap_step`, `_emit_step_start`, `_do_draw_step`, step 2's cleanup halves, `_emit_turn_end`; the combat manager's `reset_combat`, `_get_legal_attackers`, `_declare_attackers_step`, `_declare_blockers_step`, `_get_first_strike_creatures`, `_get_regular_damage_creatures`, `_deal_combat_damage`. These are `async` but await nothing that suspends; drive each with one `send(None)` and raise if it suspends (the probe's `run_sync`). `_declare_attackers_step` and `_declare_blockers_step` end in a priority loop: run them with the declarations the decision chose as the combat manager's handlers and `run_priority_loop` shadowed by a no-op on the instance, restored at once, then open the driver's own window. Keep `combat.py`'s early returns exactly: no window after attackers when none is declared (`:160-167`), a window after blockers always.
3. **The window** is `run_priority_loop`'s body (`:294-426`) as a step function: on opening, state-based actions, triggers, passes cleared, priority to the active player; each step, state-based actions and triggers, game over closes it, a pending choice of a seat in `ai_players` is answered with `_auto_choice_fallback` and `submit_choice` (as `:333-339`), a pending choice of any other seat is that seat's decision, then the priority holder's legal actions. A pass, a resolution, a refusal and the "same action eight times" forced pass behave as `:368-426` does.
4. **Decisions.** `advance(game)` runs segments and window steps until one of these, which it stores in the cursor:
   - `mulligan` (keep or mulligan) and `choice` (the bottom cards) during `start`;
   - `choice` or `target` for a pending choice of a seat outside `ai_players` (`target` when its `choice_type` is `target` or `target_with_callback`);
   - `attack` for the active seat when it has a legal attacker; `block` for a defending seat with at least one block `combat._block_refusal` takes (the session's rule, `session.py:2015-2028`);
   - `main` (the active seat, a main phase, an empty stack) or `respond` (any other priority) only when the holder has an action other than Pass and the mana abilities auto-pay taps (`ManaSystem.taps_when_paying(source)`, the rule of `session._auto_paid_mana_action`, `:2480`); otherwise the driver passes for it, as a person's "no actions" auto-pass does.

   A seat in `ai_players` (the legacy bot in the registry) still gets its priority, attack, block and mulligan decisions through the port; only its pending choices are answered by the engine, as in the server.
5. **The differential test** (`tests/ai/mtg/test_driver.py`). The two must play one game:
   - path A: `TurnManager.run_turn` with both seats as persons are wired in the server (`get_human_action`, the attack and block handlers; a person's pending choice answered with `submit_choice` and None returned, as `session._get_human_action` does), each answering with one deterministic test policy: first land, else the first cast with its first legal targets, else pass; every legal attacker at the opponent; no block; a choice's first `min_choices` options;
   - path B: the port, from `start`, with a bot that answers each port decision by the same policy;
   - six seeded games of served-deck pairings to the end or 30 turns: the id-free `state_digest` after every turn and the final sequence of event types are equal. A difference is a defect of the driver; find it, do not loosen the test.

   The brief writer's `driver_probe.py` does this at the driver level (no port API) and matched on seeds 7, 11 and 23 (12, 9 and 13 turns, Mono-Red Aggro against Golgari Midrange). Its last-line output is `equal per turn: True`.

### Step 6. The actions (`legal`, `apply`, and the rest)

1. **`legal(game, d)`** lists, in the engine's order (never sorted by a raw id):
   - `main`/`respond`: Pass, then each action of `get_legal_actions(seat)` but the auto-paid mana abilities. A cast is complete: one action per legal choice of targets for a card with `target_requirements` (the loader's reading, `puzzle_setup.py:428-450`, with its `_MAX_LISTED` of 4,096), per X from 0 to the most it can pay (`_max_affordable_x`, `priority.py:2428`) for an X spell the engine does not bake, and per affordable set of Spree modes with each mode's targets (`spree.castable_spree_modes`, `:188`, and `spree_mode_targets`, `:174`). These are the fields the engine reads when they are supplied (`action.targets`, `x_value`, `data["spree_modes"]`, `data["spree_targets"]`), so the cast asks nothing it was told. Anything it still asks (waterbend help, a cost's tap or sacrifice choice, a kicker prompt until MTG-20 lands) comes back as a `choice` decision of the same seat.
   - `attack`: every assignment of each legal attacker to nothing, the defending player or one of that player's planeswalkers that `_can_attack` allows, capped at 4,096 in a stable order (fewest attackers first). `Action.attackers` and `targets` as the contract says.
   - `block`: every assignment of legal blockers that `check_blocks` accepts whole (the loader's `_block_actions`), capped at 4,096. A position over a cap lists the first 4,096 in that order; count how often it happened in step 9's runs.
   - `choice`/`target`: each selection the pending choice allows (the loader's `_choice_actions`), with labels from the options; `mulligan`: `keep` and `mulligan`.
2. **`Action` ids** are the action's whole encoding, so `apply` decodes the id and never trusts the other fields: for example `cast:<card>|ab:<ability_id>|x:3|m:0,2|t:<id>,<id>;<id>`, `land:<card>`, `act:<source>|ab:<ability_id>|t:…`, `pass`, `attack:<a>><d>,…`, `block:<b>><a>,…`, `choose:<option id>,…`, `keep`, `mulligan`. Ids inside are the engine's (stable within a game and its forks; the planner replays a line in another world by these ids, `planner.py:30-35`). Labels are the engine's description plus target names.
3. **`apply(game, a)`** checks the action against the open decision and refuses with the engine's reason and no change (`Result(False, reason)`): a priority action not offered (`_not_offered_reason`) or refused "nothing happened"; an attacker `_can_attack` refuses; blocks `check_blocks` refuses (its reason); a selection the choice's validator refuses (`submit_choice`'s message). Otherwise it takes it through the engine (the window's action path; `submit_choice`; the declare steps; the mulligan steps), advances to the next decision and returns `Result(True, "", <event type names from the action to the next decision>)`. The port does not offer an action the eight-in-a-row rule would turn into a pass.
4. **`view(game, seat)`**: life, mana pools, hand (names for the seat, a count for the other), library counts, battlefield (name, controller's seat, tapped, power, toughness, damage, counters, keywords; an opposing face-down card as "a face-down card"), graveyards, exile (face-down cards hidden from the other seat), the stack (names, controllers' seats, targets by name), phase, step, turn, active and priority seats, combat pairs, the seat's own open choice, and the cards it has seen (step 7). No object id.
5. **`outcome`**: the winner's seat id from `game.get_winner()`, the cause from the last `PLAYER_LOSES` event's `reason`, and `state.turn_number`.
6. **`known_lists`**: per seat, the sorted names of every non-token card it owns, in any zone.
7. **`facts`**: what `state_digest` cannot read: the cursor, phase, step, turn, active and priority seats, passed seats, lands played this turn, each mana pool, the stack items (kind, source name, controller, chosen targets), the pending choice (type, seat, option ids, min, max), the combat pairs. JSON values only; ids inside are renumbered by the digest's walk (`fork.py:240-248`).
8. **`chance`**: an action is `chance` when what follows it reveals something hidden: it casts, plays or activates a card in `CHANCE_CARDS`, or it is a Pass that resolves a stack item whose source is one, or it is `keep`/`mulligan`. Build `CHANCE_CARDS` from behaviour, as SCP-6 did: a census test casts, plays or activates every served card once on a fork of a fixed position with a spy on `_get_rng` and on `DRAW`, library-search, scry, surveil, mill, `SHUFFLE` and reveal events; the cards that drew one equal `CHANCE_CARDS`. Triggers of other permanents (a landfall draw) are a limit: name it.
9. **Tests** (`tests/ai/mtg/test_port.py`):
   - over seeded `RandomLegal`-against-`RandomLegal` games of four served pairings through `bench.play_port`, no action `legal` lists is refused, every game ends or reaches the cap with no error, and every action id `legal` lists decodes to the action `apply` takes;
   - an action not offered, an illegal attacker and a refused block are each refused with a reason and leave `state_digest(game, PORT.facts(game))` unchanged;
   - for every position of `tests/ai/mtg/puzzles.yaml`, `adopt` on the loader's `build`, then the port's actions projected to the loader's normalized fields equal `legal_now` (an attack at the player; Spree and X collapse to their cast). The two are independent readings of one rule;
   - the chance census;
   - `view` names no card hidden from its seat and holds no object id.

### Step 7. Redeal (`redeal`)

1. What is hidden from `seat`: the opponent's hand and library, the order of the seat's own library, and face-down cards it cannot see (Doomsday Excruciator, served in UB: "each player exiles all but the bottom six cards of their library face down"). Pool them with `redeal_pools`: `[[library_<seat>], [hand_<opp>, library_<opp>]]`, plus the opponent's face-down exiled cards with the rest of `exile` pinned.
2. **Pinned**: every card the seat has seen where it still is, which the port records from the choices it surfaces (the options of a scry, surveil, look-at-the-top, search or reveal choice, and an opponent's hand shown by Duress) in the cursor, keyed by zone and place. A card seen on top that is still on top stays there in every world.
3. **Tests** (`tests/ai/mtg/test_redeal.py`):
   - PLAN §1.3's two: over 50 redeals each library's top 5 and the next 3 draws of `state._rng` match the true game's no more often than chance; two true states with one view (the opponent's hand and library swapped, the seat's library rotated) give the same redealt `state_digest(world, PORT.facts(world))` from one `rng`;
   - a scried card kept on top stays on top in every world; a card Duress showed stays in the opponent's hand;
   - the Temporal Horizons suspend cards (CORE-1, `wave-1/reports/CORE-1.md:154`): on the core's MTG fixture deck (`standard_decks.MONO_RED_AGGRO`, as `tests/ai/core/conftest.py:84` loads it), a suspend card a redeal deals from library to hand is castable from the hand in the world, one dealt into the library runs no handler, and play goes on;
   - the redeal's cost is recorded.

### Step 8. Fork, replay and resumption (`tests/ai/mtg/test_fork.py`)

PLAN §1.3's port tests, on seeded `RandomLegal` games through the port:

1. after 8 turns `closure_census(fork, game)` is `(0, n)`;
2. stepping the fork two turns through the port leaves the original's `state_digest(game, PORT.facts(game))` unchanged;
3. a fork of a game held by a live `GameSession` with a pending person's action holds no session, future or event (copy `tests/ai/core/test_fork.py:86-117`'s method), and the port plays on from it;
4. **resumption**: forks taken at a `main` decision, at a `respond` with a spell on the stack, at an `attack`, at a `block` and at an open `choice`, each then given the same actions as the original for two turns, have equal digests at every decision (the brief writer's `fork_resume_probe.py` does this at the driver level);
5. **replay**: the same seeded game in two processes with `PYTHONHASHSEED` 1 and 2 gives the same digest at every decision (`replay_probe.py` measured this for `run_turn` at the base);
6. costs, recorded at turns 4, 8 and 12: a fork's round trip (fail above 15 ms at turn 8, PLAN §1.3; the brief writer measured 5.6-6.5 ms at turn 12 of the core's fixture at the base), and `apply` and `legal` at p50 and p95. MTG-11 budgets its search on these; write them in your report beside the machine's load average.

### Step 9. The registry (`src/ai/mtg/registry.py`)

Model it on `src/ai/scp/registry.py`.

1. `GAME = "mtg"`. `pairings()`: every pair of the 8 served decks (`src/decks/served.py`), mirrors included, seat-0 deck first in `ALL_DECKS` order (36). `deck_list(deck)`: one name per copy.
2. **Rungs**: `legacy` (`AIEngine(MidrangeStrategy(), "hard")`, today's hard tier, the server's strategy), `legacy-medium`, and `random` (`RandomLegal(seat, bot_rng(seed))`). The new bot's `regular` and `hard` are MTG-11's.
3. **`build_match`** deals as `tests/ai/core/conftest.py:74-92` does, with `rng_seed` the game's seed and the global `random` seeded from it (the legacy bot draws from it, `src/ai/engine.py:132`, `:1230`), and returns `Match(game, bots)` with the bots kept off the game.
   - **All legacy**: both seats in `ai_players` with the `AIEngine` handlers wired as `conftest.py:93-101` does, played with `run_turn`, each handler call metered. The mulligan is the engine's default (`_default_mulligan_decision`), not the session's land-count rule: say so in the docstring.
   - **Any port bot**: `PORT.start`, then `bench.play_port`. A legacy seat is in `ai_players` (its choices are the engine's) and is asked through a thin `decide` that hands `AIEngine` the engine's own legal list (`get_attack_declarations`, `get_block_declarations` at those decisions), and maps its answer to the port's action id. A legacy answer the port does not list is applied by its id all the same (its targets are the bot's own).
4. **Caps**, measured and written in the docstring: `turns` = ceil(1.5 × the longest finished game) over legacy-against-legacy on every pairing with two seeds to a cap of 60; `decisions` = ceil(1.5 × the most bot calls) over those games and 20 `random`-against-`random` pairs.
5. `casts`, `in_play`, `digest` as the SCP registry has them (casts from `CAST`/`SPELL_CAST` and land plays by controller seat; the digest of the event log with ids renumbered).
6. **Tests** (`tests/ai/mtg/test_registry.py`): one pair of each rung against `legacy` finishes with no error; a pair of `random` against `random` replays identically under two `PYTHONHASHSEED`s, ids renumbered; `tests/ai/core/test_bench.py` passes unchanged.
7. **Runs** (reported, not gated; `nice -n 19`, one at a time; a run over 10 CPU-minutes goes to the Linux box as "Rules" says): `python3 scripts/ladder.py run --game mtg --a legacy --b legacy-medium --pairs 36 --out <scratch>/legacy.json` and `--a random --b legacy --pairs 36` (each pairing once). Report shares with intervals, causes of the games' ends, the per-deck table, `timing`, and how often a cap of step 6.1 was met.

## Open items the planner gave this unit

Reproduce each first (step 0).

| # (§4.12) | Item | Found by | Step |
|---|---|---|---|
| 37 | A counterspell while a trigger is on the stack hangs the match (`game.py:764`) | MTG-7 | 1 |
| 40 | Magic enforces no maximum hand size (`turn.py:412-428`) | MTG-19 | 2 |
| 41 | The cast path asks `spree`, `target` and `tap` choices mid-action; the port answers them | MTG-6b | 6.1 (supplied with the cast), 5.4 (what is still asked) |
| 42 | A person whose own choice is open is sent the priority list | MTG-7 | 4.1 |
| 89 | `session.py`'s `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` refusal | MTG-7 | 4.3 |
| 91 | `session.py` reads `card_def.depths_cost`, which no card has | DEP-7 | 4.4 |
| 98 | `session.py`'s ruff F findings | the wave-4 closing | 4.5 |
| §4.11, YGO-4 | `session.py`'s `YGO_SPECIAL_SUMMON` entry | YGO-4 | 4.2 |
| §4.8 | The redeal test holds the Temporal Horizons suspend cards | CORE-1 | 7.3 |

Also placed here by the row: the person's keep-or-mulligan and the bottom choice, moved from MTG-5 (step 3).

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: `git diff <base>..HEAD -- <that step's source files> | git apply -R`, run the tests, `git checkout -- <those files>`. Paste both runs for steps 1 to 4, with each base failure's assertion. A guard that passes at both says so in its docstring.
2. **The differential** (`tests/ai/mtg/test_driver.py`): six games equal turn by turn.
3. **The port**: `tests/ai/mtg` passes, the puzzle tests included; give the fork, `apply` and `legal` times and the redeal's cost.
4. **The ladder**: step 9.7's two runs finish with no error.
5. **The neighbours** of step 0.1 at your head: each passes, or its change is named with its cause and the expectation it should now hold.
6. `python3 -c "import src.server.main"` exits 0; `ruff check --select F` on `session.py` prints nothing, and on `game.py`, `turn.py` and your new files shows no finding step 0 did not.
7. `scripts/ci_quick.sh --base <wave-5 base> mtg` escalates to the full suite (`game.py`, `turn.py` and `session.py` are shared); it cannot exit 0 while the base's failures stand, so proof 8 shows it green.
8. **suite_diff** (PLAN §2.1) against the base files the run's prompt names. Each difference is one of: your new ids, all passed; the `[mtg]` recording, changed on purpose; `test_combat_declarations_through_action_point_to_the_choice` (Scope item 6); any other id, named with its cause and the expectation it should now hold. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- How the server plays a Magic game but for the four player-facing changes above; how the legacy bot chooses.
- Every other game: the nine other recordings equal step 0's, and Minecraft's cleanup does as before.
- The puzzle file's positions and every `tests/ai/*/test_puzzles.py` outcome.
- `src/ai/core/*`, and `state_digest(g) == state_digest(g, {})`.
- A harness that calls `_resolve_mulligans` with no handler, or `_do_cleanup_step` with no hand over the limit, plays as today.

## Recordings

The Magic recording changes on purpose: the person is now asked to keep (one decision point more at the start, answered Keep), is sent no legal action while their own choice is open (Winternight Stories' discard), and discards at cleanup if the recorded game reaches 8 cards. Record Magic to scratch after steps 1 to 4 and at your head (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`), compare each with step 0's, every snapshot and path, and name each difference with its cause and step. Run all ten recording tests at your head: every mode but Magic passes. Do not commit a recording; list `test_client_state_matches_recording[mtg]` as changed on purpose (PLAN §4.2). MTG-20 may change the Magic recording this wave too.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no compatibility alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Step 9's runs go one at a time under `nice -n 19`; a run over 10 CPU-minutes goes to the Linux box the owner allowed for HYPERDRAFT jobs (PLAN §4.11, §6 ask 9) through a copy of the coordinator's `hd/remote_suite.sh` with its run line changed (SCP-6's `hd/w4/SCP-6/remote_ladder.sh` is one), at its low priority, leaving everything else on the box alone. Start no other long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`).
- **Deleting a name.** Grep the HEAD tree first: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Keep scratch files, XML, JSON runs and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's reproductions, and the same probes at your head.
- As built: the port's signatures; the cursor's keys; the segment list; the decision table; the `Action` id grammar; what `legal` supplies with a cast and what is still asked (per served card, from step 6.8's census position: which casts or activations open a `choice`); `CHANCE_CARDS` and how the census found it; the `view`'s keys; the `facts`' keys; what `redeal` pools and pins; the registry's rungs, its legacy driver, `CAPS` and how they were set.
- The turn managers that reach `_do_cleanup_step` (step 2.3).
- Step 8's costs with the load average; step 9.7's numbers; how often each cap of step 6.1 was met.
- Every test id added, deleted or changed in outcome, with the reason; each difference in the Magic recording with its cause and step; the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include, for the coordinator: the turn's sequence now lives in two places (step 5), which unit should hold `turn.py`, `combat.py` and `priority.py` together to make the server run the driver; and any core change the port needed.
