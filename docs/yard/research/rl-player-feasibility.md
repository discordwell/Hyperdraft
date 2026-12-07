# Training a model to play YARD by reinforcement learning

Written 2026-12-06 for the owner, and corrected the same day against two
checks (V1 on the facts, V2 on the sums). It answers BRIEF 5.15: "a new Quern
model is out and there is a new Inkling model. What's the feasibility of doing
reinforcement learning on one of those models to get it to play the game?" It
also answers your follow-up: how the current player compares with you, what
rules it uses, and how it knows a good move.

Labels:

- **checked** means a web page opened on 2026-12-06 (keys S1 to S37, listed
  at the end with URLs and each page's own date), a repository file read or
  measured today (keys R1 to R7), or one of today's notes (N1 to N3, V1 and
  V2), each of which lists its own sources.
- **known** means my own knowledge, which ends about mid 2026.
- **guess** means my estimate. The text says what it rests on.

Tokens are characters divided by 4. RL means reinforcement learning. SFT means
supervised fine-tuning, that is, training a model to copy given answers.

## The answer

- **It is feasible today, but not on the machines you have.** Inkling 2 Mini
  trains on Tinker, its maker's hosted service, while the game runs on your
  laptop [checked S3, S4, S5]. Qwen4-35B-A3B trains on two rented H200 GPUs
  with Hugging Face's published RL recipe. No hosted service trains Qwen4 yet
  [checked S1, S4, S8]. Neither model has a documented training route on the
  64 GB laptop or the GTX 1080 server. Both run on the laptop for play and
  evaluation.
- **Money is not the obstacle for single fights.** RL on 25,600 single fights
  costs about $880 to $980 on Inkling 2 Mini if Tinker bills training on every
  token, which is the likelier reading, or $210 if it bills output tokens only
  [guess, arithmetic below]. On Qwen4 it is $140 to $760 of GPU rent, over 19
  to 72 hours. Tinker publishes no speed. My rough guess is 7 to 20 hours for
  the same job. Whole three-act runs are the problem. They cost about $1.60
  each on Inkling 2 Mini, so the millions of runs that the strongest published
  Spire player needed would cost millions of dollars.
- **Strength is the obstacle.** A model trained to copy the expert preset
  will likely play below or about as well as the expert. On the build you
  played, the expert survived Act 1 Hard in 71% of three-act runs and won 2 of
  220 three-act Hard runs (0.9%, 95% interval 0.25% to 3.25%) [checked R2,
  V2]. Your second Hard run lost close at the final boss [checked R3]. RL that
  is paid in true fight HP might beat the expert inside fights, because it
  does not share the expert's fixed price for Grit [guess]. The methods note
  found no language model trained by RL to play a whole deckbuilder run
  [checked N3]. My expectation is that a trained Inkling 2 Mini or Qwen4 wins
  three-act Hard in low single-digit percent, not close to you [guess].
- **The option that carries to the next game is the untrained model with
  tools.** The model reads the next game's manual and calls the engine's search
  and simulator, so nothing is retrained. An RL-trained adapter is tied to one
  game and one content version. A small network on engine state is the
  strongest published approach for one game, and it carries nothing.
- **Your questions about the current player,** in short: your runs were not
  found, because none are recorded yet. The expert searches each turn and
  scores positions with a fixed HP formula. It picks cards with a table fitted
  to Act 1 results. It is far below you, mostly in building the deck. Details
  are in the next section.
- **Recommendation.** Do not make RL on a language model the main bet. Run the
  one-week pilot below on Inkling 2 Mini for about $670, or $0 if Tinker's free
  tier is fast enough. The pilot plays the expert and four versions of Mini on
  the same boss fights: as shipped, with a simulator tool, taught to copy the
  expert, and taught to copy and then trained by RL. Its pass and fail lines
  are written below, before any run. Put the main effort into the search and
  its value estimates, because two of the four options copy or call that
  search.

## Your questions about the current player

**Your telemetry was not found.** `yard/playtests/owner-runs/` is empty as of
21:39 today [checked R5]. The builds you played (yard-hub 17a6f39b and
cc6254d2) keep a run only in the browser's local storage, and no sent run is on
disk [checked R1 §7]. The run recorder is on the `yard-ux` branch and is not
merged. Once you play a build from that branch, every run is saved as a log,
and `pnpm sim:runlog` compares each of your decisions with the bot's choice on
the same state [checked R1 §10]. Until then, the comparison below uses your own
account in BRIEF 5.10 and 5.11.

**What rules it uses, and how it knows a good move** [checked R1 §6.3, R6]:

- **In a fight,** it searches the ways to play the turn: which cards, in what
  order, on which targets. It keeps the best 10 lines at each depth and looks
  at up to 120 positions. At each position it spends the cards left in the
  best way, plays out the end of the turn and the enemy turn on one sample of
  the hidden cards, and scores the result. A play that meets hidden
  information (a draw, a scry, a shuffle, an arrival) is valued on 3 redrawn
  samples instead, at their mean less one standard error. It plays the best
  line until it reaches such a play or sees something it did not expect, and
  then searches again.
