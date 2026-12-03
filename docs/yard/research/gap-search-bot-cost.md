# What a turn-search bot costs per decision

Research brief for HYPERDRAFT YARD, 2026-12-02. Gap question: what one T2
decision costs with dual-use cards and chosen scry orders, and whether T2, C3
or P4 can carry Tier 1's volume. Tags: **[S]** sourced (URL inline), **[M]**
measured by me, **[I]** inferred, **[J]** my judgment. Notes:
`docs/yard/research/notes/gap-search-bot-cost.notes.md`. The bot ladder and
sample sizes are in `auto-balance.md`; the 10 µs per-action target is in
`tech-core.md`.

## Findings

### 1. bottled_ai: exhaustive turn search, a transposition table and a cap

- [S] In combat the bot works out "the outcome ... for each of the different ways it could play its hand" ([README](https://github.com/xaved88/bottled_ai)). The code enumerates plays depth-first. Each child is a copied state plus one play, and states merge on a hash that sorts the hand, draw and discard piles ([play_path.py](https://github.com/xaved88/bottled_ai/blob/main/rs/calculator/play_path.py), `get_state_hash` in [battle_state.py](https://github.com/xaved88/bottled_ai/blob/main/rs/calculator/battle_state.py)). It plays the first card of the best line and then searches again ([executor.py](https://github.com/xaved88/bottled_ai/blob/main/rs/calculator/executor.py)).
- [S] "The bot will stop thinking after it has evaluated 11,000 battle paths ... This will often result in it just playing the card that's all the way on the right. This is an intentional trade-off vs waiting a long time." The authors say this happens most with many cards in hand, many playable, "and 3+ enemies" ([capabilities.md](https://github.com/xaved88/bottled_ai/blob/main/docs/capabilities.md)).
- [S] It avoids the two branchings YARD cares most about. Draws are not simulated: drawn cards become placeholders plus counters (`draw_cards`). Scry is not searched either: a fixed list discards Strikes, Defends, curses and statuses ([common_scry_handler.py](https://github.com/xaved88/bottled_ai/blob/main/rs/common/handlers/common_scry_handler.py)).
- [S] Its only published timings are in one pull request. Replacing a pickle deep copy with a hand-written copier cut the complex test case from "7.7 seconds approx vs 3.7 seconds", and the whole test suite from "8.3 vs 4.2 seconds". In the live game, "biggish fights" got about 20% faster, because "We're often bottlenecked by animation speed in the game itself" ([PR #18](https://github.com/xaved88/bottled_ai/pull/18), merged 2024-10-24). The authors put 1,000 games per character at "nearly 1 month of 24/7 gameplay for all 4 characters" ([winrates.md](https://github.com/xaved88/bottled_ai/blob/main/docs/winrates.md)). [I] That is about 11 minutes per run in the real game.
- [M] I reran that test state on an M4 Max with Python 3.12.12. The hand is 8 cards with 7 energy against 3 enemies. Uncapped, the search reached 14,262 distinct states in 43,541 step calls and took 2.06 s. At the 11,000 cap it made 29,897 step calls in 1.33 s, and the full handler took 1.64 s in each of three runs. That is about 45 µs per step call. The 5-card, 3-energy, 1-enemy test state needed 11 states, 22 step calls and about 1 ms.

### 2. sts_lightspeed: seed-aware MCTS with no published search timing

- [S] The README claims "1M random playouts in 5s with 16 threads" and "Tree Search (best result, knowing the state of the game's rng)". It defines neither a playout nor any search timing ([README](https://github.com/gamerpuppy/sts_lightspeed)). The code defines the playout: at the commit that added the speed line (8a7a468, 2021-09-06), `random_mt` in `apps/test.cpp` counts one random Act 1 run as a playout, with every battle and map choice in it (`RandomAgent::playoutWithBattles`).
- [S] `BattleScumSearcher2` runs UCT over a whole battle. Each simulation copies the battle with its RNG, descends the tree, expands one leaf and plays uniformly random actions to the end of the battle. Identical adjacent hand cards collapse into one action ([BattleScumSearcher2.cpp](https://github.com/gamerpuppy/sts_lightspeed/blob/master/src/sim/search/BattleScumSearcher2.cpp)). `ScumSearchAgent2` defaults to 50,000 simulations per search, 3× for bosses. After each search it plays up to 15 actions of a surviving line, or 5 along the most-visited edges, then searches again ([ScumSearchAgent2.h](https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/sim/search/ScumSearchAgent2.h)). [I] sts-rl-agent's "MCTS@50000" on "the simulator's built-in MCTS" is this default ([model card](https://huggingface.co/Jialeiv/sts-rl-agent)).
- [M] I built it with clang `-O3` and timed `ScumSearchAgent2` on one M4 Max core (Ironclad, Ascension 0, seeds from 1). I removed potions, because a random playout hung forever in `returnRandomPotion` (seen with macOS `sample`). In the verifier's rerun with potions left in, the same seed aborted with `std::bad_function_call`. The bundled `agent_mt` command also prints its simulation total from an uninitialized counter.

  | Simulations per search | µs per simulation | s per battle | s per run | Mean floor | Runs, wins |
  |---|---|---|---|---|---|
  | 100 | 4.4 | 0.001 | 0.011 | 15.6 | 10, 0 |
  | 1,000 | 4.5 | 0.012 | 0.15 | 20.3 | 10, 0 |
  | 10,000 | 4.5 | 0.13 | 2.0 | 26.2 | 5, 0 |
  | 50,000 | 5.7 | 0.89 | 16.6 | 33.2 | 5, 0 |

  [I] At the default, one search takes about 0.28 s (0.85 s for a boss), and a battle averages about 3 searches.
- [M] A uniform random playout from a battle's start took 16.3 actions over 5.4 turns: 5.1 µs, 0.31 µs per action. [I] That is about 197,000 battle playouts per second per thread, 16× the README's 12,500. The two do not compare: the README's playout is a whole random Act 1 run, timed on 2021 code.

### 3. Other published search costs

- [S] AlphaDefect (Slay the Spire 2) searches only when its policy's top candidate has probability below 0.9. Its rollout search, with at most 32 rollouts, "takes 0.7–0.9 s on average on a GPU". The information-set tree search uses 32 simulations and a value head: "Under full load a search takes about 0.15 s". Searching in boss and elite fights made a Fool run take "about 40 s instead of 8 s". The search resamples draw order and RNG. A full-foresight diagnostic gained 2.8 points (0.0 to 5.5) on 618 Act-3 positions ([paper](https://arxiv.org/html/2611.31076), §2.4 and Appendix A.2).
- [S] sts-rl-agent gives simulation counts but no times. [Mazocarta](https://arxiv.org/html/2605.08319) reports no throughput and no lookahead.
- I found no published cost per decision for any bot in a game with dual-use cards or chosen scry orders. **Unverified:** an absence cannot be confirmed. The nearest lead is Keldon Jones's Race for the Galaxy AI. That game also pays costs with cards from hand, and the verifier found no timing for its AI.

### 4. Branch counts over the noir mechanics

[M] My enumerator models a hand, not card text. Each card is held, played (paying its cost, and an attack picks one of E enemies) or spent for symbols at 0 energy, as `spire-economy.md` recommends. End turn is always legal. *Sequences* counts every action order and is the work of a search with no merging. *Step calls* counts the copy-and-act calls of bottled_ai's depth-first search with a perfect order-free transposition table, the best case. "Spire" turns off spending.

| Hand | Spire sequences | Spire step calls | Dual-use sequences | Dual-use step calls |
|---|---|---|---|---|
| Starter (2 Strike, 2 Defend, Bash), 3 energy, 1 enemy | 50 | 23 | 4,447 | 298 |
| Starter, 3 identical rats | 248 | 51 | 17,125 | 478 |
| 5 distinct (3 attacks), 3 energy, 3 enemies | 590 | 274 | 22,075 | 2,697 |
| 5 distinct, 5 identical rats | 1,520 | 168 | 50,845 | 1,562 |
| 7 distinct, 5 energy (2 drinks), 3 enemies | 80,740 | 5,490 | 10.9 M | 77,139 |
| 8 distinct, 7 energy, 3 enemies | 1.24 M | 16,106 | 210 M | 284,688 |

- [I] Dual use multiplies step calls by 9 to 18 and sequences by 33 to 170. Identical enemies must merge in the hash: 5 rats give 50,845 sequences but only 1,562 step calls.
- [M] Merging in real play is worse than this ideal. Modelled the same way, bottled_ai's 8-card test hand needs 3,284 states and 15,189 step calls. This counts Strike+ apart from Strike, as bottled_ai's hash does. An earlier draft merged them and got 1,627 and 7,836. The measured search needed 14,262 states and 43,541 step calls: 4.3× the ideal states and 2.9× the ideal step calls. Order changes the numbers: Vulnerable before Strikes, block, draws. The table still cut step calls 18× below the 808,771 raw sequences.
- [M] Stacked scry adds a choice after each reveal. In card-craft R4, each of N new cards goes anywhere in a window of W, and then any of them can be discarded. That gives (W+N)!/W! × 2^N choice sequences: 48 for scry 3 into an empty window, 960 for 3 into 3, and 26,880 for 4 into 4. Distinct final windows are fewer, because a discarded card's slot does not matter. They number Σₖ C(N,k)·(W+k)!/W!: 16, 193 and 2,721. Inserting one card at a time and taking the best slot each time (R4's insert action) evaluates 9, 18 and 30 options.
- [I] Scry order changes only future draws. A bot that scores the end of this turn cannot tell two orders apart unless its evaluation scores the window itself.
- [S/I] Adjacency makes hand order part of the state (card-craft R5). bottled_ai's sorted-hand hash would then merge states that differ, when duplicate cards, slides or draws leave the same cards in a different order. Edge and neighbor effects also make the outcome depend on play order. In the worst case nothing merges, and the 7-card, 5-energy, 3-enemy hand has 80,740 play sequences even without dual use, against 5,490 step calls with merging.
- [I] Dual use costs nothing extra under one rule condition. In `dual-use-systems.md` recommendation 7 a spent card goes to the discard pile like a played card. In Spire, "Cards in hand are shuffled into the discard pile" at end of turn unless retained ([Mechanics](https://slaythespire.wiki.gg/wiki/Mechanics)) [S]. If spending has no side effect, holding a card is then never better than spending it. A turn plan then reduces to choosing what to play, and every other card is spent, so the dual-use column collapses to the Spire column. The reduction breaks in five cases:
  - Spend order matters when surplus symbols are lost at a step boundary. Dual-use rec 7 makes that the default.
  - Spend-triggered effects create order. So do play effects that read case progress.
  - Holding has an effect that can beat spending. Spire's Ethereal exhausts a card held at end of turn, and Retain cards grow while held. Effects that punish holding, such as Burn, only favor spending more.
  - Dual-use rec 7's preparation option puts spent cards on the draw pile in an order the player picks.
  - A one-card pocket adds k+1 end-of-turn options.

### 5. Cost per decision and per run

[S/M] Cost per step call: bottled_ai's Python about 45 µs, sts_lightspeed's C++ 0.3 to 0.65 µs per action, YARD's target at most 10 µs, and tech-core's toy loop about 0.2 µs.

[I] One T2 decision (a full turn plan, ideal merging, 10 µs per step):

| Hand | Spend the rest | Dual use searched |
|---|---|---|
| 5 distinct, 3 enemies | 2.7 ms | 27 ms |
| 7 cards, 5 energy | 55 ms | 0.77 s |
| 8 cards, 7 energy | 0.16 s (0.46 s at 2.9× real merging) | 2.8 s (8.2 s) |

[I/J] Per run, I assume 120 turns: about 20 encounters of 6 turns (`dual-use-systems.md` targets 5 to 7). I assume 80% small and 20% big hands, plus 1.5× for searching again after draws and reveals. On those assumptions:

- T2 with spend-the-rest costs about 2.4 s per run per thread at 10 µs per step and 0.5 s at 2 µs. Searching dual use instead costs about 32 s and 6 s.
- The 250,000 runs of Omit/Prefer for 100 cards at 1,251 per arm take 12 hours on 14 workers at 10 µs (2.3 hours at 2 µs). Searching dual use stretches this to 6.5 days. The 100 cards are an assumption. The BRIEF's standard pool is 80 cards and 30 relics, and the owner allows both to grow. spire-economy proposes 90 to 100 cards and 50 to 60 relics. Each 10 more cards, or relics if they get Omit/Prefer arms too, add about 1.2 hours at 10 µs. 100 cards and 60 relics would take about 19 hours.
- C3 (ISMCTS, 1,000 iterations, greedy rollouts of about 200 steps, one decision per turn) costs 0.4 to 2 s per decision and 2.4 to 12 s per encounter. `auto-balance.md` defines C3 with T2 rollouts, not greedy ones. A T2 rollout over the remaining 3 or so turns costs about 4,000 step calls (spend-the-rest, ideal merging), 20× a greedy rollout. C3 as auto-balance defines it then costs about 8 to 40 s per decision and 50 to 240 s per encounter.
- P4 simulates 4 options × 8 seeds × 2 encounters with T2 at each of about 30 run decisions, so it costs 1 to 4 minutes per run.

## What this means for YARD

1. **Make spend-the-rest a rule property, and test it.** [J, from F4, F5] Spent and unplayed cards share the discard, spending is free, and only rare cards trigger on spend. T2 then enumerates what to play and spends the rest, at Spire's cost. Tag every card whose spend has a side effect, and every card whose holding has one that can beat spending (Ethereal-style exhaust, Retain-style growth). T2 switches to full dual-use enumeration only for hands holding a tagged card. Tier 0 asserts that spend-the-rest matches the full enumeration on random hands without tagged cards.
2. **Resolve spends as one batch.** [J, from F4] The core assigns the turn's spent symbols to case steps in the best order, so spend order never matters, and no player loses a symbol by clicking in the wrong order. Settle the pocket card (dual-use rec 8) as an end-of-turn choice, never inside the tree.
3. **Keep scry out of the turn tree.** [J, from F1, F4] Each reveal is its own decision. Insert one card at a time, scored by a window-value term: the next hand's expected damage and block, its symbols against the current step, and adjacency. Without that term T2 cannot value Legwork, and the archetype is dead at the AI level, as bottled_ai's fixed-list scry would make it. Check C3 on sampled turns to see whether greedy insertion loses value.
4. **Hash hand order only where content needs it.** [J, from F4] Edge-only effects (Outcast-style commons) allow a cheaper hash of left card, right card and a sorted middle. That hash is not exact. With duplicate cards it merges hands whose middles differ in order, and the middle order decides which card reaches an edge next. Use it only where Tier 0 shows it picks the same plans as the full-order hash. Neighbor effects (rares) force the full order. Enemies with equal state merge. Record each content pack's mean step calls per decision as a cost metric.
5. **The volume bot is T2 plus a cheap run policy.** [J, from F5, F3] P4 at 1 to 4 minutes per run cannot carry per-card pairs. Use P4 for archetype viability (auto-balance's 1,000 runs for each of 5 archetypes, about 5 to 23 hours on 14 workers) and calibration. Use C3 for encounter audits: auto-balance's 400 sims × 3 decks over the BRIEF's 35 encounters is 42,000 encounter plays, about 2 to 10 hours with greedy rollouts. With auto-balance's T2 rollouts the same audit takes about 2 to 8 days. So run the audit volume with greedy rollouts, and use T2 rollouts on a sample to check that greedy ones do not shift the verdicts. Distill P4's run decisions into a scorer for volume runs. sts-rl-agent shows a learned run policy works, though it trained its policy with REINFORCE rather than distilling a search. Per-tier offer runs (2,000 to 3,000) cost minutes.
6. **Cap with a beam, not the rightmost card.** [J, from F1] Fall back to the best k partial plans under the static evaluation, and log the cap-hit rate per card and per encounter. A card that keeps hitting the cap is also a proxy for analysis paralysis (dual-use rec 13). Search the full tree only when greedy's top two plans are close, as AlphaDefect searches only uncertain decisions.
7. **Add a phase-3 cost gate.** [J, from F2, F5] On real content, budget T2 at 2.5 s per run per thread or less, and measure step calls per decision as well as µs per step. If a run goes over, cut the per-step cost first (tech-core's typed clone measured 0.39 µs, or undo instead of copy). Move to a native hot path only after that; sts_lightspeed shows C++ at 0.3 to 0.65 µs per action.
8. **Keep search honest.** [J, from F2, F3] No bot reads the seed. Treat draws mid-turn as chance with a few samples, or as bottled_ai's placeholders. AlphaDefect's 2.8-point foresight gain measures that bias for one search: 32 simulations limited by a value head, on Act-3 positions. The paper says its value estimates, not hidden information, limit that search. A rollout search that plays the true RNG to the end of the battle, as sts_lightspeed's does, can exploit foresight more. Measure YARD's own gap (seeded against resampled T2 and C3) and do not assume 2.8 points.

## Risks and unknowns

- [J] The per-run figures rest on assumptions: 120 turns, an 80/20 split of small and big hands, and 1.5× for searching again. Turns per encounter come from a target, not data. **Unverified:** no source gives 20 encounters per run. spire-economy rec 6 counts about 27 encounters in a winning run, so a full run is about 160 turns and costs about 35% more. 20 may fit the mean over runs that die early, but nothing has measured that.
- [M] Ideal merging understated bottled_ai's real search by 2.9× in step calls and 4.3× in states. YARD's factor is unknown until its effects exist, so the per-run cost could be about three times the table or more.
- [I] The 10 µs per step is a target. Nobody has published a JavaScript deckbuilder's speed (tech-core).
- [M] My sts_lightspeed timings ran without potions, on one machine, with 5 to 10 runs per setting. The agent won 0 of 30 runs. [I] That is consistent with sts-rl-agent's 6% (mean floor 31.2) for stock heuristics at MCTS@50000 with random map paths, which I take to be this agent, but my sample is small.
- [S] bottled_ai publishes timings only in PR #18, from unnamed machines. The ~11 minutes per run includes game animation.
- [I] Spend-the-rest assumes spending never hurts. A case step whose completion triggers a worse step, or enemies that react to symbols, would break it. Tier 0 must check it.
- [J] Greedy scry insertion may misorder cards whose value depends on each other (two adjacency partners). Its loss is unmeasured.
- I found no source for bottled_ai's cost per decision in the live game, for sts_lightspeed's search speed, or for any dual-use deckbuilder bot. **Unverified:** these are absences. The timings in F2 and the counts in F4 are my own measurements. A verifier reproduced them (see Verification).

## Verification

An adversarial pass on 2026-12-02 checked the load-bearing claims against their sources and reran every measurement. It used bottled_ai at master 7b47a877, sts_lightspeed at master 7476a819, and the same M4 Max.

| Claim | Checked against | Outcome |
|---|---|---|
| 1. The 11,000-path cap and the rightmost card | capabilities.md; `get_paths_bfs` and `executor.py` | Confirmed, quotes exact. The cap counts distinct explored states. The last play pushed is popped first, so a capped search mostly explores lines that start with the rightmost card. |
| 2. PR #18 timings and the rerun | PR #18 body, review and comments; rerun of `complex_case.json` and `basic.json` | Confirmed: 7.7 to 3.7 s, merged 2024-10-24. Rerun: 14,262 states, 43,540 search step calls plus 1 in the executor, 2.03 s uncapped, 1.33 s capped, 45 µs per step. The handler took 1.69 to 1.77 s against the brief's 1.64 s. basic: 11 states, 22 step calls, 1 ms. Corrected "only published timing": the PR also gives the full suite (8.3 to 4.2 s), and a maintainer reports about 20% on their machine and 50% in CI. |
| 3. No scry search, no draw simulation | `common_scry_handler.py`; `draw_cards` and `scry` in `battle_state.py` | Confirmed. Drawn cards are unplayable `CARD_FROM_DRAW` placeholders. The calculator's `scry` only counts. |
| 4. sts_lightspeed README, defaults and timings | README; `ScumSearchAgent2.h/.cpp`; `BattleScumSearcher2.cpp`; `apps/test.cpp`; README git history | Defaults confirmed (50,000, 3× boss, 15 and 5 steps), as is the uninitialized `simulationCountTotal`. Timings reproduced with the author's probe binary over clean source at 7476a819: 4.2, 4.4, 4.5 and 5.6 µs per simulation, floors 15.6, 20.3, 26.2 and 33.2 (identical), 16.3 s per run at 50,000. Random playout: 16.3 actions, 5.4 turns, 5.06 µs, 0.31 µs per action. Corrected the playout inference into a sourced fact: the 2021 `random_mt` counted one random Act 1 run as a playout. The binary was not rebuilt independently, and the potion hang was not reproduced (that seed aborted instead). |
| 5. AlphaDefect | arXiv 2611.31076, §2.4 and Appendix A.2 | Confirmed verbatim: 0.9 threshold, 32 simulations, value head, "0.7–0.9 s on average on a GPU", "about 0.15 s" under full load, "about 40 s instead of 8 s", 2.8 points (0.0 to 5.5) on 618 Act-3 positions of the Fool. Recommendation 8 overread the 2.8 points as the bias of any seed-aware search; the paper ties it to a value-limited search. Rewritten. |
| 6. Dual use multiplies step calls 9 to 18× | The author's enumerator rerun, and an independent recount written from scratch | The author's rerun reproduces all six table rows, and the independent recount matches the five it covered (all but the 8-card row) exactly. The ratios hold under the model. Corrected the bottled_ai comparison: the model merged Strike+ with Strike, which bottled_ai's hash keeps apart. The ideal becomes 3,284 states and 15,189 step calls, and real merging is 2.9×, not 5.6×. F5's 8-card row and the Risks bullet changed with it. |
| 7. Spend-the-rest dominance | dual-use rec 7; Spire wiki Mechanics | Quotes confirmed. The logic holds, but the brief left out some cases where holding is not dominated: hold effects such as Ethereal and Retain, play effects that read case progress, and rec 7's own preparation option. Added to F4 and recommendation 1. |
| 8. 250,000 runs, 12 h against 6.5 days, P4 at 1 to 4 min | auto-balance (1,251 per arm, 1,000 runs per archetype, 400 sims × 3 decks); tech-core (10 µs, 14 workers, 0.39 µs clone, 0.2 µs toy step); BRIEF (35 encounters, 80 cards and 30 relics); card-craft (5 archetypes) | The arithmetic recomputes: 2.37 s and 31.6 s per run, 11.8 h, 2.3 h, 6.5 days, 0.76 to 3.8 min, 4.5 to 22.6 h, 42,000 encounter plays. Inputs that stay unverified: 100 cards, 20 encounters and 120 turns per run, the 80/20 hand split, 1.5× replans, ideal merging. Added the pool-size scaling the owner's larger card and relic pool implies. |

Other checks:

- Scry counts: brute force over R4 confirms 48, 960 and 26,880 choice sequences. These are not distinct outcomes, which number 16, 193 and 2,721. Corrected in F4. Recommendation 3 stands, since greedy insertion still needs only 9 to 30 evaluations.
- C3's greedy rollouts disagree with auto-balance's definition (T2 rollouts), which costs about 20× more. Added to F5 and recommendation 5.
- Recommendation 4's left, right and sorted-middle hash is lossy with duplicate cards. Marked approximate.
- Confirmed: sts-rl-agent's MCTS@50000 and @2000, the 31.2-floor and 6% baseline with a random map, and no timings. Mazocarta has no throughput and no lookahead. The Spire wiki's end-of-turn discard quote. bottled_ai's "nearly 1 month of 24/7 gameplay" for 1,000 games per character, which gives 10.8 min per run.
- Still unverifiable: that sts-rl-agent's MCTS is `ScumSearchAgent2` at its default; the absences in F3 and Risks; turns and encounters per run.
- Not fixed here: `notes/gap-search-bot-cost.notes.md` still carries the old 1,627-state model and the 5.6× and 8.8× factors.
