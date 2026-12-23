# DEP-6: Depths cards do what they print, the surface loops have a limit, and the rules a player meets hold

Wave 4. Needs DEP-4 (merged in wave 3). Runs beside DEP-7 (∥, the Depths client and server mode) and DEP-13 (∥, the medium bot); none of the three touches another's files. Later units that build on it: DEP-8 (wave 5: one legal-actions function; the next owner of `depths_combat.py` and `depths_turn.py`), DEP-10 (wave 6: the planner bot), DEP-11 (wave 7: pinnacle decks, which may offer ABYS decks), DEP-12 (wave 8: the wiki, whose glossary starts from this unit's keyword table). Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-6; §3.6 (the Depths design calls); §4.10 items 74 to 79 and 92. Brief written 2026-12-13. Checked the same day by the wave-4 checker, who moved steps 5, 6.2 and 6.4 of the first draft (the six named dead cards outside the served decks, the ABYS text rendering and the dead-card census) to a new unit, DEP-6b, in wave 5 (PLAN §4.7, §4.11); their text is kept at the end of this brief for DEP-6b's writer. Do not build them. Every path and line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`); if one has moved at your base, find the code by name.

## Goal

The owner asked for the breaks a player meets to be fixed, for normal mechanics that work as printed, and for a wiki whose every card does what its page says. Depths' cards still do other than they print, in the four served decks too. Wave 3 (DEP-4) fixed the charge gains and the activated abilities; this unit fixes the rest of the card text and three rules a player meets.

What a player sees when it is done (served decks first):

