# auto-balance research notes

Topic: automated playtesting and balance with search bots (no LLMs).
Started 2026-12-02.

## Plan
1. Jaffe et al. restricted play
2. Browne Ludi metrics (drama, uncertainty, decisiveness)
3. StS bots/simulators + win rates (bottled_ai, sts_lightspeed, CommunicationMod, STS AI papers)
4. MCTS / ISMCTS in deckbuilders (Dominion, Hearthstone, Ascension)
5. Evolutionary / simulation balancing papers (Hearthstone, Dominion)
6. Industry: King (Candy Crush bots), EA SEED, Ubisoft, Unity
7. Stats: sample sizes, CRN, held-out seeds
8. Decision quality / interestingness metrics

## Progress

STATUS 2026-12-02: research done; brief written to docs/yard/research/auto-balance.md (2474 words incl. tables). Accuracy pass done (Jaffe 47.41% = one use of power card; King <1 min = CNN agent; HS WRD weak/no significance). Nothing left except return.

### Jaffe restricted play (DONE, read dissertation PDF directly)
- Source: Jaffe 2013 UW dissertation https://digital.lib.washington.edu/bitstreams/9817c1be-4389-4a4d-8f6f-8a5077d78330/download ; AIIDE 2012 paper https://ojs.aaai.org/index.php/AIIDE/article/view/12513 (bot-walled)
- Def: impact of game element = P(A_R beats A), A_R = agent with restriction R; A knows restriction. Two-player zero-sum framing.
- Restrictions: Omit a (|Plays(a)|<=0), Prefer a (play ASAP), Random (depth 0), Greedy (depth 1), depth<=k (role of long-term strategy), low-randomness, aggressive, Chooses-s (starting condition fairness).
- Tool used exact optimal (restricted) agents on small games. Monsters Divided table 5.1: e.g. iteration A Omit Green 13.54% vs Omit Blue 7.44%, Omit Red 7.83% -> green too weak (omitting it hurts least). Iteration G Greedy 3.41% -> "too harsh to simple players". D Random 8.04% "random unreasonably effective". E "Omit self*2/3 47.41%" -> card is useless (omitting barely hurts). Final I: Prefer self*2/3 23.73%, Greedy 7.95% -> ready to playtest.
- Diagnosis pattern: omit ~= no loss and prefer = big loss -> decoy/self-destructive card. ~20 iterations, saved up to 20 manual phases.
- "we relied on some intuition for the values of a balance measure that should be considered a success" -> NO fixed numeric thresholds given.
- Ch 5.3/5.5: optimal agents can be misleading; proposes human-calibrated MCTS ("simulate a real player of the designer's choosing") so restriction effects match real players.

### Browne Ludi thesis (DONE, read PDF https://eprints.qut.edu.au/17025/1/Cameron_Browne_Thesis.pdf)
- 57 aesthetic criteria (16 intrinsic, 30 quality, 11 viability). Measured by self-play; "typically 20 game trials per measurement run". 79 survey games.
- Correlation with human preference (leave-one-out): All 57 corrs 0.4172; intrinsic 0.0941; quality 0.4264; viability 0.5932; best 17 0.8208 (95% CI 0.562..0.933); best 16 0.7942.
- Six most important: Uncertainty (late), Killer moves, Permanence, Lead change (NEGATIVE), Completion, Duration (NEGATIVE). "Uncertainty (late) stands out as the single most important criterion".
- Defs: Uncertainty = area between lead plot and line (0,0)->(M,1), S=100 samples; range [-1,1]. Drama = moves eventual winner spends trailing, sqrt of lead difference, avg/max. Killer moves = max relative gain in one non-random non-winning move per game. Lead change = fraction of moves where leader changes. Decisiveness threshold = max lead loser ever achieves; Decisiveness = 1 - mean((M_gd - M_g)/M_g)... ratio of moves after threshold. Depth (Discrepancy) = mean |deep eval - shallow (ply 1) eval| per move -> "hints at the depth of the game".
- Viability: completion, balance, advantage, duration; "Duration is by far the most effective single viability measure".
- Majek & Iida entropy uncertainty "typically ran 4,000 self-play games per measurement".
- Caveat (Browne): "dubious to assume that these results reveal universal truths" - small survey, combinatorial 2p board games only.
- Risk paper (arXiv 2310.20008) applies these with targets: drama 0.5, killer moves 0.5, lead change 0.5, advantage 0, duration 0 deviation.

