# How much do strategy notes lift a model player?

Research brief for HYPERDRAFT YARD, 2026-12-02. Tags: **[S]** sourced (URL
inline), **[I]** inferred from sources, **[J]** my own judgment. Working notes:
`docs/yard/research/notes/gap-strategy-notes-lift.notes.md`. This brief extends
`llm-players.md` §4 and does not repeat its numbers unless it corrects or
qualifies them.

The short answer [I]: in the published studies, prose strategy notes that a
model writes for itself raise its results in a game with documented rules by
somewhere between nothing and about ten points of clear rate, and no
comparison I found reaches significance at the sample sizes used. Large lifts
appear only when the carried-over material holds facts the model could not
otherwise know, or when the learning is turned into code. No study I found
shows anything near a 25% to 75% jump from notes alone.

## Findings

### 1. Self-written notes in a game whose rules are given

- [S] SpireBench's memory ablation (Slay the Spire A20 Ironclad under a themed
  reskin, 10 held-out seeds per model) used mostly mid-tier models: three Qwen
  models, Nemotron 3 Nano Omni, gpt-oss-120b, GPT-5.6 Luna, Gemini 3.8 Flash at
  low effort and Claude Opus 5 at low effort, with GLM-5.3 Flash added in the
  memory-bank comparisons (nine models there). Within-run notes raised mean acts
  from 0.19 to 0.28 and Act 1 clears from 19% to 25%, at p = 0.50 (95% interval
  −0.07 to +0.30 acts). `llm-players.md` cites the 0.19 to 0.28 without this
  p-value. Against the same notes with no bank, carrying memory across runs
  changed acts by +0.03 (verbatim), −0.06 (consolidated) and +0.01 (compact),
  all p ≥ 0.62. Along a 10-run chain the gain showed no trend (slope within
  ±0.021 acts per run). The authors note that a paired difference has a standard
  deviation of 7.0 to 8.7 floors, so a trend under about half a floor per run
  could not be detected. https://arxiv.org/html/2610.12596v2 (Tables 35 to 37)
- [S] In the same paper, a finished bank frozen and loaded read-only on 10
  unseen seeds (8 models) raised Act 1 clears from 26% to 35%, acts from 0.26
  to 0.38 and floors by 2.1 (p = 0.062, interval −0.2 to +4.3; 6 of 8 models
  higher). Banks written by Fable 5.1 and GPT-6 Astra added 2.0 and 1.6 floors
  (p = 0.094 and 0.12), no more than a model's own. For Opus 5 at low effort
  alone, acts went from 0.30 to 0.60 with its own bank and 0.80 with either
  stronger model's bank, on 10 seeds each. The authors: "Every estimate points
  to a benefit, though at ten seeds per model none reaches conventional
  significance." (Tables 40 and 41)
- [S] AgenticSTS (StS2 Ascension 0, Gemini 3.1 Pro, 10 runs per cell) found
  that its episodic layer of post-run summaries added no wins: 6/10 with it and
  6/10 without. With post-run writing switched on, ladder streams reached
  Ascension 6 to 8 and streams without it stopped at 2 to 4. That is a
  highest-level-attempted endpoint with unequal numbers of runs, not a win
  rate. https://arxiv.org/html/2607.02255v1

### 2. Strategy text written by people: no gain, or a loss

