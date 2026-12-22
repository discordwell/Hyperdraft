# Clankers: seat note

Reader: the clankers seat, 2026-12-12, worktree `hd-bots` at `c86569bdf`.
Method: read the engine, cards, bot, server mode, client, tests, scripts and documents; played four headless games and ran one copy/timing probe. The probe scripts are in the run's scratch folder (`scratchpad/hd/clankers/probe.py`, `copyprobe.py`, `kinds.py`, `words.py`). They change no repo file.

Probe games, all hard vs hard. Three used the tournament driver (no `Game`, no pipeline): FORGE v MIRTH seed 101, ETHOS v BULWARK seed 7, BULWARK v FORGE seed 13. One used a `Game(mode="clankers")` wrapper set up the way the server sets it up: FORGE v MIRTH seed 101.

## 1. The game in ten lines

1. Two players alternate turns. A turn runs Boot, Allocate, Assemble, Combat, Reassemble and Cleanup (`src/engine/clankers_turn.py:576-635`). Player 1 skips combat on turn 1.
2. You win when the opposing Core's Workshop Integrity reaches 0. Starting HP depends on the code path. The bot harness uses 30 (`clankers_turn.py:370`). The server uses the Core's printed 22-27, because it calls `setup_clankers_player` (`clankers.py:327-330`) without `tm.setup_game` (`src/server/modes/clankers.py:83-85`).
3. Compute is 3 plus a global turn counter, capped at 10. The counter rises every half-turn (`clankers_turn.py:807-809, 841-849`), so player 1 gets 4/6/8/10 and player 2 gets 5/7/9/10. The hand refills to 7 at every Allocate, and the player may decline.
4. The game's own mechanic: a robot is a chassis plus attached weapons (power) and add-ons (power and integrity), limited by its weapon and add-on slots. A part played with no host is a 1/1 "solo part". When a chassis dies, all its parts go to scrap with it (`clankers.py:872-1015`).
5. Combat: the attacker declares attackers, and the defender gives each attacker at most one blocker. Unblocked power hits the Core. Damage on a chassis never heals on its own (`clankers_combat.py:631-875`). There is no summoning sickness: `_validate_attacker` checks only controller, zone and untapped (`clankers_combat.py:322-350`). Attackers tap (`:676-677`) and stay tapped until their owner's next Boot, so a unit that attacked cannot block on the opponent's turn.
6. The deathclock starts once either library has 5 or fewer cards. From then on both Cores take 2, 4, 8, ... damage at each Allocate (`clankers.py:775-848`). No probe game reached it.
7. Cards: the CLAN set has 151 cards: 40 chassis, 40 weapons, 35 add-ons, 17 transients, 13 structures and 6 Cores. There are four 60-card starter decks, each with a Core: `CLAN_forge`, `CLAN_ethos`, `CLAN_mirth` and `CLAN_bulwark` (`src/cards/clankers/CLAN/decks.py:447-452`). Two Cores, SUBROUTINE-α and Affection.exe, are in no deck.
8. Bots: games run and end. The four probe games lasted 5, 7, 8 and 9 half-turns. Of 42 attackers, none was blocked, and no robot ever fought another robot.
9. Cards in play: a large share of printed abilities never fire. The engine passes only seven kinds of event to card code, through its private dispatcher (`clankers.py:213-255`). It never passes plays (ETB), attack or block declarations, combat damage, turn start or end, or any event a card returns, such as DRAW or DAMAGE (`clankers_turn.py:1147-1148`). A source scan finds about 70 of the 240 deck cards (29%) with an ability keyed to such an event. That count is an estimate. The probe confirmed the ETB, attack-declare and returned-draw cases.
10. Status: playable bot against bot, broken for a person, and the balance data is invalid. A person cannot attach a part, activate an ability, pick a target, block, attack with more than one chassis per turn, or see a game-over screen (§6).

## 2. How it is played well

These are the rules as the code runs them now. The documents describe a different game in places (listed at the end of this section). Four facts shape play:

- Everything has haste, and attacking taps a unit through the opponent's turn. Each attack is a race decision: an attacker is a blocker you will not have.
- Damage stays on chassis. A block costs the blocker for the rest of the game unless Patch is cast on it.
- The hand refills to 7 every turn, so cards are plentiful and compute is the limit. The question each turn is how much power per compute can attack this turn.
- Player 2 has 1 more compute than player 1 on every turn until both reach the cap. Player 1's turn-1 chassis stays untapped, because player 1 cannot attack on turn 1, so it can block on player 2's first turn.

The strongest lines:

