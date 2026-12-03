# gap-strategy-notes-lift research notes

Started 2026-12-02. Question: how much does an accumulated strategy document or
skill library raise a frontier model's win rate in a game outside its training
data, compared with its notes-free first runs?

Already in llm-players brief (do not repeat, build on): SpireBench cross-run
memory no clear gain (frozen bank ~+2 floors p 0.06-0.12, 17% false, rho -0.67);
AgenticSTS skills 3/10 -> 6/10 p~0.37, cross-family transfer -18.1% / +84.5%;
Continual Harness unused memory entries; Epoch SpireClimb notes allowed.

## Plan
- Reread SpireBench + AgenticSTS memory sections for exact numbers.
- Search: ARC-AGI-3 memory, Orak, lmgame-bench, BalatroBench strategies,
  TextQuests clues, Dynamic Cheatsheet, ACE playbook, ExpeL, CLIN, Agent-Pro,
  Strategist, Voyager ablation, SPRING, Read-and-Reap, Reflexion, 2026 papers.

## Findings log

### SpireBench (arXiv 2610.12596v2) reread, full HTML parsed locally
- Memory ablation (Table 35) models: Qwen3.8 27B, Qwen3.6 35B-A3B, Qwen3.5 122B,
  Claude Opus 5 (LOW effort), Gemini 3.8 Flash (low), Nemotron 3 Nano Omni,
  GPT-5.6 Luna, gpt-oss-120b (+GLM-5.3 Flash some arms). Mostly non-frontier.
  A20 Ironclad, themed reskin, 10 held-out seeds per model.
- Within-run XML notes: acts 0.19 -> 0.28, Act1 clears 19% -> 25%, p = 0.50,
  95% CI -0.07 to +0.30. NOT significant (llm-players brief omits p).
- Cross-run banks vs same notes without bank: Keep Notes +0.03 acts, Memo -0.06,
  Compact+Memo +0.01, all p >= 0.62. No trend along 10-run chain (slope within
  +-0.021 acts/run, p >= 0.29). Paired diff SD 7.0-8.7 floors -> trend < ~0.5
  floor/run undetectable.
- Opus 5 (low) per-model (Table 37): no notes 30% Act1 / 0.30 acts; XML notes
  70% / 0.90; +Keep 60/0.70; +Memo 40/0.40; Compact 60/0.60; Compact+Memo 50/0.60.
- Frozen bank (Table 40, K.5), read-only bank loaded on 10 unseen eval seeds,
  8 models: Own bank Act1 26% -> 35% (+9), acts 0.26 -> 0.38, floors +2.1
  (p = 0.062, CI -0.2 to +4.3, 6 of 8 higher); Fable 5.1's bank +2.0 floors
  (p 0.094), +6 pts; GPT-6 Astra's bank +1.6 (p 0.12), +4 pts. "Every estimate
  points to a benefit, though at ten seeds per model none reaches conventional
  significance." "The banks of two of the strongest models carry no more than
  the model's own." Opus 5 (low): 0.30 -> 0.60 (own), 0.80 (Fable's, Astra's).
- Reddit guide: "Slay the Spire: High Ascension Guide" by screwyioux, Jan 2020,
  ~7,000 words, renamed by reskin. Cost 1.9 floors (p = 0.016, CI -3.3 to -0.6,
  7 of 8 models lower), Act1 26 -> 18 (-9), acts -0.05.
- Bestiary (enemy compendium) no change. Real names +0.11 acts (p 0.19).
- Removing the reskin worth 1.3 floors and 9 pts Act1 clears (Table 3).
- Human author first 10 A20 runs 1.00 acts, all 50 runs 1.10 acts.
- Memory content: 1,374 memories, 119 caution vs 17 risk. Opus 5 exception:
  "DODGING FIGHTS IS AN ERROR, BECAUSE UNSPENT SLACK EXPIRES".

### AgenticSTS (arXiv 2607.02255v1) reread
- Backbone Gemini 3.1 Pro, StS2 A0 (StS2 = largely outside training data per
  Epoch). 10 runs/cell. Cells: baseline-strict 3/10 (floor 39.2, score 70.4);
  prompt-only 4/10; mode-a = HUMAN-AUTHORED L5 seed skills 6/10 (floor 43.9);
  mode-b-frozen = stub-template-filled skills 6/10; full-frozen (mode-a + frozen
  L4 episodic store) 6/10. All postrun/evolution writes DISABLED in these cells.
- Fisher p ~ 0.37 (3/10 vs 6/10); pooled scaffolded 18/30 vs unscaffolded 7/20
  p ~ 0.148. Wilson CIs [11,60] / [31,83].
- So the 3->6 headline is a hand-authored (and template-filled) skill library,
  not one accumulated by the model across runs. L4 episodic memory (accumulated
  postrun summaries) added nothing at A0 ("saturated").
- Auto-mode ladder (memory writable after runs): streams with postrun-active
  memory attempt A6-A8; no-postrun streams stop at A2-A4. Endpoint, unequal N,
  not a win rate.
