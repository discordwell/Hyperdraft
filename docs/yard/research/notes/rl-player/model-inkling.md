# Inkling: can it be trained to play the game?

Research note, written 2026-12-06 for the RL-player feasibility study. It covers the model the owner called "Inkling".

Labels: **checked [Sn]** means I opened that page on 2026-12-06 (sources listed at the end with their own dates). **known** means my own knowledge, which ends around mid 2026. **guess** means my inference. **search only** means it came from a search-result summary and I did not open the page. All prices, context sizes, licences and dates below come from pages I opened.

## Bottom line

- "Inkling" is a family of open-weight models from **Thinking Machines Lab** (Mira Murati's company). There are four releases: Inkling (2026-07-15), Inkling-Small (2026-07-30), Inkling 2 Small (2026-11-05, weights 2026-11-12) and **Inkling 2 Mini (2026-11-20)**. checked [S2]
- "A new Inkling model" on 2026-12-06 most likely means **Inkling 2 Mini**, released 16 days earlier. It is also the only one that runs on the owner's own hardware. Inkling 2 Small, released a month ago, is the other possibility. guess, reasons below.
- All four have open weights under **Apache 2.0** plus an Acceptable Use Policy. checked [S6][S7][S8][S9]
- **Training is the maker's main pitch.** Their hosted API, Tinker, lets the user's own code run the environment and compute the reward. Tinker runs the GPUs for sampling and LoRA training, so a grader-based RL loop around the deterministic TypeScript engine fits it directly. checked [S11][S12]
- On Tinker, Inkling 2 Mini costs $0.15 prefill, $0.50 sample and $0.75 train per million tokens at 64K training context. There is also a free, rate-limited tier. Inkling 2 Small costs twice as much. checked [S10]
- Inkling 2 Mini (26.4B total, 3.4B active, about 20 GB) runs on the 64 GB M4 Max for evaluation. A QLoRA fine-tune of it fits a rented 24 GB GPU (21.1 GB peak). checked [S6][S22] An 8 GB GTX 1080 can at most run it partly offloaded to system RAM, and cannot train it (guess). Inkling 2 Small needs at least 500 GB of VRAM, so for this owner it is reachable only through Tinker or an API. checked [S7]
- I found **no published result of any Inkling model trained to play a game** and no game-playing benchmark for any of them. The nearest examples are listed under "Published examples". One is a Tinker cookbook recipe that RL-trains a small Qwen model at tic-tac-toe by self-play. checked [S16] The other is an RL-trained multi-turn tool-using forecasting agent built on Inkling 2 Small. checked [S17]

## 1. What "Inkling" is, and which one the owner means

| Candidate | Maker | Released | Fits "new Inkling model"? |
|---|---|---|---|
| **Inkling 2 Mini** | Thinking Machines Lab | 2026-11-20 | **Most likely.** It is the newest (16 days old), it is the release press and aggregators cover as a laptop model, and its launch post benchmarks it against Qwen3.8-27B. checked [S2][S5][S26] |
| Inkling 2 Small | Thinking Machines Lab | 2026-11-05 on Tinker; weights on Hugging Face 2026-11-12 | Possible. New, and the strongest of the family. checked [S4] |
| Inkling-Small | Thinking Machines Lab | 2026-07-30 | Unlikely. Four months old and replaced by Inkling 2 Small. checked [S3] |
| Inkling (original) | Thinking Machines Lab | 2026-07-15 | Unlikely. Its Tinker listings retire on 2026-12-14. checked [S1][S10] |
| "Inkling 3" | Product Hunt listing | 2026-07-20 | Not a model. The page is the Product Hunt launch post for the original 975B Inkling ("Open weights 975B multimodal model built for fine-tuning"). checked [S29] |
| Inkling (Ink & Switch), Wacom Inkling | research sketching project; a digital pen | n/a | Not models. search only |
| Inkling (Bonsai) | Bonsai, acquired by Microsoft | 2017-2018 | A programming language for "machine teaching" RL curricula, not a model. known (from memory; it may be retired) |

Other spellings ("Ink", "Inklings") turned up nothing else released in the last three months. The search found only the Thinking Machines family. search only

Cross-reference for the "Quern" note: the Inkling 2 Mini launch post and Artificial Analysis both use **Qwen3.8-27B** as Mini's peer. checked [S5][S26] So if the owner read about both launches together, "Quern" is probably Qwen. guess

## 2. The family at a glance

| | Inkling 2 Mini | Inkling 2 Small | Inkling-Small | Inkling |
|---|---|---|---|---|
| Total / active params | 26.4B / 3.4B (5.4B counting the looped layers) | 594B / 17B | 276B / 12B | 975B / 41B |
| Architecture | MoE, 24 layers; the middle 12 run 3 times per token; 8 of 128 experts | MoE, 48 layers, 8 of 384 experts | MoE, 42 layers, 6 of 256 + 2 shared | MoE, 256 routed + 2 shared, 6 active |
| Input | text, image | text, image | text, image, audio | text, image, audio |
| Context | up to 1M | up to 1M | up to 1M | up to 1M |
| Native precision / checkpoint | NVFP4 + MXFP8, ~20 GB | NVFP4; MXFP8 variant | BF16; NVFP4 variant | BF16; NVFP4 variant |
| Licence | Apache 2.0 + AUP | Apache 2.0 | Apache 2.0 | Apache 2.0 |
| Thinking control | `reasoning_effort` "none" to "max" or 0 to 0.99, default 0.9 | "variable effort", evals at 0.99 | | effort 0.2 to 0.99 |

Sources: Mini checked [S5][S6][S22]; 2 Small checked [S4][S7]; Inkling-Small checked [S3][S8]; Inkling checked [S1][S9]. The Hugging Face safetensors metadata gives slightly different totals: 266B for Inkling-Small and 952B for Inkling. checked [S8][S9]

## 3. Running it on the owner's hardware

| Machine | Inkling 2 Mini | Inkling 2 Small and larger |
|---|---|---|
| **64 GB Apple M4 Max** | **Runs.** The model card asks for Apple silicon with 32 GB or more. It runs through Ollama, llama.cpp (`macos-arm64` build) or MLX. checked [S6][S21] Unsloth's recommended UD-Q4_K_XL GGUF is 17.63 GB and needs about 17-18 GB of memory; 8-bit needs 24 GB. checked [S21] **Training on the Mac: no documented route.** Unsloth's fine-tuning page does not cover Apple silicon or MLX. checked [S22] Community MLX 4-bit and 2-bit conversions exist, and mlx-vlm support was merged 2026-11-20 (search only). | No. Inkling 2 Small at 4-bit is about 310 GB. checked [S22] Inkling-Small in NVFP4 is about 180 GB. checked [S20] |
| **8 GB GTX 1080** | Inference only, partly offloaded. llama.cpp's `cuda12-legacy` build covers the GTX 10 series. checked [S21] The smallest quant (UD-IQ1_S) is 7.76 GB and needs about 9 GB, so it does not fit in VRAM alone. checked [S21] Splitting layers with system RAM should work slowly. guess Pascal has no FP4 or FP8 hardware, and Unsloth has listed compute capability 7.0+ as its minimum. known, may be out of date So **no training here.** guess | No. |
| **Rented 24 GB GPU** (4090, L4, A10 class) | Q4 inference fits. **QLoRA SFT fits: Unsloth peaks at 21.1 GB on 24 GB GPUs**, where TRL needs over 40 GB. checked [S22] RL is the weak spot: Unsloth's fast vLLM inference "is not supported for Inkling 2 training yet", so rollouts would run through slow generation. checked [S22] | No. |
| **Rented 80 GB GPU** (A100 or H100) | QLoRA at 29.4 GiB peak (2,048 tokens, A100 80GB). 16-bit LoRA peaked at 59 GB on a 96 GB card, so it should fit 80 GB (guess). Full fine-tuning with `adamw_8bit` runs out of memory (needs about 98 GB); it fits only with `optim="lomo"` (59 GB). checked [S22] The card lists vLLM and SGLang for serving. checked [S6] | No. Inkling 2 Small needs at least 500 GB of VRAM in NVFP4 (2x B300 or 4x H200) and at least 800 GB in MXFP8. checked [S7] |

Looped layers keep a separate KV cache for each pass, so memory grows beyond the file size as context grows. checked [S23]

## 4. API access: price, context, limits

**First-party (Tinker), per million tokens** checked [S10]:

| Model | Prefill | Cached prefill | Sample | Train (64K ctx) | Train (256K ctx) | Note |
|---|---|---|---|---|---|---|
| Inkling 2 Mini | $0.15 | $0.015 | $0.50 | $0.75 | $1.50 | Free 64K tier, "rate limited" (no number given); samples up to 1M context |
| Inkling 2 Small | $0.30 | $0.03 | $1.00 | $1.50 | $3.00 | |
| Inkling-Small | $0.58 | $0.116 | $1.44 | $1.73 | $3.47 | |
| Inkling | $1.87 | $0.374 | $4.68 | $5.61 | $11.23 | Retiring 2026-12-14 |
| *Qwen3.8-27B, for comparison* | $0.6975 | $0.1395 | $5.595 | $4.103 | $7.46 | |

On Tinker, Inkling 2 Mini costs about a fifth of Qwen3.8-27B to prefill or train and about a tenth to sample. checked [S10]

**Third-party inference** (no training), from OpenRouter's endpoint listing. checked [S24][S25]

- **Inkling 2 Mini.** OpenRouter lists it from 2026-11-21. Input costs $0.025-$0.15 and output $0.10-$0.60 per million tokens across 8 endpoints (Chutes, Darkbloom, Prime Intellect, Relace, DeepInfra, io.net). Context is 131K-1M depending on the provider, and most endpoints cap output at 65,536 tokens.
- **Inkling 2 Small.** OpenRouter lists it from 2026-11-09. Input costs $0.075-$0.30 and output $0.25-$1.00 per million across Prime Intellect, Cloudflare, DeepInfra, Fireworks, Modal, Nebius and Together, all with 1M context.
- Both accept `tools`, `tool_choice` and `reasoning_effort`. checked [S24][S25] (OpenRouter model pages)

**Rate limits:** I found no published number for Tinker or for the paid OpenRouter endpoints. A third-party listing claims 20 requests per minute for a free Inkling 2 Small endpoint. search only

## 5. What it is good at

**Inkling 2 Mini.** Self-reported figures, checked [S5]:

- Agentic coding: SWE-bench Verified (bash only) 79.2%; Terminal Bench 2.1 71.6% against Qwen3.8-27B's 73.0%.
- Agentic search and tool use: BrowseComp (with compaction) 79.0%; MCP Atlas 82.7%; EnterpriseOps-Gym 42.0% against Qwen's 44.2%; AutomationBench 41.8% against 48.2%.
- Reasoning: ARC-AGI v1/v2 84.5% / 49.3%; HLE-Diamond 15.2%.
- Long context: LongBench v2 66.9%; MRCR 8-needle at 256-512K 46.4%.
- Weak spots: MultiChallenge (multi-turn) 50.0%; ComplexConstraints 33.4%. In internal safety tests it took destructive actions in 10.2% of cases.

The model card names its own limits: "repetitive reasoning loops, less reliable tool use", plus factual recall gaps. checked [S6]

Independent, Artificial Analysis (2026-11-20), checked [S26]:

- Intelligence Index 20, the same as Qwen3.8 27B with about 5x fewer active parameters.
- About 152K output tokens per index task (Qwen uses about 110K).
- $0.59 and 9.0 minutes per task, against $3.53 and 38.2 minutes for Qwen.

**Inkling 2 Small.** Self-reported figures, checked [S4]:

- ARC-AGI-2 81.7%; HLE (text only) 44.1%.
- Tool use: Tau 3 Banking 40.4%; MCP Atlas 85.4%; BrowseComp 90.2%.
- Long context: AA-LCR 83.3%.

Independent, Artificial Analysis (2026-11-05), checked [S27]:

- Intelligence Index 31, the same as Gemini 3.8 Flash (high).
- Terminal-Bench 4.0 13%, against Claude Sonnet 5.5's 30%.
- About 150K output tokens per task; $1.18 per task.

On the Agent Arena index it ranks #33 of 78 with a score of 1,104 (updated 2026-12-04). checked [S28]

**Games:** no Inkling model reports a game-playing benchmark. The launch posts show models *building* games, such as a snake game, a flight simulator and a city simulator, and Inkling 2 Small scores 1424 on DesignArena Game Dev. checked [S1][S4][S5] A search of the Kaggle Game Arena turned up no Inkling entry. search only

**What this means for a game player:** guess

- Mini is a capable small agent, but it spends many tokens at its default effort (0.9).
- Its card warns about unreliable tool calls and reasoning loops.
- A player built on it should therefore use low effort, a list of legal actions and a strict action format.

## 6. What training it allows

### Through the maker's API (Tinker)

- **Shape.** Tinker exposes four primitives: `sample`, `forward_backward`, `optim_step` and `save_state`. "You write the loop, loss, and rewards"; Tinker runs the GPUs and stores checkpoints. checked [S11]
  - There is no managed "upload a grader" product. The reward is whatever the user's code computes.
  - That suits a deterministic local engine: the environment runs on the owner's machine and only tokens go to Tinker. guess
- **Methods.**
  - The docs list SFT, RL (GRPO, PPO), DPO and distillation. checked [S12]
  - Loss pages exist for Cross-Entropy, Importance Sampling, PPO, CISPO, DRO, GSPO, StableReinforce (alpha) and Custom. checked [S12]
  - Tinker added top-k logprobs for distillation and has on-policy distillation recipes. checked [S11]
  - Full fine-tuning is in beta. checked [S11]
- **LoRA.**
  - Default rank is 32. checked [S13]
  - "LoRA performs equivalently to FullFT for reinforcement learning even with small ranks." checked [S13]
  - LoRA needs a learning rate about 10x higher than full fine-tuning. checked [S13]
  - No maximum rank is stated (not found).
- **Multi-turn and multi-agent.**
  - An Environment abstraction supports multi-turn episodes. checked [S15]
  - Cookbook recipes cover guess-the-number, Twenty Questions and tic-tac-toe self-play. checked [S15][S16]
- **Taking the result out.**
  - A trained LoRA downloads and converts with `weights.build_lora_adapter` to a PEFT adapter for vLLM or SGLang. checked [S14]
  - The page does not say whether the Inkling family is supported. It names only DeepSeek V3.1 as unsupported. checked [S14]
  - Sampling from any saved checkpoint works in Tinker, and a sampling API compatible with OpenAI and Anthropic interfaces is in beta. That interface could plug into a harness's existing LLM player. checked [S11]; fit is a guess
- **Data.** "Customer content belongs to the customer, and Tinker says it never trains on it." checked [S11]
- **Prices:** see section 4.

### On the weights

- **Unsloth (Mini).** Supports QLoRA, 16-bit LoRA and full fine-tuning, with free Kaggle (2x T4) and Colab notebooks. checked [S22]
  - It exports to LoRA, merged 16-bit (53 GB) or GGUF. The GGUF export needs about 150 GB of free disk and produced a 17.48 GB q4_k_m file. checked [S22]
  - **GRPO/GSPO are not covered for Inkling 2.** checked [S22]
- **RL frameworks named by the maker.** SkyRL, Miles and NVIDIA AutoModel for Mini checked [S5]; Miles, SkyRL and Snowflake Cortex Training for 2 Small checked [S4]. I did not open their docs.
- **Distillation.** Hugging Face suggests TRL's GOLD algorithm for distilling Inkling into smaller models. checked [S20]
- **Ecosystem.** The Hub lists 122 adapters, 206 fine-tunes and 484 quantizations of Mini. checked [S6]

## 7. Published examples closest to "train it to play the game"

- **Tic-tac-toe self-play, Tinker cookbook.** checked [S16] Not Inkling: the default base is Qwen3.5-4B, and the results were measured on Qwen3-4B.
  - One model plays both sides through a shared coordinator.
  - Against a minimax opponent, the base model lost 20 of 20 games; the step-40 model drew 20 of 20.
  - Past step 80, training collapsed into a degenerate equilibrium. Pick the checkpoint on held-out play.
  - A run takes about 1-2 hours. Changing the base model to Inkling 2 Mini should be a configuration change. guess
- **Forecasting agent on Inkling 2 Small.** Mantic guest post, 2026-11-24. checked [S17]
  - Multi-turn tool use: point-in-time news, Wikipedia, economic time series and a Python sandbox; one worked example made 49 tool calls.
  - Training used async RL with StableReinforce on Tinker, with a log-score reward anchored to real outcomes.
  - The result is "roughly as accurate as Fable 5.2 (medium)" at "15x cheaper" per forecast.
  - Episode length and cost are not given.
- **Customisation speed.** Inkling 2 Small matched Inkling-Small's final score on a financial-summarisation task "with just 75 training steps". checked [S4]
- **Poker equity calibration on Inkling** (independent repository). checked [S19]
  - RL with a Brier-score reward and a CFR+ solver as the oracle, run through Tinker.
  - About 13M output tokens and about 15 hours for a full reproduction.
  - Result: "within seed-to-seed noise of base Inkling" at pilot scale. This is a small negative result: a few RL steps did not move a built-in bias.
- **Text-to-SQL RL on Tinker.** Not Inkling: the base is Kimi-K2.6. checked [S18] Its settings are a ready template for a multi-turn RL configuration:
  - LoRA rank 32, CISPO, batch 64, group 16, learning rate 5e-5.
  - Up to 5 turns of 3,072 tokens each.
- **Hugging Face + OpenEnv ECHO demo.** Inkling was post-trained on Tinker with a world-model loss. It is a demo with no reported numbers. checked [S20]
- **No example found** of an Inkling model trained on a card game, a roguelike or any video game.

## 8. Rough cost of RL on Tinker (all guesses)

Assumptions:

- Each decision sends a fresh state prompt of about 2,000 tokens and samples about 300 at low effort.
- A fight takes about 40 decisions.
- Training is charged on every token of each trajectory.

On Inkling 2 Mini, one fight then costs:

| Item | Tokens | Rate | Cost |
|---|---|---|---|
| Prefill | 80K | $0.15/M | $0.012 |
| Sample | 12K | $0.50/M | $0.006 |
| Train | 92K | $0.75/M | $0.069 |
| **Total** | | | **about $0.09** |

At that rate, 10,000 trained fights cost about **$900**. Inkling 2 Small costs about twice as much.

A whole run of about 1,000 decisions costs about $2 on Mini, so 2,000 runs would cost about $4-5K. Two changes push costs down: a cached shared prefix holding the rules text, and training on single fights started from saved states, which the deterministic engine allows. Two push them up: a growing transcript, and high reasoning effort (Mini averaged about 152K output tokens per Artificial Analysis task).

I could not confirm whether Tinker's train rate counts prompt tokens. That alone moves these figures by about 2-5x.

## 9. Recommendation

guess, grounded in the facts above:

1. **Use Inkling 2 Mini as the model to train.**
   - It is the cheapest on Tinker, with a free tier for prompt-only experiments.
   - It runs on the 64 GB Mac for local evaluation and self-play inference.
   - QLoRA fits a rented 24 GB GPU, and the licence is Apache 2.0.
   - The obvious route is Tinker RL with the TypeScript engine as the environment on the owner's machine, structured like the tic-tac-toe recipe.
2. **Keep Inkling 2 Small as the stronger baseline or teacher.** It is reachable only through Tinker or an API. Use it if Mini's ceiling is too low, or distill it into Mini on-policy.
3. **Skip the original Inkling and Inkling-Small.** Inkling retires from Tinker on 2026-12-14. Inkling-Small costs more than Inkling 2 Small on Tinker and is weaker on Artificial Analysis (index 13, against 31). checked [S10][S27]
4. **Carrying over to the next game depends on the interface, not on Inkling.** A LoRA trained on one game's text interface will carry over only as far as the next game shares that interface and its kind of decisions. Training on more than one game through the harness's common text format is the lever. guess

## 10. What I could not confirm

- Rate limits in numbers for Tinker (free or paid) and for the paid third-party APIs.
- Tinker's maximum LoRA rank.
- Whether Tinker's train price counts prompt tokens.
- Whether `build_lora_adapter`, vLLM-LoRA and SGLang-LoRA support Inkling 2 Mini's looped architecture.
- Any MLX LoRA training route for Mini on a Mac.
- Real GTX 1080 speeds.
- Mini's exact tool-call format.
- Any game-playing benchmark or game RL result for an Inkling model.
- Whether SkyRL, Miles and AutoModel have working Inkling 2 recipes. I did not open their docs.
- The original Inkling's release date comes from the maker's post; the Hugging Face card gives none. checked [S1][S9]

## Sources

All opened 2026-12-06. The date after each is the page's own date where it shows one.

- [S1] https://thinkingmachines.ai/news/introducing-inkling/ (2026-07-15)
- [S2] https://thinkingmachines.ai/news/ (news index, latest entry 2026-11-24)
- [S3] https://thinkingmachines.ai/news/inkling-small/ (2026-07-30)
- [S4] https://thinkingmachines.ai/news/inkling-2-small/ (2026-11-05, update 2026-11-12)
- [S5] https://thinkingmachines.ai/news/inkling-2-mini/ (2026-11-20)
- [S6] https://huggingface.co/thinkingmachines/Inkling-2-Mini (card release date 2026-11-20)
- [S7] https://huggingface.co/thinkingmachines/Inkling-2-Small (undated)
- [S8] https://huggingface.co/thinkingmachines/Inkling-Small (undated)
- [S9] https://huggingface.co/thinkingmachines/Inkling (undated)
- [S10] https://tinker-docs.thinkingmachines.ai/tinker/models/ (Models & Pricing, undated)
- [S11] https://thinkingmachines.ai/news/one-year-of-tinker/ (2026-10-15)
- [S12] https://tinker-docs.thinkingmachines.ai/ (docs home, undated)
- [S13] https://tinker-docs.thinkingmachines.ai/tinker/lora-primer/ (undated)
- [S14] https://tinker-docs.thinkingmachines.ai/tutorials/deployment/lora-adapter/ (undated)
- [S15] https://tinker-docs.thinkingmachines.ai/cookbook/recipes/multiplayer-rl/ (undated)
- [S16] https://github.com/thinking-machines-lab/tinker-cookbook/tree/main/tinker_cookbook/recipes/multiplayer_rl/text_arena (README, undated)
- [S17] https://thinkingmachines.ai/news/training-a-scalable-forecasting-agent/ (2026-11-24)
- [S18] https://thinkingmachines.ai/news/putting-task-expertise-into-rl/ (2026-08-27)
- [S19] https://github.com/arpjw/inkling (undated)
- [S20] https://huggingface.co/blog/thinkingmachines-inkling (2026-07-15, updated for Inkling 2 Small)
- [S21] https://unsloth.ai/docs/models/inkling-2-mini (mentions a 2026-11-23 update)
- [S22] https://unsloth.ai/docs/models/inkling-2-mini/fine-tuning (undated)
- [S23] https://huggingface.co/ggml-org/Inkling-2-Mini-GGUF (undated)
- [S24] https://openrouter.ai/api/v1/models/thinkingmachines/inkling-2-mini/endpoints, plus https://openrouter.ai/thinkingmachines/inkling-2-mini (model created 2026-11-21)
- [S25] https://openrouter.ai/api/v1/models/thinkingmachines/inkling-2-small/endpoints, plus https://openrouter.ai/thinkingmachines/inkling-2-small (model created 2026-11-09)
- [S26] https://artificialanalysis.ai/articles/inkling-2-mini (2026-11-20)
- [S27] https://artificialanalysis.ai/articles/thinking-machines-releases-inkling-2-small-highest-scoring-open-weights-model-outside-of-chinia-upon-weights-release-it (2026-11-05)
- [S28] https://arena.ai/leaderboard/agent/models/inkling-2-small-6u86 (updated 2026-12-04)
- [S29] https://www.producthunt.com/posts/inkling-3 (2026-07-20)
- [S30] https://arxiv.org/abs/2609.32913 (Allspark, 2026-09-26). It reports Inkling runs on ARC-AGI-2; the abstract page gives no numbers.