1. **Count damage this turn.** A weapon on an untapped chassis is the best rate: Bolt-Driver Mk-II gives +3 for 2, BUZZSAW MK-III +4 for 3, Hum-Lance +3 for 3 on a Synchronize host, and Apex Coilgun +6 for 5 (2 slots). A new chassis adds its power now and a body for blocking. FORGE-Δ cuts the cost of integrity-5+ chassis: Ironclad Foreman 4/5 for 3, Heavy Assembly 5/6 for 4, Apex Hulk 7/7 for 6.
2. **Race or hold.** Compare clocks: your clock is their HP divided by your power per turn, and their clock is the reverse. Race when your clock is no slower than theirs. Otherwise keep back the one unit that blocks and kills their biggest attacker, and attack with the rest.
3. **Block only to kill or to stop lethal.** Marked damage stays. A 2/7 Vault Chassis that blocks a 5-power attacker dies to the next 2-power hit. Chump with solo parts or 1-drops such as Sparkbot 2/1, Linked Crawler 1/2 or Joybuzzer 2/1. Never chump with a loaded chassis, because the cascade scraps its parts too.
4. **Cascade risk decides stacking.** Against BULWARK, whose walls have 1-4 power (Vault Chassis 2/7, Bastion Frame 1/6, Sentinel Crane 3/8), stack everything on one carrier. Against FORGE (5-7 power) and MIRTH with Hum-Lance, spread weapons over two carriers. One block that kills a carrier takes every part on it.
5. **MIRTH:** keep exactly 2 or 3 Synchronize chassis. The lord bonus switches off at 4 or more (`clan_mirth.py`, `_synchronize_lord_active`). Put Hum-Lance and Tinker's Frame only on Synchronize hosts. Self-Mobile weapons need no host: Joybuzzer and Stinger Pack are 2/1 for 1, and Scout Drone is 3/2 for 3, so they are haste damage and chump blockers. Play Affinity Coil and Iron Cluster once 2-3 Synchronize chassis are down, and Swarm Surge or Joybomb before combat.
6. **FORGE:** as player 1 with 4 compute, play Ironclad Foreman (3) on turn 1, then a weapon and a body every turn. Tungsten Walker costs 7, minus 1 for the Core, minus your scrap. Forge Stoke (+2 scrap for 1) is worth casting only to make the Walker cheap. Play Compounding Buttress (+1 power to integrity-5+ chassis) early.
7. **ETHOS today:** the draw engine does nothing. Heuristic Loop, Subroutine Cascade's draw, Decoder Spike, Heuristic Layer, Loop Engine and Recursive Observatory never draw (§5). Play the deck as bodies plus integrity add-ons. Reroute Power (1 compute) aims itself at the opponent's Core for damage equal to the weapons on your first armed chassis. Patch clears a wall's damage, but only when it is given a target.
8. **BULWARK today:** armor never absorbs, so armor add-ons are plain +integrity. Riot Mortar, Burnout Cannon, Containment Whip, Containment Baffle, Burnout Protocol and the BULWARK-9 Core do nothing (§5). The deck wins only by blocking and killing, and the current bot never blocks. It is the weakest deck for mechanical reasons, not design reasons.
9. **Refill and deathclock** do not matter at current game lengths: 5-9 half-turns, against a 60-card library that lasts about 12 of your own turns. Always take the refill.
10. **Common mistakes,** all of which the current bot makes: attacking with everything into a faster clock, never blocking, ignoring damage already marked, stacking every weapon on one carrier against a deck that can kill it, and casting targeted transients with no target.

Once §7's engine units make armor, ETB, draw and attack triggers fire, lines 7-9 change. ETHOS draws, BULWARK walls absorb, and games run longer, which brings the deathclock and the refill decision into play. The bot must be built on the corrected engine.

**Where the documents have moved away from the code.** `docs/strategy/clankers.md` says HP is 30 (the server uses 22-27). It gives game length as 8-12 turns (the probe saw 5-9 half-turns). It calls armor stacking "your defense" (armor never absorbs) and says Heuristic Loop "scales" (it draws nothing). Its BULWARK-9 note relies on exhausted add-ons, which never become exhausted. Its refill table never matters. The `?` rules sheet (`frontend/src/data/rulesSheets/clankers.md`) gives HP as 25. It says unblocked damage doubles under the deathclock (the deathclock is self-damage). It says FORGE-Δ discounts weapons (it discounts integrity-5+ chassis) and that ETHOS-7 draws extra (its first Transient costs 1 less). It says Reassemble burns leftover compute for scrap (no such rule) and that Boot fires upkeep triggers (they never fire).

## 3. The bot today

