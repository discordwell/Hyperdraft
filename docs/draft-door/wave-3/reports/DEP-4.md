# DEP-4 report: one charge path, working abilities, the Depths combat manager, a bot that plays its Regroup

Branch `hd-w3/DEP-4`, base `7851c1f6f`, code head `e4e32444e` (the suite ran there; this report is the only commit after it).

## Commits

| Commit | Step | What |
|---|---|---|
| `bfde6f0c3` | 1 | Decoy Buoy makes a 0/2 Decoy Vessel token at SURFACE instead of raising; census test |
| `1d156b5cc` | 2 (and 4) | `depths.charge_event` and one handler for every gain and loss; all cards migrated; the shims went with the replaced block |
| `4fed44f65` | 3 | `activate_ability` pays `cost_text` and runs `effect_fn`; ABYS abilities are `ActivatedAbility`; `cast_spell`'s TypeError fallback deleted; Weapons spend their own charges |
| `bc9afaf8c` | 5 | `game.combat_manager` is a `DepthsCombatManager`; rules test rewritten |
| `2cc0ec070` | 5 | the rewritten test imports `depths_turn` before its spy (run alone, the spy also counted the turn manager's manager) |
| `02a7eaf63` | 6 | the `?` sheet's Charges paragraph |
| `e4e32444e` | 7 | per-phase action cap; the medium Regroup policy |

Step 4 has no commit of its own: the block step 2 replaced in `DepthsChargeSystem` ran from `add_charges` to the end of the class, so `resupply`, `get_pool`, `get_untapped_lands` and their "MTG / mode_adapter compatibility" header went in `1d156b5cc`. History was not rewritten (no rebase).

## Files changed (base..e4e32444e)

```
+1   -1   frontend/src/data/rulesSheets/depths.md
+81  -33  src/ai/depths_adapter.py
+13  -42  src/cards/depths/abyssal_expanse/_mechanics.py
+28  -2   src/cards/depths/submarine_fleet/_factories.py
+2   -24  src/cards/depths/submarine_fleet/carrier.py
+9   -45  src/cards/depths/submarine_fleet/deep_strike.py
+46  -99  src/cards/depths/submarine_fleet/neutral.py
+14  -53  src/cards/depths/submarine_fleet/silent_hunter.py
+20  -104 src/cards/depths/submarine_fleet/wolfpack.py
+95  -95  src/engine/depths.py
+49  -0   tests/cards/depths/depths_card_rig.py
+118 -0   tests/cards/depths/test_depths_card_abilities.py
+65  -0   tests/cards/depths/test_depths_card_census.py
+342 -0   tests/cards/depths/test_depths_card_gains.py
+121 -0   tests/test_depths_regroup.py
+10  -8   tests/test_depths_rules.py
```

Source: 309 added, 498 removed.

## Open items at the base (7851c1f6f)

The planner's probes, rerun in this worktree before any change:

1. Cap: Rift Valve and Flare Order (`{1S}`, "Draw 1 and gain 1 TC") cast at turn 3 from 3T 3S leave **4T 2S**: an ABYS gain passes the turn cap and stops at 10.
2. `git grep -n "except TypeError\|get_pool\|get_untapped_lands" -- src/engine/depths.py` printed `:389 get_pool`, `:393 get_untapped_lands`, `:879` and `:941 except TypeError`. `git grep -n "\.get_pool(\|\.get_untapped_lands(" -- src` printed only `mana.py:1125/1276/1307`, `priority.py:2212`, `spree.py:192`, `tiered.py:141`; `depths.py` has no `empty_pools`. The base-tree grep over `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` finds the names only on MTG, Hearthstone and Pokémon mana systems and MTG tests.
3. `census.py`: `{('cast',): 1}` and `Decoy Buoy -> cast: AttributeError 'CardDefinition' object has no attribute 'get'`, nothing else.
4. `probe_dep4.py`: Black Demon X-7 (ratio 1.25), 4T 4S, Regroup → `Done()`; after 30 Maneuver calls, Regroup with a payable Coastal Raider → `Done()`.
5. Resupply Run from 1T 0S → **0T 0S**; Battery Reroute `{2T}` → 6T 5S stays 6T 5S; Salvage Diver stays at SURFACE with 5S; Winch Engine (ABYS dict) 0T 5S → 1T 4S; `game.combat_manager` is `src.engine.combat.CombatManager`.
6. `probe_weapons.py`: Spare Torpedo's third use destroys the **host**; Forward Torpedo Tube's third use sinks the weapon and leaves the shared `CardDefinition` at 0 charges.

## The charge path as built

- **Helper**: `depths.charge_event(player_id, source_id, *, tc=0, sc=0, reason="card_effect") -> Event`, a `DEPTHS_RESUPPLY` with payload `{player, tc_gain, sc_gain, reason}`. Signed: a loss is negative. The Dive's own event (`depths_turn.py`) already had this shape plus `cap`.
- **Handler** (`_install_depths_system_interceptors`, item 3): every `DEPTHS_RESUPPLY` goes through `DepthsChargeSystem.add_charges(player, tc=tc_gain, sc=sc_gain, cap=payload.get("cap"))`. A gain stops at `cap` (the Dive's turn number) or `MAX_CHARGE_CAP` (10) when there is none, and never takes down a pool that already sits above the cap. A loss stops at 0. The handler writes what really changed into `tc_gained` / `sc_gained`. The branch that skipped an event with `tc_gained` set is gone. `DepthsChargeSystem.resupply` lost its last caller and is deleted.
- **Cards**: nothing in `src/cards/depths` writes a pool. The three `_gain_charges_event` copies, `_grant_charges`, `_drain_opponent_charges`, and ABYS `_charges` / `_add_charges` are deleted. Each caller returns `charge_event`, and so do Resupply Run, Chart Plot, Periscope Watch, Compass Officer, Captain's Bell, Kretschmer, Battery Drain, Sonar Jammer, Failed Ping, Sonar Decoy Crew, Stalker Sub, Silent Service Doctrine and Quiet Reload. Raw handlers that returned `PASS` now return `REACT` with the event. The reasons are kept (`card_effect`, `abys_card_effect`, `kretschmer_drain`, `battery_drain`), and the event's `source` is the card, which the tournament adapter's counter reads.
- **Three triggers that never fired, fixed while migrating**: Periscope Watch and Compass Officer read `state._attached_to` / `_equipped_to`, which nothing writes; they now read `state.attached_to`. Silent Service Doctrine watched a `PRIORITY_PASS` marker that nothing emits; it now watches `DEPTHS_BECOME_UNDETECTED` of its controller's Vessel.
- **One over-gain fixed**: `make_vent_setup` defaulted to `sc=1`, so Geyser Runner and Sulfur Skiff (printed "gain 1 TC") gained 1T 1S. The default is now 0. This also takes a 1S gain from unprinted ABYS tuple cards (Ridgeback Whale, Trench Heat Cart and Thermal Needle, which keep their TC; Pipejaw Sub and Smoker-Side Ram, which keep their pump). None is in a served deck. DEP-6 renders their text from these specs.
- **One Dive bug fixed**: at the base, `add_charges` set a pool to `min(cap, pool + gain)`, so a Dive at turn 3 took 5T down to 3T after a card had gained past the turn cap. A Dive now leaves such a pool where it is. Regression test `test_the_dive_never_takes_away_what_a_card_gained_past_the_turn_cap` (base 3T, head 5T). The Dive's gain and its turn cap are otherwise unchanged (`test_the_dive_gain_stops_at_the_turn_number`, passes at base and head).

### The 44 gain cases (`tests/cards/depths/test_depths_card_gains.py`)

The list is computed from `DEPTHS_CARDS` by text (`\bgain`, any case, plus `\b(TC|SC|Torpedo|Sonar|charges?)\b`): 44 cards. `test_every_gain_card_has_a_row` fails when a new gain card has no row. Each case fires the card's own trigger from 4T 4S, checks the pools against what the text prints minus what the firing step paid, and checks that the card's events report the true change. It then repeats from 10T 10S and checks that no pool passes 10.

- Passed (43). Cast: Resupply Run, Chart Plot, Quiet Reload, Abyssal Feeding, Crossing the Shelf, Crush Ration, Field Notes, Thermal Plume, Deep Thesis, Flare Order, Jury-Rig, Rift Valve, Grant Extension. Activated: Battery Reroute, Winch Engine. Surface phase: Bathymetry Intern, Mine Tender, Minefield Manual, Research Grant, Ventfield Doctrine, Quartermaster Sato, Salvage Code, Convoy Charter, Salvage Rights. Dive phase, attached: Periscope Watch. Vent (`dive_vessel` MID→DEEP): Admiral of the Vents, Black Smoker, Geyser Runner, Pressure Calf, Sulfur Skiff, Vent Minnow. Salvage (`OBJECT_DESTROYED`): Bonefield Tug, Hull Picker, Scrap Skimmer. Crush-Dive (DEEP→CRUSH): Pressure Probe, Stalker Sub. Dives: Triton-Class. Attacks (`DepthsCombatManager().declare_attackers`): Type-VII Veteran, Iron Bow Crew, Type-IX Long Hunter (with two attacking Pack Runners). Other: Air Group Doctrine (a Drone is created), Captain's Bell (`deploy_vessel`), Silent Service Doctrine (`DEPTHS_BECOME_UNDETECTED`).
- Strict xfail (1): Contingency Plan. It reads X from `obj.state.x_value`, which nothing sets (DEP-6).

At the base, 32 of the 44 fail (30 in the steps 1–2 base run; Battery Reroute and Winch Engine, then strict xfails, in the step-3 base run), Contingency Plan is the strict xfail, and 11 pass: ABYS cards whose gain already worked (Abyssal Feeding, Black Smoker, Crossing the Shelf, Crush Ration, Deep Thesis, Field Notes, Grant Extension, Jury-Rig, Pressure Calf, Thermal Plume, Vent Minnow).

## The ability path as built

`depths.activate_ability(game, player_id, *, source_id, ability_index, targets)` keeps its signature and its `(ok, message, events)` return. From an `ActivatedAbility` it reads `cost_text` (with `parse_charge_cost`, never the MTG `mana_cost` / `additional_cost_plan`), `effect_fn`, `once_per_turn`, `once_per_game`, `once_per_game_used`, `targets_required`, `last_activation_turn`. Before paying, it refuses "No such ability", "Already used this turn", "Already used", "Needs a target" (fewer targets than `targets_required`), or the shortfall text. It then pays the cost and writes `activations_this_turn` (reset when the turn changes), `last_activation_turn`, `total_activations` and `once_per_game_used`. Last, it calls `effect_fn(source, state, targets)` with no `try` and emits each event. `make_simple_activated_setup` (ABYS) registers through `make_activated_ability`; the setup still carries `depths_grants_activated_ability`. Weapons call `_factories.spend_weapon_charge(host, state, weapon_name)`, which finds the Weapon among the host's attachments by its card and keeps the live count in `weapon.state.depths_weapon_charges`, starting from the printed count. At 0 the Weapon is destroyed, its granted ability leaves the host, and the host stays.

Ability-bearing cards in the four served decks (`SUBS_wolfpack`, `SUBS_silent_hunter`, `SUBS_carrier`, `SUBS_deep_strike`): only Deep Strike's two.
- **Battery Reroute**: `{2T}`: gain 1 SC, `{2S}`: gain 1 TC, each once per turn. Measured: 6T 5S → 4T 6S; a second `{2T}` that turn is refused "Already used this turn"; next turn → 2T 7S.
- **Salvage Diver**: `{2S}`: dives one band. Measured: SURFACE → PERISCOPE, 5S → 3S.

Outside the served decks, the tests also show these working: Forward Torpedo Tube (3 × 1 damage, then it is in the graveyard and its host floats; a Tube in a second game still has 3), Spare Torpedo (its third use sinks itself, not the host), and Winch Engine (1S → 1T).

## The bot

- **Cap**: `_action_counter` is keyed by `(player, turn, phase)`. Maneuver counts against `"maneuver"` and Regroup against `"regroup"`, each up to `MAX_ACTIONS_PER_PHASE` (30). The label is threaded through `_easy_maneuver` and `_medium_maneuver`.
- **Regroup policy** (`_medium_regroup`, medium and hard): run the Maneuver rules; when they answer Done (and the phase cap is not spent), deploy the affordable Vessel with the most hull among those the 1.5 ratio skipped, ties to the higher power; then Done. Easy plays its Maneuver policy in Regroup, as before, under its own cap.
- **Reserve rule** (`_regroup_sonar_reserve`): the Sonar needed to detect the opponent's highest-power Vessel other than its Flagship, that is, `depths.detection_cost(its band)`, +1 for silent running, whether or not it is detected now; 0 with no such Vessel. While choosing a Regroup action, the player's `sc` is lowered by the reserve and restored in a `finally`, so no rule and no skipped-body deploy can spend it. A `{X(T/S)}` hybrid cost is paid from the larger pool, so it could still dip below the reserve. No served card has such a cost except Contingency Plan and Final Surge, whose X is never set.
- **Seeded medium game** (the event-log recording's game, wrapped `choose_regroup_action`): base **1 of 29** Regroup calls answered with an action; head **1 of 29**. Both are the same action: turn 26, DeployVessel U-Boat Wolf-cub, a Maneuver-rule deploy. (The old fixture's "0 of 22" was DEP-3's.)
- **Six more seeded games** (deep_strike–carrier, wolfpack–deep_strike, silent_hunter–carrier, seeds 11 and 12): Regroup actions base **0 of 247**, head **0 of 251**. At each Regroup where a skipped body (Fleet Admiral Yamamoto `{6T,2S}`, Black Demon X-7 `{4T,4S}`) was in hand, the bot had 0–1 Torpedo left with Sonar banked at 10 (for example: turn 25, pools 0T 10S, reserve 2). Maneuver spends all the Torpedo first. That is a Maneuver spending choice for DEP-10.
- **Bot choices that changed because abilities now work** (same six games, accepted activations): base **Battery Reroute 907, Salvage Diver 202**, all free no-ops. Medium repeated them until its shared 30-action cap ran out, which also left Regroup nothing. Head: **Battery Reroute 50, Salvage Diver 2**, paid and once per turn for Reroute. In the two recorded games no bot choice changed.
- One side effect is not a choice: in one sample game (deep_strike–carrier, seed 12), step 7 changed which of two equal targets an attack picked, with no Regroup action taken. Bisected: computing the reserve runs `get_power` / `has_ability` queries, each query builds `Event`s, each `Event` draws an id from the seeded `uuid4`, and every later id shifts, which changes id-ordered tie-breaks. Under the recorder's seeding, any extra query moves later play.

## Recordings

Recorded to scratch after each step and compared path by path, the event log also as an aligned sequence:

| Step | Client state (`depths`) | Event log |
|---|---|---|
| 1 | no difference | no difference |
| 2 | no difference | one event inserted at index 389: `DEPTHS_RESUPPLY {player #1, tc_gain 0, sc_gain -1, reason card_effect, tc_gained 0, sc_gained -1}`, Sonar Jammer's drain, which wrote the pool and emitted nothing before. 665 → 666 events, same 29 turns, same winner. No Type-VII Veteran attack and no Stalker Sub dive happen in this game, so the brief's other guesses for step 2 did not show. |
| 3 | no difference (neither recorded deck reaches an ability) | no difference |
| 5 | snapshots 160–163 (point 80 `end` and point 81 `constructed:combat_context`, both viewers; the game ends in ENGAGEMENT): `state.combat` `{attackers: [], blockers: [], blocked_attackers: []}` → `None`, read from a manager with no `combat_state` | no difference |
| 7 | no difference | no difference (the brief guessed both would change; the bot's one Regroup action is the same as the base's) |

Both still play to their end: the recorder writes its `end` snapshot at point 80, and the event log ends `{turns: 29, game_over: true, winner: #7}`. Nothing was re-recorded or committed. Changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` and `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`.

## Proofs

1. **Regression tests, base beside head.** Each base run reversed the unit's source change in this worktree (`git diff 7851c1f6f..HEAD -- <source> | git apply -R`), ran the tests, then ran `git checkout -- <source>` and confirmed `git status` clean.
   - Steps 1–2 (`tests/cards/depths`, source `src/engine/depths.py src/cards/depths`). Base: `36 failed, 406 passed, 3 xfailed`. The failures were Decoy Buoy ×2, 30 gain cases, `test_resupply_run_gains_one_of_each`, `test_a_card_gain_passes_the_turn_cap_and_stops_at_ten`, `test_compass_officer_refunds_the_first_dive_each_turn` and `test_the_dive_never_takes_away_what_a_card_gained_past_the_turn_cap`. Head at `1d156b5cc`: `442 passed, 3 xfailed` (Battery Reroute and Winch Engine were strict xfails until step 3). `test_battery_drain_takes_what_there_is_and_reports_it` passes at the base too: it holds the drain's behaviour through the move.
   - Step 3 (abilities file plus the two activated gain cases). Base: `8 failed, 1 passed` (Winch Engine's own test passes: the ABYS dict worked). Head: `9 passed`.
   - Step 5 (`tests/test_depths_rules.py -k combat_manager`). Base: `1 failed` (`type(game.combat_manager)` is `CombatManager`). Head: `1 passed`.
   - Step 7 (`tests/test_depths_regroup.py`, source `src/ai/depths_adapter.py`). Base: `4 failed` (`Done() == DeployVessel(...)` ×2; `DeployVessel(...) == Done()` for the reserve; the server seat's Black Demon stays in HAND). Head: `4 passed`.
2. **New tests**, twice: `python3 -m pytest -q -p no:cacheprovider tests/cards/depths tests/test_depths_regroup.py` → `455 passed, 1 xfailed` both times. Gain cases: 44 (43 passed, 1 strict xfail).
3. **One path**: `git grep -n -E "\.(tc|sc) *[-+]?= |add_charges\(|tc_gained|sc_gained|_add_charges|_grant_charges|_drain_opponent_charges|_gain_charges_event" -- src/cards/depths` prints nothing (exit 1).
4. **Deletions**: `git grep -n "except TypeError\|get_pool\|get_untapped_lands\|def resupply" -- src/engine/depths.py` prints nothing. `git grep -n "depths_weapon_charges" -- src` shows `_factories.py:207` (the printed count), `:217` (docstring), and `:224-225` (read and write on the Weapon object). Base-tree greps (`.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`) find no caller outside the card files for `\.resupply(`, `_grant_charges`, `_drain_opponent_charges`, `_gain_charges_event`, `_add_charges`, `_charges(` and `DECOY_VESSEL_TOKEN`. `get_pool` / `get_untapped_lands` hits are other games' own mana systems and MTG tests, as in open item 2.
5. **Depths tests**: `python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths` → `1 failed, 658 passed, 1 xfailed`. The failure is the event-log recording. `tests/ai/depths` alone: `131 passed`. The three tests the brief expected to keep passing (`test_quiet_reload_emits_become_undetected_and_grants_charges`, `test_vent_refunds_dive_charge_at_deep`, `test_salvage_applies_when_vessel_is_sunk`) pass, with `test_depths_optimized_decks.py`: `12 passed`.
6. **Sheet**: `pytest tests/test_depths_rules.py -k sheet` → `2 passed`. From `frontend/`, `npx vitest run --config <scratch>/vitest.config.mts --minWorkers 1 --maxWorkers 2 src/components/lab/RulesSheet.test.tsx` → `16 passed`. The config spreads `frontend/vitest.config.ts` with `root` and `cacheDir` in scratch.
7. **Lint**: `ruff check --select F` per edited file, base → head: `depths.py` 3→3, `depths_adapter.py` 0→0, `_mechanics.py` 0→0, `_factories.py` 1→1, `carrier.py` 19→19, `deep_strike.py` 2→2, `neutral.py` 2→2, `silent_hunter.py` 5→4, `wolfpack.py` 3→3, `test_depths_rules.py` 0→0, new test files 0.
8. **ci_quick**: `scripts/ci_quick.sh --base 7851c1f6f… depths` ran its 15-file depths list: `1 failed, 658 passed, 1 xfailed`. The one failure is `test_seeded_medium_game_event_log_matches_base_fixture` (event 389, the drain above). The script stops at that failure, so its frontend step was run by its own command, `(cd frontend && npm test && npm run build)`: `61 files, 525 tests passed`, `built in 2.73s`, exit 0. That run used a scratch copy of `node_modules` (a symlink per package plus a private `.vite`); `hd-bots/frontend/node_modules/.vite` mtimes are unchanged (diffed before and after).
9. **Server imports**: `python3 -c "import src.server.main"` exits 0.
10. **suite_diff** at `e4e32444e` (`run_suite.py`, then `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`): `15074 base ids, 15530 after, 460 differences`.
    - The two recording ids, `passed -> failure`.
    - `MISSING tests.test_depths_rules::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call`, rewritten as `NEW tests.test_depths_rules::test_a_depths_game_holds_a_depths_combat_manager: passed`. No test file was deleted, so `--deleted` was not passed.
    - 456 NEW ids in `tests/cards/depths` and `tests/test_depths_regroup.py`: 455 passed plus Contingency Plan's strict xfail, which junit writes as skipped.
    - No direct-run file changed. No other id changed, so there was no flaky candidate to rerun. Pytest totals at head: `251 failed, 14910 passed, 205 skipped, 164 xfailed`; the same failures are at the base.

## Tests deleted, added, changed

- Deleted: `tests/test_depths_rules.py::test_a_depths_game_keeps_the_base_combat_manager_without_a_failed_call`, which asserted MTG's manager.
- Added: `tests/test_depths_rules.py::test_a_depths_game_holds_a_depths_combat_manager`; `tests/cards/depths/test_depths_card_census.py` (394 ids), `test_depths_card_gains.py` (51), `test_depths_card_abilities.py` (7); `tests/test_depths_regroup.py` (4). Helper module `tests/cards/depths/depths_card_rig.py`. No `__init__.py`.
- Changed on purpose: the two recording ids above. No flip in a file I do not own.

## The cap decision

Kept: a card's gain stops at 10, not at the turn. Resupply Run at turn 3 from 5T 9S leaves 5T 10S, and from 10T 10S leaves 10T 10S. Every ABYS gain already worked this way. A turn cap would make the ramp cards dead whenever the pool already sits at the turn's cap. The sheet now says "A card can gain past that, and no pool passes 10."

## Not done

- No commit of its own for step 4: its deletions are in step 2's commit (see "Commits").
- `depths_intercept_once` (Decoy Buoy's "can intercept once") is still read by nothing. The flag stays on the token's definition (`neutral.DECOY_TOKEN`), which the Decoy carries as its `card_def` (DEP-6, needs `depths_combat.py`).
- Magma Intake's granted dict uses key `effect`, so nothing is granted. It stays a dead card (DEP-6).
- Contingency Plan's and Final Surge's X: strict xfail (DEP-6).

## Breaks for other units

- DEP-8: a game holds two `DepthsCombatManager`s: `game.combat_manager`, which only `session.py:599`'s guarded read touches, and `depths_turn`'s own `_combat_mgr`, which runs combat.
- DEP-11: `depths_tournament_adapter.py:153-160` still answers Regroup with the Maneuver policy, so tournament play differs from server play.
- DEP-7: a person has no ability button (`depths.tsx` never reads `onActivateAbility`).
- DEP-6: Stalker Sub gains 1 Sonar on every dive or surface of itself, while its text says Crush-Dive (moved onto the one path as it was). Sonar Jammer's drain is a proxy for its printed text.
- DEP-6: Silent Service Doctrine gains on every `DEPTHS_BECOME_UNDETECTED` of its controller's Vessel, even one that was not detected.
- DEP-6: Wire-Guided Spread checks its 2-band range inside the effect, after the cost is paid, so an out-of-range target costs 1T and does nothing.
- DEP-6: Glass-Sphere Observer's ability says "Draw and gain TC." and only gains.
- DEP-6: the Vent default change above alters unprinted ABYS tuple cards; their rendered text must follow `make_vent_setup`'s arguments.
- DEP-10: the medium Maneuver now activates Battery Reroute whenever payable (2 charges for 1, once per turn each); in the sample it spends Torpedo first and banks Sonar at 10, so skipped bodies are almost never affordable at Regroup.
- DEP-10: `_ability_can_activate` treats an Exhaust (once-per-game) ability as used only if `activations_this_turn > 0`; the engine refuses it correctly by `once_per_game_used`.
- DEP-10 / `tests/ai/depths/puzzle_setup.py`: the loader offers `activate_ability` with `targets=()`, which is now refused "Needs a target" for a targeted ability (a Weapon, Frogman Squad), so no position can offer one (PUZ-dep's "loader's ability candidates"). All 131 positions pass unchanged.
- ENG-RNG: every `Event` draws an id from `uuid4`, and queries build `Event`s, so in a seeded game one extra `get_power` / `has_ability` call shifts every later id and every id-ordered tie.
- MTG-5: `register_activated_ability` runs the MTG cost parse at registration; `{2T}` and `{2T,1S}` become `UnreadableCostStep` entries in `additional_cost_plan`, kept, not raised. If MTG-5 makes an unreadable part raise at registration, every SUBS/ABYS ability (in `setup_interceptors`) and every Weapon attach raises. Check on the merged head.
