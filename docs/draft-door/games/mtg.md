# MTG — reader's note (Draft door), 2026-12-12

Read: src/engine (core, priority, combat, mana, stack, turn, game), src/cards (registry, the 46 Draft decks), src/decks, src/ai (engine, evaluator, heuristics, reactive, strategies, layers, llm), src/server (session, modes/mtg, routes/match, routes/bot_game), frontend (Home, GameView, GameBoard, HandView, Battlefield, Card, ActionMenu, GameLog, RulesSheet, rulesSheets/mtg.md), tests, scripts/play, docs/strategy/mtg.md, engine_gaps.md.
Probes (scripts in the scratch folder `hd/mtg/`): a deck/card census, one seeded game Azorius Control vs Mono-Red Aggro (both seats AIEngine 'medium', once with the server's combat handlers and once with the AI's), and four rules checks on a bare `Game`. Each said below where it is used.

## 1. The game in ten lines

1. A turn is untap, upkeep, draw, main 1, combat (begin, attackers, blockers, first-strike, damage, end), main 2, end, cleanup (`src/engine/turn.py:180-194`, `src/engine/combat.py:113-135`). Both players get priority in every step; the probe game had 265 priority decisions in 12 turns (215 of them passes), about 22 per turn across both seats.
2. A player loses at 0 life or on drawing from an empty library; the legend rule and planeswalker 0-loyalty are checked (`src/engine/priority.py:4341-4415`, `src/engine/turn.py:807-823`).
3. Its own mechanic is the stack and priority with coloured mana: spells and abilities wait on a stack and resolve last-in-first-out.
4. Cards: `ALL_CARDS` holds 4,010 names from 15 real sets (the 12 in CLAUDE.md plus Aetherdrift, Tarkir: Dragonstorm, The Big Score) and `src/cards/test_cards.py`; decks may also pull from 22 custom-set modules by domain.
5. Decks: the Draft picker lists 46 (`src/decks/__init__.py:12`): 14 `STANDARD_DECKS` (6 of them Fae-but-Mid custom, the "Mono-Red Aggro" one built from Temporal Horizons custom cards) and 32 MTGGoldfish netdecks with many repeated names (five "UB", five "Mono-Red Aggro"). The default seat pair is Azorius Control vs Mono-Red Aggro (`frontend/src/pages/Home.tsx:116-121`). They use 350 distinct card definitions.
6. Of those 350: 239 have a setup or resolve function, 38 spells rely on the stack's first-match text regex (`src/engine/stack.py:775-776, 780+`), 47 permanents with abilities have no code at all, and 21 are vanilla or plain lands (probe `probe_census.py`). Of the 209 with a setup, 30 register only effects that `return []` (for example Seam Rip, Soul-Guide Lantern, Wan Shi Tong, Cavern of Souls) and 4 more do so in part (probe `probe_inner_stubs.py`).
7. State: playable start to finish, but broken where it matters. The server declares combat for both seats: every legal attacker attacks, and each attacker is blocked by the next blocker in list order (`src/server/session.py:214-215, 2122-2165`). The human cannot declare attacks or blocks (`session.py:1069-1070`).
8. Mana pools never empty, because `Game.empty_mana_pools` has no caller (`src/engine/game.py:1367`). In the probe the bot had {C}{W}{W}{W}{W} floating from earlier turns and cast Ugin ({7}) on turn 11 from two lands.
9. Rules faults the probes showed:
   - A 5/5 trampler blocked by a 1/1 deals 0 to the player; it should deal 4 (`combat.py:735-737`).
   - One creature may block a menace creature (`combat.py:626-633`).
   - Flash is never honoured (`priority.py:2067`).
   - Lands in hand offer their abilities: Demolition Field in hand taps for {C}. This affects 9 of the 350 deck cards (`priority.py:1557-1564`).
10. Verdict: playable, not finished. The rules do not work as a rules page would describe them, and in the default human deck 15 of the 33 nonland cards lose some or all of what their text says: 4 Seam Rip, 3 Soul-Guide Lantern, 2 Marang River Regent, 2 Ugin, and 4 Aang's Iceberg (no flash).

## 2. How it is played well

These are the default pair's decks as the card pool stands. The decks are real Standard lists (MTGGoldfish, Feb 2026), so normal MTG play applies once the rules in §1 are fixed.

**Mono-Red Aggro (`mono_red_netdeck`).** The deck wins by turn 5–7 with 1–3 drops plus burn as reach.