- **The surface loops have a limit.** Black Demon X-7 (Deep Strike) deals 4 to the enemy Flagship on every dive and every surface, and a person can drop it at CRUSH for free and surface it four times for 16 damage (`depths.play.md` break 7; `depths.md` §2). Crush-Depth Doctrine adds 1 per depth change of any of your Vessels. After this unit a Crush-Dive ability works once each turn per Vessel, Crush-Depth Doctrine deals its 1 once each turn per Vessel, and Black Demon X-7's text says it hits the Flagship, which is what it does.
- **Deploying deep costs the dive.** A Vessel dragged to a band below its own default band lands there for free (`depths.play.md` break 7: Coastal Raider to DEEP for 2T and no Sonar). After this unit each band below the default costs 1 Sonar, the price of a dive (PLAN §3.6).
- **Iron Discipline works.** "Your Vessels at DEEP cannot be detected" (Silent Hunter) is a prevention that runs after combat has already marked the Vessel detected (`depths_combat.py:613-625`), so it does nothing. After this unit a detection of such a Vessel fails and costs nothing.
- **Sonar Jammer does what it prints.** "Opponent's detection attempts cost +1 Sonar EOT" drains 1 Sonar instead (`silent_hunter.py:373-377`), which a person could not trace (`depths.play.md` "Where my Sonar went"). After this unit it raises the price of each detection of the caster's Vessels that turn.
- **A targeted card hits its target.** `cast_spell` hands a card no chosen target (it only puts them in the `SPELL_CAST` event, `depths.py:862-872`), so Crush-Depth Charges (Deep Strike, "Deal 4 damage to target Vessel") always hits the opposing Vessel with the most hull, which is always the enemy Flagship (hull 25; probed: the Flagship takes 4 whatever target is sent). After this unit the chosen target is used, a Flagship is not a "Vessel" a card can target unless the card says so, and DEP-7's target pick means something.
- **No design note is printed as a rule.** U-Boat Wolf-cub reads "Cheap pack body.", Surface Skirmisher "Vanilla aggressor.", Pilot Cadet "Vanilla token-style body." (PLAN §3.2 rule 4: deleted, not moved).
- **Scan means something** (outside the served decks today): a scan made on your turn lasts through the opponent's next turn, so a scanned Vessel can be intercepted on its controller's next attack (`depths.md` §7 unit 7).
- **Every other named card works**: Stalker Sub, Silent Service Doctrine, Wire-Guided Spread, Decoy Buoy, Contingency Plan, Final Surge, and the Bottom-crawler keyword (printed on 29 cards, read by no engine rule). (Glass-Sphere Observer, Magma Intake, Echo Repeater's and Loaded Tubes' homing, Leviathan Wake and Apex Sounding are DEP-6b's, wave 5.)
- **SUBS text names what a card has.** 76 cards' text does not name a keyword they have. After this unit every SUBS card's text names its keywords by one vocabulary (`keywords.py`), and no design note is printed. (The 85 ABYS placeholder texts and the ABYS rendering from data, PLAN §3.5 item 4, are DEP-6b's, wave 5.)

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md` ("everything is an event").
- PLAN §3.1 (the Depths row), §3.2 rules 1 and 4, §3.5 items 1, 4 and 5 (what the wiki will check against this text), §3.6 (the Depths design calls: "Deploying below the default band costs the dive. Whether the Black Demon and Crush-Depth loops stay as Deep Strike's win condition is decided in DEP-6 on design grounds, with a seeded medium run as the record (no Depths ladder exists before DEP-8), starting from once per Vessel per turn; DEP-11 settles Deep Strike's strength with Hard on both seats." The checker revised this sentence from "by ladder evidence"), §4.2 (all of it, chiefly "Recordings", "A test that fails at the base", "Tests a deliberate change flips", "Puzzle files move with the change" and "New test files"), §4.7 rows DEP-6 to DEP-13, §4.10 items 74 to 79 and 92.
- `docs/draft-door/games/depths.md` §1 items 5, 6 and 9; §2 (lines 26-53: the economy, the win conditions that exist, the surface loops, Scan as a common mistake); §5 "Card code that does nothing" (lines 129-140); §6 breaks 5 and 8; §7 units 6, 7 and 8. Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/games/depths.play.md` breaks 6 and 7, "Where my Sonar went" (lines 115-118), "What the keywords mean" (line 129), and the faces counted under "Text" (lines 154-159).
- `docs/sets/SUBS.md` §2 (lines 13-26: the five SUBS mechanics; CRUSH-DIVE is "When this Vessel changes depth", on a dive or a surface) and `docs/games/depths.md:145` (the design doc's keywords: `bottom_crawler` "immune to depth charges", `silent_running`, `reach`, `homing`).
- Wave-3 reports: `wave-3/reports/DEP-4.md` ("The charge path as built", "The ability path as built", "Not done", "Breaks for other units": every DEP-6 line), `wave-3/reports/DEP-5.md` ("Breaks met": the unused import), and `wave-3/reports/INTEGRATION.md` sections "DEP-6" and "Closing" (the Depths recording and event-log rows).
- The wave-3 brief `wave-3/DEP-4.md`, whose conventions (one charge event, cards return events, the census tests) this brief keeps.
- The code at the base:
  - `src/engine/depths.py` (1,461 lines): `DETECTION_DIFFICULTY` `:84-93`; `MAX_CHARGE_CAP` `:99`; `ChargeCost` `:110-139`; `parse_charge_cost` `:142`; `DepthsChargeSystem` (`can_pay` `:245`, `shortfall` `:276-307`, `pay_cost` `:309-345`; an `{X(T/S)}` part is paid from the fuller pool, `:336-343`); `charge_event` `:382-404`; `detection_cost` `:525-527`; `deploy_vessel` `:618-661` (an explicit band is honoured free, `:643-649`); `dive_vessel` `:664-709` (`{1S}` a band); `cast_spell` `:831-889` (`targets` reach only the `SPELL_CAST` payload, `:862-872`; `cast_effect_fn(obj, state)` `:880-883`); `activate_ability` `:892-951` (the only target check is the count, `:933-934`; the cost is paid at `:935-937` before the effect runs); `_install_depths_system_interceptors` `:1036-1304` (mines `:1059-1128`, which never read `depths_mine_detects`; the Sonar decay `:1133-1173`, which clears `detected_until` of `None` or `"end_of_turn"` at every Surface; the undetect handler `:1239-1265`).
  - `src/engine/depths_combat.py` (926 lines): the unused import `:27`; `detection_cost` `:133-147`; `mark_detected` `:150-173`; `can_intercept` `:210-262`; `resolve_detection` `:559-628` (it marks the attacker detected at `:613` and only then emits `DEPTHS_DETECT`, `:614-625`); `declare_interceptors` `:631-679` (an accepted interceptor `:660-661`).
  - `src/engine/pipeline/core.py:55-85` (read only): a prevented event gets `EventStatus.PREVENTED` and skips RESOLVE and REACT.
  - `src/cards/depths/submarine_fleet/_factories.py`: `_attach` `:39-45` (the `depths_*` attributes); `_abilities` `:48-51`; `make_vessel` `:58-108`; `make_weapon` `:163-207`; `spend_weapon_charge` `:210-230`; `make_mine` `:241-277` (`depths_mine_detects` `:272`); `make_action` `:280-305`; `make_doctrine` `:313-340`.
  - `src/cards/depths/submarine_fleet/deep_strike.py`: `_make_crush_dive_trigger` `:64-107` (fires on every dive and surface of its Vessel) and its six users (Pressure Probe `:227-230`, Pressure Hull Veteran `:235-238`, Deep-Lurker `:243-246`, Bathysphere Veteran `:251-254`, Black Demon X-7 `:259-267`, Shadow-Vector `:304-310`); `_dive_event` `:155-180`; Crush-Depth Doctrine `:370-416` (fires on every change, `:390-400`) and its card `:917-922`; Crush Capacitor `:468-505`, card `:899`; Cold-Water Engineer `:451-466` (a stub); Crush-Depth Charges `:553-576` (reads `obj.state.chosen_targets`, which nothing sets); Contingency Plan `:591-599`, card `:1004`; Final Surge `:602-630`, card `:1018`; Implosion Strike `:664`, card `:1032`; Black Demon X-7's card `:757-764`.
  - `src/cards/depths/submarine_fleet/silent_hunter.py`: `_flip_undetected` `:143-155`; Stalker Sub `:303-337` (its own dive-or-surface filter, `:310-313`); Sonar Jammer `:373-385`; Failed Ping `:392-404`; Iron Discipline `:497-538` (a PREVENT on `DEPTHS_DETECT` that reads `attacker_id` or `target_id`, `:507-517`); Silent Service Doctrine `:771-808`; Black Sea Veteran `:962-1011` (writes `detected` directly, `:977-978`); Periscope Sweep `:1144-1195` (the same, `:1163-1164`); Submersion Veteran `:1203-1245` (its own Crush-Dive filter, `:1208`).
  - `src/cards/depths/submarine_fleet/neutral.py`: the design notes `:68`, `:78`, `:88`; `DECOY_TOKEN` `:422-434` (`depths_intercept_once` `:434`); Decoy Buoy `:437-465`; Sonar Sweep `:666-704` (writes `detected` directly, `:684-686`).
  - `src/cards/depths/submarine_fleet/wolfpack.py`: the design notes `:205`, `:226`; Echo Repeater `:316-351` (writes `_temp_keywords_eot`, which nothing reads, `:337-338`); Wire-Guided Spread `:707-735` (its range check runs inside the effect, after the cost, `:708-717`); Loaded Tubes `:797-821` (`_temp_keywords_eot` again, `:809-810`).
  - `src/cards/depths/submarine_fleet/carrier.py:343` (Pilot Cadet's design note).
  - `src/cards/depths/abyssal_expanse/_mechanics.py` (564 lines): `compose_setups` `:57-68`; `abys_vessel` … `abys_doctrine` `:76-98`; `_detect` `:167-173`; `mark_detected` `:205-207` (writes `detected` directly; callers `:340`, `:425`, `:465`, `:496`); `make_salvage_setup` `:210-230`; `make_vent_setup` `:233-260` (its `sc` default is 0 since DEP-4); `make_formation_attack_setup` `:291-325`; `make_scan_etb_setup` `:328-350`; `make_pressure_setup` `:353-373`; `make_same_depth_lord_setup` `:376-401`; `make_depth_end_charge_setup` `:404-416`; `make_dive_phase_scan_setup` `:419-431`; `make_damage_flagship_draw_setup` `:434-444`; `make_simple_activated_setup` `:447-481`; `action_damage`, `action_scan_damage`, `action_draw_charge`, `action_create_drones` `:484-519`; `make_pressure_count_setup` `:527-534`.
  - The ABYS card files: the six placeholder texts at `convoy.py:53` ("Formation and escort support."), `leviathans.py:55` ("Large pressure threat."), `minefield.py:50` ("Scan/minefield support Vessel."), `research.py:58` ("Research scan/draw support."), `salvage.py:54` ("Salvage attrition Vessel.") and in `thermals.py`'s `_EXTRA_SPECS` loop ("Vent/pressure support for the Thermals archetype."); Magma Intake `thermals.py:55-63` (its granted dict's key is `effect`, `:60`, and its text a design note); Glass-Sphere Observer `research.py:45`; Leviathan Wake `leviathans.py:30` and Apex Sounding `leviathans.py:62` (both Doctrines).
  - `src/engine/attach.py:410-462` (read only): the keys a granted-ability dict may carry (`cost`, `effect_fn`, `description`, `once_per_turn`, `once_per_game`, `targets_required`, `target_kind`, `target_requirements`).
  - `src/engine/pipeline/handlers/pt.py:69-109` (read only): `GRANT_KEYWORD` with `duration` `end_of_turn` adds a temporary keyword, which Depths' end-of-turn sweep removes (`depths_turn.py:792-839`).
  - `frontend/src/data/rulesSheets/depths.md` and `tests/test_depths_rules.py:253-290` (the sheet tests, which keep passing).
  - Tests: `tests/cards/depths/` (DEP-4's `depths_card_rig.py`, `test_depths_card_census.py`, `test_depths_card_gains.py` with Contingency Plan's strict xfail `:233`, `:260`, `test_depths_card_abilities.py`); `tests/ai/depths/puzzle_setup.py` (it offers a deploy at every band, `:352-353`, and one cast per card because "cast_spell passes chosen targets to no card effect", `:359`).

## Files you own

- `src/engine/depths.py`. Not its `includes_game_log_in_state` override, which SRV-3 deletes in wave 5.
- `src/engine/depths_combat.py`: the unused import (`:27`), `detection_cost` (`:133-147`), `resolve_detection` (`:559-628`), and the intercept-once read in `can_intercept` and `declare_interceptors`. Not `_validate_attacker`, the attack refusal reasons or the combat manager's ownership: DEP-8's in wave 5.
- `src/cards/depths/**`.
- `tests/cards/depths/`. Name every new file `tests/cards/depths/test_depths_card_*.py`; add no `__init__.py`; give any helper a basename no other test file has. You may edit DEP-4's files there.
- `frontend/src/data/rulesSheets/depths.md`: the sentences this unit's rules change. Added by this brief (see "Scope against the plan's row").
- `tests/ai/depths/{puzzles.yaml,puzzle_setup.py}`, only where a change of this unit moves a position's answer or what the loader builds (PLAN §4.2, "Puzzle files move with the change"), and the comment at `puzzle_setup.py:359`, which this unit makes false.
- Your report: `docs/draft-door/wave-4/reports/DEP-6.md` (added by the wave-4 checker: the wave's report folder).

## Scope against the plan's row

- **The loops are decided on design grounds, with a seeded medium run as the record, not on ladder evidence.** No Depths ladder entry exists until DEP-8 (wave 5) adds `src/ai/depths/registry.py`, and the medium bot never lands Black Demon X-7 at your base (over 20 seeded games, a seat began 190 Maneuvers holding Black Demon X-7 or Fleet Admiral Yamamoto and could pay for it at none of them; DEP-13's brief, "What is true now"; DEP-13 changes that in parallel). The design ground is the one a person meets: without a limit, a Black Demon X-7 at CRUSH deals 8 a Sonar (a dive costs 1S, a surface nothing), and Crush-Depth Doctrine adds 1 a change. This brief takes the plan's starting point, once per Vessel per turn, and asks for the seeded record in step 1. The pinnacle-deck work with Hard on both seats (DEP-11) is where Deep Strike's strength is settled.
- **Stalker Sub is not wrong about Crush-Dive.** §4.10 item 74 says Stalker Sub should gain "on Crush-Dive, as printed, not on every dive or surface of itself". The set's own definition is "When this Vessel changes depth … Triggers on `DEPTHS_DIVE` and `DEPTHS_SURFACE_VESSEL`" (`docs/sets/SUBS.md:22-23`), and every Crush-Dive card fires that way (`deep_strike.py:69-77`). Stalker Sub matches the others. What is wrong is the loop and the private copy: Stalker Sub moves onto the one Crush-Dive trigger, which now fires once each turn (step 1).
- **Sonar Jammer gets its printed effect**, not a reprint of the drain. The detection price is one function (`depths_combat.detection_cost`), which every reader calls (the person's prompt, the bot's budget, combat). That needs `detection_cost` and `resolve_detection`, outside the row's narrow `depths_combat.py` list ("the intercept-once read, the import"); no other wave-4 unit touches the file, and DEP-8 changes other functions in it in wave 5. Iron Discipline needs `resolve_detection` the same way.
- **Two strict xfails, as the row says, are one.** Only Contingency Plan carries one (`tests/cards/depths/test_depths_card_gains.py:233`, `:260`). Final Surge has no test; it gets one.
- **Added: the `?` sheet's sentences.** The sheet must stay true until the wiki replaces it (PLAN §3.5), and steps 1 to 3 change three of its rules. No other wave-4 unit owns the file: DEP-7's "Depths frontend files" are the board, hook, view and component files (§4.2).
- **The target contract with DEP-7.** DEP-7 (this wave, in parallel) asks a person for a card's target when its definition carries `depths_target`, and sends it with the play. Step 4 defines that attribute; DEP-7's brief quotes the same shape.
- **Moved to DEP-6b (wave 5) by the wave-4 checker: the cards outside the served decks.** The six named dead cards of the first draft's step 5, the ABYS rendering (step 6.2) and the dead-card census (step 6.4) are DEP-6b's; it owns `src/cards/depths/**` in wave 5, beside DEP-8 and DEP-9. This unit fixes every served card and the named served-deck rules. The brief writer asked for the split: the unit was 7 steps, about 20 named cards, 180 rendered card texts and a 330-card census.
- **Decided by the wave-4 checker.** The loops on design grounds with a seeded medium record (above) stand; PLAN §3.6 now says so, and that DEP-11 settles Deep Strike's strength with Hard. A card that prints "target Vessel" may not target a Flagship (step 4.1): the set names the Flagship whenever a card may hit it ("target Vessel or Flagship", Implosion Strike, `docs/sets/SUBS.md:192`; "each Vessel and to the opposing Flagship", Deep Pulse Bomb, `:186`), and the rules sheet has a Vessel attack "one enemy Vessel or the enemy Flagship" (`frontend/src/data/rulesSheets/depths.md:19`). So Crush-Depth Charges becomes Vessel removal in its served deck. A person's or the bot's X: DEP-8 (the dispatch) and DEP-9 (the request), wave 5.

## Do not touch

- `src/engine/depths_turn.py` (no wave-4 owner; DEP-8's in wave 5), `src/engine/types.py` (no unit edits it: no new `EventType`), `src/engine/activated.py`, `src/engine/attach.py`, `src/engine/game.py` (HS-6), `src/engine/pipeline/**` (MTG-19), `src/cards/interceptor_helpers.py` (MTG-18).
- `src/ai/**` (DEP-13), `src/server/**`, the Depths client files and `prompts/ultra_ai/depths.md` (DEP-7).
- `tests/server/snapshot_recorder.py`, `tests/test_depths_event_log_unchanged.py` and every fixture: never commit a recording.
- `tests/test_depths_rules.py`, `tests/test_depths_become_undetected_and_damage_remove.py`, `tests/test_subs.py` and the other `tests/test_depths_*.py`: they must pass; a flip goes in your report (PLAN §4.2).

## What is true now

Read or probed at `aeefe21f6`; reproduce each in step 0 or before its step. The rows for Glass-Sphere Observer, Magma Intake, Echo Repeater and Loaded Tubes' homing, Leviathan Wake, Apex Sounding and the ABYS placeholders are DEP-6b's (wave 5); they stay here as the record.

| Item | At the base |
|---|---|
| Black Demon X-7 at DEEP, Crush-Depth Doctrine in play, 2S: surface, dive, surface, dive | 4 depth changes: 16 from the Demon and 4 from the Doctrine, 20 to the enemy Flagship, for 2S |
| Coastal Raider (`{2T}`, default SURFACE) deployed at DEEP with 2T 0S | accepted, pays 2T |
| Iron Discipline in play, a defender pays to detect that player's Vessel at DEEP | the attacker is marked detected (`depths_combat.py:613`) before the prevention runs; Sonar spent; it can be intercepted |
| Sonar Jammer cast | the opponent loses 1 Sonar; detection prices unchanged |
| Crush-Depth Charges cast with any target, or none | the enemy Flagship takes 4: the card's fallback picks the opposing Vessel with the most hull, and `_opposing_vessels` (`deep_strike.py:189-202`) includes the Flagship |
| A Vessel scanned on its opponent's turn (Sonar Sweep, Periscope Sweep, an ABYS scan) | undetected again at that turn's Surface; never interceptable on its own next attack |
| A Bottom-crawler Vessel dives into a band with an enemy Mine | takes the Mine's damage |
| Decoy token intercepts twice | allowed (`depths_intercept_once` is read by nothing) |
| Silent Service Doctrine, Quiet Reload on an undetected Vessel | gains 1 Sonar |
| Wire-Guided Spread aimed 3 bands away | 1T paid, nothing happens |
| Glass-Sphere Observer's `{1S}` | gains 1T, draws nothing ("Draw and gain TC.") |
| Magma Intake attached | grants no ability |
| Contingency Plan, Final Surge | `x_value` is set by nothing; no effect |
| Echo Repeater, Loaded Tubes | no homing granted |
| Leviathan Wake | pumps itself, a Doctrine with no power |
| Apex Sounding | an attack trigger on a Doctrine, which never attacks |
| ABYS cards with a placeholder text; cards whose text misses a keyword they have | 85; 76 |
| `ruff check --select F src/engine/depths_combat.py` | `:27 F401 .depths.DETECTION_DIFFICULTY imported but unused` |

## Open items the planner gave this unit (reproduce each first)

Write each probe as a test that fails at the base; keep the base output.

1. **Stalker Sub and Sonar Jammer do other than they print** (§4.10 item 74, DEP-4). Stalker Sub gains 1 Sonar on each of four depth changes in one turn (base: 4; after step 1: 1). Sonar Jammer drains instead of raising the detection price (base: opponent 3S → 2S, `detection_cost` unchanged).
2. **Silent Service Doctrine gains on any undetection** (item 75). Emit `DEPTHS_BECOME_UNDETECTED` for an undetected Vessel of its controller: base gains 1.
3. **Wire-Guided Spread checks its range after its cost** (item 76). Attached to a Vessel at SURFACE, aimed at a Vessel at DEEP: base pays 1T and deals nothing.
4. **Glass-Sphere Observer does not draw** (item 77): moved to DEP-6b (PLAN §4.10, §4.11). Not this unit's.
5. **ABYS tuple text must follow `make_vent_setup`** (item 78): moved to DEP-6b. Not this unit's.
6. **Decoy Buoy's flag is unread; two X cards** (item 79; its Magma Intake part moved to DEP-6b). A Decoy can intercept twice; Contingency Plan cast gives nothing (the strict xfail).
7. **`depths_combat.py:27` imports `DETECTION_DIFFICULTY` unused** (item 92). The ruff line above.

## Change

Commit each step on its own, in this order: steps 1 to 4 touch cards in the four served decks, step 6 the SUBS text; step 5 is DEP-6b's (wave 5). Write each step's regression tests first and show them failing at the base.

### Step 0. Record the base

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths` and keep the output.
2. Record both recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`. Each must equal its committed fixture.
3. `ruff check --select F --output-format concise` on each file you will edit; keep the counts.
4. Run step 1's seeded record at the base and keep its table.

### Step 1. Crush-Dive: one trigger, once each turn per Vessel

1. **One trigger.** Move `_make_crush_dive_trigger` (`deep_strike.py:64-107`) to `_factories.py` as the one Crush-Dive builder, and build every Crush-Dive card on it: the six users in `deep_strike.py`, Stalker Sub (`silent_hunter.py:303-326`), Black Sea Veteran (`:962-1003`) and Submersion Veteran (`:1203-1235`). It fires when its own Vessel dives or surfaces, as the set defines (`SUBS.md:22-23`), **at most once each turn**: record the turn it last fired on the Vessel's state and skip a second firing that turn. Tag each interceptor it builds (for example `interceptor.depths_mechanic = "Crush-Dive"`) for step 6's text check.
2. **Crush-Depth Doctrine** (`:370-416`): its 1 damage fires at most once each turn for each Vessel of yours (a per-turn record keyed by Vessel), as depths.md §7 unit 6 proposed. Text: "Whenever a Vessel you control changes depth, deal 1 to the enemy Flagship. Once each turn for each Vessel." (or shorter, saying the same). **Crush Capacitor** (`:468-505`), the same loop on one host: once each turn.
3. **Black Demon X-7** (`:259-267`, card `:757-764`): its text says what its code does: "Crush-Dive: deal 4 damage to the enemy Flagship. Homing." (a triggered target needs a choice no Depths path can ask for).
4. **The record** (the plan's "evidence"). In your scratch folder, write a harness that plays seeded headless medium-against-medium games the way `tests/test_depths_event_log_unchanged.py` builds one (`Game(mode="depths")`, its turn manager, one `DepthsAIAdapter("medium")` per seat, `state.rng_seed`, the global `random` and `uuid4` seeded per game). DEP-13's prototype `hd/w4/_plan/dep/proto_keep.py` in the run's scratch folder has such a loop; copy what you need. Play Deep Strike against Wolfpack, Silent Hunter and Carrier, 50 seeds each, with each deck in each seat (300 games), at the base, after this step, and again at your head (step 4 changes what Crush-Depth Charges hits). For each pairing give Deep Strike's wins with a 95% interval, and per game the Crush-Dive firings and Crush-Depth Doctrine's damage. Also give the scripted line: the most damage Black Demon X-7 at DEEP with Crush-Depth Doctrine in play deals in one turn with 4S, before and after.
5. **The decision.** Keep once per Vessel per turn. If Deep Strike's wins fall by 15 or more out of 100 against a deck, and the firing counts show the limit is why, report it for DEP-11 (the deck may need a stronger card, PLAN §1.10 "Balance comes after"), not a reversal: the unlimited loop is what a person exploits. Report the decision and the record either way.

Regression tests (`tests/cards/depths/test_depths_card_crush_dive.py`):
- Stalker Sub, four depth changes in one turn: 1 Sonar gained (base: 4); next turn one more change gains 1 again;
- Black Demon X-7 at DEEP with Crush-Depth Doctrine in play and 2S: surface, dive, surface, dive deal 5 to the enemy Flagship (4 + 1) (base: 20);
- two Vessels of yours each change depth once with Crush-Depth Doctrine in play: 2 damage (holds at both: once per Vessel, not once per turn);
- every card built on the Crush-Dive trigger (computed from the cards, not a hand list) fires once on a dive and not on a second change that turn.

### Step 2. Deploying below the default band costs the dive

In `deploy_vessel` (`depths.py:618-661`): a chosen band deeper than the card's default band (`depths_default_depth`, else SURFACE) costs 1 Sonar for each band below the default, added to the printed cost; a band at or above the default costs the printed cost. Check the whole price before paying any of it, and refuse with `shortfall` of the whole price ("Needs 2T 2S, you have 2T 0S"). The medium bot and the recorder deploy with no band, so they pay as today.

Regression tests (`tests/cards/depths/test_depths_card_rules.py`):
- Coastal Raider (`{2T}`, SURFACE) at DEEP with 2T 0S is refused, nothing paid (base: accepted, 2T paid); with 2T 3S it lands at DEEP and leaves 0T 0S;
- Black Demon X-7 at CRUSH costs `{4T,8S}`: with 4T 4S refused (base: accepted);
- Type-XXI Phantom (default DEEP) at SURFACE costs its printed `{4T,2S}` (holds at both).

Run the 131 puzzle tests. A position whose answer moves because a deep deploy now costs Sonar is fixed in the same step (PLAN §4.2); name each.

### Step 3. Detection: one path, Scan, Iron Discipline, Sonar Jammer, Decoy Buoy

1. **One detect event, one handler.** Add to `depths.py` one helper, for example `detect_event(target_id, source_id, controller, *, until)`: a `DEPTHS_DETECT` whose payload names the Vessel as `object_id` (and `attacker_id`, which combat's readers use) and carries `until` (`"end_of_turn"`, or a turn number). Add one system handler at REACT in `_install_depths_system_interceptors` that marks the Vessel `detected` with that `detected_until` (never shortening a longer one). A prevented event skips REACT (`pipeline/core.py:59-63`), so a prevention now stops a detection.
2. **Every card that detects returns the event** instead of writing `detected`: Sonar Sweep (`neutral.py:684-686`), Black Sea Veteran (`silent_hunter.py:977-978`), Periscope Sweep (`:1163-1164`), the ABYS scans through `_mechanics.mark_detected` (`:205-207` and its four callers), and the Mines whose definition carries `depths_mine_detects` (Acoustic Decoy, Pressure Mine, Cold Pressure Mine, Crush Mine; the mine handler `depths.py:1064-1118` appends the event for the triggering Vessel). A scan's `until` is `state.turn_number + 1`.
3. **Scan lasts through the opponent's next turn.** The decay handler (`:1142-1163`) clears, at the Surface phase end of turn T, a detection whose `detected_until` is `None`, `"end_of_turn"` or a turn number at most T. Combat's detection stays `"end_of_turn"`.
4. **Iron Discipline** (`silent_hunter.py:497-538`): its PREVENT reads `object_id` as well as `attacker_id`. In `resolve_detection` (`depths_combat.py:559-628`), emit the detection event before spending; if it comes back `PREVENTED`, spend nothing and leave the attacker undetected; otherwise spend, and the handler marks it (drop the direct `mark_detected` call at `:613`). A smaller spend is still lost, as today.
5. **Sonar Jammer** (`silent_hunter.py:373-385`): its cast records that, until the end of this turn, each detection of a Vessel its caster controls costs 1 more Sonar; `depths_combat.detection_cost` (`:133-147`) adds it. Keep the record readable through one function in `depths.py` (`types.py` is not edited, so it is a plain attribute set at run time). Its printed text stays. **Failed Ping** (`:392-404`): its "counter target detection attempt" has no moment to happen (Actions resolve in your own main phase, and detections are made on your turn by the other seat); reprint its text to what it does: "Each opponent loses 2 Sonar."
6. **Bottom-crawler gets the design doc's rule** (`docs/games/depths.md:145`: "immune to depth charges"): the mine handler does not fire a Mine on a Vessel with `bottom_crawler`; the Mine stays. The 29 cards keep the word.
7. **Silent Service Doctrine** (`:771-808`) gains only when the Vessel was detected: the system undetect handler (`depths.py:1239-1265`) records on the event whether the Vessel was detected before it flips it (for example a TRANSFORM-priority step that writes `payload["was_detected"]`), and the Doctrine's filter reads it.
8. **Decoy Buoy's "can intercept once"**: in `declare_interceptors` (`depths_combat.py:660-661`) an accepted interceptor whose definition carries `depths_intercept_once` is marked as having intercepted; `can_intercept` (`:210-262`) refuses such a Vessel once marked. The turn manager's defence context reads `can_intercept`, so the person's prompt follows.
9. **The import** (`depths_combat.py:27`): drop `DETECTION_DIFFICULTY` from it.

Regression tests (`tests/cards/depths/test_depths_card_detection.py`):
- Iron Discipline in play, a defender with 5S commits Sonar to detect that player's attacker at DEEP: not detected, no Sonar spent (base: detected, its price spent; probed with Bottom-Crawler Probe, 4S); the same attacker at MID is detected;
- after Sonar Jammer, detecting the caster's Silent Running Vessel at DEEP costs 5 (base: 4), and the opponent's Sonar is unchanged by the cast (base: −1); the next turn it costs 4 again;
- a Vessel scanned (Periscope Sweep) on its opponent's turn is still detected through its own next turn, can be intercepted on that turn's attack without a detection, and is undetected after that turn's Surface (base: undetected at the scanner's Surface);
- a Vessel the opponent's Pressure Mine hits is detected (base: damaged only);
- a Bottom-crawler Vessel diving into a mined band takes no damage and the Mine stays; a Vessel without the keyword takes it;
- Silent Service Doctrine: undetecting an undetected Vessel gains nothing (base: 1); undetecting a detected one gains 1;
- a Decoy that intercepted once is refused as an interceptor of a later attack (base: accepted);
- no card under `src/cards/depths` writes `detected` (the grep of proof 3), and `ruff` reports no F401 at `depths_combat.py:27`.

### Step 4. Targets and X reach the card

1. **The contract.** On each Action whose text names a target, set `depths_target` on its `CardDefinition` (through `_factories._attach`; give `make_action` a `target=` argument): a dict `{"side": "own" | "opp" | "any", "flagship": bool, "count": int}`, plus the engine-only extras `"subtype"` (for example `"Submarine"`, `"Drone"`, `"Carrier"`) and `"bands"` (band names) where the text restricts them. `side` is whose Vessel, `flagship` whether a Flagship may be chosen, `count` the most targets. DEP-7 reads `side`, `flagship` and `count` this wave; keep these names. A card that prints "Vessel" sets `flagship` false: the rules sheet and combat name "an enemy Vessel or the enemy Flagship" as two things, and a removal card that hits the Flagship is burn its text does not offer. Only a card whose text names the Flagship (Implosion Strike: "target Vessel or Flagship") sets it true.
2. **`cast_spell`** (`depths.py:831-889`) takes `x: int = 0`. Before paying: a card with an X cost and `x < 1` is refused "Choose X"; a card with `depths_target` and a sent target is refused, with a reason, when a target is not on the battlefield, is not a Vessel, is the wrong side, subtype or band, or is a Flagship it may not choose, or when more are sent than `count`. It then pays `pay_cost(cost, x=x)` and sets `obj.state.chosen_targets` and `obj.state.x_value` before calling `cast_effect_fn`. With no target sent, a card keeps today's pick (the medium bot and older callers send none or their own).
3. **The cards read it.** Every targeted Action reads its chosen targets through one helper (in `_factories.py`), falling back to today's pick when none was sent, except that the fallback never picks a Flagship the card may not target: Brace for Impact, Coordinated Strike, Crush-Depth Charges, Damage Control, Dead-Stop Maneuver, Deep Charge, Dive Bomber Squadron, Final Surge, Implosion Strike, Kamikaze Run, Loaded Tubes, Periscope Sweep, Quiet Reload, Refit Run, Reload at Dock, Strike Group Bonsai, Torpedo Spread, Whisper Below (18; Failed Ping is reprinted in step 3).
4. **X.** Contingency Plan (`deep_strike.py:591-599`) and Final Surge (`:602-630`) read `x_value`. Contingency Plan's effect stays (X paid from the fuller pool, X gained split evenly, the odd one to Sonar), and its text says that. The turn manager's dispatch passes no X (`depths_turn.py:1083-1087`, not yours), so only direct callers can cast an X card this wave; no served deck holds one.
5. **Activated abilities check their targets before the cost** (`activate_ability`, `:892-951`): each target must be a Vessel on the battlefield, and an ability may name a further rule the engine checks before paying. Wire-Guided Spread's range (within 2 bands of its host) becomes such a rule, refused "Out of range" before the 1T is paid; drop the check from its effect (`wolfpack.py:708-717`). Keep the shape small (a table of target rules in `depths.py` that `cast_spell` and `activate_ability` share, keyed by the strings your cards use), and use no MTG targeting module.

Regression tests (`tests/cards/depths/test_depths_card_targets.py`):
- Crush-Depth Charges cast with `targets=[<an opposing Coastal Raider>]` while the opponent also has a Bottom-Crawler Probe deals 4 to the Raider (base: the enemy Flagship takes 4); cast with no target, it hits the Probe, the opposing Vessel other than the Flagship with the most hull (base: the Flagship); sent the enemy Flagship, it is refused, nothing paid;
- Quiet Reload sent an opposing Vessel is refused with a reason, nothing paid;
- parametrized over every card with `depths_target` (computed from the cards): cast with one legal target, its effect lands on that target (a damage, a PT change, an untap, a band change, a detection, as its text says); with an illegal one, refused before paying;
- Contingency Plan cast with `x=2` from 4T 4S leaves the pools its text says (DEP-4's case `(1, 1)` gained), and its strict xfail in `test_depths_card_gains.py` is removed; cast with no X is refused "Choose X", nothing paid;
- Final Surge with `x=3` on your Vessel gives it +3/+0 and homing until end of turn;
- Wire-Guided Spread aimed 3 bands away is refused "Out of range" and nothing is paid (base: 1T paid); within 2 bands it deals 2 and spends a charge.

Update DEP-4's census test (`test_depths_card_census.py::test_every_spell_is_cast_with_a_vessel_on_each_side`) so each spell gets a legal target for its `depths_target` and an X where it has one; it still asserts every spell is cast. Correct the loader comment at `puzzle_setup.py:359`; offering a cast per target is DEP-10's, with the abilities' targets.

### Step 5. Moved to DEP-6b

The six named dead cards outside the served decks are DEP-6b's (wave 5). Build nothing here; their text is at the end of this brief.

### Step 6. SUBS text: true, with its keywords named

1. **The vocabulary.** A new `src/cards/depths/keywords.py` holds the display name of each keyword (`silent_running` "Silent Running", `homing` "Homing", `reach` "Reach", `defender` "Defender", `bottom_crawler` "Bottom-crawler") and the names of the mechanics cards print (Crush-Dive, Wolfpack, Vent, Salvage, Pressure, Formation, Scan, Shadow-Count). Names only: the one-sentence definitions are DEP-12's glossary, with its numbers taken from code. DEP-6b renders ABYS text from the same file in wave 5.
2. **SUBS text.** Delete the six design notes (`wolfpack.py:205`, `:226`, `carrier.py:343`, `neutral.py:68`, `:78`, `:88`): a Vessel with no rule has empty text. Add each missing keyword name to the text of a SUBS card that lacks it.

Regression tests (`tests/cards/depths/test_depths_card_text.py`), all computed from the SUBS cards of `DEPTHS_CARDS` (the `submarine_fleet` set; ABYS is DEP-6b's):
- every SUBS card's text names, by its display name, each keyword the card has (from `depths_keywords` and `characteristics.abilities`) (base: give the count, the SUBS share of the 76);
- every card whose interceptors carry the Crush-Dive tag says "Crush-Dive";
- no SUBS card's text holds "Vanilla", "Cheap pack body." or another of the six design notes;
- each keyword and mechanic name a SUBS card prints is in `keywords.py`.

### Step 7. The `?` sheet

In `frontend/src/data/rulesSheets/depths.md`, change only the sentences steps 1 to 3 make false or leave out, in its own voice: at Surface, "detection ends" becomes combat detection ends and a scan lasts through the opponent's next turn; under Depth, a Vessel deployed below its own band pays 1 Sonar a band, and a Mine does not hit a Bottom-crawler; a Crush-Dive ability works once each turn. Keep every sentence `tests/test_depths_rules.py:266-290` reads. Proof: `python3 -m pytest -q -p no:cacheprovider tests/test_depths_rules.py -k sheet` passes, and from `frontend/` the sheet's vitest passes (proof 6).

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1 to 4 and 6. Use PLAN §4.2: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the step's tests, then `git checkout -- <those files>`. A run with `PYTHONPATH=<hd-bots>` is not a base run. Paste both runs per step, with the counts (step 6's text test: how many cards fail at the base).
2. **The card tests, twice**: `python3 -m pytest -q -p no:cacheprovider tests/cards/depths`, with the number of ids, passed, and xfailed (0 xfailed: Contingency Plan's mark is gone).
3. **One detection path**: `git grep -n -E "detected *= *True|detected_until *=|mark_detected\(" -- src/cards/depths` prints nothing (`_temp_keywords_eot` stays in Echo Repeater and Loaded Tubes until DEP-6b); `git grep -n "chosen_targets\|x_value" -- src/engine/depths.py` shows `cast_spell` setting both.
4. **Deletions have no caller.** For each deleted name (`_make_crush_dive_trigger`'s old home, `_mechanics.mark_detected`, Stalker Sub's private filter, the six design notes), the HEAD-tree grep of "Rules" shows no caller left.
5. **The Depths tests**: step 0's command. Everything passes apart from the recording ids and any flip you name; the 131 puzzle tests pass (or each moved position is fixed in this unit and named).
6. **The sheet's client test**: from `frontend/`, with `node_modules` linked to hd-bots' packages (not installed into hd-bots) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` there: `npx vitest run --config <scratch config> --minWorkers 1 --maxWorkers 2 src/components/lab/RulesSheet.test.tsx` passes; `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
7. **Lint**: `ruff check --select F` on each edited file reports no more findings than at step 0, and none at `depths_combat.py:27`.
8. **`ci_quick`**: `scripts/ci_quick.sh --base <wave base> depths` passes, apart from the ids this brief names. If it escalates to a full run, show the run green by proof 10, not by its exit code (PLAN §4.2, "Proof words").
9. **The server imports**: `python3 -c "import src.server.main"` exits 0.
10. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names. Every difference is a new id of yours (passed), an id under "Tests your change flips", a moved puzzle id you name, or a recording id. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

- `tests/cards/depths/test_depths_card_gains.py::test_a_gain_card_gains_what_it_prints_and_stops_at_ten[Contingency Plan]`: strict xfail → passed, its mark removed (your file).
- `tests/cards/depths/test_depths_card_census.py::test_every_spell_is_cast_with_a_vessel_on_each_side[...]`: updated for targets and X (your file); every id keeps its name.
- The two recording ids: changed on purpose ("Recordings" below).
- Puzzle positions whose answer moves (step 2): fixed in the same unit and named.
- Any other flip, in a file you do not own: do not edit it; name it with the commit, the cause and what it should now hold (PLAN §4.2). From reading, `tests/test_depths_become_undetected_and_damage_remove.py` (it calls the cast effects directly, with no target sent) and `tests/test_depths_rules.py`'s sheet tests should keep passing; confirm it.

## What must not change

- The charge path DEP-4 built (one `charge_event`, one handler, a card's gain capped at 10), every printed cost, the Dive, a dive's and a surface's price, combat damage and the depth modifier, interception range, the Flagship rules.
- The names other code calls: `setup_depths_player`, `deploy_vessel`, `dive_vessel`, `surface_vessel`, `lay_mine`, `attach`, `cast_spell` (its existing arguments; `x` is added with a default), `activate_ability`, `parse_charge_cost`, `DepthsChargeSystem`, `detection_cost` (both), `get_flagship`, `can_intercept`, `resolve_detection`, `declare_interceptors`, `charge_event`, `spend_weapon_charge`, and the flags `depths_grants_activated_ability` and `depths_has_activated_ability` (the tournament adapter and `tests/test_depths_optimized_decks.py` read them).
- The ten deck lists. A card you reprint keeps its name and cost.
- **Recordings** (PLAN §4.2). This unit changes how a game plays and what the server sends (card text), so both Depths recordings change. Both recorded games are Wolfpack against Silent Hunter.
  1. After each step, record both to scratch (step 0's commands with `--out <scratch>/depths.<step>.json` and `<scratch>/events.<step>.json.gz`) and compare each with the previous step's, every differing path grouped, not only the first.
  2. Name each difference with its cause and step. Expected, as a guess to check: step 1 none (no Vessel of either deck changes depth through a Crush-Dive card in the medium game: Stalker Sub has 2 power and the medium bot dives only 3-power Vessels); step 2 none (no deploy names a band); step 3 the event log, from Wolfpack's first detection of a Silent Hunter Vessel at DEEP with Iron Discipline in play (Silent Hunter runs 2 copies; the medium bot casts Doctrines), and from each Sonar Jammer cast (its drain, the `DEPTHS_RESUPPLY` events the closing found at events 244 and 532, goes, and detection prices rise that turn); step 4 none (neither deck holds a targeted Action) unless the bot's target choice reaches a card; step 6 the client state's `text` of U-Boat Wolf-cub and Surface Skirmisher, and any SUBS card whose text gains a keyword name.
  3. Never pass `--write` and never commit a fixture. List both recording ids as changed on purpose. DEP-7 and DEP-13 change the Depths recordings this wave; the integration re-records once on the merged head.
- One bot choice changes by design, outside the recorded decks: the medium bot sends its Action target (the opposing Vessel with the most power, Flagship included, `depths_adapter.py:1047-1053`), so its Crush-Depth Charges now hits that Vessel instead of the enemy Flagship, and with only the Flagship on the other side its cast is refused (the bot repeats it until its per-phase cap, then ends the phase). Report it with step 1's record, which measures what Deep Strike loses.

## Not this unit's (report, do not fix)

- The person's X choice and the turn manager passing X to `cast_spell` (`depths_turn.py:1083-1087`): DEP-8 with the legal-actions function; the request mapping: DEP-9. No served deck holds an X card.
- A person's prompt still shows a price for an attacker Iron Discipline protects (the turn manager's defence context, `depths_turn.py:715-745`, reads `detection_cost`); the person spends nothing and it stays undetected. Showing it as undetectable is DEP-8's legal-actions function.
- The medium bot sends an opposing target to every Action, the Flagship included (`depths_adapter.py:1047-1053`), which step 4 refuses for a card whose target is its own Vessel (none in a served deck) and for a Flagship a card may not target (Crush-Depth Charges, served); and it does not use Scan, the band surcharge or the loops on purpose: DEP-10.
- Vent triggers (ABYS: a dive to DEEP or CRUSH) can repeat each turn by surfacing and diving again, the same shape as the loops: no served deck holds one; list it for DEP-11.
- The six named dead cards outside the served decks, the ABYS rendering and the dead-card census: DEP-6b (wave 5); the census's cards then go to DEP-11 (and any unit that serves one).
- The keyword and mechanic definitions, with their numbers from code: DEP-12's glossary. A band's deploy price on the board: DEP-9.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names; its code equals `hd-bots` at `aeefe21f6`. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader), and keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Step 1's three runs of 300 headless games (about 0.05 s each) are the one batch of games allowed; start no tournament, no ladder and no long-lived process, and never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion. Report it.
- **New test files** are named so that `tests/conftest.py`'s rules give them their game (`tests/cards/depths/`), PLAN §4.2.
- **A tool names no generated path** (PLAN §4.2): a comment, docstring or script line you write names no build output or installed folder.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each open item's reproduction at the base.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The loops: step 1's record (per pairing at the base, after step 1 and at your head; the firing counts; the scripted line) and the decision.
- As built: the Crush-Dive trigger and its once-each-turn record; the deploy price rule; the detect event, its handler and the decay rule; Sonar Jammer's record and where `detection_cost` reads it; the `depths_target` shape with every card's value; `cast_spell`'s and `activate_ability`'s target checks and refusal texts; the X rule.
- Each named card with what it now does and its test id; each reprinted card with its old and new text.
- `keywords.py` as built, and each SUBS card whose text changed in step 6, old and new.
- Every recording difference, with its cause and the step that made it; every puzzle position you moved.
- Every test id added, deleted or whose outcome changed, with the reason; every flipped test in a file you do not own, with the expectation it should now hold.
- For DEP-7 and the integration: anything in the target contract you built differently from this brief.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, the items under "Not this unit's" among them.

## Moved to DEP-6b (wave 5): not this unit's

The wave-4 checker moved these steps of the first draft to DEP-6b. They are kept, as written at `aeefe21f6`, for DEP-6b's brief writer. The step-6 numbering is the first draft's. DEP-6b starts from DEP-6's merged head, so the vocabulary (`keywords.py`), the target helper (step 4) and the Crush-Dive tag exist.

### (First draft) Step 5. The named dead cards outside the served decks

Each card's text says what it does after the fix (step 6 renders the ABYS ones):

- **Echo Repeater** (`wolfpack.py:316-351`) and **Loaded Tubes** (`:797-821`): grant homing with a `GRANT_KEYWORD` event, `duration` `end_of_turn` (`pt.py:69-109`), instead of `_temp_keywords_eot`. Loaded Tubes takes its chosen target (step 4).
- **Magma Intake** (`thermals.py:55-63`): its granted ability uses `effect_fn` (`(source, state, targets) -> events`): "`{1S}`: gain 1 TC", once each turn, through `charge_event`. Its text drops the design note.
- **Glass-Sphere Observer** (`research.py:45`): its ability draws 1 and gains 1 TC, as its description says, once each turn (give `make_simple_activated_setup` `draw` and `once_per_turn` arguments; a repeatable "1S: a card and 1T" would draw the deck).
- **Leviathan Wake** (`leviathans.py:30`): "Your Leviathans get +1/+0 for each of your Vessels at DEEP or CRUSH, up to +3." (a dynamic boost over your Leviathans, not over itself).
- **Apex Sounding** (`leviathans.py:62`): "Whenever a Leviathan you control attacks with another Vessel at its band, it gets +1/+0 until end of turn." (a trigger on your Leviathans' attacks, not on the Doctrine's own).

Regression tests (`tests/cards/depths/test_depths_card_fixes.py`), one per card: Echo Repeater attacking with another Submarine gives that Submarine homing this turn and not the next (base: none); Loaded Tubes gives its target +3/+0 and homing; Magma Intake's host gets the ability, which turns 1S into 1T once a turn (base: no ability); Glass-Sphere Observer's ability draws 1 and gains 1T, and a second use that turn is refused; Leviathan Wake with two of your Vessels at DEEP gives your Leviathan +2/+0 (base: +0); Apex Sounding gives an attacking Leviathan +1/+0 when another Vessel at its band attacks (base: +0).

### (First draft) Step 6. Card text: rendered for ABYS, true for all

1. **The vocabulary.** A new `src/cards/depths/keywords.py` holds the display name of each keyword (`silent_running` "Silent Running", `homing` "Homing", `reach` "Reach", `defender` "Defender", `bottom_crawler` "Bottom-crawler") and the names of the mechanics cards print (Crush-Dive, Wolfpack, Vent, Salvage, Pressure, Formation, Scan, Shadow-Count). Names only: the one-sentence definitions are DEP-12's glossary, with its numbers taken from code.
2. **ABYS text from data.** Each `_mechanics.py` builder (`make_*_setup`, `action_*`, and `abys_mine`/`abys_crew`/`abys_weapon` for their stats) carries the sentence it does, rendered from its arguments (for example `make_vent_setup(tc=1)` "Vent: gain 1 TC.", `make_pressure_setup(power=1)` "Pressure: +1/+0.", `action_damage(3)` "Deal 3 to the opposing Vessel with the least hull."), and `compose_setups` joins them. The `abys_*` makers render a card's text as its keyword names, then its setups' sentences, when the card gives no text; then delete every hand-written ABYS text, the six placeholders among them. The Vent cards of open item 5 then say what they do. Your words; the rule is that each number in a sentence is the argument the setup runs with, and each sentence names its mechanic.
3. **SUBS text.** Delete the six design notes (`wolfpack.py:205`, `:226`, `carrier.py:343`, `neutral.py:68`, `:78`, `:88`): a Vessel with no rule has empty text. Add each missing keyword name to the text of a SUBS card that lacks it.
4. **The dead-card census.** Walk every card in `DEPTHS_CARDS` and list, in your report, each whose printed text the code does not do after this unit, with why (no setup; a stub; a choice no path asks for), and whether a served deck holds it (none may).

Regression tests (`tests/cards/depths/test_depths_card_text.py`), all computed from `DEPTHS_CARDS`:
- every card's text names, by its display name, each keyword the card has (from `depths_keywords` and `characteristics.abilities`) (base: 76 fail);
- every card whose interceptors carry the Crush-Dive tag says "Crush-Dive";
- every ABYS card's text equals the rendering of its data, and none holds one of the six placeholder sentences, "Vanilla" or "ABYS approximates" (base: 85 placeholders);
- each keyword and mechanic name a card prints is in `keywords.py`.

