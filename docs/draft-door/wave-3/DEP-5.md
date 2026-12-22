# DEP-5: A person can fight in Depths, choose their discards, and read true numbers

Wave 3. Needs DEP-3 (merged at the wave base). Runs beside DEP-4 (∥), which owns `depths.py`, the Depths cards, the bot's Regroup and the `?` sheet this wave. Later units that need it: DEP-7 (W4, the client plays every card type, the next owner of `depths_mode.py` and the Depths client), DEP-8 (W5, one legal-actions function, the next owner of `depths_turn.py`), DEP-9 (W5, legibility). Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-5, §4.8 (the row "Nothing in `src` sets `state.depths_combat_context`") and §4.9 items 85, 86 and 88 to 91. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, for normal mechanics (you choose your attackers and blockers; you make your own discard choices), and for what happens in a game to be clear. A person playing Depths today cannot fight: "You cannot attack, detect or intercept. Each control looks like it worked and does nothing" (`depths.play.md` break 1). This unit makes the fight work and fixes the false numbers on the board:

- **A person attacks.** Today the board sends one `DEPTHS_DECLARE_ATTACKERS` per click during the main phase, and the turn manager answers "Unknown Depths action" (DEP-3). ENGAGEMENT asks only bot seats (`depths_turn.py:463-475`). After this unit the person stages a volley (each Vessel, its target and its firing band), presses Fire, and the volley is this turn's attack. Its damage lands, and its attack triggers fire.
- **A person defends.** Today a bot's attack never asks the person anything, and `state.depths_combat_context`, which the board's Detection Window and Declare Interceptors panels read, is set by nothing in `src` (SRV-1). After this unit, when a bot attacks and the person could block, the person is asked which attackers to detect (at the engine's price, Silent Running included) and then which Vessel blocks which detected attacker.
- **The Flagship stays out of combat.** Today the 0-power Flagship is a legal attacker and a legal interceptor (PUZ-dep; probe at `2851400b8`: `_validate_attacker` returns `(True, 'ok')`, `can_intercept` returns `True`). After this unit a declaration that names it is refused with a reason.
- **A person chooses the cards they discard.** Today a person over the hand limit at Surface loses their newest cards with no prompt (DEP-3). After this unit they pick which cards go.
- **The board's numbers are true.** The charge pills read the turn's cap, not "/ 10" (mine) and not the turn number (the bot's: "/ 51" on turn 51); a Vessel whose hull an effect changed shows the changed number; the false sentence "Hostile vessels marked SILENT are untargetable until pinged" and the "FLEET n + FLAG" chip (always one too high) are gone.
- **One server loop.** `depths_mode.py:67-137` is a copy of the base loop and prompt (SRV-2). After this unit Depths uses the base's, as the five other prompt-driven modes do.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1 (the Depths row), §3.2 rule 5, §3.3 items 1 to 4, §3.6 ("normal mechanics"), §4.2 (all of it), §4.3 (models.py, game.ts and session.py belong to other units this wave), §4.7 rows DEP-5, DEP-7, DEP-8, DEP-9, §4.8 (the Depths rows), §4.9 items 85, 86, 88, 89, 90, 91.
- `docs/draft-door/games/depths.md` §1 items 5 and 6 (firing band, detection, interception), §2 line 32 (defend only where you can block), §4 "How wide and deep" (the dominant firing band), §6 breaks 1 and 7, §7 unit 9.
- `docs/draft-door/games/depths.play.md` breaks 1, 8 and 9, "What is not clear" (lines 104-134), and "Text" (lines 136-176).
- Wave-2 reports: `wave-2/reports/DEP-3.md` ("Breaks met": the three combat requests and the discard), `DEP-2.md` ("Breaks met": the false lines), `SRV-2.md` (lines 204, 210, 211: the copied loop, printed toughness, `tc_max`), `PUZ-dep.md` ("Breaks met": the Flagship), and `INTEGRATION.md` sections "DEP-5", "DEP-8", "DEP-9" and "DEP (next Depths unit)".
- The wave-2 brief `wave-2/DEP-3.md`, whose answer contract (`human_action_result`) this unit extends, and the wave-3 brief `wave-3/FIN-4.md` step 4, whose choice wait this unit copies for Depths.
- `prompts/ultra_ai/depths.md:66-108`: an external agent's request shapes (`attackers:[{attacker_id}]` for a detection, `attackers:[{attacker_id, interceptor_id}]` for interceptors) and its turn loop ("Submit `DEPTHS_DECLARE_ATTACKERS` (empty list ok)" after the main-phase moves; it exits whenever it is not the active seat and owes no choice).
- The code at the base:
  - `src/engine/depths_turn.py` (963 lines): the AI contract `:31-56`; `__init__` `:120-137`; `run_turn` `:285-361`; `phase_engagement` `:453-509`; `_run_action_loop` `:602-669`; `execute_action` `:756-817`; `_discard_to_hand_limit` `:864-907`. Global `random` at `:248` and `:252-254` stays (DEP-8).
  - `src/engine/depths_combat.py`: `AttackerSpec` `:48-60`, `can_intercept` `:210-252`, `declare_attackers` `:460-505`, `_validate_attacker` `:507-551`, `resolve_detection` `:554-623`, `declare_interceptors` `:626-673`, `detection_cost` `:133-147`.
  - `src/server/modes/depths_mode.py` (319 lines): `setup_game` `:28-65`; `run_game_loop` `:67-102`; `get_human_action` `:104-137`; `handle_action` `:139-264` (the non-active actions `:148`, the three combat branches `:201-223`, the submit block `:229-262`); `_add_log` `:266-303`; `client_fields` `:305-319`.
  - `src/server/modes/base.py`: the class settings `:185-192`, `run_game_loop` `:205-234`, `get_human_action` `:251-290`, `submit_human_action` `:296-365`, `log_entry` `:36-56`.
  - `src/server/session.py` (read only): `PlayerData` `tc_max`/`sc_max` `:542-543` (always 10); `client_fields`' overlay `:683-688` (`player_fields`) and `:714` (a mode's field replaces a shared one); `_serialize_permanent` `:2098-2162` (printed toughness for anything that is not a creature, structure, block or trader, `:2102-2108`); the MTG choice wait `:984-1022`; `handle_choice` `:1047-1081`; `finish_match` `:447-466` (it cancels `_pending_choice_future`).
  - `src/engine/game.py:1487-1559` (`submit_choice`; a choice's `callback_data["handler"]` runs first) and `src/engine/types.py` (`PendingChoice` from `:1461`, its `validate_selection` `:1483`, `push_pending_choice` `:1742`).
  - `frontend/src/games/depths.tsx` (1,312 lines): `DETECT_DIFFICULTY` `:69`; `DepthsCombatPrompt` `:519-525`; props `:529-558`; combat state `:585-603`; the click handlers `:688-735`; the pills `:744-747`, `:771-777`, `:798-800`; the Sonar section `:816-865` (the false line `:837-839`); the combat panel `:924-1003`. `frontend/src/hooks/usePendingChoice.ts` and `frontend/src/components/actions/ChoiceModal.tsx` (a `discard` choice is one of its types), mounted by `FinanceGameView.tsx:15-16`, `:69`, `:206`.
  - `tests/test_depths_turn_server.py` (the server harness `_match`, `_running`, `_prompt`, `:56-121`), `tests/test_mode_adapter_dead_llm.py:104-117`, `tests/server/snapshot_recorder.py:388-391` (the recorder's Depths human), `:443-452` and `:510-518` (how it answers a choice).

## Files you own

- `src/engine/depths_turn.py`.
- `src/engine/depths_combat.py`: only the two Flagship checks, in `_validate_attacker` and `can_intercept`.
- `src/server/modes/depths_mode.py`.
- `frontend/src/games/depths.tsx`: the combat panels, the Surface discard panel, the pills, the Sonar section and the "FLEET n + FLAG" chip.
- `frontend/src/games/depths.test.tsx`: the board's vitest. Added by this brief: the row asks for vitest proofs, and no other wave-3 unit owns the file.
- New `tests/test_depths_human_combat.py`.

Not yours (decided by the wave-3 checker, 2026-12-13): `tests/test_mode_adapter_dead_llm.py`. SCP-4 owns it this wave and deletes its SCP row (`:115`), the line next to the Depths row (`:116`); two units editing adjacent lines would not merge. Step 2.4 says what to do instead.

## Do not touch

- `src/engine/depths.py`, `src/cards/depths/**`, `src/ai/depths_adapter.py`, `frontend/src/data/rulesSheets/depths.md`, `tests/cards/depths/`: DEP-4's this wave. DEP-4 also wires `game.combat_manager` to a `DepthsCombatManager`; the turn manager keeps its own instance (`:134`). Do not switch it to `self.combat_manager`: at your base that is still MTG's manager.
- `src/server/models.py` and `frontend/src/types/game.ts` (SCP-4), `src/server/session.py` (MTG-5), `src/server/modes/base.py` (no owner this wave). No new action type is possible: `PlayerActionRequest.action_type` is the `ActionType` enum (`models.py:172`) and session routing reads `_DEPTHS_ACTION_TYPES` (`session.py:82-88`). This brief uses only the thirteen Depths types that exist and the shared `/choice` route.
- `frontend/src/types/game.ts`'s `depths_combat` type (`:456-462`) stays as it is; extend the board's own `DepthsCombatPrompt` (`depths.tsx:519-525`), which the board casts to. Report the lag for SRV-3.
- `src/engine/types.py`: `GameState.depths_combat` (`:1658-1662`) is declared and read by nothing; the plan's field is `depths_combat_context`, which `client_fields` reads. Report the unused one (§7's `types.py` list).
- `useDepthsGame.ts`, `DepthsGameView.tsx`, the hand, the card faces, the Doctrine panel, the phase label and the standing sentences other than the one this brief deletes: DEP-7 and DEP-9.
- `tests/server/snapshot_recorder.py`, `tests/test_depths_event_log_unchanged.py`, every fixture, `tests/ai/depths/**` (the 131 puzzle tests must pass unchanged), `tests/test_depths_turn_server.py` (its 6 tests must pass unchanged), `prompts/ultra_ai/depths.md`.
- The global `random` calls in `depths_turn.py` (`:248`, `:252-254`): DEP-8.

## Open items the planner gave this unit (reproduce each first)

Keep each base output. The probe `scratchpad/hd/w3/_plan/dep/probe_dep5.py` in the run's scratch folder (the run's prompt names its path) shows item 1.

1. **The Flagship attacks and intercepts** (item 85, PUZ-dep). At the base `DepthsCombatManager()._validate_attacker(state, AttackerSpec(flagship, enemy_flagship, PERISCOPE))` returns `(True, 'ok')`, and `can_intercept(flagship, spec_of_a_detected_attacker, state)` returns `True`.
2. **A person cannot attack** (the row; DEP-3). In a human-against-bot session, a `DEPTHS_DECLARE_ATTACKERS` naming a ready Vessel and the bot's Flagship returns `(False, "Unknown Depths action")` and the Flagship takes nothing.
3. **A person is never asked to defend** (the row; SRV-1). A bot attack on the person's Flagship, with the person holding a ready Vessel in range and Sonar to detect, opens no prompt, and every client state's `depths_combat` is `{}`.
4. **No discard choice** (item 91, DEP-3). A person with 10 cards at Surface loses the two newest with no prompt.
5. **The copied loop** (item 88, SRV-2). `grep -n "async def run_game_loop\|async def get_human_action\|_depths_consecutive_timeouts" src/server/modes/depths_mode.py` shows `:67`, `:104` and the counter. The plan's row says the copy keeps an End auto-forward (`_depths_ending_turn`); DEP-3 deleted it, and `git grep -n _depths_ending_turn -- src tests` prints nothing at the base. Confirm it; there is nothing to keep.
6. **Toughness sent printed** (item 89, SRV-2). A Vessel given +0/+1 by a `PT_MODIFICATION` serializes its printed toughness.
7. **`tc_max`/`sc_max` read 10** (item 90, SRV-2) in every Depths client state.
8. **The board's false lines** (item 86, DEP-2): "untargetable until pinged" (`depths.tsx:838`), "fleet n + flag" (`:774-776`, which counts the Flagship among the Vessels and then adds it again), and the pills' maxima (`:746-747` fall back to the turn number when `tc_max` is missing; `:772-773` use the turn number for the bot's).
9. **The board's requests carry their choice in fields the server does not read** (found writing this brief). `useDepthsGame.ts:65-66` sends `interceptors` and `detect_targets`; `depths_mode.py:207-223` reads only `attackers` and `targets`, the shape the Ultra prompt documents. Read both.

## Change

Commit each step on its own. Write each step's regression test first and show it failing at the base.

### Step 0. Record the base

Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/test_mode_adapter_dead_llm.py tests/server` and keep the output. Record both recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`; each must equal its fixture. Keep `ruff check --select F` counts for the Python files you will edit.

### Step 1. The Flagship is no attacker and no interceptor

In `_validate_attacker` (`depths_combat.py:507-551`) refuse a Vessel with the `Flagship` subtype, with a reason a player reads ("The Flagship does not attack"). In `can_intercept` (`:210-252`) return `False` for it. Keep both names, signatures and return shapes: the puzzle loader (`puzzle_setup.py:427`, `:470`) and the bot call them.

Regression tests (`tests/test_depths_human_combat.py`): the two calls of open item 1 now refuse, and `DepthsCombatManager().declare_attackers` with the Flagship and a ready Vessel accepts only the Vessel and leaves the Flagship untapped. Show them failing at the base.

### Step 2. One server loop

1. `DepthsModeAdapter` sets `action_prefix = "DEPTHS"`, `timeout_action = "DEPTHS_END_TURN"` and `end_turn_actions = frozenset({"DEPTHS_END_TURN", "DEPTHS_DETECT", "DEPTHS_DECLARE_INTERCEPTORS"})` (a defence answer waits through the rest of the bot's turn). Delete `run_game_loop` (`:67-102`) and `get_human_action` (`:104-137`); the base's do the same, and the base's game-over branch calls `session.finish_match()`, which releases every waiter.
2. In `handle_action`, replace the submit block (`:229-262`) with `self.submit_human_action(session, request, action_dict, log=[...])`. Compose the move's log line before the submit, with `log_entry`, and keep `_add_log`'s text and `event_type` (DEP-9 rewrites them). Keep the turn check and the action-dict building.
3. Read the request fields the board sends (open item 9): a detection from `request.detect_targets`, else from `request.attackers`' `attacker_id`s, else from `request.targets`; interceptors from `request.interceptors`, else from `request.attackers`.
4. `tests/test_mode_adapter_dead_llm.py`'s Depths row (`:116`) names `_depths_consecutive_timeouts`, which this step deletes, so its two Depths cases (`test_consecutive_timeouts_finish_match` and `test_streak_resets_when_action_arrives`) fail at your head. Do not edit the file (SCP-4's this wave). Prove the fix in a scratch copy of the file instead: replace the row with `pytest.param("depths", DepthsModeAdapter, "_consecutive_timeouts", "DEPTHS_END_TURN", "DEPTHS", id="depths-DepthsModeAdapter-_depths_consecutive_timeouts-DEPTHS_END_TURN-DEPTHS")` (the test ids stay, as SRV-2 kept them for four rows), run that copy from your worktree root, and paste the result. Put the exact line in your report under "Tests your change flips"; the wave's integration applies it on the merged head (PLAN §4.2).

This step changes no play. Proof for it alone: both recordings equal step 0's, `tests/test_depths_turn_server.py` passes whole, and the scratch copy of `tests/test_mode_adapter_dead_llm.py` passes whole.

### Step 3. A person attacks

No request type can end Maneuver except End, which ends the whole turn. So a person's attack is one request, sent from Maneuver: `DEPTHS_DECLARE_ATTACKERS` with `attackers: [{attacker_id, target_id, firing_band}]`. The Ultra prompt already sends it that way (step 5 of its loop).

1. In `_run_action_loop` (`:602-669`), for a seat that is not a bot, in Maneuver, `DEPTHS_DECLARE_ATTACKERS` is the turn's attack declaration:
   - Build one `AttackerSpec` per entry. `firing_band` is a band name; when it is missing, use the target's band if it is at or above the attacker's own, else the attacker's own band (the dominant choice, `depths.md` §4). A `target_id` that is a player id means that player's Flagship (the board's interceptor panel already reads it that way, `depths.tsx:971`).
   - Validate every spec with `self._combat_mgr._validate_attacker` and refuse a Vessel named twice. One bad spec refuses the whole declaration: store `(False, "<Vessel name>: <reason>")` and keep asking. Nothing is tapped.
   - A valid declaration (an empty list included) ends Maneuver. Store `(True, "<n> attacking")` or `(True, "No attack")`, and keep the specs for this turn's ENGAGEMENT.
   - In Regroup, refuse it with a reason ("This turn's attack is over"). From a bot seat, nothing changes.
2. In `phase_engagement` (`:453-509`), an attacker seat that is not a bot declares the specs it kept, or no attack. `_turn_end_requested` (an End in Maneuver) means no attack. Clear the kept specs in `run_turn`.
3. `DEPTHS_DECLARE_ATTACKERS` is no longer "Unknown Depths action" from a main phase.

Regression tests, in process and through the session (copy the harness of `tests/test_depths_turn_server.py:56-121`; import it, do not edit that file):
- in process: a human seat whose `human_action_handler` declares a ready Coastal Raider at the bot's Flagship; after `run_turn`, the Flagship lost the Raider's damage and the Raider is tapped;
- through the session: the same declaration answers `(True, …)` with the damage in the returned state; at the base `(False, "Unknown Depths action")` and no damage;
- two Pack Runners declared together each read +1 power on their attack (Wolfpack sees the whole volley);
- a declaration naming the Flagship answers `(False, …)` with the Flagship's reason, and nothing is tapped;
- a firing band deeper than the Vessel is refused with its reason; a missing band fires from the target's band when that is at or above the Vessel's;
- End in Maneuver still ends the turn with no attack (DEP-3's test 1 still passes).

### Step 4. A person defends

1. When the attacker is a bot and the defender is a seat the server marks for defence prompts (step 4.5), after `declare_attackers` (`:475`):
   - **Detection.** Ask only when some attacker not yet detected could be intercepted by one of the defender's Vessels once detected (every check of `can_intercept` but detection), and the defender has the Sonar to detect it (`depths.md` §2 line 32: Sonar spent on an attacker you cannot block is wasted). The answer is `DEPTHS_DETECT` with the attacker ids. Price each at `depths_combat.detection_cost(attacker, state)`. A set whose total passes the defender's Sonar is refused with the shortfall ("Needs 5S, you have 3S") and asked again. Then `resolve_detection` with exactly those costs.
   - **Interception.** Ask only when some detected attacker has a legal interceptor (`can_intercept`). The answer is `DEPTHS_DECLARE_INTERCEPTORS` with `{attacker_id, interceptor_id}` pairs. Refuse a pair that fails `can_intercept`, an interceptor named twice or an attacker named twice, with a reason, and ask again. Then `declare_interceptors`.
   - At either prompt, `DEPTHS_END_TURN` (the base prompt's 300 s timeout answer) passes it: no detection, or no interception. Any other action is refused with a reason that names the prompt.
2. **The context.** Before each prompt, set `state.depths_combat_context`. Keep the keys the board reads today (`phase`: `detection_resolution` or `declare_interceptors`; `attacking_player`; `defending_player`; `attackers`) and add, per attacker: `target_id`, `firing_band` (a band name), `power`, `detected`, `cost` (Sonar to detect it now, 0 once detected) and `interceptors` (the defender's Vessel ids that can intercept it). Keep `legal_interceptors` as the union. Set it to `{}` when ENGAGEMENT ends.
3. Store the answer in `human_action_result` as for main-phase moves, so `handle_action` returns it.
4. A bot defender is unchanged: `choose_detections` and `choose_interceptors`.
5. **Which seats are asked.** The Ultra prompt's agent exits whenever it is not the active seat and owes no choice (`prompts/ultra_ai/depths.md:101-102`), so a defence prompt to it would wait out 300 s and count a timeout. `DepthsModeAdapter.setup_game` gives the turn manager the set of seats to ask (for example `tm.defence_prompt_seats = set(session.human_players)`); an Ultra seat is not in it and defends as today (no detection, no interception). Report this for the next owner of the Ultra prompt.
6. Update the AI contract docstring (`:31-56`) to say which prompts a person gets.

Regression tests, in process and through the session:
- a bot Coastal Raider attacks the person's Flagship; the person holds an untapped, non-sick Vessel at PERISCOPE and 2S. The person is asked to detect; the client state at that prompt has `depths_combat.phase == "detection_resolution"` and the Raider's `cost`. Detecting it and then intercepting with that Vessel leaves the Flagship's hull unchanged, and the two Vessels trade damage. At the base: no prompt, `depths_combat` is `{}`, and the Flagship takes the hit;
- a detection whose total passes the defender's Sonar answers `(False, "Needs …")` and spends nothing;
- with no Vessel that could intercept, no prompt opens and the bot's turn goes on (DEP-3's test 5, `test_the_end_turn_after_which_the_bot_wins_returns_at_once`, still passes);
- an Ultra-marked seat (not in the prompt set) is not asked.

### Step 5. A person chooses the discards

Copy FIN-4's choice wait (`wave-3/FIN-4.md`, step 4), with Depths' names:

1. `DepthsTurnManager` gains `self.human_choice_handler = None`, an async `(player_id, state) -> None` the server wires.
2. In `_discard_to_hand_limit` (`:864-907`), for a seat that is not a bot, with the handler set: push one `PendingChoice` (`state.push_pending_choice`) of `choice_type="discard"`, `min_choices = max_choices =` the excess, whose options are the hand's cards as `{"id", "label": name}`, and whose `callback_data["handler"]` records the selection and returns `[]`. Await the handler, then discard the chosen cards with the `ZONE_CHANGE` the bot path already emits. A short or missing selection (a timeout) tops up from the newest cards, as today. With no handler set (bot-against-bot, the engine tests), nothing changes.
3. `DepthsModeAdapter` wires the handler in `setup_game` under the same condition as `human_action_handler` (`:62-65`). It waits as the MTG path does (`session.py:984-1022`):
   - set and clear `session._action_processed_event`, as the base prompt does (`base.py:266-268`), so the End Turn that led to Surface returns at once;
   - set `session._pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id`, so `session.handle_choice`, the `/choice` route and the recorder (`snapshot_recorder.py:443-452`, `:510-518`) answer it with no change to their files;
   - broadcast the state, then wait up to `HUMAN_ACTION_TIMEOUT_S`; on a timeout, submit the first `min_choices` option ids through `session.game.submit_choice`;
   - if `finish_match` cancelled the future (the game ended), return quietly; a cancellation of the game loop's own task still propagates;
   - clear the three session fields if they still name this choice.

Regression test, through the session: the person holds 10 cards at Surface and ends the turn. `DEPTHS_END_TURN` returns within 1 s; the person's client state holds a `discard` choice of 2 among those 10; after `session.handle_choice` with two ids, those two are in the graveyard and the other 8 in hand. At the base the two newest go with no choice. Under load, rerun a time bound that misses twice and report the times.

### Step 6. True numbers in the client state

`client_fields` (`:305-319`):

1. returns `player_fields` with `tc_max` and `sc_max` for each seat set to `depths.DepthsChargeSystem.cap_for_turn(state.turn_number)`, the turn's Dive cap (DEP-4 keeps a card's gain capped at 10, so a pool can read above it: the pill shows both numbers as they are);
2. returns `battlefield`, built as `get_client_state` builds it (`session._serialize_permanent` for each object the mode adapter does not exclude), with each Vessel's `toughness` set to `queries.get_toughness(obj, state)`. A Depths field replaces the shared one (`session.py:714`).

Regression tests: a Vessel given +0/+1 by a `PT_MODIFICATION` serializes its printed toughness + 1 (base: printed); at turn 3 both seats' `tc_max` and `sc_max` read 3 (base: 10).

### Step 7. The board

In `frontend/src/games/depths.tsx`:

1. **The volley.** In your Maneuver (`depths_phase === 'PRECOMBAT_MAIN'` and your turn), a click on a ready Vessel and then on a target adds `{attacker_id, target_id, firing_band}` to a staged list instead of sending it (`:698-715`). Each staged row shows the Vessel, the target and a band choice limited to SURFACE down to the Vessel's own band, defaulting to step 3's rule. Fire sends the whole list once through `onDeclareAttackers`; Clear empties it.
2. **The Detection Window** (`:924-1003`), at `phase === 'detection_resolution'` with you defending: one row per attacker with its `cost` from the context (not `DETECT_DIFFICULTY`), a toggle on each attacker you can pay for, and "Detect (nS)" and "Detect none". Detect none sends `onDetect([])`.
3. **Declare Interceptors**, at `phase === 'declare_interceptors'`: for each detected attacker, a choice among its `interceptors`; Confirm Intercept and Take Hit as today.
4. **Discards.** Mount the shared `ChoiceModal` for your own `discard` pending choice through `usePendingChoice()` (as `FinanceGameView.tsx` does).
5. **The false lines.** Delete the Sonar section (`:816-865`): its Ping button sends a detection in a main phase, which the engine refuses, and it holds "untargetable until pinged". Delete the "fleet n + flag" chip (`:774-776`). Both seats' pills read `tc_max` and `sc_max` from the state (`:746-747`, `:772-773`), with a `title` naming them ("Dive refills to 3").
6. Keep `DepthsGameBoardProps` (DEP-7 adds to it).

Vitest (`frontend/src/games/depths.test.tsx`):
- two staged attackers and Fire call `onDeclareAttackers` once, with both entries and each one's `firing_band`;
- a detection context renders each attacker's `cost` from the context, including Silent Running's +1, and Detect sends the chosen ids;
- an interception context lists only each attacker's own `interceptors`;
- with a `discard` pending choice for the viewer in the store, the modal renders and its submit posts the chosen ids (`matchAPI.submitChoice` mocked);
- the pills read "/ 3" for `tc_max: 3` for both seats, and none of "untargetable", "+ flag", "fleet" renders.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1 and 3 to 7's. Use PLAN §4.2: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the tests, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs per step.
2. **The new file**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_human_combat.py` passes, twice.
3. **One loop**: `grep -n "async def run_game_loop\|async def get_human_action\|_depths_consecutive_timeouts\|_pending_action_future" src/server/modes/depths_mode.py` prints nothing (the choice wait of step 5 is the only reader of `_action_processed_event` left there). `git grep -n "_depths_consecutive_timeouts" HEAD -- src tests scripts` prints only the kept test id string.
4. **The Depths tests**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/test_mode_adapter_dead_llm.py tests/server/test_client_state_fixes.py`. Everything passes apart from the recording ids and the two Depths cases of `tests/test_mode_adapter_dead_llm.py` (step 2.4, with the scratch copy's run beside them); the 131 puzzle tests and DEP-3's 6 server tests pass.
5. **Bot games unchanged except by the Flagship rule**: the event-log recording (a bot-against-bot game) at your head equals step 1's, since steps 2 to 7 touch only a person's path and the server. Step 1's differs from step 0's only from where a medium bot used to put its Flagship into an attack or an interception, if it ever did; name it.
6. **The client**: from `frontend/`, with `node_modules` linked to hd-bots' packages (not committed) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` there: `npx vitest run --config <scratch config> src/games/depths.test.tsx src/components/actions/ChoiceModal.test.tsx` passes (pass `--minWorkers` with `--maxWorkers` if you cap workers, §4.2); `npx tsc --noEmit`; `npm run build`. `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
7. **`ci_quick`**: `scripts/ci_quick.sh --base <wave base> depths` passes, apart from the ids this brief names.
8. **The server imports**: `python3 -c "import src.server.main"` exits 0.
9. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names. Every difference is a new id of yours (passed), an id under "Tests your change flips", or a recording id. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

- `tests/test_mode_adapter_dead_llm.py` (SCP-4's this wave): the Depths cases of `test_consecutive_timeouts_finish_match` and `test_streak_resets_when_action_arrives` read the old counter and fail at your head. Report the replacement row of step 2.4, with the ids it keeps; the integration applies it.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` and, if the Flagship rule changes a bot's choice, `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`: changed on purpose ("Recordings").
- Any other flip, in a file you do not own: do not edit it; name it in your report with the commit, the cause and what it should now hold (§4.2).

## What must not change, and the recordings

- A bot seat's play in every phase, apart from the Flagship no longer attacking or intercepting.
- DEP-3's contract: End ends this turn only; a refused move returns the engine's reason and writes no log line; an error inside a handler surfaces; the End after which the bot wins returns at once.
- The thirteen Depths action types and the `/choice` route. `DepthsGameBoardProps`. The names the puzzle loader and the bot call: `_validate_attacker`, `can_intercept`, `declare_attackers`, `resolve_detection`, `declare_interceptors`, `detection_cost`, `legal_targets_for`.
- `_add_log`'s text, and every file under "Do not touch".
- **Recordings** (PLAN §4.2). This unit changes how a human-against-bot game plays (defence prompts, the discard choice) and what the server sends (`tc_max`, `sc_max`, current toughness, the combat context). The recorder's Depths human deploys each hand card, sends End on its turn, and answers any prompt on the bot's turn with `DEPTHS_DETECT` and no targets (`snapshot_recorder.py:388-391`); it never attacks and never intercepts, and it answers a choice with its first options. So:
  1. After each step, record both to scratch (step 0's commands with `--out <scratch>/depths.<step>.json` and `<scratch>/events.<step>.json.gz`) and compare each with the previous step's, every differing path grouped, not only the first.
  2. Name each difference with its cause and step. Expected, as a guess to check: step 1 the event log, only if the medium bot ever declared or intercepted with its Flagship; step 2 none; step 4 one more decision point at each bot attack the person could have blocked, with `depths_combat` set there; step 5 a decision point where the person passes 8 cards, if the game reaches one, and later play from it; step 6 `tc_max` and `sc_max` in every snapshot, and `toughness` wherever an effect changed a Vessel's hull.
  3. If the recorder stops with "game loop neither ended nor waited on the human", a prompt opened that the recorder cannot answer: step 4 opened an interception prompt with nothing detected, or step 5's wait does not set the session's choice fields. Fix the cause.
  4. Never pass `--write` and never commit a fixture. List the recording ids as changed on purpose. DEP-4 and ENG-RNG change the same recordings this wave; the integration re-records once on the merged head.

## Not this unit's (report, do not fix)

- `GameState.depths_combat` (`types.py:1658-1662`), declared and read by nothing: §7's `types.py` list.
- `game.ts`'s `depths_combat` type lags the context's new keys: SRV-3.
- The Ultra prompt says `DEPTHS_DECLARE_ATTACKERS` belongs to ENGAGEMENT, and its agent exits when not active, so it never defends: the next owner of `prompts/ultra_ai/depths.md`.
- The phase label (`PRECOMBAT_MAIN`), the standing sentences "Click one of your vessels…" and "Your turn — deploy / dive / engage.", "No active Doctrines.", and the end screen: DEP-9.
- Every card plays as a Vessel, no ability button, "Free" costs: DEP-7.
- Two `DepthsCombatManager`s per game once DEP-4 lands: DEP-8.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` and add any directory your files need (`prompts` is on the list).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run. Never stop a process by pattern.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. No tournament, no ladder, no long-lived process. A test that could start the Ultra launcher patches `src.server.routes.match._spawn_ultra_subprocess` first.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it.
- **Scratch and the public repository.** Scratch files, XML, logs and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository. Commit no key, no token and no absolute path from this machine.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each open item's reproduction at the base.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The answer contract as built: each prompt a person can meet (attack declaration, detection, interception, discard), what answers it, what passes it, and one example of each refusal reason.
- The combat context as built: its keys per phase, and when it is set and cleared.
- The choice wait as built: the hook, the session fields it sets, the timeout answer, and how a game that ends during the wait leaves it.
- Every recording difference, with its cause and the step that made it; the bot choices the Flagship rule changed, if any.
- Every test id whose outcome changed, with the reason; the flips in files you do not own among them.
- Design calls you made: the attack sent from Maneuver; the prompts that open only when a block is possible; the seats asked; anything else.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, including those under "Not this unit's".