**How it picks.**
- Allocate: the turn manager calls `choose_refill` (`clankers_turn.py:893-957`).
- Assemble and Reassemble: it calls `choose_assemble_action` in a loop, capped at 100 actions (`:1081-1166`).
- Combat: `ClankersCombatManager.resolve_combat_phase` calls `choose_attackers`, then the defender's `choose_blockers` (`clankers_combat.py:656-711`).
- Hard tier (`src/ai/clankers_adapter.py`) builds a candidate list from three sources: each affordable hand card through `_hard_action_candidates` (`:1345-1477`), each free attach of a floor part (`:1306-1325`), and each payable activation through `_hard_activation_candidates` (`:1588-1675`). It plays the highest score and passes when the best score is 0 or lower (`:1333-1343`). This is a one-step greedy pick with no lookahead; the "1-turn lookahead" in the docstring is not in the code.
- Scores: a chassis scores p+i+0.5×slots, plus 3 while it has fewer than 2 chassis, minus 5 at 4 or more, plus 0.5×cost. A weapon attach scores the target's effective P+I after the bonus, plus 2×weapons, plus an archetype bonus. An add-on scores the same way, plus 0.75×armor. A solo part scores about -2. A transient scores 0.5+cost+0.5×damage, plus 50 if it gives lethal. A structure scores cost+4.
- Attack (`_hard_attackers`, `:1703-1771`): if `_can_finish_lethal`, attack with everything. Otherwise each unit attacks if the defender has no untapped units, has fewer untapped units than we have, or if the unit can kill the defender carrying the most parts after counting armor. It holds back only clear chumps.
- Block (`_hard_blockers`, `:1773-1808`): no blocks at all unless incoming power is at least half its HP. Then it picks a blocker per attacker by a kill-and-survive score.
- Refill: declines when its library is below 12 and its hand holds 4 or more.

**Decisions it gets wrong.**
1. **It never keeps a blocker.** The attack logic has no term for the opponent's swing back. Attackers stay tapped until their next Boot, so at the next combat the defender's units are always tapped. `no_defenders` is then true (`:1728`), and both sides attack with everything every turn. The probe saw 0 blocks against 42 attackers in 4 games.
2. **It blocks nothing while above half HP,** even when a blocker would kill the attacker and survive (`:1789-1793`).
3. **It ignores damage already marked.** `_pick_best_blocker` (`:1157-1196`), `_would_chump` (`:1095-1114`) and `_attack_will_kill` (`:1979-1992`) use effective integrity without subtracting `damage_marked`. The `_damage_marked` helper (`:512`) has no caller.
4. **Its lethal check assumes no blocks** (`_can_finish_lethal`, `:1003-1034`), and it then commits every unit (`:1725-1726`).
5. **It never picks a target.** Every transient and activation is sent with `targets: []` (`:715, 897, 942, 1454, 1671`), and `choose_target` (`:170-191`) has no caller. As a result Big Swing, Patch, Scrap Salvo, Hammer-On, Iron Audit, Stunner Arm and Auxiliary Bench fizzle after their compute is paid. In the probe, Diagnostic Sweep (2 casts) and Scrap Salvo (1 cast) changed no state.
6. **It counts armor that never absorbs.** `_armor_buffer` (`:520-541`) adds armor to the defender's toughness, but the engine never applies armor in combat (§5). The bot therefore skips attacks that would kill.
7. **Its scores are on different scales.** A weapon's score includes all of the carrier's stats (`:1479-1504`), while a chassis's score includes only its own (`:1364-1384`). So it always stacks onto the biggest carrier, never values damage that can attack this turn, and never prices cascade risk.
8. **It reads damage from card text with a regex** (`:979-1001, 624-643`). It counts Scrap Salvo's 3 damage without checking that it has the 3 scrap to pay.
9. **Its refill rule ignores both HP totals** (`:1810-1825`), although the deathclock damages both players.
10. **Its action cap is shared.** The counter key (player, turn, "assemble") is also used during Reassemble (`:1277`). This one is minor.

**Strength and measurement.**
- The only evidence is mirror tournaments: hard against hard, 1,200 games (`docs/sets/clan_balance_plan.md`, Wave 1). The deck order MIRTH > FORGE > ETHOS > BULWARK is the same at easy, medium and hard, so difficulty does not change results.
- No game has been played between difficulties, and the bot has never been measured against a strong player.
- Wave 5 is six LLM games.
- Tests cover only the lethal-activation pick (`tests/test_clankers_activated_abilities.py:369-433`). Nothing tests attack or block quality.
- The tournament driver (`scripts/play/clankers_tournament.py:194-199`) runs with no `Game` and no pipeline at 30 HP. It measures a different rule set from the server's.

**Speed.** Measured over 121 calls in the four probe games, a hard `choose_assemble_action` took 0.04 ms on average and 0.19 ms at most. `choose_attackers` took 0.05-0.09 ms, and a whole game took about 10 ms.

**LLM use today.** No LLM runs in-process. An "ultra" seat is detached for an outside Claude agent that posts to `/action` (`src/server/modes/clankers.py:116, 134-136`, brief in `prompts/ultra_ai/clankers.md`). `ClankersLLMAdapter`, which runs Haiku through `claude -p` once per decision, is used only by `scripts/play/clankers_llm_tournament.py`. The `/llm-match` command drives two Claude subagents through `scripts/play/clankers_local_match.py`.

## 4. A bot for this game

**Information.** Both boards, HP, compute, scrap, scrap heaps and library sizes are public. The opponent's hand is hidden but comes from a public 60-card list, because the decks are four fixed starters. Library order is hidden. A bot can sample the opponent's hand from the decklist minus cards it has already seen. Almost everything is known.