- Curve 1-drops (Burnout Bashtronaut, Hired Claw) into Hexing Squelcher, then Sunspine Lynx, Tersa Lightshatter and Nova Hellkite, attacking every turn the attack is free.
- Burn targets: point Shock, Burst Lightning and Lightning Strike at blockers and at value creatures that stall the race. Send them face only when the opponent's life is at or below burn in hand plus next turn's unblocked damage.
- Sear hits only creatures and planeswalkers: save it for a blocker you must clear, or for Ugin.
- Against Azorius:
  - Lead with Hexing Squelcher. It cannot be countered, and while it lives no red spell can be, which blanks No More Lies, Get Out and Spell Pierce. Hold your other spells until Squelcher resolves.
  - Do not overextend into Day of Judgment. Keep 2–3 threats on the board and the rest in hand.
  - Nova Hellkite on its warp cost ({2}{R}) hits for 4 in the air and dodges sorcery-speed wraths.
  - Sunspine Lynx deals each player damage equal to their nonbasic lands. Azorius runs 22 nonbasics, so a turn-4 Lynx is often 4–5 damage that also turns off lifegain. Cast it late, after they have played their nonbasics.
  - Zhao makes their nonbasics enter tapped, which slows counter-mana.
- Common mistakes: burning face on turn 2 while creatures still need clearing; attacking a 1/1 into an untapped first striker; casting into open No More Lies mana without Squelcher.

**Azorius Control (`azorius_simulacrum_netdeck`).** The deck survives the early turns 1-for-1, wins card advantage, then closes with Marang River Regent, Quantum Riddler, Restless Anchorage or Ugin.

- Early answers:
  - Seam Rip exiles a mana-value ≤2 permanent: Hired Claw, Bashtronaut or Squelcher. Take Squelcher first, since it switches off your counters.
  - Aang's Iceberg is a flash answer. Cast it in their end step or in response to an attack.
  - Get Lost kills a creature, enchantment or planeswalker.
- Day of Judgment is worth casting only for two or more creatures.
- No More Lies is best on turns 2–5, when they cannot pay 3. Counter the spell that matters (Lynx, Hellkite, a second threat), not the first spell cast.
- Hold mana on their turn and spend it at instant speed: Iceberg, No More Lies, Get Out, Three Steps Ahead with draw-3 in their end step. Tap out on your own turn only for Day of Judgment, Marang or Ugin.
- Against red, play basics first and pay 2 life for a shockland only to cast something that turn. Every nonbasic is one more damage from Sunspine Lynx.
- Common mistakes: tapping out on your own turn into a hasty Tersa or Hellkite; using Day of Judgment on one creature; countering a 1-drop and dying to the 3-drop.

**General lines the bot must hold:**

- Who is the beatdown is set by the clocks (opponent life ÷ your power through blockers), not by the archetype label.
- Spend all your mana each turn, unless holding instant-speed interaction is worth more.
- Play the land first. Cast creatures before combat only if they have haste or change the combat; otherwise cast them in main 2.
- Attack when the opponent's best block loses them more than you lose.
- Chump-block only to stay out of lethal range.
- Count trample, first strike and deathtouch in every trade.
- Respect open mana from an opponent who left lands untapped on their turn.
- The Fae-but-Mid decks (`docs/strategy/fae_but_mid.md`) are built around flash tempo (Spellstutter Sprite, Mistbind Clique). The engine cannot play that plan until flash works.

**Where the rules have moved.** `docs/strategy/mtg.md` has no content beyond its template. Its playbook sections all say "(Empty …)", and it names `src/ai/mtg_adapter.py`, which does not exist. Today the lines above are partly impossible:

- You cannot choose attacks or blocks.
- Flash is ignored.
- Several answers do nothing: Seam Rip's exile is a stub, and so is Soul-Guide Lantern's.
- Mana banked from earlier turns stays in the pool. That is an exploit: tap every land every turn and cast seven-drops early.

## 3. The bot today

**How it picks an action.** The engine calls `session._get_ai_action` → `_get_ai_action_body` (`session.py:1305-1405`) → `AIEngine.get_action` (`src/ai/engine.py:101-163`). Inside `get_action`:

1. `_score_actions_staged` (`engine.py:1305-1328`) scores every legal action with `_score_action_candidate` (`engine.py:1361-1505`). That score sums:
   - the strategy's `evaluate_action`. The server always uses `MidrangeStrategy`, because `AIEngine(difficulty=…)` is built with no strategy (`session.py:1643`, `engine.py:86`). Aggro and Control are used only by scripts and tests.
   - `_play_fundamentals_bonus` (`engine.py:1892-1960`).
   - reactive bonuses from `ReactiveEvaluator` (`src/ai/reactive.py`).
   - X-spell and X-ability terms.
