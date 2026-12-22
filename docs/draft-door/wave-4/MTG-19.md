# MTG-19: Engine rules outside the cast path: who may tap and attack, what destroys, what blocks, what is paid and lost

Wave 4. Runs beside MTG-7, MTG-6b and MTG-18 (disjoint files). Depends on MTG-5 and MTG-17 (wave 3), both merged on `hd-bots`. Later units that need it: MTG-9 (W5, the port, whose `apply` and forks see these rules), MTG-10 (W5, the combat model, which must match the engine's blocks on planeswalkers). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-19, and §4.10 items 33, 34, 35, 40, 41 (auto-pay's half), 56, 58, 61, 62 and 63, with the changes under "Scope against the plan's row". Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for normal mechanics that work as printed. Wave 3 found eight Magic rules the engine gets wrong outside the cast path, each on a card a served deck plays. This unit makes them follow the Comprehensive Rules (CR).

What a player or a caller sees when it is done:

- **A creature waits for its controller's turn, by one rule (CR 302.6).** A creature may attack or pay {T} only if its controller has controlled it continuously since that controller's most recent turn began. Today `mana.summoning_sick` (`mana.py:996-1011`) asks only whether the creature entered since the *current* turn began. So Llanowar Elves (Mono-Green Landfall, Golgari Midrange and Simic Ouroboroid, 4 each) that entered on A's turn are offered `mana:0` to A on B's turn, and a Bear whose control A gained this turn can attack. `activated.can_pay_activation` still reads the flag (`activated.py:566-575`), so two rules decide one question. After: one rule, in `summoning_sick`, read by attacks, mana abilities, auto-pay and every other {T} ability.
- **Indestructible survives a destroy effect (CR 702.12b).** Today `DESTROY` (turned into `OBJECT_DESTROYED` by `game.py:632-662`) and `OBJECT_DESTROYED` put an indestructible creature in the graveyard (`pipeline/handlers/zone.py:569-610`). Sapling Nursery (Mono-Green Landfall ×4) and Vivien Reid's emblem (×1) grant indestructible. MTG-5 fixed only the priority loop's lethal-damage check.
- **A defender is asked to block an attack on its planeswalker (CR 506.2, 509.1a).** Today `combat._declare_blockers_step` (`combat.py:239-294`) gives each defending player only the attackers whose `defending_player_id` is that player (`:254-257`). An attack on a planeswalker carries the planeswalker's id, so nobody is asked, and Ral goes from 4 loyalty to 2 unblocked. Vivien Reid is served.
- **Auto-pay's costs happen as events.** Today `ManaSystem.pay_cost` (`mana.py:1469-1510`) taps sources and cost-tapped permanents and lowers life on the state directly (`:1503-1506`), so no trigger hears them. After: each tap is a `TAP` event and life paid is a `LIFE_CHANGE` event, through the game's pipeline. A source tapped for its own mana carries `for_mana: True`, so Badgermole Cub ("Whenever you tap a creature for mana, add an additional {G}", 12 copies served) can hear it once MTG-18 wires the card. Auto-pay's "Tap an untapped creature" reads current types, so a land animated this turn counts.
- **Damage that can't be prevented is dealt.** Today the PREVENT phase runs every PREVENT interceptor on every event (`pipeline/core.py:187-206`). After: a `DAMAGE` event that carries `cant_be_prevented: True` runs none. MTG-18 makes Sunspine Lynx (Mono-Red ×4) mark damage so.
- **"Exile this enchantment" is a cost.** `parse_activation_cost` reads "Exile this card" only (`activated.py:280-282`).
- **Damage to a player counts as life lost this turn.** The tally counts `LIFE_CHANGE` only (`turn_state.py:167-196`); damage lowers life with no `LIFE_CHANGE` (`pipeline/handlers/damage.py:41-45`). So `life_lost_this_turn` misses every point of damage. No real-set card reads it yet (Hired Claw counts damage itself, MTG-6); the rule is fixed before one does.
- **"Discard a card" makes its player choose.** A Magic `DISCARD` with an amount and no card discards nothing (`pipeline/handlers/draw.py:224-278` acts only on `object_id`). Real-set files hold about 80 such payloads (a grep count, by hand: 67 with `amount`, 15 with `count`).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §2.1 (the proof rule, "identical" means id-free), §3.1 (the MTG row), §3.6 ("Best reading"), §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.3 (rows `priority.py`/`mana.py`, `combat.py`/`activated.py`, `turn.py`/`turn_state.py`, `pipeline/**`, `tests/test_mtg_deck_census.py`, `src/engine/game.py`), §4.7 (rows MTG-5, MTG-17, MTG-6b, MTG-18, MTG-19, MTG-9, MTG-10), §4.10 (items 33-35, 40, 41, 56, 58, 61-63, 67, and the paragraph under the table), §5 (the id row: one extra query shifts later ids), §7 ("Left as they are", the `game.py` and Hearthstone state-based checks).
- Wave-3 reports: `wave-3/reports/MTG-5.md` ("Not done" step 3.1, "Breaks for others"), `MTG-17.md` ("The mana reader as built", "Breaks for others"), `MTG-6.md` ("Kept", "Breaks for others"), `INTEGRATION.md` ("MTG engine, no unit named", "Next owner of `src/engine/mana.py`", the closing's "Still open for wave 4").
- `docs/draft-door/games/mtg.md` §1 (lines 6-21) and §3 item 9 (line 99, the evaluator's combat model).
- The code at `aeefe21f6`:
  - `src/engine/mana.py`: `summoning_sick` `:996-1011`, `_beyond_tap_payable` `:1178-1186`, `_tap_candidates` `:1188-1200`, `get_untapped_mana_sources` `:1203-1222`, `taps_when_paying` `:1228-1236`, `_beyond_tap` `:1409-1431`, `pay_cost` `:1469-1510`.
  - `src/engine/activated.py`: `parse_activation_cost` `:242-320` (self-exile at `:280-282`), `can_pay_activation` `:526-635` (the flag at `:566-575`), `pay_activation_cost` `:637` on (mana at `:666`).
  - `src/engine/combat.py`: `_declare_blockers_step` `:239-294`, `_can_attack` `:504-537`, `check_blocks` `:570-597`, `_block_refusal` `:599-634`, `_get_defending_players` `:689-692`.
  - `src/engine/turn.py:158-166` (the turn-start stamp) and `:206-215` (`_clear_summoning_sickness`). Read only.
  - `src/engine/pipeline/handlers/control.py` whole (28 lines).
  - `src/engine/pipeline/handlers/zone.py:569-610` (`_handle_object_destroyed`).
  - `src/engine/pipeline/handlers/draw.py:224-278` (`_handle_discard`).
  - `src/engine/pipeline/core.py:26-85` (`emit`, `_process_single`), `:187-206` (`_run_prevent_phase`).
  - `src/engine/turn_state.py:44-55` (the accessors), `:125-138` (`_get_rng`), `:167-196` (the life tally), `:390-413` (the combat-damage tally, the model for a damage filter), `:509` on (`register_turn_state_tracker`).
  - Read only: `src/engine/priority.py:2583-2600` (`_mana_ability_payable` calls `summoning_sick`), `:2609-2653` (`_pay_text_mana_cost`, the hand path's taps), `:4669` on (`_check_state_based_actions`; indestructible at `:4721-4730`); `src/engine/game.py:94-97` (`state._pipeline`, `state._game`), `:632-662` (DESTROY to OBJECT_DESTROYED); `src/engine/turn.py:807-912` (the zero-loyalty and legend-rule checks, reasons `zero_loyalty` and `legend_rule`); `src/engine/pending_choice_helpers.py:221-272` (`create_choice_and_resolve`); `src/engine/pipeline/handlers/damage.py:28-45`; `src/ai/evaluator.py:253-270` (the legacy bot's own copy of the turn-start rule, not yours); `tests/test_summoning_sickness.py` whole; `tests/ai/mtg/puzzle_setup.py:185-206` (how the puzzle loader stamps sickness).

## Files you own

- `src/engine/mana.py`
- `src/engine/activated.py`
- `src/engine/combat.py`
- `src/engine/turn_state.py`
- `src/engine/pipeline/core.py`: the PREVENT phase only (`_process_single`'s prevent branch and `_run_prevent_phase`).
- `src/engine/pipeline/handlers/zone.py`: `_handle_object_destroyed` only.
- `src/engine/pipeline/handlers/draw.py`: `_handle_discard` only.
- `src/engine/pipeline/handlers/control.py`: `_handle_gain_control` only (added by this brief; see below).
- New: `tests/test_mtg_engine_rules_w4.py` (the `test_mtg_*` name gives it the mtg marker, `tests/conftest.py:79-81`).
- Your report: `docs/draft-door/wave-4/reports/MTG-19.md`.

## Scope against the plan's row

Each change was made by the writer of the four wave-4 Magic briefs (MTG-7, MTG-6b, MTG-18, MTG-19), who checked the code for it. The coordinator is told in the return.

1. **`pipeline/handlers/control.py` is added.** CR 302.6 needs to know when control last changed. The engine keeps no record of it: `_handle_gain_control` sets the flag and the controller (`control.py:25-28`) and nothing else. No wave-4 unit owns the file (PLAN §4.3 names only `core.py`, `zone.py` and `draw.py` for W4 in `pipeline/**`). The change is one timestamp, step 1.
2. **Badgermole Cub and Sunspine Lynx are split by a contract.** Their card code is in `avatar_tla.py` and `bloomburrow.py`, which MTG-18 owns this wave. This unit builds the engine half: auto-pay's `TAP` with `for_mana`, and the PREVENT phase's reading of `cant_be_prevented`. MTG-18 builds the card half on the same contract (below). Your tests prove the engine half with events built in the test, not with the cards. The census entries for both cards stay until the wave's integration deletes them (PLAN §4.3: the census is MTG-6b's this wave).
3. **Hired Claw and Sapling Nursery keep their card code.** Hired Claw counts damage itself (MTG-6) and Sapling Nursery registers "Exile this card" (MTG-6). Both work today. This unit fixes the engine reads (the tally, the cost phrase). Switching the two cards to them needs their card files at a head that has this unit's change, so it waits for the next unit that owns the card files after wave 4: the wave-4 checker placed it on MTG-20 (wave 5). The Bloomburrow cards that read keys nothing writes, `ADD_MANA` with no handler, and `MANA_PRODUCED` into a pool nothing spends go to PLAN §7 (no served card reads or emits them); list them in the report as you meet them. Your regression tests use abilities and readers built in the test.
4. **The hand path's half of item 41** (a hand-tapped "Tap an untapped permanent you control" asks which, and reads current types) is MTG-6b's (`priority.py`, `casting_costs.py`). This unit does auto-pay's half only.

## The contracts with MTG-6b and MTG-18

Each contract is worded the same in every wave-4 Magic brief it concerns (MTG-6b, MTG-18, MTG-19). Build your half to its words; a change you need to one is reported, not made.

- **A creature tapped for mana.** A permanent tapped to pay its own mana ability's {T}, by hand or by auto-pay, is tapped by a `TAP` event whose payload holds `object_id` and `for_mana: True`, processed by the game's pipeline. A permanent tapped to pay another part of a cost (Gene Pollinator's "Tap an untapped permanent you control") gets a `TAP` event without `for_mana`. This unit emits them from auto-pay. MTG-6b adds `for_mana` to the hand path's tap of the source. MTG-18 makes Badgermole Cub hear a `TAP` with `for_mana` of a creature its controller controls.
- **Damage that can't be prevented.** A `DAMAGE` event whose payload holds `cant_be_prevented: True` runs no PREVENT interceptor, so nothing prevents it. This unit implements it in `pipeline/core.py`. MTG-18's Sunspine Lynx sets the key on every `DAMAGE` event while it is on the battlefield, with a TRANSFORM interceptor (TRANSFORM runs before PREVENT, `core.py:55-62`).
- **`summoning_sick(obj, state)` keeps its name and signature.** `priority.py:2592` (MTG-6b's file) and `combat.py:523` call it.

## Do not touch

- `src/engine/priority.py`, `spree.py`, `warp.py`, `cast_permission.py`, `casting_costs.py`, `bending.py`, `src/engine/__init__.py`, `tests/test_mtg_deck_census.py`, `tests/ai/mtg/*`: MTG-6b this wave.
- `src/engine/stack.py`, `src/cards/**`, `tests/cards/mtg/*`: MTG-18 this wave.
- `src/server/**`, every frontend file: MTG-7 this wave (or other tracks).
- `src/engine/game.py` and `src/engine/mode_adapter.py`: HS-6 this wave. `Game.check_state_based_actions` (`game.py:454`) and the Hearthstone adapter's lethal check stay as they are (PLAN §7).
- `src/engine/turn.py`, `src/engine/types.py` (no unit edits `types.py`), `src/engine/queries.py`, `src/engine/pending_choice_helpers.py`, `src/engine/pipeline/handlers/{damage,library,misc,counters}.py` and every other handler: read only.
- `src/ai/**`: the legacy bot's own sickness rule (`evaluator.py:253-270`) stays until MTG-13 deletes it.
- Every existing test file. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2).

## Change

Do the steps in this order. Commit each green step on its own.

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_engine_rules.py tests/test_mtg_engine_rules_w3.py tests/test_mtg_combat_rules.py tests/test_mtg_priority_rules.py tests/test_mtg_mana_rules.py tests/test_mtg_mana_pool.py tests/test_mtg_cost_choices.py tests/test_mtg_seat_choices.py tests/test_summoning_sickness.py tests/test_activated_abilities.py tests/test_activated_x_cost.py tests/test_granted_activated.py tests/test_threaten.py tests/test_ai_x_ability_board_ev.py tests/test_fae_but_mid_interceptors.py tests/test_engine_niche.py tests/test_keywords_from_text.py tests/test_mtg_deck_census.py tests/cards/mtg tests/ai/mtg tests/server/test_client_state_snapshots.py` and keep the output. Call it the neighbours list.
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. Run MTG-5's probes from the run's scratch folder (`<run-scratch>`, whose path the coordinator gives), from your worktree root with `PYTHONPATH=.`. At `aeefe21f6` they print:
   - `<run-scratch>/hd/w3/MTG-5/breaks_probe2.py`: `1a Llanowar Elves entered on A's turn; on B's turn A is offered: ['mana:0']`, `1b A gained control of B's Bear this turn: can attack: True`, `2 attack on B's planeswalker: B asked to block: [] | loyalty 4 -> 2`.
   - `<run-scratch>/hd/w3/MTG-5/destroy_indestructible.py`: `DESTROY on an indestructible 2/2: zone GRAVEYARD` and the same for `OBJECT_DESTROYED`.
   - `<run-scratch>/hd/w3/MTG-5/sick_rules_probe.py`: cases A, B and C each `offered to A: []` (the flag `can_pay_activation` reads; case C is MTG-8's hand-stamped probe).
4. Reproduce, with a short probe of your own each, the items no probe above covers: Gene Pollinator auto-paid for a spell (MTG-17's `<run-scratch>/hd/w3/MTG-17/bot_games.py` shows the payment) emits no `TAP` event (spy on `pipeline.emit`, or read `state.event_log`); a PREVENT interceptor built in the test that prevents all damage still prevents a `DAMAGE` event carrying `cant_be_prevented: True`; `parse_activation_cost('Exile this enchantment')` reads no self-exile; a 3-damage `DAMAGE` event to a player leaves `life_lost_this_turn` at 0; a Magic `DISCARD` `{'player': p, 'amount': 1}` with three cards in hand leaves the hand at three.
5. Count the payloads step 8 changes: a script over `src/cards/*.py` (real sets only, not `src/cards/custom/`) that lists each `EventType.DISCARD` payload with no `object_id`, its keys, and whether its card is served (`tests/test_mtg_deck_census.py`'s `served_cards()`). Keep the list; the report gives the counts.

### Step 1. One summoning-sickness rule (CR 302.6)

The engine already keeps the parts of the rule, in three places that do not agree:

- `state.turn_start_timestamp` is stamped as each turn begins (`turn.py:158-165`). Anything that entered at or after it entered this turn.
- `obj.state.summoning_sickness` is set when a permanent enters (`zone.py:241`, `:497`, `:747`; `game.py:312`) or changes control (`control.py:28`), and cleared for the active player's permanents as their turn begins (`turn.py:206-215`). In a game the turn manager runs, it is exactly "not controlled since its controller's most recent turn began". In a harness that runs no turn it is stale: `create_object` sets it True on the battlefield and nothing clears it.
- Harnesses stamp `turn_start_timestamp` by hand and set `entered_zone_at` to say "established" (`tests/test_summoning_sickness.py:56-67`; the puzzle loader sets both, `puzzle_setup.py:190-205`).

Make `summoning_sick` answer the rule from them, so a game the turn manager runs gets CR 302.6 and each harness keeps its meaning:

1. `_handle_gain_control` (`control.py:8-28`) records when control changed on the object, next to the flag it already sets: `obj.state._controlled_since = state.next_timestamp()` (an attribute set the way `_restore_controller_eot` is set at `:22-23`; `ObjectState` has no field for it and `types.py` is not edited).
2. `summoning_sick(obj, state)` (`mana.py:996-1011`), for a creature (`is_creature`) without haste:
   - With no turn begun (`turn_start_timestamp` is 0): sick iff it entered at `state.timestamp` **and** its flag is set. (Today: the first half only. The second half keeps the harnesses that clear the flag by hand to mean "established"; MTG-5's report counted 13 of them, "Not done", step 3.1.)
   - Otherwise, let `since` be the later of `obj.entered_zone_at` and `obj.state._controlled_since` (when set). Sick iff `since >= turn_start_timestamp` (it entered or changed control this turn), or its controller is not the active player and its flag is set (it entered or changed control since its controller's most recent turn began, which is before the current turn).
   - Keep the docstring's CR reference and say the rule in it. Keep the name and signature.
3. `can_pay_activation` (`activated.py:566-575`): replace the flag check with `summoning_sick(obj, state)` for an ability that requires {T}. This is MTG-5's step 3.1, which it left undone because the old `summoning_sick` was wrong.

Check the rule against each case before you write the tests, and keep the table in the report:

| Case | Expected (CR 302.6) |
|---|---|
| Llanowar Elves entered on A's turn; now B's turn | sick: no `mana:0` for A |
| the same Elves on A's next turn | not sick |
| A creature A controls that entered on B's turn (flash), on B's turn | sick |
| A gained control of B's Bear on A's turn | sick: cannot attack, no {T} |
| An established creature on its controller's opponent's turn | not sick: may tap for mana |
| MTG-8's hand-stamped probe (flag True, entered before the stamp, controller active, no control change) | not sick |
| No turn begun, flag cleared by hand | not sick |
| No turn begun, entered at `state.timestamp`, flag set | sick |

Regression tests (`tests/test_mtg_engine_rules_w4.py`), each failing at the base: Llanowar Elves that entered on its controller's turn is offered no `mana:0` on the opponent's turn, and is offered it on its controller's next turn (run the turns with `game.turn_manager.run_turn`, or stamp them exactly as `turn.py:158-166` does, and say which); a creature whose control was gained this turn cannot attack (`CombatManager._can_attack`) and is offered no {T} ability; the same creature attacks on its new controller's next turn; MTG-8's hand-stamped probe is offered its {T} ability (`<run-scratch>/hd/w3/MTG-5/sick_rules_probe.py` case C). Then run the neighbours list: a test that sets the flag by hand and expects the old answer may flip; name each with the expectation it should now hold.

### Step 2. Indestructible on every destroy path (CR 702.12b)

In `_handle_object_destroyed` (`zone.py:569-610`), in a Magic game (`state.game_mode == "mtg"`), an object on the battlefield that `has_ability(obj, 'indestructible', state)` is not moved when the event destroys it. A put-into-graveyard that is not destruction still moves it: the payload reasons `zero_toughness` (`priority.py`'s check), `zero_loyalty` (`turn.py:818-819`, `planeswalker.py:467`) and `legend_rule` (`turn.py:905-908`). Grep every `OBJECT_DESTROYED` payload's `reason` in `src/engine` and the real-set files first, and list in the report each reason you treat as destruction and each you do not.

The game-mode guard is deliberate: no card of the other games prints indestructible, and an extra `has_ability` query in the other nine modes' destroy path would shift their later event ids (PLAN §5, the id row) and could move their recordings.

Regression tests, each failing at the base: an indestructible 2/2 stays on the battlefield after a `DESTROY` event and after an `OBJECT_DESTROYED` event with no reason; it goes to the graveyard on `zero_toughness`; Sapling Nursery's granted indestructible (served; build the grant as its card does) survives a "destroy target creature" spell from a served deck, cast through the priority loop. A death trigger does not fire for the indestructible creature (check with a "whenever a creature dies" card or interceptor).

### Step 3. Blocks against an attack on a planeswalker (CR 506.2, 509.1a)

In `_declare_blockers_step` (`combat.py:254-257`), a defending player's relevant attackers are those attacking that player or a planeswalker that player controls (read the planeswalker's controller from `state.objects`). `session._declare_blockers` (MTG-7's file this wave) builds the person's options from the attackers this step passes (`session.py:1961-2000`), and the bot's `get_block_declarations` reads the same list, so both seats are asked with no change outside `combat.py`. Check that `check_blocks` and `_block_refusal` (`:570-634`) accept such a block (they do not read the attacker's defender; confirm it).

Regression tests, each failing at the base: an attack on B's planeswalker asks B to block (a sync block handler built in the test records what it was offered), and a block B declares stops the damage to the planeswalker; `<run-scratch>/hd/w3/MTG-5/breaks_probe2.py` case 2 prints the planeswalker in the offer and loyalty 4 → 4 when blocked.

### Step 4. Auto-pay's costs happen as events

1. **Emit, through the game.** `pay_cost` (`mana.py:1469-1510`) taps sources and cost-tapped permanents and lowers life directly. When the state belongs to a game (`getattr(self.state, "_pipeline", None)`, set at `game.py:97`; `face_down.py:132` reads it the same way) and the game is Magic, emit instead:
   - for each tapped source, `TAP` `{'object_id': id, 'for_mana': True}`;
   - for each permanent a source's cost taps, `TAP` `{'object_id': id}`;
   - for the life paid, one `LIFE_CHANGE` `{'player': pid, 'amount': -life}`, and do not also lower `player.life` (the handler does; paying it twice is the failure to test for).

   Set `tapped` on the state before emitting, as the hand path does (`priority.py:2617-2621`), so nothing later in the same payment reuses a permanent. With no pipeline (a bare `ManaSystem` in a unit test), keep today's direct changes. Each event's `source` is the tapped source (for a cost tap, the source whose cost it pays) and its `controller` the paying player.
2. **Nested emission.** `pay_cost` is called inside the priority loop's handlers (`priority.py:2624`, `:3266`, `:4119`, `:4200`, `:4256`), from `activated.pay_activation_cost` (`activated.py:666`), from `game.py:1362` and `tiered.py:272`, `:347`, some of them during a resolve. `EventPipeline.emit` processes its own queue and returns (`core.py:26-50`), so a nested call is safe as far as this reading goes (a reading, not a run). Prove it: pay a cost from inside a resolving spell's `resolve` in a test and check the events reached `state.event_log` once each.
3. **Current types.** `_tap_candidates` (`mana.py:1188-1200`) and `_beyond_tap_payable` (`:1178-1186`) read printed types (`obj.characteristics.types`). Read `queries.get_types(obj, state)`, so a land animated this turn can pay "Tap an untapped creature you control" (CR 302.6 does not stop a creature being tapped for *another* permanent's cost; the docstring at `:1191-1194` already says so).

Regression tests, each failing at the base: Gene Pollinator auto-paid for a blue spell emits a `TAP` with `for_mana` for the Pollinator and a `TAP` without it for the permanent it taps; Starting Town auto-paid for green emits `LIFE_CHANGE -1` once, and its controller goes 20 → 19, not 18; an interceptor built in the test that hears `TAP` with `for_mana` of a creature fires once for a creature auto-paid and not for a land (this is the half of Badgermole Cub's rider this unit owns); a land animated this turn pays a "Tap an untapped creature you control" cost through auto-pay. Run MTG-17's `<run-scratch>/hd/w3/MTG-17/bot_games.py` (two games) and check both still end with a winner and no raise.

### Step 5. Damage that can't be prevented

In `_process_single`'s PREVENT branch (`core.py:58-63`) or `_run_prevent_phase` (`:187-206`): a `DAMAGE` event whose payload holds `cant_be_prevented` truthy runs no PREVENT interceptor (none of their handlers runs, so none consumes a use or emits a side effect, Divine Shield's break included). Every other event is unchanged.

Regression tests, each failing at the base: a PREVENT interceptor built in the test that prevents all damage to a creature stops a plain `DAMAGE` event and does not stop the same event with `cant_be_prevented: True` (the creature is marked); a prevention helper a real card uses (`interceptor_helpers.py:3911` or `:4071`, read only) is skipped the same way. Hearthstone's Divine Shield test still passes (`tests/test_hearthstone*` that name it; find them with grep).

### Step 6. "Exile this enchantment" is a cost

In `parse_activation_cost` (`activated.py:280-282`), "Exile this card" and "Exile this <type word>" (enchantment, artifact, creature, land, permanent) set `exile_self`. Keep the seven-value return. Regression test, failing at the base: an ability registered with `"Exile this enchantment: <effect>"` on an enchantment is offered, and paying it exiles the enchantment. Sapling Nursery keeps its "Exile this card" registration (scope item 3); check it is still offered and still exiles itself.

### Step 7. Damage to a player is life lost this turn

In `turn_state.py`, count a resolved `DAMAGE` event whose `target` is a player (`target in state.players`) and whose amount is above 0 as `life_lost_<player>` (`:167-196` counts `LIFE_CHANGE`; `:390-413` filters damage to a player and is the model). Damage to a Hearthstone hero stays out: a hero is an object, not a player id, and its damage goes through armor first (`damage.py:56-62`). A prevented `DAMAGE` event never reaches REACT, so it does not count.

Regression tests, each failing at the base: 3 combat damage and 2 noncombat damage to a player make `life_lost_this_turn` 5; a prevented `DAMAGE` adds nothing; a `LIFE_CHANGE -2` still adds 2. No real-set card reads `life_lost_this_turn` at `aeefe21f6` (grep: only the re-export at `interceptor_helpers.py:6058`), so the test reads the accessor. Several Bloomburrow cards read a key nothing writes (`life_lost_turn_<turn>_<player>`, for example `bloomburrow.py:2123`, `:3326`); none is served, so they stay (list them in the report). Hired Claw's own count keeps working (its card test in `tests/cards/mtg/test_mtg_cards_bloomburrow.py` passes).

### Step 8. A Magic DISCARD with an amount and no card asks its player

In `_handle_discard` (`draw.py:224-278`), in a Magic game, a payload with `player` and `amount` (or `count`) and no `object_id` makes the player choose that many cards from their hand. Read the keys step 0.5 listed: `chosen_by` (another player chooses, as Duress does), `random` (pick with `_get_rng(state)`, never the global `random`), the filters (`nonland`, `nonland_only`, `nonland_permanent`, `card_filter`), and `optional`. Treat a key you meet that is not on this list as unread and list it in the report.

- A hand with exactly as many eligible cards as asked, or fewer, discards them all without asking (no chooser with one choice).
- Otherwise create the choice with `create_choice_and_resolve` (`pending_choice_helpers.py:221`), with each option a card id with its name as the label, `min = max = n`, and a handler that returns one `DISCARD` `{'player', 'object_id'}` per pick. A bot seat is answered inline through `heuristic_pick`; write the pick rule in one function and state it in the report (a suggestion: lands first while the seat has four or more lands in play, then the highest mana value).
- Return the handler's events from `_handle_discard`; the pipeline processes a handler's returned events (`core.py:369-391`).
- Every other game's discards keep their behaviour: their payloads go through the code as today.

Regression tests, each failing at the base: `{'player': p, 'amount': 1}` with three cards in a person's hand leaves a `discard` choice of three options, and answering it discards the chosen card; the same for a bot seat discards one card at once; `amount: 2` with two cards discards both without asking; `random: True` discards the same card under one `rng_seed` with the global `random` perturbed between two runs; `chosen_by` gives the choice to the named player. Then name each served card from step 0.5 whose behaviour changed, with its card test's outcome (MTG-18 owns `tests/cards/mtg/`; a flipped card test is reported, not edited).

## Open items the planner gave this unit

Each was found in wave 3 (PLAN §4.10). Reproduce it first (step 0), then fix it.

| # (§4.10) | Item | Step |
|---|---|---|
| 33 | `mana.summoning_sick` is wrong under CR 302.6 | 1 |
| 34 | DESTROY and OBJECT_DESTROYED kill an indestructible creature (the handlers; `game.py`'s and Hearthstone's checks stay, §7) | 2 |
| 35 | No block is asked for an attack on a planeswalker | 3 |
| 40 | Auto-pay's costs beyond {T} emit no event | 4 |
| 41 | Auto-pay's "Tap an untapped creature" reads printed types (the hand path is MTG-6b's) | 4.3 |
| 56 | Badgermole Cub hears no creature tapped for mana (the engine half; MTG-18 wires the card) | 4 |
| 58 | Sunspine Lynx's "damage can't be prevented" is unread (the engine half; MTG-18 marks the damage) | 5 |
| 61 | A DISCARD with an amount and no card discards nothing | 8 |
| 62 | "Exile this enchantment" is not read as a cost | 6 |
| 63 | The life-lost tally ignores damage | 7 |
| 67 | Sunspine Lynx kept against MTG-6's brief (accepted; its engine half here) | 5 |
| MTG-5 step 3.1 | `can_pay_activation` reads the flag, not the one rule | 1.3 |

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** For each step, PLAN §4.2's form: `git diff <base>..HEAD -- <that step's source files> | git apply -R`, run its tests, then `git checkout -- <those files>`. Paste both runs, with the failing assertion of each base failure. A guard test that passes at both is named as a guard in its docstring.
2. **The probes at your head:** `breaks_probe2.py` (1a `[]`, 1b `False`, case 2 the planeswalker offered), `destroy_indestructible.py` (both `BATTLEFIELD`), `sick_rules_probe.py` (A and B `[]`, C `['activated:0']`), and your step-0.4 probes.
3. **The case table of step 1**, filled in from a run at your head.
4. **No served game breaks.** Eight seeded bot-against-bot games through `Game.run_turn` with two medium `AIEngine` seats (set up as `tests/ai/core/conftest.py:73-102` sets one; a 30-turn cap): Mono-Green Landfall, Golgari Midrange and Simic Ouroboroid each against Mono-Red Aggro, and Azorius Control against Mono-Green Landfall, seeds 1 and 2. Each ends with a winner or the cap, and none raises. Count per game: `TAP` events with `for_mana` from auto-pay, `DISCARD` choices asked, destroy events on an indestructible object. These eight are the only games you run.
5. **The neighbours list** of step 0 at your head: every test passes, or its change is named with its cause and the expectation it should now hold.
6. `python3 -c "import src.server.main"` exits 0.
7. `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2). `mana.py`, `combat.py` and `pipeline/**` are shared paths, so it escalates to the full suite, and it cannot exit 0 while the base's failures stand; show it green by suite_diff (proof 8), not by its exit code.
8. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>` with the base files the run's prompt names. Each difference is one of: your new ids, all passed; the `[mtg]` recording, changed on purpose; any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- MTG-2's trample and menace, MTG-16's deathtouch, lifelink and damage rules, MTG-5's cost choices, refusals and combat requests, MTG-17's mana reading and restrictions (`tests/test_mtg_combat_rules.py`, `tests/test_mtg_engine_rules.py`, `tests/test_mtg_engine_rules_w3.py`, `tests/test_mtg_cost_choices.py`, `tests/test_mtg_seat_choices.py` pass unchanged).
- `summoning_sick`'s name and signature; `parse_activation_cost`'s seven-value return; `pay_cost`'s signature and its `bool` answer; `can_pay_activation` and `pay_activation_cost` signatures.
- Every game but Magic: the other nine recordings pass unchanged, and no other mode's destroy, discard, damage or tally behaviour moves. Each Magic-only change checks `state.game_mode == "mtg"` where the code is shared.
- A sync attack or block handler behaves as today.
- The legacy bot's choices, apart from what the rules now allow or forbid.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes how Magic plays (sickness, auto-pay events, discards), so:

1. Record Magic after each step that can change it (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`) and compare it with step 0's, every snapshot and every path. Name each difference with its cause and its step. Expected, as a guess to check: step 1 changes nothing unless the recorded UB mirror taps a creature on the opponent's turn or steals one; step 4 changes nothing the client shows unless the game auto-pays a cost beyond {T}; step 8 changes the game from the first card-less discard a served UB card makes.
2. Run all ten recording tests at your head: every mode but Magic passes. If another differs, find why before you go on.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-7, MTG-6b and MTG-18 change the Magic recording this wave too.

If a change moves a position in `tests/ai/mtg/puzzles.yaml` (run `tests/ai/mtg` at your head), do not edit the file (MTG-6b owns it this wave): report the position, the cause and the fix (PLAN §4.2, "Puzzle files move with the change").

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names (`hd-bots` at `aeefe21f6` when this brief was written). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; proof 4's eight games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it as allowed. Report it.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The sickness rule as built, and the case table of step 1 with each case's answer at your head.
- The destroy reasons: each one you treat as destruction and each you do not.
- The auto-pay events as built: each event, its payload and source, and where `pay_cost` finds the pipeline; the nested-emission test's result.
- The DISCARD census (step 0.5): payloads by key, served cards among them, each key read or unread, the bot's pick rule, and each served card whose behaviour changed.
- Every test id added, deleted or changed in outcome, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its cause and its step; the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include, for the wave's integration: the census entries of Badgermole Cub and Sunspine Lynx (`tests/test_mtg_deck_census.py`, MTG-6b's file) to delete once MTG-18's card halves are merged; an end-to-end check on the merged head that an auto-paid Llanowar Elves with a Badgermole Cub in play adds the extra {G}, and that damage while Sunspine Lynx is on the battlefield passes a prevention effect; Hired Claw and Sapling Nursery, which can now drop their own workarounds (scope item 3).