**Size.** One turn is a refill, then 1-6 plays bounded by at most 10 compute. The plays come from 7-9 hand cards with up to about 4 targets each, plus free attaches and activations. Then comes an attack subset over 8 or fewer units (at most 256 subsets) and the defender's block assignment, which is small after pruning dominated blocks. Games last 5-15 half-turns. Searching a whole game is out of reach, but searching one turn is cheap.

**Design that fits.**
1. **Exact combat solvers.** A block solver enumerates assignments of up to 6 attackers against up to 6 blockers, using marked damage, armor and the parts each carrier holds. It prunes dominated blocks. An attack chooser tries each attack subset, gets the opponent's best blocks from the solver, then simulates the opponent's best counter-attack into my remaining untapped units. That is the race calculation from §2.
2. **Deploy-plan search.** A beam over legal play sets (order rarely matters) scores each resulting board with solver 1. Scores are averaged over 8 sampled opponent hands.
3. **Evaluation.** The race clock: turns to kill for each side from expected power, minus cascade exposure, plus remaining integrity net of damage, plus small card and scrap terms and a deathclock term. Weights are tuned by self-play hill-climbing; a game costs about 10 ms.
4. **Scripted priorities** where search adds nothing: refill (take it unless the deathclock arithmetic says otherwise), the Synchronize count cap, and structure timing.

**What the engine gives a bot today.**
- **No step API.** `run_turn` drives the AI callbacks synchronously (`clankers_turn.py:576-635`). The only way to step from outside is the thread-blocking harness in `scripts/play/clankers_local_match.py`.
- **No complete legal-actions function.** The AI's `_legal_actions_for` (`clankers_adapter.py:1883-1977`) leaves out activations, targets, attacks and blocks. The engine checks little: `play_card_from_hand` checks only compute (`clankers.py:1065-1076`), not zone or phase.
- **No cheap or correct copy.** Measured: `deepcopy` of a mid-game state with 122 objects took 10.6 ms. All 15 GameObject references held in the copy's interceptor closures pointed at the original state's objects. A copied state's triggers read and write the wrong game.
- **Cost of one step:** about 0.2-0.3 ms per action. This is an estimate: one game's time divided by its action count.

**What it lacks.**
- (a) One resolver that processes every event the engine or a card produces.
- (b) `legal_actions(state, pid)` and `apply(state, action)`, with a pending-decision field (refill, assemble, attackers, blockers).
- (c) `clone(state)`.
- (d) A declared target spec on each targeted card.

**Recommendation: rules as data.** Card effects become a small vocabulary (deal N to a target, draw N, gain scrap, +P/+I while a condition holds, trigger on event E) run by one resolver. State is plain data, interceptors are rebuilt from state, and rules text is generated from the effect data. This gives a step API, a clone that is a plain copy, target specs, a generated wiki with exact numbers, and card text without drift, all from one change. The narrower fix, routing returned events through the existing dispatcher, repairs (a) only: clone stays broken and the 8,000 lines of closures stay unverifiable. Port the decks one archetype at a time, then delete the old engine in the same wave.

**Where a cheap model might beat search.**
- Reading a card nobody scripted, by mapping its text into the effect vocabulary. This is done once per card, offline, kept in the card data and checked by a behavior test. It never runs during play.
- Deck choice is not needed, because the person picks both decks.
- Mulligan is not needed, because the game has none.
- Explaining a turn in the log is better done with templates (icon plus number) than with a model.
- Conclusion: no live Haiku calls are needed. Every decision is small and fully observable except the opponent's hand.

## 5. Code to tear out

Ordered from most certain to least. "No caller" means a `git grep` across `src scripts tests frontend/src docs prompts .claude` finds no use outside the definition.

