# Automated playtesting and balance with search bots

Research brief for HYPERDRAFT YARD, 2026-12-02. Scope: balancing and testing
single-player card games and roguelikes without language models. Tags: **[S]**
sourced (URL inline), **[I]** inferred from sources, **[J]** my own judgment,
**[U]** not verified against its source.
Working notes: `docs/yard/research/notes/auto-balance.notes.md`.

## Findings

### 1. Restricted play turns balance questions into win-rate deltas

- [S] Jaffe defines the impact of a game element as the win rate of an agent barred from it against an unrestricted agent that knows the restriction and exploits it. His restrictions include Omit *a* (never play *a*), Prefer *a* (play it as soon as possible), Random (depth 0), Greedy (depth 1) and Depth ≤ *k* for the value of planning ahead ([dissertation](https://digital.lib.washington.edu/bitstreams/9817c1be-4389-4a4d-8f6f-8a5077d78330/download); [AIIDE 2012](https://ojs.aaai.org/index.php/AIIDE/article/view/12513)).
- [S] In the Monsters Divided study, exact optimal agents drove each change. Omitting Green cost least (13.54% against 7.44% and 7.83%), so Green was weak. Random at 8.04% was "unreasonably effective". Greedy at 3.41% was "too harsh to simple players". Barring one use of a power card left win rate at 47.41%, so that use was nearly worthless. An action that is harmless to omit but costly to prefer was called a decoy. After about twenty iterations, Jaffe says the tool saved "up to 20 phases of manual evaluation, many of which would have required playtesting".
- [S] Jaffe gives no fixed thresholds: "we relied on some intuition for the values of a balance measure that should be considered a success." He warns that optimal agents react to restrictions differently from people and proposes MCTS calibrated to a target player.

### 2. Automated game-quality metrics (Browne's Ludi)

- [S] Browne measured 57 criteria by self-play, "typically 20 game trials per measurement run", over 79 games ([thesis](https://eprints.qut.edu.au/17025/1/Cameron_Browne_Thesis.pdf)). All 57 correlated 0.42 with human preference. The 11 viability criteria, which rest mainly on game outcomes, reached 0.59. A selected 17 reached 0.82 (95% CI 0.56 to 0.93) under leave-one-out cross-validation, though the 17 were picked by search over the same 79 games.
- [S] The six strongest predictors were uncertainty (late), killer moves, permanence, lead change (negative weight), completion and duration (negative weight). "Uncertainty (late) stands out as the single most important criterion."
- [S] Uncertainty is the area between the lead plot and a straight line from even to won. Drama is how long and how far the eventual winner trailed. Decisiveness is how fast a game ends once the leader passes the largest lead any loser held. Depth (discrepancy) is the mean gap between a move's ply-1 evaluation and a deep search's evaluation.
- [S] Browne calls it "dubious to assume that these results reveal universal truths". All 79 were two-player combinatorial games. Ludii's simpler [DecisionMoves](https://ludii.games/conceptDetails.php?id=533) is the "percentage of moves where there was more than one possible move."

### 3. Slay the Spire bots and simulators

- [S] [sts_lightspeed](https://github.com/gamerpuppy/sts_lightspeed), a C++ Ironclad simulator, claims "1M random playouts in 5s with 16 threads". Its tree search runs "knowing the state of the game's rng". It publishes no win rates.
- [S] [bottled_ai](https://github.com/xaved88/bottled_ai) enumerates the ways to play the current hand, simulates each, and scores outcomes on about 40 weighted values. It picks cards, relics and upgrades from priority lists. Its [October 2024 rates](https://github.com/xaved88/bottled_ai/blob/main/docs/winrates.md) are Ironclad 20% (50 runs), Silent 40% (48), Defect 33% (52) and Watcher 52% (50), ascension not stated. The authors give 8.9% to 31.1% as the 95% CI on the 20%, and say ±3% needs about 1,000 games per character.
- [S] On 50 fixed held-out A0 Ironclad seeds, stock heuristics plus MCTS at 50,000 simulations won 6% (mean floor 31.2). A learned run-level policy with the same MCTS won 14% (floor 42.5), and 4% at 2,000 simulations (floor 38.5) ([sts-rl-agent](https://huggingface.co/Jialeiv/sts-rl-agent)). The stock baseline picked its map path at random, and the author says the combat MCTS "effectively sees the future draw order". All figures are single runs with no confidence intervals.
- [I] 6% against 14% is 3 against 7 wins of 50. That gap is not significant on its own (Fisher p ≈ 0.32; even if every stock win were also a learned-policy win, McNemar p ≈ 0.13). The 4% against 14% search-budget gap (2 against 7 wins) is not significant either. The 11-floor gain is the firmer signal.
- [S] Driving the real game, an [Edinburgh project](https://project-archive.inf.ed.ac.uk/ug4/20233951/ug4_proj.pdf) managed about 20 runs per setting (10 for the slower drafter): about 10 minutes per winning run for a heuristic drafter, up to 3 hours for one that simulates future fights per card option. It reports that spirecomm's heuristic bot "can rarely win Ascension 0 runs."
- [S] [Mazocarta](https://arxiv.org/html/2605.08319), a seeded Rust deckbuilder that shares one engine between browser play and native simulation, reports a heuristic win rate of 36.1% over 1,000 fixed seeds. It warns that a low rate can mean hard content or a weak policy.
- [S] A [Balatro](https://arxiv.org/abs/2610.39049) two-policy PPO system plateaued at a mean maximum ante of 3 of 8.
- [I] Run-level choices matter: a learned run policy gained about 11 floors over random map routing. The win counts are too small to say whether run-level choices matter as much as combat search budget. Learning has worked for run-level judgment calls, but the sts-rl-agent author reports that six attempts to distill combat search into a network failed, and the Balatro agent stalled early. Search on a fast, faithful simulator is the route with results.

### 4. A bot that reads the seed is cheating

- [S] Determinized search suffers strategy fusion, and Russell and Norvig called it "averaging over clairvoyance" ([Cowling, Powley, Whitehouse](https://eprints.whiterose.ac.uk/75048/1/CowlingPowleyWhitehouse2012.pdf)). Agents that see hidden state ranked first in all three of the paper's games, but by different margins. In Lord of the Rings: The Confrontation, cheating UCT "consistently outperforms the other algorithms by a large margin", though for the Light side cheating ensemble UCT only matched ISMCTS. In Dou Di Zhu, cheating UCT won 56.5% against 42.3% for ISMCTS. It beat determinization significantly in only 1,421 of 5,000 deals, and the authors say hidden information is often unimportant in that game. They expected 10,000 iterations to take about a second, and MO-ISMCTS played even with intermediate-to-expert humans (14 and 16 wins of 32).
- [S] The Slay the Spire bots in §3 cheat in the same way: sts_lightspeed's tree search knows the RNG state, and sts-rl-agent's combat MCTS sees the future draw order. [I] Their win rates are higher than an honest bot would reach.

### 5. Search budget as a skill dial

- [S] [Zook, Harrison and Riedl](https://arxiv.org/abs/1908.01423) used MCTS rollout counts as skill (100, 2,500 and 5,000 rollouts in their card game, 100 games per pairing). They sorted metrics into summaries, atoms (single actions), chains (combos and counters) and action spaces. They found a second-player handicap at every skill level, and no combos, which they read as weak synergy.
- [S] [Liu et al.](https://arxiv.org/abs/1703.06275) score skill-depth as the win rate of a strong agent (open-loop MCTS) against a weak rotate-and-shoot agent, and found "choosing a suitable resampling number is essential" against noise.

### 6. Simulation-driven balancing

- [S] Evolving Hearthstone card stats toward 50% matchups cut fitness from 0.78 to 0.0062. But the summed absolute change across the 180 adjustable stats was 403 of a possible 540, which "would overwhelm a human designer". A second objective that minimized change found balance 0.008 at a change of 154 ([de Mesentier Silva et al.](https://arxiv.org/abs/1907.01623)). Bot style mattered: "all decks perform better when evolved with the Control heuristic." Win rate when drawn predicted nerf impact slightly better than win rate when played, with no significance claimed.
- [S] Google's Chimera prototype used trained neural-network agents and reported its final matchup over 1M games. One deck fell from 59.1% to 49.8% after changes made in "a span of days" ([Google Research](https://research.google/blog/leveraging-machine-learning-for-game-development/)).

### 7. What studios and players measured

- [S] Mega Crit balanced Slay the Spire on human telemetry: pick rate against the cards passed over, presence in winning decks, and damage taken from a given enemy while using a card. They set no thresholds. "The numbers are really useful but they're not telling us how things feel" ([Game Developer](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)).
- [S] 17Lands' Improvement When Drawn is win rate with the card drawn minus win rate with it in the deck but undrawn, and "can be pretty volatile" ([MTG Arena Zone](https://mtgazone.com/17lands-in-defense-of-the-data/)). [I] Both terms come from decks that contain the card, so it partly controls for deck quality. The article does not say so.
- [U] I found no commercial roguelike deckbuilder that publicly describes balancing with search bots before release. This is an absence claim. A second search found only hobby-scale bot tuning, which does not prove there are none.

### 8. Bot results map to human results through a fitted curve

- [S] King predicted human success rate per level from bot success rate with a binomial regression (level features as covariates, a random effect per level) fit on 800 levels and tested on 200 newer ones. MCTS at 100 attempts per level gave 5.4% mean absolute error ([Gudmundsson et al.](https://www.gwern.net/doc/reinforcement-learning/imitation-learning/2018-gudmundsson.pdf)). A CNN trained on player moves did better (4.0% at 1,000 attempts), but more of the test levels fell outside its 95% bands (11% against 4% for MCTS). The mapping is not 1:1: "Players show higher success rate in the presence of game features requiring deeper strategic thinking", and bots and players "exhibit different sensitivity to increased difficulty". Their CNN agent estimated a level in under a minute, against 7 days of human testing per 15 levels.
- [S] [Isaksen and Nealen](https://cdn.aaai.org/ojs/12846/12846-52-16362-1-2-20201228.pdf) equate a designer's difficulty curve with the hazard function: the chance of failing at a point, given the player reached it.

### 9. Statistics

- [S] Sample size for a proportion is N ≥ ((z₁₋α√(p₀q₀) + z₁₋β√(p₁q₁)) / δ)² ([NIST](https://www.itl.nist.gov/div898/handbook/prc/section2/prc242.htm)). [I] At the owner's 25% target, a 95% interval of ±5 points needs 289 runs, ±3 needs 801, ±2 needs 1,801 and ±1 needs 7,203. Telling 25% from 30% with two independent arms (α 0.05, power 0.8) needs 1,251 runs per arm; 25% from 28% needs 3,397.
- [S] For common random numbers, the variance of a paired difference is (Var X + Var Y − 2 Cov)/n. Haas advises "Use multiple random number streams, one per event", because "Systems get out of sync with only one stream" ([slides](https://people.cs.umass.edu/~phaas/CS590M/slides/slecture11a.pdf)). A stateful generator breaks pairing when a change alters control flow, since every later draw shifts. Counter-based generators keyed by event identity fix this ([Buffalo et al.](https://arxiv.org/abs/2603.11084)). Shared seeds reduce variance whenever outcomes correlate positively ([Sharma](https://arxiv.org/abs/2512.24145)).
- [S] Chess engines accept changes by sequential probability ratio tests on game pairs with colors swapped. The guide's example settings use α = β = 0.05 ([guide](https://dannyhammer.github.io/engine-testing-guide/sprt.html)). Fishtest's pentanomial model, which scores the five outcomes of a game pair, gives "a substantial saving of testing resources" over the win-draw-loss model ([Fishtest](https://official-stockfish.github.io/docs/fishtest-wiki/Fishtest-Mathematics.html)).
- [S] CoinRun agents trained by PPO on a fixed level set and tested on unseen levels overfit with fewer than 4,000 training levels, and "we still see overfitting even with 16,000 training levels" ([OpenAI](https://openai.com/index/quantifying-generalization-in-reinforcement-learning)). [J] That result is about learned agents. YARD's search bots do not train on seeds, but hand-tuned evaluation weights, a learned run policy, and content tuned against one seed set can overfit the same way.
- [I] Testing 150 cards at α 0.05 flags about 7.5 by chance alone.

### 10. Decision quality

- [S] [Regan and Haworth](https://www.cse.buffalo.edu//~regan/papers/pdf/ReHa11c.pdf) model a fallible player's chance of choosing a move from its value gap δ to the best move, through a proxy g(δ) = exp(−(δ/s)^c) fit on rating-band data sets totalling over 6,000 games. A separate set of over 150,000 games fixed only an evaluation scaling: players weigh a given gap less as either side's advantage grows, an effect seen "all the way down to zero advantage".

## What this means for YARD

1. **RNG built for pairing.** [J, from §4, §9] Give the core named streams (map and leads, rewards, shuffle, enemy intents, card effects) with draws keyed by event, so one card change cannot shift every later draw. Bots see only what a player sees. A separate seer mode may read the seed, only to ask whether a seed or encounter can be won at all.

2. **Bot ladder.** [J, from §1, §3, §4, §5, §10]

   | Bot | Method | Use |
   |---|---|---|
   | R0 Random | uniform legal actions | Tier 0 fuzz; floor |
   | G1 Greedy | best next state, one card at a time | Jaffe's "simple player" |
   | T2 Turn search | every play order of the turn to a cap, then beam; sample draws where cards draw; score HP, enemy damage, case progress against intents | volume bot, as in bottled_ai |
   | C3 Encounter search | ISMCTS over turns with T2 rollouts; budget sets skill | encounter audits, ceiling |
   | P4 Run policy | heuristics plus rollouts: per reward, lead or shop option, simulate the next few encounters with T2 on sampled seeds | run metrics; the 11-floor gain over random routing in §3 says this layer matters (the 6% to 14% win gap is too few wins to show it) |
   | Variants | archetype-forced; Omit/Prefer per card; softmax over T2/C3 values with temperature *s* | viability, card deltas, calibration |

3. **Per-card metrics.** [J, from §1, §6, §7] Offer count; pick rate per archetype bot and act; play rate when drawn; share played for effect against spent for symbols (the dual-use rule); HP lost in encounters where drawn against undrawn, within the same runs; Omit and Prefer win deltas on paired seeds.

4. **Per-encounter metrics.** [J, from §7, §8] Death hazard per encounter; mean and 90th-percentile HP lost; no-damage rate (the owner's stated aim); turns to crack the case; share resolved by case against by kills; spread of HP lost across archetype decks.

5. **Flags, all [J] starting bands to recalibrate after the first content pass.**

   | Flag | Band | Sample |
   |---|---|---|
   | Auto-pick | taken from ≥90% of offers by every archetype bot in every act, or Prefer raises win rate ≥5 points | 1,251 runs per arm unpaired for 5 points; paired seeds cut this |
   | Dead card | played on <25% of draws by T2 and C3; or never-pick (<5%) for every archetype; or Omit ≥ baseline (decoy) | ≥300 draws per card |
   | Unfair encounter | non-boss death hazard >5% for P4; or C3's p90 HP loss >40% of max HP; or C3 no-damage rate near 0 on all archetype decks | ≥400 sims × ≥3 decks |
   | Non-viable archetype | forced-archetype P4 below 0.6 × the best archetype's rate | 1,000 runs each (±2.7 points at 25%) |
   | Choices don't matter | R0 wins >1%, or G1 within 3 points of P4 | 2,000 runs |

   [I, from §9] Measure encounter effects in HP, paired. With an assumed SD of 10 HP and seed correlation 0.7, a 1 HP difference needs 471 paired encounters and 2 HP needs 118; unpaired, 1 HP needs 1,570. Measure the real correlation first.

6. **Hit 25% through a calibration curve.** [J, from §1, §8] Do not tune any bot to 25%. Run P4 (softmax variant) and Tier 2 first-run model players across five or more difficulty settings, fit a binomial regression from bot rate to model-player rate (with content features as covariates and a random effect per encounter or act, as King did), and tune content until the mapped rate is 25%. Refit after each mechanic change and against the human playtest.

7. **Guard against tuning to the bot.** [J, from §6, §9] Keep dev, confirm and frozen test seed pools, with the frozen pool used only at review stops. Accept a change only when it holds on confirm seeds under at least two policies, by a sequential test with α = β = 0.05. Cap the stat change per pass. Control flags with false discovery rate or a confirm rerun.

8. **Interesting-turn proxy.** [J, from §1, §2, §10] For each T2/C3 decision, record option count and δ, the normalized gap between the best and second-best distinct plan. Classify turns as forced (one plan, or δ huge), clear, close (δ small) or trap (G1's choice is far below C3's). Starting bands: forced plus clear under 50% of turns, close 20% to 50%, trap present but under 15%. Skill steps must be visible: if C3 is within 2 points of T2, multi-turn planning (scry stacking, drink timing) adds nothing. At run level, use P4's win estimate per floor for Browne's late uncertainty and drama, compared across variants rather than as absolutes.

## Risks and unknowns

- [S] No source gives numeric bands for auto-pick, dead cards, unfair encounters or archetype viability. Every band above is mine.
- [I] Bots and people will diverge most on this game's signature mechanics: scry-stack ordering, adjacency, drunkenness thresholds and lead timing. King found the gap grows with strategic depth.
- [J] Turn branching may explode: scry *n* has *n*! orders, adjacency makes hand order matter, and dual use doubles each card's options. Caps change bot strength as content grows, which confounds trends.
- [I] T2's evaluation weights define "good" and can favor one archetype, as the Hearthstone heuristics did.
- [S] Browne's metrics were validated on two-player board games only. Their transfer to single-player runs is untested.
- [S] Using a model player as the stand-in for a competent first-timer is unverified (BRIEF §5).
- Not verified: the AIIDE 2012 page was bot-walled, again on re-check (the dissertation was read instead); I did not read Ludus or Lantz et al. on depth. bottled_ai's ascension is unstated. [Forgotten Arbiter's](https://forgottenarbiter.github.io/Is-Every-Seed-Winnable) optimal A20 Heart win rates ("at least" 60% to 96% by character) are his lower-bound estimates, not measurements.
- [I] The paired sample sizes depend on seed correlations that YARD has not yet measured.
- [I] The owner allows a card and relic pool past 80 and 30. Each card is then offered less often per run, so per-card flags need more runs, and more tests mean more chance flags (§9).

## Verification

Checked 2026-12-02 against the cited sources, read as full text (PDFs through `pdftotext`) wherever they would load.

| Claim | Source read | Outcome |
|---|---|---|
| Restricted play (§1) | Jaffe dissertation, §4.3 and Table 5.1 | Confirmed: the definition, Omit, Prefer, Random and Greedy, every percentage, the "intuition" quote, the decoy idea and calibrated MCTS. Corrected: the opponent knows and exploits the restriction, and "up to 20 phases of manual evaluation", not twenty playtest rounds. |
| Bot-to-human mapping (§8) | Gudmundsson et al., Table II and §IV | Confirmed: 800 and 200 levels, MCTS 100 attempts, 5.4% MAE, the deeper-strategy and sensitivity quotes, under a minute against 7 days per 15 levels. Added: covariates, random effects, and the CNN comparison. |
| Cheating search (§4) | Cowling, Powley and Whitehouse 2012 | Quotes confirmed. Corrected scope: "consistently ... by a large margin" is the Lord of the Rings result; "averaging over clairvoyance" is Russell and Norvig's phrase; Dou Di Zhu shows a smaller and less consistent edge. "About a second" was an expectation. 14 and 16 of 32 confirmed. |
| sts-rl-agent (§3) | Model card README | Numbers confirmed (6%, 14%, 4%; floors 31.2, 42.5, 38.5; 50 held-out seeds). Corrected the inference: 3 against 7 wins is not significant, the baseline walked the map at random, and combat MCTS sees future draws. Recommendation 2 (P4) now leans on the floor gap. |
| Common random numbers (§9) | Haas slides 8 to 10; Buffalo et al. abstract and §3 to §4 | Confirmed: (Var X + Var Y − 2 Cov)/n, "one per event", "out of sync with only one stream", stateful PRNGs breaking pairing, counter-based generators keyed by event. |
| Browne (§2) | Thesis Table 11.1, §11.5, Chapter 8 | Confirmed: 57, 79 games, 20 trials, 0.42, 0.59, 0.82 (0.562 to 0.933), the six predictors and their signs, the "single most important" and "dubious" quotes, the metric definitions. Clarified: the 11 are viability criteria, and the 17 were chosen on the same games. |
| Hearthstone evolution (§6) | de Mesentier Silva et al. full text | Confirmed: 0.78 to 0.0062, 403 of 540, "overwhelm", the Control quote, WRD against WRP with no significance claimed. Corrected: 403 is summed change magnitude, and the second objective reached 0.008 at magnitude 154 rather than "fixing" it. |
| CoinRun (§9) | OpenAI post | Confirmed: under 4,000 levels, still at 16,000. Added that it concerns learned agents. |
| Other numbers | sts_lightspeed, bottled_ai and winrates.md, Edinburgh report, Mazocarta, Balatro, Zook et al., Liu et al., Google blog, Game Developer, MTG Arena Zone, Isaksen and Nealen, NIST, SPRT guide, Fishtest, Sharma, Regan and Haworth, Ludii, Forgotten Arbiter | All quoted figures were found. Corrected: Regan and Haworth fit on over 6,000 games, not 150,000; 17Lands' deck-quality control is inference; Chimera's 1M games is one reported matchup and its agents were learned; SPRT α = β = 0.05 comes from the guide's examples; Forgotten Arbiter's rates are lower bounds; Balatro used two PPO policies; Liu's skill-depth is a strong agent's win rate against a weak one; Edinburgh's slower drafter ran 10 runs. Recomputed every sample size in §9 and recommendation 5; all match. |
| Unverified | AIIDE 2012 page (bot-walled); the "no commercial deckbuilder" absence claim | Marked [U] or noted under Risks. |
