# SCP: Secure / Contain / Subvert — reader's note (2026-12-12)

Method: read the engine, cards, bot, server, client, tests and documents on branch `hd-bots`; ran five
small probes (two seeded headless games each at most, one micro-scenario). Probe scripts and notes are
outside the repo, in the session scratch folder `hd/scp/`. Paths below are relative to the repo root.
Timings come from a shared, heavily loaded machine; read them as upper bounds.

## 1. The game in ten lines

1. Two asymmetric seats on the Netrunner model: the **Foundation** (seat 0, moves first) and the **Chaos Insurgency** (`src/engine/scp.py`, `src/engine/scp_turn.py`).
2. A turn: AP resets to 4, the active player's assets pay out, they draw 1, spend 4 AP, then discard **at random** down to 5 cards (6 with Site-19 Command), then the win check runs (`scp_turn.py:33-97`, `scp.py:1082-1093`).
3. Verbs, 1 AP each: Gain +2 credits, Draw 1, Play a card (plus its credit cost), Activate an installed card. The Foundation also has Advance (+1 credit) and Contain. The Insurgency also has Infiltrate (a "run") on a cell or on HQ, Research or Archives (`scp.py:475-618, 624-674, 768-825`).
4. The Foundation installs anomalies face-down in cells and advances them where both players can see. It locks an anomaly at its threshold and scores its Value: Safe 3/1, Euclid 4/2, Keter 5/3. Traps look the same, score 0 and punish the runner who accesses them. Layers (barrier, sentry, sensor) cost 0 to install face-down. The Foundation pays their rez cost only when a run meets them.
5. The Insurgency installs breakers face-up. A run meets each layer in install order. It passes unrezzed layers. It breaks a rezzed layer by paying (strength − power) × boost Cells, or the layer fires: a barrier ends the run, a sentry trashes the oldest breaker (or deals 1 damage), a sensor exposes. If the run gets through, it frees the anomaly: Liberation += Value and Total Breach += Value (5 for Worldspine Wurm and Keter Horror). Central runs: HQ trashes a random Foundation hand card, Research mills 2, Archives draws 1 (`scp.py:688-914`).
6. Win conditions. The Foundation wins at Containment 6, or by **burnout**: damage beyond an empty Insurgency hand. The Insurgency wins at Liberation 7, Total Breach 24, or **collapse**: the Foundation's points plus the Value left in its hand, deck and cells drop below 6 while the Insurgency holds 2 or more cards. One arbiter decides all of these: `check_scp_win` (`scp.py:955-985`).
7. Its own mechanic: hidden cards advanced in public, and a reactive rez/break exchange during each run. Exposure (tags) only ever rises; no card or rule removes it.
8. Pool: 54 card definitions. The Foundation has 34 (12 anomalies including 3 traps, 9 layers, 4 assets, 7 operations, 2 identities). The Insurgency has 20 (6 breakers, 3 tools, 8 events, 3 identities). There are 10 fixed decks of 40 cards plus an identity: 6 Foundation and 4 Insurgency (`src/cards/scp/decks.py:286-312`).
9. State: **finished as a headless engine.** Bot-vs-bot games end in 17–21 half-turns in the probes, and 82 test functions cover the verbs, cards, fog and self-play. **Partly broken for a human.** The client seats the human only as the Foundation. That player cannot choose where a card goes, cannot activate assets, cannot decide rezzes, never sees what the bot did, and gets no word when a move is refused (§6).
10. There is no wiki and no introduction. The `?` rules sheet describes the retired symmetric SCP game (`frontend/src/data/rulesSheets/scp.md`).

## 2. How it is played well

No strategy document exists for this game. `prompts/ultra_ai/scp.md` and `docs/decks/*_plan.md` describe the retired game (Secrecy, Archives, mandates), and nothing in them transfers. The only strategy evidence for the current game is the owner's notes from five fog-honest LLM-pilot games on 2026-06-08. Those notes are not in the repo; their findings are folded in below. Everything else is derived from the rules as coded.

### 2.1 The arithmetic that decides games

