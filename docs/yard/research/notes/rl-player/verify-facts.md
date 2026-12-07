# Fact check: the models and services in the RL-player report

Written 2026-12-06. This note checks `../../rl-player-feasibility.md` (the
report) and its notes `model-quern.md` (N1) and `model-inkling.md` (N2). The
lens is the facts about the two models and the services: release dates,
licences, sizes, prices, context lengths and training routes. I reopened every
web source the report leans on for those facts, then searched again for
anything newer that contradicts them.

Labels:

- **checked** means a page I opened on 2026-12-06. The URL and the page's
  own date are given, or "undated".
- **known** means my own knowledge, which ends about mid 2026.
- **guess** means my inference.
- **search only** means a search-result summary. I did not open the page.

Search queries held only model names, service names and general terms.

## Verdict

The report's facts about the two models hold. The release dates, licences,
parameter counts, context lengths, Tinker prices, GPU rents and the Qwen4 RL
recipe all match the pages they cite.

- **One claim is wrong.** Inkling 2 Small is not "Tinker only". Fireworks
  serverless training lists it too.
- **Four claims go further than their source.**
  - "Unsloth has no RL for Inkling 2 Mini." The page does not mention RL.
  - The vLLM failure cause. The forum poster only suspected it.
  - "Stopped there" in the card-game paper. The paper says "approaches".
  - Mini's smallest file. The file is 7.76 GB. Running it needs about 9 GB.
- **One omission matters.** The maker names self-hosted RL routes for Inkling
  2 Mini. The report gives Mini only Tinker and Unsloth SFT.

No correction changes the report's answer or its recommendation.

The newer search found nothing that contradicts how the report identifies the
two models. It turned up five facts the report can use:

- Hugging Face **Jobs**, the product the Qwen4 recipe runs on, prices two
  H200s at $10.00 an hour. That settles N1's open question.
- Unsloth now has a "Train Qwen4" page. It covers SFT with LoRA on NVIDIA
  GPUs only. It has no RL and no Mac route.
- NVIDIA NeMo AutoModel has SFT and LoRA recipes for Inkling 2 Mini, on four
  GB200 GPUs. It says an adapter trained on the attention layers alone loads
  in vLLM.
- Fireworks defines its training charge as "tokens you train on (passed through
  `forward_backward`)". That wording leans toward the report's higher cost
  figure ($880, not $210), but it is not Tinker's own wording.
- No model named Quern, Quirn, Kern or Qwern exists. There is no Inkling
  release after Inkling 2 Mini, and no second open Qwen4 model.

## Wrong, with the correction

| # | Report says | Correction | Source |
|---|---|---|---|
| W1 | Inkling 2 Small's training route is "Tinker only, at twice Mini's price" (table "What Quern and Inkling are", last row) | Fireworks serverless training lists `accounts/fireworks/models/inkling-2-small`. Training there is LoRA only, with a 262,144-token context. The page shows no price for it. The maker's 2026-11-12 update lists Fireworks among the API hosts and names fine-tuning integrations. The model card names Miles, SkyRL and Snowflake Cortex Training for post-training. "Twice Mini's price" holds for Tinker. | checked: https://docs.fireworks.ai/fine-tuning/training-api/serverless.md (undated); https://thinkingmachines.ai/news/inkling-2-small/ (2026-11-05, update 2026-11-12); https://huggingface.co/thinkingmachines/Inkling-2-Small (undated) |

## Goes further than its source