- **The score** is in HP units: +1 per point of its own HP, -0.6 per enemy HP
  left, -4 per enemy still standing, +14 per case step filled and +10 for a
  step's progress, +150 for winning the fight and -1,000 for dying. It adds
  fixed prices for statuses, such as +2 per stack of its own Grit. The weights
  started by hand. On 2026-12-03 a coordinate search over 2,099 fights moved
  two of them (enemy HP 0.4 to 0.6, the window term 0.35 to 0.175), which
  raised its win rate 5.7 points [1.8, 9.6] over 280 paired runs. The status
  prices were changed one at a time by A/B runs.
- **Between fights,** it scores each card, relic or upgrade as a weighted sum
  of 25 features read from the card's rules data: damage, Block, draw, Grit,
  cost and so on. Ridge regression fitted the weights from 1,105 decisions of
  60 runs. In those runs, each option was played to the end of Act 1 and
  valued at minus the HP lost, minus 100 for a death.
- **Its blind spots.** It never sees past the next enemy turn except through
  those fixed weights, so Grit is worth 2 HP a stack on turn 1 of a ten-turn
  boss and on the last turn of a short fight alike. It has no term for cards
  that work together. Its run labels stop at Act 1 and were made on Regular.

**The expert against you** [checked R1 §6.1 and §7, R2, R3]:

| | You | The expert preset |
|---|---|---|
| Three-act Hard, the build you played | 2 runs. The second lost close at the final boss | 2 of 120 won on dev seeds and 0 of 100 on confirm seeds. 29% of the dev runs died in Act 1, and 16 reached Act 3 |
| Act 1 Hard, today's build | | Survives 91.7%. Three acts not yet measured on this build |
| Spit on Your Hands | Spent for Grit. Your key card | Spent 83% of the times it is in hand as a turn ends, and played 40% of the times drawn. It is under-valued: Grit at a flat 2 HP a stack, and the drafter ranks the card 25th of 100 |
| The deck | Draw, Grit, multi-hit, big Block | Takes Haymaker at 97% of offers, Iron Jaw at 0 of 29, Cross-Reference at 4% |
| Days off | Study usually, Rest when you must | Act 1 Hard, today's build: Study 1.80, Rest 0.98, Fence 1.20 a run |
| Your deck, forced on a bot | | Survives Act 1 Hard 96.3%, against the expert's 91.7% (today's build) |

The audit's verdict is "It is far below the owner" [checked R2]. It traces the
gap mainly to building the deck. That matters here. A model trained to copy
the expert inherits the gap.

## What "Quern" and "Inkling" are

| Heard | Most likely | Weights and licence | Size |
|---|---|---|---|
| "Quern" | **Qwen4-35B-A3B**, Alibaba's Qwen team, released 2026-12-04 [checked S1] | Open, Apache-2.0 [checked S1] | About 56B in all, 3B to 3.8B active per token; the blog and the card differ. Context 1M tokens [checked S1, S2] |
| "Quern", second reading | Qwen4-Max, generally available 2026-11-16 [checked S9, S36] | API only. Closed weights per press coverage; not confirmed [checked S9, S37] | 2.4T total, about 71B active [checked S9] |
| "Inkling" | **Inkling 2 Mini**, Thinking Machines Lab, released 2026-11-20 [checked S3] | Open, Apache 2.0 [checked S3] | 26.4B total, 3.4B active (5.4B counting its looped layers), a 20 GB file, 1M context [checked S3] |
| "Inkling", second reading | Inkling 2 Small, on Tinker 2026-11-05, weights 2026-11-12 [checked S12] | Open, Apache 2.0 [checked S13] | 594B total, 17B active. Needs at least 500 GB of GPU memory [checked S13] |

Training routes today:

- **Qwen4-35B-A3B.** Your own GPUs with TRL. The launch post trains a LoRA
  adapter by GRPO on 2 H200s, as a Hugging Face Job [checked S1]. Unsloth
  trains it by SFT with LoRA on NVIDIA GPUs, with no RL and no Mac route
  [checked S34]. Tinker and Fireworks list no Qwen4. Their nearest model is the
  same-size Qwen3.6-35B-A3B [checked S4, S8].
- **Qwen4-Max.** None. Alibaba's fine-tuning pages list no Qwen4 model
  [checked S10].
- **Inkling 2 Mini.** Tinker, the maker's service: you write the loop and the
  reward, and Tinker samples and trains a LoRA [checked S4, S5, S6]. The launch
  post also names SkyRL, Miles and NVIDIA AutoModel for RL fine-tuning
  [checked S31], but I found no published RL recipe for Mini. NeMo AutoModel's
  Mini page has SFT and LoRA only, on 4 GB200s [checked S32]. The Miles README
  names only the original Inkling [checked S33]. SkyRL's docs were not opened.
  Unsloth fits SFT on a 24 GB GPU (21.1 GB peak). Its page does not mention
  RL, and says "vLLM fast inference is not supported for Inkling 2 training
  yet" [checked S11].
