# The model the owner called "Quern"

Written 2026-12-06. Question: what is "Quern", what runs it, and what training it allows, toward reinforcement learning (RL) of a game player for the YARD harness.

Labels: **checked [Sn]** means I opened the page in the source list on 2026-12-06. **known** is from my own knowledge, which ends mid 2026, so it may be stale. **guess** is my inference. **snippet** means I only saw a search result, not the page.

## Answer

"Quern" is almost certainly **Qwen**, Alibaba's model family. "Qwen" is commonly said "kwen", so "Quern" is a fair dictation (guess). The newest Qwen release is **Qwen4-35B-A3B**, published 2026-12-04, two days before the owner asked. It has open weights under Apache-2.0 (checked [S1][S2]). That is the model the owner most likely means.

The second candidate is **Qwen4-Max**, the closed flagship released 2026-11-16. It is reachable only through Alibaba's API, and I found no fine-tuning offer for it (checked [S7][S14]).

On training, the open model is the one that allows RL. Hugging Face's launch post already shows GRPO RL with LoRA on Qwen4-35B-A3B, with a tool-using task and a binary reward, on two H200 GPUs (checked [S1]). No hosted fine-tuning service lists Qwen4 yet: Tinker, Fireworks, Together and Alibaba Model Studio all stop at Qwen3.6-35B-A3B or Qwen3.8-27B (checked [S14][S15][S16][S19][S20]). Out of the box, a model of this size plays Spire-like games badly. Its same-size predecessor cleared Act 1 in 0 of 10 SpireBench runs (checked [S23]).

## Candidates for the name

| Candidate | Maker, date | Weights | Fit to "Quern" |
|---|---|---|---|
| **Qwen4-35B-A3B** | Alibaba Qwen, 2026-12-04 | Open, Apache-2.0 | Most likely: it is the new release, and it is benchmarked against Inkling 2 Mini, the other model the owner named (checked [S1][S2][S6]) |
| **Qwen4-Max** | Alibaba, preview 2026-11-11, GA 2026-11-16 | Closed, API only | Likely if the owner means the flagship (checked [S7][S8]) |
| Qwen3.8-Flash-Next (125B, 6B active) | Alibaba, 2026-08-26 | Open, Qwen Community License | Older than three months; billed as a preview of the Qwen4 architecture (snippet: thenextweb.com, pc.watch.impress.co.jp) |
| Qwen3.8-2.4T-A95B (open Qwen3.8-Max) | Alibaba, 2026-08-13 | Open, custom licence | Older; needs about 410 GB of memory (checked [S28]) |
| "Quern", "Quirn", "Kern" | none | none | No AI model by these names turned up. "Quern" returned only millstones and game items (checked: web searches 2026-12-06) |

"Inkling" is Thinking Machines Lab's model family. Tinker's price list carries Inkling, Inkling-Small, Inkling 2 Small and Inkling 2 Mini, and Inkling 2 Mini is free there (checked [S16]). That pairing supports reading "Quern" as Qwen: the two are the open-weight releases of the moment, and articles compare them head to head (checked [S6]). The Inkling note covers Inkling.

## Qwen4-35B-A3B

**What it is** (checked [S1][S2][S3])
- Natively multimodal mixture-of-experts (MoE). Input is text, images and video; output is text. 40 layers: three Gated DeltaNet linear-attention layers, then one Qwen Sparse Attention layer, repeated. 256 experts, 8 routed plus 1 shared active per token.
- Size: about 35B in the main network plus a ~20B n-gram embedding table ("PLE", which Unsloth calls the "engram") and a 2B multi-token-prediction (MTP) head. The total is listed as 56B in the blog and the GGUF repo and 57B on the card and collection. Active parameters are "3B" on the card and "about 3.8B" in the blog. The sources disagree, and I did not resolve it.
- Context: 1,048,576 tokens on the card, 984k at Artificial Analysis (checked [S11]).
- Reasoning effort settings: `xhigh`, `high` (default), `low` and `off`.
- Licence: Apache-2.0. Weights: `Qwen/Qwen4-35B-A3B` and `-FP8` on Hugging Face. The Qwen4 collection holds only these two.
- Ecosystem 2 days in: 847 quantizations, 234 fine-tunes and 54 adapters on the Hub (checked [S2]). Day-one support in Transformers, vLLM, SGLang, llama.cpp and MLX (checked [S1]).