2. `_retain_for_deep_scoring` keeps the top 2 per bucket and the top 5 overall. `_apply_deep_action_score` (`engine.py:1735-1818`) adds target, board-delta and mana-posture terms to those.
3. Random noise is added (`uniform(0, random_factor)`, `engine.py:1324`). With probability `mistake_chance` the second-best action is played instead (`engine.py:130`); medium is 0.15 and 0.10, the Draft default.

There is no lookahead. Every term is a one-ply heuristic read from the current state, much of it keyword matching on rules text (`midrange.py:553-579`, `engine.py:1704-1733, 1866-1981, 2170-2297`). The board evaluation is a weighted sum of life, board, cards, mana, threats, blockers, evasion and crack-back (`src/ai/evaluator.py:40-117`).

Other decisions:
- Attacks and blocks: `strategy.plan_attacks` / `plan_blocks` (`midrange.py:200-477`), but only in the tournament harness (`scripts/play/custom_set_tournament.py:746-764`). In a server game they are never called (see first item below).
- Pending choices: the AI's choices raised inside the priority loop are answered with the first option (`priority.py:283-289, 402-420`). Choices raised inline by cards get option [0] or the card's `heuristic_pick` (`src/engine/pending_choice_helpers.py:85-104`). `AIEngine.make_choice` (`engine.py:398-457`) is reached only from `session._process_ai_pending_choices`, between turns.
- Mulligan: `AIEngine.get_mulligan_decision` (`engine.py:296-330`) is never called. The server's land-count heuristic decides for both seats (`session.py:2167-2214`).

**Where it is wrong or blind** (cause in brackets):

1. **Combat is not the bot's.** Every creature attacks every turn and blocks go to the first blocker in the list [`session.py:2122-2165` registered at `:214-215`]. A creature that would die to a blocker attacks anyway; a valuable creature chump-blocks a 1/1.
2. **It taps lands for nothing.** A mana ability scores 0, like PASS: `MidrangeStrategy.evaluate_action` has no ACTIVATE_ABILITY branch [`midrange.py:63-198`], so the random noise picks between them [`engine.py:1324`]. In the probe, Mono-Red on turn 6 tapped three lands and cast nothing. Because pools never empty, Azorius banked five mana across turns this way.
3. **It casts a counterspell into an empty stack.** No More Lies' text contains "exile", so `_is_removal` scores it as removal at roughly 1.3 [`midrange.py:143-161, 553-558`]. No spell target exists [`engine.py:2287-2295`] and the engine still lets it be cast (probe, turn 11).
4. **It plays every deck as midrange.** It has no clock or race plan, and holds up no interaction by plan [`session.py:1643`].
5. **It casts its biggest card whenever it can.** The haymaker bonus [`engine.py:1941-1958`] pushes a control deck to tap out on its own turn, and the hold-mana penalty is only 0.4 × reactivity [`reactive.py:323-333`].
6. **Mulligan and bottom choices count `{` symbols, not mana value.** {3}{W}{W} counts as 3 "playable" [`session.py:2197-2202`]; the cards put on the bottom score cost by `mana_cost.count('{')` [`game.py:1029`]. In the probe Azorius kept a hand that stalled on two lands for four turns.
7. **Its triggered and modal targets are "first option"** [`priority.py:283-289`; `pending_choice_helpers.py:96-104`]. Its cast targets come from keyword rules on the card text [`engine.py:2170-2297`]. For example, Hired Claw was cast with the opponent as a "target" because its trigger text says "target opponent".
8. **Planeswalker and creature activated abilities are coin flips.** They score about 0 in the midrange strategy. The probe shows Ugin resolving and no loyalty ability used that turn.
9. **Its model disagrees with the engine.** The evaluator assumes menace needs two blockers and trample goes through [`evaluator.py:286-300`]; the engine does neither (§1).
10. **The planners it does have are shallow** (they run only in tournaments): one blocker per attacker, never a double block; "when ahead, attack with most creatures" with no crack-back check; a parity rule that ignores that the opponent may decline to block [`midrange.py:279-335, 403-475`].

**How strong it is.** Nothing measures it against a strong player.
- `docs/strategy/mtg.md` holds no takeaways, and no MTG tournament results are checked in (`logs/` is not tracked).
- The checks that exist are unit tests and fixed scenarios, about 58 in all: `tests/test_ai.py` (10 tests), `tests/test_ai_strategy_refinement.py` (18), `tests/test_ai_x_ability_board_ev.py` (20), and `src/ai/benchmark_scenarios.py` (10 scenarios).
- Tournaments (`scripts/play/deck_tournament.py`) measure bot against bot, use the AI's combat planners rather than the server's, and per memory vary 15–18 points from run to run.
- In the probe game (seed 7, server wiring) Mono-Red won on turn 12 at 19 life. Azorius resolved two spells in six turns: an inert Seam Rip, and Ugin paid for with banked mana. With the AI's combat wiring the result was the same.