- **Inkling 2 Small.** Tinker, at twice Mini's price [checked S4]. Fireworks
  serverless training also lists it, LoRA only, with a 262,144-token context
  and no price on the page [checked S8]. The model card names Miles, SkyRL and
  Snowflake Cortex Training for post-training [checked S13].

What I could and could not confirm about the names:

- **Confirmed.** Every model above exists with the facts shown, from pages
  opened today.
- **Not confirmed: that "Quern" means Qwen.** No model named Quern, Quirn,
  Kern or Qwern turned up in searches. "Quern" returned millstones and game
  items [checked N1, V1]. The reading rests on two facts. "Qwen" is said
  "kwen", and articles compare Qwen4-35B-A3B head to head with Inkling 2 Mini
  [checked N1, V1]. Which Qwen you meant is a guess. The open model is two days
  old, and Qwen4-Max is three weeks old.
- **Not confirmed: which Inkling.** Mini is my guess because it is the newest
  and the one covered as a laptop model. The answer does not depend on the
  choice. Both trainable candidates have 3B to 17B active parameters.

## The numbers the costs rest on

| Quantity | Value | Label |
|---|---|---|
| Decisions in a fight, Act 1 Hard, expert | 17.6 mean (median 14, P90 37), in 4.6 turns | checked R1, measured on yard-core2 157e0833 |
| Decisions in an Act 1 boss fight, Hard, expert | 43.2 mean (median 40, P90 60), in 9.2 turns; a 437-token screen | checked V2, 181 boss fights of won runs in R1's saved runs |
| Decisions in an Act 1 run | 166 mean (140 in fights, 27 between them) | checked R1 |
| Model calls in an Act 1 run if a whole turn is one call | 63 to 76 | checked R1 |
| Decisions in a three-act run | 824, from one replayed won run | checked R1 |
| Prompt per decision, the text game's screen with legal actions | About 400 tokens (P90 about 570); 340 in the compact form | checked R1 |
| The manual a model reads first | About 16,600 tokens | checked R1 |
| Engine cost of one step served to a learner | About 0.3 ms of CPU, under heavy load | checked R1 |
| Output per decision | 300 tokens of short reasoning plus the action | guess. Mini's card says minimum effort "does not fully disable reasoning" [checked S3]. SPIRAL's 4B to 8B models averaged 1.6k to 4.1k tokens [checked N3] |
| Tinker, Inkling 2 Mini, per million tokens | $0.15 prompt, $0.015 cached prompt, $0.50 sampled, $0.75 trained (64K context). A free tier covers both training and sampling, at 64K context, with unpublished rate limits | checked S4 |
| Tinker, Inkling 2 Small | $0.30, $0.03, $1.00, $1.50 | checked S4 |
| Tinker, Qwen3.6-35B-A3B, as a stand-in for Qwen4 | $0.45, $0.09, $1.335, $1.177 | checked S4 |
| Two H200 GPUs | $10.00 an hour as a Hugging Face Job, billed by the minute; $7.18 to $10.58 on RunPod | checked S30, S15 |
| Qwen4 sampling speed on one H200 | About 2,660 output tokens a second across 64 requests, for the base model in BF16 with speculative decoding. With a LoRA loaded: not stated | checked S1 |
| Qwen4 LoRA training speed on one H200 | 5,000 to 15,000 tokens a second | guess. From the compute for 3B to 3.8B active parameters at 10% to 25% of the chip's peak |
| RL episodes for a first result | 25,600 fights: 200 GRPO steps of 128 fights | guess. Published runs: about 51,000 short games in SPIRAL [checked S22]; about 40,000 samples in 80 steps for tic-tac-toe [checked S7] |

## The four options side by side

What each option needs and costs:

| Option | Needs | Money | Time |
|---|---|---|---|
| **1. RL fine-tuning of the named model** | A bridge from the engine to Python (none exists [checked R1 §11]). Then a Tinker account for Inkling 2 Mini, or two rented H200s and TRL for Qwen4 | 25,600 fights: $880 to $980 on Mini ($210 if only output tokens are billed); $1,550 on the Qwen3.6 stand-in at Tinker; $140 to $760 of rent for Qwen4. 10,000 three-act runs: about $16,000 on Mini | Qwen4: 19 to 72 hours on the pair. Mini on Tinker: unpublished, roughly 7 to 20 hours [guess]. Plus about a week to build the bridge and the loop [guess] |
| **2. Copy the search first, RL last or never** | Option 1's setup, plus the expert's choices as labels, which cost only CPU | SFT on 50,000 decisions: $76 on Mini. At the card-game paper's 400,000 to 1M samples per game [checked S21]: $610 to $1,520. Option 1's costs again if RL follows [guess, arithmetic] | Labels: 3 to 6.5 million decisions an hour on 12 cores [guess, R1 §6.2]. SFT: hours |
| **3. A shipped model with tools, no training** | Tools that call the engine on public information only: try a line and see the result, the expert's top lines with scores, a lookahead for run choices | Mini: $0 on the laptop, or about $0.01 to $0.25 per Act 1 run through OpenRouter, up to about $1 with tools and long answers [guess, from S27 prices and 76 calls a run]. A frontier model: $8 to $62 per Spire run in SpireBench [checked S18] | A few days for the tools [guess] |
| **4. A small network on engine state, no language model** | A featurizer, a network that chooses spends card by card, PPO, a GPU | $0 on the laptop's GPU, or about $80 to $215 for 10 days of a rented RTX 4090 at $0.34 to $0.89 an hour [checked S15; guess for the days] | 2 to 4 weeks to build [guess]. AlphaDefect trained 2.2 to 10.9 days per character [checked N3, paper §2.3]. The engine serves 1.3 billion decisions in about 10 hours on 12 cores [guess, from R1] |