- [S] SpireBench added a 7,000-word expert guide ("Slay the Spire: High
  Ascension Guide", r/slaythespire, 2020) to the prompt. It cost 1.9 floors
  (p = 0.016, interval −3.3 to −0.6; 7 of 8 models lower) and 9 points of Act 1
  clears. An enemy bestiary changed nothing. The authors conclude "outside
  advice is not what was missing". https://arxiv.org/html/2610.12596v2
  (Table 40)
- [S] DemoEvolve summarized nine competent human StS2 runs and injected the
  summaries into a fixed GPT-5.4 (low effort) harness. On held-out seeds, mean
  floor went from 18.17 to 14.67 with per-segment summaries and stayed at
  18.17 with per-episode summaries. The paper's line that static advice "to
  save money may make the agent overly conservative" is about web-retrieved
  strategy knowledge given to the code proposer in Balatro, offered as a
  likely mechanism. It is not a finding about these StS2 summaries.
  https://arxiv.org/html/2605.24539
- [S] LMAct put up to 512 expert episodes in context for eight models on chess,
  tic-tac-toe, Atari, crosswords and grid worlds: "often, presenting more
  demonstrations has little effect." https://arxiv.org/abs/2412.01441
- [S] The one positive result in this class: AgenticSTS's short skills, each
  with an explicit trigger, raised wins from 3/10 to 6/10 (p ≈ 0.37). The 3/10
  baseline also used a stricter prompt. At a matched prompt the paper puts the
  skill layer's own effect at +2/10 (4/10 to 6/10). The 6/10
  came both from hand-written skills and from skills filled into templates.
  Pooling all skill cells against all cells without skills gives 18/30 against
  7/20 (p ≈ 0.148). The `llm-players.md` wording, "skills raised wins", should
  say these were hand-written or template-filled skills, frozen, not skills the
  agent learned across runs. https://arxiv.org/html/2607.02255v1

### 3. Large lifts come from missing facts or from code

- [S] Learn2Play Bench uses 20 newly designed text games whose hidden rules are
  novel or counterintuitive and are not given to the player, over 5 or 10
  episodes and 3 trials per game. Scores are normalized to 100 × raw /
  reference score. The reference is an optimum only where an oracle or proof
  exists, and otherwise a partial or estimated value. With Opus 5, the method
  that carries nothing between
  episodes averaged 36.6, with a learning gain (last three episodes minus first
  three) of −5.1. Methods that carry experience averaged 45.3 to 51.3, except
  workflow induction at 37.8. Opus 5 inside Claude Code averaged 62.3 with a
  gain of +27.1. Opus 5.5 in OpenCode averaged 61.0 with a gain of +23.0; the
  top human's gain was +21.6, and the average human peak was 43.6. In the
  coding harnesses (OpenCode, Claude Code) earlier episodes stay in the same
  session, subject to the harness's context handling, and reasoning runs at
  the CLI or provider default. The carried experience there is a session, not
  a strategy document. Raw histories beat distilled rules for Kimi K3. With
  Opus 5 they did not: raw histories scored 48.2, between EvoTest's 51.3 and
  ReasoningBank's 45.3. Distilled rules can lock in errors: after one failed
  combination, an EvoTest prompt told the agent not to try other untested
  combinations, including one that would have succeeded.
  https://arxiv.org/html/2610.08215
- [S] TextQuests gave models the official InvisiClues hint booklets for 25
  Infocom games. Progress went from 37.8% to 71.2% for GPT-5 and from 33.9% to
  68.0% for Claude Opus 4.1. The booklets hold tiered hints toward each
  puzzle's solution, not a walkthrough.
  https://arxiv.org/html/2507.23701v2
- [S] Dynamic Cheatsheet raised GPT-4o on Game of 24 from 10% to 99% once its
  notes held a Python solver. https://arxiv.org/abs/2504.07952
- [S] DemoEvolve had Claude Opus 4.7 rewrite the harness code around GPT-5.4
  over 10 iterations. Learning from its own runs alone, held-out StS2 Act 1
  clears went from 17% to 50% (floor 18.17 to 23.17). With human runs as
  evidence: 100% (floor 28.83). Over all five seeds the human-guided gain was
  +10.47 floors (95% interval 6.53 to 14.67), but three of those five are the
  development seeds the nine human runs were recorded on. Held-out means 2
  seeds × 3 rollouts, so 6 runs per arm.
  https://arxiv.org/html/2605.24539
- [S] In two-player Catan against an alpha-beta bot, Claude 3.7 deciding each
  turn won 16.4% (interval 3 to 30, over 20 games). HexMachina's player
  programs, evolved over 10 steps, won 38.4%, 49.2% and 54.1% with Claude 3.7,
  Mistral-large and GPT-5-mini as the orchestrator, over 10 × 100 games. The
  paper's default code writer is GPT-5-mini in every arm, so the labels name
  the orchestrator, not the author of the code. The alpha-beta bot wins 51.0%
  against itself. https://arxiv.org/html/2506.04651v2

### 4. Memory inside a run can matter as much as notes between runs

- [S] On ARC-AGI-3, a set of unfamiliar 2D games, keeping the model's
  reasoning across actions and summarizing context instead of truncating it
  raised GPT-5.6 Sol from 13.3% to 38.3% on the public set, scored as relative
  human action efficiency (RHAE). OpenAI estimates the average human tester at
  48% from the official gameplay logs. This is OpenAI's own report.
  [Unverified: the post does not say whether anything carried over between
  games.]
  https://openai.com/index/how-two-settings-tripled-our-arc-agi-3-scores/
- [S] In SpireBench, Opus 5 at low effort went from 0.30 to 0.90 acts with
  within-run notes on the held-out seeds. That is 10 seeds for one model, and
  the pooled effect was not significant. The same arm (themed reskin, xml
  notes, no bank) scored 0.30 acts for Opus 5 on the 10 evaluation seeds, so
  the 0.60 jump is no larger than the swing between the two seed sets.
  https://arxiv.org/html/2610.12596v2 (Tables 37 and 41)
- [I, numbers sourced] Within SpireBench, notes inside a run did not beat notes carried over
  from earlier runs once those were frozen. Within-run notes added 0.09 acts
  and −0.1 floors (p = 0.98 on floors). A frozen read-only bank on top of
  within-run notes added 0.11 acts and 2.1 floors (p = 0.062). Only banks
  written live along the chain added nothing (§1). The two comparisons use
  different seed sets and baselines.
  https://arxiv.org/html/2610.12596v2 (Tables 35 and 40)
- [I] The large within-run effect is ARC-AGI-3's, and it comes from a harness
  that kept reasoning and summarized context, not from notes. The studies use
  different metrics, so these numbers cannot show that one kind of memory
  beats the other.

### 5. A deep game can show a small notes lift

- [S] SpireBench's human data at A20 Ironclad: all players average 0.72 acts
  (462,224 runs); players with 1,000+ hours 0.87; players who had beaten Act 4
  before 1.23; four streamers 2.52 to 3.06, with 46% to 65% Heart wins. The
  best model, Fable 5.1 at max effort with notes, cleared 1.60 acts and won no
  run. GPT-5.6 Sol at max effort won 1 of its 10.
  https://arxiv.org/html/2610.12596v2 (Table 1)
- [I] Slay the Spire has a skill gradient of about four times in acts between
  average and expert humans, and model memory banks moved models by at most
  about 0.1 acts pooled over models. A small notes lift therefore does not show that a game is
  luck. It is the expected result for this instrument even in a game known to
  be deep.

### 6. What I could not find

- [S, absence] No study measures a frontier model's win rate with and without
  an accumulated strategy document in a game outside its training data with
  more than 10 runs per arm. No cross-run notes study tests Opus 5.5 at full
  effort. Learn2Play ran Opus 5.5 with in-session experience at the CLI or
  provider default effort, in hidden-rule games. No study tests notes on an
  ordered-symbol mechanic like the case
  track. I excluded COS-PLAY (https://arxiv.org/html/2604.20987), which
  fine-tunes an 8B model, and EpicStar
  (https://arxiv.org/html/2608.12626v1), whose memory comes from a rule-based
  bot playing StarCraft II.

## What this means for YARD

1. **Do not read the newcomer–expert gap as skill depth on its own.** [I, from
   §1, §2, §5] A notes-only expert will probably beat the newcomer by 0 to 10
   points. If the game were tuned until that gap reached 50 points, the tuning
   would be measuring the notes loop, not the game. BRIEF §5's sentence "A
   small gap means the game is luck" should read "a small gap means the game is
   luck *or* the expert is weak", until step 3 rules out the second case.
2. **Measure skill depth first with instruments whose sensitivity is known.**
   [J, from §5 and `auto-balance.md` §5] Use the search-budget ladder (Liu et
   al.'s strong-agent-against-weak-agent win rate) and the rung ladder in
   `llm-players.md` (Haiku, Sonnet and Opus without notes). A deep game spreads
   these rungs widely even when notes add little. The notes gap is the third
   signal, not the first.
3. **Calibrate the notes loop with controls before trusting it.** [J, from §1
   and §3] A negative control is a game variant in which choices do not change
   the outcome; there the gap must be zero. A positive control is a variant
   with a large search-ladder spread; if the notes loop finds no gain there,
   the loop is the bottleneck. Run both on paired seeds before any difficulty
   target leans on the expert.
4. **Build the expert as a harness, not as a document.** [I, from §3 and §4]
   The configurations that moved results a lot kept memory within the run,
   used short triggered skills, and turned lessons into code: helpers, checks
   and selectively triggered rules, evolved between runs and kept only when
   held-out seeds confirm them. In SpireBench a finished bank loaded read-only
   helped about as much as within-run notes, and banks written live along a
   chain did not, so cross-run notes enter the expert frozen and curated, not
   appended during play. For YARD, that means retained reasoning and
   summarized context within a run; triggered notes keyed to an encounter,
   lead or archetype; and an evolution step in which a strong model edits the
   expert's helper code, with Fable judging the hard cases. This fits the
   owner's "full playing harness" for the hard tier. Code helpers compute only
   what a careful human could, so the expert stays a player and does not
   become a search bot.
5. **Write notes so they cannot harden into wrong rules.** [I, from §2 and §3;
   updates the notes loop in `llm-players.md`] Each note names its trigger and
   links to the run records that support it. Raw run records stay retrievable.
   Long prose guides are not used. Each cycle counts cautious against
   risk-taking advice and checks heal, upgrade and shop choices against the
   search bot. The models' own SpireBench banks advised caution 7 to 1 (119
   against 17 memories, keyword-coded). DemoEvolve suggests, without measuring
   it, that static save-money advice can make an agent overly conservative.
6. **Size experiments for the gap you expect.** [I, binomial arithmetic, two
   arms, two-sided α = 0.05, power 0.8] At a 25% baseline, detecting a rise to
   75% takes about 15 runs per arm; to 50%, about 58; to 40%, about 152; to 35%,
   about 329; to 30%, about 1,251. Paired seeds cut these numbers. A claimed
   notes lift under about 15 points needs hundreds of runs, which matches this
   repo's lesson that deltas under about 15 points were noise.
7. **Freeze the expert before setting hard.** [I, from §4 and `llm-players.md`
   §1] Harness changes alone moved scores threefold on ARC-AGI-3, and Claude
   Code against OpenCode moved Opus 5's Learn2Play mean from 53.8 to 62.3. Set
   the hard tier (expert about 25%) against a pinned expert version: model,
   effort, notes version and harness commit. Recalibrate whenever any of these
   changes.
8. **Treat the 75% expert target as a hypothesis.** [J] The owner's numbers
   are the newcomer's 25% on regular and the expert's 25% on hard. The 75%
   regular figure is a maintainer decision (BRIEF §5). If a validated expert
   (steps 3 and 4) plateaus below 75%, report the rate and keep the game rather
   than make it more deterministic to reach the number.
9. **Keep rule discovery out of the gap.** [I, from §3] Learn2Play's large
   gains come from finding hidden rules. YARD's newcomer reads the wiki, so
   rules are not hidden. A better wiki raises the newcomer and narrows the gap,
   which is the intended effect, not lost depth. When newcomer losses trace to
   misread rules (the process measures in `llm-players.md`), fix the wiki, not
   the difficulty.

## Risks and unknowns

- [S] Every study here is small: 10 seeds per model (SpireBench), 10 runs per
  cell (AgenticSTS), 6 held-out runs (DemoEvolve), 3 trials per game
  (Learn2Play). All four are 2026 arXiv preprints with no venue listed, and
  the OpenAI ARC-AGI-3 figures are the vendor's own report.
- [I] SpireBench's memory ablation ran mostly weaker models, Opus 5 included,
  at low effort. Learn2Play found that stronger models use feedback better
  (smaller drops when instances change: Opus 5 0.59 against Sonnet 5 2.67), so
  Opus 5.5 at full effort may gain more from notes than these studies show. I
  found no direct test. The one pair available is small: in Learn2Play's
  OpenCode runs Opus 5.5 gained +23.0 against Opus 5's +21.3.
- [S] Slay the Spire is in training data; the reskin controls only part of
  that. StS2 is only partly outside it. Learn2Play's games are new, but their
  rules are hidden, which YARD's are not.
- [J] An expert whose code evolves will find exploits and degenerate lines.
  That is useful for balance, but it measures how far the game can be pushed,
  not how deep it is for a person. Report it beside the human playtest and do
  not substitute it.
- [S] Harness evolution can overfit its development seeds: DemoEvolve's
  Balatro self-rollout harness scored 19.33 on development seeds and 16.33 on
  held-out ones, below the 16.83 base. https://arxiv.org/html/2605.24539
- [J] If the validated expert stays near the newcomer, the owner's two
  anchors (newcomer 25% on regular, expert 25% on hard) nearly coincide and
  leave no room for a hard tier. That outcome would call for a design
  decision, not a rerun.
- [S, absence] I found no human data on how first-time deckbuilder players
  improve over their first ten runs, apart from one SpireBench author (1.00
  acts over the first 10 A20 runs, 1.10 over all 50).

## Verification

Checked on 2026-12-02 against the full text of each cited source (arXiv
HTML; SpireBench at v2, Learn2Play and DemoEvolve at their latest version,
v2), not against abstracts or summaries.

Load-bearing claims:

1. SpireBench memory across runs (+0.03, −0.06, +0.01; p ≥ 0.62; slope within
   ±0.021 acts per run; paired SD 7.0 to 8.7 floors; within-run notes 0.19 to
   0.28 acts, 19% to 25% Act 1, p = 0.50, interval −0.07 to +0.30):
   **confirmed** (Tables 35 to 37, Sec. K.3). The model list omitted
   GLM-5.3 Flash, the ninth model in the bank comparisons; added.
2. Frozen bank (Act 1 26% to 35%, acts 0.26 to 0.38, +2.1 floors, p = 0.062,
   interval −0.2 to +4.3, 6 of 8 higher; Fable 5.1 +2.0 at p = 0.094, GPT-6
   Astra +1.6 at p = 0.12; Opus 5 low 0.30 to 0.60 and 0.80; the quoted
   sentence): **confirmed** (Tables 40 to 42, Sec. K.5).
3. Reddit guide (about 7,000 words, screwyioux, January 2020; −1.9 floors,
   p = 0.016, interval −3.3 to −0.6, 7 of 8 lower; −9 points Act 1; bestiary
   null; "outside advice is not what was missing"): **confirmed** (Sec. D.6,
   Table 40, Sec. K.5, Sec. 4).
4. AgenticSTS (3/10 to 6/10, p ≈ 0.37; 18/30 against 7/20, p ≈ 0.148; all
   writes disabled in the five fixed-A0 cells; hand-written and
   template-filled skills both 6/10; episodic layer 6/10 with and without;
   ladder A6 to A8 against A2 to A4 with unequal run counts): **confirmed**
   (Table 2, Sec. 4.4 to 6.4, Table 4). **Qualified**: the 3/10 baseline also
   uses a stricter prompt, and the paper's prompt-matched skill effect is
   +2/10 (4/10 to 6/10); added to §2.
5. Learn2Play (Opus 5 Naive 36.6, gain −5.1; methods 45.3 to 51.3, AWM 37.8;
   Claude Code 62.3, +27.1; Opus 5.5 OpenCode 61.0, +23.0; top human +21.6;
   all-human peak 43.6; Opus 5 against Sonnet 5 slope drops 0.59 and 2.67):
   **confirmed** (Tables 1 to 3, App. B.3). **Corrected**: scores are
   normalized by a reference score that is an optimum only where proved, not
   always "the optimum"; "raw histories beat distilled rules" holds for Kimi
   K3 but not Opus 5 (raw 48.2 against EvoTest 51.3 and Reflexion 48.8); the
   coding-harness experience is a continuous session at default reasoning
   effort (App. B.2), not a strategy document.
6. DemoEvolve (held-out floor 18.17 to 14.67 or 18.17 with summaries;
   self-run evolution 17% to 50%, human-guided 100%, floor 28.83; +10.47
   floors, interval 6.53 to 14.67; 2 held-out seeds × 3 rollouts; Balatro
   19.33 / 16.33 against 16.83): **confirmed** (Tables 1 and 2, App. C and
   H). **Corrected**: the "overly conservative" quote describes web-retrieved
   knowledge in Balatro and is a suggested mechanism, not a finding about the
   StS2 summaries; it was placed after the summary result in §2 and cited as
   a finding in recommendation 5. Both fixed. **Qualified**: the +10.47 pools
   three development seeds on which the human runs were recorded.
7. Human skill gradient (all players 0.72 over 462,224 runs; 1,000+ hours
   0.87; prior Act 4 winners 1.23; streamers 2.52 to 3.06, 46% to 65% Heart
   wins; Fable 5.1 1.60 acts, no win): **confirmed** (Table 1). Added that
   GPT-5.6 Sol won 1 of 10, so "no model wins" should not be read into §5.
8. ARC-AGI-3 (13.3% to 38.3%, human average about 48%): **confirmed** in
   OpenAI's post. The scores are RHAE, now stated. "Nothing carried over
   between games" is not in the post and is marked unverified. **Corrected**:
   the §4 heading "Memory inside a run beats notes between runs" was not
   supported. Inside SpireBench, a frozen cross-run bank moved acts and floors
   at least as much as within-run notes, and the Opus 5 0.30 to 0.90 example
   equals the gap between the same arm on two seed sets (0.90 held-out, 0.30
   evaluation; Tables 37 and 41). Heading softened, both facts added, and
   recommendation 4 now says cross-run notes enter frozen and curated.

Other checks:

- LMAct (eight models, up to 512 episodes, quoted sentence; tasks also
  include a cheetah control task), TextQuests (25 games; GPT-5 37.8% to
  71.2%, Opus 4.1 33.9% to 68.0%; tiered hints, not a walkthrough), Dynamic
  Cheatsheet (Game of 24, 10% to 99%), COS-PLAY (8B model trained with GRPO
  and LoRA) and EpicStar (memory bootstrapped by a rule-based agent):
  **confirmed**.
- Catan (HexMachina): **corrected**. The 16.4% per-turn baseline is over 20
  games. The 38.4% / 49.2% / 54.1% labels name the orchestrator; the
  default code writer is GPT-5-mini in every arm, so they are not "programs
  that Claude, Mistral and GPT-5-mini wrote".
- SpireBench caution ratio "7 to 1": **confirmed** as 119 cautious against
  17 risky memories in the models' own banks (Sec. F.4), now stated that way
  in recommendation 5.
- Recommendation 6 sample sizes: recomputed with the two-proportion normal
  approximation without continuity correction (14.5, 57.7, 151.9, 328.5,
  1,250.7); now rounded up consistently to 15, 58, 152, 329 and 1,251.
- Recommendation 7 (Claude Code against OpenCode, 53.8 to 62.3) and the
  author's 1.00 / 1.10 acts: **confirmed**.
- Repo cross-references (`llm-players.md` lines on 0.19 to 0.28 and on
  skills raising wins; BRIEF §5's "A small gap means the game is luck"):
  **confirmed** present.
- Peer review: none of the four main papers lists a venue on arXiv; "without
  review" reworded to "no venue listed".
- Not checked: the working-notes file, and the judgment "mostly mid-tier
  models".