**Quantized sizes** (checked [S4][S5])
- ggml-org GGUF files: Q2_K 27.9 GB, Q4_K_M 32.9 GB, Q8_0 49 GB, plus an MTP drafter of 1.1 to 3.8 GB. One article gives Q4_K_M as 36.0 GB (checked [S6]).
- llama.cpp loads the PLE table lazily from disk, so it does not sit in RAM (checked [S4]).
- Unsloth's memory needs (RAM plus VRAM, or unified memory): 2-bit 12-16 GB, 3-bit 17-19 GB, 4-bit 21-25 GB, 8-bit 41 GB. Its MLX 4-bit file is 34.0 GB and peaked at 35.0-36.2 GB on an M5 Max (checked [S5]).

**Hardware fit**

| Machine | Run it (inference) | Train it |
|---|---|---|
| 64 GB M4 Max laptop | Yes. 4-bit needs 21-25 GB and 8-bit needs 41 GB (checked [S5]). Speed on the M4 Max is not measured (guess: fast enough for play-testing, since only ~3B parameters are active) | No recipe found. LoRA through MLX may work once mlx-lm supports this architecture for training. RL here would be very slow (guess) |
| 8 GB GTX 1080 box | Maybe, slowly. Unsloth lists a 2-bit quant for 12 GB of RAM plus VRAM and quotes 95 tok/s at 8 GB VRAM on a newer GPU it does not name (checked [S5]). Pascal has no BF16, and vLLM needs compute capability 7.0 or higher (known, 2025). So llama.cpp with experts in system RAM is the only path (guess) | No |
| Rented 24 GB (RTX 4090: $0.34/h community, $0.89/h secure on RunPod [S22]) | Yes. Unsloth's suggested starting quant is UD-IQ4_XS (checked [S5]) | Unlikely. Unsloth's rule of thumb is that QLoRA GRPO needs about as many GB as the model has billions of parameters, so ~35 GB or more (snippet: docs.unsloth.ai/basics/reasoning-grpo-and-rl) |
| Rented 80 GB (H100 80 GB: $1.99-4.39/h on RunPod [S22]; A100 80 GB: $1.19-2.19/h [S22], $2.50/h on HF [S21]) | Yes, FP8 on one H100 (checked [S1]: SageMaker ml.p5.4xlarge recipe) | SFT with LoRA probably fits. The predecessor Qwen3.5-35B-A3B needed 74 GB for bf16 LoRA (snippet: unsloth.ai Qwen3.5 fine-tune page). For RL, use two GPUs as Hugging Face did: one serves rollouts in vLLM and one trains. Its recipe runs on `h200x2`, which Hugging Face lists at $10/h for Inference Endpoints (checked [S1][S21]). RunPod's H200 is $3.59-5.29/h per GPU [S22] |

**API** (checked [S9][S10][S13])
- Alibaba Model Studio: $0.06 in / $0.36 out per million tokens in Singapore, and $0.057 / $0.339 in the Global, Beijing and Virginia regions. No tiers up to 1M tokens. Batch is half price in Beijing. Cache hits are billed at 10% of input. New accounts get 1M free tokens in Singapore. Page updated 2026-12-05.
- Rate limits: 5M tokens per minute at spending tier 1, 10M at tier 2, 20M at tier 3. Virginia Global allows 30,000 requests and 5M tokens per minute. Page dated 2026-12-07 (Beijing time).
- OpenRouter: $0.03-0.12 in and $0.18-0.72 out, across about ten providers. Tools, `reasoning_effort` and `response_format` are supported.