How strong each is likely to get, and what could go wrong:

| Option | Likely strength [guess] | How that is known | Main risks | Carries to the next game without retraining? |
|---|---|---|---|---|
| 1 | Below the expert if RL starts from the base model. Possibly above it inside fights if RL starts from a good copy, since its reward is true HP | Base models of this size cleared Act 1 in 0 of 10 (Qwen3.6-35B-A3B) and 2 of 10 (Qwen3.8-27B) Spire A20 runs [checked S18]. Whether RL teaches new play is contested. One study finds it mostly makes a model pick its best existing answer more often [checked S23]. ProRL finds long RL reaches strategies the base model lacks, with the largest gains where the base is weakest [checked S29]. GRPO scores each run against its group, so a group that all lose teaches nothing [known], and the expert won 2 of 220 three-act Hard runs [checked R2] | Collapse. The tic-tac-toe recipe went from losing 20 of 20 against a perfect opponent to drawing 20 of 20 by step 40, then collapsed at steps 80 to 110 [checked S7]. Qwen4's own RL example passed 6 of 12 held-out tasks at update 50 and 3 of 12 at update 100, below the base's 4 [checked S1]. A policy also learns to use engine bugs [known] | Partly. One adapter per game. Training on similar card games helped each other, dissimilar ones interfered, and general skills fell [checked S21] |
| 2 | Below the expert at 50,000 labels; nearer it at 400,000 or more | The card-game paper used 400,000 to 1M samples a game, and its models "gradually approach" their teachers [checked S21]. Chess distillation from 15 billion positions called perfect distillation "still beyond reach", and AlphaDefect's distillation "did not retain the gain" [checked N3]. The expert decides from public samples only [checked R1 §9], so it avoids the hidden-information trap that broke search copying in another Spire project [checked S24] | It caps at the teacher and copies the expert's blind spots | The recipe carries. The weights need a new round per game, with labels from the search, which plays any game on the engine [checked R1] |
| 3 | With Mini: at least the expert if the model may take the search's answer, and above it only where its run choices beat the fitted table. With a frontier model: possibly above the expert | A model inside a minimax search beat the best rule bot in 84% of Pokémon battles [checked R4]. A harness fix alone moved a Spire win rate from 16.7% to 33.3% [checked R4]. Untrained Claude Fable 5.1 cleared 1.60 Spire A20 acts on average, against 0.72 for all human players and 0.87 for players with over 1,000 hours [checked S18]. GPT-6 Astra won 35% of Slay the Spire 2 A10 runs on Epoch's benchmark [checked N3], but 0 of 11 in another team's test [checked S20]. Your deck, forced on a bot, beats the expert by 4.7 points [checked R1], so better build choices are worth something | Model players are too cautious. They rest 2 to 3 times as often as humans [checked R4]. A frontier model costs dollars a run | **Yes.** The model reads the next game's manual, and the tools belong to the engine, not to the game |
| 4 | Highest published ceiling, but disputed | AlphaDefect wins 62% to 77% of Slay the Spire 2 runs at its top difficulty, where human runs win 11% to 20% [checked S19]. It used 1.3 to 6.7 billion decisions per character [checked S19]. Another team's network won 8% at the same difficulty [checked S20] | Retraining after every content change, and content changes daily [checked R1 §13]. Engine bugs become strategies | **No.** It learns each card as an identity, so a new card starts from zero |

### Option 1's cost, worked out

The table rests on these assumptions:

- A fight is 17.6 decisions [checked R1].
- A prompt is a cached 1,600-token rules digest plus the 400-token screen
  [guess]. No digest exists yet. The manual is 16,600 tokens.
- Each decision writes 300 output tokens [guess].
- Tinker bills training on every token of each sequence [guess]. Its page
  defines the charge only as "Forward and backward pass for gradient
  computation", and bills forward-only passes from training clients at the
  training price [checked S4]. Fireworks defines the same charge as "tokens
  you train on (passed through `forward_backward`)" [checked S8, V1]. A
  forward pass covers the prompt, so every token is the likelier reading.
- Prices are Tinker's [checked S4] and the GPU rents above [checked S15, S30].