1. **`frontend/src/hooks/useClankersGame.ts:261-525, 646-653, 657-678`**: the mock fixture and mock dispatch. It shows a fake mid-game board whenever no match state exists. The cards on it (Iron Frame, Plasma Cannon, Resonant Anvil, Overclock) do not exist in CLAN, and its FORGE-Δ and ETHOS-7 passives are wrong. It also makes `isLoading` always false, which leaves `ClankersBootScreen` dead (`games/clankers.tsx:120-131, 196-224`). Safe to delete because the real path projects `gameState.clankers`; the board should show an empty state instead.
2. **`src/ai/clankers_adapter.py`:** `choose_target`, `_medium_choose_target` and `_hard_choose_target` (`:170-191, 1221-1255, 1847-1877`), plus `_assemble_score` (`:1562-1586`), whose only caller is `_hard_choose_target`. Also `mulligan_decision`, `_medium_mulligan` and `_hard_mulligan` (`:154-168, 1210-1219, 1827-1845`), `_attack_will_kill` (`:1979-1992`) and `_damage_marked` (`:512-518`). None has a caller: no turn manager, combat manager or card calls them, and the Clankers mode adapter skips mulligans (`clankers.py:2030-2033`). The whole adapter is replaced in §7, units 13-15.
3. **`src/engine/clankers_turn.py`:** `_inline_setup_player`, `_inline_refill`, `_inline_deathclock`, the non-Game branch of `_create_card_object`, `_import_clankers_module`, `_get_constant` and the `_DEFAULT_*` constants (`:86-119, 383-571, 959-1067`), plus the async MTG no-op overrides (`:1392-1402`). These are fallbacks for "if Agent 1's module isn't importable yet", but the module is imported unconditionally at `:107`. `_inline_deathclock` encodes a superseded rule (both libraries empty), and `_DEFAULT_WORKSHOP_INTEGRITY = 25` is stale. They run only on an exception path.
4. **`src/server/modes/clankers.py`:** `get_human_action` (`:228-232`, marked "Not used"). The `CLANKERS_DECLARE_BLOCKERS` branch (`:375-391`) stores `clankers_pending_blockers`, which is read only by `_HumanCombatShim.choose_blockers` (`:616-621`). That shim is registered as the attacker's handler, so it never gets the defender's call. All three go when blocking is rebuilt (§7, unit 9).
5. **`src/cards/clankers/__init__.py:10-16`:** `CLANKERS_CARDS` has no consumer; `game_registry` imports `CLAN_CARDS` directly.
6. **One-off balance and LLM tooling:**
   - `src/cards/clankers/CLAN/candidate_decks.py` (566 lines) and `scripts/play/clankers_candidate_tournament.py` (549). Each is the other's only consumer.
   - `src/ai/clankers_llm_adapter.py` (563) and `scripts/play/clankers_llm_tournament.py` (214). Each is the other's only consumer, and the per-decision `claude -p` design was superseded by `/llm-match` (balance plan, Wave 5).
   - `scripts/play/rebuild_clankers_rulebook.py` (248) has no caller.
   - Keep `scripts/play/clankers_local_match.py` only if `/llm-match` stays. After §7, unit 7 it can drive the step API without threads.
7. **Stale documents:**
   - `docs/rulebooks/clankers_rulebook.pdf` (12.7 MB binary in git), `docs/rulebooks/clankers_rulebook.html` (101 KB) and `docs/rulebooks/clankers_cores_pilot.html` (art pilot). Nothing serves them, and they describe rules the engine does not run. The wiki in §7, unit 18 replaces them.
   - `docs/games/clankers_contract.md`: the Stage-1 contract between parallel scaffold agents, now historical.
   - `engine_gaps_clan.md`: says every remaining gap is "silent / future-set" and none blocks v1, which §1 line 9 contradicts.
   - Fold `docs/games/clankers.md` down to the rules actually run, and drop §13's build log.
   - `docs/sets/clan_balance_plan.md` (952 lines): its conclusions ("cards are the real bottleneck", "BULWARK needs archetype redesign") rest on mechanics that never fired. Keep one paragraph of history.
   - Rewrite `docs/strategy/clankers.md`, `prompts/ultra_ai/clankers.md` and the rules sheet from the corrected engine.
   - Keep `src/cards/clankers/CLAN/style.py`: `scripts/new_set/art_harness.py:125-136` loads it by path.
8. **Tests that do not test behavior:**
   - `tests/test_clan_interceptors.py` (1,669 lines) fires synthetic events straight into `_dispatch_interceptors` (`:140-182`). It passes when an effect returns any event, so Heuristic Loop and Wired Toolkit pass while nothing draws. It is an effect gate that hides dead mechanisms; replace it with tests through the real turn path (§7, unit 4).
   - `tests/test_clan.py` duplicates `tests/test_clan_card_creation.py`: both check that cards load and objects can be created. Keep one.
   - `tests/test_clankers_llm_harness.py:29-113` tests the LLM harness translator and goes with the harness. Keep its solo-block and Repair Subroutine behaviors (`:116-244`).
   - `tests/test_clankers_smoke.py` uses placeholder cards, not CLAN. It becomes redundant once a CLAN fuzz test exists (§7, unit 7).