| # | Report says | What the page says | Source |
|---|---|---|---|
| O1 | "Unsloth fits SFT on a 24 GB GPU but has no RL for it" [S11] | The SFT half holds: "On 24 GB GPUs, Unsloth peaks at 21.1 GB, while TRL needs over 40 GB." The page does not mention GRPO, GSPO or RL at all, so "has no RL" is read from silence. It does say "vLLM fast inference is not supported for Inkling 2 training yet", so any RL rollouts there would be slow. Verdict: **cannot be confirmed** as stated. | checked: https://unsloth.ai/docs/models/inkling-2-mini/fine-tuning (undated) |
| O2 | Mini's only routes are Tinker and Unsloth SFT. Only Qwen4 gets an own-GPU RL route (summary, first bullet; table row "Inkling") | Mini's launch post names "SkyRL, Miles, and NVIDIA AutoModel" for RL fine-tuning. I found no working Mini RL recipe in two of them. NeMo AutoModel's Mini page covers SFT and LoRA only, on 1 node of 4 GB200s. The Miles README names the original Inkling, not Inkling 2. I did not open SkyRL's docs. Verdict: **incomplete**. Mini has maker-named self-hosted RL routes, but no published recipe. | checked: https://thinkingmachines.ai/news/inkling-2-mini/ (2026-11-20); https://docs.nvidia.com/nemo/automodel/model-coverage/vision-language-models/thinkingmachines/Inkling-2-Mini (undated); https://github.com/radixark/miles (README, undated) |
| O3 | "A LoRA trained on the previous Qwen3.5-35B-A3B failed to load into vLLM over an expert-weight format mismatch" [S26] | The failure holds. The cause is only the poster's suspicion: "a mismatch between the Unsloth LoRA format of fused expert tensors". A later reply gives a fix: NVIDIA NeMo AutoModel recipes, whose adapters serve with vLLM's `--enable-lora`. The thread runs from 2026-04-10 to 2026-07-30. Verdict: **holds, but the cause is a suspicion, and a fix was offered**. | checked: https://forums.developer.nvidia.com/t/anyone-have-a-solution-for-lora-training-of-recent-moe-models-like-qwen3-5-35b-a3b-or-gemma-4-26b-a4b-and-successfully-running-in-vllm/366223 |
| O4 | "Small models fine-tuned on card-game bots approached their teachers and stopped there" [S21] | The paper says performance "gradually approaches that of the teacher model" as the data grows. It does not say the models stopped there. "Stopped there" is the report's inference. It is plausible, since a copy rarely beats its teacher, but it is a guess. | checked: https://arxiv.org/html/2509.01328v5 (v5, 2025-10-21) |
| O5 | "The GTX 1080's 8 GB cannot hold even Mini's smallest file, which needs about 9 GB" [S17] | The smallest file, UD-IQ1_S, is 7.76 GB. Running it needs about 9 GB of memory. So the file would fit in 8 GB, but running it would not. The conclusion stands: the card cannot run the model from its own memory alone. | checked: https://unsloth.ai/docs/models/inkling-2-mini (undated; newest section "24th November Update") |

## Holds

Each row is a claim in the report, the page I reopened, and what it says.

**Qwen4-35B-A3B**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| Released 2026-12-04 by Alibaba's Qwen team | Holds: "Published December 4, 2026". The Unsloth page agrees: "Released December 4, 2026 under Apache 2.0". | checked: https://huggingface.co/blog/qwen4 (2026-12-04); https://unsloth.ai/docs/models/qwen4 (updated 2026-12-04) |
| Apache-2.0 | Holds, in both the blog and the card | checked: blog above; https://huggingface.co/Qwen/Qwen4-35B-A3B (citation dated December 2026) |
| About 56B in all; 3B to 3.8B active; the blog and the card differ | Holds. The blog gives "~35B main parameters and ~3.8B active", plus 20.5B of n-gram embedding, "(~56B total)", while its Hub tag says 57B. The card gives "35B with 3B activated, plus 20B n-gram embedding and 2B MTP", and its metadata says 57B. | checked: blog and card above |
| Context 1M tokens | Holds: "1,048,576 natively" | checked: card above |
| The launch post trains a LoRA by GRPO on 2 H200s with TRL | Holds. TRL's `AsyncGRPOTrainer` updates a LoRA on `h200x2`. One GPU runs vLLM sampling and the other trains. | checked: blog above |
| Held-out results: base 4/12, update 50 6/12, update 100 3/12 | Holds, verbatim | checked: blog above |
| About 2,660 output tokens a second across 64 requests on one H200 | Holds, with a caveat. The figure is vLLM on BF16 weights with MTP speculative decoding, serving the base model. The page gives no speed with a LoRA adapter loaded, which is how RL rollouts would run. The 14-hour sampling estimate therefore rests on the best case [guess]. | checked: blog above |
| No hosted service trains Qwen4 yet; Tinker and Fireworks stop at the same-size Qwen3.6-35B-A3B | Holds. Tinker's Qwen models are Qwen3.8-27B, Qwen3.6-35B-A3B, Qwen3.5 and Qwen3-8B. Fireworks has Qwen3.6-35B-A3B and Qwen3.8-27B. Together also has no Qwen4. Model Studio lists no Qwen4 on its fine-tuning page or its RL page. "Hosted" has to mean hosted training: Alibaba already serves Qwen4-35B-A3B by API at $0.06 in and $0.36 out per million tokens in Singapore. | checked: https://tinker-docs.thinkingmachines.ai/tinker/models/ (undated); Fireworks page above; https://docs.together.ai/docs/fine-tuning/supported-models (undated); https://www.alibabacloud.com/help/en/model-studio/model-training-overview (updated 2026-11-24); https://help.aliyun.com/en/model-studio/rl-training-overview/ (date field empty); https://www.alibabacloud.com/help/en/model-studio/model-pricing (updated 2026-12-05) |
| 4-bit needs 21 to 25 GB | Holds, as RAM plus VRAM, or unified memory. Unsloth moves the 20B n-gram table to SSD for this figure. The MLX 4-bit file is 34.0 GB and peaks at 35.0 GB. Both fit the 64 GB laptop. | checked: Unsloth Qwen4 page above |