| Model and route | Per fight | 25,600 fights |
|---|---|---|
| Inkling 2 Mini, Tinker | $0.035 | $880; $980 if the digest is not cached |
| the same, if training is billed on output tokens only | $0.008 | $210 |
| the same, one call per turn (6 a fight, 400 output tokens) | $0.013 | $330 |
| the same, long reasoning (1,500 output tokens) | $0.061 | $1,560 |
| the same, SPIRAL-length reasoning (4,000 output tokens) | $0.116 | $2,970 |
| the same, the whole manual in every prompt | $0.24 | $6,050 |
| Inkling 2 Small, Tinker | $0.069 | $1,770 |
| Qwen3.6-35B-A3B, Tinker, as a stand-in for Qwen4 | $0.060 | $1,550 |
| Qwen4-35B-A3B, 2 rented H200s | about 3 to 10 s of the pair | $140 to $760, 19 to 72 hours |

Three facts follow from the table:

- **Training on the prompt is most of the bill.** Keep the manual out of the
  RL prompts. Teach the rules by SFT first, or use a short digest. The full
  manual makes every fight 7 times dearer. RL also tends to lengthen answers,
  so the 300-token base case is optimistic [guess].
- **Whole runs multiply the cost.** An Act 1 run is 166 decisions, $0.33 on
  Mini, and a three-act run is 824 decisions, $1.61. AlphaDefect trained on
  1.3 to 6.7 billion decisions per character [checked S19]. At Mini's $0.002 a
  decision, that is $2.5 million to $13 million [guess, arithmetic]. A
  pretrained model may need far fewer episodes than a network trained from
  zero, so this is the price of AlphaDefect's sample count, not a forecast. It
  still rules out language-model RL at the scale where RL players got strong.
- **The Qwen4 GPU time is mostly training.** Sampling 25,600 fights takes about
  14 hours at the measured 2,660 tokens a second, if that speed holds with a
  LoRA loaded. Training takes 19 to 58 hours at the guessed speed. The 19-hour
  low end assumes sampling and training fully overlap.

## If a model is API-only or too large

- **Qwen4-Max is API-only.** No fine-tuning is offered for it [checked S10].
  It can be option 3's player at $1.50 per million prompt tokens and $4.50 per
  million output tokens in Singapore [checked S28]. It could also teach a
  small open model, but I did not check whether Alibaba's terms allow training
  on its outputs.
- **Inkling 2 Small is too large to train on hardware you control.** It needs
  at least 500 GB of GPU memory [checked S13]. Tinker trains it at twice
  Mini's price [checked S4], so the pilot costs about $1,340 instead of $670
  [guess, arithmetic]. Fireworks also trains it, at a price its page does not
  show [checked S8].
- **Your hardware has no documented training route for either model.** The
  laptop runs either for play and evaluation: Mini at 17.6 GB in 4 bits
  [checked S17], Qwen4 at 21 to 25 GB in 4 bits with its n-gram table on disk, or 34 GB
  as an MLX file [checked S16, V1]. No source documents LoRA training of
  either on Apple silicon [checked N1, N2, V1]. That is not proof no route
  works, but RL there would be slow [guess]. Mini's smallest file (7.76 GB)
  fits the GTX 1080's 8 GB, but running it needs about 9 GB [checked S17, V1],
  and Pascal GPUs lack bfloat16 [known, 2025]. So every training option is
  hosted or rented. At these prices that is not a barrier.
- **Serving a trained adapter.** A LoRA trained with Unsloth on the previous
  Qwen3.5-35B-A3B failed to load into vLLM. The poster suspected a format
  mismatch in the fused expert tensors, and a later reply offered NeMo
  AutoModel recipes whose adapters serve with vLLM's `--enable-lora`
  [checked S26]. NeMo AutoModel says a Mini adapter trained on the attention
  layers alone loads in vLLM [checked S32], and Unsloth starts Qwen4 with
  attention LoRA [checked S34]. So attention-only LoRA likely avoids the
  problem [guess]. Tinker's export page names only DeepSeek V3.1 as
  unsupported and does not mention Inkling [checked S35].

## Recommendation

1. **Run the pilot below first.** It costs a week and about $670, or $0 on
   Tinker's free tier if its rate limit allows. It settles whether RL makes a
   small model better at a boss fight than a good copy of the expert, and
   whether any version carries to a second game.
2. **Make option 3 the default model player either way.** It is the only
   option that carries to the next game without retraining, and it costs
   cents a run on Mini. Try a frontier model in the same seat too. An
   untrained frontier model already clears more Spire acts than typical human
   players, at dollars a run [checked S18].
3. **Put the strength work into the search.** Options 2 and 3 copy or call the
   expert, so the expert's blind spots cap both. The `discover` tool's refitted
   fight score, labels that run past Act 1, and a term for cards that work
   together lift both options at once [guess, from R1 §6 and R2].
4. **Scale RL only on the pilot's go.** The next step would be every Act 1
   fight, with fight value as the reward, and the expert's run policy kept for
   choices between fights. That player would keep the drafter's blind spots.
5. **Hold option 4 until the content stops changing daily.** Then a small
   network, fed card text through a language model's embeddings so a new card
   starts from its text, is the strongest single-game player on record
   [checked S19, S25].

## A one-week pilot