**How long a decision takes.** In the probe, `AIEngine.get_action` averaged 18 ms per call (p50 13 ms, p95 50 ms, max 100 ms) on this loaded machine; a 12-turn game took 5.3 s wall. `BoardEvaluator.analyze` is recomputed for every candidate.

**What is LLM-driven today:**
- **Ultra in a human game:** the AI seat is handed to an external `claude`/`codex` CLI process that plays through REST (`src/server/routes/match.py:840-930`, `session.py:310`). The Draft form defaults the model to `claude-opus-4-7` (`Home.tsx:88`).
- **Bot-vs-bot "openai/anthropic/ollama" brains:** one LLM call per main-phase window, plus a yes/no "interrupt gate" call in every other window (`session.py:1362-1611, 1753-2039`).
- **`UltraStrategy` in-process:** uses "layers" generated by `LayerGenerator`, with the default provider Ollama qwen2.5:3b (`src/ai/llm/config.py:52-56`).
- **Hard:** reads per-card strategies from `~/.hyperdraft/llm_cache/cards` before falling back to heuristics (`src/ai/layers/generator.py:121-155`). On this Mac that cache holds 4,039 gpt-4o-mini entries from 2026-02; it is not in the repo.
- **Easy and medium** use no LLM.

## 4. A bot for this game

**Known and hidden.**
- Known: both battlefields, graveyards, exile, life, hand and library counts, the stack, and the opponent's 60-card list (the server builds both decks and already hands Hard the opponent's list, `session.py:357-411`).
- Hidden: the opponent's hand and both library orders.

**Width and depth.**
- Priority windows: about 22 per turn pair. Across all windows the probe measured a mean of 2.0 legal actions and a maximum of 8.
- A turn's main phase is a sequence (land, 0–3 spells, activations, then targets, modes and X), so a few hundred sequences.
- Attacks: 2^k subsets for k ready creatures (k is usually 6 or fewer), each against the opponent's block responses.
- Blocks: up to (blockers+1)^attackers assignments.
- Games run 10–20 turns, and card effects are arbitrary Python closures.
- A full-game search is out of reach. Small exact searches are not.

**Fit.** A Forge-style bot: scripted priorities per decision type, each with a small exact search inside it.
- **Combat solver.** Enumerate attack subsets; for each, the opponent's best block assignment, double blocks included. Run both through a small abstract combat model that handles power/toughness, first strike, double strike, deathtouch, trample, menace, flying/reach, lifelink, indestructible and known pump. Score each result by race clocks and material.
- **Main-phase planner.** Enumerate the spell sequences affordable with this turn's coloured mana, with "hold mana for instant X" as an explicit option. Score the end-of-turn board with the evaluator, using card values from card profiles (below) rather than text keywords.
- **Responses.** Counter, remove or trick when the profile's threat value and the deck plan say so. Never fire a targeted spell without a legal target.
- **Hidden information.** Determinize: sample 8–16 opponent hands from their list minus the cards already seen, and use the samples only to price risk (a trick on a block, a counter into open mana, Day of Judgment against overextending). This is the "ensemble determinization" approach published for MTG MCTS (Cowling, Ward & Powley, 2012), cut down to a risk estimate.
- **Mulligan.** A rule per deck: land count, colours, and a play by turn 2–3.

**What the engine gives a bot today.**
- **One legal-actions function:** `PrioritySystem.get_legal_actions` (`priority.py:1111-1590`), about 1 ms per call (probe). It is not complete:
  - Attacks, blocks, the mulligan and cards to bottom are separate callbacks, not actions.
  - Targets and modes arrive later as PendingChoices.
  - X is baked in only for AI abilities.
  - Targeted spells are offered with no legal target.
  - Mana abilities sit among the real actions.
  - Flash is missing, and abilities leak from cards in hand.
- **Copy and step:** not today. `copy.deepcopy(game.state)` takes 10 ms at turn 6 (120 objects, 70 interceptors), but in the copy 36 of 122 interceptor closure cells still point at the original objects and state (probe). Card code captures `obj` and `state` in closures, so a copy is not independent. Actions also run only inside the async priority loop, with no `apply(state, action)` function. Engine work per window is about 1–2 ms (5.3 s of wall time minus about 4.8 s of AI time, over 265 windows; derived, not measured directly).
- **Conclusion:** do not try to make this engine searchable. Making it so means rewriting card closures across about 4,000 cards. Search over the small abstract models above, and use the engine only for legality and for applying the chosen action.