**Qwen4-Max**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| Closed, generally available 2026-11-16 | Holds in substance. The press release is dated November 16, 2026 and says Qwen4-Max "is available now on QwenCloud via the Token Plan and API". It says neither "closed" nor "generally available". It promises "Open-weight, smaller-scale models from the Qwen4 series" later. TechNode says it became generally available "on Monday", after a limited preview from 2026-11-11, and does not say the weights are open. The New Stack's headline is "With Qwen4-Max, Alibaba puts the open source jacket back on the hanger". | checked: https://alibabacloud.com/en/press-room/alibaba-unveils-qwen4-max (2026-11-16); https://technode.com/2026/11/16/alibaba-launches-qwen4-max-with-lower-api-prices-and-a-million-token-context-window/ (2026-11-16); https://thenewstack.io/qwen4-max-alibaba-open-weights/ (undated; headline only) |
| 2.4T total, about 71B active | Holds: "2.4 trillion total parameters ... activates only 71 billion per token" | checked: press release above |
| No fine-tuning offered | Holds. Neither Model Studio training page lists any Qwen4 model. | checked: both Model Studio pages above |
| $1.50 per million prompt tokens and $4.50 per million output tokens in Singapore | Holds. Virginia has the same price. Global and Beijing charge $1.413 and $4.24. There is one price tier up to 1M input tokens. | checked: Model Studio pricing above (updated 2026-12-05) |

**Inkling 2 Mini**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| Thinking Machines Lab, released 2026-11-20 | Holds: "Date of release: November 20, 2026" | checked: https://huggingface.co/thinkingmachines/Inkling-2-Mini; https://thinkingmachines.ai/news/inkling-2-mini/ (2026-11-20) |
| Apache 2.0 | Holds on the card ("License: Apache 2.0"). The launch post says only "released with open weights". | checked: card and post above |
| 26.4B total, 3.4B active, 5.4B counting the loops; a 20 GB file; 1M context | Holds: "26.4B, 3.4B active", "5.4B effective active parameters per token", "a single checkpoint of about 20GB", "a context window of up to 1M tokens" | checked: card above |
| Minimum effort "does not fully disable reasoning" | Holds, verbatim | checked: card above |
| Trains on Tinker: you write the loop and reward; Tinker samples and trains a LoRA | Holds. The user writes "Your code, loss, and rewards", and Tinker "manages GPUs for sampling and training". The four primitives are sample, forward_backward, optim_step and save_state. The default LoRA rank is 32. One addition: Tinker also offers full fine-tuning, in beta. | checked: https://thinkingmachines.ai/news/one-year-of-tinker/ (2026-10-15); https://tinker-docs.thinkingmachines.ai/tinker/lora-primer/ (undated) |
| Tinker prices per million tokens: $0.15 prompt, $0.015 cached, $0.50 sampled, $0.75 trained at 64K | Holds. Training at 256K costs $1.50. | checked: Tinker models page above |
| A free tier at 64K context, with unpublished rate limits | Holds: "Free training and sampling have a 64K context limit and are subject to rate limits". No number is given. The free tier covers training as well as sampling, which helps the pilot's "$0 if the free tier is fast enough" line. | checked: Tinker models page above |
| Tinker's page says only "Forward and backward pass for gradient computation" about the training charge | Holds. It adds that forward-only passes from training clients bill at the training price. It does not say which tokens count. Fireworks, whose page names the same `forward_backward` primitive, defines its charge as "tokens you train on (passed through `forward_backward`)". In RL the prompt goes through that pass too, so this leans toward the report's $880 figure, not $210 [guess]. | checked: Tinker models page; Fireworks page above |
| The 4-bit file is 17.6 GB | Holds: "`UD-Q4_K_XL` (17.6 GB)", needing 17 to 18 GB | checked: Unsloth Inkling 2 Mini page above |
| OpenRouter, listed 2026-11-21; prices behind the "$0.04 to $0.25 per Act 1 run" guess | Holds. The model was created 2026-11-21 02:19 UTC. There are 8 endpoints, from $0.025 to $0.15 per million input tokens and $0.10 to $0.60 output, with context from 131K to 1M. My arithmetic: the $0.04 to $0.25 range fits a prompt that carries the whole 16,600-token manual uncached on each of 76 calls. With the 2,000-token digest it is about $0.006 to $0.04 a run. Either way it is cents [guess]. | checked: https://openrouter.ai/api/v1/models/thinkingmachines/inkling-2-mini/endpoints and https://openrouter.ai/thinkingmachines/inkling-2-mini |