The pilot answers a narrow question: does RL make Inkling 2 Mini better at an
Act 1 boss fight than copying the expert does, and does it beat the expert? It
says little about whole runs, where the expert's deficit is mostly in building
the deck [checked R2].

**Why Inkling 2 Mini.** The maker's training route exists today, a free tier
covers training, the laptop can run it for evaluation, and the licence is
Apache 2.0 [checked S3, S4]. Qwen4 has no hosted trainer yet. Adding the
Qwen3.6-35B-A3B stand-in on Tinker costs about $1,160 more [guess, same
arithmetic].

**The fight.** The Act 1 boss on Hard. It runs 43 decisions over 9 turns
[checked V2], so the value of building Grit early shows there, and the
expert's fixed weights miss that value [checked R1 §6.3]. The expert met three
bosses: the_ledger_cage 53 times, sorkins_vault 17 and the_roofs 8 in 80 runs
at commit 2562539f [checked R7]. Report every result by boss as well as in total.

**The seeds.** Run the expert through Act 1 Hard and save its state on
entering the boss: states from the dev seed pool for training, and at least
200 from the confirm pool for held-out testing. Fix each state's shuffle seed.
Every player meets the same state and the same shuffle.

**The score.** The `discover` lab's fight value: the HP left, with a loss
counting as minus 40% of maximum HP [checked R1 §8]. RL uses the same number
as its only reward, paid at the end of the fight.

**The bridge** offers only the numbered legal actions. An illegal or
unparseable answer is then a bridge bug to fix before scoring, not a verdict
on RL.

**The arms**, each scored on the held-out states:

1. **The expert.** Its samples are keyed to public information, so on a fixed
   state and shuffle it always scores the same [checked R1 §1.4]. Before any
   model arm, run it on a second shuffle of each held-out state. The paired
   difference shows how far luck alone moves the score. Add held-out states
   until luck alone gives a 95% interval narrower than plus or minus 1.5 HP.
   At a paired spread of 10 to 25 HP that takes 171 to 1,068 states, so 200
   is the low end [guess, from the discover lab's paired results, V2].
2. **Mini as shipped,** with the rules digest, the screen and the numbered
   legal actions.
3. **The same, with a tool** that plays a proposed line on public samples and
   reports the result. This arm tests option 3.
4. **Mini after SFT on 200,000 of the expert's boss-fight decisions,** also
   scored at its 50,000-decision checkpoint. This arm tests option 2, and
   whether more labels still help. The targets are the expert's top three
   lines with their scores, then its action, so the model keeps a short
   reasoning step instead of answering with a bare action key [guess].
5. **Arm 4 after 100 GRPO steps** of 32 fights each, which is 4 states with 8
   tries apiece. Tries that reach the same state are grouped, so a single
   decision gets credit, not only the fight's end (GiGPO's step-level groups
   [checked N3]). Train attention-only LoRA, which serves in vLLM. Save a
   checkpoint every 25 steps.

Model arms play at one fixed temperature, with two tries per held-out state,
scored on the mean, so each arm's own sampling noise is in its interval.

**Pass and fail lines, written before any run:**

- **Go:** arm 5 beats arm 4 by at least 3 HP a fight, with the paired 95%
  interval above zero, and arm 5 is within 2 HP of the expert or better. Then
  scale to every Act 1 fight. At a paired spread of 15 HP and 200 states, a
  true gain of 4 HP passes this 83% of the time and a true gain of 2 HP 17%
  [guess, normal approximation, V2].
- **Strong go:** arm 5 beats the expert, with the paired 95% interval above
  zero.
- **Extend:** if arm 5's held-out score is still rising at step 100, keep
  training toward the 25,600 fights that published runs needed, about $1,900
  more [guess, arithmetic], before judging. 3,200 fights is one eighth of that.
- **Kill:** once arm 5's held-out score has stopped rising, it is not 3 HP
  better than arm 4. Or the held-out score falls at two checkpoints in a row
  while the training reward rises. On a kill, shelve RL on language models and
  keep option 3 and the search work.
- **Readouts:** if arm 3 matches the expert, the shipped model with tools is
  already as strong as the expert in this fight. If arm 4 at 200,000 labels
  clearly beats its 50,000 checkpoint, more labels are the cheaper next step.
  For carry-over, score arms 2 to 5 on the fights of `content-plant`, the
  generated game on the `discover` branch, without training on them [checked
  R7; a few dollars, guess].

**Cost** [guess, arithmetic at Tinker's paid prices, every token billed, 43.2
decisions and a 437-token screen a boss fight [checked V2]]:

| Item | Size | Cost |
|---|---|---|
| RL | 3,200 boss fights, 138,000 decisions | $275 ($64 if only output tokens are billed) |
| SFT | 200,000 decisions, 467 million tokens | $350 |
| Evaluation | 10 sets of 200 fights (the tool arm counted 3 times, arm 4 twice, arm 5 at 4 checkpoints), 2 tries each | $41; about $80 at 400 states |
| Carry-over readout | `content-plant` fights | A few dollars |
| The expert's labels, start states and noise floor | About 5,000 Act 1 runs and boss fights on 12 threads | $0, under half an hour of CPU [guess, from R1 and R7 speeds] |
| **Total** | | **about $670; $0 if the free tier's rate limit allows. Extending RL to 25,600 fights adds about $1,900** |

