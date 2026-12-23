# DEP-4: One charge path, working activated abilities, the Depths combat manager, and a bot that plays its Regroup

Wave 3. Needs DEP-2 and SRV-2 (both merged at the wave base). Runs beside DEP-5 (∥), which owns `depths_turn.py`, `depths_combat.py`, `depths_mode.py` and the Depths board this wave. Later units that need it: DEP-6 (W4, dead cards, the next owner of `depths.py` and the cards), DEP-10 (the planner bot). Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-4, and §4.9 items 69, 83, 84 and 87. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, for the badly written code to be torn out, and for normal mechanics that work as printed. In Depths, 10 of the 44 cards that print a charge gain give nothing (from reading the code; Resupply Run measured), every SUBS activated ability is free and does nothing, one card crashes the game when cast, and the bot never uses its second main phase. This unit fixes them:

- **A card that says "gain" gains.** Today three mechanisms grant charges. The SUBS cards send a `DEPTHS_RESUPPLY` event with the gain already written into it (`tc_gained`), and the only handler skips such an event (`depths.py:1183-1186`), so Resupply Run, Type-VII Veteran, Triton-Class, Pressure Probe, Battery Reroute and others give nothing. The ABYS cards write the pools directly, capped at 10 (`_mechanics.py:144-149`). A few SUBS cards call `DepthsChargeSystem.add_charges` (capped at 10). After this unit every card gain and loss is one event through one handler, and every card in the pool that prints a gain gives it.
- **The cap on a card's gain is decided: 10.** The Dive gain stops at the turn number (counting both players' turns); a gain from a card stops only at 10, the pool's ceiling. That is what every working card does today, and it is Hearthstone's rule for ramp (a card can give a crystal past the turn's natural count, never past 10). A turn cap would make Resupply Run and the other ramp cards do nothing whenever the pool already sits at the turn's cap, the same complaint a player makes about the dead cards now. Decided by this brief (2026-12-13); reverse it only on evidence, and report it. The `?` sheet's charge line says so.
- **Activated abilities work.** `depths.activate_ability` reads `.cost` and `.effect` (`:930`, `:935-936`). Every SUBS ability is an `ActivatedAbility` with `cost_text` and `effect_fn`, so today it is activated for free and does nothing (probe at `2851400b8`: Battery Reroute leaves 6T 5S at 6T 5S; Salvage Diver stays at SURFACE with 5S). After this unit an ability pays its cost, runs its effect, keeps once per turn, and a Weapon spends its own charges and sinks itself, not its host.
- **Decoy Buoy can be cast.** Today its cast raises `AttributeError: 'CardDefinition' object has no attribute 'get'` (MTG-16; reproduced at `2851400b8`, the only card of 330 whose creation or cast raises). After this unit it makes a 0/2 Decoy Vessel at SURFACE.
- **A Depths game holds a Depths combat manager.** `game.combat_manager` is MTG's `CombatManager` today (DEP-2 deleted the failing override; SRV-2 guarded the session's read). After this unit it is a `DepthsCombatManager`.
- **The bot plays its Regroup.** The medium policy answers Done on every Regroup call (the seeded game: 22 of 22, DEP-3; the wave-2 verifier: medium 10 of 10, hard 7 of 7), because Regroup replays the Maneuver rules that already ran. After this unit Regroup also deploys the bodies the Maneuver rule skipped and uses the abilities this unit makes work, keeping Sonar to detect the opponent's biggest attacker. `MAX_ACTIONS_PER_PHASE` caps each phase, as its name says, not the whole turn.
- **Less code.** The `TypeError` fallbacks of `cast_spell` and `activate_ability` (`:876-884`, `:939-945`), which turn an error inside a card into a silent no-op, and the `get_pool` / `get_untapped_lands` shims (`:385-395`) go, with four private charge helpers in the card files.

What a player sees: in the four served decks, Type-VII Veteran gains 1 Torpedo when it attacks, Triton-Class 2 Torpedo when it dives, Pressure Probe 1 Sonar on its Crush-Dive, and Battery Reroute and Salvage Diver do what they print when the bot uses them (a person gets an ability button in DEP-7). The bot spends its leftover charges after combat. Nothing changes on the board itself.

## Read first