- **Fast advance.** Locking an installed anomaly takes (threshold − heat) advances plus 1 contain, all in one turn of 4 AP. So an anomaly at heat ≥ threshold − 3 can be locked next turn: Safe from heat 0, Euclid from heat 1, Keter from heat 2. That lock costs 3 Funding. Nothing can be locked from hand in one turn, because install, advances and contain add up to at least 5 AP. **Each real anomaly therefore sits exposed for at least one Insurgency turn,** and the whole game is about that one turn.
- **Containment Recovery is the one exception.** It puts a discarded anomaly back at threshold − 1 (`scp.py:412-440`, `foundation.py:144-152`). Recovery, then advance, then contain costs 3 AP and 4 Funding and leaves nothing exposed. It needs a real anomaly in the discard, so frees and mills feed it.
- **Wall math is public.** The rig, the Insurgency's Cells and every rezzed layer are face-up. Only barriers stop a run. A barrier stack holds when the Insurgency cannot pay its total break cost from its Cells plus what it can still gain this turn: +2 per spare AP, or +3 with Black Budget installed. Break costs by breaker: Master Infiltrator (power 3, boost 1) pays 1 for Blast Door and 3 for Reinforced Bulkhead. Field Infiltrator (power 2) pays 2 and 4. With no barrier breaker in the rig, any rezzed barrier ends the run, so Containment Field at rez 2 is enough.
- **Rez money.** A layer is worth nothing unless the Foundation can pay its rez cost during the Insurgency's turn. Example: Reinforced Bulkhead needs 6 Funding left over at the end of the Foundation's turn. A rezzed layer stays rezzed and face-up, so a rez is paid once and taxes every later run.
- **Burnout.** Damage discards at random, and damage beyond the hand size burns the Insurgency out. Exposure never decays. Mobile Task Force costs 1 AP and 1 Funding per activation and has **no per-turn limit** (`scp.py:591-618`). Enhanced Interrogation deals damage equal to exposure, +1 under Overseer Council. Verified in a micro-scenario: activate Mobile Task Force 3 times on turn A and 2 more times on turn B (exposure 5). On turn C, Interrogation deals 6 into a full 5-card hand: burnout, game over. That takes about 8 Funding over three Foundation turns, and the Insurgency's only interaction is an HQ run that might trash the Interrogation.
- **Collapse.** "Reachable" Containment counts hand, deck and uncontained cells, but not the discard (`scp.py:936-952`). A Research run mills 2, or 3 with Black Lodge, for 1 AP. HQ removes a hand card. Every free removes its Value. Foundation decks carry 19–24 points of anomaly Value (`decks.py`). Locking an anomaly moves Value into points and leaves reachable unchanged, so collapse needs 14–19 Value removed by frees, mills or HQ trashes.
- **Breach.** Under Sarkic Cult, Wetwork is +4, Leak to the Press +3 and Anonymous Tip +2 plus a card. A freed Worldspine Wurm or Keter Horror adds 5. The Containment Breach deck's nine breach events total 27. Containment Sweep (−5) is in every Foundation deck except Sentry Aggro, which has none.
- **Economy cards.** The Gain verb gives +2 for 1 AP. Black Market and Coordinated Strike both net +2 for 1 AP, the same as Gain. Stolen Credentials nets +1, which is worse. Safehouse and Site Director cost 1 AP and 1 credit to draw a card that the Draw verb gives for 1 AP. Only Black Budget (+3 per AP) and the Foundation's drip assets beat the verbs. Those five cards fill 51 of the 400 deck slots: 10–12 of every Insurgency deck's 40, and 0–2 of each Foundation deck's. Each copy does nothing a verb doesn't, except pad the hand against damage.

### 2.2 Foundation: the strong lines

