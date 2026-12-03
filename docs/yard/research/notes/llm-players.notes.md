# llm-players research notes

Started 2026-12-02. Topic: language-model players as playtesters.

## Slay the Spire / SpireClimb (Epoch)
- https://epoch.ai/benchmarks/spireclimb : computer-use harness, Inspect ReAct, screenshots 1280x720/800, click/drag/hover/key actions, queue up to 8 actions. Compaction at 300k tokens; notes persist across compaction; web search restricted to StS wiki. Fixed seeds, 15 runs per character, max reasoning. StS1 A20 Heart; StS2 A10.
- Update: GPT-6 Astra StS1 16.7% -> 33.3% after Neow-bonus setup bug fixed (harness bug halved score). Gemini 4 Hydrogen 8% -> 14% after switching to normalized mouse coords. Save scumming <0.1% of samples, excluded.
- https://epoch.ai/publications/ai-systems-are-improving-rapidly-at-slay-the-spire-and-its-sequel : StS1 A0: GPT-6 Astra 98%, GPT-6.1 Sol 97%, Claude Opus 5.5 93%, GPT-6 Sol 92%, Sonnet 5.5 83%, Fable 5.1 65%, GPT-6 Luna 25%. A20 Heart: Sol 6.1 20%, Astra 17% (pre-fix), all Claude 0%. StS2 A10: Astra 35%, Opus 5.5 7%. Human A20H ~85%, StS2 A10 ~95%. Models show prior StS knowledge (contamination). "Interface mistakes still occur." Costs not reported.
- Lesson: harness bugs and interface choice move win rate as much as model choice.
## Xiao & Yang 2024, LLMs as testers (arXiv 2410.02829)
- https://arxiv.org/html/2410.02829v1 : StS via CommunicationMod, text state; Ironclad fixed deck, 20 trials/agent/boss. Correlation of remaining HP w/ human difficulty: GPT-4 CoT r=0.871 (Act1), 0.710 (Act2); rule-based expert AI r=0.742/0.482; random 0.231/0.287. Wordle: near-optimal solver r=0.075 (n.s.) vs GPT-4 CoT+ r=0.624. LLM boss win rate <5% avg deck, 65% stronger deck.
- Guidelines: G1 text format matters; G2 compensate LLM weakness without overcompensating; G3 use for RELATIVE difficulty, calibrate on few human-tested challenges; G4 most capable model + CoT + general strategies not exploits; G5 small human pilot.
- Key: an optimal solver is a bad predictor of human difficulty; a human-level-ish LLM predicts better.

## BalatroBench
- https://balatrobench.com/about.html : metric avg round reached; tracks tool-call validity in 3 categories (valid+executable, valid-not-executable, no valid call), tokens/call, sec/call, cost/call in milli-dollars. Community strategies section for fixed model. Gigazine (Feb 2026): gemini-3-pro-preview cleared round 24 9/15.

