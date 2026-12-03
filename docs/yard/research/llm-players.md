# Language-model players as playtesters

Research brief for HYPERDRAFT YARD, 2026-12-02. Tags: **[S]** sourced (URL
inline), **[I]** inferred from sources, **[J]** my own judgment. Working notes:
`docs/yard/research/notes/llm-players.notes.md`.

## Findings

### 1. The harness can move results as much as the model

- [S] Epoch's SpireClimb plays Slay the Spire through screenshots, with notes
  kept across compaction and 15 attempts per character on fixed seeds. A setup
  bug withheld the Neow bonus; fixing it moved GPT-6 Astra's StS1 Ascension 20
  Heart win rate from 16.7% to 33.3%. The same fix left GPT-6.1 Sol flat (20% to
  18.3%, which Epoch calls noise). Normalized mouse coordinates moved Gemini 4
  Hydrogen's score from 8% to 14% and did nothing for Muse Ember. So the effect
  depends on the model, and each StS1 figure rests on 60 runs.
  https://epoch.ai/benchmarks/spireclimb
- [S] Without a harness, raw frontier vision models complete "effectively 0%"
  of the PokeAgent route, and generic CLI harnesses (Claude Code, Codex CLI,
  Gemini CLI) misjudged their own progress over long runs.
  https://arxiv.org/html/2603.15563
- [S] In BALROG, several models play worse with visual input than with text.
  https://arxiv.org/abs/2411.13543
- [S] Claude Plays Pokémon used three tools, a knowledge base capped at about 8k
  tokens, and a history summary about every 30 cycles. Giving the model its
  location as text stopped it inventing zone transitions. Memory the model had
  to load itself went underused, so memory stays in the prompt. Hershey judged a
  configuration by running it about ten times against milestones.
  https://latent.space/reading/claude-plays-pokemon/ (a secondary write-up; I
  found no primary Anthropic write-up.)

### 2. Interface practice for card games

- [S] SpireBench (20 models, StS Ascension 20) sends JSON state and takes tool
  calls. The prompt shows only what a human sees, plus a rules compendium and
  no strategy advice. Unaffordable items show "(can't afford)"; an illegal call
  is refused with the valid tools for that screen; the model states the energy
  it expects to have left, and the harness rejects a mismatch. A whole turn goes
  in one batch, interrupted when something unpredictable happens. One action per
  response cost 23% more and cleared 0.07 fewer acts. Tool errors ran at 0.8 per
  100 calls. The paper does not ablate the guards, so it does not show what they
  contribute to that rate. The one harness change it reports for tool errors is
  keeping one conversation for the whole run, which raised them to 2.2 per 100
  calls. https://arxiv.org/html/2610.12596v2
- [S] AgenticSTS builds every decision from a fresh prompt of typed slots
  (operator prompt, a schema per screen type with its legal actions, game
  knowledge, run summaries, triggered skills) with no transcript. A median run
  took 67 strategic calls; a fast tier or plain code handled about 500 more.
  Two open-source StS2 agents that keep a transcript (STS2MCP, CharTyr) used 66
  to 90 times more fresh tokens per score point, with prompts growing from about
  9k to 500k tokens (500k in the worst run). The authors call this an
  operational comparison, not a controlled ablation: part of the gap comes from
  batching decisions, and their own token counts are estimates of about 5k per
  strategic call. https://arxiv.org/html/2607.02255v1
- [S] AlphaDefect, a PPO network for StS2 (a reinforcement learner, not a
  language model), lost 8.3 win-rate points when the engine stopped computing
  "consequences of public information" for it: each card's damage and block
  after modifiers, and the HP lost by ending the turn now. The ablation is one
  character (Ironclad), continued from a checkpoint with those inputs zeroed,
  1,000 seeds of greedy play: 57.3% to 49.0% (95% interval −12.0 to −4.6). The
  draw pile is shown sorted, so its order stays hidden.
  https://arxiv.org/abs/2611.31076