1. **Stage one anomaly per turn and lock it the next.** End each turn with one real anomaly at heat threshold − 3 behind a barrier the current rig cannot afford, and keep at least the rez costs of that stack plus 3 Funding. Next turn, advance three times and contain. Never leave an anomaly at lockable heat through a second Insurgency turn.
2. **Reuse walls.** Cells keep their layers after a contain or a free (`scp.py:662-665, 904`). Install new anomalies into empty walled cells, not new ones.
3. **Rez to stop the run, early when it pays.** Rez a barrier when the runner cannot pay for the stack. Rez early when the layer will tax several later runs. Let sentries and sensors pass unless their subroutine matters: Kill-on-Sight's 2 damage under Overseer, or exposure in a burnout deck.
4. **Hold Containment Recovery** until the discard has a Keter or Euclid, then score it the same turn. Against a deck that strips HQ, play it the turn it is drawn.
5. **Overseer decks with Mobile Task Force race burnout, not Containment.** Install Task Force, push exposure to 5 (Overseer) or 6, then fire Enhanced Interrogation. Black-File Bait, Sentry Aggro and Black-Site Interrogation all carry both cards.
6. **Hold Containment Sweep** until Total Breach plus the Insurgency's next-turn potential reaches 24.
7. **Wall the centrals that matter.** Wall HQ against hand-lock decks (Discordwell's Gambit, Black Queen Cell) and Research against Black Lodge. One barrier is enough while the rig has no barrier breaker.
8. **Bluff only with a deck that has traps.** Only Black-File Bait (4 traps) and Black-Site Interrogation (5) run them, both under Overseer Council. Advance a Honeypot Cell to heat 1–2 so it reads as a staged Euclid or Keter.

### 2.3 Insurgency: the strong lines

1. **Hit every staged anomaly this turn.** That means a Safe at heat 0, a Euclid at heat 1 or a Keter at heat 2. Take the highest Value you can afford to break into. Waiting for heat 3 lets Safes and Euclids lock.
2. **Install a barrier breaker first** (Master Infiltrator). Add Veteran Saboteur against Kill-on-Sight and MTF Response Team. Add a sensor breaker only against Overseer Council; elsewhere exposure feeds only Redaction Order. Install a cheap breaker first as a decoy, because neutralize trashes the oldest one (`scp.py:745-751`).
3. **Read traps from the identity.** Site-19 Command decks (Site-19 Containment, Reliquary Recontainment) carry no traps, so every face-down anomaly is real. Against Overseer Council, a naked, unadvanced cell is the likeliest trap. Honeypot Cell (threshold 4) is dressed as a Euclid.
4. **Lock the hand, then mill.** Against Dr. Light's Special or Recontainment, run HQ every turn it is unwalled. That strips Containment Recovery and the economy cards. Mill only after the hand is locked, because milling a Recovery deck stocks its discard. The 2026-06-08 pilot games ended in collapse on turns 10–14 every time with this line.
5. **Against Overseer Council, the clock is exposure.** Break sensors (Ghost, Ghost in the Machine), keep the hand full, strip HQ for Interrogations, and race.
6. **Never bank Cells without a target.** Credits beyond the break cost of the next run are idle.

### 2.4 What each deck is trying to do

| Deck (identity) | Plan | Key cards |
|---|---|---|
| Site-19 Containment (Site-19 Command) | glacier: tall barriers, lock 6 | Blast Door ×4, Bulkhead ×2, Containment Budget ×3, Sweep ×2 |
| Black-File Bait (Overseer) | traps + sentries + tag-and-burn | 4 traps, Kill-on-Sight ×2, Redaction ×2, Interrogation ×2 |
| Reliquary Recontainment (Site-19 Command) | grind: re-secure everything lost | Recovery ×4, Bulkhead ×3, Site Director ×2 |
| Sentry Aggro (Overseer) | cheap fast anomalies, burn; no Sweep | Safe/Euclid ×14, Task Force ×2, Interrogation ×2, Amnestics ×2 |
| Dr. Light's Special (Overseer) | speed + every answer | Recovery ×3, Sweep ×2, Interrogation ×2 |
| Black-Site Interrogation (Overseer) | burnout; anomalies are a collapse buffer | Task Force ×3, Interrogation ×3, Amnestics ×3, 5 traps |
| Black Queen Cell (Black Queen Cell) | steal: +1 Liberation per free | 14 breakers, Sabotage ×2, Data Heist ×3 |
| Containment Breach (Sarkic Cult) | breach rush to 24 | Wetwork ×3, Leak ×3, Tip ×3 |
| Black Lodge Cell (Black Lodge Cell) | mill to collapse (+1 per mill) | Sabotage ×3, Data Heist ×3 |
| Discordwell's Gambit (Black Queen Cell) | deep breakers + mill; no breach events | Veteran Saboteur ×4, Ghost ×4, Sabotage ×4 |

### 2.5 Common mistakes (seen in the bot's play or allowed by the rules)

- Foundation: installs an anomaly naked or into a new cell; ends a turn below the rez cost of its walls; advances one token at a time over several turns; plays Sweep at low Breach; fires Interrogation at exposure 0–1; leaves HQ and Research open against hand-lock and mill.
- Insurgency: banks Cells with no target; waits for heat 3; runs blind into trap decks; pays to break sensors against decks without Interrogation; mills a Recovery deck whose hand is still free; lets exposure reach 5 against Overseer Council.

### 2.6 Where the documents disagree with the code

- `docs/design/scp_rules.md` §8 example cards differ from the code. Reality Bender: "layers +1 strength" in the doc, "draw on contain" in the code. Worldspine Wurm: breach +2 vs +5. Memetic Archive: "reveal hand" vs expose. Emergency Lockdown: "+2 this run" vs a permanent +1 to all layers. Skeleton Key, Field Medic, Mole, EMP Charge, Forged Credentials and Smash & Grab do not exist. §11.2 ("the existing scp.py is untouched") and the §12 gates (`/test-interceptors`, `/card-fire-debug`) no longer apply.
- `decks.py:1-19` says "2 archetypes per faction"; there are 6 and 4. `tests/test_scp_balance.py:15` says "4 pairings → 48 games"; it is 24 pairings and 288 games. The deck picker in `frontend/src/pages/Home.tsx:840-843` lists 4 decks and `components/lab/engineMeta.ts:152` says "4 decks"; there are 10.
- `prompts/ultra_ai/scp.md` and `scp_codex_player.md` describe the retired game in full.

## 3. The bot today

### 3.1 How it picks an action

`SCPAIAdapter.take_turn` (`src/ai/scp_adapter.py:145-160`) loops while AP remains. Each pass calls one chooser, which returns the first rule that fires and runs the engine verb directly. It has no lookahead, no scoring and no search.

- **Foundation, `_foundation_action` (`:163-284`), first match wins:**
  1. contain a real anomaly at threshold;
  2. Gain if Funding < 2;
  3. if no real anomaly is advancing, install the cheapest real anomaly **into a new cell** (`:195`);
  4. medium/hard: put the strongest layer in hand onto an advancing cell that has none;
  5. install the cheapest asset while it has fewer than 2;
  5b. once the Insurgency has a rig, install a trap and advance it to heat 3;
  6. advance the most-advanced real anomaly;
  7. play an operation chosen by `_pick_foundation_operation` (`:286-346`);
  8. activate an asset (`:348-366`);
  8b. hard only: put a second layer on a hot cell;
  9. Draw if the hand is under 3, otherwise Gain.
- **Insurgency, `_insurgency_action` (`:369-496`):**
  1. run any cell with no layers;
  2. install a breaker while the rig has fewer than 3 or covers fewer than 2 types;
  3. if Cells < 4, use an econ tool or install the cheapest tool;
  4. not easy: run a cell at heat ≥ 3 (≥ 2 on hard) if Cells ≥ 2 × layer count;
  5. play a breach event once Total Breach ≥ 2 (≥ 0 on hard);
  6. play the cheapest event;
  6b. when walled, run Archives (hand < 3) or HQ (Foundation hand ≥ 3) if unwalled;
  7. Draw if the hand is under 3, otherwise Gain.
- **Reactive policies.** These are passed into `infiltrate`. `foundation_rez_policy` (`:73-108`) rezzes a barrier the runner cannot break, or any barrier in a stack of 2 or more. It rezzes a sentry if the runner cannot break it or has a breaker, and a sensor if the runner cannot break it or is already exposed. `insurgency_break_policy` (`:111-136`) always breaks barriers and eats cheap sentries and sensors. The engine defaults are greedy (`scp.py:790-791`).

### 3.2 Decisions it gets wrong

1. **It installs every anomaly into a fresh, naked cell.** `scp.play_card(game, pid, card.id)` passes no cell (`scp_adapter.py:195`), so `_install_anomaly` makes a new cell (`scp.py:548-550`). Walls left on emptied cells are never reused. Probe (Recontainment vs Black Lodge, seed 3): on turns 7 and 9 it put Anomalous Specimen and Worldspine Wurm into new naked cells 3 and 4, while cells 1 (Reinforced Bulkhead) and 2 (MTF Response Team) stood empty. Both were freed the next turn.
2. **It keeps no money for rezzes.** Its only floor is Funding ≥ 2 (`:183`). In the same game a Keter Horror at heat 3 behind a Reinforced Bulkhead (rez 6) was freed on turn 4 because the Foundation had 3 Funding. The layer was never rezzed. It also installs barriers it cannot rez, choosing the max-strength layer in hand regardless of rez cost (`:204`).
3. **It never stages for a fast advance.** Advancing is step 6, interleaved with installs and econ, and it installs a new anomaly with a spare last AP (`:192-197`), leaving it at heat 0 and naked (turns 3 and 7 in the traces).
4. **It plays operations for no reason.** The fallback is `return find("amnestics") or ops[0]` (`:346`). Dr. Light vs Gambit, seed 7: on turn 13 it played two Containment Sweeps at Total Breach 3 (4 Funding and 2 AP for nothing). On turn 15 it played Enhanced Interrogation at exposure 0, for 1 damage.
5. **It caps Mobile Task Force at exposure < 2** (`:364`) and fires Interrogation at exposure ≥ 2 (`:329`). It never plays the three-turn burnout line in §2.1.
6. **The Insurgency's strike rule ignores the lock math.** `strike_at = 3` (2 on hard) and `Cells ≥ 2 × layers` (`:440-443`) take no account of thresholds or of the break cost of rezzed layers. In the seed-7 game the Gambit, needing 2 more Liberation, spent turns 12, 14 and 18 on four Gains each. Gain took 24 of its 40 actions (60%), while the Foundation staged Sentient Lockbox at heat 2 behind one Blast Door and locked it.
7. **It never locks the hand or runs Research.** Research is skipped on purpose (`:469-471`), so Black Lodge never uses its best mill. HQ runs need Foundation hand ≥ 3 and a staged target (`:477-488`). The pilot games show that the hand-lock line beats the containment Foundations.
8. **It runs every naked cell without reading the identity** (`:404-408`). It runs into trap decks as freely as into Site-19 decks, which carry no traps.
9. **The rez policy judges one encounter.** It counts barriers rather than summing break cost against Cells (`:92-99`) and gives no weight to a rezzed layer staying up. It also decides for a human Foundation: the bot passes it into its own runs (`:386`).
10. **Choices the engine makes for both sides.** End-of-turn discard is random (`scp.py:1082-1093`), neutralize always hits the oldest breaker, and card roles are matched by text substrings ("breach", "draw", "expose", "gain"+"cell": `:358-365, 450, 504`).

### 3.3 Strength, measurement, speed

- **Evidence.** The deck win rates in `decks.py` comments and `scp_rules.md` §10 are medium-vs-medium self-play: Dr. Light 56.5% over 720 games, Gambit 57.6% over 750, Black-Site ~47%. They measure decks under this bot, not the bot. The only test of skill is the owner's five LLM-pilot games: "the heuristic's ~56% Gambit number hides a near-deterministic skilled matchup because the heuristic never hand-locks." The two traced probe games above show the blind spots in §3.2.
- **Measurement.** `tests/test_scp_balance.py` keeps the Foundation between 35% and 65% over 288 seeded games. `tests/test_scp_selfplay.py` checks that every verb fires and no game stalls. `tests/test_scp.py:255-539` unit-tests the policies and the difficulty ladder. Nothing measures the bot against a stronger reference or against fixed positions with known right moves.
- **Speed (measured).** A whole AI turn took 0.23 ms on average and 0.38 ms at most, over 38 turns in 2 games.
- **LLM parts.** None in play. Choosing "Ultra" for SCP spawns an external Claude or Codex CLI (`src/server/routes/match.py:796-805`) briefed with `prompts/ultra_ai/scp.md`, which describes the retired game. The SCP mode then maps ultra to the heuristic "hard" and seats it (`src/server/modes/scp.py:74-87`), so the LLM process does nothing useful.

## 4. A bot for this game

**Information.** The Foundation sees everything except the Insurgency's hand and both deck orders. The Insurgency does not see face-down anomalies (trap or real, which class), unrezzed layers, Foundation assets or the Foundation's hand. Both see the counters, the heat, the layer counts, rezzed layers, the rig, both identities and the hand, deck and discard counts. Random events: draws, damage discards, HQ trashes, end-of-turn discards.

**Width and depth.** Measured at 6 mid-game positions: 2–14 legal single actions per AP, counting placement targets. A turn is 4 AP, so at most about 10^4 orderings, far fewer after merging duplicate orders, and a game runs 17–21 half-turns. There are two reactive decisions inside each run: the Foundation's rez of each layer and the Insurgency's break of each layer.

**Design that fits.**
- **Foundation: a turn planner.** Enumerate macro-plans for its own turn: stage anomaly X in cell Y at heat h, fast-advance and lock, wall a cell or central, economy, the Task Force burnout line. Score each end state against the Insurgency's best reply, which is a small, exact calculation because the rig, Cells and rezzed layers are public. Sample only the unknown events in the Insurgency's hand. This is a depth-2 (my turn, its reply) expectimax over macro-actions.
- **Insurgency: determinized (PIMC) planning.** Keep a belief over the Foundation's deck from its identity: Site-19 Command means one of 2 lists, Overseer Council one of 4. Narrow it by observed cards (rezzed layers, contained or freed anomalies, sprung traps). Sample face-down identities, plan the turn against each sample with the Foundation's rez policy as the reply model, and re-plan after every run, since a run reveals information.
- **Evaluation: race clocks.** Turns to Containment 6 (staged and lockable value, Funding), turns to Liberation 7 (exposed value you can afford to break), breach margin, collapse margin (reachable − 6), burnout margin (hand − next-turn lethal damage), and Funding against rez needs. Tune the weights by self-play against the current bot.
- **Reactive decisions** take exact arithmetic: a rez holds if the sum of break costs exceeds the runner's Cells. Scripted rules cover discards and decoy order.

**What the engine gives a bot (measured).** The verbs are plain functions on `(game, pid, …)` returning `(ok, msg, events)`. They make a usable forward model: Gain takes 1.7 µs and an HQ run 107 µs, most of it event emission. `copy.deepcopy(game)` produces an independent copy (verified) but costs 5.6–8.7 ms at 82 objects. A compact snapshot of `scp_state`, the object states and the zone lists takes 61 µs; no restore exists. The reactive policies plug into `infiltrate` as callbacks, which suits search.

**What it lacks.**
- There is no legal-actions function. Legality is found only by trying a verb, for the server (`scp_turn.py:117-146`) and the AI alike.
- There is no cheap clone or undo.
- Randomness uses the global `random` module in `deal_damage`, the HQ trash and `discard_to_max`, so determinization needs an RNG on the game state.
- The turn driver is async and bundles the draw, the AI call, the discard and the win check.
- Discard and neutralize targets are not decisions.

**Where a cheap model might help.** SCP has no mulligan. Deck choice is the human's. Every card is a small coded closure the engine can simulate, so no card is "unscripted". Deck inference is exact Bayes over 10 known lists. Templates can narrate the bot's moves from events. **No step needs Haiku during play.** One offline use could earn its keep: an LLM sparring partner that searches for lines the heuristic misses (as the 2026-06-08 pilots found the hand-lock). It would run once, and its positions would be cached as regression tests for the search bot. If an "Ultra" tier is wanted, give the search a bigger budget instead.

## 5. Code to tear out

| Path | Why | Proof it is safe |
|---|---|---|
| `scripts/play/diagnose_card_fire.py` SCP path (`_run_scp_diagnostic_game` `:537+`, `diagnose_scp`, `--engine scp`) and `tests/test_card_fire_debug.py` Tests 4–6 | Imports `src.engine.scp_abilities` and `SCP_STARTER_DECKS` from the retired engine | Both imports fail (probe: `ModuleNotFoundError`, `ImportError`); `src/engine/scp_abilities.py` does not exist |
| `scripts/play/scp_archetype_winreasons.py` | Imports `run_one_game` (absent) and names retired decks | Import fails (probe); no callers |
| `scripts/audit_scp_orphan_triggers.py` | Scans for the literal `scp_on_`; current cards pass `on_contain=` etc., so it finds nothing; its gate `tests/test_scp_orphan_triggers.py` does not exist | grep: no `scp_on_` in `src/cards/scp/`; no callers |
| `scripts/play/scp_breach_probe.py` | One-off probe of catastrophe values 14/16; the constant is 24 | Referenced only in `scp_rules.md` §10 |
| `src/engine/scp.py` `rec` (`:120`), `add_liberation` (`:340`), `add_containment` (`:345`); inline `BREACH_FREE_MULTIPLIER` (`:63`) | No callers; the multiplier is 1.0 and read only by the probe above | grep shows no callers outside their definitions |
| `src/server/modes/scp.py` `get_human_action` (`:129-161`); `src/engine/scp_turn.py` `human_action_handler`, `_run_human_turn` (`:22, 80-81, 99-115`); the scp row in `tests/test_mode_adapter_dead_llm.py:104` | SCP drives the human seat transactionally; nothing assigns `human_action_handler` for SCP | grep: no `human_action_handler =` in `modes/scp.py`; other modes wire theirs |
| `prompts/ultra_ai/scp.md`, `prompts/ultra_ai/scp_codex_player.md`; the ultra spawn for scp | Retired-game briefs; the spawned agent cannot act | Read: SCP_OPEN_DOSSIER, Secrecy and Archives appear nowhere in the current engine |
| `docs/decks/{veil_control,antimemetic_cold_war,goi_frontline,secure_contain_research}_plan.md`, `docs/sets/foundations_beyond.md`, `foundations_beyond_art_prompts.txt`, `foundations_beyond_dread_tone_report.md` | Retired decks and set; `src/cards/scp/foundations_beyond/` is gone | `ls` and grep |
| `src/server/models.py:192-193, 195-201` (all SCP action fields except `anomaly_id`), `:331-353` (CardData `scp_*`), `:576-584` (GameState `scp_sites`…`scp_assignment_slots`); mirrors in `frontend/src/types/game.ts:189-215, 465-473, 484-501, 564-574` (keep `anomaly_id`) | Retired-engine fields | grep: no reader besides the declarations (no `request.<field>` reads); prove with the server tests and `tsc` |
| `frontend/public/scp_art_manifest.json` (12,853 lines, 802 retired cards) | No reader | grep `scp_art_manifest`: no hits in `src`, `frontend/src` or `scripts` |
| `frontend/public/scp-art/**` (1,100 PNGs in LFS) | Art for retired sets; 1 of 54 current cards (Emergency Lockdown) has a file at the path the registry builds (`game_registry.py:276-282`) | Probe slug match. **Deleting art deletes data: owner's call.** Re-skin first if wanted (`scp_rules.md` §8 planned reuse) |
| `tests/test_scp_selfplay.py::test_report_win_split` | Prints; its one assert repeats `test_all_games_terminate_with_a_winner` | Read |
| Duplicates to merge | Turn start in `modes/scp.py:253-271` repeats `scp_turn.py:43-66` without the TURN_START/PHASE_START events. Turn end in `modes/scp.py:181-183` repeats `scp_turn.py:84-86`. The win reason is re-derived in `session.py:2556-2571`, though `SCP_WIN` carries it. Random discard appears three times (`scp.py:720-728, 759-764, 866-872`). Exposure has two paths (`scp.py:380-388` vs `:756-758`). `SCPBoard.tsx` copies `SCPGameView.tsx`'s cell, seat and bar code with drifted labels | Read |
| Text-matched card roles in the bot (`scp_adapter.py:296-346, 358-365, 450, 504`) | Breaks on any rename | Replace with card attributes |

Stale text to fix rather than delete: `scp_rules.md` §8, §11.2 and §12; the `decks.py` docstring; the `test_scp_balance.py:15` comment; the `scp.py:13` reference to `scp_anomalies`; the `foundation.py:10` claim that art is "wired in Phase 5"; `engineMeta.ts:152`.

## 6. What a player meets

**Entry.** The Draft door (`Home.tsx:832-845`) seats the human as the Foundation: the human is always seat 0 (`match.py:310-311, 678-686`). It offers 4 of the 10 decks. If the player picks an Insurgency deck for themselves, it silently becomes Site-19 (`modes/scp.py:57-61`). The whole Insurgency half of the client (infiltrate, raid HQ, Research or Archives) cannot be reached.

**Text at rest (counted by reading the JSX for a mid-game Foundation view with 3 cells, 4 layers, 2 assets, a 4-card rig and a 5-card hand; not rendered).** About 79 words plus about 22 symbol or number tokens. A hand card face shows its name (2–4 words) and one code: `3/1`, `TRAP 4/0`, `S 5/5`, `B p2+1` or `⌑2` (`SCPGameView.tsx:49-67`). Rules text (8.5 words on average, 29 at most) shows only in the browser's hover tooltip (`title=`, `:58`). The full text is on `/scp-cards`. **No card has flavor text;** `CardDefinition` has no flavor field. Right-click does nothing. The trouble is not volume but meaning: ⌑ ◇ ✋ ⛁ ⊘, "heat", "▮ ICE" and the stat codes are never explained, and one block runs 25 words (the collapse banner, `:265-288`). Guess: rig and asset chips are disabled buttons, and some browsers show no tooltip on those.

**What happened, and whose turn.** The header reads YOUR TURN or OPPONENT'S TURN (`:255`). The bot's whole turn runs inside the End Turn request, so the player only ever sees YOUR TURN. Nothing reports the bot's turn:
- `_run_ai_turn` logs nothing (`modes/scp.py:273-278`);
- only the human's own verbs are logged (`:244, 308-315`);
- `SCPGameView` never renders `game_log` anyway.

Runs, frees, rezzes, HQ trashes of your hand and Research mills of your deck are never shown; the board just changes. Contained anomalies (the score) appear nowhere. The board shows your own layers and anomalies by name only, without strength, rez cost or threshold (`public_board`, `scp.py:1021-1038`).

**Breaks shown from the code:**
1. **No placement.** PLAY sends only the card (`SCPGameView.tsx:234-238`). Anomalies always open a new cell, and layers always go on the last cell (`scp.py:571-572`). HQ, Research and Archives can never be walled.
2. **No Activate.** Nothing dispatches `ACTIVATE` (`useSCPGame.ts:121` defines it). Mobile Task Force and Site Director are dead for a human, and so is Black-Site Interrogation's engine.
3. **No rez choice.** The bot's own `foundation_rez_policy` spends the human's Funding (`scp_adapter.py:386`).
4. **Refused moves are silent.** `useSCPGame` stores the message (`:239`), but the SCP branch of `GameView.tsx:650-652` returns before the only error banner (`:839`). Example: the Contain button shows on every anomaly at any heat (`SCPGameView.tsx:113`), the server refuses an early contain, and the player sees nothing.
5. **Random discard.** End-of-turn discard is random for the human (`modes/scp.py:182`).
6. **Raw win reasons.** The game-over banner prints raw strings such as `foundation_collapse` and `total_breach` (`SCPGameView.tsx:255, 295`).
7. **Wrong rules sheet.** The `?` sheet teaches the retired game (Secrecy, Breach 12, Ethics Debt, Archives).
8. **Ultra spawns an idle LLM** with the wrong brief (§3.3).
9. **`/scp` hangs.** With no match id, `/scp` shows "Connecting…" forever (`App.tsx:93`).
10. **The deckbuilder is a dead end for SCP.** Built decks cannot be played (the server takes registry keys only), the stat tiles read extras the server never computes (`games/scp.tsx:22-37`, always 0), and the registry allows 3 copies (`game_registry.py:134`) while the shipped decks run 4.
11. **No art.** The card viewer requests art that does not exist for 53 of 54 cards. It also renders no images.

**Wiki and introduction.** Neither exists. What does exist:
- the stale `?` sheet;
- `/scp-cards`, a filterable card list with rules text and no glossary;
- the one-line Home blurb (`components/brand/modes.ts:137`);
- `docs/design/scp_rules.md`, a design document, not for players and partly stale (§2.6).

There is no `docs/games/scp.md`, `docs/strategy/scp.md` or rulebook.

## 7. Units of work (smallest first)

Each unit is meant for one agent and a few hours. "Proof" names the check that ends the unit.

1. **Delete dead SCP tooling.** Delete the `diagnose_card_fire` SCP path and its tests, `scp_archetype_winreasons.py`, `audit_scp_orphan_triggers.py`, `scp_breach_probe.py`, `rec`, `add_liberation`, `add_containment` and `BREACH_FREE_MULTIPLIER`. Proof: grep shows no references; `tests/test_scp*.py` and `test_card_fire_debug.py` pass. Depends on nothing.
2. **Delete retired-engine leftovers.** Delete the prompts, the deck and set docs, the art manifest, the dead model and TS fields, the unwired human-turn path and its test row. Stop the ultra spawn for scp. Proof: server tests, `tsc`, and grep. Depends on nothing.
3. **Show what the bot did.** The server logs each bot verb and the structured result of each run: target, each layer met (rezzed, broken or fired), the freed card revealed, the card trashed or milled. The view renders the last turn's log, highlights changed cells, and shows the reason for a refused move. Proof: a server test that one bot turn yields log entries for every action, and a vitest render of the log and the error line. Depends on nothing.
4. **Make the screen read by eye.** Icons with tooltips for Funding, Cells, AP, hand, deck and exposure; a card face of name, type icon and numbers; rules text on hover or press and flavor on right-click (none exists yet); readable win reasons; a score area of contained anomalies; layer type and strength on the board; Contain only when ready. Proof: a word count on a fixed mid-game fixture and vitest. Depends on unit 3.
5. **Rules API.** Add a typed `Action`, `legal_actions(state, pid)`, `apply(game, action)`, a per-game seeded RNG and a compact `clone`. Route the server, the turn manager and the bot through it, and delete the duplicate turn start and end in `modes/scp.py`. Proof: a property test that every listed action applies and every unlisted one is refused across random states; seeded replay determinism; clone-then-apply equals apply. Depends on unit 1.
6. **Placement and Activate in the client.** Choose the cell (new or walled) for an anomaly and the cell or central for a layer; add Activate on assets and tools. Proof: server tests, plus a browser check that a layer lands on HQ and Task Force activates. Depends on unit 5.
7. **Make random choices into decisions.** End-of-turn discard and the neutralize target become choices for the bot and the human. Proof: unit tests. Depends on unit 5.
8. **Let a human Foundation rez.** A pending choice per layer during a bot run. Proof: a server test where declining a rez passes the layer. Depends on units 3 and 5.
9. **Foundation bot v2.** Turn planner, staging for the fast advance, reuse of walled cells, a rez reserve, exact wall math, the Task Force burnout line, Sweep only near 24. Proof: 6–8 fixed positions with known best moves pass, and it beats the current bot by ≥ 15 points over the 24 pairings at fixed seeds (a separate long run). Depends on unit 5.
10. **Insurgency bot v2.** Deck belief from identity and observed cards, determinized turn planning, strikes on lockable heat, hand-lock then mill, Research runs for Black Lodge, trap reading. Proof: the same fixed-position and head-to-head bar, plus finding the hand-lock against Dr. Light from a fixed position. Depends on units 5 and 9 (shared evaluation).
11. **Human Insurgency seat and all 10 decks.** A faction pick on the Draft door, all 10 decks, break choices during a run. Proof: a server test with the human in seat 1, plus a browser check. Depends on units 3, 6 and 8.
12. **Re-measure balance with the v2 bots, then fix the pool.** Candidates: Task Force once per turn; the dominated cards (Safehouse, Site Director, Stolen Credentials, Black Market, Coordinated Strike); the copy limit (3 vs 4). Proof: a tournament band with all five win axes live. Depends on units 9 and 10.
13. **Wiki and two-screen introduction.** Generate the card pages from `ALL_CARDS`, and the mechanics page (turn and AP, install/advance/contain, run/rez/break, the five wins, fog) from engine constants. Intro screen 1 covers the Foundation (stage, defend, lock 6). Screen 2 covers the Insurgency (rig, run, free 7, breach 24, collapse). Replace the `?` sheet. Proof: a test that every number in the wiki equals its engine constant and every card appears. Depends on unit 7 (final rules). The generator can start earlier.
14. **Deckbuilder for SCP.** Either make it produce playable single-faction decks and compute its stat tiles, or remove SCP from the deckbuilder. Proof: a built deck starts a match. Depends on unit 11.