**Schedule:**

1. Day 1: the bridge (reset to a saved state, step by action key, the screen
   text, the numbered legal actions, the fight value) and the boss states. Run
   the expert's noise floor and add held-out states until it is met.
2. Day 2: the rules digest, the action parser, and arms 2 and 3.
3. Day 3: the expert's labels and the SFT run.
4. Day 4: 100 RL steps.
5. Day 5: score every checkpoint on the held-out states, by boss; the
   carry-over readout; the paired table and the verdict.

## What I could not confirm

- **The names.** That "Quern" means Qwen, and which Qwen. Which Inkling you
  meant. Whether Qwen4-Max's weights are closed: the press release and
  TechNode describe hosted access only and promise smaller open Qwen4 models
  later, and "closed" comes from press coverage such as The New Stack's
  headline [checked S9, S36, S37]. Qwen4-35B-A3B's exact size: 3B or 3.8B
  active, 56B or 57B in all [checked S1, S2].
- **Tinker's billing and speed.** Whether training is billed on prompt tokens.
  The page does not say. Every token ($880 to $980) is the likelier case, but
  a guess, and it moves option 1's cost by a factor of 4. The free tier's rate
  limits, for which no number is published. Tinker's speed for a run like
  this: the 7 to 20 hours is a rough guess.
- **Training routes.** When Tinker or Fireworks will add Qwen4. A working
  self-hosted RL recipe for Inkling 2 Mini: the maker names three routes, two
  show none, and SkyRL's docs were not opened. Whether Unsloth trains Mini by
  RL: its page is silent. Any Apple-silicon LoRA route for either model
  (search only for mlx-vlm). An Inkling 2 Small price on Fireworks: its page
  shows none.
- **Serving and speed.** Whether Tinker's LoRA export handles Mini's looped
  layers, and whether vLLM serves a Qwen4 LoRA (attention-only likely does
  [guess]). Qwen4's sampling speed with a LoRA loaded, and its LoRA training
  speed on an H200 (5,000 to 15,000 tokens a second is my estimate).
- **The cost inputs.** If this text runs 3 to 3.5 characters a token, not 4,
  every token cost rises 15% to 30% [guess, V2]. 300 output tokens a decision
  is a guess; at 4,000, option 1 costs $2,970 on Mini.
- **Strength.** The expert's three-act Hard rate on today's build, which has
  not been run. The paired spread of boss-fight scores, and so how many
  held-out states the pilot needs. Any game result for either model; neither
  maker reports one. Any language model trained by RL that plays a whole
  deckbuilder run. Why AlphaDefect (62% to 77%) and the other team's network
  (8%) disagree so widely at the same difficulty, and why GPT-6 Astra's
  results differ between Epoch and that team.
- **Your own runs.** None are recorded yet.
- **Terms.** Whether Alibaba allows training on Qwen4-Max outputs.
- **Not reopened by either check:** S20, S23, S24, S25 and N3's own sources.

## Sources

Web pages, all opened on 2026-12-06. A star marks a page re-opened while
writing or correcting this report. The rest were opened by the notes N1 to N3,
V1 and V2.