**Benchmarks**
- Vendor-reported (checked [S2]): GPQA Diamond 86.9, DeepSWE 61.8, Terminal Bench 4.1 21.2, Long-Horizon Terminal Bench 13 solved. The card claims "stronger long-horizon agentic capability, including frontend, 3D modeling, and game development". That means building games, not playing them. An article reading the card's tables says it beats Qwen3.8-27B on 10 of 12 benchmarks and Inkling 2 Mini on 11 of 12 (checked [S6]).
- Independent, Artificial Analysis (checked [S11]): Intelligence Index 25, first of 17 open-weight models from 4B to 40B (the class median is 11). AutomationBench 57.9%, Terminal-Bench 4.1 21.2%, HLE-Diamond 11.1%. It is verbose: 175M output tokens for the index against a median of 95.9M, and 14.7 min per task at xhigh. $0.55 per index task. Qwen4-Max scores 43 on the same index.
- Games: I found no game result for any Qwen4 model. On SpireBench (A20 Ironclad, 10 seeds, checked [S23]), the same-size predecessor Qwen3.6-35B-A3B cleared Act 1 in 0% of runs, with a mean floor of 10.2. Qwen3.8-27B at xhigh cleared Act 1 in 20%, with a mean floor of 14.9. The best model, Fable 5.1, cleared 1.60 acts on average. My guess is that out of the box Qwen4-35B-A3B lands near Qwen3.8-27B: a weak player, though cheap.

## Qwen4-Max

- 2.4T-parameter sparse MoE with ~71B active, 1M context and native vision. Alibaba bills it for long-running agents and tool use, citing one science run with 454 tool calls. Weights are not open, and the release promised "open-weight, smaller-scale models from the Qwen4 series" later (checked [S7]).
- API: $1.50 in / $4.50 out per million tokens in Singapore and Virginia, and $1.413 / $4.24 in Global and Beijing. Batch is half price in Beijing. Rate limits match the 35B model, except Virginia, which allows 15,000 requests and 3M tokens per minute (checked [S9][S10]).
- Artificial Analysis: Intelligence Index 43 (52nd of 99), Terminal-Bench 4.1 47.5%, APEX-Agents 59.1%, 96 tok/s, a 64 s wait for the first answer token, and $3.27 per index task (checked [S12]).
- Training: none offered. Model Studio's fine-tuning and RL pages list no Qwen4 model (checked [S14][S15]). It can serve as a player or as a teacher for distillation. I did not check whether Alibaba's terms allow training on its outputs (not checked).

## Training routes

| Route | Qwen4? | Methods | Price | Weights out? |
|---|---|---|---|---|
| **Own GPUs, TRL** | Yes, day one | Hugging Face shows `AsyncGRPOTrainer`, LoRA, GRPO with rewards relative within groups, vLLM rollouts and a verifier; recipe Space `trl-lib/trl-recipes-qwen4` (checked [S1]) | GPU rent only (see above) | Yes, Apache-2.0 |
| **Tinker** (Thinking Machines) | No. It lists Qwen3.6-35B-A3B, Qwen3.8-27B and Qwen3.5 sizes (checked [S16]) | LoRA only. SFT, RL (PPO, importance sampling, CISPO, GSPO), DPO, distillation; you write the loop (checked [S17][S18]) | Qwen3.6-35B-A3B per million tokens: $0.45 prefill, $1.335 sample, $1.177 train at 64K, $2.14 train at 256K (checked [S16]) | Yes, downloadable (checked [S17]) |
| **Fireworks serverless training** | No. It lists Qwen3.6-35B-A3B and Qwen3.8-27B | LoRA. SFT, RL with your own reward, DPO, distillation, custom losses (checked [S19]) | Qwen3.6-35B-A3B: $0.45 / $1.335 / $2.14 per million tokens; 32 concurrent runs by default | Not stated; deploys inside Fireworks |
| **Alibaba Model Studio, fine-tuning** | No | CPT, SFT and DPO (full or LoRA) on Qwen3.x and Qwen2.5 (checked [S14]) | Per 1k training tokens, $0.0016-0.0075 in Singapore | No: "does not support ... exporting" (checked [S14]) |
| **Alibaba Model Studio, RL** | No. Qwen3.5-9B, Qwen3.6-35B-A3B and two Flash models | GSPO, custom Python reward, custom rollout with tools over MCP; enabled only through an account manager (checked [S15]) | CNY 41/h per training unit, and a 35B model takes 40 units. My reading is ~CNY 1,640/h if the units run at once (guess) | No; deploy and call by API |
| **Together** | No. Qwen3.5/3.6/3.8 only | LoRA SFT and DPO; RL not listed (checked [S20]) | Not on the page | Not checked |

