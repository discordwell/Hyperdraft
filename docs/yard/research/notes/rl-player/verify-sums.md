# Check of the feasibility report: the sums and the judgement

Written 2026-12-06. This note checks `docs/yard/research/rl-player-feasibility.md`
(called "the report" below). It recomputes every cost and time from the
report's inputs, checks those inputs against `environment.md`, and then tests
the recommendation and the pilot. Each claim gets one verdict: **holds**,
**wrong** (with the correction and its source) or **cannot be confirmed**.

Labels:

- **checked** means I opened the web page on 2026-12-06 (URL and the page's
  own date given), or read or measured a file today (path given).
- **known** means my own knowledge, which ends about mid 2026.
- **guess** means my estimate. The text says what it rests on.

Every number below comes from one script. You can run it again:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/verify-sums/sums.py`.
I measured the boss fights with
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/verify-sums/boss.py`.
It reads the expert run file that the environment note saved
(`.../scratchpad/rl-env/hard-expert.json`: 200 Act 1 Hard runs, yard-core2
157e0833).

## Verdict

- **The arithmetic holds.** Every row of option 1's cost table matches its
  stated inputs to within rounding. So do the whole-run costs, the SFT costs
  and option 4's rent.
- **Seven claims are wrong.** Three of them change what the owner reads:
  - The report pairs the expert's 91.7% Act 1 survival with its 2-of-120
    three-act wins. These come from two different builds.
  - The Spit on Your Hands row leaves out that the expert spends the card 83%
    of the time.
  - The pilot's RL budget is one eighth of the report's own minimum for a
    first result, yet a shortfall there shelves RL.
- **The pilot would not settle the question as designed.** A kill could be a
  false negative from too little RL. A go could come from RL patching an
  undertrained copy of the expert. Nothing in the pilot tests the owner's
  second requirement, that the player carries to the next game.

## 1. Inputs against the environment note

| Report's input | Environment note (`environment.md`) or my measurement | Verdict |
|---|---|---|
| 17.6 decisions a fight (median 14, P90 37), 4.6 turns | Same, §2 | holds |
| 166 decisions an Act 1 run (140 in fights, 27 between) | 166.4; 139.8 and 26.6, §2 | holds |
| 63 to 76 calls an Act 1 run, one per turn | Same, §2 | holds |
| 824 decisions a three-act run | Same. It rests on one replayed won run, §2 | holds (n = 1) |
| About 400 prompt tokens a decision, 340 compact | 400 and 339, §3 | holds |
| Manual about 16,600 tokens | 66,384 characters, §3 | holds |
| 0.3 ms of CPU a step | Same, §5. Measured at load 250 to 385 | holds |
| **About 35 decisions an Act 1 boss fight** (the report estimates this from the P90 of all fights) | **43.2 mean, median 40, P10 29, P90 60, max 92, in 9.2 turns**, over the 181 boss fights in won runs. Prompt 437 tokens a decision (P90 548) [checked: measured from `hard-expert.json` with `boss.py`. The last fight of a won Act 1 run is the boss] | **wrong**. Low by about 23%. See section 5 for what it does to the pilot's cost |
| Tokens are characters divided by 4 | The environment note applies the same rule. Text full of numbers, uids and short card names often runs nearer 3 to 3.5 characters a token [guess] | cannot be confirmed. If the guess holds, every token cost rises 15% to 30% |
| 300 output tokens a decision | A guess in the report. SPIRAL's 4B to 8B models averaged 1.6k to 4.1k reasoning tokens a response over training [checked by `methods.md`, SPIRAL] | cannot be confirmed. See the sensitivity rows in section 2 |

## 2. Option 1's cost table, recomputed

Prices: Tinker's page, rechecked
(https://tinker-docs.thinkingmachines.ai/tinker/models/, undated, footer
© 2026) [checked].

| Model | Prefill | Cached | Sample | Train (64K) |
|---|---|---|---|---|
| Inkling 2 Mini | $0.15 | $0.015 | $0.50 | $0.75 |
| Inkling 2 Small | $0.30 | $0.03 | $1.00 | $1.50 |
| Qwen3.6-35B-A3B | $0.45 | $0.09 | $1.335 | $1.177 |

