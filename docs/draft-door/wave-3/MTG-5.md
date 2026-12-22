# MTG-5: The human seat chooses: attacks, blocks and costs; refused moves say why

Wave 3. Runs beside MTG-6 and MTG-17 (disjoint files). Depends on MTG-2, MTG-3 (wave 1), MTG-8, MTG-16 and SRV-2 (wave 2), all merged on `hd-bots`. Later units that need it: MTG-7 (W4, the client's combat and choice screens, reading the requests this unit adds), MTG-6b (W4, owns `priority.py` next), MTG-9 (W5, the port, whose `apply` goes through the priority loop this unit makes honest). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-5, with two changes made by the brief writer (see "Scope against the plan's row"). Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for normal mechanics that work as printed: you choose your attackers and blockers, a card costs what it says, and a refused move says why. In Magic today the server plays the human seat's combat for it, a refused move silently passes the turn, and 17 abilities are refused because their cost needs a choice the engine cannot ask for. This unit gives the human seat those choices and makes the priority loop answer honestly.

What a player or a caller sees when it is done:

- **You choose your attackers and your blocks.** Today `session._get_attacks` (`session.py:1900-1921`) attacks with every legal creature and `_get_blocks` (`:1923-1943`) pairs the first blocker with the first attacker, for every seat (`mtg.play.md` break 1, lines 61-68: the bot's 6/7 blocked a 1/2). After: a human seat gets a pending choice at the declare-attackers step and at the declare-blockers step, and the engine refuses an illegal declaration with its reason. An AI seat declares through `AIEngine.get_attack_declarations` and `get_block_declarations` (`src/ai/engine.py:167`, `:226`), so the bot no longer throws creatures into losing attacks.
- **A refused move says why and keeps your priority.** Today the priority loop turns an action that does nothing into a pass (`priority.py:358-384`) and the server answers "Action accepted" (`session.py:908`) whatever happened (`mtg.play.md` break 10, line 121: "Activate Zhao" moved the step). An action type the server does not know becomes a pass (`session.py:929`). After: an action that is not on the list the engine offered, or that changes nothing, is refused with a reason, and the same player still has priority.
- **No developer text.** "Waiting for pending choice; use /choice" (`session.py:878`, `mtg.play.md` break 17, line 154) becomes words a player would say.
- **Costs that need a choice ask for it.** Today a typed sacrifice ("Sacrifice a creature": Vampiric Rites, `foundations.py:13115`; "Sacrifice a land": Ripchain Razorkin, `duskmourn.py:8132`) is offered and paying it sacrifices nothing (`activated.py:664-741` has no branch for it), "Exile a card from your graveyard" takes the first one (`:695-724`), and 17 abilities are refused (MTG-16, below). After: the engine asks the controller which permanent to sacrifice or tap, which creature takes the Blight counter, which graveyard card to exile, which counter to remove, through one pending choice, for a person or a bot seat. A choice with exactly as many candidates as the cost needs is paid without asking (no chooser with one choice).
- **A creature that just arrived waits, by one rule.** `activated.can_pay_activation` reads the summoning-sickness flag (`activated.py:455-465`), so an ability is refused or offered by a flag only `run_turn` keeps (MTG-8's hand-stamped probe is offered nothing), and `CombatManager._can_attack` keeps its own copy of the turn-start rule (`combat.py:520-533`). After: both call `mana.summoning_sick` (`mana.py:951-964`).
- **Planeswalkers count once.** The text loyalty path writes the loyalty and also emits `COUNTER_ADDED`/`COUNTER_REMOVED`, which the counter handler applies again, so Ugin, Eye of the Storms' `+2` takes loyalty 6 to 10; and Ral, Crackling Wit is offered both its text and its registered loyalty abilities (`priority.py:2401-2427`, `:4175-4224`). After: one count, one offer each.
- **Indestructible works.** No engine path reads it: an indestructible 2/2 dealt 2 damage dies (`priority.py:4584-4590`). Two served cards grant it (Sapling Nursery and Vivien Reid's emblem, Mono-Green Landfall). After: lethal damage does not destroy it.
- **The board shows printed keywords.** The client's `keywords` (`session.py:2139`, `:2186`) reads `characteristics.keywords`, which holds keyword dicts only, so a real-set flyer whose Flying is printed in its text is sent with no keywords (ENG-ZONE). After: it is sent with `flying`.
- **Less code.** `session._serialize_cats_state`, the `CATS_KNOCK_OVER` entry, `session.handle_hs_action`, `_get_attacks` and `_get_blocks` are deleted.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1, the MTG row; §3.6 ("Best reading"); §4.2 ("Machine", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"); §4.3, rows `session.py`, `priority.py`, `combat.py`, `tests/test_fae_but_mid_interceptors.py`, `tests/test_server_hearthstone_match_create.py`; §4.7, rows MTG-5, MTG-17, MTG-7 and MTG-9; §4.9 rows 7, 23, 42-46, 50 and 66.
- `docs/draft-door/games/mtg.md` §3 items 1 and 7 (lines 91, 97), §6 items 1, 2 and 4 (lines 203-206), §7 units 8, 9 and 11 (lines 232-235). `docs/draft-door/games/mtg.play.md` breaks 1, 8, 10 and 17 (lines 61-68, 110-116, 121-123, 154-156) and "Why a move was refused" (line 188).
- Wave-2 reports: `wave-2/reports/MTG-16.md` whole (the refused abilities, the typed sacrifice, the counter mark `paid_as_cost`, the text loyalty count); `wave-2/reports/MTG-8.md` ("Summoning sickness", "Not done", "Breaks for others"); `wave-2/reports/ENG-ZONE.md` ("Readers of `characteristics.keywords`", "Breaks for others"); `wave-2/reports/SRV-2.md` (step 3's answer contract `human_action_result`, `finish_match`); `wave-2/reports/CATS-3.md` (the knock-over names it left in `session.py`); `wave-2/reports/INTEGRATION.md`, "Breaks for others" under MTG-5 and MTG-6, and the closing's "Test expectations the units named, applied" (the four FBM tests and why two are strict xfails naming this unit).
- The code:
  - `src/server/session.py:90-92` (`_CATS_ACTION_TYPES`), `:220-229` (`__post_init__`: the handlers), `:447-466` (`finish_match`), `:495-716` (`get_client_state`), `:828-910` (`_handle_action_body`), `:912-914` (`handle_hs_action`), `:916-936` (`_build_action`), `:984-1045` (`_get_human_action`), `:1047-1081` (`handle_choice`), `:1394-1434` (`_get_or_create_ai_engine`), `:1900-1943` (`_get_attacks`, `_get_blocks`), `:1945-1994` (`_get_mulligan_decision`, read only), `:2098-2196` (`_serialize_permanent`, `_serialize_card`), `:2258-2260` (`_serialize_cats_state`).
  - `src/server/modes/mtg.py` whole (66 lines).
  - `src/engine/priority.py:246-387` (`run_priority_loop`, the no-op rule at `:358-384`), `:389-411` (`_get_player_action`), `:413-432` (`_auto_choice_fallback`), `:940-1100` (`_handle_activate_registered_ability_sync`), `:1102-1120` (`_notify_action_processed`), `:2235-2453` (`_get_activatable_abilities`; the text loyalty offer at `:2401-2427`), `:3045-3792` (`_continue_cast_spell_with_additional_costs`: the spell path's sacrifice, tap, exile and remove choices, the model for this unit's), `:3793-4398` (`_handle_activate_ability`; the text loyalty execution at `:4175-4224`), `:4532-4607` (`_check_state_based_actions`), `:4643-4707` (`ActionValidator`, which nothing in `src` calls; `src/engine/__init__.py:93`, `:213` export it).
  - `src/engine/activated.py:146-168` (`_COUNTER_REMOVE_RE`, `UnreadableCostStep`), `:188-266` (`parse_activation_cost`), `:415-542` (`can_pay_activation`), `:544-741` (`pay_activation_cost`).
  - `src/engine/combat.py:113-135` (`run_combat`), `:137-235` (declare attackers), `:237-292` (declare blockers), `:502-546` (`_can_attack`), `:579-606` (`check_blocks`), `:703-726` (`_get_player_attacks`, `_get_player_blocks`).
  - `src/engine/casting_costs.py:99-121` (`CostStep`), `:265-280` (the phrase regexes), `:282-346` (`parse_cost_expression`), `:349` on (`_parse_single_phrase`), `:549` (`eligible_battlefield_permanents`). Read only.
  - `src/engine/mana.py:951-964` (`summoning_sick`). Read only: MTG-17 owns `mana.py` and keeps this signature.
  - `src/engine/types.py:1483-1523` (`PendingChoice.validate_selection` and its `callback_data["validator"]` hook). Read only.
  - `src/engine/game.py:928-963` (`_resolve_mulligans`, which calls the mulligan handler without awaiting it) and `:1487-1530` (`submit_choice`). Read only: ENG-RNG owns `game.py` this wave.
  - `src/engine/planeswalker.py:76-80`, `:88-214` (registered loyalty abilities, `is_loyalty`), `:289-328` (the double-decrement workaround MTG-17 deletes this wave). Read only.
  - `tests/test_fae_but_mid_interceptors.py:2438-2511` (`_activate`, `_xfail_until_cost_choice`, `_assert_offered`, `_assert_refused`), `:3049-3066`, `:3268-3287`, `:3316-3333` (the four tests).
  - `tests/server/snapshot_recorder.py:257-267` (`_mtg_move`), `:443-452` (`_waiting_on`), `:498-529` (how a pending choice is answered). Read only.

## Files you own

- `src/server/session.py`
- `src/server/modes/mtg.py`
- `src/engine/priority.py`
- `src/engine/activated.py`
- `src/engine/combat.py`: only `_get_player_attacks` and `_get_player_blocks` (`:703-726`) and the turn-start rule in `_can_attack` (`:520-533`). Scope change: the plan's row gives `combat.py` to MTG-17 this wave; see below.
- `tests/test_fae_but_mid_interceptors.py`: only `test_card_gristle_glutton`, `test_card_scarblade_elite`, `test_card_scarblade_scout`, `test_card_brion_stoutarm`, and the helper `_xfail_until_cost_choice` (`:2485-2491`), deleted once nothing uses it.
- `tests/test_server_hearthstone_match_create.py`: only the call at `:366` and the comment at `:368`.
- New: `tests/test_mtg_seat_choices.py` (the session: combat requests, refusals, keywords sent, the deleted names) and `tests/test_mtg_cost_choices.py` (the engine: cost choices, the turn-start rule, loyalty, indestructible). Both names give the mtg marker (`tests/conftest.py`).

## Scope against the plan's row

Two changes, made by the writer of this brief (who also writes MTG-17's), each with its reason. The coordinator is told in the return.

1. **`combat.py` moves from MTG-17 to this unit.** A human's declaration is a pending request, so its handler must be awaited, and `_get_player_attacks` and `_get_player_blocks` call the handler without awaiting it (`combat.py:709-713`, `:722-726`). A coroutine returned there is used as the declaration list. No session-only design avoids this. The turn-start rule in `_can_attack`, which the row gave MTG-17, comes with the file. MTG-17 keeps `mana.summoning_sick`'s signature and touches no `combat.py`.
2. **The human mulligan is not in this unit.** `game._resolve_mulligans` calls the handler and reads its result at once (`game.py:949-950`); a coroutine there counts as "keep" and is never awaited. ENG-RNG owns `game.py` this wave and its brief leaves the mulligan loop (`:930-977`) to MTG-9. So "the human keeps or mulligans" goes with the bottom choice to MTG-9 (W5), which already owns `_put_cards_on_bottom` and the session's bottom request; it needs `_resolve_mulligans` too. Do not change `_get_mulligan_decision` (`session.py:1945-1994`) in this unit.

## Do not touch

- `src/engine/mana.py`, `src/engine/planeswalker.py`, `src/engine/cast_permission.py`, `src/engine/mtg_legal_actions.py`, `src/ai/engine.py`, `src/cards/interceptor_helpers.py`, `tests/test_mtg_mana_rules.py`: MTG-17 this wave. MTG-17 deletes the planeswalker workaround (`planeswalker.py:289-328`), which today zeroes a planeswalker's own `COUNTER_REMOVED`; your loyalty fix (step 6) must count once with that workaround present and with it gone.
- `src/engine/game.py`: ENG-RNG. `src/engine/mode_adapter.py`: MC-3. `src/server/models.py`, `frontend/src/types/game.ts`: SCP-4. New fields you need go through what the client state already carries (`pending_choice`, or the mode's `client_fields` and `mode_state`).
- `src/engine/casting_costs.py`, `src/engine/pipeline/**`, `src/engine/queries.py`: read only. A cost phrase is read in `activated.py`; a handler change you need is reported.
- The 15 real-set card files, `src/decks/*`, `tests/test_mtg_deck_census.py`, `tests/ai/mtg/*`, `frontend/src/draft/mtg.ts`: MTG-6. `src/cards/custom/*`: the owner's ask 4.
- `tests/server/snapshot_recorder.py`, `tests/server/test_client_state_snapshots.py`, the fixtures: no wave-3 owner. Design the combat request so the recorder's existing choice branch answers it (step 4).
- Every frontend file: MTG-7 draws the requests.
- `tests/test_mtg_combat_rules.py`, `tests/test_mtg_engine_rules.py`, `tests/test_keywords_from_text.py`: they must pass unchanged.
- Every other existing test file. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2).

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_combat_rules.py tests/test_mtg_engine_rules.py tests/test_mtg_priority_rules.py tests/test_mtg_mana_rules.py tests/test_mtg_mana_pool.py tests/test_keywords_from_text.py tests/test_activated_abilities.py tests/test_activated_x_cost.py tests/test_granted_activated.py tests/test_fae_but_mid_interceptors.py tests/test_server_priority_window.py tests/test_server_pending_choice_flow.py tests/test_server_hearthstone_match_create.py tests/test_cats_server_smoke.py tests/ai/mtg tests/server/test_client_state_snapshots.py` and keep the output.
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. Run the wave-2 probes from the run's scratch folder (`<run-scratch>`, whose path the coordinator gives), each from your worktree root with `PYTHONPATH=.`, and keep the output. At `2851400b8` they print:
   - `<run-scratch>/hd/w2/_plan/pw_double.py`: Ral is offered `activated:0`, `activated:1`, `loyalty:0:1` and `loyalty:1:-3`; `loyalty:0:1` takes 6 to 8; Ugin's `loyalty:0:2` takes 6 to 10.
   - `<run-scratch>/hd/w2/MTG-16/typed_sac.py`: `plan: ['sacrifice'] offered: [...]`, then `host BATTLEFIELD tapped True | fodder BATTLEFIELD` (nothing sacrificed).
   - `<run-scratch>/hd/w2/_plan/tap_ability_sick.py`: `summoning_sickness flag True entered 30 turn_start 31` and `offered: []`.
   - `<run-scratch>/hd/w2/MTG-16/cost_census.py <scratch>/cost_census.base.json`: 17 refused abilities (the table in MTG-16's report, proof 4). Compare with `<run-scratch>/hd/w2/MTG-16/cost_census.post7.json`.
   - `<run-scratch>/hd/w2/MTG-16/breaks_probe.py`, case 2: an indestructible 2/2 dealt 2 damage goes to the graveyard.
4. Reproduce, with a short probe of your own each, the items under "Open items" that no probe above covers: a human seat's creatures attack without being asked; an unknown action type sent to `/action` passes priority; a crafted `ACTIVATE_ABILITY activated:0` for a card in the hand that registers a battlefield ability (MTG-3's case) is executed or passes priority rather than refused with a reason; after a human answers a cast's target choice, priority leaves them (read: `_get_human_action` returns a `SPECIAL_ACTION` at `session.py:1023`, `_handle_special_action` returns `[]` at `priority.py:4463-4466`, and the no-op rule at `:358-384` then counts it as a pass; this is a reading, reproduce it); a real-set creature that prints Flying is serialized with `keywords: []`.

### Step 1. Dead names in `session.py` (no behaviour change)

Grep each first (rule under "Rules"):

1. `_serialize_cats_state` (`:2258-2260`): no caller in `src` or `tests` since CATS-3.
2. `"CATS_KNOCK_OVER"` in `_CATS_ACTION_TYPES` (`:91`). `tests/test_cats_server_smoke.py:293` sends it and asserts only `not ok`, a reason, and an unchanged table; after this step the request no longer reaches the Cats mode. Step 2 refuses every action type the server does not route, so it is refused there; check the test still passes, and name it if not. `ActionType.CATS_KNOCK_OVER` (`models.py:111`) and `game.ts:71` stay: SRV-3 (W5).
3. `handle_hs_action` (`:912-914`): repoint `tests/test_server_hearthstone_match_create.py:366` to `session.handle_action(request)` and fix the comment at `:368`. `handle_action` (`:728-775`) wraps `_handle_action_body` with the auto-repair kick and the timeout; keep the race the test guards (`:314-385`) passing, or report why it cannot be kept with `handle_action`.

Proof for this step: the step-0 test list passes as at the base, and the ten recordings pass.

### Step 2. A refused move says why and keeps priority

The answer contract is SRV-2's (its report, step 3), on the priority system instead of a turn manager: `PrioritySystem.human_action_result: tuple[bool, str] | None`, `None` in `__init__`.

1. **The loop checks the action against the list it offered.** In `run_priority_loop`, before `_execute_action` (`priority.py:357`), a non-PASS action that matches no entry of the `legal_actions` it computed at `:303` (by type, `card_id`, `source_id` and `ability_id`; targets, X and modes are the player's to supply) is refused: store `(False, reason)`, call `_notify_action_processed(action)` so a waiting request wakes, and give the same player priority again. The reason names the card in a player's words ("Shock can't be cast now", "Zhao's ability can't be activated now", "You can't play a land now"). This one gate covers every seat and every handler, so a crafted `activated:N` for a hand card's battlefield ability (MTG-3) is refused; do not add per-handler copies of the zone checks. `ActionValidator` (`:4643-4707`) checks a subset of this and nothing in `src` calls it, but `src/engine/__init__.py` (`:93`, `:213`) exports it and that file is not yours (PLAN §4.3: the first swap unit of a wave owns it). Leave the class and list it in the report.
2. **An action that changes nothing is refused, not passed.** Replace the no-op rule (`:358-384`): a legal action whose handler returned no event and left no pending choice, or a cast whose card stayed in its zone, stores `(False, "<card>: nothing happened")` and the player keeps priority. The repeated-action guard (`:320-323`, eight identical actions in a row become a PASS) stays, so an AI seat that keeps choosing a dead action cannot loop.
3. **Answering a choice keeps priority.** When `_get_human_action` (`session.py:984-1045`) answers a pending choice, the loop must recompute the legal actions and ask the same player again, with no placeholder action counted as a pass or refused (CR 117.3c). Replace the `SPECIAL_ACTION` placeholder (`:1023`) with whatever does that; the loop's `legal_actions` are stale after a choice, so the re-ask must come back through the loop.
4. **An executed action stores `(True, "")`.**
5. **The session returns the stored answer.** In `_handle_action_body` (`:880-908`), clear `human_action_result` before resolving the future; after the wait, return what is stored; return `(False, "The game did not take the move")` (DEP-3's and SRV-2's words) when nothing was stored. Keep the 5 s wait.
6. **The server refuses what it does not route.** `_build_action` maps an unknown action type to PASS (`:929`); an action type with no entry in `action_type_map` is refused with "Unknown action" before a future is resolved. `DECLARE_ATTACKERS` and `DECLARE_BLOCKERS` (`:866-867`) are answered by the pending choice of step 4, not by `/action`: refuse them with a pointer to the choice, in a player's words.
7. **Words.** `:878` becomes "Choose first: <the pending choice's prompt>". `:872` stays.

Regression tests (`tests/test_mtg_seat_choices.py`, through `session.handle_action` on a real MTG session built as the recorder builds one, `snapshot_recorder.py:178-207`, or as `tests/test_server_priority_window.py` does): a crafted `activated:0` from the hand returns `(False, reason)` and the same player still has priority; a cast the engine cannot carry out returns `(False, reason)` and priority stays; an unknown action type returns `(False, "Unknown action")` and priority stays; after a human answers a cast's target choice, priority is still theirs. Each fails at the base.

### Step 3. One turn-start rule, and awaited combat handlers

1. `can_pay_activation` (`activated.py:455-465`): replace the flag check with `mana.summoning_sick(obj, state)`. It already holds the haste exception.
2. `_can_attack` (`combat.py:520-533`): replace the inline copy with `mana.summoning_sick(creature, self.state)`. Note: `summoning_sick` reads the printed types (`CardType.CREATURE in obj.characteristics.types`), while `_can_attack` admits anything `is_creature` admits; MTG-17 makes `summoning_sick` read `is_creature` this wave. Your tests use printed creatures; do not test an animated land here, and name the difference in the report.
3. `_get_player_attacks` and `_get_player_blocks` (`combat.py:703-726`): call the handler, then `return await result if inspect.isawaitable(result) else result`, as `priority.py:399` does. A sync handler behaves as today.

Regression tests (`tests/test_mtg_cost_choices.py`): MTG-8's hand-stamped probe (`tap_ability_sick.py`'s set-up: `turn_start_timestamp` stamped by hand, the flag left True, the creature entered before the stamp) is offered its ability; a creature that entered after the turn began cannot attack and one with haste can, through `run_combat`. The first fails at the base. Then run `tests/test_activated_abilities.py`, `tests/test_threaten.py`, `tests/test_ai_x_ability_board_ev.py` and the FBM file: a test that sets `summoning_sickness = True` by hand and expects a {T} ability not offered (for example `tests/test_activated_abilities.py:343`) may now flip, because the flag is no longer read; name each with the expectation it should hold (the creature entered after `turn_start_timestamp`).

### Step 4. The human seat declares attacks and blocks

The request is an engine `PendingChoice`, set by the session's async handlers and answered through `/choice`, so the client's choice path, `finish_match`'s cancel and the recorder's choice branch (`snapshot_recorder.py:443-452`, `:511-519`) all work with it unchanged.

1. **Handlers.** Replace `_get_attacks` and `_get_blocks` (`session.py:1900-1943`) with async handlers registered in `__post_init__` (`:224-225`). For a seat in `self.human_players`:
   - attacks: set `game.state.pending_choice` to a choice of type `declare_attackers`, owned by the seat, whose options are the legal attackers, each paired with each defender it may attack (the opponent, and each planeswalker of theirs: `combat.py:177-189` reads a planeswalker id as the defender), as dicts with an `id`, the ids, and a label by card name ("Hired Claw → Bot", "Hired Claw → Ugin"); `min_choices` 0, `max_choices` the number of legal attackers; a `callback_data["validator"]` that refuses one attacker named twice and any attacker `_can_attack` refuses, with the reason; a handler that stores the declarations.
   - blocks: a `declare_blockers` choice whose options are each legal blocker paired with each attacker it may block, labelled by card names; `min_choices` 0, `max_choices` the number of legal blockers; a validator that refuses one blocker named twice and passes the set through `combat_manager.check_blocks` (`combat.py:579-606`), refusing with the first refusal's reason (menace, flying and the rest are already worded there).
   - Then set `_pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id` as `_get_human_action` does (`:994-997`), push the state, and await the future (300 s; on timeout declare nothing and clear the choice, as `:1005-1019` does for a choice). `finish_match` cancels the future (`:461-463`); let the cancellation end the loop as it does today.
   - For every other seat (AI, Ultra, LLM-brain): return `self._get_or_create_ai_engine(player_id).get_attack_declarations(player_id, self.game.state, legal_attackers)`, and `get_block_declarations(player_id, self.game.state, attackers, legal_blockers)`, until MTG-13 replaces the bot.
2. **The choice resolves through `handle_choice`** (`:1047-1081`) and `game.submit_choice`; check that `game._process_choice` (`game.py:1536`) calls `callback_data["handler"]` for a choice type it does not know (`:1558-1560`), and that a refused selection returns its reason through `/choice`.
3. **Delete** `_get_attacks` and `_get_blocks`. Grep them first. Give the new handlers other names (for example `_declare_attackers` and `_declare_blockers`), so proof 5's grep can see the old ones are gone.
4. **What MTG-7 reads.** Write in the report the choice types, the option fields and the labels, and whether today's choice modal shows them at all; MTG-7 draws the combat screens from them.

Regression tests (`tests/test_mtg_seat_choices.py`): the human, offered three attackers, declares two, and exactly those two attack and are tapped (vigilance aside); a human block declaration is the one combat uses (`combat_state.blockers`), and the damage follows it; a declaration that names a ground creature as the blocker of a flyer is refused at `/choice` with the flying reason and the choice stays open; an AI seat holding a 2/2 against an untapped 4/4 declines to attack (check what the medium `AIEngine` does first and pick a position where it declines; say which); a game whose human never answers ends cleanly through `finish_match`. The first three fail at the base.

### Step 5. Costs that need a choice

Read each phrase in `parse_activation_cost` (`activated.py:188-266`) into a cost step instead of an `unreadable` one, check in `can_pay_activation` that enough candidates exist (the ability is not offered otherwise), and ask for the candidates in `_handle_activate_registered_ability_sync` (`priority.py:940-1100`) after the target choice and before any cost is paid (CR 602.2b), then pay and push the ability. Model the asking on the spell path's choices (`priority.py:3045-3792`, `_on_sacrifice`, `_on_tap`, `_on_exile`, `_on_remove`, `eligible_battlefield_permanents`). An AI seat answers through the same choice (the loop's fallback at `:290-301`, or the session's AI choice path); say in the report which one answers in a served bot game. A step with exactly as many candidates as it needs is paid without asking. `CostStep` is frozen in `casting_costs.py`; a field it lacks (another permanent than the source, a creature subtype) goes in a subclass in `activated.py`, as `UnreadableCostStep` (`:161-167`) does.

The phrases, with the cards that need them (MTG-16's table; none is on a served definition, MTG-16 proof 4):

| Phrase | Cards |
|---|---|
| Sacrifice another creature (also "… or enchantment", "… or artifact", "another artifact or creature", "another artifact or land") | Agency Coroner, Ayli, Eternal Pilgrim, Boneyard Desecrator, Hungry Ghoul, Immersturm Predator, Sawblade Skinripper, Umbral Collar Zealot, Phantom Train, Slagdrill Scrapper; FBM Brion Stoutarm |
| Tap another untapped creature you control | Wanderbrine Trapper (Lorwyn Eclipsed) |
| Blight N (put N -1/-1 counters on a creature you control) | Gristle Glutton and Sting-Slinger (Lorwyn Eclipsed); FBM Gristle Glutton |
| Exile a(n) <creature type> card from your graveyard | FBM Scarblade Elite (Assassin), Scarblade Scout (Elf) |
| Remove a counter from this creature (any kind; a choice of kind when it has several) | FBM Glen Elendra Guardian |
| Sacrifice a creature / a land (read today, paid as nothing) | Vampiric Rites, Ripchain Razorkin |
| Exile N cards from your graveyard (greedy today, `activated.py:695-724`) | every card with that cost |

Regression tests (`tests/test_mtg_cost_choices.py`), each failing at the base: Vampiric Rites with two creatures sacrifices the one the controller chose; Wanderbrine Trapper taps the creature chosen and not the Trapper; a Blight 1 cost with two creatures puts the counter on the one chosen; an "exile a card from your graveyard" cost with three cards exiles the chosen one; an ability whose sacrifice has no candidate is not offered; a cost with exactly one candidate is paid without a pending choice. Then the four FBM tests:

- `test_card_brion_stoutarm` and `test_card_gristle_glutton` lose `@_xfail_until_cost_choice` and pass as written (each board has exactly one candidate, so no choice is asked). Delete `_xfail_until_cost_choice` if nothing else uses it.
- `test_card_scarblade_elite` and `test_card_scarblade_scout` follow the printed text: with an Assassin (an Elf) card in the graveyard the ability is offered, exiles it and destroys the target; with none, `_assert_refused` holds as today. Keep each test's id.

Then rerun `cost_census.py` into `<scratch>/cost_census.head.json`: every ability MTG-16 refused is read, or is listed in the report with the part still refused and why.

### Step 6. Loyalty counted once and offered once

1. Execution (`priority.py:4175-4224`): a `+N` text loyalty activation emits its `COUNTER_ADDED` and does not also write the count (the handler adds it); a `-N` activation writes the count and marks its `COUNTER_REMOVED` `paid_as_cost: True` (MTG-16's mark; the handler then changes nothing, with or without MTG-17's deletion of the workaround). A `0` writes nothing.
2. Offer (`:2401-2427`) and execution: a planeswalker that has registered loyalty abilities (`planeswalker._iter_loyalty_abilities`, `planeswalker.py:76-80`) is offered none of its text loyalty lines, and a `loyalty:` action for it is refused by step 2.

Regression tests: Ugin's text `+2` takes 6 to 8 (`pw_double.py`'s set-up); a text `-3` on a planeswalker with `make_planeswalker_setup` takes 6 to 3, and the same with the workaround interceptor removed from `state.interceptors` (MTG-17 deletes it this wave); Ral is offered `activated:0` and `activated:1` and no `loyalty:` action. The first and third fail at the base. MTG-6 wires Ugin's registered abilities this wave; your Ugin test uses the text path on a definition built in the test or on Ugin as it is at your base, and must not depend on MTG-6.

### Step 7. Indestructible

In `_check_state_based_actions` (`priority.py:4584-4590`), a creature with lethal damage that `has_ability(obj, 'indestructible', state)` is not destroyed (CR 702.12b); zero or less toughness still puts it in the graveyard (CR 704.5f). Regression tests: an indestructible 2/2 dealt 2 damage stays on the battlefield; dealt 1 by a deathtouch source it stays; given -2/-2 it goes. The first fails at the base. A "destroy target creature" effect on an indestructible creature runs through `OBJECT_DESTROYED` (`pipeline/handlers/zone.py`, no owner this wave): probe it and report what happens; do not fix it here.

### Step 8. Printed keywords reach the client

In `_serialize_permanent` and `_serialize_card` (`session.py:2139`, `:2186`), for a Magic game (`game_state.game_mode == "mtg"`), send every keyword the engine applies: `characteristics.keywords` together with each keyword of `queries.PRINTED_KEYWORDS` for which `has_ability(obj, k, state)` is true, lowercase, written with spaces ("first strike"), each once, sorted. Other modes keep `characteristics.keywords`, so their recordings do not move. Regression test: a real-set creature that prints Flying (find one in a served deck) is sent with `flying` in `keywords`, and a creature that prints none is sent with none. It fails at the base.

## Open items the planner gave this unit

Each was found in wave 2 (PLAN §4.9). Reproduce it first (step 0), then fix it.

| Item (§4.9 row) | Step |
|---|---|
| 7: `"CATS_KNOCK_OVER"` in `_CATS_ACTION_TYPES` (`session.py:91`) | 1 |
| 23: `session.handle_hs_action` lives on for one test | 1 |
| 42: 17 abilities refused because their cost needs a choice | 5 |
| 43: a typed sacrifice cost is offered and sacrifices nothing | 5 |
| 44: `can_pay_activation` reads the summoning-sickness flag | 3 |
| 45: the turn-start rule copied in `CombatManager._can_attack` (given to MTG-17 by the row; here by the scope change) and in `activated.py` | 3 |
| 46: the text loyalty path counts twice; Ral is offered text and registered abilities | 6 |
| 50: `session.py`'s readers of `characteristics.keywords` | 8 |
| 66: no engine path applies indestructible (`priority.py`'s state-based check) | 7 |
| §4.4 and §4.8 (MTG-3): the execution handlers skip the legal-action checks (a crafted `activated:N`); "Tap an untapped creature" and "exile a card from your graveyard" costs give a human no choice | 2, 5 |
| §3.1: a person cannot choose attacks or blocks; a refused action counts as a pass; "use /choice" shown to players | 4, 2 |
| `_serialize_cats_state` has no caller (SRV-1, CATS-3) | 1 |

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** For each step, PLAN §4.2's base run: `git diff <base>..HEAD -- <that step's source files> | git apply -R`, run its tests, then `git checkout -- <those files>`. Paste both runs, with the failing assertion of each base failure.
2. **The four FBM tests**: `python3 -m pytest -q -p no:cacheprovider tests/test_fae_but_mid_interceptors.py -k "brion_stoutarm or gristle_glutton or scarblade"` shows 4 passed and no xfail; the whole file passes, and its direct runner (`python3 tests/test_fae_but_mid_interceptors.py`) exits 0.
3. **The probes at your head**: `pw_double.py` (Ral offered two `activated:` actions and no `loyalty:` one; Ugin 6 to 8), `typed_sac.py` (the fodder in the graveyard), `tap_ability_sick.py` (`offered: ['activated:0']`), `breaks_probe.py` case 2 (the 2/2 on the battlefield), `cost_census.py` (none of the 17 refused, or each listed).
4. **No AI seat is refused.** In 8 seeded bot-against-bot games through a session (two served pairings, seeds 1-4, the medium bot), count the refusals per seat: zero. A refusal means the bot builds an action the list does not hold; report it with the action.
5. **Nothing deleted has a caller**: `git grep -n "_serialize_cats_state\|handle_hs_action\|_get_attacks\b\|_get_blocks\b" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing.
6. **The neighbours**: the step-0 test list at your head. Every test passes, or its change is named with its cause (the recording; a test that set the summoning-sickness flag by hand; a test that expected the old combat).
7. `python3 -c "import src.server.main"` exits 0.
8. `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2); `priority.py` and `combat.py` are shared paths, so expect it to escalate.
9. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted --direct <base_direct.txt> <after_direct.txt>` with the base files the coordinator hands you (the run's prompt names their paths). Each difference is one of: your new ids, all passed; the four FBM ids (two from xfail to passed, two rewritten); the `[mtg]` recording, changed on purpose; any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Trample, menace, first strike, deathtouch and lifelink as MTG-2 and MTG-16 made them (`tests/test_mtg_combat_rules.py`, `tests/test_mtg_engine_rules.py` pass unchanged).
- Registered loyalty abilities (MTG-16's Ral guards), the planeswalker damage redirect, the spell path's additional costs.
- How a sync attack or block handler behaves (the tests, the tournaments and `tests/ai/core/conftest.py:99-100` set sync lambdas).
- The 300 s human timeout, `finish_match`'s release of every waiter, and the race `tests/test_server_hearthstone_match_create.py:314-385` guards.
- Every mode but Magic: the other nine recordings pass unchanged. `session.py`'s other paths and the shared `CardData` fields of other modes stay as they are.
- The session's choice wait, as other units use it this wave (added by the wave-3 checker, 2026-12-13): the three fields `_pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id` keep their names and meaning; `handle_choice` (`:1047-1081`) still resolves that future for a choice of any mode and type; `finish_match` still cancels it; `_action_processed_event` stays. FIN-4 (Finance's Dark Pool and discard choices) and DEP-5 (Depths' discard) set these fields from their own mode files, and the recorder answers through them (`snapshot_recorder.py:443-452`). If step 4 needs a different wait for Magic's combat requests, build it beside these, not in place of them.
- `parse_activation_cost`'s seven-value return shape.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes how Magic plays (the bot's combat, the human's combat requests, refusals that keep priority, keywords sent), so:

1. Record Magic after each step that can change it (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`) and compare it with step 0's recording, every snapshot and every path. Name each difference with its cause and its step. Expected, as a guess to check: step 1 none; step 2 the scripted human's refused actions now keep priority, and decision points move; step 3 none in a game run by `run_turn`; step 4 a decision point at each declare step where the human has an attacker or a blocker (the recorder answers with no attackers and no blocks, so the human never attacks), and the bot's attacks come from `AIEngine`; step 8 `keywords` on Magic cards.
2. Run all ten recording tests at your head: every mode but Magic passes. If another differs, find why before you go on.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-6 and MTG-17 change the Magic recording in this wave too.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names (`hd-bots` at `2851400b8` when this brief was written). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; proof 4's eight games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The answer contract as built: where `human_action_result` is cleared, set and read, and the reasons a player can now get.
- The combat requests as built: the choice types, option fields, labels and validators, for MTG-7; and whether today's choice modal shows them.
- The cost choices as built: each phrase read, the step kind it became, which seat answers each choice in a bot game, and `cost_census.py` at the base and at your head.
- Every test id deleted, and every test id whose outcome changed, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its cause and its step; the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: the human mulligan (MTG-9, needs `game._resolve_mulligans` to await the handler); `summoning_sick`'s printed-types check against `_can_attack`'s `is_creature` (MTG-17); a destroy effect on an indestructible creature (no owner); `ActionValidator`, unused but exported by `src/engine/__init__.py`.