### StS bots (DONE)
- sts_lightspeed https://github.com/gamerpuppy/sts_lightspeed : C++17, "1M random playouts in 5s with 16 threads", "Designed to be 100% RNG accurate*", Ironclad only, tree search "knowing the state of the game's rng" (i.e. cheating/seed-aware). No win rates published in README.
- bottled_ai winrates https://github.com/xaved88/bottled_ai/blob/main/docs/winrates.md (release-03 Oct 2024): Ironclad 20% (50 runs), Silent 40% (48), Defect 33% (52), Watcher 52% (50). Ascension not stated (README says nothing either). Combat = enumerate play orders of hand within the turn, simulate, score ~40 weighted values; card picks = priority lists. They say: 20% has 95% CI ~8.9-31.1%; ±3% needs ~1000 games/char.
- sts-rl-agent https://huggingface.co/Jialeiv/sts-rl-agent : Ironclad A0, 50 fixed held-out seeds: heuristic noncombat + MCTS@50000 -> 6% win, avg floor 31.2; learned RL noncombat + MCTS@50000 -> 14%, floor 42.5; RL + MCTS@2000 -> 4%, floor 38.5. BC combat ~12 floors vs teacher 23. => run-level decisions matter as much as combat search; more search helps.
- forgottenarbiter https://forgottenarbiter.github.io/Is-Every-Seed-Winnable : searched several billion seeds, no provably impossible A20 Silent seed; author's ESTIMATES of optimal win rates: A20 Heart 75% IC, 60% Silent, 65% Defect, 96% Watcher.
- Epoch https://epoch.ai/publications/ai-systems-are-improving-rapidly-at-slay-the-spire-and-its-sequel (Oct 14 2026): LLM agents; 15 attempts per char; A20H best 20% (GPT-6.1 Sol); humans 85%. Out of scope (LLM) but context.
- StS devs (Giovannetti, Yano) https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder (2018): human telemetry not bots. Metrics: pick rate (+ what was passed over), presence in winning decks, avg damage taken from a particular enemy when using a card. 3 graphs -> 90+. No numeric thresholds. "numbers ... not telling us how things feel". Dual Wield and Awakened One examples. Need a specific question before looking at data.
- Mazocarta arXiv 2605.08319 (Cogan, May 2026) https://arxiv.org/html/2605.08319 : seeded Rust deckbuilder, WASM browser + native sim, same engine for play/sim/tests. Heuristic autoplay actor, 1000 fixed seeds: 36.1% single-player win. Win/loss/abort outcome (abort = guardrail: step limit, invalid state). Says low win rate could be content OR weak policy; probes detect gross shifts, unreachable states, freezes, regressions; no CIs.
- Zook, Harrison, Riedl FDG 2015 https://arxiv.org/abs/1908.01423 : MCTS rollout count as skill proxy. Scrabble 50/650/1250; Cardonomicon 100/2500/5000. 100 games per pairing. Taxonomy: summaries, atoms (single actions), chains (combos/counters), action spaces. Found 2nd player disadvantage regardless of skill; no combos -> weak synergy. Limitation: rollouts model one skill dimension.
- Balatro RL arXiv 2610.39049 (Oct 2026, EXAG): Rust sim state-diffed vs live game; two-policy PPO reaches mean max ante 3 of 8 -> RL hard in roguelike deckbuilders; single-agent baselines oscillated greedy/hoarding.
- ISMCTS Cowling/Powley/Whitehouse 2012 https://eprints.whiterose.ac.uk/75048/1/CowlingPowleyWhitehouse2012.pdf : determinization (PIMC) = "averaging over clairvoyance"; problems strategy fusion + nonlocality. Cheating UCT (sees hidden state) "consistently outperforms the other algorithms by a large margin" in LOTR:C. 10,000 iterations ~ 1 s. MO-ISMCTS evenly matched intermediate-expert humans (14/32 Light, 16/32 Dark). Sparse UCT wins ~35% Klondike, > double human estimate. CIs: Clopper-Pearson per game as Bernoulli.
  -> implication: a bot that reads the seeded RNG (future draws) is a cheating bot; win rate inflated; never use for balance numbers.