- [S] BalatroBench counts executable, non-executable and missing tool calls,
  and cost per call, over 5 seeds × 3 plays. https://balatrobench.com/about.html,
  https://gigazine.net/gsc_news/en/20260213-balatrobench

### 3. How model players differ from humans

- [S] At StS1 Ascension 0, Opus 5.5 wins 93% and Sonnet 5.5 83%. At Ascension 20
  with the Heart, every Claude model wins 0% (published 2026-10-14, before the
  Neow fix; Epoch does not say whether Claude models were rerun). At StS2
  Ascension 10, Opus 5.5 wins 7% and GPT-6 Astra 35%. Runs allow notes and
  wiki lookups. "All models we tested showed substantial pre-existing knowledge
  about StS1"; Epoch calls StS2 largely outside training data.
  https://epoch.ai/publications/ai-systems-are-improving-rapidly-at-slay-the-spire-and-its-sequel
- [S] Mega Crit reports an average Ascension 0 win rate of 16% in StS2 and 9% in
  StS1, about 17% at StS2 Ascension 10, and 25% overall across 240 million StS2
  runs. It does not say whether the average is per run or per player, and
  publishes no first-run figure.
  https://megacrit.com/news/2026-5-22-neowsletter-issue-22/
- [S] In SpireBench the best models clear 1.50 to 1.60 acts against 0.72 for the
  average human Ascension 20 run, winning Act 1 like experts and then falling
  behind. They are too cautious: 0.9 to 1.4 Act 1 elites (human average 2.0,
  experts 2.6), rest at 57 to 75% of rest sites (23% and 9%), and reach the Act
  1 boss with a median 90% of HP (experts 53%). They skip the card reward after
  8% of fights (humans 23%). On puzzles, accuracy falls from 72% when the payoff
  is one turn away to 48% when it comes after the fight. Weak models miss lethal
  11.7% of the time, strong models 0%. Renaming every game term cut the mean Act
  1 win rate from 31% to 22% across 11 models; single models moved from −50 to
  +20 points. A maximum-effort run cost $60.62 on Opus 5. The Claude models
  tested are Fable 5.1, Opus 5, Sonnet 5 and Haiku 4.5, not the 5.5 generation.
  https://arxiv.org/html/2610.12596v2
- [S] Test agents without personas converge on repetitive strategies. Even with
  personas, MIMIC's agents covered about half the code that seven human testers
  did in Shattered Pixel Dungeon (30.5% against 60.0%).
  https://arxiv.org/html/2510.01635v1
- [S] Weak models hit a floor: Flash-Lite stayed at 13 to 33% of milestones
  under every self-improving harness. One agent that rewrote its own tools
  pressed Down 842 times. https://arxiv.org/html/2605.09998v1

### 4. Memory and strategy notes across runs

- [S] In SpireBench, notes within a run raised acts cleared from 0.19 to 0.28.
  Memory carried across runs gave no clear gain; a finished bank frozen and
  loaded on ten unseen seeds added about two floors, at p = 0.06 to 0.12. Of
  final memories, 17% were false, only 5 of 20 models ever deleted one, and
  banks holding more of a model's own errors predicted fewer acts (ρ = −0.67).
  Cautious advice outnumbered risk-taking seven to one.
  https://arxiv.org/html/2610.12596v2
- [S] AgenticSTS writes a skill only if an A/B test with 3 resamples wins 2 of 3
  with no harmful outcome. Skills raised wins from 3/10 to 6/10 (p ≈ 0.37,
  directional). Skills built from Gemini's games lowered DeepSeek's mean score
  by 18.1% and raised Qwen's by 84.5%; both still won 0 of 5. Transfer across
  model families is unpredictable, not reliably harmful.
  https://arxiv.org/html/2607.02255v1
- [S] In Continual Harness, most memory entries the agents wrote sat unused.
  https://arxiv.org/html/2605.09998v1

### 5. Search combined with a model

- [S] PokéChamp puts an LLM inside minimax to propose moves, predict the
  opponent and value positions. With GPT-4o it beat the strongest rule-based bot
  84% of the time. https://arxiv.org/abs/2503.04094