- `CLAUDE.md` ("Architecture": everything is an event) and `ARCHITECTURE.md`.
- PLAN §3.1 (the Depths row), §3.6 (Depths design calls), §4.2 (all of it: Machine, A test that fails at the base, Recordings, Tests a deliberate change flips, Puzzle files, New test files), §4.3, §4.7 rows DEP-4 to DEP-6 and DEP-10, §4.9 items 69, 83, 84, 87.
- `docs/draft-door/games/depths.md` §2 (lines 26, 28, 32: economy, bodies, the Sonar to keep), §3 "Decisions it gets wrong" 7 (the 1.5 ratio), §5 "Card code that does nothing" (lines 129-140), §7 units 3 and 4. Its line numbers predate waves 1 and 2; use the ones below.
- `docs/draft-door/games/depths.play.md` line 180 (the bot that banked 10 and 10).
- Wave-2 reports: `wave-2/reports/DEP-2.md` ("Not done", "Breaks met"), `DEP-3.md` (step 6's cost table, "Recordings", "Breaks met": `MAX_ACTIONS_PER_PHASE`), `SRV-2.md` (step 5.8, the guarded combat read), `MTG-16.md` line 180 (Decoy Buoy), `PUZ-dep.md` ("Not done": the loader's ability candidates), and `INTEGRATION.md` sections "DEP-4" and "DEP-10" and the closing's recording table (Depths: 164 snapshots; event log 665 events, 29 turns).
- The wave-2 briefs `wave-2/DEP-2.md` and `DEP-3.md`, which set the Depths conventions this brief keeps.
- The code at the base:
  - `src/engine/depths.py` (1,461 lines): `DepthsChargeSystem` `:213-395` (`add_charges` `:353-375`, `resupply` `:377-383`, the shims `:385-395`); `_charge_system` `:599-603`; `cast_spell` `:826-892`; `activate_ability` `:895-949`; the resupply handler `:1176-1206`; the Vessel-entry handler `:1211-1237`; `DepthsModeAdapter` `:1326-1459` (docstring `:1330-1332`, `create_turn_manager` `:1373-1375`).
  - `src/cards/depths/submarine_fleet/`: `neutral.py` (Periscope Watch `:164-193`, Compass Officer `:197-250`, Spare Torpedo `:285-331`, Captain's Bell `:377-432`, Decoy Buoy `:463-496`, Resupply Run `:597-616`, Chart Plot `:619-648`); `silent_hunter.py` (`_grant_charges` `:158-174`, `_drain_opponent_charges` `:176-185` and their callers `:345`, `:406`, `:426`, `:606`, `:828`, `:1081`); `wolfpack.py` (`_gain_charges_event` `:163-175`, its callers `:317`, `:504`, `:606`, Kretschmer `:372-397`, the two Weapons `:718-815`); `carrier.py` (`_gain_charges_event` `:317-329`, `:1078`); `deep_strike.py` (`_gain_charges_event` `:114-129`, its callers `:248`, `:307`, `:373`, `:375`, `:618`, Salvage Diver `:334-341`, Battery Reroute `:371-384`, Battery Drain `:677-697`); `_factories.py` (`make_weapon` `:163-207`).
  - `src/cards/depths/abyssal_expanse/_mechanics.py`: `_charges` `:130-141`, `_add_charges` `:144-149`, their callers `:242`, `:273`, `:432`, `:495`, `:537`; `make_simple_activated_setup` `:471-508`.
  - `src/engine/activated.py`: `ActivatedAbility` `:51-100` (its fields), `register_activated_ability` `:311`. `src/engine/attach.py`: `grant_activated_ability_on_attach` `:410-460` (a granted ability lives on the host and is tagged `_granted_by`).
  - `src/ai/depths_adapter.py` (1,507 lines): `MAX_ACTIONS_PER_PHASE` `:158`; `__init__` `:432-444`; `_note_action_call` `:448-462`; `choose_maneuver_action` `:466-474`; `choose_regroup_action` `:476-479`; `_medium_maneuver` `:634-691`; `_medium_pick_deploy` `:693-710`; `_medium_pick_activate` `:928-1002` (the stale comment `:956-962`).
  - `frontend/src/data/rulesSheets/depths.md` (the "Charges" paragraph) and `tests/test_depths_rules.py:253-290` (the sheet tests) and `:219-236`.

## Files you own

- `src/engine/depths.py`. Not its `includes_game_log_in_state` override (`:1452-1453`), which SRV-3 deletes in W5.
- `src/cards/depths/**`.
- New `tests/cards/depths/`. Name every file `tests/cards/depths/test_depths_card_*.py`, give any helper module a name no other test file has, and add no `__init__.py` here or in `tests/cards/` (CATS-4, CLK-3 and MTG-6 also create folders there this wave; with no package file every basename must be unique across the suite).
- `src/ai/depths_adapter.py`: only `MAX_ACTIONS_PER_PHASE`'s counter (`:436-462` and its two call sites), `choose_regroup_action` and the Regroup policy it adds, and the comment at `:956-962` that this unit makes false. The Regroup policy may pass the Maneuver rules a Sonar floor whose default leaves Maneuver as it is.
- `frontend/src/data/rulesSheets/depths.md`: the "Charges" paragraph only.
- `tests/test_depths_rules.py`: only `test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call` (`:219-236`), which step 5 flips on purpose. Added by this brief: the plan's row does not name the file, and no other wave-3 unit owns it.
- New `tests/test_depths_regroup.py` for the bot's tests. Added by this brief for the same reason: a bot test does not belong under `tests/cards/`.

## Do not touch

- `src/engine/depths_turn.py`, `src/engine/depths_combat.py`, `src/server/modes/depths_mode.py`, `frontend/src/games/depths.tsx` and the rest of the Depths client: DEP-5's this wave. DEP-5 changes `_validate_attacker` and `can_intercept` (the Flagship), the human's combat prompts and `client_fields`. Your tests assert nothing about a human's combat.
- `src/engine/activated.py` and `src/engine/attach.py` (MTG-5 owns `activated.py` this wave; call both, edit neither), `src/engine/game.py` (ENG-RNG), `src/engine/types.py` (no unit), `src/server/**`, `src/cards/interceptor_helpers.py` (MTG-17 owns two helpers in it). Depths reads from an `ActivatedAbility` only `cost_text`, `effect_fn`, the once-per-turn and once-per-game fields and the activation counters, never the MTG cost parse (`mana_cost`, `additional_cost_plan`). MTG-5 changes `activated.py`'s cost handling this wave (costs that need a choice); if you see a way its change could make registering a `{2T}` cost fail, say so in your report, so the integration checks the merged head.
- The Maneuver policy, the easy policy and the three combat policies of the adapter (DEP-10 replaces them). Report the choices that change because abilities now cost and do something.
- `tests/ai/depths/**`: the 131 puzzle tests must pass unchanged. If your change breaks a position, report its id and cause; the wave's integration reruns them on the merged head (§4.2).
- `tests/server/snapshot_recorder.py`, `tests/test_depths_event_log_unchanged.py` and every fixture: never commit a recording.
- `scripts/new_set/_adapters/depths_tournament_adapter.py` (its own Regroup wrapper, `:153-160`, still answers with the Maneuver policy; DEP-11 deletes the loop) and `scripts/play/depths_*.py`.
- Card text (DEP-6 renders it from data, and fixes or reprints the dead cards).

## Open items the planner gave this unit (reproduce each first)

Probes at `2851400b8`: `scratchpad/hd/w3/_plan/dep/probe_dep4.py`, `census.py` and `probe_weapons.py` in the run's scratch folder (the run's prompt names its full path). Rerun them, or your own versions, at your base and keep the output.