- King, Gudmundsson et al. CIG 2018 "Human-Like Playtesting with Deep Learning" https://www.gwern.net/doc/reinforcement-learning/imitation-learning/2018-gudmundsson.pdf : bot success rate -> human success rate via BINOMIAL REGRESSION, trained on 800 levels, tested on 200 held-out newer levels. MCTS 100 attempts/level (200 sims/move): MAE 5.4%, 4% out of 95% band; CNN (trained on human moves) 1000 att: MAE 4.0%. Reasons mapping isn't 1:1: "Players show higher success rate in the presence of game features requiring deeper strategic thinking"; agent less random than player population; agents and players "exhibit different sensitivity to increased difficulty". New level difficulty estimate in < 1 minute vs "previous 7 days needed with human playtesting on each new episode of 15 levels". Var(rho)=rho(1-rho)/n.
### Evolutionary balancing (Hearthstone DONE)
- de Mesentier Silva et al. CoG 2019 "Evolving the Hearthstone Meta" https://arxiv.org/abs/1907.01623 : SabberStone engine, breadth-first search + state eval heuristic (Aggro/Control). Fitness = normalized distance of matchup win rates from 0.5; 100 games/matchup in evolution, 10,000 per matchup for evaluation tables. Exp1 best fitness 0.0062 (from 0.78) BUT total change magnitude 403 of max 540 -> "would overwhelm a human designer"; Exp2 NSGA2 minimizes change magnitude too. "gameplay heuristics have a significant impact on deck performance: all decks perform better when evolved with the Control heuristic". Card metrics: WRP (win rate when played), WRD (win rate when drawn); Win Rate after Nerf (+1 mana, 10,000 matches each). Higher WRD -> bigger nerf impact (stronger negative corr than WRP); no significance claimed. Consecration high WRD (comeback card), Tirion high WRP (expensive).

### More sources (DONE)
- Isaksen & Nealen AIIDE 2015 WS "Comparing Player Skill, Game Variants, and Learning Rates Using Survival Analysis" https://cdn.aaai.org/ojs/12846/12846-52-16362-1-2-20201228.pdf : hazard functions "equivalent to a designer's 'difficulty curve'"; Monte-Carlo sim of player models with motor imprecision; 175M Flappy Bird sessions; empirical hazard noisy where undersampled.
- Google Stadia, Kim & Wu, Mar 19 2021 https://research.google/blog/leveraging-machine-learning-for-game-development/ : Chimera card game; self-play agents; "millions of simulations"; 1M games/matchup; Evasion Link Gen 59.1% -> 49.8% after changes; days vs months.
- 17lands metrics via MTGAZone "In Defense of the Data" (Arty, Oct 14 2021) https://mtgazone.com/17lands-in-defense-of-the-data/ : GIH WR, GND WR, IWD = GIH - GND, "pretty volatile" -> only extreme values; GIH favors control (long games); ALSA least biased (draft behaviour).
- EA SEED https://www.ea.com/seed/news/seed-ml-research-aaa-game-testing : scripted bots "still do a lot of work"; RL training "can take days"; IL 20 min vs RL 5 h. Battlefield V 601 features ~0.5M h manual testing. (Not balance-specific.)
- Ludii DecisionMoves https://ludii.games/conceptDetails.php?id=533 : "Percentage of moves where there was more than one possible move."
- Computed: paired HP-lost test (sd 10 HP): rho .7 delta 1 HP n=471; delta 2 n=118; rho 0 delta 1 n=1570. 150 cards x alpha .05 -> 7.5 false flags expected.
- NOT FOUND: any commercial roguelike deckbuilder publicly balancing with search bots pre-release; numeric industry thresholds for auto-pick/dead card. Couldn't read: Jaffe AIIDE page (bot wall; used dissertation), Ludus paper (bot wall), Lantz depth paper.