9. **Card text that is not rules text.** Twelve cards print design notes as their rules: "Vanilla.", "Vanilla heavyweight.", "Vanilla apex — turn-7 lockout body.", "Vanilla 2-drop usable in any deck." and similar (Heavy Assembly, Apex Hulk, Buzzsaw Arm, Reinforced Plating, Bulwark Brace, Vault Chassis, Sentinel Crane, Embankment, Workshop Prototype, Standard Issue Blaster, Riveter Mk-I, Spare Coilgun). Carbon-Steel Drudge promises immunity to "armor-skip effects", which no card has (`clan_forge.py:351-353` TODO). Sparkbot and Bulwark Frame print flavor as rules text.
10. **Duplicated logic:** the combat manager keeps its own type checks and a solo-part power rule driven by keywords (`clankers_combat.py:63-190`). The engine's `compute_effective_power` computes solo-part power through interceptors (`clankers.py:621-657`), and the server and AI use that path. The two can disagree about Self-Mobile parts. Delete the combat copy.
11. **Generated stubs.** No CLAN effect function is a bare `return []` stub, and no slice-N helper exists. The dead code here comes from events dropped by the engine, not from stub cards. The cards by event the engine never passes to card code (source scan, deck copies in parentheses):
    - Play/ETB: Ironclad Foreman, Iron Spire, Plant Foreman, Heuristic Sentry (11).
    - Host attacks: Memory Blade, Containment Lance, Foundry Bracer.
    - Turn start, turn end or phase: Heuristic Layer, Public Telemetry, Recursive Observatory, Cooldown Harness, Compute Trickle, Loop Engine, Containment Sergeant, Foreman's Watch, Ready-Up Engineer, Workshop Sprinkler.
    - Armor clauses (22).
    - Returned DRAW: Heuristic Loop, Wired Toolkit, Subroutine Cascade's draw.
    - Combat or workshop damage: Riot Mortar, Burnout Cannon, Mortar Lieutenant, Containment Whip, Anvil Drone.
    - Attack declaration and deathclock tick: Containment Baffle, Burnout Protocol.
    - The BULWARK-9 Core.

    These are not deletions. They are the work list for §7, units 4-6.

## 6. What a player meets

**Text at rest** (counted from the component code; I did not render a page):
- A card in hand shows name, cost, a type chip, a glyph, a stat line and its rules text in 9 px italic, clipped at about 3 lines (`games/clankers.tsx:1841-2033`). Rules text averages 11 words per card across the 151-card pool (median 11, maximum 27 on Iron Spire), so a hand card shows about 15 words.
- A chassis on the floor shows about 15 words, plus a P/I overlay, a slot pill and a chip of about 4 words for each attached part.
- A solo part adds "solo · weapon", "1/1" and "*bonus only when attached". That is wrong for Self-Mobile parts, whose bonus does apply.
- Structures show their full text at rest (`:1544-1574`).
- Estimated total for a mid-game board (7 cards in hand, 3 chassis a side with 2 parts each, 1 structure a side): about 350-400 words, roughly 100 of them interface chrome ("COMBAT LANE · IDLE", "// workshop floor empty", "tap a card to inspect, then Play", "RF", "HND /7", "WSH").

**Flavor.**
- Core flavor (`clankers_flavor`, set in `clankers.py:1456`) is never sent by the server and never shown.
- Flavor shows up instead in card rules text (Sparkbot, Bulwark Frame), the design notes above, hover titles on the phase strip (`:110-117`, including the false "Burn leftover Compute"), a header line ("FORGE-Δ has priority."), rotating loading quips (`:120-131`) and the game-over text (`:2259-2297`).
- No right-click exists anywhere on the board (no `onContextMenu`). A left click on a hand card opens the shared inspector with the full text and a Play button (`:1647-1680`). Cards on the floor show their text only in an HTML `title` on hover.

**Telling the player what happened and whose turn it is.**
- The header shows "ACTIVE: you/opponent", and the active side's border glows.
- No turn log is drawn. The server logs only the human's own actions (`modes/clankers.py:662-673`), and the board never renders `game_log`.
- The AI's whole turn runs synchronously inside the human's end-turn request (`:550-571`), so the board jumps to the next turn with the HP changed. Nothing shows what the AI played, what attacked, what was blocked or how much damage landed.
- The combat lane renders only `state.combat`, which the projector always sets inactive (`useClankersGame.ts:623`).
- Refused moves fail silently. The hook stores the server's message (`:684-688`), but the board renders `error` only when it has no state. A drop with too little compute is ignored on the client (`games/clankers.tsx:1094`). The inspector's disabled reason ("Costs N · you have M") is the only explanation a player ever sees.