1. **A card's gain is capped at 10, not by the turn** (item 83, DEP-2). Show it: at turn 3 with 3T, an ABYS gain (Rift Valve, Flare Order or Scrap Skimmer's Salvage) takes the pool to 4T. This brief decides that this stays (Goal); your tests hold it.
2. **The TypeError fallbacks and the shims** (item 84, DEP-2). `git grep -n "except TypeError\|get_pool\|get_untapped_lands" -- src/engine/depths.py`. Then show that no Depths path calls the shims: `git grep -n "\.get_pool(\|\.get_untapped_lands(" -- src` finds only MTG engine paths (`priority.py:2212`, `spree.py:192`, `tiered.py:141`, `mana.py`), and `DepthsChargeSystem` has no `empty_pools`, so a Depths game never reached them.
3. **Decoy Buoy raises** (item 69, MTG-16). `census.py` at the base prints `{('cast',): 1}` and `Decoy Buoy -> cast: AttributeError 'CardDefinition' object has no attribute 'get'`, and nothing else for the 330 cards in four zones.
4. **The medium bot answers Done in Regroup** (item 87). At the base, `DepthsAIAdapter("medium").choose_regroup_action` returns `Done()` for a seat with Black Demon X-7 (ratio 1.25) in hand, 4T 4S and no opposing Vessel; and after 30 Maneuver calls it returns `Done()` with a payable Coastal Raider in hand. Both are in `probe_dep4.py`.
5. **Dead gains and free abilities** (PLAN row): Resupply Run cast with 1T leaves 0T 0S; Battery Reroute's `{2T}` ability leaves 6T 5S at 6T 5S; Salvage Diver's ability leaves the Diver at SURFACE and 5S at 5S; Winch Engine (an ABYS dict ability) works (0T 5S to 1T 4S); `type(Game(mode="depths").combat_manager)` is `src.engine.combat.CombatManager`.
6. **Weapons** (found writing this brief): Spare Torpedo keeps its charges on the host and its third use destroys the host Vessel; Forward Torpedo Tube writes its charges onto the shared `CardDefinition` (after three uses in one game, every copy in the process reads 0). `probe_weapons.py` shows both. Neither shows in play yet, because no ability works; this unit makes them live, so it fixes them.