## AgenticSTS (arXiv 2607.02255)
- https://arxiv.org/html/2607.02255v1 : bounded contract — each decision from fresh prompt assembled by typed retrieval, no transcript. Layers: L1 operator prompts, L2 state-typed schemas (combat/deckbuild/map/event/intermission) w/ legal action formats, L3 game knowledge (cards, relics, enemies), L4 episodic postrun summaries keyed char x asc x act x enemy class, L5 skill library (trigger + prose policy + write gate).
- Skill write gate: pre-write A/B with 3 resamples, needs 2/3 better and zero harmful; dedup via cosine/Jaccard/LLM judge. Most candidates rejected or merged.
- Cards marked [PLAYABLE]/[UNPLAYABLE], indices, intent "Attack(21)"; output JSON in <decision>, ordered combat plan array.
- Results N=10: baseline 3/10, prompt-only 4/10, hand skills 6/10, template skills 6/10, skills+episodes 6/10. Fisher p~0.37. L4 episodic no added wins at A0. Cross-backbone: skills from Gemini stack hurt DeepSeek score -18.1%.
- Median run 80 min, 67 strategic calls, ~500 other decisions by mechanical/fast tier (flash-lite). ~5k token strategic prompt. Competitors 66-90x more fresh tokens per score point; prompts grow 9k->500k. 2.3 min/floor vs 8.5-9.9.
- Human A0 win rate 16% (Mega Crit). Frontier LLMs 0 wins at A0 on AGI-Eval benchmark.
## Pokemon agents
- PokeAgent Challenge https://arxiv.org/html/2603.15563 : raw frontier VLMs ~0% without harness. Orchestrator + subagents (battle, reflection, puzzle, objective verification) + MCP tools (A* pathfinding). Generic CLI harnesses (Claude Code, Codex CLI, Gemini CLI) lost coherence, misjudged progress. Winner Heatz: LLM decomposes into subgoals and scripted policies, distilled to NN + RL. Sonnet 4.5 completed all milestones, 6:25-20:45 variance, 3-4x cost of Gemini variants. 6/22 submissions reached 100%.
- Continual Harness https://arxiv.org/html/2605.09998v1 (Karten, Zhang/Joel Z, ... Princeton/GDM): Refiner every F steps edits prompt/subagents/skills/memory via meta-tools. Emerald: from-scratch 100% milestones @ $130 median vs minimalist 98% @ $215 (~40% cost cut). Flash 80% @ $42 vs 77% @ $30. Flash-Lite minimalist 20% @ $11; Continual Harness variants 13-33% at comparable/higher cost -> capability floor. Self-breakage: agent deleted a tool, wrote a broken one, pressed Down 842 times, 1,003 turns (~3.5h). Tool creation in first 50-200 turns of a bottleneck, stops after 500 turns stall. Most authored memory entries sit unused (low reference rate). Puzzle ran for days because agent skipped NPC dialogue hint.
- Claude Plays Pokemon (secondary writeup from Latent Space podcast) https://latent.space/reading/claude-plays-pokemon/ : 3 tools (buttons -> 2 screenshots + RAM-derived state text; knowledge base; navigator to onscreen coord). System prompt ~1k tokens, KB capped ~8k tokens. Summarize every ~30 cycles (tuned vs 20/40). Stuck detection ~30 steps no movement. Requests 5k-100k tokens. Explicit location from RAM stopped Claude inventing zone transitions. Lessons: delete workarounds as models improve; keep memory always in prompt (model-decided load/save -> underuse); constrain actions per step; recognizing mistake != not repeating; evaluate whole system by running config 10x and timing milestones.
## Validity of model playtesters / fun judges
- Collins et al. 2025 https://arxiv.org/html/2510.10930v1 : 121 novel 2p grid games, ~20 novice raters per game, 450+ participants, rated BEFORE play. Payoff R^2 to game-theoretic optimum: human 0.62, MCTS 0.89, GPT-5 0.82, o3 0.71, GPT-4 direct 0.31. Funness: direct prompting poorly matched humans; reasoning helps; "jagged" — more advanced models not consistently more aligned on funness. Non-monotonic: o3 -> GPT-5 fit to humans degrades as fit to optimum improves. Non-reasoning models' estimates highly similar to each other (shared training). Sensitive to prompt wording. Human split-half R^2 0.82.
- PREFER https://arxiv.org/abs/2610.19213 (Oct 2026): psychometric-questionnaire dimensions, persona-specific refinement; 9.2% higher mean post-play preference ratings than strongest baseline — but ratings are themselves model ratings (could not read full PDF).
- MIMIC https://arxiv.org/html/2510.01635v1 : PathOS 7 traits persona prompts, GPT-4o. Agents without personality converge on repetitive strategies. SPD vs 7 humans: human code coverage 59.97% vs MIMIC 28.6-32.4%; navigation 47.07 vs 14.41. Traits not validated vs real players. $0.05-0.06/action, 12.4 s/action.
- MT-Bench (Zheng et al. 2023) https://arxiv.org/abs/2306.05685 : GPT-4 judge >80% agreement with humans, same level as human-human; biases: position, verbosity, self-enhancement; limited reasoning.
- Position bias study https://arxiv.org/html/2406.07791v1 : position bias varies across judges/tasks; consistency lower when candidates close in quality.
- Li, Li, Qiu 2025 https://arxiv.org/abs/2507.02919 : "severe homogenization" in LLM silicon samples, minority opinions underrepresented; modal-response hypothesis.
## Search + LLM
- PokeChamp https://arxiv.org/abs/2503.04094 (ICML 2025): LLM replaces action sampling, opponent modeling, value estimation inside minimax. GPT-4o: 76% vs best LLM bot, 84% vs strongest rule bot; Llama 3.1 8B: 64% vs prior GPT-4o LLM bot. Elo 1300-1500, top 30-10% of humans.
## SpireBench (Lowe & Keemink, arXiv 2610.12596 v2 Dec 1 2026) — MOST RELEVANT
- https://arxiv.org/html/2610.12596v2 ; press summary https://automaton-media.com/articles/newsjp/20261014-473406/
- 20 LLMs, A20 Ironclad, 10 seeds x ? runs. JSON state via CommunicationModPlus; tool-call actions; multi-action per turn; harness interrupts queue on unpredictable events; prompt shows only what a human sees; cached system prompt with tutorial/tips/compendium, NO strategy advice. Tool errors 0.8/100 calls.
- Frontier models >= average human (avg human A20 run 0.72 acts; best LLMs 1.50-1.60 mean acts), trail experts; win Act 1 like experts then fall behind. Final boss: 1 win in 200 attempts (press). Human telemetry 206k Ironclad runs: Act1 47%, A2 15%, A3 7%, final 4%.
- Overcaution: Act 1 elites 0.9-1.4 vs telemetry 2.0 vs experts 2.6; rest at 57-75% of rest sites vs 23% / 9%; rest at >=70% HP 31% of time; top-4 models hold median 90% HP at Act 1 boss vs experts 53%. Experts upgrade far more.
- Horizon puzzles (123): 72% one-turn, 62% across fight, 48% payoff after fight. 37/40 killed by turn 2 when waiting 3 turns certainly better.
- Strong vs weak models: blocking with no incoming attack 6% vs 37%; missed lethal 0% vs 11.7%; 7.5 vs 5.8 dmg/energy. Card rewards matching experts top-4 45-70%.
- Memory: within-run notes raise acts 0.19->0.28. Cross-run memory banks do NOT clearly help; verbatim carry +0.03 acts. Frozen bank on 10 unseen seeds ~+2 floors (p 0.06-0.12). 17% of final memories false; only 5/20 models delete any memory; more own-errors in bank -> fewer acts (rho -0.67, p 0.002). Cautious advice outnumbers risk-taking 7:1.
- Renaming: mean Act1 win 31%->22%; some models -50 pts. Nonsense names cost least.
- Cost per run: Fable 5.1 max $61.91, Opus 5 max $60.62, GPT-6 Astra $33.09, GPT-5.6 Sol $8.39, Gemini 3.8 Flash $2.89, DeepSeek V4.1 Flash $0.35. Multi-action harness 8.9 calls/floor.
- Heuristic baselines: random 0% act1; BottledAI 20% act1.
- SpireBench harness detail (offset 100k-200k): single-action needs 3.0 more calls/floor, costs 23% more, clears 0.07 fewer acts than multi-action batching. Names vs indices: no worse by index; names chosen for batching and to avoid index mixups. "(can't afford)" and "(DISABLED)" markers; fuzzy "Did you mean" >=0.6; illegal calls refused with valid tools for the screen; declared expected end-of-turn energy checked; no tool call -> 1 retry; after 2 refused batches resend full state. Automate choices with no strategic content (collect gold). Consolidation: save_memory/delete_memory/finish_consolidation, capped 200 turns.
- Deck size at Act1 boss: agents 19.3, humans 16.8, experts 18.5. No card taken after 8% of fights (agents) vs 23% humans vs 15% experts. Fable 5.1 skips 2%, Opus 5 5%, Gemini 3.8 Flash 25%.
- Calibration of act survival: Opus 5 Brier 0.15 AUC 0.85; GPT-6 Astra 0.16/0.88; Fable 5.1 0.18/0.80. Calibration error tracks acts cleared rho -0.72.
- BALROG https://arxiv.org/abs/2411.13543 : severe deficiencies in vision-based decision-making; several models worse with visual input.
- MeepleLM https://arxiv.org/html/2601.07251v4 : virtual playtester from rulebook + persona (no actual play), 207 test games. GPT-5.1 Kendall tau 0.2555 vs real ratings, MAE 0.99; "severe central tendency bias"; baselines cluster 7-9 (positivity), miss negative feedback in polarized cases; Qwen3-8B tau 0.0492 near random, diversity 1.58. Fine-tuned 8B with personas tau 0.28. No persona -> tau 0.1348. Claude not evaluated.
## Cost (Anthropic pricing page, fetched 2026-12-02) https://platform.claude.com/docs/en/about-claude/pricing
- Haiku 5.5 $0.10/$0.50 per MTok (<=100k prompt; $0.50/$2.50 above), cache hit $0.01. Sonnet 5.5 $2/$10, cache hit $0.10. Opus 5.5 $4/$20, cache hit $0.20 (0.05x). Fable 5.2 $8/$40, cache hit $0.20 (0.025x). 5m cache write 1.25x, 1h write 2x. Batch API 50% off, stacks with caching.
- Roohi et al. 2021 https://arxiv.org/abs/2107.12061 : AI agents predict pass and churn rates; best-case agent performance correlates better with human data than average performance. 2020 https://arxiv.org/abs/2008.12937 : 168 levels, 95,266 players Angry Birds Dream Blast; agent difficulty + population sim (skill, persistence, boredom) better captures pass/churn.
- Guo et al. 2024 https://arxiv.org/abs/2403.05632 : LLM as action pruner + value proxy in MCTS (chess, Go), no numbers in abstract.
- Mega Crit Neowsletter May 2026 https://megacrit.com/news/2026-5-22-neowsletter-issue-22/ : 240M StS2 runs, 25% overall win rate; A0 average 16% vs 9% in StS1; A10 ~17% vs 3% at A20 StS1. No first-run stat.
- AlphaDefect https://arxiv.org/abs/2611.31076 : PPO per character; A10 62-77% greedy, 68-80% with test-time search vs humans 11-20%; removing engine-computed consequences of public info cost 8.3 pts.
- Holmgard procedural personas https://arxiv.org/abs/1802.06881 : personas = utility weights, MCTS with evolved heuristics; useful only insofar as designers define utilities.
- BalatroBench leaderboard (Gigazine) https://gigazine.net/gsc_news/en/20260213-balatrobench : 5 fixed seeds x 3 plays = 15 runs/model; gemini-3-pro-preview 9/15 cleared round 24.

## Status
- Research done 2026-12-02; next: write brief at docs/yard/research/llm-players.md.
- Brief written 2026-12-02 (~2340 words incl. URLs) at docs/yard/research/llm-players.md. Done.