**Breaks, from the code:**
1. **A person cannot build a robot.** Weapons and add-ons are always played solo: `playFromHand` sends no `attachTo` (`games/clankers.tsx:1781-1783`). Chassis are not drop targets. No UI sends `CLANKERS_ATTACH_PART`, `CLANKERS_ACTIVATE` or `CLANKERS_DECLARE_BLOCK`; the grep finds them only in the hook's types. Every part a person plays becomes a 1/1.
2. **A person cannot block.** When the AI attacks during its `run_turn`, the combat manager looks up the human's handler, finds none, and assigns no blocks (`clankers_combat.py:262-304, 697-711`).
3. **One attacker per turn.** Each ATTACK click resolves a whole combat with that single attacker and then moves the phase to Reassemble (`modes/clankers.py:357-373`). After that the attack buttons are hidden, because they need phase `combat` (`games/clankers.tsx:1079`). Damaged chassis and solo parts get no attack button (`:1146`), although the rules let them attack.
4. **Soft-lock in combat.** "Pass phase" exists only in Assemble and Reassemble (`:683-685`). A player who enters Combat with no undamaged, untapped chassis has no button left to press.
5. **No game over.** The projector reads `game_over` and `winner` from `gameState.clankers` (`useClankersGame.ts:625-626`), and the server never sends them (`session.py:3025-3037`). The overlay never appears. A human's lethal attack is noticed only after the human ends the turn (`modes/clankers.py:573-586`).
6. **Wrong numbers.** The projector puts effective P/I into `power`/`integrity` (`useClankersGame.ts:569-570`). `ChassisUnit` then adds the attached bonuses again (`games/clankers.tsx:1183-1190`), so a chassis with parts shows inflated power. HP max is drawn as `max(hp, 25)` (`:597`). Structure cost shows 0, because `_part_dto` omits it (`session.py:2832-2849`).
7. **The Core's ability is invisible.** The board shows `core.passive`, which the projector never fills (`useClankersGame.ts:591-595`, `games/clankers.tsx:980-988`).
8. **Different rules for a person.** Human turns never tick the deathclock: `_open_player_turn` skips `activate_deathclock_if_needed` (`modes/clankers.py:438-497`). The human, always seat 0 and first, can attack on turn 1. The human's refill is forced (`:492-495`), so the refill prompt never appears. HP differs from the bot harness (§1).
9. **Targeted transients fizzle for a person too.** The hook sends no targets for transients or abilities (`useClankersGame.ts:200-227`).
10. **A fake game at `/clankers`.** Opening the route with no match shows the mock mid-game board (§5, item 1).
11. **Art goes unused.** 151 PNGs sit in `frontend/public/clankers-art/CLAN/`, but neither the board nor the deckbuilder references them (no `image_url` for clankers in `src/server/services/game_registry.py:286-305`). Cards render abstract SVG glyphs.

**Rules page, wiki, introduction.**
- There is a `?` slide-over showing a 15-line rules sheet, with the errors listed in §2 (`frontend/src/components/lab/RulesSheet.tsx`).
- There is no wiki: the Roguelike shelf games have `wiki/index.html` (`pages/Shelf.tsx:39-41`), and the Draft games have none.
- There is no introduction screen.
- The rulebook HTML and PDF in `docs/rulebooks/` are not served.

## 7. Units of work

Smallest first. Each states what it changes, what it deletes, how it is proved and what it depends on. Every engine unit is proved on the real turn path and never by dispatching synthetic events.