- Cross-backbone: Gemini-trained stack Qwen 0/5 -> 0/5 (score +84.5%), DeepSeek
  V4 Pro 0/5 -> 0/5 (score -18.1%).
- Mega Crit human A0 16%; AGI-Eval snapshot May 2026 zero A0 wins across five
  frontier configs (max defeat floor 33).

### Excluded / low relevance (read)
- COS-PLAY arXiv 2604.20987 (Apr 2026): skill bank co-evolved with a
  GRPO/LoRA-fine-tuned Qwen3-8B (SFT from GPT-5.4 seed trajectories); games
  2048, Candy Crush, Tetris, Mario, Avalon, Diplomacy (all in training data).
  +25.1% avg reward vs GPT-5.4 on single-player games, 16 rollouts. Not a frozen
  frontier model with notes -> not evidence for YARD's question.
- EpicStar arXiv 2608.12626 (Aug 2026): StarCraft II via TextStarCraft II,
  episodic memory of winning episodes collected by a RULE-BASED agent (5 winning
  games, 4,592 episodes); gpt-3.5/4-turbo/4o-mini/4o. L5: EpicStar 67.5%
  (4o-mini), 75% (4-turbo) vs CoS 60% (4-turbo); L6 30% (4o-mini). 40 rounds.
  Memory not self-accumulated; game in training data. Low relevance.

### OpenAI ARC-AGI-3 post (July 29, 2026), fetched via curl
- https://openai.com/index/how-two-settings-tripled-our-arc-agi-3-scores/
- ARC-AGI-3 = unfamiliar 2D games, infer rules without instructions (novel games).
- GPT-5.6 Sol official harness 13.3% (RHAE, public set) -> 38.3% with retained
  reasoning + compaction (WITHIN-game memory, not cross-game notes). Average
  human tester est. 48%. ~3x score, 6x fewer output tokens. Leaderboard reported
  7.8% earlier; GPT-5.5 0.4%. Vendor-reported. No cross-episode notes tested.
- Mentions GPT-5.6 Sol beat a StS2 daily challenge (post-cutoff game) in Codex
  (Ethan Mollick).

### Learn2Play Bench (arXiv 2610.08215, Oct 2026) -- KEY, novel-rule games
- https://arxiv.org/html/2610.08215 ; 20 newly designed text games with hidden,
  novel or counterintuitive rules (rules NOT given; must be discovered).
  5 episodes per normal game, 10 per challenge game (5 challenge games), 3
  trials per game. Normalized score = 100 * raw / reference (exact/partial/
  estimated optimum). Challenge games weight 3.
- Metrics: Max (mean of trial peaks), Mean (all episodes), LG (mean last k minus
  first k episodes, k = min(3, T/2)), LS slope per episode.
- Backbones in OpenCode (cross-episode experience = ongoing session context):
  Opus 5.5 Max 80.1 Mean 61.0 LG +23.0; GPT-6 Astra 76.2/56.1/+23.8; Opus 5
  74.5/53.8/+21.3; Qwen 3.8 Max 72.5/51.1/+25.2; ... GPT-5 Mini 34.0/22.3/+9.2.
- Methods with Opus 5: Naive (no cross-episode) Max 53.4 Mean 36.6 LG -5.1;
  Memory (raw histories) 60.9/48.2/+11.4; Reflexion 64.8/48.8/+11.6; EvoTest
  66.1/51.3/+9.4; ReasoningBank 60.2/45.3/+12.3; AWM 50.7/37.8/+0.7.
  Kimi K3: Naive 54.7/31.9/+0.3; Memory 63.3/48.0/+16.9 (best of methods).
- Harness: Opus 5 OpenCode 74.5/53.8/+21.3 vs Claude Code 81.8/62.3/+27.1;
  GPT-5.6 Sol OpenCode 57.0/41.1 vs Codex 74.3/54.8.
- Humans (college students, 21-30 per game): Top-1 84.3/53.5/+21.6; Top-3
  79.1/50.1/+18.9; all participants Max 43.6 Mean 31.2 LG +10.4.
- Distilled rules can lock in wrong conclusions (EvoTest GemForge: one failed
  combo -> prompt forbids untested combos incl. a winning one). "Retaining
  complete records ... can support more effective learning than summarizing."
- Agents repeat strategies (consecutive-episode action similarity 0.66 vs human
  0.54); after a setback humans set a new best next episode 33% vs agents 22%.
- Agents "learn rules ... but still struggle to use them to develop effective
  strategies" (Haunted Inn greedy room assignment).
- Re-shuffled instances (same rules, new surface) slow learning: LS drop Opus 5
  0.59, Sonnet 5 2.67, Gemini 3.7 Flash 2.15.
- KEY CONTRAST (my inference): L2P withholds rules -> cross-episode experience
  lifts Mean ~+12 to +15 normalized pts over Naive (Opus 5). SpireBench gives
  full rules compendium -> cross-run bank no clear gain. YARD newcomer reads the
  wiki (rules given), so YARD is closer to SpireBench regime for rules; notes
  must carry strategy, not rules.

