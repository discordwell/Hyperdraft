# Depths: the reader's note

Read from the code at `hd-bots` (cut from origin/main, 2026-12-12). Every
"probe" below is a headless script in the scratch folder
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/depths/`
(`probe_rules.py`, `probe_game.py`, `probe_human.py`, `probe_demon.py`); each
ran in under a second of CPU.

## 1. The game in ten lines

1. Two players, a 30-card deck each and a Flagship on the board: power 0, hull 25, fixed at PERISCOPE. The Flagship is the life total (`src/engine/depths.py:918-989`).
2. A turn is DIVE (untap your Vessels, gain 1 Torpedo and 1 Sonar charge, draw 1), MANEUVER (deploy, attach, cast, lay mines, dive for 1 Sonar a band, surface free), ENGAGEMENT, REGROUP (a second main phase), SURFACE (discard to 8, detection ends) (`src/engine/depths_turn.py:341-416`).
3. Income is +1 of each pool per turn, banked up to `min(turn, 10)`, where the turn counter counts both players' turns (`depths.py:93-97, 236-348`). In practice each player spends about 2 charges a turn, split by pool.
4. You win by sinking the other Flagship. The second rule, "lose when you have no Vessels anywhere", cannot fire, because the Flagship itself is counted as a Vessel (`depths.py:449-454, 1410`; probe: a player with nothing but a Flagship has `count_vessels = 1`, `check_loss = False`).
5. The game's own mechanic is the five-band depth ladder (SURFACE, PERISCOPE, MID, DEEP, CRUSH). Combat damage drops by 1 per band between firing band and target, minimum 1, but an attacker may fire from any band at or above its own (`src/engine/depths_combat.py:661-670`), so a deep Vessel loses nothing. Detecting an attacker costs 1/2/2/3/4 Sonar by band, +1 for silent_running (`depths_combat.py:167-173, 262-281`).
6. Only a detected attacker can be intercepted, 1:1, by an untapped, non-sick Vessel within 1 band of the attack's target (`depths_combat.py:345-387`). An unintercepted attack on a Vessel is one-sided: the target does not fire back (`depths_combat.py:872-884`; probe: attacker took 0, target sank). Hull damage never heals.
7. Cards: 330 (SUBS 150, ABYS 180). Decks: 12 (5 SUBS including `SUBS_wolfpack_lean`, 6 ABYS, 1 mixed `DEPTHS_research_midrange`). A player on the site can choose only the 4 SUBS starters (`src/server/routes/match.py:737`, `frontend/src/pages/Home.tsx:825-828`); the ABYS cards and the strongest deck are reachable only from scripts.
8. State: bot-vs-bot plays to a finish (headless and through the bot-game route, `tests/test_depths_bot_game.py`). Human-vs-bot is broken: a human seat is never asked to attack, detect or intercept, and the client can play only Vessels and Mines (section 6).
9. Many card effects do nothing: charge gains sent as an event, every SUBS activated ability, X costs, Iron Discipline, Echo Repeater, the `bottom_crawler` keyword, oxygen, and Scan in practice (sections 2 and 5).
10. Verdict: playable as a bot-vs-bot simulation, not playable by a person, and its rules as coded differ from its rules sheet in four places.

## 2. How it is played well

Read from the rules and the card pool as they are now, then checked with probes where marked.

**Economy decides tempo.** Each turn brings 1 Torpedo and 1 Sonar. A deck that can spend both pools every turn plays twice as much as one that can spend one. Measured over the decklists: `SUBS_wolfpack` costs 65 T and 1 S in total, `SUBS_carrier` 63 T / 8 S, `DEPTHS_research_midrange` 25 T / 24 S. Wolfpack's Sonar has nothing to buy but dives and detections. Ramp is the best effect per charge: Bathymetry Intern ({1S} 1/3, +1 Sonar each Surface phase), Ventfield Doctrine, Salvage Code, Salvage Rights, Molten Battery Tender, Kelp Data Mule. Only the ABYS ramp works; the SUBS "gain a charge" cards do nothing (section 5).

**Kill what they deploy.** A Vessel deployed this turn stays summoning-sick through the opponent's next turn (sickness clears only on its controller's DIVE, `depths_turn.py:443-452`), so it cannot intercept, and an attack on it costs the attacker nothing. Likewise your attackers stay tapped through the opponent's turn (untap is on your own DIVE, `depths_turn.py:427-441`), so a Vessel that attacks cannot defend. The strong line is: each turn, sink every enemy Vessel you can one-shot, send the rest at the Flagship, and deploy bodies whose hull beats the opponent's best power. That favours Black Smoker ({2S} 2/4, 3/4 at DEEP), Archive Submersible ({2T,1S} 4/5, 5/5 at DEEP, homing), Bathymetry Intern and Echo Graduate (1/3s), and punishes 2/1s (U-Boat Wolf-cub, Pilot Cadet, Sample Drone) once the opponent has any 2-power attacker. In four probe games the winner took 0 Flagship damage every time.

**Go deep before you swing.** Because a Vessel can fire from any band at or above its own, depth costs nothing on offence: a 5-power Vessel at DEEP firing from PERISCOPE dealt 5 to the Flagship; the same Vessel firing from DEEP dealt 3 (probe). Depth also prices detection: 3 Sonar at DEEP and 4 at CRUSH (+1 for silent_running) against an income of 1 Sonar a turn means a deep attacker is almost never intercepted. Deep Vessels are also safe from shallow attackers, which lose damage firing down. So: fire from the target's band; never attack the Flagship from SURFACE with 2-power bodies (they deal 1); spend spare Sonar diving your main attackers; prefer cards that deploy deep for free (Archive Submersible, Black Smoker, Bottom-Crawler Probe, Type-XXI Phantom, Wolf at the Door, Coelacanth Class). Homing only matters for a Vessel shallower than its target: Sample Drone and Patrol Bomber hit the Flagship for 2 from SURFACE.

**Defend only where you can block.** Keep one untapped, non-sick Vessel at SURFACE, PERISCOPE or MID (DEEP with reach) and enough Sonar to detect the single biggest attacker. Detect only an attacker you will actually intercept with a Vessel that survives or trades; Sonar spent on an attacker you cannot block is wasted. A 0-power wall (Listening Post 0/3, Mine Tender 0/4) survives every attacker with less power than its hull, as long as you can pay to detect it.

**The win conditions that exist.** Flagship damage only. Three engines deal it outside combat, all through depth changes, and surfacing is free:
- Black Demon X-7 ({4T,4S} 6/4 homing) deals 4 to the enemy Flagship on every dive *and* every surface (`src/cards/depths/submarine_fleet/deep_strike.py:63-106, 278-293`). Each Sonar buys a dive and a free surface: 8 damage. A human can drop it straight onto CRUSH for free and surface it four times: 16 damage, no Sonar (probe; the client lets them surface it from their next turn, section 6).
- Crush-Depth Doctrine ({2T,1S}) deals 1 to the enemy Flagship whenever any of your Vessels changes depth (`deep_strike.py:389-436`). A Vessel deployed at DEEP surfaces three times for 3 free damage per Doctrine.
- Archive Submersible draws a card whenever it damages a Flagship; it is the best closer in the pool.

**Wolfpack N depends on declaration order.** Each attacker's trigger fires as it is declared and counts only allies declared before it (`depths_combat.py:610-633`). Probe: three Pack Runners attacking got [2, 3, 3] power; Pack Leader U-99 declared first with two cubs got nothing. Declare the payoff (Pack Leader U-99, Hammerhead U-505, Admiral Dönitz) last. Cast Saturation Strike (+2/+0 to Submarines) before combat.

**Common mistakes.**
- Paying for Scan. Detection expires at the end of every turn, the scanner's included (`depths.py:1093-1133`; probe: Probe Scribe's scan cleared at the end of its own turn). Scan only matters for its riders (Probe Scribe's draw, damage on No-Sail Order, Ping Cascade, Marked for Depth Charges).
- Laying mines and waiting. A mine fires only when an opposing Vessel dives or surfaces into its band, never on deploy or attack (`depths.py:1019-1022`; probe: a Vessel deployed into a mined band took 0). Mines punish only a player who moves Vessels.
- Playing SUBS charge cards (Resupply Run, Type-VII Veteran's rider, Triton-Class, Battery Reroute): they do nothing (section 5).

**What each deck is trying to do, as the cards work now.**
- Wolfpack: flood cheap SURFACE Submarines and race. It must dive bodies to PERISCOPE with its otherwise idle Sonar to hit the Flagship at full power, and declare Pack Leader last.
- Silent Hunter: PERISCOPE/MID/DEEP silent_running bodies cost 2-4 Sonar to detect, so they connect every turn. Its two control cards are hollow: Iron Discipline does nothing and Sonar Jammer only drains 1 Sonar.
- Carrier: go wide with Drones from Escort Carrier and Hiryu. Drones sit at SURFACE and hit the Flagship for 1 unless they have homing (Patrol Bomber).
- Deep Strike: deploy deep, then win with Black Demon X-7 and Crush-Depth Doctrine surface loops. This is the strongest plan in the SUBS pool by arithmetic (guess; not played out).
- `DEPTHS_research_midrange`: cheap cards from both pools, ramp, high-hull deep bodies, Archive Submersible to close. It won the tuning pod at 81% under the medium bot (`docs/sets/DEPTHS_RESEARCH_MIDRANGE.md`).

**Where the strategy document has moved off the rules.** `docs/strategy/depths.md:20` says an attack from DEEP on the Flagship loses 2; the engine lets the attacker fire from PERISCOPE and lose nothing. Lines 9-11 count the fleet-wipe loss as live; it cannot fire. Its archetype notes treat Iron Discipline and Type-VII Veteran as working cards. It never mentions the Black Demon or Crush-Depth Doctrine surface loops.

## 3. The bot today

All in `src/ai/depths_adapter.py` (2,132 lines). No part is LLM-driven. The "ultra" difficulty seats an external Claude agent per turn (`prompts/ultra_ai/depths.md`), but that seat is routed through the human action path and inherits its breaks (section 6). `scripts/play/depths_wet_test.py` is an LLM-pilot harness for `/ultra-loop`, not a bot.

**How it picks, in order.** The turn manager calls, per phase:
- `choose_maneuver_action` in a loop until `Done` (also for Regroup). Medium (`:919-976`) returns the first hit of: deploy the affordable Vessel with the best `(power + hull) / cost` if that ratio is at least 1.5; cast a Doctrine; lay a Mine; attach the first affordable Crew or Weapon; surface a Vessel to escape a mine or to gain damage on the Flagship; dive a Vessel with power ≥ 3 one band, never past PERISCOPE; activate an ability (damage > draw > other); cast the first affordable Action. Easy (`:802-833`) deploys while it has fewer than 3 Vessels, else picks a random legal action, stopping 25% of the time.
- `choose_attackers`: each ready Vessel independently picks its best-scoring target (`:1327-1391`). The Flagship scores only if expected damage ≥ 2; a Vessel scores if the hit kills it (×1.5 value) or deals ≥ 2 (×0.5), with bonuses for low-hull Carriers and homing Vessels.
- `choose_detections` (`:1406-1554`): detect attackers bound for the Flagship when unblocked damage would leave hull below 3, or when 4+ hull was lost over the last 4 turns, spending at most 3 Sonar a turn (6 near lethal).
- `choose_interceptors` (`:1556-1657`): best kill/survive blocker per detected attacker, with rules to keep Carriers out of blocks.
- Hard (`:1686-1822`) scores each maneuver action one ply ahead on a `deepcopy` of the state with `0.6·Flagship hull diff + 0.3·board (power+hull) diff + 0.1·charge diff`, adds fixed priors for actions it cannot model, and reuses Medium for combat.

**What it looks ahead and scores.** Medium looks at nothing beyond the current action. Hard looks one action ahead, models only charge payment, zone moves and depth changes (`_simulate_action`, `:1828-1942`), and nothing about combat or the opponent's turn.

**Decisions it gets wrong.**
1. It plays with the wrong depth enum. It imports `cap_for_turn` from `src.engine.depths`, which has no such name (it is `DepthsChargeSystem.cap_for_turn`), so the whole import block fails and the bot defines its own `DepthBand` (`:56-121`). Probe: `adapter.DepthBand.DEEP == engine.DepthBand.DEEP` is False. Every `== DepthBand.X` against engine state is False; a Mine the bot means to lay at MID is silently coerced to PERISCOPE (`depths.py:501-517, 728`).
2. It never chooses a firing band: it always fires from the Vessel's own band (`:1385-1390`, `:859`, `:1767`). Deep attackers lose 1-3 damage they did not have to lose (probe: 3 instead of 5).
3. It will not attack the Flagship for 1. The ≥ 2 threshold (`:304, :1348`) means a 2-power SURFACE body never attacks the Flagship. Probe: `SUBS_wolfpack` declared 1 attack in 20 turns; `SUBS_carrier` declared 0 in 25 turns.
4. It never goes deep. Medium dives only power-≥ 3 Vessels and never past PERISCOPE (`:1059-1100`), on the false premise that depth costs damage. Hard gives surfacing a +0.3 prior and diving a net negative (`:1720-1721`), so it surfaces everything: probe, 20 surface actions and all 29 of its attacks fired from SURFACE.
5. It overkills. Each attacker picks its target alone against the target's current hull (`:1340-1390`), so three attackers can all choose the same 1-hull Vessel.
6. It declares attackers in board order, so Wolfpack payoffs fire for nothing (probe in section 2).
7. It skips good cards by stat ratio. Medium never deploys a Vessel under 1.5 (`:987`): Black Demon X-7, Fleet Admiral Yamamoto, Geyser Runner, Pressure Calf, Blackwater Eel, Trench Maw, Moonless Angler, Dead Zone Cartographer. That is 12 of the 30 cards in `ABYS_leviathans` and both copies of Deep Strike's main finisher. It also deploys before it considers removal, so Actions are cast only with leftovers, and it casts the first affordable Action whether or not it does anything (`:1287-1303`).
8. It attaches the first Crew it can afford to the strongest host, whatever the Crew says (`:1142-1156`).
9. It has no discard choice: the turn manager throws away the newest cards (`depths_turn.py:1068-1074`). It has a `mulligan_decision` (`:708-724`) that nothing calls; Depths has no mulligan (`depths.py:1350-1353`).
10. Hard's "stealth saturation" pass looks for a `stealth` keyword (`:1754-1759`) that no card has. It also never uses the Black Demon or Crush-Depth Doctrine loops.

**How strong it is.** No measure of bot strength exists. The documents report deck win rates with the medium bot playing both seats (`docs/games/depths.md:231-247`, `docs/sets/ABYS.md`, `docs/sets/DEPTHS_RESEARCH_MIDRANGE.md`). Those measure decks under one bot, not the bot against a strong player. No ladder between easy, medium and hard has been run. The tests check that a game finishes and that each side made at least one decision (`tests/test_depths_smoke.py:292-319`, `tests/test_depths_bot_game.py`). My four probe games were all one-sided: the winner took 0 Flagship damage in each (20-28 turns).

**How it is measured.** `scripts/new_set/_adapters/depths_tournament_adapter.py` runs medium-vs-medium round robins and writes win rates and per-card counts.

**Decision time (measured, one game each).** Medium: mean 0.03-0.16 ms, max 1.5 ms per decision; a whole game's engine and bot time was 0.03-0.05 s. Hard: mean 60 ms, max 211 ms per decision, 5.6 s for a 21-turn game, almost all of it `deepcopy` (5 ms per copy on a fresh game).

## 4. A bot for this game

**What is known and hidden.** Public: the whole board, every depth band, detection flags, both players' charge pools, hand sizes and library sizes. Hidden: the opponent's hand and both deck orders. Actions and Doctrines resolve only in your own main phases (no instant speed, `depths.py:788-854`), so during your turn the opponent's only choices are which attackers to detect and how to intercept, and both use public information. Your own turn is a perfect-information two-player subgame. Hidden cards matter only from the opponent's next turn on.

**How wide and deep.** Width per turn is small. About 2 charges a turn means 1-3 card plays. Depth moves cost Sonar, except free surfacing. An attack is a target per ready Vessel (up to about 6 attackers × 8 targets), and the firing band is dominated: fire from the target's band if it is at or above yours, else from your own. Defender replies are a subset of attackers to detect within a known Sonar budget plus a 1:1 matching, small enough to brute-force for 6 attackers. A game runs 20-30 turns.

**Design that fits.**
- Plan your own turn by search: generate candidate main-phase plans (which cards, which hosts, each Vessel's target depth), then attack assignments with damage allocation, and score each against the defender's best detect-and-intercept reply, which is exact because it is public. Beam or greedy-plus-local-search over plans is enough; full tree search is not needed.
- Evaluate the position after your turn with a static function, not a search of the opponent's turn: Flagship hull (non-linear near 0), each side's board power weighted by how hard it is to detect and whether it survives the opponent's free shots next turn, per-turn charge income including ramp, and cards in hand. Optionally determinize the opponent's next turn by sampling their hand from their remaining decklist (starter lists are fixed), as one cheap ply.
- Script what search cannot see: the Black Demon and Crush-Depth Doctrine surface loops, declaring Wolfpack payoffs last, Saturation Strike before combat, and never paying for Scan without a rider. These become plan generators, not search.
- Tune on the strongest deck (`DEPTHS_research_midrange`) and check the bot against the current medium bot before anything else.

**What the engine gives a bot today.**
- Copy: `copy.deepcopy(state)` works, 5 ms on a fresh game (measured once). Whether a copied state can be stepped is unproven: the step functions take a `Game` and emit through its pipeline, so a usable copy is a `Game` copy, not a state copy.
- Step: the action handlers in `depths.py:575-911` (`deploy_vessel`, `dive_vessel`, `surface_vessel`, `lay_mine`, `attach`, `cast_spell`, `activate_ability`) and `DepthsCombatManager.resolve_combat` (`depths_combat.py:975-1036`) are usable as apply functions. One step costs microseconds to a fraction of a millisecond (inferred: a whole medium game is 0.03-0.05 s).
- Legal actions: there is no engine function. The only enumerator is the bot's `_enumerate_legal_actions` (`depths_adapter.py:1982-2062`), and it is incomplete: it omits Doctrines (it lists only INSTANT and SORCERY), firing bands, attacks, detections and interceptions, and its cost check ignores hybrid costs (`:437-438`).
- What it lacks: one complete legal-actions function shared by the bot and the client; a cheap clone (apply/undo or a slim forward model of combat and charges); a per-card target prompt (cast effects ignore chosen targets, `depths.py:837-848`).

**Where a cheap model might beat search.** None during play. Every card effect is code, so the bot can learn what a card does by running it in a sandbox, not by reading text. There is no mulligan. The deck is chosen by the player. The one candidate is tagging each card's role (removal, ramp, finisher, wall) to seed plan generation, and that is better done once offline from probes and stored as a table. I recommend no Haiku calls for this game.

## 5. Code to tear out

Most certain first. "Proof" is what shows the deletion is safe.

**Dead or duplicated engine code.**
- `src/engine/depths_combat.py:63-121`: fallback definitions for when `depths.py` did not exist. `depths.py` exists. Proof: `_USING_DEPTHS_FALLBACK` has no reader outside this block.
- `depths_combat.py:209-259`: `_vessel_charges` (no caller), the `depths_charges` dict path and the "unwired, spend for free" fallback. Proof: `Player.tc/sc` always exist (`src/engine/types.py:1241-1242`).
- `depths_combat.py:762-771`: `_optional_event_type` (the events exist in `EventType`).
- `src/engine/depths.py:482-484` `detection_cost` and `:86-92` `DETECTION_DIFFICULTY`: a second detection table that disagrees with combat's (PERISCOPE 0 here, 1 in combat). Only re-exported from `src/engine/__init__.py:131,254`; the bot and combat use the combat version.
- `depths.py:354-360` `get_pool` / `get_untapped_lands` shims and `:1334-1346` try/except factory fallbacks.
- `src/engine/depths_turn.py`: the peer-agent scaffolding. `_import_depths_module`, `_import_combat_module`, `_resolve_event_type` (`:117-148`); `_opening_hand_size` and `_DEFAULT_OPENING_HAND` (no caller); `_hand_limit`, `_cap_for_turn`, `_adapter_class`, `_is_vessel`, `_vessel_hull` multi-fallbacks (`:1178-1294`); `_get_combat_mgr` signature probing and `_invoke_combat` awaitable branch (`:1305-1357`); the inline `_flagship_sunk` / `_scuttle_loss` duplicates of `check_loss` (`:973-1038`); the `depths_flagship_id` attribute; MTG no-op overrides (`:1415-1425`). Proof: each has one shape in the current code; the depths tests exercise the real path.
- Oxygen (`depths_turn.py:1095-1160`, `ObjectState.oxygen`): no card sets oxygen, so the tick never does anything. Proof: `grep oxygen src/cards` is empty.
- The fleet-wipe loss (`depths.py:1410`, `depths_turn.py:1010-1038`): unreachable while the Flagship counts as a Vessel. Fix it (exclude the Flagship) or delete it with the rules line.

**Dead or duplicated bot code.**
- `src/ai/depths_adapter.py:56-190`: the fallback block, which is live because of the bad import. Replace it with direct imports.
- `mulligan_decision` (`:708-724`): no caller.
- `_parse_charge_cost`, `_parse_charge_cost_str`, `_can_afford` (`:392-476`): duplicates of `depths.parse_charge_cost` / `DepthsChargeSystem.can_pay`, and wrong on hybrid costs.
- `_can_intercept` (`:2069-2091`): a copy of the engine's `can_intercept`.
- Hard tier `_simulate_action` / `_score_state` and the priors (`:1686-1976`): superseded by any real planner.
- Three action converters for one shape: the turn manager's class-name switch (`depths_turn.py:756-835`), `_AI_DATACLASS_TO_DICT` in `scripts/new_set/_adapters/depths_tournament_adapter.py:71-115`, and a copy in `tests/test_depths_smoke.py`. Keep one.
- The `iter-N` tuned constants and their comments (`:281-321`).

**Card code that does nothing (fix or reprint; do not keep as is).**
- Charge gains sent as a `DEPTHS_RESUPPLY` event with `tc_gained` set: the only handler skips such events (`depths.py:1145-1148`) and nothing else adds the charges. Affected: Type-VII Veteran, Type-IX Long Hunter, Iron Bow Crew (`wolfpack.py:578-640`), Air Group Doctrine (`carrier.py:1078`), Pressure Probe, Triton-Class, Battery Reroute, Contingency Plan, Resupply Run, and Chart Plot's Sonar. Probe: Resupply Run took a Torpedo and gave nothing back; Type-VII Veteran attacked from 0 Torpedo and stayed at 0.
- Every SUBS activated ability made with `make_activated_ability` (Salvage Diver, Frogman Squad, Battery Reroute, `silent_hunter.py:499`) and every Weapon ability granted through `make_equipment_setup`: `activate_ability` reads `.cost` / `.effect`, but these are `ActivatedAbility` objects with `cost_text` / `effect_fn` (`depths.py:892-907`). Probe: Battery Reroute's ability was "activated" free and did nothing.
- `wolfpack.py:735-793`: Weapon charge counters are written onto the shared `CardDefinition`, so if they ever fired they would carry over between copies and games.
- X costs: Contingency Plan and Final Surge read `obj.state.x_value`, which nothing sets (`deep_strike.py:612, 623`).
- Iron Discipline: prevents the `DEPTHS_DETECT` event after combat has already marked the Vessel detected (`depths_combat.py:743-756`).
- Echo Repeater (`wolfpack.py:334-357`) and Loaded Tubes (`wolfpack.py:884-894`): write `_temp_keywords_eot`, which nothing reads.
- `depths_mine_detects` (`_factories.py:246`): set, never read.
- `bottom_crawler`: printed on 29 cards, read by no engine code.
- Leviathan Wake: a Doctrine that pumps itself. Apex Sounding: an attack trigger on a Doctrine, which never attacks. Magma Intake: ability effect `return []` (`thermals.py:60`).
- 85 of 180 ABYS cards (47%) carry one of six placeholder texts ("Large pressure threat.", "Salvage attrition Vessel." and so on, `leviathans.py:55`, `salvage.py:54`, `research.py:58`, ...) that do not say what the card does. Regenerate the text from the spec tuple.
- `SUBS_wolfpack_lean`: a near-copy of Wolfpack in the deck registry and in the bot-game random pick (`src/server/routes/bot_game.py:490`).

**Stale documents.**
- `docs/games/depths.md:208-267` "Pipeline Summary": says the server is not plumbed, the AI does not cast Doctrines, Wolfpack wins 93%. All false now.
- `docs/strategy/depths.md` (964 lines): iteration logs and superseded claims (section 2). Cut it to what is true.
- `docs/decks/wolfpack_plan.md`, `silent_hunter_plan.md`, `carrier_plan.md` (1,452 lines): LLM-pilot notes built on the old rules.
- `prompts/ultra_ai/depths.md`: points at `box_of_horrors_plan.md` and `night_rush_plan.md`, which are not Depths decks.
- `frontend/src/data/rulesSheets/depths.md`: says a depth charge at MID "can't reach CRUSH at all" (damage has a minimum of 1) and counts the fleet-wipe loss.

**Scripts.** `scripts/play/depths_demo.py` is a one-off demo referenced only by `.claude/commands/rulebook.md`. `scripts/play/depths_wet_test.py` (1,097 lines) is the LLM-pilot harness; delete it if `/ultra-loop` is retired for Depths. Keep the tournament adapter; it is the measuring tool.

**Tests that prove little.** `test_depths_ai_makes_decisions` (any one decision passes), the four `test_deck_*_builds` in `tests/test_subs.py` (count to 30), and `frontend/src/games/depths.test.tsx` (only art `<img>` tags). Keep them while nothing better exists, but none proves play.

## 6. What a player meets

**At rest.** A board Vessel tile shows name, `power/hull`, art, a hull bar, a 4-letter band, and FIRED / PINGED / SILENT: about 5-6 words, no rules text (`frontend/src/games/depths.tsx:258-338`). A hand card shows name, `power/hull`, art, two lines of rules text and the cost: about 12-15 words (`:1147-1218`). Mean rules text is 8 words per SUBS card and 5 per ABYS card. The fixed chrome around the board is about 90-100 words (estimate from the JSX), including two sentences of standing advice. A mid-game screen with six Vessels, seven cards in hand and a short log shows roughly 250-300 words (estimate).

**Flavor text.** No Depths card has flavor text. The inspector can show one (`CardInspector.tsx:257-268`), but Depths never passes it. There is no right-click handler anywhere on the board or the hand.

**What tells the player what happened.** Almost nothing.
- The "Detection Log" holds only the human's own submitted actions ("Alice deployed X."), written even when the engine refused them (`src/server/modes/depths_mode.py:277-316`). The bot's deploys, attacks, damage, sinkings, detections and intercepts are never logged.
- The server pushes state once per finished turn (`depths_mode.py:67-97`), so the bot's whole turn arrives as one jump.
- The phase label is the raw enum (`PRECOMBAT_MAIN`), not the game's phase names (`src/server/session.py:864-874`).
- Whose turn: the footer line and the enabled end button. "Surface (End)" ends the turn, "↑ Surface" moves a Vessel up, and SURFACE is also a band.

**Breaks, from the code.**
1. A human seat can never attack, detect or intercept. ENGAGEMENT asks only AI handlers (`depths_turn.py:529-582`); a human has none, so the attack list is empty. The client's attack click sends `DEPTHS_DECLARE_ATTACKERS` during the main phase, which the turn manager rejects as "Unknown Depths action" (`:899-900`). Probe: a human Vessel ready to attack dealt 0. The defender side is the same: the human is never asked to detect or block, and `depths_combat_context`, which the client's detection and interception panels read, is never set (`session.py:876`). The "ultra" LLM seat uses the same path.
2. Every card shows "Free" and looks playable. The server looks for `card_def.depths_cost`, which no card has, so it sends `{}` (`session.py:2325-2331`); the client prints "Free" and its affordability check always passes (`depths.tsx:236-239`, `frontend/src/hooks/useDepthsGame.ts:140-148`).
3. Only Vessels and Mines can be played. "Play" sends `DEPTHS_PLAY_CARD`, which the server maps to deploy-a-Vessel for every card (`depths_mode.py:165-172`). Actions, Doctrines, Crew and Weapons fail with "Card is not a Vessel". Abilities have no button: `DepthsGameBoard` never reads the `onActivateAbility` prop it is given (`depths.tsx:556, 560-584`).
4. A refused move shows no reason. The turn manager drops the message (`depths_turn.py:743`) and the server answers "Action accepted" (`depths_mode.py:273`).
5. A dragged Vessel lands on any band for free, because an explicit band is honoured without a dive cost (`depths.py:604-606`). Probe: Black Demon X-7 dropped on CRUSH, then surfaced four times, dealt 16 to the enemy Flagship for no Sonar. The engine allows this on the deploy turn; the client lets the human select the Vessel to surface it from the next turn.
6. Doctrines, Crew and Weapons in play are not drawn; the "Doctrine" panel always says "No active Doctrines." (`depths.tsx:914-919`). A deployed Vessel's rules text cannot be read again, because a board tile has no inspect action.
7. Wrong numbers on screen. Band headers say PERISCOPE detection is "+0" (`depths.tsx:69-75`); combat charges 2. The Sonar panel says silent Vessels are "untargetable until pinged" (`:837-839`); any Vessel can be attacked, and detection only gates interception. Charge pills show "/ 10" because `tc_max` is never set (`session.py:511-512`).
8. The ABYS placeholder texts would show on 85 cards if ABYS decks were offered.

**Rules page, wiki, introduction.** A 213-word rules sheet opens from the lab `?` panel (`frontend/src/data/rulesSheets/depths.md`, `src/components/lab/RulesSheet.tsx:31,43`), with the two false claims noted in section 5. `docs/games/depths.md` is a design note, not a manual. There is no wiki, no card list, no glossary of the five keywords, and no introduction.

## 7. Units of work

Smallest first. Each ends in a check a single agent can run.

1. **Fix the bot's imports and delete the fallbacks.** Import from `depths.py` / `depths_combat.py` directly; delete the fallback blocks in the adapter, combat and turn modules and the `depths_turn.py` introspection helpers. Proof: a test that `depths_adapter.DepthBand is depths.DepthBand` and that a medium LayMine meant for MID lands at MID; the depths test files pass. Depends on nothing.
2. **One detection table, no oxygen, a real fleet-wipe rule.** Keep combat's table (or settle PERISCOPE at 1 everywhere, client included); delete oxygen; exclude the Flagship from `count_vessels` or delete the rule. Proof: unit tests per rule. Depends on nothing.
3. **One charge-gain path.** A single `gain_charges(state, player, tc, sc)` used by every card; remove the direct pool writes in ABYS and Silent Hunter. Proof: a parametrized test over every card whose text says "gain", asserting the pool change (Resupply Run, Type-VII Veteran, Triton-Class, Pressure Probe, Battery Reroute, Air Group Doctrine, Quiet Reload, Bathymetry Intern, and the rest). Depends on nothing.
4. **Activated abilities work.** `activate_ability` accepts `ActivatedAbility` (cost, effect, once-per-turn, targets) and the dict shape, or SUBS moves to one shape. Weapon charges live on the object, not the card definition. Proof: Battery Reroute moves 6T/5S to 4T/6S; Salvage Diver dives; Forward Torpedo Tube deals 1 and sinks after 3 uses. Depends on 3.
5. **Attack triggers see the whole attack.** Declare all attackers, then emit the attack events, so Wolfpack N counts every attacker. Proof: three Pack Runners all get +1; Pack Leader declared first still triggers. Depends on nothing.
6. **Fix or reprint dead cards.** Iron Discipline (check before marking detected), Echo Repeater, X-cost cards (drop X or add an X choice), Leviathan Wake, Apex Sounding, Magma Intake, Sonar Jammer's text, `bottom_crawler` (give it a rule or remove it). Decide the surface loops: Black Demon X-7's trigger on dive only, Crush-Depth Doctrine once per Vessel per turn, or keep them priced as the deck's win condition. Proof: `/test-interceptors`-style test per card asserting the text's event fires. Depends on 3, 4.
7. **Scan means something.** Detection made outside combat lasts through the opponent's next turn; otherwise delete Scan from the rules and reprint the riders. Proof: a scanned Vessel can be intercepted on its controller's next attack. Depends on nothing.
8. **Regenerate ABYS card text.** Render text from each spec tuple (keywords plus mechanic plus numbers). Proof: a test that every card's text names every keyword it has and every setup mechanic it carries. Depends on 6.
9. **A human can fight.** ENGAGEMENT asks the human handler for attackers (with firing band), detections and interceptors; the server sets `depths_combat_context` (phase, attackers, legal interceptors, costs); the turn manager handles the three combat actions. Proof: an in-process test like `probe_human.py` where the human attack lands and a bot attack prompts the human to detect and block; plus the same through `GameSession.handle_action`. Depends on 1.
10. **The client plays every card type and shows real costs and refusals.** Send `depths_cost` and per-card legal actions; route Vessel / Mine / Action / Doctrine / Crew / Weapon to the right action with a host or target pick; charge for deploy depth or drop the free band choice; return the engine's refusal message; draw Doctrines and attachments. Proof: a session test playing one card of each type, and a vitest that the hand shows the real cost and a refused play shows its reason. Depends on 9.
11. **A turn log that says what happened.** Build log lines from the event stream for both seats: deploy, dive or surface, attack with damage dealt, sink, detect, intercept, mine. Short lines, icons where possible. Proof: after a bot turn the log holds its deploys and attacks with numbers. Depends on 9.
12. **Less text on screen.** The hand card shows name, cost icons, `power/hull` and keyword icons; rules text opens on click for hand and board cards; flavor opens on right-click (add a flavor slot even though cards have none today); cut the standing advice sentences. Proof: a vitest word budget per hand card and for the chrome. Depends on 10.
13. **Delete stale documents and duplicates.** The Pipeline Summary, strategy-doc iteration logs, deck plans, the broken ultra prompt links, `depths_demo.py`, `SUBS_wolfpack_lean`, the duplicate action converters. Proof: grep shows no callers; depths tests pass. Depends on 1.
14. **Wiki and a two-screen introduction.** Generated from engine constants and card data: rules, the five keywords, every card with cost, stats and true text, deck lists. Screen one: the goal, charges, the depth ladder. Screen two: attack, detect, intercept. Proof: a test that every number in the wiki equals the engine constant it names, and that each keyword's sentence has a rules test. Depends on 2-8.
15. **A forward model and one legal-actions function.** A slim pure-Python model of combat (with firing-band choice), detection, interception and charges, plus one complete legal-actions function used by the bot and the client. Proof: a differential test over a few hundred self-play positions where the model's combat result equals `resolve_combat`'s. Depends on 3-5, 9.
16. **The new bot.** An own-turn planner with exact defender best reply and a static evaluation, plus scripted lines (fire from the target's band, dive when Sonar is idle, kill on sight with damage allocation, Wolfpack order, the surface loops if they stay). Easy = the same planner with noise. Proof: at least 70% against the current medium bot over 200 games per pairing of the four human decks, and p95 decision time under 50 ms. Depends on 15.
17. **Pinnacle decks.** Rebuild the four human decks for two-pool curves under the new bot and offer `DEPTHS_research_midrange` and the working ABYS decks. Proof: a round robin under the new bot with every deck between 40% and 60%. Depends on 8, 16.