## Change

Commit each step on its own, in this order (step 3 needs step 2's charges; step 7 needs step 3's abilities). Write each step's regression test first and show it failing at the base.

### Step 0. Record the base

Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/server/test_client_state_snapshots.py` and keep the output. Record both recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`; each must equal its committed fixture. Run `ruff check --select F --output-format concise` on each Python file you will edit and keep the counts.

### Step 1. Decoy Buoy, and every card can be cast and created

1. `_decoy_buoy_cast` (`neutral.py:463-488`) passes a `CardDefinition` as `CREATE_TOKEN`'s `token`, which the handler reads as a dict. Make the Decoy the way SUBS makes a Drone (`carrier.py:233-268`): one `OBJECT_CREATED` with `types` `{DEPTHS_VESSEL}`, `subtypes` `{"Decoy"}`, power 0, toughness 2, `depth_band` SURFACE and `is_token` true. A probe at the base shows `OBJECT_CREATED` honours `depth_band` (a Drone made at MID lands at MID).
2. "Can intercept once" is read by nothing (`depths_intercept_once`, `:477`, has no reader in `src`). Enforcing it needs `depths_combat.py`, DEP-5's file this wave. Leave the flag where it is and report it for DEP-6.
3. Regression test (`tests/cards/depths/test_depths_card_census.py`): casting Decoy Buoy through `depths.cast_spell` makes one Decoy, a 0/2 Vessel token at SURFACE under the caster's control. And the class test the plan's proof names ("created in every zone"): every card in `DEPTHS_CARDS` is created in the hand, library, graveyard and battlefield of a two-seat Depths game, and every card with a `cast_effect_fn` is cast through `depths.cast_spell` with charges to pay and a Vessel on each side, and none raises. At the base exactly Decoy Buoy fails.

### Step 2. One charge path

1. **The event.** Add one helper to `depths.py`, for example `charge_event(player_id, source_id, *, tc=0, sc=0, reason="card") -> Event`: a `DEPTHS_RESUPPLY` whose payload carries the request as `tc_gain` and `sc_gain` (signed: a loss is negative), the shape the Dive event already sends (`depths_turn.py:401-409`: `tc_gain`, `sc_gain`, `cap`).
2. **The handler.** The resupply handler (`:1176-1206`) applies every `DEPTHS_RESUPPLY` through `DepthsChargeSystem`: a gain up to the payload's `cap`, or `MAX_CHARGE_CAP` when it has none; a loss down to 0. It writes what really changed into `tc_gained` and `sc_gained`, as it does today. Delete the branch that skips an event with `tc_gained` already set (`:1183-1186`): after this step no card writes it. `add_charges` takes signed amounts, or gains a sibling for losses; your choice. If `resupply` loses its last caller, delete it (grep first).
3. **The cards.** Every card that changes a pool returns or emits that event, and nothing in `src/cards/depths` writes a pool. Migrate:
   - the three `_gain_charges_event` copies (`wolfpack.py:163`, `carrier.py:317`, `deep_strike.py:114`) and their callers;
   - Resupply Run and Chart Plot's inline events (`neutral.py:599-608`, `:629-638`);
   - the `add_charges` calls inside Periscope Watch, Compass Officer and Captain's Bell (`neutral.py:184`, `:229`, `:412`). A raw handler that returns `PASS` today returns `REACT` with the event in `new_events`;
   - `_grant_charges` and `_drain_opponent_charges` in `silent_hunter.py` (`:158-185`), deleted with their direct-write fallback;
   - ABYS `_charges` and `_add_charges` (`_mechanics.py:130-149`), deleted: each caller returns the event only;
   - the two drains that write the pool and then emit a marker, Kretschmer (`wolfpack.py:372-397`) and Battery Drain (`deep_strike.py:677-697`). The drains must move too: once the skip branch goes, a marker that only reports `sc_gained` would be read as a request for 0 and overwritten.
