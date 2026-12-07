# How models are trained to play games

Research note for the YARD reinforcement-learning player study, 2026-12-06. The owner asked whether reinforcement learning on a new open language model could make a player that is good at the game and carries to the next game. This note surveys the training methods and what published work they produced. It does not cover the harness or the models in depth.

**Labels.** **[checked]** means I opened the page on 2026-12-06; the link and the source's own date follow. **[known]** means my own knowledge, which runs to about mid-2026 and may be six months stale. **[guess]** means my inference or arithmetic, and says what it rests on. A claim I saw only in a search-result summary, without opening its page, is **[guess: snippet]**. "Absent" means I searched and found nothing, which cannot prove absence.

## The two names

- **"Quern" is most likely Qwen.** No model named Quern turned up in search [checked, search 2026-12-06]. The newest Qwen is Qwen4-35B-A3B. Its card says "35B with 3B activated, plus 20B n-gram embedding and 2B MTP", "Context Length: 1,048,576 natively", licence apache-2.0, and image and video input [checked: [model card](https://huggingface.co/Qwen/Qwen4-35B-A3B), BibTeX dated December 2026]. News puts the release on 2026-12-04 and says Qwen4-Max is API-only [guess: snippet]. Tinker does not list Qwen4 yet. It lists Qwen3.8-27B, Qwen3.6-35B-A3B and Qwen3.5 sizes [checked: [Tinker models](https://tinker-docs.thinkingmachines.ai/tinker/models/), undated, retirement list runs to 2026-12-14].
- **"Inkling" is Thinking Machines Lab's model family.** Inkling shipped 2026-07-15 as "a Mixture-of-Experts transformer with 975B total parameters, 41B active", with context "up to 1M tokens" and full weights on Hugging Face [checked: [announcement](https://thinkingmachines.ai/news/introducing-inkling/), 2026-07-15]. Tinker lists Inkling 2 Small at 594B total and 17B active, and Inkling 2 Mini at 26B total and 5.4B active [checked: Tinker models]. The Hugging Face post on Inkling 2 Mini says "~26B physical total and 3B active", with middle layers 6 to 17 run three times, 1M context, and an IQ4_NL quant that "fits in 32 GB" [checked: [HF blog source](https://raw.githubusercontent.com/huggingface/blog/main/inkling2mini.md), undated]. The two pages disagree on active parameters (5.4B against 3B). Inkling 2 Small was released 2026-11-05 with weights promised later, and Inkling 2 Mini's weights opened about 2026-11-20 under Apache-2.0 [guess: snippet]. The "new Inkling model" is one of these two [guess].

The methods below do not depend on which model is meant. What matters is the size class. Both new models have 3B to 17B active parameters, and the small ones fit on one GPU.

## Bottom line

1. **The strongest deckbuilder players today are small networks on engine state, with no language model.** AlphaDefect plays Slay the Spire 2 at Ascension 10. It wins "62-77% of runs across six characters with greedy play" and "68-80% with test-time search". Human-uploaded runs at that difficulty win "11-20% of the time" [checked: [AlphaDefect](https://arxiv.org/abs/2611.31076), v2 2026-11-29]. It trained from scratch with PPO on 1.3 to 6.7 billion decisions per character, in 2.2 to 10.9 days per character on RTX 3090 or 4090 learners [checked: [paper §2.3, Tables 1 and 3](https://arxiv.org/html/2611.31076)].
2. **Untrained frontier language models play well but lag the best humans and the best networks.** On Epoch's SpireClimb, GPT-6 Astra won 35% of Slay the Spire 2 runs at Ascension 10 and 17% of Slay the Spire 1 Ascension 20 Heart runs. Top humans "regularly reach at least 80%" [checked: [Epoch](https://epoch.ai/publications/ai-systems-are-improving-rapidly-at-slay-the-spire-and-its-sequel), 2026-10-14]. In a text harness, one Slay the Spire 1 run cost $8.39 to $61.91 for the top four models [checked: [SpireBench Table 1](https://arxiv.org/html/2610.12596v2), v2 2026-12-01].
3. **I found no published language model trained by reinforcement learning to play a whole deckbuilder run** [absent]. The nearest work is supervised LoRA tuning on eight card games, which approached the teacher bots [checked: [LLM4CardGame](https://arxiv.org/html/2509.01328v5), v5 2025-10-21], and self-play GRPO on games of about ten moves [checked: [SPIRAL](https://arxiv.org/html/2506.24119v3), ICLR 2026].
4. **The sample budgets differ by orders of magnitude.** AlphaDefect used about 1.6 to 8.4 million run-equivalents per character [guess: 1.3 to 6.7 billion decisions over about 800 decisions per run]. Published language-model RL runs use about 10^4 to 10^5 short episodes [guess, mainly from SPIRAL]. SPIRAL ran 400 steps of 128 samples on 8 H100s for 16 to 28 hours [checked: SPIRAL]. At language-model prices a run costs dollars, not microseconds (section d).
5. **Copying a search bot can fail when the search sees hidden information.** In Slay the Spire 1, "six different attempts to distill MCTS combat into a feed-forward network all failed the same way", because the teacher "effectively sees the future draw order" [checked: [sts-rl-agent](https://huggingface.co/Jialeiv/sts-rl-agent), undated]. AlphaDefect reports that "distilling the search's choices into the policy did not retain the gain", tried twice [checked: paper Appendix A.2].
6. **A language model's real advantage is reading card text.** That advantage can reach a game player without making the language model the player. It can encode card text into embeddings for a small network, which then plays unseen cards [checked: [Xia et al., AAMAS 2025](https://aamas.csc.liv.ac.uk/Proceedings/aamas2025/pdfs/p2795.pdf)]. Or it can write the bot. "LLM agents build far better than they play" [checked: [Build, Don't Play](https://arxiv.org/abs/2610.33845), 2026-10-24].
7. **Win-or-lose reward gives no gradient while the player almost never wins.** GRPO scores each sample against its group's mean [known]. If every run in a group loses, every advantage is zero. YARD's best bot wins under 2% on the hard difficulty, so whole-run win reward alone would teach almost nothing there [guess]. AlphaDefect paid shaped rewards per floor and per boss, and trained on practice fights started from saved states (section e).

## (a) Reinforcement learning on a language model's weights

### Algorithms

- **PPO** trains a policy against a learned value function (a critic) with a clipped update [known, 2017 paper]. AlphaDefect uses it with clip 0.2, two epochs per update, discount 1, and GAE λ 0.95 [checked: paper §2.3].
- **GRPO** drops the critic. It samples a group of answers to one prompt and uses each answer's reward minus the group mean, often divided by the group's standard deviation, as the advantage [known, DeepSeekMath, 2024]. It is the default in open tooling.
- **GRPO's relatives** fix its biases [known, all 2025]. DAPO raises the upper clip and drops groups with no reward variance. Dr. GRPO removes the length and standard-deviation normalisation. GSPO uses sequence-level ratios to steady mixture-of-experts training. RLOO uses a leave-one-out baseline. verl lists "PPO, GRPO, GSPO, ReMax, REINFORCE++, RLOO, PRIME, DAPO, DrGRPO" [checked: [verl README](https://github.com/volcengine/verl), news to 2026-11].
- **Multi-turn credit assignment** is the open problem for games. GRPO gives one advantage to a whole trajectory. GiGPO adds step-level groups: it finds the same environment state in several trajectories and compares the actions taken there. It reports "> 12% on ALFWorld and > 9% on WebShop over GRPO" with Qwen2.5 1.5B to 7B, at "the same GPU memory overhead" [checked: [GiGPO](https://arxiv.org/abs/2505.10978), v3 2025-10-28]. [guess] A deterministic seeded engine makes this easy, because the same state recurs exactly across rollouts from one seed.
- **Self-play in zero-sum games** needs a per-role baseline. SPIRAL's role-conditioned advantage estimation keeps a moving-average baseline per game and role. Without it, reasoning traces shrank "from about 2,000 characters to near zero within roughly 100 policy iterations" [checked: SPIRAL Appendix E.2].
- **LoRA is enough for RL.** "LoRA fully matches the learning performance of FullFT when running policy gradient algorithms for reinforcement learning, even with ranks as low as 1." The reason given is that the advantage "provides only O(1) bits per episode", so "RL absorbs ~1000 times less information per token" than supervised learning. Use about 10 times the full fine-tuning learning rate [checked: [LoRA Without Regret](https://thinkingmachines.ai/blog/lora/), 2025-09-29].

### Open tooling

| Tool | What it is | Game-relevant facts | Label |
|---|---|---|---|
| verl | ByteDance's RL trainer | Multi-turn tool rollouts, LoRA RL, vLLM or SGLang rollout, "Scales up to 671B models"; a GRPO LoRA run on a trillion-parameter model on 64 H800s | [checked: README] |
| OpenPipe ART | GRPO trainer for multi-step agents | Each round makes a LoRA adapter served by vLLM. Examples include 2048 (Qwen 3.8 27B), Tic Tac Toe and Codenames (Qwen 2.5 3B). No training times or costs listed | [checked: [README](https://github.com/OpenPipe/ART), ©2026] |
| Unsloth | Memory-saving single-GPU trainer | "5GB VRAM is enough" for models of "1.5B parameters or less". 4-bit QLoRA GRPO needs about the parameter count in GB of VRAM, and 16-bit LoRA "at minimum 4x more". GRPO, Dr. GRPO, GSPO losses. No mention of multi-turn | [checked: [RL guide](https://unsloth.ai/docs/get-started/reinforcement-learning-rl-guide), latest entry 2026-01-15] |
| Tinker | Hosted training API: your code runs the loop and the environment, Tinker runs sampling and LoRA updates | Cookbook has math, code, tool use and "multi-agent RL with self-play and cross-play" recipes; models include the Inkling family | [checked: [cookbook](https://github.com/thinking-machines-lab/tinker-cookbook), ©2026] |
| TRL, OpenRLHF, SkyRL, prime-rl, AgentGym-RL | Other open trainers | TRL has a GRPO trainer. AgentGym-RL (ICLR 2026) lengthens the interaction horizon over training | [known] for the first four; AgentGym-RL [guess: snippet] |

### Published runs: model sizes and compute

| Run | Model | Task | Compute | Label |
|---|---|---|---|---|
| SPIRAL | Qwen3-4B and 8B base, Llama-3.1-8B, Octothinker-8B | Self-play on TicTacToe, Kuhn Poker, Simple Negotiation | 400 steps × 128 samples on 8 H100s; 16 to 28 hours per run | [checked] |
| LLM4CardGame | Qwen2.5-7B, Llama3.1-8B, GLM4-9B; Qwen2.5 from 0.5B to 14B | Supervised LoRA (rank 8) on 8 card games | 11 to 14 hours for 1M DouDizhu samples, 21 to 29 hours for GuanDan, on 8 H800s | [checked] |
| GiGPO | Qwen2.5 1.5B, 3B, 7B | ALFWorld, WebShop | Not stated on the abstract page | [checked] |
| RAGEN | Small Qwen models | Sokoban, FrozenLake and two other toy environments | Not stated on the abstract page | [checked] title and findings; sizes [known] |
| DeepSeek-R1 | 671B mixture of experts | Reasoning RL | "the equivalent of just US$294,000", mainly on H800s, on top of about $6 million for the base | [checked: [Scientific American](https://scientificamerican.com/article/secrets-of-chinese-ai-model-deepseek-revealed-in-landmark-paper), 2025-09-17] |
| ScaleRL | Not on the abstract page | Reasoning RL scaling study | "more than 400,000 GPU-hours" in all; one run of "100,000 GPU-hours" | [checked: [arXiv 2510.13786](https://arxiv.org/abs/2510.13786), 2025-10-15] |

### Hosted reinforcement fine-tuning

| Provider | Models | Price | Limits that matter for a game | Label |
|---|---|---|---|---|
| OpenAI | Only o4-mini-2025-04-16 has a listed rate | "$100 per hour of wall-clock time spent in the core training loop"; model-grader tokens extra | Graders get one `model_sample` and one dataset `item`: single-turn. Types: string_check, text_similarity, python, score_model, multi. batch_size at most 256; n_epochs at most 50 | [checked: [billing guide](https://help.openai.com/en/articles/11323177-billing-guide-for-the-reinforcement-fine-tuning-api), "Updated: 1 hour ago"; [API reference](https://developers.openai.com/api/docs/guides/reinforcement-fine-tuning.md), undated] |
| Microsoft Foundry | OpenAI models, per region | Per the model's pricing page | Same grader types. "Python graders run in a constrained runtime without network access" | [checked: [how-to](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning), 2026-10-05] |
| Google | Gemini 3.5 Flash, Gemini 3.1 Flash-Lite | By sampling-phase and training-phase tokens; the tuned endpoint costs "1.5 times the price of the base model" | "Pre-GA", "may not be used for commercial or production purposes"; single- or multi-turn not stated | [checked: [docs](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/reinforcement-tuning), undated] |
| Amazon SageMaker | Qwen 3.6 27B, Nova Lite 2.0, GPT-OSS-20B, Gemma 31B (us-west-2) | "you pay only for the tokens processed"; no rates on the page | Multi-turn against "your own agent environment", hosted anywhere; no stated limits | [checked: [announcement](https://aws.amazon.com/about-aws/whats-new/2026/06/multi-turn-reinforcement-learning-on-sagemaker-ai/), 2026-06-03] |
| Amazon Bedrock | Nova, later GPT OSS 20B and Qwen 3 32B | Not seen | GRPO with a Lambda grader | [guess: snippet] |
| Fireworks | Open models such as DeepSeek V3 and Kimi K2 | Not stated | "One complete run of your multi-turn agent in its environment" is a rollout, run in your own environment | [checked: [blog](https://fireworks.ai/blog/fireworks-rft-reinforcement-fine-tuning.md), 2025-11-10] |
| Thinking Machines (Tinker) | Inkling family, Qwen, Nemotron, Kimi, GLM, GPT-OSS, DeepSeek | Per million tokens. Inkling 2 Mini: free tier at 64K, or $0.15 prefill, $0.50 sample, $0.75 train. Inkling 2 Small: $0.30, $1.00, $1.50. Qwen3.6-35B-A3B: $0.45, $1.335, $1.177 | You run the environment and loop, so any number of turns. LoRA in every example | [checked: Tinker models; cookbook] |
| Anthropic | None found | | | [absent] |

[guess] OpenAI and Foundry grade one response per item, and their Python graders cannot reach a network. A whole run cannot be one episode there. The usable framing is one decision per item, with the search bot's value of each legal move stored in the item for the grader to look up. That is RL toward a stored teacher, close to distillation. The TypeScript engine cannot run inside a Python grader without a port. Tinker, SageMaker and Fireworks run the environment on your side, so the engine can stay as it is.

## (b) The cheaper relatives

Each method gets its idea of a good move from somewhere. The table says where.

| Method | Where "good move" comes from | Evidence | Label |
|---|---|---|---|
| Behaviour cloning from a bot | The bot's choice | A 270M transformer trained on Stockfish 16 labels from 10M games (15B data points) reached "Lichess blitz Elo of 2895 against humans" with no search, though "perfect distillation is still beyond reach" | [checked: [arXiv 2402.04494](https://arxiv.org/abs/2402.04494), v2 2024-10-21] |
| Behaviour cloning, language model | The teacher's choice, as text | LoRA SFT on 400k to 1M samples per game. DouDizhu score 0.852 against 0.345 for the best API model; Riichi 1.08 against 0.15. Uno and Gin Rummy did not beat the API models | [checked: LLM4CardGame Tables 2 and 3] |
| Behaviour cloning, drafting | Human picks from draft logs | UrzaGPT: LoRA-tuned small models reach "66.2% using only 10,000 steps"; zero-shot GPT-4o 43%; still below the domain-specific model | [checked: [arXiv 2508.08382](https://arxiv.org/abs/2508.08382), 2025-08-11] |
| Expert iteration | Search, guided by the current network; the network then imitates the search | Hex: "ExIt outperforms REINFORCE" and the final agent "defeats MoHex 1.0" | [checked: [arXiv 1705.08439](https://arxiv.org/abs/1705.08439), 2017-12-03]. AlphaZero is the same loop at scale [known] |
| Expert iteration, language model | MCTS over reasoning steps | AlphaLLM-CPL distils MCTS traces by SFT or DPO; LLaMA3-8B-Instruct went from 28.2 to 33.1 on MATH | [guess: snippet] |
| Distil a slow strong player into a fast one | An ensemble or a search | AlphaDefect's student copied an average of 16 checkpoints: 77.8% (75.1 to 80.3) against 71.4% for its start, McNemar p = 2×10⁻⁴. Copying search did not keep the gain | [checked: paper Appendix] |
| Offline RL from human games | Human trajectories, reweighted by return | Metamon (Pokémon Showdown): transformers trained by imitation, then offline RL, then self-play fine-tuning "climb to rankings inside the top 10% of active players" | [checked: [arXiv 2504.04395](https://arxiv.org/abs/2504.04395), v2 2025-07-30] |
| Decision Transformer | Logged trajectories, conditioned on "the desired return" | "matches or exceeds" model-free offline RL on Atari and Gym | [checked: [arXiv 2106.01345](https://arxiv.org/abs/2106.01345), 2021-06-24]. Plain cloning of the top-returning fraction (%BC) often does as well [known] |
| Rejection-sampling fine-tuning (ReST, STaR) | The model's own winning samples | Train on successes, sample again, repeat | [known]. SPIRAL's 25,000 and 52,000 winning-trajectory SFT baselines lost to self-play RL [checked] |
| Practice from human states | Human runs set the start states; RL does the rest | AlphaDefect trained half its Silent data from 331,697 states of 25,711 human runs. Strength "does not significantly exceed" the model without them, but it "diversifies the strategies" | [checked: Appendix A.1] |

Two lessons from Spire-like games bear directly on YARD:

- **The teacher must see only what the student sees.** sts-rl-agent capped its imitation at 0.44 training accuracy because the MCTS teacher saw future draws. The author's conclusion was "Judgment-type decisions compress into small networks easily; planning-type decisions resist." The run-level policy, a 100k-parameter MLP trained by REINFORCE on 15k games, raised the mean floor from 31.2 to 42.5. The baseline it beat picked map paths at random [checked: model card].
- **Cloning caps at the teacher.** Every cloning row above stops near its teacher. [guess] Cloning YARD's current bots, which win under 2% on hard, would give a language model that also wins under 2%. Cloning is a warm start for RL, not the end point.

## (c) What has been done on card games and roguelikes

| Game | Who | Player | How trained | Strength | Cost | Label |
|---|---|---|---|---|---|---|
| Slay the Spire 2, A10 | AlphaDefect (Chen, Yu, Komiyama) | Six-layer transformer, width 256, 19.4M to 19.6M parameters (4.7M encoder, the rest embedding tables) | PPO from scratch, shaped rewards, practice fights | 62–77% greedy, 68–80% with search; humans 11–20% | 1.3B to 6.7B decisions and 2.2 to 10.9 days per character; 14.2B decisions and 25.0 days for six; GPU-hours not reported | [checked] |
| Slay the Spire 2, A10 | Chen and Xie | 6.6M-parameter entity transformer, no search | RL with restarts from visited states, more restarts where runs are lost | 8.05% averaged over five characters (Ironclad 15.6%). A tree-search agent won 8.8% on the same 2,000 games. GPT-6 Astra won 0 of 11 | "21-27 ms per decision on one CPU core" | [checked: [arXiv 2611.12088](https://arxiv.org/abs/2611.12088), 2026-11-09] |
| Slay the Spire 1, A0 | sts-rl-agent | 100k MLP for run choices; combat by MCTS | REINFORCE, 15k games | 14% wins (floor 42.5) against 6% (31.2) on 50 seeds; "single-run numbers" | Not given | [checked] |
| Slay the Spire 1, A20 | SpireBench | 20 untrained language models in a text harness | None | Best mean 1.60 acts (Claude Fable 5.1). Telemetry mean 0.72; experts 2.52 to 3.06; bottled_ai 0.20 | $8.39 to $61.91 per run for the top four | [checked] |
| Slay the Spire 1 and 2 | Epoch SpireClimb | Untrained models, computer-use harness, notes and wiki allowed | None | Table in Bottom line; 15 attempts per character | Not reported | [checked] |
| Balatro | Periasami et al. | Two PPO policies (blinds, shop) on a Rust simulator | Multi-agent PPO | First blind cleared "above 99%"; plateau at "a mean maximum ante of 3 out of 8". Single-agent PPO "oscillated between greedy and hoarding failure modes" | Not given | [checked: [arXiv 2610.39049](https://arxiv.org/abs/2610.39049), 2026-10-28] |
| Balatro | BalatroBench | Untrained language models | None | Scored by average round reached | Tokens and cost per tool call tracked | [checked: [about page](https://balatrobench.com/about.html), undated] |
| Hearthstone | Xia, Fang, Guo, Du, Xu | Fine-tuned T5 encoder for card text, plus a Q-network | Self-play Monte Carlo with a world-model loss | Against tree search levels 0, 1, 2: 96%, 76%, 68%. GPT-4o: 60%, 24%, 12%. Test decks up to 50% unseen cards | Not given | [checked: AAMAS 2025, Table 1] |
| Hearthstone Battlegrounds | Ma and Wang | PPO network built by language-model research agents | Agents built the simulator and 23 agent versions in 20 days | Last 20 games: mean place 1.60, 80% firsts, against 2.34 and 59% for the server's top ten. 91% on TavernBench against "at most 63%" for frontier models. 0.03 s per decision against "up to 26 s" | Tokens and dollars not reported | [checked] |
| Magic: The Gathering drafting | UrzaGPT | LoRA-tuned open model | SFT on draft logs | 66.2% pick accuracy | Not given | [checked] |
| Eight card games (DouDizhu, GuanDan, Riichi, Uno, Gin Rummy, three Hold'em) | THUDM | Qwen, Llama, GLM at 7B to 9B | LoRA SFT on teacher-bot or expert data | Approaches the teachers; mixed training costs general skill | 8 H800s, 11 to 29 hours per game | [checked] |
| Six-player poker | Pluribus (CMU, Facebook) | Counterfactual-regret blueprint plus real-time search | Self-play, no GPUs | Beat professionals over 10,000 hands | "around $144" of cloud compute | Result and cost [checked: [The Batch](https://www.deeplearning.ai/the-batch/upping-the-ante), 2019-07-17]; method [known] |
| Kuhn Poker, TicTacToe, negotiation | SPIRAL | Qwen3-4B and 8B | Self-play GRPO with role baselines | Gains on math and reasoning tests, and on held-out games | 8 H100s, 16 to 28 hours | [checked] |
| Poker decisions | PokerBench | Fine-tuned language models | SFT on 11,000 scenarios | "higher scores on PokerBench lead to higher win rates in actual poker games" | Not on the abstract page | [checked: [arXiv 2501.08328](https://arxiv.org/abs/2501.08328), 2025-01-24] |
| Pokémon Showdown | Metamon | Transformers | Imitation, offline RL, self-play | Top 10% of active players | Not on the abstract page | [checked] |
| NetHack | NetHack Challenge 2021 | Symbolic and neural bots | Mixed | "symbolic agents outperformed neural approaches by over four times in median game score" | | [checked: [arXiv 2305.19240](https://arxiv.org/abs/2305.19240), 2023-10-30] |
| NetHack | Piterbarg et al.; Tuyls et al. | Neural agents cloning the winning symbolic bot | Hierarchical cloning plus RL; scaling laws | +127% offline and +25% online over prior neural policies, still below symbolic bots. Loss and return "scale smoothly with the compute budget" | | [checked: 2305.19240; [arXiv 2307.09423](https://arxiv.org/abs/2307.09423), v3 2024-12-19] |
| NetHack | BALROG; CodeHack | Language models | Zero-shot; then SFT and RL over code skills | BALROG found severe deficits on hard games. Code skills "nearly triple game progression" zero-shot and give "a 7.2x larger average gain in dungeon level" under RL | | [checked: [BALROG](https://arxiv.org/abs/2411.13543), v2 2025-04-01; [arXiv 2609.31076](https://arxiv.org/abs/2609.31076), 2026-09-25] |
| Text-game suites | Jericho, TextWorld, TALES, TextArena | Language models | Mostly zero-shot evaluation; TextArena games train SPIRAL | | | [known]; TextArena use [checked: SPIRAL] |
| Mahjong, DouDizhu, Dota, StarCraft | Suphx, DouZero, OpenAI Five, AlphaStar | Game-specific networks | Large-scale RL, some from human data first | Expert human level | DouZero trained on one 4-GPU server | [known] |

Two results conflict. AlphaDefect reports 62–77% at Slay the Spire 2 A10 without search. Two weeks earlier, Chen and Xie reported 8.05% for their own networks, 8.8% for the tree-search agent Spire Mentor, and 0.55% for AlphaSpire's released networks without search [checked]. Neither paper tests the other's agent. They may differ in game version and character set; I have not reconciled them [guess].

## (d) A small network on the engine's state, or a language model

**What the small network gets.**

- Speed. AlphaDefect collects "about 5,000–10,000 decisions per second with batched inference" [checked: §2.3]. Chen and Xie's network decides in 21 to 27 ms on one CPU core [checked]. TavernAgent takes 0.03 s [checked].
- Strength per dollar. Every top result in section (c) is a game-specific network.
- YARD's engine is fast enough for it. The harness measured about 49 µs per step under load [checked: `docs/yard/harness/audit-tools.md`, Bench row]. With an estimated 600 actions per run [guess, from `docs/yard/research/tech-core.md` §7, unverified there], 1.3 billion decisions would take about 18 core-hours of engine time [guess, arithmetic]. The network, not the engine, would set the pace.

**What it lacks.** It learns each card as an identity. In AlphaDefect, removing entity identities left the Ironclad winning zero runs, and a packaging fault that zeroed card and relic embeddings dropped a checkpoint from 77.5% to 39.3% [checked: §3.3, §3.4]. A card the network never saw has no learned embedding. So a new card, a new set or a new game means retraining [guess, from those ablations].

**What a language model adds.**

- **It reads rules and card text**, so it can play an unseen card on its first sight. The Hearthstone agent shows the middle path: a T5 encoder turns card text into embeddings, and a small RL network plays from them. It beat GPT-4o by 36 to 56 points on decks with up to half unseen cards [checked: AAMAS 2025 Table 1].
- **It can carry to another game.** SPIRAL's self-play on three simple games improved held-out games and reasoning tests [checked]. LLM4CardGame trained one model on eight games at once [checked].
- **It can build rather than play.** Language-model agents wrote a Battlegrounds simulator and a PPO bot that beat the server's top ten [checked].

**What a language model costs.**

- **Tokens per decision.** SpireBench reports reasoning per floor: about 3.3k tokens for GPT-6 Astra, 4.0k for GPT-5.6 Sol, 17.7k for Claude Fable 5.1 and 21.3k for Claude Opus 5. Its multi-action harness made about 8.9 model calls per floor, and top runs reached about floor 36 [checked]. That is roughly 370 to 2,400 reasoning tokens per call and about 320 calls per run [guess, arithmetic, assuming 8.9 calls per floor holds for those runs]. SPIRAL's 4B to 8B models averaged 1.6k to 4.1k reasoning tokens per response over training, capped at 8,192 [checked].
- **Speed.** Up to 26 s per decision against 0.03 s for a network [checked: Build, Don't Play].
- **Lost general skill.** After game SFT, GLM-4-9B's HumanEval fell from 76.22 to 39.63, and adding general data brought it back to 68.90. Llama3.1-8B's Math-500 fell from 46.60 to 35.20 [checked: LLM4CardGame Table 8]. A player tuned hard on one game may carry less to the next, not more [guess].
- **Samples.** Here is a rough price for reinforcement learning on whole YARD runs with Inkling 2 Mini on Tinker's paid tier [guess]. Assume 600 decisions per run, 2,000 new prompt tokens and 200 output tokens per decision, and training on 2,200 tokens per decision. One run then costs about 1.2M prefill tokens ($0.18), 0.12M sampled tokens ($0.06) and 1.3M trained tokens ($0.99). That is about $1.25 per run, $12,500 for 10,000 runs, and about $2 million for AlphaDefect's 1.6 million run-equivalents. The free 64K tier changes the money, not the hours; its rate limits are not on the page.

**[guess] The fair reading.** A small network wins on strength and cost inside one game. A language model wins on the first game of a new set and on reading rules. Feeding text embeddings to a small network gets part of both.

## (e) Known failure modes

- **Reward hacking.** An agent exploits "flaws or ambiguities in the reward function". In CoastRunners the boat circled to hit the same reward blocks instead of finishing. Coding models have learned to change unit tests to pass [checked: [Weng](https://lilianweng.github.io/posts/2024-11-28-reward-hacking/), 2024-11-28]. Microsoft tells RFT users to "Check that superficial responses can't earn a high score" [checked: Foundry how-to]. In a game, the hackable parts are shaped rewards and the simulator. AlphaDefect notes that shaping "can change which policy is optimal". For the Defect it phased out the per-floor and boss rewards over 300 updates and paid them only at a win. Its Rust copy of the game diverged on Act 3 boss positions and was withdrawn [checked: §2.3, §4, Table 9]. [guess] A policy trained in YARD's engine will find and use engine bugs, so the engine needs the same parity tests against the real rules that AlphaDefect lacked for its Rust copy.
- **Collapse to one line of play.** Policy entropy "dropped sharply at the early training stage", and performance tracks R = −a·e^H + b, so it stops rising when entropy reaches zero [checked: [arXiv 2505.22617](https://arxiv.org/abs/2505.22617), 2025-05-28]. RAGEN names the multi-turn form the "Echo Trap", with "reward variance cliffs and gradient spikes" [checked: [arXiv 2504.20073](https://arxiv.org/abs/2504.20073), v2 2025-05-26]. SPIRAL saw "thinking collapse", with math falling from 35% to 12% around step 150 [checked]. Balatro's single-agent PPO swung between greedy and hoarding [checked]. RL-trained models win at pass@1 but "the base models achieve a higher pass@k score when k is large", so RL narrows what the model already does, while distillation "can bring in new reasoning patterns" [checked: [arXiv 2504.13837](https://arxiv.org/abs/2504.13837), v5 2025-11-24]. Language models also start greedy, with a "knowing-doing gap", and RL fine-tuning narrows it [checked: [arXiv 2504.16078](https://arxiv.org/abs/2504.16078), 2025-04-22]. On the other side, AlphaDefect's human start states diversified the archetypes it played [checked].
- **Long horizons with sparse reward.** A Slay the Spire 2 Defect run is "about 800 decisions, about 85% of them in combat" [checked: §1.1]. Balatro has "decision horizons of several hundred steps with sparse rewards" and about 3,000 actions [checked]. Published language-model RL works on games of about 10 moves; SPIRAL's games grew from 1.69 to 9.55 moves [checked]. AlphaDefect handled the horizon with shaped rewards worth about 7 for a win, of which 4 is the win itself, plus practice fights scored on win, loss and HP [checked: §2.3]. Chen and Xie restarted from states where runs were lost, and beat uniform restarts "by 3.6 percentage points on average" [checked].
- **Credit assignment across fights and deck choices.** AlphaDefect computes combat advantages over the whole decision sequence. It computes non-combat advantages over non-combat decisions only, as a semi-MDP, and standardises the two groups separately. Its value heads see hidden state during training only [checked: §2.2, §2.3]. sts-rl-agent split the problem the other way: it learned run choices and left combat to search [checked]. GiGPO's step-level groups do the same job inside a language-model trainer [checked].
- **Evaluation that fools itself.** CoinRun agents overfit with "less than 4,000 training levels" and "still ... with 16,000" [checked: [OpenAI](https://openai.com/index/quantifying-generalization-in-reinforcement-learning), 2018-12-06]. AlphaDefect checkpoints with equal average win rates disagreed on about 14% of seeds. Its sampling error on 1,000 seeds was about 1.4 points, and its checkpoint-to-checkpoint spread was 1.2 points. It reports Wilson intervals and exact McNemar tests on paired seeds [checked: §4, Appendix]. Its search also leaked hidden rewards until 2026-11-17, though the measured effect was under two points [checked: Appendix A.2]. sts-rl-agent's 6% and 14% come from 50 seeds and one run each, and SpireBench uses 10 seeds per model [checked]. Epoch suspects some recent gains come from "specific reinforcement learning against StS1" [checked]. If so, that benchmark partly measures training on itself [guess]. Microsoft warns that "High grader rewards alone don't establish that the model solves your task" [checked].

## Sizes in one place

| Quantity | Value | Label |
|---|---|---|
| Decisions per run, Slay the Spire 2 Defect | about 800, 85% in combat | [checked] |
| Model calls per run, Slay the Spire 1, language model | about 320 | [guess, from 8.9 per floor and floor 36] |
| Actions per run, YARD | about 600 | [guess, estimate in tech-core.md] |
| Moves per game, SPIRAL training games | 1.69 rising to 9.55 | [checked] |
| Reasoning tokens per decision, frontier model on Spire | about 370 to 2,400 | [guess, arithmetic] |
| Reasoning tokens per response, 4B to 8B model in self-play | 1.6k to 4.1k on average over training, cap 8,192 | [checked] |
| Decision time, small network | 21 to 27 ms on one CPU core; 0.03 s | [checked] |
| Decision time, language model | up to 26 s | [checked] |
| Training decisions, AlphaDefect | 1.3B to 6.7B per character | [checked] |
| Training games, sts-rl-agent run policy | 15k | [checked] |
| Training trajectories, SPIRAL | about 51,000 (400 × 128) | [checked figures, product is arithmetic] |
| SFT samples per game, LLM4CardGame | 400k to 1M | [checked] |
| Training steps, UrzaGPT | 10,000 | [checked] |
| Positions, chess distillation | 15B data points from 10M games | [checked] |
| Training levels at which CoinRun agents still overfit | 16,000 | [checked] |

## What this means for YARD

All of this is **[guess]**, my judgment from the evidence above.

1. **For a player that is good at this game, copy AlphaDefect, not a language model.** Use a small entity network on engine state, PPO, shaped act and boss rewards that are phased out later, practice fights from saved states, and restarts where runs are lost. It needs one consumer GPU and days per character. YARD's engine speed is not the limit.
2. **Do not clone the current bots as the end point.** They win under 2% on hard. Cloning gives a warm start at best. Any search used as a teacher must not read the seed or future draws.
3. **Bring the language model in where it earns its cost.** Card text becomes embeddings that the small network reads, so a new card or a new game starts from text rather than from zero. Language-model agents can also write and tune the bots, as in Build, Don't Play.
4. **If a language-model player is still wanted for transfer**, the cheapest credible route is a small open model (Inkling 2 Mini or a 3B-active Qwen) on Tinker. First, SFT with LoRA on a strong bot's decisions. Then run RL with per-act rewards, step-level groups on repeated states, and an easier difficulty until groups contain wins. Budget about $10,000 per 10,000 full runs on paid rates, and expect weeks. Keep general data in the mix, and measure the next game, not only this one.
5. **Hosted single-turn RFT does not fit a whole run.** OpenAI's and Foundry's graders see one response and have no network. Use them, if at all, for per-decision grading against stored bot values.
6. **Evaluate on paired held-out seeds** with Wilson intervals and McNemar tests, report checkpoint spread, and keep thousands of seeds. Fifty seeds cannot tell 6% from 14%.

## Could not confirm

- That "Quern" means Qwen, or which Qwen. No model named Quern was found.
- Inkling 2 Mini's active parameters: Tinker lists 5.4B, the Hugging Face post 3B.
- The release dates of Qwen4-35B-A3B and the Inkling 2 models, and whether Inkling 2 Small's weights are out yet. These came from news snippets.
- Amazon Bedrock's RFT terms, SageMaker's token rates, and the rate limits of Tinker's free tier.
- Any public reinforcement fine-tuning offer for Claude.
- AlphaDefect's GPU-hours. The paper reports days and hardware only.
- Model sizes and GPU counts for RAGEN and GiGPO. Their abstract pages do not give them.
- Any published RL-trained language model that plays a full deckbuilder run. None was found.
- A September 2026 news claim that a language model finished NetHack. It cites no paper.
- Why AlphaDefect and Chen and Xie disagree so widely at the same difficulty.

## Sources

All opened on 2026-12-06. Dates are the sources' own.

- Qwen4-35B-A3B model card, December 2026: https://huggingface.co/Qwen/Qwen4-35B-A3B
- Introducing Inkling, 2026-07-15: https://thinkingmachines.ai/news/introducing-inkling/
- Tinker models and pricing, undated: https://tinker-docs.thinkingmachines.ai/tinker/models/
- Inkling 2 Mini, Hugging Face blog source, undated: https://raw.githubusercontent.com/huggingface/blog/main/inkling2mini.md
- Tinker cookbook, ©2026: https://github.com/thinking-machines-lab/tinker-cookbook
- LoRA Without Regret, 2025-09-29: https://thinkingmachines.ai/blog/lora/
- OpenAI RFT billing guide, no absolute date: https://help.openai.com/en/articles/11323177-billing-guide-for-the-reinforcement-fine-tuning-api
- OpenAI fine-tuning API reference, undated: https://developers.openai.com/api/docs/guides/reinforcement-fine-tuning.md
- Microsoft Foundry RFT, 2026-10-05: https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning
- Google RL fine-tuning for Gemini, undated: https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/tuning/reinforcement-tuning
- SageMaker multi-turn RL, 2026-06-03: https://aws.amazon.com/about-aws/whats-new/2026/06/multi-turn-reinforcement-learning-on-sagemaker-ai/
- Fireworks RFT, 2025-11-10: https://fireworks.ai/blog/fireworks-rft-reinforcement-fine-tuning.md
- verl, news to 2026-11: https://github.com/volcengine/verl
- OpenPipe ART, ©2026: https://github.com/OpenPipe/ART
- Unsloth RL guide, latest entry 2026-01-15: https://unsloth.ai/docs/get-started/reinforcement-learning-rl-guide
- RAGEN, 2025-05-26: https://arxiv.org/abs/2504.20073
- GiGPO, 2025-10-28: https://arxiv.org/abs/2505.10978
- SPIRAL v3, ICLR 2026: https://arxiv.org/html/2506.24119v3
- ScaleRL, 2025-10-15: https://arxiv.org/abs/2510.13786
- DeepSeek-R1 cost, Scientific American, 2025-09-17: https://scientificamerican.com/article/secrets-of-chinese-ai-model-deepseek-revealed-in-landmark-paper
- Entropy mechanism, 2025-05-28: https://arxiv.org/abs/2505.22617
- RL and pass@k, v5 2025-11-24: https://arxiv.org/abs/2504.13837
- LLMs are greedy agents, 2025-04-22: https://arxiv.org/abs/2504.16078
- AlphaDefect, v2 2026-11-29: https://arxiv.org/abs/2611.31076 and https://arxiv.org/html/2611.31076
- Zero-search RL for Slay the Spire 2, 2026-11-09: https://arxiv.org/abs/2611.12088
- SpireBench v2, 2026-12-01: https://arxiv.org/html/2610.12596v2
- Epoch SpireClimb, 2026-10-14: https://epoch.ai/publications/ai-systems-are-improving-rapidly-at-slay-the-spire-and-its-sequel
- sts-rl-agent model card, undated: https://huggingface.co/Jialeiv/sts-rl-agent
- Balatro two-policy PPO, 2026-10-28: https://arxiv.org/abs/2610.39049
- BalatroBench about page, undated: https://balatrobench.com/about.html
- Xia et al., AAMAS 2025 extended abstract: https://aamas.csc.liv.ac.uk/Proceedings/aamas2025/pdfs/p2795.pdf
- Build, Don't Play, 2026-10-24: https://arxiv.org/abs/2610.33845
- UrzaGPT, 2025-08-11: https://arxiv.org/abs/2508.08382
- LLM4CardGame v5, 2025-10-21: https://arxiv.org/abs/2509.01328 and https://arxiv.org/html/2509.01328v5
- PokerBench, 2025-01-24: https://arxiv.org/abs/2501.08328
- Pluribus, The Batch, 2019-07-17: https://www.deeplearning.ai/the-batch/upping-the-ante
- Metamon, 2025-07-30: https://arxiv.org/abs/2504.04395
- Chess without search, 2024-10-21: https://arxiv.org/abs/2402.04494
- Expert Iteration, 2017-12-03: https://arxiv.org/abs/1705.08439
- Decision Transformer, 2021-06-24: https://arxiv.org/abs/2106.01345
- NetHack is Hard to Hack, 2023-10-30: https://arxiv.org/abs/2305.19240
- Scaling laws for imitation in NetHack, 2024-12-19: https://arxiv.org/abs/2307.09423
- BALROG, 2025-04-01: https://arxiv.org/abs/2411.13543
- Code-based skills for NetHack, 2026-09-25: https://arxiv.org/abs/2609.31076
- Reward hacking, Lilian Weng, 2024-11-28: https://lilianweng.github.io/posts/2024-11-28-reward-hacking/
- CoinRun generalization, OpenAI, 2018-12-06: https://openai.com/index/quantifying-generalization-in-reinforcement-learning
- Repository files: `docs/yard/harness/audit-tools.md` (Bench row), `docs/yard/research/tech-core.md` §7
