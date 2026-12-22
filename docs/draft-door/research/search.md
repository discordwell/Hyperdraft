# Search bots for hidden-information card games: what the research measured

Scope: how strong non-LLM bots for card games with hidden information are built, what each method achieved, and what that means for ten games on one slow Python engine. Method: primary papers, competition result slides, and the source or docs of open-source bots (listed under Sources, with what was read), plus one timing probe of this engine. Claims are tagged. **measured** means the source ran it. **argued** means the source reasons it without a test. **ours** means it is inferred here.

## Bottom line

1. **Own-turn search with a good evaluation won most of the time.** In the Hearthstone AI Competition, the 2019 and 2020 premade-deck tracks were won by a pruned search over the bot's own turn, scored by a heuristic end-of-turn evaluation ("dynamic lookahead"). MCTS entries finished close behind [S4, S5] (measured). In Legends of Code and Magic (LOCM), search agents won every edition on game version 1.2: depth-3 alpha-beta, then MCTS, then flat simulation [S1] (measured). The players named move ordering and pruning, plus lethal detection, as their largest gains [S1] (reported by players).
2. **Hidden information is handled well enough by sampling.** A bot deals the unseen cards consistently with what it knows, searches each deal as if the cards were face up, and combines the results. In Magic and Hearthstone studies, 10 to 40 deals per decision were enough [S7, S11] (measured). Information-set MCTS (ISMCTS) beats this only where hidden information decides the game, and only with seconds of compute per move [S6] (measured).
3. **Those budgets assume simulators two to four orders of magnitude faster than ours.** The Magic study ran 10,000 simulations per decision in 0.2 to 1 s of C# [S7]. One Hearthstone study's C++ simulator ran 10,000 full games per second [S12] (measured). In this engine, one Hearthstone turn takes 0.3 to 26 ms, and one state copy takes 5 to 7 ms (measured here, one game, section 4). That puts our engine at roughly 4 to 40 games per second per core. The figure is ours, derived from the probe.
4. **This engine cannot run any search correctly yet.** In a `copy.deepcopy` of a Hearthstone state, every interceptor closure that holds a card object still points at the original game's card, never at the copy's: 24 to 30 of 57 to 63 interceptors in each of three runs (measured here). A search that plays a copied state forward would run card effects against the live game's objects.
5. **Deep RL won where teams brought large training compute.** LOCM 2022 and the 2026 Pokémon TCG Kaggle challenge were won by RL policies [S1, S34] (measured, the second as reported by a participant). Training Yu-Gi-Oh agents on many decks "typically" takes "8x4090 GPUs and 128-core CPU for a few days" [S31] (the author's statement). None of this fits a slow Python engine on a shared box. A pure-policy RL champion (ByteRL) also turned out exploitable [S23] (measured).

## 1. Methods and what they achieved

### 1.1 Determinization: PIMC, flat Monte Carlo, ensemble determinization

Perfect Information Monte Carlo (PIMC) samples a "world" (a full deal of the hidden cards) consistent with what is known. It solves or searches that world as a perfect-information game, repeats over many worlds, and plays the move that wins most often [S9] (definition). It made the first expert-level Bridge program (GIB) and Skat program (Kermit) [S8, S9].

- **Why it works despite known flaws.** Frank and Basin named two failure modes (cited in [S6, S8]). Strategy fusion is when the search assumes it can act differently in states the player cannot tell apart. Non-locality is when it ignores what the opponent's past moves reveal. Long et al. built synthetic trees and showed that PIMC loses little when leaf correlation is high, meaning sibling end positions tend to share one outcome [S8] (measured on synthetic trees). They measured Skat and Hearts at leaf correlation 0.8 to almost 1.0 and disambiguation near 0.6. There, PIMC loses about 0.1 points per game against an equilibrium player, on a payoff scale of -1 to 1 [S8] (measured). In real Skat endgames with three tricks left, PIMC lost 0.42 tournament points per deal against a CFR solution over 3,000 unresolved deals. Only 15% of games are still unresolved at that point, so the average loss is 0.063 points per deal, against a standard deviation of 778 over a 180-deal tournament [S8] (measured).
- **Ensemble determinization in Magic: The Gathering (MTG).** Cowling, Ward and Powley used a creature-and-land subset of MTG [S7]. MCTS over the true chance tree ("all possible deals") won 23% against their expert rule-based player and 38% against a weaker one (measured). Splitting a fixed budget of 10,000 simulations across separate determinized trees worked best at 20 to 100 trees of 100 to 1,000 simulations each, and they chose 40 trees × 250 (measured). With 100,000 simulations, the best split again had 100 to 1,000 simulations per tree (measured). The authors conclude that extra budget is better spent on more deals than on deeper trees (argued from that result).
- **Commercial flat Monte Carlo.** AI Factory's commercial Dou Di Zhu agent used "flat Monte Carlo evaluation coupled with hand-designed heuristics" and "only a small number of Monte Carlo simulations". With 100 times its shipped budget, it played on par with determinized UCT and ISMCTS [S6] (measured).

### 1.2 Information-set MCTS (ISMCTS) and what followed

ISMCTS grows one tree whose nodes are information sets, the states a player cannot tell apart. Each iteration samples one determinization and descends only through moves legal in it. Statistics pool across deals, and strategy fusion shrinks [S6].

- **On par where hidden information rarely matters.** On 5,000 Dou Di Zhu deals played 75 times each, determinized UCT won 43.6%, ISMCTS 42.3%, and a cheating UCT that sees all cards 56.5% [S6] (measured). In the 1,421 deals where cheating helped significantly, ISMCTS beat determinized UCT. In the 3,562 deals where it did not, ISMCTS was slightly worse [S6] (measured).
- **Better with time where hidden information or depth matters.** In Lord of the Rings: The Confrontation, MO-ISMCTS was slightly worse than determinized UCT at 1 s per move and significantly better at 3 s or more [S6] (measured).
- **Slower per iteration.** SO-ISMCTS and MO-ISMCTS ran 2 to 4 times slower per iteration than determinized UCT. In 1 s they completed about a third as many iterations for Dou Di Zhu and LOTR:C [S6] (measured).
- **Modelling beliefs mattered little in Dou Di Zhu.** In a simplified Dou Di Zhu, the authors' earlier work found that a perfect opponent model gave "only a small increase in performance over uniform belief distributions" [S6] (measured in their earlier work, reported here).
- **Enhancements.** RAVE, which shares move values across move orders, was harmful in Hearts and in the Dark role of LOTR:C, where move order matters. MAST, LGRF and NAST learn move values for the playout policy, and they were never significantly harmful. NAST gave an improvement significant at the 99.9% level across the test games [S21] (measured).
- **Recent work.** Kowalski et al. (2026) varied how many determinization trees to keep and gave the simulation budget to the most promising tree. Some configurations gave statistically significant gains on Jaipur, Lost Cities and Splendor [S22] (abstract only, no effect sizes given).

### 1.3 What sits at the leaves: rollouts and evaluation

- **Weak rollouts beat strong ones in Magic.** Playouts driven by the weaker "reduced rules" player beat playouts driven by the expert rules player by about 10 percentage points in most configurations [S7] (measured). The authors explain that the weaker policy focuses the playouts without fixing their outcome [S7] (argued).
- **Better rollout policies help when they are cheap.** A learned high-level card-play policy in Hearthstone rollouts won 57.2% against the same search without it, at 10 s per move. Those rollouts were 5 to 10 times slower than plain ones [S11] (measured).
- **Value and simulation heuristics.** Świechowski et al. added a value network and a simulation heuristic to Hearthstone MCTS, at 0.5 s per move. The second player's win rate against plain MCTS rose from 26.5% in the plain mirror to 46.8% to 56.1% [S12] (measured, Zoo Warlock against Cube Warlock only).
- **Full rollouts are noisy.** The LOCM organizers wrote that "full rollouts are too noisy", so search is usually paired with a state evaluation [S1] (argued). Most top LOCM and Hearthstone entries cut the search at the end of the turn, or a turn later, and scored the state there [S1, S4, S5, S13] (measured as the observed designs).

### 1.4 Long turns: pruning, decomposition and macro-actions

A turn in Hearthstone or MTG is a sequence of actions. Turns usually "lead to over 10,000 different game scenarios" before the opponent acts [S11] (argued).

- **Pruned search over the turn.** BotHeimbrodt ("Pruned BFS + Heuristics") won the 2019 premade track with 57.66%. AlvaroAgent (MCTS) took 55.22% and BestChildAgent (pruned BFS) 50.00% [S4] (measured, 300 games per pairing). The 2020 slides call the 2019 winner's method "dynamic lookahead". Dynamic lookahead variants took the top three places in both 2020 tracks [S5] (measured).
- **Binary decomposition and dominated-move pruning in MTG.** The authors split each multi-card decision into yes/no choices per card (BT) and pruned dominated moves (MP). Together these brought determinized MCTS from 43.9% to about 50% against the expert rules player at 10,000 simulations, in 0.17 to 0.27 s per move [S7] (measured). BT alone was more than three times faster per move than the other variants. Without BT, raising the budget to 100,000 simulations did not help (37.3% to 47.2%), and with BT it gave 51% to 52% [S7] (measured).
- **Portfolios of scripted partial turns (Prismata).** Hierarchical Portfolio Search (HPS) asks a few scripts per turn phase for candidate moves, then searches over the combinations with UCT or alpha-beta [S18]. With 100 ms per decision, UCT over the portfolio beat the 2-ply alpha-beta "Expert" bot 67.3% of the time and the "Medium" bot 96.4% [S18] (measured). The shipped bot, UCT with 3 s per turn, played about 200 ranked games against unaware humans. It reached Tier 6 of 10, the top 25% of the ladder [S18] (measured). The developers rewrote the engine in C++ for fast forward simulation and backtracking [S18].
- **Dominance pruning (Slay the Spire).** Removing states strictly worse than another state cut 90% to 94% of the states considered, about a tenfold speedup [S29] (measured by the author).
- **Evolving the whole turn.** Online Evolutionary Planning evolves the turn's action sequence against a state-evaluation fitness. In Hero Academy it "is able to search the space of plans more efficiently than any of the tested tree search methods" [S19] (abstract only).
- **Chance bucketing.** Zhang and Buro grouped card draws by mana cost and pre-sampled 1 to 2 outcomes per chance node. Their determinized UCT then rose from 60.1% to 72.3% against Silverfish at 5 s per move [S11] (measured).

### 1.5 Opponent-hand modelling

- **Large gains in Skat, where the bidding reveals a lot.** Over a 36-game series, Kermit scored 996 points with inference for both soloist and defenders, and 779 points with no inference (1,600 games each). In Skat clubs, 950 or more is regarded as strong [S9] (measured). Later card-location inference learned from human games raised soloist win rates from 78.0% to 81.5% in suit games and from 59.0% to 64.0% in null games. Grand games did not change [S10] (measured).
- **Hearthstone, from replays.** A bag of card bigrams trained on 45,000 replays and tested on 5,000 predicted which card the opponent would play later in the game. Its top-ranked prediction was right up to 96.2% of the time at turns 3 to 5, falling to 47.5% by turn 10 [S14] (measured). Dockhorn, Frick, Akkaya and Kruse used the same co-occurrence idea to sample opponent hands for an ensemble of MCTS searches. Their slides conclude it is "nearly as powerful as knowing the real gamestate" [S15] (measured, numbers not extracted). Frick and Akkaya won the 2018 premade track with 76.0% [S3].
- **A cost where search time is short.** In LOCM, ProphetCoac added hand prediction to the winning Coac bot. It "did not improve but actually reduced the overall win rate, most likely due to less time available for search" [S1] (measured, cause argued). Chad, which used MCTS with hand prediction, won LOCM at COG 2020 [S1].
- **Library sampling in Magarena.** Magarena's honest (non-cheating) MCTS for MTG was weak until it used "a random selection of the opponent's library as the opponent's hand" in its playouts. Its level-8 honest MCTS then outperformed the level-8 cheating minimax [S25] (measured by the developer, numbers not given).

### 1.6 Cheap learning on top of search

- **Evolving the weights of a one-step greedy bot.** EVA scores each action by a weighted change in hero and minion values, with 21 weights. The weights were evolved by competitive coevolution. It finished 2nd of 33 in the 2018 premade track, with 74.2% [S16, S3] (measured).
- **Linear beats tree-shaped evaluators.** In LOCM, linear weight vectors averaged a 42.9% win rate in the cross-representation tournament. Binary-tree evaluators averaged 33.8% [S17] (measured).
- **Tuned features are common in LOCM.** Several LOCM entries tuned handcrafted features with Bayesian optimization or harmony search (ReinforcedGreediness, Chad, Inspirai) [S1] (reported designs).
- **Iterated value learning.** Hearthstone MCTS generated games, a value network was fitted to them, and the improved bot generated better games, for 64 iterations. The network predicted the winner with 0.775 accuracy for the first player and 0.794 for the second [S12] (measured).
- **Expert Iteration (ExIt).** ExIt alternates tree search (the expert) and a network that imitates it (the apprentice). The apprentice then guides the next round of search. Trained from scratch, it beat MoHex 1.0 at Hex [S20] (measured, a perfect-information board game).
- **Imitating humans did not help.** In Slay the Spire, more accurate models of human card picks played worse. The simplest "learned tier list" did best, and it still lost to a hand-crafted list. A learned leaf evaluator's apparent gain disappeared at a larger budget and sample [S29] (measured by the author, 30 to 50 seeds per arm).

## 2. Evidence by game and competition

### Hearthstone AI Competition (SabberStone, C#)

Agents saw a partial-observation game state and had "60s of computation time" per turn under the 2019 rules [S2]. The LOCM organizers give the budget as 30 s per turn [S1].

| Year, track | Winner (method) | Win rate | Next places |
|---|---|---|---|
| 2018 premade | Frick, Akkaya | 76.0% | EVA (evolved greedy) 74.2%; Bornemann 72.5% |
| 2018 user deck | Wagner (Jade Druid) | 95% | Frick, Akkaya (Warlock) 88% |
| 2019 premade | BotHeimbrodt (pruned BFS + heuristics) | 57.66% | AlvaroAgent (MCTS) 55.22%; BestChildAgent (pruned BFS) 50.00%; Tyche B (MCTS) 37.11% |
| 2019 user deck | MCGSAgent (ISMCTS + sparse sampling, Choe and Kim) | 79.57% | JadeDruidBot (EA) 77.92%; Tyche (MCTS) 76.35% |
| 2020 premade | MyAgentSebastianMiller2 (dynamic lookahead) | 72.34% | two more dynamic lookahead bots, 70.91% and 68.71% |
| 2020 user deck | DrunkenAggroWarriorAgent (dynamic lookahead) | 65.47% | dynamic lookahead bots, 63.23% and 59.76% |

Sources: [S3, S4, S5], with the MCGS description from [S1]. The 2018 slides list the top agents' methods only as a group: "simulation-based search algorithms, such as MCTS, or trained an evaluation function using evolutionary algorithms" [S3]. In 2020, some agents "have been disqualified since they were too generous" with the time limit [S5].

- **Silverfish**, a community bot, has an expert-tuned end-of-turn evaluation, move pruning, an opponent model and a 3-turn expectimax. It "can beat rank-10 players" [S11] (claim reported by Zhang and Buro).
- **MetaStone's built-in agent** "simply searches up until the end of the current move and uses a heuristic evaluation function, not even attempting to predict the opponent's move" [S13].
- **Deep RL.** A deep-RL agent beat a streamer ranked in the China league's top 10 in every best-of-five [S24] (measured, abstract only).

### Magic: The Gathering

- **Expert rules against humans.** The expert rule-based player in [S7] won 63.7% against the reduced-rules player over 10,000 games. Against 7 strong human players it won 42.1% of 114 games (measured). Determinized MCTS with BT and MP matched it at about 50%, using random-ish rollouts and no expert rules in search [S7] (measured).
- **Magarena** (open source, Java). In the developer's slides, MCTS was weaker than minimax at 1 s per move and stronger at 4 s. The relative scores were 0.88 and 1.71 for the honest bots, in a unit the slides do not define [S26]. The slides list "MCTS makes bad plays when it is losing" as an open problem [S26].
- **Later work.** Newer MTG work (2026) is RL benchmarks with masked PPO against random and heuristic agents. It reports no comparison with search [S38] (abstract only).

### Legends of Code and Magic / Strategy Card Game AI Competition

LOCM has two lanes and deterministic card effects. The only randomness during battle is deck order [S1]. The time budget was 200 ms per battle turn in version 1.5, with 1,000 ms for the first battle turn [S37]. Version 1.5 doubled version 1.2's budget [S1].

| Edition | Winner | Win rate | Method |
|---|---|---|---|
| CEC 2019 | Coac | 94.22% (runner-up 58.93%) | depth-3 minimax, alpha-beta and heuristic pruning; fixed draft order |
| COG 2019 | Coac | 89.88% | same; ProphetCoac with hand prediction 87.84% |
| CEC 2020 | Coac | 86.07% | updated card ordering |
| COG 2020 | Chad | 79.99% | MCTS with opponent-hand prediction; card weights by harmony search |
| COG 2021 | DrainPowerAggressive | 78.72% | flat simulation of own turn and opponent's reply; heuristic weights |
| COG 2022 (v1.5) | ByteRL | 84.41% | end-to-end deep RL policy |

Source: [S1], Table I. "All of them employed move pruning … most of them implemented lethal move detection" [S1]. "Only some of the agents searched through the opponent's turn … while it is beneficial to do so, it requires further pruning and heuristic evaluation" [S1] (argued). A behaviour-cloned copy of ByteRL, fine-tuned with PPO, beat it more than 75% of the time on fixed decks within 500 training episodes in several runs [S23] (measured).

### Slay the Spire (single-player deckbuilder)

- **Bottled AI** (Python) is "good old-fashioned manually constructed automated decision-making". In combat it simulates every order of playing the hand, then scores outcomes on "about 40 different values" [S27]. Win rates over about 50 runs each, October 2024: Watcher 52%, Silent 40%, Defect 33%, Ironclad 20% [S27] (measured). The authors give the 95% confidence interval for Ironclad as 8.9% to 31.1% [S27]. A third party reports that its search is capped at about 11,000 states [S29].
- **sts_lightspeed** (C++) claims "1M random playouts in 5s with 16 threads" [S28] (author's claim).

### Pokémon TCG

- **The Pokémon TCG AI Battle Challenge** (Kaggle, 2026) gave each player a 10-minute clock per match [S32]. Participants ran on "a weak CPU-only instance" in a Python container. The organizers' starter agents were rules-based action-priority scorers [S33]. A participant reports that priority agents make sequencing mistakes because they weigh actions one at a time [S33] (argued).
- **Top solutions were large-scale RL.** A participant's retrospective summarizes them as RL on Transformer policies of about 2.2M to 2.4M parameters, mostly trained from scratch. The 1st place reportedly used about 180 billion actions of training data [S34] (secondhand). That team (114th) used C++ search with AlphaZero-like learning [S34].

### Yu-Gi-Oh!

- **WindBot**, the YGOPro bot, ships one hand-written executor per deck. `Game/AI/Decks` holds 75 executor files, counted on 2026-12-12 [S30].
- **ygo-agent** trains RL agents on a C++ environment (ygoenv). Its MCTS planning is still on the roadmap. Multi-deck training "typically" needs "8x4090 GPUs and 128-core CPU for a few days" [S31].

### LLM agents (for where Haiku fits)

- **PokeLLMon**, on Pokémon video-game battles (not the TCG), reached 49% in ladder games and 56% in invited games against humans. It needed knowledge retrieval and "consistent action generation" to stop "panic switching" [S35] (measured, abstract only).
- **The PokeAgent Challenge** (NeurIPS 2025, over 100 teams) reports "considerable gaps" between generalist LLMs, specialist RL agents and elite humans in battling [S36] (abstract only).
- No source above used an LLM inside a card-game search loop.

## 3. Budgets and simulator speed

| Bot or study | Language | Simulator speed | Budget per decision | Result |
|---|---|---|---|---|
| MTG ensemble determinization [S7] | C# | 10,000 sims in 0.17 to 1.05 s, about 10k to 60k sims/s | 10,000 sims (40 deals × 250) | ≈ expert rules (49% to 52%) |
| ISMCTS [S6] | C# | ISMCTS ran a third as many iterations per second as determinized UCT | 10,000 iterations | on par to better (needs ≥ 3 s in LOTR:C) |
| Hearthstone DUCT [S11] | C# | not reported | 5 to 10 s per move, 10 deals | 72.3% against Silverfish |
| Hearthstone MCTS and value net [S12] | C++ | 10,000 full games/s (30,000 with basic cards) | 0.5 to 1 s per move | +20 to +30 points as second player |
| Hearthstone competition [S2, S1] | C# | not reported | 60 s per turn (2019 rules), 30 s per [S1] | pruned own-turn search won |
| LOCM [S1, S37] | any | Nim and Rust referees offered | 100 ms (v1.2), 200 ms (v1.5) per turn | depth-3 alpha-beta, flat simulation |
| Prismata HPS [S18] | C++ compiled to JS | "5 times slower than native C++" | 100 ms to 3 s | top 25% of human ladder |
| Kermit, Skat [S9] | Java | not reported | 60 CPU-seconds per game | expert human level |
| Bottled AI, Slay the Spire [S27, S29] | Python, own combat model | not reported | about 11,000 states per turn | 20% to 52% run wins |
| sts_lightspeed [S28] | C++ | 1M playouts / 5 s / 16 threads | not reported | not reported |
| HYPERDRAFT Hearthstone (section 4) | Python, full engine | 0.3 to 26 ms per turn; 5 to 7 ms per copy | not applicable | not applicable |

The column numbers are as the sources give them. The rate in the first row is ours, computed from [S7]'s Tables IV and V.

## 4. This engine, measured

Probe: `probe_clone.py` in this seat's scratch folder. It ran one AI-against-AI Hearthstone game (Druid against Hunter, `hard` heuristic bots) three times, for 8, 12 and 12 turns, with bytecode writes off and no file under `src` changed. The machine was loaded by other jobs, so the times are upper-side.

- **Turn time.** A full turn, engine plus the `hard` heuristic bot's decisions, took 0.3 to 26 ms, mostly under 8 ms. Turns emitted 5 to 18 events each (measured).
- **Copy time.** At turn 12 the state held 65 to 72 objects, 57 to 63 interceptors and 119 to 140 logged events. `copy.deepcopy(state)` took 5.3 to 7.3 ms after a 23.5 ms first call. Emptying `event_log` first saved up to about 1 ms (measured). Plain deepcopy did not raise at Python's default recursion limit in this Hearthstone game. `src/ai/depths_adapter.py:1841-1858` reports a RecursionError in Depths, which this probe did not test.
- **The copy is not independent.** In every run, each interceptor whose `handler` or `filter` closure captures a `GameObject` pointed at the original game's object and never at the copy's: 24 of 57, 29 of 62 and 30 of 63 interceptors (measured). `copy.deepcopy` copies function objects by reference. `Interceptor` stores `filter` and `handler` as callables (`src/engine/types.py:771-778`), and card setup functions close over `obj`. So a search that steps a copy forward runs some card effects against the live game. Whether a given card then reads or writes the wrong object depends on its code (ours, not traced card by card).
- **Other obstacles to search (read, not run).** The state holds a back-reference to the game (`src/engine/game.py:121`). Turn flow is async and bound to a `Game` (`game.py:901`, `game.py:1044`). There are action-enumeration modules for four modes: `legal_hearthstone_actions` and the async `apply_hearthstone_action` in `src/engine/hearthstone_legal_actions.py:15,115`, and similar modules for MTG, Pokémon and Yu-Gi-Oh (312 to 703 lines each). They take a `Game`, not a state. The Finance bot dropped per-card deepcopy lookahead at "~30ms per call, ~25s on a 60-turn game" in favour of hand-derived deltas (`src/ai/finance_adapter.py:1490-1494`).
- **Speed estimate.** A 20 to 30 turn game at about 1 to 8 ms per turn plus a 6 ms copy gives roughly 4 to 40 rollouts per second per core, about 250 to 2,500 times slower than [S12]'s simulator (ours, from one matchup in one mode). MTG, with its priority and stack, is probably slower (guess, not measured).

## 5. What gave most of the strength, and what was not worth it

Gave most of the strength (each measured unless tagged):

1. A state evaluation scored at the end of the bot's own turn, with a search over that turn's action sequence: the 2019 and 2020 Hearthstone winners [S4, S5], Bottled AI [S27], and the Silverfish core [S11].
2. Pruning and abstraction of the action space. Dominated-move pruning and binary decomposition in MTG [S7]. Dominance pruning cut 90% to 94% of states in Slay the Spire [S29]. Portfolio candidates in Prismata [S18]. Move pruning in every LOCM search bot [S1].
3. Lethal detection. Most LOCM search agents had it, and players ranked it among their largest gains [S1] (reported).
4. Determinization with a modest number of deals: 40 deals in MTG [S7], 10 in Hearthstone [S11], Magarena's library sampling [S25]. Chance bucketing added 12 points [S11].
5. Tuning a linear evaluation by self-play: EVA [S16], linear over trees [S17], Coac's card-order updates [S1].
6. Opponent-hand inference, where the game leaks information: Skat bidding [S9, S10], and Hearthstone meta-decks [S14, S15].

Not worth it, or worth it only in narrow cases:

1. MCTS over the true chance tree without determinization: 23% against expert rules [S7].
2. More simulations without action abstraction: no gain from 10,000 to 100,000 in MTG [S7].
3. RAVE in hidden-information card games, which was harmful [S21].
4. ISMCTS when hidden information rarely decides the game: on par in Dou Di Zhu at 2 to 4 times the cost per iteration [S6].
5. Hand prediction that eats a short search budget: ProphetCoac [S1].
6. Learning to imitate human choices: Slay the Spire [S29] (measured by the author).
7. Deep RL from scratch on this hardware: compute stated in [S31, S34]. The resulting policies can be exploitable [S23].
8. An LLM choosing each move: no source shows strength gains in card games, and generalist LLMs trail specialists [S36].

## 6. Designs ordered by strength per unit of work, for a slow Python engine

Tags: everything in this section is **ours**, built on the sources cited.

0. **Prerequisite: a correct forward model per game.** Each game needs `legal_actions(state, player)`, `apply(state, action)`, an independent `clone(state)` and `evaluate(state, player)`, synchronous and outside the server loop. The clone must re-bind card closures to the copy. Two ways: interceptors look objects up by id in the `state` they are passed, or the clone re-runs `setup_interceptors` for objects on the battlefield. Without this, nothing below is correct (section 4). The four `*_legal_actions.py` modules are a starting point for enumeration.
1. **Lethal check and "plain play" rules.** Find lethal before anything else and take it. Never make an obviously dominated play. Small work per game. It fixes the errors players notice most [S1].
2. **Own-turn planner.** Run a beam or pruned best-first search over the bot's action sequence within one turn. Merge transpositions, apply dominance pruning, and cap the number of states, not the wall time, so runs are reproducible. Score the end-of-turn state with a linear evaluation of hand-written features per game. This is what won Hearthstone 2019 and 2020 and runs Bottled AI [S4, S5, S27]. It needs no opponent model and no rollouts, so it suits a slow engine. At about 6 ms per copy plus a few ms per action, a cap of a few hundred states costs about 1 to 5 s per turn (estimate). Undo-based or partial copies would cut this further. Work is moderate after step 0, mostly in the per-game feature list.
3. **Tune the evaluation weights by self-play.** Use coordinate search, CMA-ES or coevolution over fixed seeds with mirrored seats [S1, S16, S17]. The code is small. The CPU cost is offline but real on a shared machine. Seeded, mirrored pairs cut noise. The owner's notes on this repo's tournaments report run-to-run swings of 15 to 18 points (not re-measured here).
4. **Opponent reply on sampled hands.** Deal K = 5 to 20 hidden hands from the opponent's known decklist minus the cards seen. Let the opponent answer with the same turn planner, and choose the plan with the best average, or a cautious blend, after the reply [S1 DrainPower and OneLaneIsEnough, S11 Silverfish, S25]. Decks behind the Draft door are fixed lists, so honest sampling from the decklist is cheap and close to true-state play [S15]. Cost is about K times step 2. Use it for the decisions where the reply matters (attacks, trades, holding blockers).
5. **Flat Monte Carlo or UCT over a portfolio of candidate turn plans.** Generate candidates with step 2's top plans and a few scripts. Cut rollouts after one or two turns and score them with the evaluation, on determinized deals [S7, S11, S18]. This gives the most strength in the sources, but it is CPU-heavy at our speed. Take it only where steps 2 to 4 plateau, and keep budgets in states or rollouts so tests stay deterministic.
6. **Belief tracking and ISMCTS where hidden information is the game.** Face-down cards and bluffing (SCP's face-down installs, see `scp.public_board` at `src/engine/scp.py:999`, and Yu-Gi-Oh's set cards) are where strategy fusion and non-locality bite [S6, S8]. Sampling must respect what the bot's own view can see, never the true identities. The work is high, and the payoff is confined to those games.
7. **Learned evaluation from logged bot games** (ExIt-lite). Fit the step-2 evaluation to the outcomes of states from self-play, then iterate [S12, S20]. This is high work and slow on this engine, since data costs whole games.

Per game, a guess to check against each game's note:

- **Cats** is trick-taking (`src/engine/cats.py:1-6`, 9 rounds). PIMC with exact search of late tricks fits it as it fits Skat and Bridge [S8, S9].
- **Hearthstone-like games** with multi-action turns fit steps 2 to 4. That covers Hearthstone and possibly Depths, Finance, Clankers and Minecraft (not checked).
- **MTG** has decisions on the opponent's turn (blocks, responses). Step 2 needs a per-decision-point variant, and MTG's attack and block choices suit the binary decomposition of [S7].
- **Pokémon** turns end on the attack, so sequencing before it is the whole turn. Step 2 fixes the priority-agent sequencing errors that [S33] describes.
- **Yu-Gi-Oh** has long combo turns and chains. Step 2 needs deep sequences and good pruning. WindBot's 75 per-deck scripts [S30] show how much deck knowledge rule bots carry.
- **SCP** fits step 6.

LLM (Haiku) placement: no source supports an LLM in the per-move loop of a card game. The cheapest uses are offline, once per card. An LLM can tag cards with features for the evaluation and flag cards the heuristic misreads. It can also write a short line explaining a bot's move for the player. Both are ours, untested.

## Sources

Read in full text unless marked. Downloads are kept in the seat's scratch folder under `dl/`.

- [S1] J. Kowalski, R. Miernik, "Summarizing Strategy Card Game AI Competition", IEEE CoG 2023. https://arxiv.org/abs/2305.11814
- [S2] A. Dockhorn, S. Mostaghim, "Introducing the Hearthstone-AI Competition", 2019. https://arxiv.org/abs/1906.04238
- [S3] A. Dockhorn, "Hearthstone AI Competition, CIG 2018 results" (slides). https://hearthstoneai.github.io/files/slides/2018-Results-Hearthstone-AI-Competition.pdf
- [S4] A. Dockhorn, S. Mostaghim, "Hearthstone AI Competition, CoG 2019 results" (slides). https://hearthstoneai.github.io/files/slides/2019-Results-Hearthstone-AI-Competition.pdf
- [S5] A. Dockhorn, S. Mostaghim, "Hearthstone AI Competition, CoG 2020 results" (slides). https://hearthstoneai.github.io/files/slides/2020-Results-Hearthstone-AI-Competition.pdf
- [S6] P. Cowling, E. Powley, D. Whitehouse, "Information Set Monte Carlo Tree Search", IEEE TCIAIG 4(2), 2012. https://eprints.whiterose.ac.uk/75048/1/CowlingPowleyWhitehouse2012.pdf
- [S7] P. Cowling, C. Ward, E. Powley, "Ensemble Determinization in Monte Carlo Tree Search for the Imperfect Information Card Game Magic: The Gathering", IEEE TCIAIG 4(4), 2012. https://eprints.whiterose.ac.uk/75050/1/EnsDetMagic.pdf
- [S8] J. Long, N. Sturtevant, M. Buro, T. Furtak, "Understanding the Success of Perfect Information Monte Carlo Sampling in Game Tree Search", AAAI 2010. https://cdn.aaai.org/ojs/7562/7562-13-11092-1-2-20201228.pdf
- [S9] M. Buro, J. Long, T. Furtak, N. Sturtevant, "Improving State Evaluation, Inference, and Search in Trick-Based Card Games", IJCAI 2009. https://cs.du.edu/~sturtevant/papers/skat.pdf
- [S10] C. Solinas, D. Rebstock, M. Buro, "Improving Search with Supervised Learning in Trick-Based Card Games", AAAI 2019. https://arxiv.org/abs/1903.09604
- [S11] S. Zhang, M. Buro, "Improving Hearthstone AI by Learning High-Level Rollout Policies and Bucketing Chance Node Events", IEEE CIG 2017. https://skatgame.net/mburo/ps/cig17-hsai.pdf
- [S12] M. Świechowski, T. Tajmajer, A. Janusz, "Improving Hearthstone AI by Combining MCTS and Supervised Learning Algorithms", IEEE CIG 2018. https://arxiv.org/abs/1808.04794
- [S13] A. Hoover, J. Togelius, S. Lee, F. de Mesentier Silva, "The Many AI Challenges of Hearthstone", KI 2020. https://arxiv.org/abs/1907.06562
- [S14] E. Bursztein, "I am a legend: hacking Hearthstone using statistical learning methods", IEEE CIG 2016. https://elie.net/static/files/i-am-a-legend-hacking-hearthstone-using-statistical-learning-methods/i-am-a-legend-hacking-hearthstone-using-statistical-learning-methods-paper.pdf
- [S15] A. Dockhorn, M. Frick, Ü. Akkaya, R. Kruse, "Predicting Opponent Moves for Improving Hearthstone AI", IPMU 2018 (slides only; paper not open). https://adockhorn.github.io/files/slides/Predicting%20Opponent%20Moves%20for%20Improving%20Hearthstone%20AI.pdf
- [S16] P. García-Sánchez, A. Tonda, A. Fernández-Leiva, C. Cotta, "Optimizing Hearthstone Agents using an Evolutionary Algorithm", Knowledge-Based Systems 188, 2020. https://arxiv.org/abs/2410.19681
- [S17] R. Miernik, J. Kowalski, "Evolving Evaluation Functions for Collectible Card Game AI", ICAART 2022. https://arxiv.org/abs/2105.01115
- [S18] D. Churchill, M. Buro, "Hierarchical Portfolio Search: Prismata's Robust AI Architecture for Games with Large Search Spaces", AIIDE 2015. https://cdn.aaai.org/ojs/12787/12787-52-16304-1-2-20201228.pdf
- [S19] N. Justesen, T. Mahlmann, S. Risi, J. Togelius, "Playing Multi-Action Adversarial Games: Online Evolutionary Planning versus Tree Search", IEEE ToG 10(3), 2018 (abstract only; full text blocked). https://lup.lub.lu.se/record/c9df9472-81f7-4873-b5f4-eba203d44526
- [S20] T. Anthony, Z. Tian, D. Barber, "Thinking Fast and Slow with Deep Learning and Tree Search", NeurIPS 2017. https://arxiv.org/abs/1705.08439
- [S21] E. Powley, P. Cowling, D. Whitehouse, "Information capture and reuse strategies in Monte Carlo Tree Search, with applications to games of hidden information", Artificial Intelligence 217, 2014. https://repository.falmouth.ac.uk/2264/
- [S22] J. Kowalski, A. Ciężkowski, A. Krzyżyński, M. Winands, "Dynamic Resource Allocation for Ensemble Determinization MCTS", 2026 (abstract only). https://arxiv.org/abs/2607.13007
- [S23] R. Haluska, M. Schmid, "Learning to Beat ByteRL: Exploitability of Collectible Card Game Agents", 2024. https://arxiv.org/abs/2404.16689
- [S24] C. Xiao et al., "Mastering Strategy Card Game (Hearthstone) with Improved Techniques", IEEE CoG 2023 (abstract only). https://arxiv.org/abs/2303.05197
- [S25] melvin (Magarena developer), "Magarena 1.37" release notes, 2013-04-27. https://www.slightlymagic.net/forum/viewtopic.php?p=116571
- [S26] M. Zhang, "Building a state of the art AI to play Magic: The Gathering" (slides, about 2013, read through a fetch summary). https://www.slideshare.net/slideshow/building-a-state-of-the-art-ai-to-play-magic-the-gathering/38744310
- [S27] Bottled AI README and winrates, xaved88 and contributors, release-03, October 2024. https://github.com/xaved88/bottled_ai and https://github.com/xaved88/bottled_ai/blob/main/docs/winrates.md
- [S28] gamerpuppy, sts_lightspeed README. https://github.com/gamerpuppy/sts_lightspeed
- [S29] Doron Singer, "Building an AI agent to play Slay the Spire", parts 3 and 6, dev.to, undated (read through a fetch summary). https://dev.to/doronsinger/part-3-good-models-finish-last-2n6a and https://dev.to/doronsinger/part-6-what-not-to-consider-54g5
- [S30] IceYGO, WindBot README and `Game/AI/Decks` listing (75 files, 2026-12-12). https://github.com/IceYGO/windbot
- [S31] sbl1996, ygo-agent README. https://github.com/sbl1996/ygo-agent
- [S32] The Pokémon Company, "Pokémon TCG AI Battle Challenge" official site (read through a fetch summary). https://ptcg-abc.pokemon.co.jp/?lang=en
- [S33] cosmiccreature, "Cosmic's PTCG Competition #1", 2026-08-24 (read through a fetch summary). https://cosmiccreature.mataroa.blog/blog/cosmics-ptcg-competition-1/
- [S34] pao (go5paopao), PTCG AI Battle Challenge retrospective slides, 2026 (read through a fetch summary; secondhand on top solutions). https://speakerdeck.com/go5paopao/furikaeri
- [S35] S. Hu, T. Huang, L. Liu, "PokeLLMon: A Human-Parity Agent for Pokemon Battles with Large Language Models", 2024 (abstract only). https://arxiv.org/abs/2402.01118
- [S36] S. Karten et al., "The PokeAgent Challenge: Competitive and Long-Context Learning at Scale", 2026 (abstract only). https://arxiv.org/abs/2603.15563
- [S37] Legends of Code and Magic, COG 2022 rules page (read through a fetch summary). https://legendsofcodeandmagic.com/COG22/
- [S38] C. da Costa Cunha, A. Mian, T. French, W. Liu, "Causal Reinforcement Learning for Complex Card Games: A Magic The Gathering Benchmark", 2026 (abstract only). https://arxiv.org/abs/2605.06066

Named but not read, because no open copy was found: C. Ward, P. Cowling, "Monte Carlo search applied to card selection in Magic: The Gathering", CIG 2009. A. Santos, P. Santos, F. Melo, "Monte Carlo Tree Search Experiments in Hearthstone", CIG 2017. J. Choe, J. Kim, "Enhancing Monte Carlo Tree Search for Playing Hearthstone", CoG 2019 (described through [S1] and [S4]). M. Ginsberg's GIB (2001) and I. Frank and D. Basin (1998) are known here only through [S6, S7, S8].