**Inkling 2 Small**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| On Tinker 2026-11-05; weights 2026-11-12 | Holds: posted "Nov 5, 2026", with a "Nov 12, 2026 update" saying the weights can be downloaded | checked: Inkling 2 Small post above |
| Apache 2.0; 594B total, 17B active | Holds: "License: apache-2.0", "594B total, 17B active" | checked: Inkling 2 Small card above |
| Needs at least 500 GB of GPU memory | Holds for NVFP4: "at least 500GB of aggregated VRAM", that is, 2 B300s or 4 H200s. MXFP8 needs at least 800 GB. | checked: card above |
| Tinker: $0.30, $0.03, $1.00, $1.50 | Holds. Training at 256K costs $3.00. | checked: Tinker models page above |

**Rented GPUs**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| Two H200s at $10 an hour on Hugging Face Inference Endpoints | Holds: "NVIDIA H200, 2 GPUs (282GB): $10.00/hr". Hugging Face **Jobs**, which runs the `h200x2` recipe, also lists "2x Nvidia H200" at $10.00 an hour, billed by the minute. That settles N1's open question. | checked: https://huggingface.co/pricing (undated); https://huggingface.co/docs/hub/jobs-pricing (undated) |
| Two H200s at $7.18 to $10.58 an hour on RunPod | Holds. One H200 costs $3.59 an hour on Community Cloud and $5.29 on Secure Cloud. | checked: https://www.runpod.io/pricing (undated) |
| RTX 4090 at $0.34 to $0.89 an hour | Holds: $0.34 Community, $0.89 Secure | checked: RunPod page above |

**Laptop and the GTX 1080**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| Neither model has a documented LoRA training route on Apple silicon | Holds, but only as an absence. Unsloth's new Qwen4 training page says "Use an NVIDIA GPU with CUDA". The Qwen4 blog says mlx-lm support "is on its way". Unsloth's Mini fine-tuning page does not mention Mac or MLX. One possible but untested route exists: mlx-vlm added Inkling 2 Mini for inference on 2026-11-20 and has a general LoRA script. I found no report of it training Mini [search only]. | checked: https://unsloth.ai/docs/models/qwen4/train (undated); Qwen4 blog; Unsloth Mini fine-tuning page; search only: https://huggingface.co/VisualInference/Inkling-2-Mini-MLX-4bit, https://github.com/Blaizzy/mlx-vlm |
| Pascal GPUs lack bfloat16 support | Not reopened. It is labelled known in the report, and that matches my own knowledge. | known |

**Model players and prior results**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| SpireBench: Qwen3.6-35B-A3B cleared Act 1 in 0 of 10 runs and Qwen3.8-27B in 2 of 10, at A20; frontier models cost $8 to $62 a run | Holds. The Act 1 win rates are 0% and 20%, with mean floors 10.2 and 14.9. Qwen3.8-27B ran at xhigh; the Qwen3.6 row has no effort label. The per-run costs are $8.39 for GPT-5.6 Sol up to $61.91 for Fable 5.1. Neither Qwen4 nor Inkling appears in the paper. | checked: https://arxiv.org/html/2610.12596v2 (v2, 2026-12-01) |
| AlphaDefect: 62% to 77% of runs won at the top difficulty; humans 11% to 20%; 1.3 to 6.7 billion decisions; 2.2 to 10.9 days per character | Holds. The top difficulty is Ascension 10. The days are in Table 1, §2.3: 10.9 for the Defect and 2.2 to 3.5 for the others. Each character used one RTX 3090 or 4090 learner. | checked: https://arxiv.org/abs/2611.31076 (v2, 2026-11-29); https://arxiv.org/html/2611.31076v2 |
| Card-game SFT: 400,000 to 1M samples per game; similar games helped each other, dissimilar ones interfered, general skills fell | Holds: about 1,000k samples for DouDizhu, GuanDan and Mahjong, and about 400k for the others. Mixed-game models fell on MMLU-Pro, Math-500 and HumanEval. See O4 for "stopped there". | checked: arXiv 2509.01328v5 above |
| SPIRAL: about 51,000 short games; ICLR 2026 | Holds as arithmetic. The paper says "400 steps with 128 samples per step". Its Algorithm 1 stores one whole-game trajectory per sample, so 51,200 games, but the paper never states a total. Its arXiv comment reads "Accepted at ICLR 2026". | checked: https://arxiv.org/html/2506.24119v3 (v3, 2026-03-02); https://arxiv.org/abs/2506.24119 |
| Tinker tic-tac-toe recipe: about 40,000 samples in 80 steps; lost 20 of 20 against a perfect opponent, drew 20 of 20 by step 40, collapsed at steps 80 to 110 | Holds: "40960 Total training trajectories (~80 steps)" at batch 512, "0W / 0D / 20L" then "0W / 20D / 0L", and "Collapse 80-110". The results were measured on the retired Qwen3-4B-Instruct-2507. The default base is now Qwen3.5-4B. Neither is Inkling. | checked: https://github.com/thinking-machines-lab/tinker-cookbook/tree/main/tinker_cookbook/recipes/multiplayer_rl/text_arena (README, undated) |
| Neither maker reports a game-playing result | Holds. Mini's launch post shows a flight simulator and a town simulation the model built, not games it played. The Qwen4 card claims "game development", which also means building games (per N1). | checked: Inkling 2 Mini post above |