**Where a cheap model (Haiku) could beat search, and whether it can be cached:**
- **Reading a card nobody scripted.** One offline Haiku pass per card yields a profile: role (removal / threat / counter / draw / ramp / pump / wrath), what it targets, timing, threat and value numbers, and "hold for". Commit it as JSON keyed by set and name, and check it with a fire test. It replaces `_is_removal`, `_is_damage_spell`, `_action_bucket` and the target-picker text rules. Cache: yes, once per card. The gpt-4o-mini cache on this Mac is the same idea, but local, unvalidated and keyed by name only.
- **Deck plan and mulligan rules.** Once per deck, offline: beatdown or control, the key cards, what to hold, what to keep. Cache: yes.
- **Deck choice for the AI seat.** Offline. Cache: yes.
- **In play:** none needed once every card in a Draft deck has a profile. At most, a live Haiku call for a modal choice on a card with no profile, which a census test should keep at zero.

## 5. Code to tear out

Most certain first. Each "no caller" was checked with `git grep` over src, scripts and tests.

| Path | Why | Proof it is safe |
|---|---|---|
| `scripts/{aggregate_orphan_reports,analyze_noop_cards,build_cardsrealm_extra_context,build_noop_cleanup_worksheet,build_phase1_briefings,build_phase3_briefings,build_phase4_briefings,build_trigger_empty_briefings,classify_mtg_orphans,find_missing_interceptors,gen_ecl_interceptor_tests,resolve_additive_conflicts,snapshot_fan_set_text,strip_gratuitous_setups,wire_trivial_orphans}.py` | one-off card-wiring pipeline scripts, last touched 2026-04/05 | `git grep <name>` finds no reference anywhere outside the file (`.gitignore` mentions only `build_cardsrealm_extra_context`'s output) |
| `scripts/play/round9_wet_test.py`, `scripts/play/round10a_wet_test.py`, `scripts/play/ai_strategy_benchmark.py` | one-off wet tests and benchmark | zero references |
| `frontend/src/components/game/PhyrexianCardFrame.tsx` (775 lines) and the `.phx-*` block in `frontend/src/index.css` (from line 385) | imported nowhere | `grep -rn Phyrexian frontend/src` finds only the file and its CSS |
| `src/ai/engine.py:2572-2624` `create_ai_action_handler` / `create_ai_attack_handler` / `create_ai_block_handler` | no callers; the attack handler returns `defending_player_id=''` | git grep finds only their own docstrings |
| `src/ai/engine.py:2478-2509` `prepare_for_match_sync`; `create_aggro_bot`, `create_midrange_bot`, `create_hard_bot` (and `create_random_strategy_bot`, `create_control_bot`, used only in `tests/test_ai.py`) | no production callers | git grep |
| `src/ai/strategies/ultra.py` `evaluate_action_async` (346+) and the chain it alone calls: `_score_with_layers`, `_build_llm_context`, `_hash_decision`, `_describe_board`, `_count_hand`, `clear_decision_cache` | `evaluate_action_async` has no caller | git grep finds 0 callers |
| `should_counter` in `strategies/base.py:213`, `control.py:384`, `ultra.py:596` | never called by the engine | git grep |
| `Heuristics.should_attack_with_all`, `Heuristics.cast_priority_score`, `BoardEvaluator.count_blockers`, `MidrangeStrategy._count_opponent_threats` (and `Heuristics.should_block`, `BoardEvaluator.get_lethal_attackers`, used only in tests) | no production callers | git grep |
| `tests/test_ai_pain_points.py` | 70 prints and no asserts; it runs at pytest collection | `grep -c assert` = 0 |
| `tests/test_ai_game.py`, `tests/test_ai_games.py` | `__main__` scripts with no asserts and no test functions | grep |
| `tests/test_netdecks.py` | needs a live server on :8030; no test functions | file header, `grep "def test_"` = 0 |
| `tests/test_stress_standard_random.py`, `tests/test_stress_netdecks_random.py` | scripts with `main()`, no test functions (move to `scripts/stress/` if kept) | `grep "def test_"` = 0 |
| `docs/strategy/mtg.md` | no content beyond its template; points at a nonexistent `src/ai/mtg_adapter.py` | the file |
| `docs/mtg-rules-engine-spec.md` (1,272 lines, 2026-01) | a generic research spec, not this engine | content |
| `engine_gaps.md` | 2026-05 punch list, partly superseded in its own header; replace with the census test (unit 14) | its "Update" banner |
| `frontend/src/pages/Home.tsx:531-567` "Live now … HD-8F4A … MTG · burn vs UW control" | a hard-coded fake live match | literal constants |
| `src/server/session.py:2122-2165` `_get_attacks` / `_get_blocks` | auto-combat for both seats | replaced by unit 9 |
| `src/server/session.py:1407-1611, 1753-2039` (the MTG LLM-brain loop, about 490 lines) | one LLM call per priority window, the opposite of "Haiku only where needed" | delete when the new bot lands; bot-vs-bot "LLM duel" buttons go with it (`Home.tsx:223-249`) |
| The 30 Draft-deck card setups whose every registered effect is `return []` (Seam Rip `edge_of_eternities.py:2262-2267`, Soul-Guide Lantern, Wan Shi Tong, Cavern of Souls, Mockingbird, Demon Wall, …; list in `probe_inner_stubs.py`'s output) | inert triggers that look wired and hide the gap | the effect bodies are `return []`; removing the registration changes no event |
| `frontend/src/components/game/GameBoard.tsx:279-299` `detectMultiTarget` | guesses a second target from text | replace once targets come from engine `target_requirements` |
| `src/engine/turn.py:310+` `_basic_combat` | MTG always builds a combat manager (`game.py:103`) | check that no other mode's `create_combat_manager` returns None before deleting (doubt) |

## 6. What a player meets

**At rest.**
- **Hand:** cards render at "medium" with the full rules text, reminder text included, at 10 px (`frontend/src/components/game/HandView.tsx:157-163`, `components/cards/Card.tsx:302-315`). Average words per card face (name + type + text):
  - Azorius: 32.9; nonland text averages 33.0 words, 4.7 of them reminder text. Longest is Ugin at 76.
  - Mono-Red: 25.8; nonland text averages 30.8 words, 8.7 of them reminder text. Longest is Nova Hellkite at 52.

  A 7-card hand is about 180–230 words.
- **Battlefield:** cards render "small" with no text box: name, type line, P/T, a "Tapped" badge (`Battlefield.tsx:97-108`, `Card.tsx:302`), about 6 words per permanent.
- **Side panel:** one action button for every untapped land ("Activate Mountain: ({T}: Add {R}.)"), Pass, "Pass Until End of Turn (F6)", three auto-pass modes with an explanation, Zones, an empty Game Log, an animations toggle, and a tip line (`GameView.tsx:794-853`, `ActionMenu.tsx`).
- **Total:** about 450 words on screen mid-game. This is an estimate from the components and the default decks, not a render count.

**Flavor text.** MTG cards carry none: `CardDefinition` and the server's `CardData` have no flavor field (`src/server/models.py:262-302`). Hovering shows `MTGCardDetailPanel` (`components/game/MTGCardDetailPanel.tsx`), and right-click pins it. The right-click affordance exists, but it shows the same rules text.

**What happened, whose turn.**
- `PhaseIndicator` shows "Turn N – name" and the step; the priority holder's portrait is ringed. Damage floaters come from state diffs (`useBattlefieldEvents`). `StackView` shows spells while they wait.
- No MTG log exists: `includes_game_log_in_state` is False for MTG (`src/engine/mode_adapter.py:319-321`; only PKM, YGO, MC and SCP override it), so `game_log` is always `[]`. The Game Log panel stays empty, and the ⌥P pipeline overlay shows sample events labelled "Demo events — match log is empty" (`GameView.tsx:597-605, 965-967`).
- The bot's moves happen while you wait. You see only the board after them.

**Breaks shown from the code:**
1. **You cannot attack or block.** Clicking creatures in the attackers step toggles a highlight (`GameView.tsx:252-254`) that is never sent. The server rejects `DECLARE_ATTACKERS` (`session.py:1069-1070`), has already attacked with all your creatures (`session.py:2122-2143`), and blocks for you with whatever is first in the list (`:2145-2165`).
2. **You cannot mulligan or choose cards to bottom.** The server decides for you (`session.py:2167-2214`, `game.py:1001-1036`).
3. **Mana stays in the pool forever** (`game.py:1367`, no caller). Every land is also an action button. Because those buttons count as "actions", the "pass when I have no actions" auto-pass never fires while you have an untapped land (`frontend/src/stores/gameStore.ts:332-336`), so you click Pass about 10 times a turn.
4. **A refused or no-op action silently counts as your pass.** The priority loop turns it into a pass (`priority.py:348-374`) while the server answers "Action accepted" (`session.py:1111`).
5. **Flash does nothing** (`priority.py:2067`), so Aang's Iceberg and the Faerie deck's flash creatures are sorcery-speed only.
6. **Trample does no damage through a single blocker; menace can be blocked by one creature** (probe 4).
7. **Lands in hand tap for mana or fetch** (probe 4): Demolition Field, Evolving Wilds, Fabled Passage and 6 others.
8. **A counterspell can be cast with no spell to counter** (probe 3).
9. **Cards that do nothing look like cards that work.** Seam Rip ×4 and Soul-Guide Lantern ×3 in the default deck; Marang River Regent's bounce; Tersa's loot; Burnout Bashtronaut's "{2}: +1/+0".
10. **The deck picker is noisy.** 46 decks, many with the same label ("UB · Midrange" five times). The "Standard" Mono-Red Aggro is Temporal Horizons custom cards.
11. **The Draft page shows a fake "Live now" MTG match** (`Home.tsx:531-567`). The engine rack claims "12 real Standard sets", "~3,450 cards" and completeness 96 (`components/lab/engineMeta.ts`).

**Rules page, wiki, introduction.**
- **Rules page:** the `?` slide-over, `RulesSheet` (`frontend/src/components/lab/RulesSheet.tsx`), renders `frontend/src/data/rulesSheets/mtg.md`. That is 161 words: zones, turn structure, win condition, the stack. It says "Twelve real Standard sets" (15 are loaded) and says nothing about attacking or blocking.
- **Card browser:** `/gatherer` lists every set with art and text, but gives no keyword glossary and no sign of which cards work.
- **No** manual, wiki of mechanics, or introduction exists.
- **Copy conflict:** the Draft page and the front door both say "No metas, no tutorial" (`Home.tsx:448-449`, `FrontDoor.tsx:143`), which conflicts with the owner's 2026-12-12 ask for a two-screen introduction.

## 7. Units of work, smallest first

Each unit is one agent, a few hours, and ends green on `scripts/ci_quick.sh mtg`. "Probe" means a seeded one-game run like `probe_game.py`.

1. **Delete the dead code in §5 rows 1–11** (scripts, Phyrexian frame, dead AI functions, assert-less tests, stale strategy doc). Proof: `git grep` empty; `ci_quick mtg` green; `npm run build` green. Depends on nothing.
2. **The bot never plays a pure mana ability as an action.** Filter in `_score_actions_staged`; mana is paid at cast. Proof: scenario test where only mana abilities are legal → PASS; the probe trace shows no "Activate Mountain". Depends on nothing; must ship before unit 3.
3. **Empty mana pools at the end of each step and phase** (CR 500.4), in `TurnManager` step transitions. Proof: test that taps in main 1 and finds the pool empty at combat; the probe can no longer cast Ugin off two lands. Depends on 2.
4. **Hand-zone abilities only from `setup_in_hand`.** Gate `priority.py:1557-1564` on abilities registered for the hand. Proof: test that Demolition Field and Evolving Wilds in hand offer nothing, while a cycling card still offers Cycle. Depends on nothing.
5. **Trample and menace.** Lethal damage to the blockers first (1 if deathtouch), the rest to the player; menace needs two or more blockers. Proof: the probe 4 cases as unit tests (5/5 vs 1/1 → 4 to face; a lone blocker on menace is refused). Depends on nothing.
6. **Flash** in `_can_cast`. Proof: test casting Aang's Iceberg in the opponent's end step. Depends on nothing.
7. **Target legality at cast.** A spell with a required target needs one (No More Lies with an empty stack is not offered). Proof: test on the legal-action list. Depends on nothing.
8. **Refused actions return a reason** to the client instead of becoming a pass. Proof: session test where an illegal cast gives (False, reason) and priority stays. Depends on nothing.
9. **Server combat.** The human declares attackers and blockers through a pending request; AI seats use `AIEngine.get_attack_declarations` / `get_block_declarations`; delete `_get_attacks` / `_get_blocks`. Proof: session test where the human attacks with a subset, the AI declines a losing attack, and blocks follow the declaration. Depends on 5.
10. **Client combat.** Toggle attackers, then Confirm; assign blockers by click or drag; show the reason when the server refuses. Proof: vitest on `GameBoard` and the store, plus one headless request test. Depends on 9.
11. **Human mulligan and choice of cards to bottom** (reuse the `MCMulliganModal` pattern). Proof: session test plus vitest. Depends on nothing.
12. **MTG game log.** The MTG adapter returns True; the session writes cast, resolve, attack, block, damage, death and life entries; drop the sample pipeline fallback for MTG. Proof: test that after a cast and a combat, `game_log` holds those entries. Depends on 9.
13. **Mana abilities leave the action list in the client.** Lands show a tap state only; auto-pay stays; "no actions" auto-pass works. Proof: vitest that a state with only mana abilities auto-passes. Depends on 2 and 3.
14. **Deck census test and Draft deck list.**
    - A test fails when a Draft deck holds a card that needs code and has none, or whose effects all `return []`.
    - Cut the picker to a short list of working pinnacle decks with distinct names.
    - Delete the inert stub registrations.

    Proof: the test, run against the new list. Depends on nothing; it gates units 15–20.
15. **Wire the default pair's broken cards**, one card per sub-unit: Seam Rip, Soul-Guide Lantern, Marang River Regent (ETB and adventure), Tersa Lightshatter, Burnout Bashtronaut (speed), Ugin (cast trigger and loyalty). Proof: `/test-interceptors` effect tests plus a `/card-fire-debug` fire check in a seeded game. Depends on 14.
16. **Card profiles.** An offline Haiku pass writes a committed JSON per Draft-deck card; a validator checks each claimed role against a fire test; replace the text-keyword classifiers in `engine.py` and `midrange.py`. Proof: test that every Draft card has a validated profile; existing AI scenario tests still pass. Depends on 14.
17. **Combat solver** (abstract model, attack subsets × best blocks, double blocks, first strike, deathtouch, trample, menace, lifelink). Proof: 15 or more combat puzzles with known answers added to `src/ai/benchmark_scenarios.py`. Depends on 5 and 9.
18. **Main-phase planner** (land plus affordable spell sequences, hold-mana option, coloured mana). Proof: scenario tests: Azorius holds No More Lies on red's turn rather than tapping out; red curves out; Lynx waits for their nonbasics. Depends on 2, 3, 7 and 16.
19. **Deck plans and role.** Per-deck plan JSON (offline Haiku, cached), beatdown/control from clocks, burn face-or-creature by race math, mulligan rule per deck; the server picks the plan from the deck, not Midrange. Proof: scenario tests and a mulligan test set. Depends on 16.
20. **Determinized risk.** Sample opponent hands from list minus seen to price tricks, counters into open mana, and overextending into Day of Judgment. Proof: scenarios where the bot holds back when the samples show wrath risk. Depends on 17 and 18.
21. **Measurement.**
    - Seeded, paired gauntlet: new bot vs the current bot on 4–6 matchups, both seats, same seeds; trust only deltas over 15 points.
    - Puzzle score.
    - An expert proxy: a strong LLM pilot through `scripts/play/mtg_codex_match.py` or ultra-loop, over N games against the new bot.

    Proof: a committed report. Depends on 17–20.
22. **Card faces.** Hand cards show cost, name, type and rules text without reminder text. Full text and reminder text go in the hover/right-click panel (flavor too, if a set ever carries it). The battlefield shows keyword icons plus P/T. Proof: vitest that a hand card face is at most a set number of words and the detail panel shows the full text. Depends on nothing.
23. **Rules page and wiki.**
    - Rewrite `rulesSheets/mtg.md` to what is true.
    - A generator script builds a read-only wiki of the Draft decks' cards, each with a works/partial status from the census, plus a keyword glossary with exact engine behaviour.

    Proof: test that every keyword on a Draft card has a glossary entry and every page names its source card. Depends on 5, 6 and 14.
24. **Two-screen introduction.** Screen 1: a turn (land, cast, attack, block). Screen 2: winning (20 → 0) and the stack in one line. Shown on the first MTG match from the Draft page; replace the "no tutorial" copy. Proof: vitest that it renders and is dismissed for good. Depends on 10.
25. **Remove the LLM-brain loop and the fake live pill; fix the rack stats** (`session.py:1407-1611, 1753-2039`, `Home.tsx:223-249, 531-567`, `engineMeta.ts`). Proof: git grep shows no callers; `ci_quick mtg` green. Depends on 21 (the new bot is the replacement).

## Doubts

- Whether the live host has `~/.hyperdraft/llm_cache`. If it does not, Hard there runs on heuristics; on this Mac it uses 4,039 gpt-4o-mini card strategies.
- I did not trace the planeswalker loyalty path end to end. The text resolver at `priority.py:2405-2448` handles only surveil, scry and draw, so Ugin's "+2: gain 3 life and draw" probably draws without gaining life.
- I did not render the client, so the ~450 on-screen words is a component-level estimate. Nor did I check whether the client shows anything during the auto-declared attack.
- Whether the "ultra" external-agent seat (Claude or Codex CLI, default Opus) should stay as a premium tier or go with the LLM-brain loop is the owner's call.
- `turn.py:_basic_combat`: whether any non-MTG mode reaches it.
- The census counts by first-seen definition. FBM's shocklands (no setup) shadowed the real-set ones in the "unwired" list, so the 47 includes custom duplicates of cards that are wired in their real-set versions.
- One seeded game per wiring is an anecdote, not a strength measure.