- [S] AlphaDefect wins 62 to 77% of StS2 Ascension 10 runs greedily and 68 to 80%
  with test-time search; human runs win 11 to 20%.
  https://arxiv.org/abs/2611.31076

### 6. Validity as testers and as judges of fun

- [S] GPT-4 with chain of thought tracked human boss difficulty in StS at
  r = 0.871 (Act 1) and 0.710 (Act 2), above a rule-based expert bot (0.742,
  0.482). A near-optimal Wordle solver reached r = 0.075, not significant. The
  authors advise using models for relative difficulty, calibrated on a few
  human-played challenges. https://arxiv.org/html/2410.02829v1
- [S] An agent's best-case performance can track human pass rates better than
  its average. https://arxiv.org/abs/2107.12061
- [S] On 121 new games, rated by 450+ people as novices before any play,
  directly prompted models' fun ratings matched people poorly. Reasoning models
  captured more of the human variance, but unevenly: more advanced models were
  not consistently closer to people on fun. The o3-to-GPT-5 result, where
  agreement with people fell as agreement with the game-theoretic optimum rose,
  is about payoff (fairness) judgments, not fun.
  https://arxiv.org/html/2510.10930v1
- [S] MeepleLM predicts ratings from a rulebook and a persona, without play.
  Against real ratings on 207 games, GPT-5.1's Kendall τ is 0.26 with "severe
  central tendency bias"; the fine-tuned MeepleLM reaches only 0.28. In one
  polarized case study, general models clustered scores at 7 to 9 and missed the
  negative reviews. Removing the rulebook from MeepleLM's own input cut factual
  correctness from 98.86 to 59.87. https://arxiv.org/html/2601.07251v4