These match the report. The page lists no Qwen4 model [checked]. The page
also says "Free training and sampling have a 64K context limit and are subject
to rate limits" [checked]. So the free tier covers RL training, as the report
assumes. `model-inkling.md` §9 calls it a tier "for prompt-only experiments",
and that is **wrong**.

The table assumes a 1,600-token cached digest, a 400-token screen, 300 output
tokens and 17.6 decisions a fight. On those inputs:

| Row | Report | Recomputed | Verdict |
|---|---|---|---|
| Mini, trained on every token | $0.035 a fight, $880 | $0.0345, $883 | holds. It needs the digest cached. Uncached, it is $0.0383 and $980 |
| Mini, trained on output only | $0.008, $210 | $0.0081, $207 | holds. It needs caching too. Uncached, it is $304 |
| Mini, one call a turn (6 a fight, 400 out) | $0.013, $330 | $0.0125, $320 | holds |
| Mini, 1,500 output tokens | $0.061, $1,560 | $0.0609, $1,558 | holds |
| Mini, the whole manual in every prompt | $0.24, $6,050 | $0.236, $6,053 | holds. "7 times dearer" is 6.85 |
| Inkling 2 Small | $0.069, $1,770 | $0.069, $1,765 | holds |
| Qwen3.6-35B-A3B on Tinker | $0.060, $1,550 | $0.060, $1,546 | holds |
| "Training on the prompt is most of the bill" | | 88% of the per-decision cost in the every-token case | holds |
| Billing on prompt tokens moves the cost "by a factor of 4" | | 883 / 207 = 4.3 | holds |

**Which end of $210 to $880 to expect** [cannot be confirmed]. The page
defines Train only as "Forward and backward pass for gradient computation". It
also says "forward only passes invoked by training clients are billed at the
training price" [checked, same page]. A forward pass runs over the prompt as
well as the answer, so billing on every token is the likelier case [guess].
The report should lead with $880 to $980 and treat $210 as the best case.

**Sensitivity to output length** [guess, same formula]. At 4,000 output
tokens a decision, which is SPIRAL's level, Mini costs $0.116 a fight and
$2,970 for 25,600 fights. RL tends to make answers longer, so the 300-token
base case is optimistic.

**"One to three days of compute" for Mini on Tinker** [cannot be confirmed].
The report gives arithmetic for the GPU route only. Tinker's speed is in the
report's own list of unknowns. Here is a rough estimate. Decisions within a
fight run one after another. At 3 to 4 seconds a sampled decision, a step of
128 parallel fights samples in about a minute, plus training time. 200 steps
would then take somewhere from 7 to 20 hours [guess]. A rate limit on the free
tier could stretch that to anything.

## 3. Qwen4 on two rented H200s

Rechecked on the Hugging Face Qwen4 blog (https://huggingface.co/blog/qwen4,
published 2026-12-04) [checked]:

- **Sampling speed.** "~2,660 output tokens per second across 64 concurrent
  requests" on one H200 in vLLM. This holds. The run used a BF16 checkpoint,
  multi-token-prediction speculative decoding with 2 draft tokens, and
  reasoning and tool calling on. The output length is not stated.
- **The RL example.** 4/12 for the base model, 6/12 at update 50 and 3/12 at
  update 100. This holds. The example is a Hugging Face **Job**
  (`--flavor h200x2`, AsyncGRPOTrainer, vLLM on one GPU, training on the
  other).