Notes on these routes:
- Hosted services added Qwen3.6-35B-A3B within months of its release, so Qwen4-35B-A3B will probably follow (guess). Until then, own GPUs are the only Qwen4 route.
- Qwen3.6-35B-A3B is the same size as Qwen4-35B-A3B and is trainable today on Tinker and Fireworks. It is a reasonable stand-in for building the RL loop now (guess).
- Risk: LoRA on new MoE models has broken at serving time. A Qwen3.5-35B-A3B LoRA failed to load into vLLM over an expert-tensor format mismatch, and the fix was NVIDIA NeMo AutoModel recipes (checked [S27], April-July 2026). Qwen4 adds the PLE table and gated residual streams, so expect the same class of problem (guess).

## Published training examples

- **Qwen4-35B-A3B, RL with tools** (checked [S1]): alert triage on 12 held-out CyberDefense Bench tasks. The reward is 1 if the label and cited evidence match, plus a small bonus for fewer tool calls. Held-out results: base 4/12, update 50 6/12, update 100 3/12, while training reward kept rising. Lesson: select checkpoints on held-out seeds.
- **Card games via LoRA SFT** (checked [S24], NeurIPS 2025): Qwen2.5-7B, Llama3.1-8B and GLM4-9B, rank-8 LoRA, trained on 400k-1M samples per game from strong game AIs (DouZero, DanZero and others), on 8 H100s. DouDizhu took 11 h per 1M samples on Qwen. Qwen2.5-7B reached 0.806 DouDizhu win rate, against GPT-4o's 0.180. Games with similar rules helped each other and dissimilar ones interfered. General skill declined unless general instruction data was mixed in.
- **Tinker cookbook, multi-turn and self-play RL** (checked [S18]): `multiplayer_rl` has guess-the-number, twenty questions and Tic-Tac-Toe self-play through TextArena. Base models and results are not stated on the page.
- **RAGEN / StarPO** (checked [S25], 2025): multi-turn agent RL in four stylized environments. Finding: the "Echo Trap" collapse of reward variance, and that reasoning rarely emerges without fine-grained rewards. Base models were Qwen2.5 (known).
- **Orak** (checked [S26]): includes Slay the Spire. Qwen2.5-72B scored 9.0 against 52.9 for a novice human. SFT of Llama-3.2-1B/3B on GPT-4o and o3-mini trajectories took Spire from 0.0 to 8.0 and 10.7, with small gains on unseen games.
- COS-PLAY: GRPO and LoRA on Qwen3-8B with a skill bank, on games already in training data (see `../gap-strategy-notes-lift.notes.md`).
- I found no example of RL on a Qwen model for a deckbuilder or roguelike (checked: web search 2026-12-06).

## Fit for YARD (guess throughout)

- **Episode shape.** A full run is hundreds of decisions with one sparse outcome, which is where RAGEN saw collapse. Single fights make better episodes: the harness can replay them, and the reward is win plus HP kept. Card picks and map choices can come later as separate episodes judged by search-bot rollouts.
- **Cost, hosted.** Assume one call per combat turn: ~2,500 prompt tokens, ~800 sampled, ~8 turns per fight. At Tinker's Qwen3.6-35B-A3B prices that is ~$0.05 per fight episode. A GRPO step of 64 fights then costs ~$3, and 300 steps ~$1,000.
- **Cost, self-hosted.** Hugging Face measured ~2,660 tok/s across 64 requests on one H200 [S1]. A 64-fight step samples ~410k tokens, so ~2.5 min of rollouts plus training per step. 300 steps would take ~20-25 h on `h200x2`, about $200-250.
- **Teacher data.** The card-game result came from strong teachers. YARD's search bots win the hard difficulty in under 2% of runs, so distilling them caps the student near them. RL from outcomes, or SFT on the owner's own runs, avoids that ceiling.
- **Carrying to the next game.** Apache-2.0 weights allow one LoRA adapter per game on a shared base. The card-game paper suggests that adapters for similar games help each other and dissimilar ones interfere. Plan to retrain per game rather than expect transfer.

## Could not confirm