### TextQuests (arXiv 2507.23701v2) -- external guide, not accumulated
- https://arxiv.org/html/2507.23701v2 ; 25 Infocom games, 500 steps, full
  history in context. With Clues = full official InvisiClues hint booklets in
  context (tiered cryptic hints, not walkthrough). Feelies given in both modes.
- Progress No Clues -> With Clues: GPT-5 37.8 -> 71.2; Claude Opus 4.1 33.9 ->
  68.0; Grok 4 31.2 -> 61.4; o3 30.9 -> 60.4; Gemini 2.5 Pro 23.2 -> 60.6;
  Sonnet 4 24.7 -> 57.2; GPT-OSS 120B 12.0 -> 18.1.
- Epoch review rates TextQuests "Flawed": 74 of 327 checkpoints (22.6%) had
  errors (https://epoch.ai/benchmarks/textquests/review, via search snippet).
- Games in training data; clues = puzzle answers (knowledge the model lacks).
- StrategyBench arXiv 2608.23475: BIG-Bench tasks, not games. Skipped.

### HexMachina / Agents of Change v2 (arXiv 2506.04651v2), Catan
- https://arxiv.org/html/2506.04651v2 ; LLM writes and evolves a player PROGRAM
  (code) over 10 evolution steps x 30 games vs AlphaBeta. Stress test 10 runs x
  100 games: evolved code GPT(-5-mini) 54.1% [51,57], Mistral 49.2%, Claude
  38.4% [35,41]; per-turn LLM Player (Claude) 16.4% [3,30]; AlphaBeta 51.0%.
  "LLMs are best deployed at the level of strategy design, not per-turn play."
  Catan in training data. Code, not notes.

### DemoEvolve (arXiv 2605.24539v2, Sep 2026), Balatro + StS2
- https://arxiv.org/html/2605.24539 ; player GPT-5.4 low; coding proposer Claude
  Opus 4.7 max; 10 outer-loop iterations evolving harness code. Seeds: 3 dev +
  2 held-out, 3 rollouts each (held-out n = 6 runs). Tiny.
- StS2 held-out floor (Act 1 clear %): base STS2LLM 18.17 (17%); Meta-Harness
  self-rollout evolution 23.17 (50%); +web strategy guides 24.83 (50%);
  DemoEvolve (9 human demos to proposer) 28.83 (100%). DemoEvolve vs base +10.47
  floors, 95% CI [6.53, 14.67], p_Holm 7.9e-5 (seed-stratified).
- Balatro held-out progress: base 16.83 (33%); Meta-Harness 16.33; +Web 17.00;
  DemoEvolve 20.00 (67%); +5.07 rounds p_Holm .023.
- Demos injected as prose summaries WITHOUT evolution (Table 2): StS2 segment
  summary 14.67 (0%), episode summary 18.17 (17%) = no gain or worse. Balatro
  16.83 / 16.17. "direct demonstration conditioning does not reproduce
  DemoEvolve's held-out gains". "static advice to save money may make the agent
  overly conservative."
- Self-rollouts: "vulnerable to sparse rewards and noisy candidate selection in
  long-horizon stochastic tasks".

### Other checks
- LMAct (arXiv 2412.01441, DeepMind): 0 to 512 expert demo episodes in
  context; 8 models (Claude 3.5 Sonnet, Gemini 1.5/2.0, GPT-4o, o1 family);
  tic-tac-toe, chess, Atari, grid world, crosswords, cheetah. "models rarely
  manage to fully reach expert performance, and often, presenting more
  demonstrations has little effect."
- Dynamic Cheatsheet (arXiv 2504.07952): GPT-4o Game of 24 10% -> 99% by reusing
  a Python solver kept in the cheatsheet; equation balancing baselines ~50% ->
  near-perfect. Puzzles, not games; lift comes from stored code.
- EvoTest/J-TTL (arXiv 2510.13220): Jericho games, only method to win 2 games
  (Detective, Library). Snippet only; not used.
- SpireBench Table 1 human skill gradient (A20 Ironclad, real game): all
  human telemetry 462,224 runs 0.72 acts (Act1 47%); 1000+ hours 18,447 runs
  0.87 (52%); after prev. beating Act 4 7,490 runs 1.23 (58%); streamers
  Baalorlord 687 runs 2.98 acts, 63% Heart wins; panacea108 3.06 (65%);
  vmService 2.84 (58%); cheg0 2.52 (46%). LLMs (with notes across floors and
  runs in cohort, max effort): Fable 5.1 1.60 acts, 0% Act 4; Opus 5 1.30.
  -> StS has a huge human skill gradient, yet model banks add <= ~0.1 acts.
- Sample size (my calc, unpaired two-proportion, alpha .05 two-sided, power .8):
  25->30%: 1,251/arm; 25->35%: 328; 25->40%: 152; 25->50%: 58; 25->75%: 14.

## Status
- Research done; writing brief next.
- Brief written 2026-12-02 (~2,370 words) at docs/yard/research/gap-strategy-notes-lift.md. Done.