**The names**

| Claim | Verdict and the page's words | Source |
|---|---|---|
| No model named Quern, Quirn or Kern exists | Holds. Two fresh searches found no model by those names, or by "Qwern". The nearest results were unrelated models (Quasar 438B, KernelGen-LM). | search only, 2026-12-06 |
| Articles compare Qwen4-35B-A3B head to head with Inkling 2 Mini | Holds: "In a 12-item comparison against Thinking Machines Lab's Inkling 2 Mini ... Qwen4-35B-A3B wins 11 and only ties on GPQA" | checked: https://www.winzheng.com/en/article/qwen4-35b-a3b-on-device-intelligence-release-2026 (2026-12-05) |
| Inkling 2 Mini is the newest Inkling | Holds. The news index's newest entry is a 2026-11-24 guest post. The newest model post is Inkling 2 Mini, 2026-11-20. The site's "Interaction" model link goes to a 2026-05-11 research preview. | checked: https://thinkingmachines.ai/news/; https://thinkingmachines.ai/blog/interaction-models/ (2026-05-11) |
| The open Qwen4 is two days old and the only one | Holds. The Qwen4 collection holds only Qwen4-35B-A3B and its FP8 version. Press reports say more open Qwen4 sizes are coming, with no date I could confirm [search only]. | checked: https://huggingface.co/collections/Qwen/qwen4 |

## Source dates in the report's list

- **S17.** The report dates S17 "2026-11-23". The page shows no publication
  date, and its newest dated section is now "24th November Update". The page
  was probably edited after N2 read it. Nothing in the report depends on the
  difference.
- **S10.** The report gives one date, "updated 2026-11-24". That date belongs
  to the fine-tuning page. The RL page's date field is empty.
- **The rest.** Every other date I reopened matches: S1, S2, S3, S5, S9, S12,
  S16, S18, S19, S21, S22, S27 and S28.

## New facts the report could add

- **Unsloth trains Qwen4 with SFT.** It recommends LoRA on the attention
  layers, on NVIDIA GPUs with CUDA. The page has no RL, no Mac route and no
  Qwen4 memory figure; its memory example is from Qwen3.8-Flash-Next.
  https://unsloth.ai/docs/models/qwen4/train, undated [checked].
- **The serving risk shrinks for attention-only adapters.** NeMo AutoModel says
  a Mini adapter trained only on the attention projections saves under the
  released names, so "a runtime such as vLLM" can load it. Unsloth also starts
  Qwen4 with attention LoRA. A pilot that stays with attention-only LoRA
  avoids the expert-tensor problem in O3 [guess, from both pages].
- **Tinker's LoRA export does not mention Inkling.** It names only DeepSeek
  V3.1 as unsupported. Whether the export handles Mini's looped layers is still
  unconfirmed, as the report says.
  https://tinker-docs.thinkingmachines.ai/tutorials/deployment/lora-adapter/,
  undated [checked].

## Not reopened

- **Outside this lens.** S20 (the 8% network), S23 (pass@k), S24
  (sts-rl-agent), S25 (Hearthstone card text), and the repository and method
  sources R1 to R5 and N3.
- **Checked under other names above.** S6 is the Tinker LoRA primer, in the
  Tinker row. S11 is under O1 and S13 under W1.