- The exact active and total parameter counts (3B vs 3.8B; 56B vs 57B), and the Q4_K_M size (32.9 vs 36.0 GB).
- Any training memory figure for Qwen4 itself. The figures above are for the predecessor or are rules of thumb.
- The Hugging Face Jobs price for `h200x2`. The $10/h figure is the Inference Endpoints price.
- When any hosted service will add Qwen4-35B-A3B, and whether Qwen4-Max will ever get fine-tuning.
- Whether Alibaba's terms allow distilling Qwen4-Max outputs.
- How fast it runs on an M4 Max or a GTX 1080.
- Any game benchmark for Qwen4.

## Sources (all opened 2026-12-06)

- [S1] Hugging Face blog, "Qwen4" (published 2026-12-04): https://huggingface.co/blog/qwen4
- [S2] Model card: https://huggingface.co/Qwen/Qwen4-35B-A3B
- [S3] Qwen4 collection: https://huggingface.co/collections/Qwen/qwen4
- [S4] GGUF repo: https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF
- [S5] Unsloth Qwen4 guide (updated 2026-12-04): https://unsloth.ai/docs/models/qwen4
- [S6] Winzheng article (2026-12-05): https://www.winzheng.com/en/article/qwen4-35b-a3b-on-device-intelligence-release-2026
- [S7] Alibaba Cloud press release, Qwen4-Max (2026-11-16): https://alibabacloud.com/en/press-room/alibaba-unveils-qwen4-max
- [S8] TechNode (2026-11-16): https://technode.com/2026/11/16/alibaba-launches-qwen4-max-with-lower-api-prices-and-a-million-token-context-window/
- [S9] Model Studio pricing (updated 2026-12-05): https://www.alibabacloud.com/help/en/model-studio/model-pricing
- [S10] Model Studio rate limits (dated 2026-12-07): https://www.alibabacloud.com/help/en/model-studio/rate-limit
- [S11] Artificial Analysis, Qwen4 35B A3B: https://artificialanalysis.ai/models/qwen4-35b-a3b
- [S12] Artificial Analysis, Qwen4 Max: https://artificialanalysis.ai/models/qwen4-max
- [S13] OpenRouter: https://openrouter.ai/qwen/qwen4-35b-a3b
- [S14] Model Studio fine-tuning overview (updated 2026-11-24): https://www.alibabacloud.com/help/en/model-studio/model-training-overview
- [S15] Model Studio RL training: https://help.aliyun.com/en/model-studio/rl-training-overview/
- [S16] Tinker models and pricing: https://tinker-docs.thinkingmachines.ai/tinker/models/models_and_pricing/
- [S17] Tinker overview: https://tinker-docs.thinkingmachines.ai/tinker/
- [S18] Tinker cookbook: https://github.com/thinking-machines-lab/tinker-cookbook and its `tinker_cookbook/recipes/multiplayer_rl`
- [S19] Fireworks serverless training: https://docs.fireworks.ai/fine-tuning/training-api/serverless.md
- [S20] Together fine-tuning models: https://docs.together.ai/docs/fine-tuning/supported-models
- [S21] Hugging Face pricing: https://huggingface.co/pricing
- [S22] RunPod pricing: https://www.runpod.io/pricing
- [S23] SpireBench, arXiv 2610.12596v2 (2026-12-01): https://arxiv.org/html/2610.12596v2
- [S24] "Can Large Language Models Master Complex Card Games?", arXiv 2509.01328: https://arxiv.org/abs/2509.01328 and https://arxiv.org/html/2509.01328v5
- [S25] RAGEN, arXiv 2504.20073: https://arxiv.org/abs/2504.20073
- [S26] Orak, arXiv 2506.03610v3: https://arxiv.org/html/2506.03610v3
- [S27] NVIDIA forum, LoRA on recent MoE models in vLLM: https://forums.developer.nvidia.com/t/anyone-have-a-solution-for-lora-training-of-recent-moe-models-like-qwen3-5-35b-a3b-or-gemma-4-26b-a4b-and-successfully-running-in-vllm/366223
- [S28] Qwen3.8-2.4T-A95B article (2026-08-13): https://rits.shanghai.nyu.edu/ai/qwen3-8-2-4t-a95b-alibaba-open-weights-its-max-tier-flagship/