- S1\* Hugging Face blog, "Qwen4", 2026-12-04: https://huggingface.co/blog/qwen4
- S2 Qwen4-35B-A3B model card, December 2026: https://huggingface.co/Qwen/Qwen4-35B-A3B
- S3\* Inkling 2 Mini model card, 2026-11-20: https://huggingface.co/thinkingmachines/Inkling-2-Mini
- S4\* Tinker models and pricing, undated: https://tinker-docs.thinkingmachines.ai/tinker/models/
- S5 One year of Tinker, 2026-10-15: https://thinkingmachines.ai/news/one-year-of-tinker/
- S6 Tinker LoRA primer, undated: https://tinker-docs.thinkingmachines.ai/tinker/lora-primer/
- S7\* Tinker cookbook, tic-tac-toe self-play recipe, undated: https://github.com/thinking-machines-lab/tinker-cookbook/tree/main/tinker_cookbook/recipes/multiplayer_rl/text_arena
- S8 Fireworks serverless training, undated: https://docs.fireworks.ai/fine-tuning/training-api/serverless.md
- S9 Alibaba Cloud press release, Qwen4-Max, 2026-11-16: https://alibabacloud.com/en/press-room/alibaba-unveils-qwen4-max
- S10 Alibaba Model Studio fine-tuning, updated 2026-11-24: https://www.alibabacloud.com/help/en/model-studio/model-training-overview, and RL training, no date shown: https://help.aliyun.com/en/model-studio/rl-training-overview/
- S11 Unsloth, Inkling 2 Mini fine-tuning, undated: https://unsloth.ai/docs/models/inkling-2-mini/fine-tuning
- S12 Thinking Machines, Inkling 2 Small, 2026-11-05, updated 2026-11-12: https://thinkingmachines.ai/news/inkling-2-small/
- S13 Inkling 2 Small model card, undated: https://huggingface.co/thinkingmachines/Inkling-2-Small
- S14\* Hugging Face pricing, undated: https://huggingface.co/pricing
- S15\* RunPod pricing, updated 2026-12-03: https://www.runpod.io/pricing
- S16 Unsloth, Qwen4 guide, 2026-12-04: https://unsloth.ai/docs/models/qwen4
- S17 Unsloth, Inkling 2 Mini guide, undated; newest section "24th November Update": https://unsloth.ai/docs/models/inkling-2-mini
- S18\* SpireBench, arXiv 2610.12596v2, 2026-12-01: https://arxiv.org/html/2610.12596v2
- S19\* AlphaDefect, arXiv 2611.31076v2, 2026-11-29: https://arxiv.org/abs/2611.31076
- S20 Zero-search RL for Slay the Spire 2, arXiv 2611.12088, 2026-11-09: https://arxiv.org/abs/2611.12088
- S21 LLM4CardGame, arXiv 2509.01328v5, 2025-10-21: https://arxiv.org/html/2509.01328v5
- S22 SPIRAL, arXiv 2506.24119v3, ICLR 2026: https://arxiv.org/html/2506.24119v3
- S23 Does RL really add reasoning (pass@k), arXiv 2504.13837v5, 2025-11-24: https://arxiv.org/abs/2504.13837
- S24 sts-rl-agent model card, undated: https://huggingface.co/Jialeiv/sts-rl-agent
- S25 Xia et al., card text for Hearthstone agents, AAMAS 2025: https://aamas.csc.liv.ac.uk/Proceedings/aamas2025/pdfs/p2795.pdf
- S26 NVIDIA forum, LoRA on recent MoE models in vLLM, 2026-04-10 to 2026-07-30: https://forums.developer.nvidia.com/t/anyone-have-a-solution-for-lora-training-of-recent-moe-models-like-qwen3-5-35b-a3b-or-gemma-4-26b-a4b-and-successfully-running-in-vllm/366223
- S27 OpenRouter, Inkling 2 Mini endpoints, model listed 2026-11-21: https://openrouter.ai/thinkingmachines/inkling-2-mini
- S28 Alibaba Model Studio pricing, updated 2026-12-05: https://www.alibabacloud.com/help/en/model-studio/model-pricing
- S29 ProRL, arXiv 2505.24864v1, 2025-05-30: https://arxiv.org/abs/2505.24864
- S30\* Hugging Face Jobs pricing, undated: https://huggingface.co/docs/hub/jobs-pricing
- S31 Thinking Machines, Inkling 2 Mini launch post, 2026-11-20: https://thinkingmachines.ai/news/inkling-2-mini/
- S32 NVIDIA NeMo AutoModel, Inkling 2 Mini, undated: https://docs.nvidia.com/nemo/automodel/model-coverage/vision-language-models/thinkingmachines/Inkling-2-Mini
- S33 Miles README, undated: https://github.com/radixark/miles
- S34 Unsloth, Train Qwen4, undated: https://unsloth.ai/docs/models/qwen4/train
- S35 Tinker, LoRA adapter export, undated: https://tinker-docs.thinkingmachines.ai/tutorials/deployment/lora-adapter/
- S36 TechNode, Qwen4-Max, 2026-11-16: https://technode.com/2026/11/16/alibaba-launches-qwen4-max-with-lower-api-prices-and-a-million-token-context-window/
- S37 The New Stack, Qwen4-Max, undated, headline only: https://thenewstack.io/qwen4-max-alibaba-open-weights/

Repository files:

- R1 `docs/yard/research/notes/rl-player/environment.md`: measured today on
  yard-core2 157e0833, Act 1 Hard, dev seeds, under heavy machine load.
- R2 `docs/yard/harness/audit-players.md`: the expert on the build you played
  (strength in §1.3, line 87; Spit on Your Hands in §2.1, line 105).
- R3 `docs/yard/BRIEF.md` 5.10, 5.11 and 5.15: your account and the question.
- R4 `docs/yard/research/llm-players.md`: model players, sources opened
  2026-12-02.
- R5 `yard/playtests/owner-runs/`: empty at 21:39 today.
- R6 `yard-core2/yard/packages/sim/src/turn-search.ts` (lines 1 to 53) and
  `eval.ts` (lines 92 to 112), yard-core2 157e0833: the expert's search and
  score.
- R7 `yard-meta/yard/notes/discover.notes.md`: boss counts, run speed and
  `content-plant`.

Notes behind this report, each with its full source list:

- N1 `docs/yard/research/notes/rl-player/model-quern.md`
- N2 `docs/yard/research/notes/rl-player/model-inkling.md`. Its §9 calls
  Tinker's free tier "prompt-only"; the pricing page says it covers training
  too [checked S4, V2].
- N3 `docs/yard/research/notes/rl-player/methods.md`
- V1 `docs/yard/research/notes/rl-player/verify-facts.md`: the facts check.
- V2 `docs/yard/research/notes/rl-player/verify-sums.md`: the sums check.