4. Keep `reason` and the event's `source` on each card's event: `depths_tournament_adapter._is_card_driven_resupply_event` (`:238-248`) counts card-driven resupplies by them.
5. **The test** (`tests/cards/depths/test_depths_card_gains.py`), parametrized over every card in `DEPTHS_CARDS` whose text matches `\bgain` (any case) and names a charge (`\b(TC|SC|Torpedo|Sonar|charges?)\b`). The list is computed from the cards, so a new gain card fails the test until it has a row. At `2851400b8` it is 44 cards. Each case fires the card's own trigger on a real game, asserts the pool change its text prints, asserts the event carries the true `tc_gained`/`sc_gained`, and runs once more with the pool at 10 to show it stays at 10. The 44, by how they fire (served decks in brackets):
   - cast (`depths.cast_spell`): Resupply Run, Chart Plot, Quiet Reload, Contingency Plan, Abyssal Feeding, Crossing the Shelf, Crush Ration, Field Notes, Thermal Plume, Deep Thesis, Flare Order, Jury-Rig, Rift Valve, Grant Extension;
   - activated (step 3's path; this test lands with step 3): Battery Reroute [deep_strike], Winch Engine;
   - your Surface phase: Bathymetry Intern, Mine Tender, Minefield Manual, Research Grant, Ventfield Doctrine, Quartermaster Sato, Salvage Code, Convoy Charter, Salvage Rights;
   - your Dive phase, attached: Periscope Watch;
   - Vent (dives to DEEP or CRUSH): Admiral of the Vents, Black Smoker, Geyser Runner, Pressure Calf, Sulfur Skiff, Vent Minnow;
   - Salvage (sunk): Bonefield Tug, Hull Picker, Scrap Skimmer;
   - Crush-Dive: Pressure Probe [deep_strike], Stalker Sub [silent_hunter];
   - dives: Triton-Class [deep_strike];
   - attacks: Type-VII Veteran [wolfpack], Iron Bow Crew (equipped Submarine attacks), Type-IX Long Hunter (Wolfpack 2);
   - other triggers: Air Group Doctrine (you create a Drone), Captain's Bell (you deploy a Vessel), Silent Service Doctrine (a Vessel of yours becomes undetected).
   "1 TC/SC" in ABYS text means 1 of each (`make_salvage_setup(tc=1, sc=1)`, `action_draw_charge(1, tc=1, sc=1)`). Fire attack triggers through `DepthsCombatManager().declare_attackers` on a two-seat game, as `tests/ai/depths/puzzle_setup.py` does. Contingency Plan reads an X that nothing sets (`deep_strike.py:610-618`); mark it `xfail(strict=True)` naming DEP-6. A card whose own trigger never fires for a reason outside the charge path gets the same strict xfail with the cause, and goes in your report.
6. More regression tests in that file:
   - Resupply Run (`{1T}`: gain 1 TC and 1 SC) cast with 1T 0S leaves 1T 1S (base: 0T 0S);
   - at turn 3, Resupply Run cast from 5T 9S leaves 5T 10S (both pools pass the turn's cap of 3), and cast from 10T 10S leaves 10T 10S (the gain stops at 10);
   - Battery Drain against 2S leaves 0S, and its event reads `sc_gained == -2`;
   - Compass Officer's equipped Vessel dives once for a net 0 Sonar;
   - the Dive still stops at the turn's cap: a Dive at turn 3 with 3T 3S leaves 3T 3S.

### Step 3. Activated abilities, one shape

1. One shape: `ActivatedAbility`. The equipment path already produces it (`attach.py:449`). `make_simple_activated_setup` (`_mechanics.py:471-508`) registers through `make_activated_ability` instead of appending a dict, with an effect of `(source, state, targets)`. Magma Intake's dict (`thermals.py:55-62`, key `effect`, not `effect_fn`) is granted nothing today and stays a dead card for DEP-6; report it.
2. `activate_ability` (`:895-949`) reads `ability.cost_text` with `parse_charge_cost` (the MTG parser's `mana_cost` is meaningless for `{2T}`: a probe at the base gives an `UnreadableCostStep`), refuses with `shortfall` before paying, refuses a once-per-turn ability already used this turn (`last_activation_turn == state.turn_number`) with a reason, calls `effect_fn(source, state, targets)` with no `try`, emits each event, and updates `activations_this_turn`, `last_activation_turn` and `total_activations`. Keep its signature and `(ok, message, events)` return: the bot, the turn manager and the puzzle loader (`puzzle_setup.py:386-387`) call it. Update its docstring.
3. Delete `cast_spell`'s `TypeError` fallback (`:876-884`): call `cast_effect_fn(obj, state)` with no `try`. All 63 `cast_effect_fn`s take `(obj, state)` (counted at the base), and called directly none raises on the census board.
4. **Weapons spend their own charges.** Forward Torpedo Tube and Wire-Guided Spread (`wolfpack.py:722-815`) and Spare Torpedo (`neutral.py:285-317`) keep the live count on the Weapon object, starting from the printed `depths_weapon_charges` (`_factories.py:206`), never on the `CardDefinition` and never on the host. A granted ability runs with the host as its source (`attach.py:410-460`); find the Weapon among the host's attachments by its card. At 0 the Weapon goes to the graveyard and the host stays.
5. Fix the adapter's comment at `:956-962`, which says the engine bug is still there.
6. Regression tests (`tests/cards/depths/test_depths_card_abilities.py`): Battery Reroute with 6T 5S: `{2T}` leaves 4T 6S, and a second `{2T}` the same turn is refused with a reason (base: 6T 5S, accepted twice); Salvage Diver's `{2S}` dives it one band and leaves 3S; Forward Torpedo Tube attached to a Vessel deals 1 to a target Vessel three times, then is in the graveyard while its host floats, and a Tube in a second game still has 3; Spare Torpedo's third use sinks the Spare Torpedo, not the host (base: the host); Winch Engine still turns 1S into 1T. Pick a target at the source's band, so the depth modifier cannot change the printed number.

### Step 4. The shims

Delete `get_pool` and `get_untapped_lands` and their comment block (`depths.py:385-395`) and the docstring's "MTG / mode_adapter compatibility" line. Proof is open item 2's grep, the Depths tests, and both recordings playing to their end.

### Step 5. The Depths combat manager

1. `DepthsModeAdapter.create_combat_manager(self, state)` returns `DepthsCombatManager()`, imported inside the method (`depths_combat` imports `depths`). Fix the class docstring (`:1330-1332`).
2. The turn manager keeps running combat on its own instance (`depths_turn.py:134`, DEP-5's file; `game.py:133` also hands it `game.combat_manager`, which it does not read). So a game holds two `DepthsCombatManager`s, and only the session's guarded read (`session.py:599`) touches `game.combat_manager`. Report it for DEP-8, the next owner of `depths_turn.py`, to use one.
3. Rewrite `tests/test_depths_rules.py::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call` under a new name (for example `test_a_depths_game_holds_a_depths_combat_manager`): with the same spy, `type(game.combat_manager)` is the real `DepthsCombatManager` and the spy saw exactly one call with no arguments. Name the old id as deleted and the new one as added.
4. Proof the plan asks: both recordings play to their end at this commit (the recorder writes its "end" snapshot; the event log ends with a winner).

### Step 6. The `?` sheet's charge line

Rewrite the "Charges" paragraph to: "Unspent charges stay. The Dive gain stops at the turn number, counting both players' turns. A card can gain past that, and no pool passes 10. Costs read 2T (Torpedo), 1S (Sonar), or 2 for either pool." Keep the phrase "no pool passes 10": `tests/test_depths_rules.py::test_rules_sheet_holds_the_numbers_the_engine_uses` reads it.

### Step 7. The bot plays its Regroup

1. **The cap per phase.** Key `_action_counter` by `(player, turn, phase)`. `choose_maneuver_action` counts against `"maneuver"` and `choose_regroup_action` against `"regroup"`; thread the label through `_medium_maneuver` and `_easy_maneuver` (`:523`, `:642`). Fix the comments at `:436-441` and the docstring at `:476-478`.
2. **The Regroup policy** (medium, and hard, which plays medium). In order:
   - the Maneuver rules, as today;
   - when they answer Done: deploy the affordable Vessel with the most hull among those the 1.5 ratio skipped (Black Demon X-7, Fleet Admiral Yamamoto and the others of `depths.md` §3 item 7), ties to the higher power;
   - then Done.
   Throughout Regroup, skip any action whose cost would leave less Sonar than the reserve: the Sonar it would cost to detect the opponent's highest-power Vessel other than its Flagship on the opponent's next turn (that Vessel's band price, +1 for Silent Running, whether or not it is detected now), or 0 when it has none. Ground: `depths.md` §2, lines 28 ("deploy bodies whose hull beats the opponent's best power") and 32 ("keep … enough Sonar to detect the single biggest attacker"), and `depths.play.md` line 180. The easy policy is unchanged. DEP-10 replaces all of it.
3. Regression tests (`tests/test_depths_regroup.py`):
   - the adapter: in Regroup, with Black Demon X-7 in hand, 4T 4S and no opposing Vessel, `choose_regroup_action` deploys it (base: `Done()`);
   - after 30 Maneuver calls in one turn, a Regroup call with a payable Coastal Raider in hand deploys it (base: `Done()`);
   - with the opponent holding a Silent Running Vessel at DEEP (reserve 4) and the seat at exactly 4S, a Sonar-cost Vessel is not deployed in Regroup and a Torpedo-only one is;
   - through a server-wired bot seat, as `tests/test_depths_turn_server.py::_server_bot_regroup` (`:276-299`) builds it: `await tm.phase_regroup(session.game, bot)` with Black Demon X-7 in hand and 4T 4S moves it to the battlefield (base: no event between the phase's start and end).
4. Measure the seeded medium game: wrap `choose_regroup_action` and count the calls answered with an action, at the base and at your head (DEP-3 counted 0 of 22 on the old fixture). Report both counts and the actions taken.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1, 2, 3, 5 and 7's. Use PLAN §4.2: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the tests, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs per step.
2. **The new tests**: `python3 -m pytest -q -p no:cacheprovider tests/cards/depths tests/test_depths_regroup.py` passes, twice; give the count of gain cases, passed and xfailed.
3. **One path**: `git grep -n -E "\.(tc|sc) *[-+]?= |add_charges\(|tc_gained|sc_gained|_add_charges|_grant_charges|_drain_opponent_charges|_gain_charges_event" -- src/cards/depths` prints nothing.
4. **Deletions have no caller**: `git grep -n "except TypeError\|get_pool\|get_untapped_lands\|def resupply" -- src/engine/depths.py` prints nothing (or `resupply` with its caller named); `git grep -n "depths_weapon_charges" -- src` shows only the printed count in `_factories.py` and reads and writes on a Weapon object. For each deleted name, the HEAD-tree grep of "Rules" shows no caller.
5. **The Depths tests**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths`. Everything passes apart from the two recordings and the ids under "Tests your change flips"; the 131 puzzle tests pass.
6. **The sheet**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_rules.py -k sheet` passes; from `frontend/`, `npx vitest run --config <scratch config> src/components/lab/RulesSheet.test.tsx` passes. Use a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` there; pass `--minWorkers` with `--maxWorkers` if you cap workers (§4.2). `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
7. **Lint**: `ruff check --select F` on each edited Python file reports no more than at step 0.
8. **`ci_quick`**: `scripts/ci_quick.sh --base <wave base> depths` passes, apart from the ids this brief names.
9. **The server imports**: `python3 -c "import src.server.main"` exits 0.
10. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names, and `--deleted` naming step 5's old id. Every difference is a new id of yours (passed, or a named strict xfail), an id under "Tests your change flips", or a recording id. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

- `tests/test_depths_rules.py::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call`: rewritten under a new name in step 5 (your file for that test only).
- `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture` and `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`: changed on purpose ("Recordings").
- Any other flip, in a file you do not own: do not edit it; name it in your report with the commit, the cause and what it should now hold (§4.2). From reading, `tests/test_depths_become_undetected_and_damage_remove.py::test_quiet_reload_emits_become_undetected_and_grants_charges` (`:245-271`) and `tests/test_depths_abyssal_expanse.py::test_vent_refunds_dive_charge_at_deep` and `::test_salvage_applies_when_vessel_is_sunk` (`:62-101`) should keep passing, because they emit what the card returns; confirm it.

## What must not change, and the recordings

- The Dive gain and its turn cap; every cost; deploy, dive, surface, mine, attach and cast as they are; the names and signatures the puzzle loader calls (`setup_depths_player`, `deploy_vessel`, `dive_vessel`, `surface_vessel`, `lay_mine`, `attach`, `cast_spell`, `activate_ability`, `parse_charge_cost`, `DepthsChargeSystem`, `detection_cost`, `get_flagship`).
- The bot's Maneuver, attack, detection and interception choices, apart from what working abilities and gains change. The easy policy.
- The flags that mark a card with an ability: `depths_grants_activated_ability` on the setup `make_simple_activated_setup` returns (`_mechanics.py:508`) and `depths_has_activated_ability` on a Weapon (`_factories.py:207`). The tournament adapter (`:576-581`) and `tests/test_depths_optimized_decks.py:138-145` read them.
- The ten deck lists, the card texts, and every file under "Do not touch".
- **Recordings** (PLAN §4.2). This unit changes how a game plays, so both Depths recordings change:
  1. After each step, record both to scratch (step 0's two commands with `--out <scratch>/depths.<step>.json` and `<scratch>/events.<step>.json.gz`) and compare each with the previous step's, every differing path grouped, not only the first.
  2. Name each difference with its cause and step. Expected, as a guess to check: step 1 none (no served deck holds Decoy Buoy); step 2 the event log gains a `DEPTHS_RESUPPLY` for each pool change a card made silently before (Stalker Sub's Crush-Dive gain and Sonar Jammer's drain wrote the pool and emitted nothing), and Type-VII Veteran (Wolfpack) now gains on attack, so play can differ from its first attack; step 3 none unless a seeded game reaches an ability (neither recorded deck holds one, a guess); step 5 the client state's last snapshot if the game ends in ENGAGEMENT (`combat` read from no `combat_state`); step 7 both, from the bot's first Regroup action.
  3. Never pass `--write` and never commit a fixture. List both recording ids as changed on purpose. DEP-5 and ENG-RNG change the same recordings this wave; the integration re-records once on the merged head.

## Not this unit's (report, do not fix)

- Decoy Buoy's "can intercept once" (`depths_intercept_once`, read by nothing): DEP-6.
- Magma Intake's granted dict with an `effect` key: DEP-6.
- Contingency Plan's and Final Surge's X: DEP-6.
- Two `DepthsCombatManager`s per game (step 5): DEP-8.
- The tournament wrapper's Regroup (`depths_tournament_adapter.py:153-160`) still plays the Maneuver policy, so tournament play differs from server play: DEP-11.
- A person has no button to activate an ability (`depths.tsx` never reads `onActivateAbility`): DEP-7.
- Any card whose gain trigger never fires (the strict xfails of step 2): DEP-6.
- Found writing this brief: Stalker Sub (served, Silent Hunter) gains 1 Sonar on every dive or surface of itself (`silent_hunter.py:338-345` filters on `DEPTHS_DIVE` or `DEPTHS_SURFACE_VESSEL` of its own id), while its text says Crush-Dive. Move it onto the one path as it is; its case in step 2 fires it by a dive into CRUSH. Report it for DEP-6. Sonar Jammer's drain against its printed text is the same (PUZ-dep's `not_positions`, line 186).

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run. Never stop a process by pattern.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. No tournament, no ladder, no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it.
- **Scratch and the public repository.** Scratch files, XML, logs and recordings go in the scratch folder the run's prompt names, never `/tmp` and never the repository. Commit no key, no token and no absolute path from this machine.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each open item's reproduction at the base.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The charge path as built: the helper, the handler's rule for gains and losses, and the 44 (or more) gain cases with their outcome (passed, or strict xfail with its cause).
- The ability path as built: the fields `activate_ability` reads and writes, and each ability-bearing card in the four served decks with what it now does.
- The bot: the Regroup policy as built, the reserve rule, the seeded game's Regroup counts at the base and at your head, and every bot choice that changed because abilities and gains now work, with the card behind it.
- Every recording difference, with its cause and the step that made it.
- Every test id deleted, added and changed, with the reason; the flips in files you do not own among them.
- The cap decision, kept or reversed, and why.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, including those under "Not this unit's".