- [S] Model judges show position, verbosity and self-preference bias
  (https://arxiv.org/abs/2306.05685), worst when options are close
  (https://arxiv.org/html/2406.07791v1). Simulated respondents flatten opinion
  and underrepresent minority views (https://arxiv.org/abs/2507.02919).
- [S] I found no study that checks model reports of boredom or fun, written
  after real play, against human reports for a deckbuilder.

### 7. Prices

- [S] Per million tokens, in and out: Haiku 5.5 $0.10 and $0.50 (prompts up to
  100k tokens; $0.50 and $2.50 above), Sonnet 5.5 $2 and $10, Opus 5.5 $4 and
  $20, Fable 5.2 $8 and $40. Opus 5, which SpireBench used, is $5 and $25. Cache
  reads cost 0.1x the input price or less. The Batch API is 50% off.
  https://platform.claude.com/docs/en/about-claude/pricing

## What this means for YARD

### The agent protocol the game core exposes

1. [J, from §1] The core offers text decisions, not pixels: `observe` returns
   the screen type, visible state, `legalActions[]` and `derived`. Browser play
   belongs to phase 6 validation.
2. [J, from §2] Each legal action has a stable name and a typed screen: combat,
   case track, draft, lead board, shop, upgrade, or event. Blocked options are
   listed with a marker. An illegal action gets the legal set back, and the full
   state is resent after two refusals.
3. [J, from AlphaDefect, an RL network and so only an analogy for model
   players, and the Pokémon location text] `derived` holds what a
   careful human can work out from public information: incoming damage after
   block, the case symbols still needed in order, drinks against the drunk
   threshold, and days before each lead goes cold. It matches the UI and hides
   nothing extra. Only Tier 1 bots get an oracle.
4. [J, from SpireBench] A combat turn is one batched plan, interrupted when a
   draw or random event breaks it. The player states the end state it expects
   (HP, symbols placed), and the core logs any mismatch as a free confusion
   signal.
5. [J] Every decision logs seed, state hash, model, notes version, legal set,
   choice and a one-line rationale, so replays and comparisons are exact.
6. [I, from the Neow bug] Tier 0 tests the agent's view too: the rendered
   observation must convert back to the core state exactly.

### Scaffold for each tier

- **Turn player (Haiku 5.5).** [J, from AgenticSTS and SpireBench's
  one-conversation result] A fresh prompt each turn: a
  cached fixed prefix (rules, card glossary, notes for this encounter), then the
  observation, no transcript. [I, from §3] Haiku may sit below the tactical
  floor; the evidence comes from Haiku 4.5 and Flash-Lite, and no study tested
  Haiku 5.5. Gate it with about 100 puzzles whose best answers come from search.
  SpireBench gated with 123 authored puzzles "with a known best answer"; how it
  found those answers is unverified. If Haiku falls far short of Opus, move turn
  play to Sonnet rather than add scaffolding. Code makes choices with no
  strategy in them.
- **Run driver (Opus 5.5; Fable for audits).** [J] Only the strategic calls:
  draft, leads, timing of non-encounter actions, shop, upgrade. [I] It keeps
  within-run notes, which helped in SpireBench, and forecasts its chance of
  surviving the act, which the harness scores as a health check.
- **Expect too much caution.** [I, from §3] YARD's four non-encounter actions
  per act resemble rest sites, where models heal at 57 to 75% of visits against
  23% for humans. Compare heal, upgrade and shop choices with the search bot before
  tuning that economy from model behavior.
- **Codex second opinion.** [J, from the homogenization result and the
  unpredictable cross-family skill transfer in §4] Codex keeps its own notes and
  never reads Claude's, so the two stay independent checks. A finding is robust
  only when both families report it.
- **Model proposes, search checks.** [J, from §5] Search audits the model player
  and does not play for it. After each turn, the core computes the best line and
  logs the gap in HP and symbols as tactical error. That separates "encounter
  too hard" from "player misplayed". Search-guided play stays in Tier 1.

### The strategy-notes loop

- [J, from §4] Notes are proposals. Between runs the driver proposes edits; a
  note survives only if replaying the same encounter seeds (3 or more resamples,
  plus held-out seeds) improves the outcome with no harmful case. The harness
  checks every rules claim against the content data and rejects false ones.
  Cap notes at about 8k tokens, require a deletion pass each cycle, and key each
  note to a trigger: an encounter, enemy or archetype.
- [J, the owner's idea] Develop strategy per encounter: fix one encounter and a
  set of decks, sweep seeds, have the model write a strategy, confirm by replay.
- [J] A player with notes stands in for an experienced player; one without
  notes, for a first-time player. Run both every time.

### Measuring "a competent first-time player"

- [I] The working definition (strong model, first run, no notes) may play
  better than a human first-timer, but the evidence is weak. Opus 5.5 wins 93%
  at StS1 Ascension 0, where Mega Crit's average run wins 9%. Both sides of that
  comparison are loose: Epoch's runs allowed notes and wiki lookups on a game
  every model already knew, and Mega Crit's average covers all players and is
  not a first-run rate. Memorized knowledge matters: renaming the terms in
  SpireBench cut mean Act 1 win rate from 31% to 22%, about 29% of the wins,
  and up to 50 points for single models. On StS2, which Epoch calls largely
  outside training data, Opus 5.5 wins 7% at Ascension 10 against about 17% for
  Mega Crit's average A10 run, though players who reach A10 are experienced. In
  a new game a model brings genre knowledge, as a human genre veteran would, but
  no game knowledge. Treat "plays better than a first-timer" as a hypothesis the
  ladder below tests.
- [J] Calibrate the definition instead of declaring it. Run a ladder: Haiku,
  Sonnet and Opus without notes, Opus with notes, and the search bot. At review
  stop 2 (playable Act 1), collect a few human first runs of Act 1 and pick the
  rung whose Act 1 clear rate and HP loss match them. Tune the full game so that
  rung wins about one run in four.
- [I, binomial arithmetic] At a 25% win rate, 100 independent runs give a 95%
  interval of about ±8.5 points, and 40 runs ±13.4. Budget at least 100 first
  runs, each with fresh context and a fresh seed.
- [J] Report process measures per rung: illegal actions, symbol-order errors,
  expected-versus-actual mismatches, and tactical error. They show whether a
  loss came from difficulty or from confusion.

### Which fun signals to trust

- **From numbers** [J, from §6]: win and damage distributions per encounter,
  turns per encounter, pick rates and win deltas, near-automatic picks,
  archetype viability, decision closeness (the search-value gap between the two
  best options), leads gone cold, symbol starvation, drink use.
- **From models, when grounded** [J, from the rulebook result]: confusion
  (misstated rules, illegal actions, misread cards), unclear wording, candidate
  dominant lines, and bugs. Each claim cites turn IDs; a validator rejects
  claims the log does not support, and replay confirms dominant lines.
- **Not from models** [J, from §6]: numeric fun or boredom ratings. Models do
  not tire, so boredom comes from numbers: repeated identical turns, turns with
  one sensible play, encounter length. Moments that models say landed are leads
  for the human review stops, not evidence.
- [J] When a model compares two versions, ask both orders and both families.

### Cost

- [I, from §2 and §7] Tiering and short cached prompts are the main levers. Haiku
  5.5 input costs 1/40 of Opus 5.5. At about 67 strategic calls per run, an Opus
  driver should cost far less than SpireBench's $60.62 maximum-effort run, in
  which Opus 5 (priced above Opus 5.5) made every decision. The Batch API is
  asynchronous, so use it for report synthesis and puzzle suites, not live play.

## Risks and unknowns

- [I] Models over-heal, avoid elites and rarely skip cards. A game tuned on model
  players may reward caution more than humans feel it does.
- [I] I found no validation of model fun or boredom reports written after real
  play; the fun studies in §6 rate games before play or from the rulebook. That
  part of Tier 2 rests on no evidence.
- [I] Haiku may sit below the capability floor, and strategy notes may not
  transfer between runs. The puzzle suite and the replay gate will tell.
- [S] Most 2026 results use 10 to 15 runs per cell, so their gains are
  directional. AlphaDefect's 1,000-seed ablation is the exception.
- [J] I found no data on how models handle ordered symbol puzzles like the case
  track. Model confusion there may differ most from human confusion.
- [S] SpireBench, AlphaDefect and AgenticSTS are unreviewed 2026 preprints. The
  Claude Plays Pokémon details are secondhand. I did not test Codex as a player.

## Verification

Checked 2026-12-02 by a second agent, which opened every cited source. Outcomes:
**confirmed** (source says it, same numbers), **corrected** (the brief above now
says what the source says), **unverified** (could not confirm).

Load-bearing claims:

1. Harness swings (SpireClimb). **Confirmed** 16.7% to 33.3% (Astra, Neow fix)
   and 8% to 14% (Gemini 4 Hydrogen, coordinates). **Corrected** by adding what
   the brief left out: the same Neow fix left GPT-6.1 Sol flat (20% to 18.3%)
   and the coordinate change did nothing for Muse Ember. "As much as model
   choice" holds for Astra only, so the §1 heading now says "can".
2. Batching and guards (SpireBench). **Confirmed** +23% cost, −0.07 acts, +3.0
   calls per floor, 0.8 tool errors per 100 calls, the "(can't afford)" and
   "(DISABLED)" markers, refusal with the valid tools, and the declared-energy
   check. **Corrected** a causal reading: the paper does not ablate the guards,
   so it does not show they "keep" errors at 0.8. Added its one tool-error
   ablation (one conversation per run: 2.2 per 100 calls).
3. Fresh typed prompts (AgenticSTS). **Confirmed** 67 strategic calls, about
   500 fast-tier or mechanical decisions, 66 to 90 times more fresh tokens per
   score point, 9k to 500k. **Corrected** by adding the authors' caveats: two
   competitor agents, an operational comparison and not an ablation, partly a
   batching effect, own tokens estimated; 500k is the worst single run.
4. Overcaution (SpireBench). **Confirmed** rest 57 to 75% against 23% and 9%,
   elites 0.9 to 1.4 against 2.0 and 2.6, median 90% HP against 53% (top four
   models), 17% false memories, caution over risk 7 to 1 (119 to 17), no clear
   cross-run gain. The paper lists 23% and 9% in the same order as telemetry
   then experts without labeling them again; the brief follows that order.
   Added the frozen-bank result (about two floors, p = 0.06 to 0.12).
5. Difficulty tracking (Xiao and Yang 2024). **Confirmed** r = 0.871 and 0.710
   (GPT-4 with chain of thought), expert bot 0.742 and 0.482, Wordle solver
   r = 0.075 (p = 0.124), and the advice to use models for relative difficulty
   calibrated on one or a few human-tested challenges.
6. Models as fun judges. **Confirmed** MeepleLM's GPT-5.1 τ = 0.2555 and the
   98.86 to 59.87 rulebook ablation. **Corrected** three points. The fall in
   agreement with people as agreement with the optimum rose (o3 to GPT-5) is
   about payoff judgments, not fun; for fun the paper says only that results are
   jagged. The human ratings were made before play. The 7-to-9 clustering is
   from one polarized case study; the aggregate finding is central tendency
   bias, and MeepleLM predicts from the rulebook without play. The
   recommendation against numeric fun ratings still stands on these results.
7. Model versus human first-timer. **Confirmed** Opus 5.5 93% at StS1 A0 and
   Mega Crit's 9% (StS1) and 16% (StS2). **Corrected** the inference: Epoch's
   runs allowed notes and wiki lookups on a game every model knew, Mega Crit's
   average is not a first-run rate, the renaming loss was "only 9 points" as a
   mean but about 29% of wins and up to 50 points per model, and on StS2 Opus
   5.5 wins 7% at A10 against Mega Crit's ~17%. "Probably plays better than a
   human" is now "may", a hypothesis for the calibration ladder.
8. Engine-computed consequences (AlphaDefect). **Confirmed** −8.3 points
   (57.3% to 49.0%, 95% interval −12.0 to −4.6). **Corrected** the framing: it
   is an RL network, one character, an ablation continued from a checkpoint, so
   it is an analogy for model players rather than evidence about them.

Other numbers checked:

- **Confirmed**: PokeAgent "effectively 0%" and CLI-harness progress errors;
  BALROG vision deficit; Claude Plays Pokémon (three tools, ~8k knowledge base,
  ~30-step summaries, location text, memory kept in prompt, ten runs per
  configuration, via the Latent Space write-up); BalatroBench's three call
  categories and cost per call (the 5 seeds × 3 plays figure is from Gigazine,
  not the about page); SpireBench's 1.50 to 1.60 acts against 0.72, 8% against
  23% fights with no card taken, 72% and 48% puzzle accuracy, 11.7% against 0%
  missed lethal, 31% to 22% renaming, $60.62 on Opus 5, 0.19 to 0.28 within-run
  notes, 5 of 20 models deleting, ρ = −0.67; AgenticSTS skill gate and 3/10 to
  6/10 (p ≈ 0.37); Continual Harness Flash-Lite 13 to 33% (minimalist 20%), the
  842 Down presses, and unused memory entries; PokéChamp 84%; AlphaDefect 62 to
  77% greedy, 68 to 80% with search, humans 11 to 20%; Roohi et al. best-case
  performance; MT-Bench biases; position bias worst on close answers;
  homogenization of simulated respondents; Mega Crit's 240M runs and 25%; all
  prices, cache multipliers and the Batch discount; Haiku 5.5 at 1/40 of Opus
  5.5 input; the binomial intervals (±8.5 at n = 100, ±13.4 at n = 40).
- **Corrected**: MIMIC's half-of-human code coverage belongs to agents *with*
  personas (30.5% against 60.0%), not without. AgenticSTS's cross-family
  transfer was −18.1% for DeepSeek but +84.5% for Qwen (both 0 of 5 wins), so
  the Codex recommendation no longer cites it as harm. The Claude 0% at A20
  Heart predates the Neow fix. SpireBench tested Haiku 4.5 and Opus 5, not the
  5.5 models; the turn-player and cost notes now say so.
- **Unverified**: how SpireBench found its 123 puzzles' best answers (its
  Appendix M did not load in either HTML or PDF), so the brief no longer says
  SpireBench took them from search. Whether Epoch reran Claude models after the
  Neow fix.