| Claim | Recomputed | Verdict |
|---|---|---|
| Sampling 25,600 fights takes about 14 hours | 135M output tokens / 2,660 a second = 14.1 h | holds, at 300 tokens a decision. At 1,500 tokens it is 70 h, and at 4,000 it is 188 h [guess, same rate]. Whether speculative decoding keeps its gain with a LoRA adapter loaded is not stated [cannot be confirmed] |
| Training 19 to 58 hours at 5,000 to 15,000 tokens a second | 1,036M trained tokens: 19.2 h to 57.6 h | holds as arithmetic. The speed itself is a guess. Its FLOP basis works out: 6N or 4N FLOPs a token, 3.0B or 3.8B active, 10% to 25% of 989 dense BF16 TFLOPS [known], gives 4,300 to 20,600 tokens a second. Mixture-of-experts LoRA in TRL can run below 10% of peak [guess] |
| 19 to 72 hours, "3 to 10 s of the pair" a fight | 19.2 h assumes sampling and training overlap completely (asynchronous). 71.7 h is the slow case run in sequence. In sequence, the fast case is 33.3 h | holds at the extremes. The low end is the asynchronous best case |
| $140 to $720 of rent | RunPod H200 is $3.59 a GPU-hour community and $5.29 secure (https://www.runpod.io/pricing, updated 2026-12-03) [checked], so $7.18 to $10.58 for two. That gives **$138 to $758** | **wrong at the top**: about $760, not $720 |
| "Two H200 GPUs: $10 an hour on Hugging Face Inference Endpoints" | The 2x H200 row is $10.00 an hour (https://huggingface.co/pricing, undated) [checked]. But the recipe runs as a Job, and the pricing page lists no Jobs price [checked] | The price holds. It is the price of a product that does not run the recipe. Use RunPod's figure |

## 4. Whole runs and the other options

| Claim | Recomputed | Verdict |
|---|---|---|
| Act 1 run $0.33, three-act run $1.61 on Mini | 166 × $0.001959 = $0.33; 824 × $0.001959 = $1.61 | holds |
| 10,000 three-act runs about $16,000 | $16,142 | holds |
| AlphaDefect's 1.3 to 6.7 billion decisions would cost $2.5M to $13M | $2.55M to $13.1M | holds. The comparison has a limit: a pretrained model may need far fewer episodes than a network trained from zero, so this is the cost of matching AlphaDefect's sample count, not what a model would need [guess] |
| AlphaDefect 62% to 77% greedy, humans 11% to 20%, 1.3 to 6.7B decisions | Abstract, v2 last revised 2026-11-29 (https://arxiv.org/abs/2611.31076) [checked] | holds |
| SFT on 50,000 decisions $76 | 50,000 × 2,040 tokens × $0.75/M = $76.5 | holds |
| SFT on 400,000 to 1M samples $610 to $1,520 | $612 to $1,530 | holds (rounding) |
| Labels at 3 to 6.5M decisions an hour on 12 cores | 12 × 3,600 / (1.1 to 2.1 s) × 166 = 3.41M to 6.52M | holds |
| Option 3: Mini $0.04 to $0.25 an Act 1 run on OpenRouter | OpenRouter lists $0.025 to $0.15 input and $0.10 to $0.60 output a million, over 8 endpoints (https://openrouter.ai/thinkingmachines/inkling-2-mini, opened today, no date on the page) [checked]. 76 calls with the manual uncached in each, 300 to 1,000 output tokens: $0.035 to $0.24 | holds as arithmetic. A tool arm makes about 3 times the calls, and Mini at default effort writes more than 1,000 tokens. Up to about $1 a run is plausible [guess]. Still cents |
| A frontier model $8 to $62 a Spire run | SpireBench Table 1: $8.39 (GPT-5.6 Sol) to $61.91 (Claude Fable 5.1), v2 2026-12-01 (https://arxiv.org/html/2610.12596v2) [checked] | holds |
| Option 4: $80 to $215 for 10 days of an RTX 4090 at $0.34 to $0.89 | $82 to $214. RunPod rates confirmed today [checked] | holds |
| The engine serves 1.3B decisions in about 10 hours on 12 cores | 9.1 h to 10.0 h at 36,000 to 39,600 steps a second. 6.7B decisions take 47 h to 52 h | holds |
| Qwen3.6 stand-in adds about $500 to the pilot | $534 at 35 decisions a boss fight; $640 at the measured 43.2 | holds (slightly low) |
| Inkling 2 Small pilot about $600 | Twice Mini: $610 to $740 | holds |

## 5. The pilot's cost and size

| Claim | Recomputed | Verdict |
|---|---|---|
| RL: 3,200 boss fights, 112,000 decisions, $220 | The measured 43.2 decisions a boss fight make it 138,000 decisions and **$275**. If the SFT'd model answers with only an action key (about 20 tokens), it is $227 | **wrong**. About $275 |
| Evaluation $10, "4 model arms of 200 fights; the tool arm counted 3 times" | The schedule scores every checkpoint (25, 50, 75 and 100) on the held-out states. The kill line needs those scores. That makes arm 5 four evaluations, so 9 sets of 200 fights in all, about **$19** | **wrong**, but trivial in money |
| Total about $300 | $275 + $76 + $19 = about **$370** | **wrong** but the same order. The "$0 on the free tier" case holds, since the free tier covers training [checked] |
| Expert labels, start states, noise floor: minutes of CPU | 2,000 boss fights at 0.7 to 2 s on 12 threads is 2 to 6 min. Reaching 400 boss entries takes about 435 Act 1 runs, about 1.3 min more | holds |
| **The pilot's RL budget** | The report's own "RL episodes for a first result" is 25,600 fights, based on SPIRAL's 51,200 and tic-tac-toe's 40,960. The pilot runs **3,200**, which is **8 times fewer**. The tic-tac-toe recipe trains on 512 trajectories a step, against the pilot's 32 ("~40k datapoints = 80 steps": https://github.com/thinking-machines-lab/tinker-cookbook/tree/main/tinker_cookbook/recipes/multiplayer_rl/text_arena, undated) [checked]. Each boss fight is 43 decisions over 9 turns with one reward at the end | **wrong as a basis for a kill.** At the report's own size the boss-fight RL costs **$2,200** if training is billed on every token, or **$510** on output only |

## 6. The pilot's statistics

- **The noise floor.** The pilot adds held-out states until shuffle luck alone
  gives a 95% interval within ±1.5 HP. The discover lab gives one figure for
  paired fight values: +3.2 [-0.1, 6.5] on 32 fights and +4.8 [2.3, 7.4] on 64
  (`yard-meta/yard/notes/discover.notes.md`) [checked]. That implies a paired
  standard deviation of 9.5 to 10.4 HP. Those arms differed by one card's use,
  so their outcomes were closely linked. Two shuffles of one state, or two
  quite different policies, will vary more [guess]. A loss scores minus 40% of
  maximum HP, and the expert lost about 13 of the 194 boss fights it reached
  in the saved runs [checked: `hard-expert.json`, 13 runs died on day 12; that
  day 12 is the boss day is my guess].
  Losses alone put the standard deviation near 15 HP [guess].
  - At a standard deviation of 10, 15, 20 or 25 HP, ±1.5 HP needs 171, 385,
    683 or 1,068 held-out states.
  - 200 states suffice only at the low end. The rule to add states is right.
    The 200 in the cost table is probably too few [guess].
- **The model arms are random; the expert is not.** The expert gives the same
  result on a fixed state and shuffle, and the noise floor is measured on it.
  Arms 2 to 5 sample text, and hosted sampling does not repeat exactly
  [known]. The pilot sets no temperature and no number of repeats per state.
  So the floor leaves out each model arm's own noise.
- **The go line is a coin flip at its own threshold.** "Arm 5 beats arm 4 by
  at least 3 HP" reads as a test of the point estimate. If the true gain is
  exactly 3 HP, the estimate clears 3 half the time at any sample size. With a
  15 HP standard deviation and 200 states, a true 4 HP gain passes 83% of the
  time and a true 2 HP gain 17% [guess, normal approximation].
- **There are three bosses, not one.** At commit 2562539f the expert entered
  the_ledger_cage 53 times, sorkins_vault 17 and the_roofs 8 in 80 runs
  (discover notes) [checked]. A 200-state set holds about 20 Roofs states. The
  results should be split by boss.

## 7. The answer to the owner's questions about the expert

The owner asked "What rules is it using? How does it know what's a good
move?" and how it compares with him.

| Report's claim | Source | Verdict |
|---|---|---|
| Telemetry not found; `yard/playtests/owner-runs/` empty | Still empty at 21:33 today [checked] | holds |
| "For each way, it ends the turn, plays the enemy turn on 3 redrawn guesses of the hidden cards" | `packages/sim/src/turn-search.ts` lines 6 to 18 and `T2_DEFAULTS` (yard-core2) [checked]. Each plan's enemy turn runs on **one** sample. Only a play that meets hidden information (a draw, a scry, a shuffle, an arrival) is valued on 3 redrawn samples, at their mean less one standard error | **wrong** |
| "These weights were set by hand" | `packages/sim/src/eval.ts` lines 92 to 98 [checked]: "Tuned 2026-12-03 by coordinate search on fights (2,099 fights from 200 dev runs)". enemyHp went from 0.4 to 0.6 and the window term from 0.35 to 0.175. The result was confirmed at +5.7 win points [1.8, 9.6] over 280 pairs. The status prices were changed one at a time by A/B runs | **wrong**. The starting values were set by hand. Two weights were fitted by search, and the rest were checked by A/B runs |
| The leaf weights: +1 own HP, -0.6 enemy HP, -4 per enemy, +14 per step, +150 win, -1,000 death, Grit +2 | `eval.ts` lines 99 to 112 [checked] | holds |
| Run choices: ridge regression on 25 features, 1,105 decisions of 60 runs, labels end at Act 1 | Environment note §6.3; audit section 1.2 [checked] | holds. The labels also subtract 100 for a death, which the report leaves out |
| "It survives Act 1 Hard 91.7% of the time but wins 2 of 120 three-act Hard runs" | The 91.7% is today's build (yard-core2 census). The 2 of 120 comes from the build the owner played. On that build, 29% of the expert's three-act Hard runs died in Act 1, so 71% survived it (`docs/yard/harness/audit-players.md` line 87) [checked]. Commit 2562539f gave 79% (discover notes) [checked] | **wrong**. Two builds side by side. On the owner's build the expert survives Act 1 Hard about 71% of the time |
| The expert wins 1.7% of three-act Hard | 2 of 120 on dev seeds. The same audit row gives **0 of 100 on confirm seeds** [checked], and the report leaves that out. Together that is 2 of 220 = 0.9%, with a Wilson 95% interval of 0.25% to 3.25% | holds as "under 2%". The point estimate is shaky. No three-act game is on today's build, so today's rate is unknown [cannot be confirmed] |
| Spit on Your Hands: the expert "played 40% of the times drawn" | The audit row reads: "in the plain expert's Hard runs it is spent 83% of the times it is still in hand as a turn ends, and played 40% of the times it is drawn" (`audit-players.md` line 105) [checked] | **wrong by omission**. The owner's point is spending the card for Grit, and the expert does that 83% of the time. The audit faults how the card is scored (Grit at a flat 2, half-share for spent text) and its draft rank of 25th. It does not say the expert fails to spend it |
| Haymaker 97% of offers, Iron Jaw 0 of 29, Cross-Reference 4% | `audit-players.md` lines 417 to 419 [checked] | holds |
| The owner's deck forced on a bot: 96.3% against 91.7% (+4.7) | Environment note §6.1; 289/300 against 275/300 [checked] | holds |

## 8. Attacking the recommendation

### What would make it wrong

- **RL on fight HP might beat the expert at fights.** The pilot's own
  rationale says the expert's fixed Grit price misses the value of building
  Grit in a long boss fight. A reward paid on true HP at the fight's end does
  not share that blind spot. So "a trained model will likely play about as
  well as the search it learns from" may be too pessimistic for fights [guess].
  It stays right for whole runs whenever the expert's run policy still does
  the drafting, and the report's step 4 keeps it.
- **The strength anchor is stale.** The "1.7% of three-act Hard" comes from
  the owner's build. On that build the expert also survived Act 1 only 71% of
  the time, against 91.7% today (section 7). Nobody has measured the expert
  over three acts on today's build.
- **A frontier model may beat the expert outright with no training.** Two
  published results:
  - Untrained Claude Fable 5.1 averaged 1.60 acts cleared in Slay the Spire
    A20. Mega Crit's telemetry of all human players averages 0.72, and players
    with over 1,000 hours average 0.87 (SpireBench Table 1, v2 2026-12-01)
    [checked].
  - GPT-6 Astra won 35% of Slay the Spire 2 A10 runs, where human uploads win
    11% to 20% (Epoch, 2026-10-14, as checked by `methods.md`; AlphaDefect
    abstract) [checked].

  Option 3's ceiling is therefore not "the expert". The report sizes option 3
  on Mini and caps it at the expert. Mini is in the class that cleared Act 1
  in 0 to 2 of 10 SpireBench runs. As a self-evaluator, a frontier model with
  the engine's tools may be the strongest player that carries to the next
  game. It costs dollars a run, not cents [guess].
- **If Tinker bills only output tokens and the free tier is fast,** RL at the
  report's own scale (25,600 fights) costs about $510 on boss fights. It costs
  $0 on the free tier. That is cheap enough to skip the small pilot and run
  the full-size one.

### Published results that contradict the strength estimate

- **"RL makes a model pick its best existing answer more often, more than it
  teaches new play" (the report's source S23) is contested.** ProRL reports
  that prolonged RL "can uncover novel reasoning strategies that are
  inaccessible to base models". It also reports that RL-trained models
  "consistently outperform base models across a wide range of pass@k
  evaluations", with the largest gains where the base model is weakest
  (https://arxiv.org/abs/2505.24864, v1 2025-05-30) [checked]. A base model
  that plays YARD badly is the case ProRL says gains most. The report should
  present S23 as one side of an open question, not as a rule.
- **RL has beaten imitation in language-model games.** SPIRAL's self-play RL
  beat SFT on 25,000 and 52,000 winning trajectories (as checked by
  `methods.md`). In the Tinker tic-tac-toe recipe, the base model lost 20 of
  20 games to a minimax player, and the step-40 model drew all 20 [checked,
  cookbook page above]. These games are about ten moves long, so they show the
  mechanism, not the scale.
- **The other direction: option 2's "about the expert, near 90% of Act 1
  Hard" is not supported at 50,000 labels.**
  - The card-game paper trained on 400,000 to 1,000,000 samples per game. Its
    own words are that the models "gradually approach" the teachers
    (https://arxiv.org/html/2509.01328v5, v5 2025-10-21) [checked].
  - Chess distillation used 15 billion data points, and "perfect distillation
    is still beyond reach" (as checked by `methods.md`).
  - AlphaDefect's attempts to distil its search into the policy "did not
    retain the gain" (as checked by `methods.md`).

  The pilot's arm 4 trains on 50,000 decisions, 8 to 20 times fewer than the
  card-game paper used. It will probably land below the expert [guess].

### Would the pilot settle the question? Not as written

1. **A kill could be a false negative.** The pilot's 3,200 fights are one
   eighth of the report's own minimum and one thirteenth of the tic-tac-toe
   recipe. Each fight is 43 decisions under one end-of-fight reward. If
   checkpoint 100 shows a held-out score still rising, the result is
   "extend", not "kill". The kill line should say so. The deterministic engine
   lets a trainer group the same state across tries and compare actions there
   (GiGPO's step-level groups, as checked by `methods.md`). That attacks the
   43-decision credit problem directly, and the pilot does not use it.
2. **A go could come from patching undertrained SFT.** Arm 5 against arm 4
   can show that RL lifts a weak copy of the expert. It cannot show that RL
   adds anything that more labels would not. Labels cost only CPU. Add an arm
   trained by SFT on 200,000 decisions, at $306 in all or $230 more [guess,
   arithmetic], and require arm 5 to beat that arm.
3. **The pilot tests RL without reasoning.** The expert's labels are bare
   action keys, so a model trained on them will answer with an action and no
   thinking. Arm 5 is then RL on a classifier with a large text encoder, not
   the 300-token reasoning policy that option 1's table prices. To keep the
   reasoning, the SFT targets could include the expert's top lines and their
   scores as text [guess].
4. **Illegal moves should not kill RL.** The kill line fires when more than 1%
   of actions are illegal or unparseable. That is a formatting problem.
   Restricting the model's choice to the numbered legal list fixes it without
   touching RL. It belongs in the bridge, not among the kill lines.
5. **Nothing tests carry-over to the next game.** The owner asked for
   self-evaluation that carries to the next game, and no arm meets a second
   game. The discover branch already has a generated game, `content-plant`.
   Its fights exist and have planted answers (discover notes) [checked]. One
   more readout would score arms 2 to 5 on its fights without training on
   them, which tests transfer for a few dollars [guess].
6. **Even a strong go says little about whole runs.** The audit traces the
   expert's deficit mainly to building. The owner's forced deck adds 4.7
   points in Act 1, and most three-act runs die in Act 2 on the owner's build.
   Step 4 of the recommendation keeps the expert's run policy, so a scaled
   fight player inherits the drafter's blind spots. The pilot should say that
   it answers "does RL improve boss-fight play", which is a narrower question.

## 9. Corrections for the report, in one list

1. Boss fight: 43 decisions (median 40, P90 60, 9.2 turns), not 35. Pilot RL
   about $275 and the total about $370.
2. Qwen4 rent: $140 to $760. The Hugging Face $10 an hour is the Inference
   Endpoints price, not the price of the Job the recipe runs.
3. Lead option 1 with the every-token figure ($880 to $980). Say that $210 is
   the best case.
4. Do not pair 91.7% (today's build) with 2 of 120 (the owner's build). Give
   the 71% Act 1 survival on the owner's build, and the 0 of 100 on confirm
   seeds.
5. In the Spit row, add "spent 83% of the times it is in hand as a turn ends".
6. In the expert's method, say one sample per plan, three for plays that draw,
   and that two leaf weights were fitted by coordinate search.
7. Present S23 as contested (ProRL).
8. Pilot: say why 3,200 fights are enough or run 25,600. Add the
   more-labels SFT arm and the transfer readout on `content-plant`. Move the
   illegal-move line out of the kill lines. Fix the model arms' temperature
   and repeats. Split results by boss.
9. "Neither model trains on the 64 GB laptop" should read "no documented
   route" [cannot be confirmed either way]. The sources found no recipe, which
   is not proof that none works. RL there would be slow in any case [guess].

## Sources opened for this check (all on 2026-12-06)

- Tinker models and pricing, undated (© 2026): https://tinker-docs.thinkingmachines.ai/tinker/models/
- Hugging Face blog, Qwen4, 2026-12-04: https://huggingface.co/blog/qwen4
- RunPod pricing, updated 2026-12-03: https://www.runpod.io/pricing
- Hugging Face pricing, undated: https://huggingface.co/pricing
- Tinker cookbook, tic-tac-toe recipe, undated: https://github.com/thinking-machines-lab/tinker-cookbook/tree/main/tinker_cookbook/recipes/multiplayer_rl/text_arena
- OpenRouter, Inkling 2 Mini, undated: https://openrouter.ai/thinkingmachines/inkling-2-mini
- SpireBench v2, 2026-12-01: https://arxiv.org/html/2610.12596v2
- AlphaDefect v2, last revised 2026-11-29: https://arxiv.org/abs/2611.31076
- LLM4CardGame v5, 2025-10-21: https://arxiv.org/html/2509.01328v5
- ProRL v1, 2025-05-30: https://arxiv.org/abs/2505.24864

Repository files read today: `docs/yard/research/rl-player-feasibility.md`,
`docs/yard/research/notes/rl-player/{environment,methods,model-quern,model-inkling}.md`,
`docs/yard/harness/audit-players.md`, `docs/yard/BRIEF.md` 5.10 and 5.11,
`yard-meta/yard/notes/discover.notes.md`,
`yard-core2/yard/packages/sim/src/{eval,turn-search}.ts`.