1. **Honest empty and game-over states.** Delete the mock fixture and its mock dispatch (§5, item 1) and show the empty state when no match exists. Project `is_game_over` and `winner` from the top-level state, and fix the double-counted P/I, the HP maximum, the structure cost and the hidden Core passive. Proof: vitest on `projectClankersState` and `ClankersBoardInner` (game-over overlay rendered; P/I equals the server's effective numbers). Depends on: none.
2. **Pass in every phase and refusals shown.** Show a pass button in Combat. Render the server's refusal message on the board. Drop the client-only rule that damaged chassis cannot attack. Proof: vitest, where combat with no eligible attacker still shows "pass" and a refused action shows its reason. Depends on: none.
3. **Delete the dead code** in §5, items 2-8 and 10. Proof: `git grep` finds no remaining reference, and `scripts/ci_quick.sh` stays green. Depends on: none.
4. **One resolver and a fire counter.** Add `resolve(state, events)` in `src/engine/clankers.py`. It passes every engine and card event to interceptors, with no zone gate, and applies DRAW, DAMAGE, OBJECT_DESTROYED and WORKSHOP_DAMAGE. Then make the turn manager, the combat manager and the server use it. Delete the bypass at `clankers_turn.py:1147-1148`. Add a counter for each trigger kind. Proof: in 20 seeded self-play games, ETB, host-attack, turn start/end, returned draws and armor absorption each fire more than 0 times (each is 0 today), plus a behavior test each for Heuristic Loop (hand +2), Ironclad Foreman (scrap +2) and a Reactive Shielding host taking 3 less damage. Depends on: 3.
5. **One rule set for server and bots.** Remove the split between the `Game` pipeline and the bare tournament path. Make one choice for starting HP (Core-printed or 30) and record it. Tick the deathclock on both seats, enforce the turn-1 combat skip for humans, and resolve simultaneous breach as a draw. Proof: the same seeded game driven by the server mode adapter and by the tournament driver ends in identical states. Depends on: 4.
6. **Target specs.** Each targeted card declares its target (kind, controller, count), and the engine validates targets and offers the legal ones. Cover Hammer-On, Big Swing, Iron Audit, Patch, Scrap Salvo, Reroute Power, Stunner Arm and Auxiliary Bench. Proof: one test per card showing that a legal target applies the printed effect and that an illegal or missing target is refused without spending compute. Depends on: 4.
7. **Step API.** Add `src/engine/clankers_actions.py` with `legal_actions(state, pid)` and `apply(state, action)` over a pending decision (refill, assemble, attackers, blockers). `run_turn` becomes a loop over it. Delete the thread harness in `clankers_local_match.py`, or rebase it on the API. Proof: a fuzz test that plays 200 games of random legal actions with no exception, always ending, and holding the invariants (slot caps, compute ≥ 0, every object in exactly one zone). Depends on: 5, 6.
8. **The person can build.** Let the player drop a part on a chassis to attach it on play, drag a floor part onto a chassis, activate abilities and pick targets, all through `legal_actions`. Proof: vitest for each interaction, and a server test showing that a human action sequence ends with an attached part. Depends on: 7.
9. **The person can attack and block.** Let the player select several attackers and confirm once. Pause the AI's turn at its blockers decision so the human answers through the same pending-decision API. Delete the shim and the stashed blockers. Proof: a server test where the AI attacks, the human blocks, and the blocked damage lands on the blocker. Depends on: 7.
10. **Turn log and combat readout.** Log every action of both seats, as icon plus number: played, attached, attacked, blocked, damage, destroyed. Replay the AI's turn step by step with highlights. Proof: a server test that one AI turn produces one log entry per action, and vitest for the rendering. Depends on: 7.
11. **Rules as data, part 1.** Build the effect vocabulary and its interpreter, port the vanilla cards and FORGE, and generate rules text from the data. Proof: the FORGE deck plays the same as before in seeded games, apart from the fixed mechanics, and each ported card has a behavior test. Depends on: 7. (Fallback if this direction is rejected: skip units 11-12 and make closures look objects up by id, so that unit 13 still holds.)
12. **Rules as data, parts 2-4.** Port ETHOS, then MIRTH, then BULWARK, one unit each. After the last port, delete the closure card files and `_dispatch_interceptors`. Proof: per-card behavior tests and the fire counter from unit 4 above 0 for every mechanic used. Depends on: 11.
13. **Clone.** `clone(state)` copies the data and rebuilds the interceptors. Proof: clone a mid-game state, apply the same action to the clone and the original and get equal results, find no closure in the clone that refers to the original, and measure under 1 ms. Depends on: 12, or on the fallback in unit 11.
14. **Bot v2: combat.** Build the block solver (marked damage, armor, cascade value) and an attack chooser that accounts for the swing back. Both are pure functions over state and replace the hard tier's attack and block. Proof: unit tests on scripted positions (a free kill is blocked; a unit is held back when the opponent's clock is faster), and head to head against the old hard tier with seats swapped at 60% or better over 200 games per deck pair. Depends on: 7, 13.
15. **Bot v2: deploy search.** A beam over legal play sets, scored with unit 14's solvers, averaged over 8 opponent hands sampled from the known decklist, with a 300 ms budget per decision. Proof: beats unit 14 head to head, and stays within the time budget on the shared box. Depends on: 14.
16. **Evaluation tuning.** Hill-climb the race-clock weights by self-play. Proof: win rate on held-out seeds against the untuned weights. Depends on: 15.
17. **Less text.** A card face at rest shows only cost, stats, keyword icons and the name. Rules text moves to the inspector and tooltips. Flavor moves to its own `flavor` field and appears only on right-click. Delete the design-note texts and the Drudge clause. Use the 151 existing art PNGs. Proof: a vitest word budget of 6 words or fewer on each card face at rest, and a test that right-click opens flavor. Depends on: 11 (generated text).
18. **Wiki.** A read-only page at `/draft/clankers/wiki`, generated from card data and engine constants. It has every card with exact numbers, a glossary entry for each keyword (Synchronize, Self-Mobile, Modular, Reclaim, Armor, Reticulate) and the turn and deathclock rules. Proof: a test that every keyword printed on a card has a glossary entry and that every number shown comes from code. Delete the PDF and HTML rulebooks. Depends on: 12, 17.
19. **Two-screen introduction.** Screen 1 covers building a robot (chassis plus parts make one unit; compute each turn). Screen 2 covers attack, block and the race (an attacker is tapped through their turn; damage stays; the deathclock). It is shown on the first visit and reachable from `?`. Rewrite the rules sheet from the wiki's source. Proof: a vitest render with a word budget. Depends on: 18.
20. **Rebalance on the live game.** Make the four decks pinnacles with bot v2 on both seats, with confidence intervals reported. Proof: a tournament report in which every deck is within 40-60%, or a documented reason why not. Depends on: 12, 16.

## Doubts

- I did not open the client in a browser. The UI breaks in §6 (no attach, the combat soft-lock, one attacker, no game over) come from reading the code.
- The words-at-rest numbers are estimates from component sizes and clipping, not a count from a rendered page.
- The share of dead abilities (about 70 of 240) comes from a source scan of which event each card listens to. Four games confirm the ETB, attack-declare and returned-draw cases, not every card.
- I approximated the server path with a hand-built `Game(mode="clankers")`. It matched the server's start HP (25 and 23), but I did not run a real session.
- Deck strength and seat advantage are unknown. Four games are not a sample, and this run's brief ruled out a tournament.
- Whether the owner wants the refill-may and the deathclock kept is a design call. At current game lengths neither one matters.