### Decision quality / depth (DONE)
- Regan & Haworth AAAI 2011 "Intrinsic Chess Ratings" https://www.cse.buffalo.edu//~regan/papers/pdf/ReHa11c.pdf : fallible agent; P(choose move i) from proxy y_i = g(delta_i), delta_i = e(m0)-e(mi) (gap to best move by deep engine), g(delta)=exp(-(delta/s)^c), s sensitivity, c consistency; fit on 150,000+ games; gaps scaled by ln(1+x) -> humans weight value differences in proportion to overall advantage ("uniform scaling effect all the way down to zero advantage"). Multi-PV cap 4 pawns. Equal-top first-listed move played more.
- Liu, Togelius, Perez-Liebana, Lucas 2017 "Evolving Game Skill-Depth using GVGAI agents" https://arxiv.org/abs/1703.06275 : skill-depth fitness via relative algorithm performance profile (agents of different strengths; bigger outcome difference -> more depth); rollout budget varies agent strength; "choosing a suitable resampling number is essential in order to combat the effects of noise"; algorithm rankings depend heavily on game parameter details.
- Lantz, Isaksen, Jaffe, Nealen, Togelius 2017 "Depth in Strategic Games" (AAAI WS) https://researchr.org/publication/LantzIJNT17 - not read full text; skip or cite as not verified.

### Stats (in progress)
- Haas CS590M slides https://people.cs.umass.edu/~phaas/CS590M/slides/slecture11a.pdf : Var[alpha_n] = (1/n)(VarX + VarY - 2Cov[X,Y]); "Sync random numbers between systems as much as possible"; "Use multiple random number streams, one per event"; "Systems get out of sync with only one stream".
- Buffalo, Pearson, Klein arXiv 2603.11084 (Mar 2026) https://arxiv.org/abs/2603.11084 : stateful PRNG breaks CRN when intervention changes control flow -> every later draw index shifts. Fix: counter-based generator (Philox/Threefry) keyed by event id. No numbers in abstract.
- Sharma arXiv 2512.24145 https://arxiv.org/abs/2512.24145 : shared seeds = CRN; strict variance reduction when outcomes positively correlated at seed level; paired eval detects differences independent eval at same budget leaves inconclusive.
- Cobbe et al. CoinRun https://openai.com/index/quantifying-generalization-in-reinforcement-learning : VERIFIED quotes: "substantial overﬁtting occurs when there are less than 4,000 training levels"; "we still see overfitting even with 16,000 training levels!"; RandomMazes "sizeable generalization gap remains even when using 20,000 training levels".
- NIST e-Handbook 7.2.4.2 https://www.itl.nist.gov/div898/handbook/prc/section2/prc242.htm : N >= ((z_{1-a} sqrt(p0 q0) + z_{1-b} sqrt(p1 q1))/delta)^2; example p0 .10 -> p1 .20, N~102 (112 with continuity correction N'+1/delta).
- My computed sample sizes (p=0.25): 95% CI half-width ±5pt n=288; ±3pt n=800; ±2pt n=1801; ±1pt n=7203. Two independent arms, alpha .05 two-sided, power .8: detect 25->30 = ~1251/arm; 25->28 = ~3396/arm; 25->35 ~ 330/arm.
- bottled_ai: ±3% needs ~1000 games (consistent: p=.3 -> 896).
- Chess engine testing: Fishtest https://official-stockfish.github.io/docs/fishtest-wiki/Fishtest-Mathematics.html uses GSPRT sequential tests, pentanomial (game-pair) model = "substantial saving of testing resources"; expected duration depends only on bounds. Engine testing guide https://dannyhammer.github.io/engine-testing-guide/sprt.html : "Games are ran in pairs, so each engine plays once as White and once as Black"; alpha=beta=0.05 example; [0,5] Elo test finished after 4186 games. OpenBench https://github.com/AndyGrant/OpenBench/wiki/SPRT-and-Fixed%E2%80%90Game-Workloads: "a value of 0.05 is a good value" for alpha/beta.
- Edinburgh ug4 (Zelnia 2023) https://project-archive.inf.ed.ac.uk/ug4/20233951/ug4_proj.pdf : 20 runs only, real game too slow (bottom-up 10 min/run; top-down rollout card eval up to 3 h/run). Top-down card eval: lookahead 3 rewards, 5 imaginary scenarios, simulate vs hardest elite/boss, average best 4 of 16. spirecomm heuristic "can rarely win Ascension 0". Data tier list from thousands of A17+ runs: card scores similar in act 1, disparity larger in act 3. scumthespire: search for sequence ending combat with most HP, "up to a few seconds".
