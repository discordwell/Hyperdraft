# Where a cheap language model earns a place in a card-game bot, and how to wire Claude Haiku

Scope: published hybrids, in which a search or rule bot asks a language model for some decisions; the offline pattern, in which a model reads cards once and play needs no model; and the wiring for Anthropic's cheapest current model. Method: primary papers and vendor documents, fetched 2026-12-12, plus the repository's own LLM code. No API call or game was run.

Tags: **measured** means the source ran it. **argued** means the source states it without a test. **docs** means Anthropic's current API documentation. **third-party** means a measurement by someone other than the vendor. **ours** is arithmetic done here from the cited numbers. **guess** is a guess.

## Bottom line

1. **Search does the strategy; a model helps only inside a narrow slot.** PokéChamp put GPT-4o into three slots of a minimax search for Pokémon battles. Against the Abyssal rule bot it won 84%, where the same search's one-step-lookahead without a model won 44% (measured, [S1]). It lost about one third of its ladder games to the turn clock (measured, [S1]).
2. **A model playing the whole game loses to shallow search.** In Hearthstone, GPT-4o as the player won 60%, 24% and 12% against tree-search bots of levels 0, 1 and 2. A Q-network that read card text through an offline-trained encoder won 96%, 76% and 68% (measured, [S4]).
3. **The offline pattern works: a model writes the knowledge or the code once, and play needs no model.** Examples are code world models with LLM-written value functions [S7], heuristic ensembles chosen by self-play [S8, S9], and value functions improved in a self-play loop [S10]. In "Build, Don't Play", a Hearthstone Battlegrounds bot built by language-model agents answered 91% of play tasks in 0.03 s. Frontier models playing directly answered at most 63%, in up to 26 s (measured, [S6], abstract only).
4. **For Claude Haiku 5.5, a decision costs a fraction of a cent. Thinking, seconds and proof are what matter.** 1,000 decisions of 2,000 tokens in and 100 out cost $0.25. With a cached shared prefix they cost about $0.12, and in a batch with every cache hit about $0.06 (ours, from [D1]). Thinking is on by default and is billed as output. Left on, it could raise the cost to about $0.85–1.25 per 1,000 decisions and add 6–10 s each (guess, from third-party timings [T1]).
5. **Every one of the ten game notes in this folder found no live decision that needs a model.** That agrees with items 1–3. The research supports one offline Haiku pass per card, checked by a fire test, and a small client that is off by default (§6).

---

## 1. Hybrids: what the model decided, and what it measured

| System | Game | What the model decides | What code decides | Result | Tag |
|---|---|---|---|---|---|
| PokéChamp, Karten, Nguyen, Jin 2025 [S1] | Pokémon Showdown | Candidate moves, opponent's likely move and hidden stats, the value of leaf states | Damage calculator, one-step lookahead (turns to KO), simulator, usage statistics, minimax | 84% vs Abyssal with GPT-4o, 56% with Llama 3.1 8B; no-model lookahead 44%. 76% vs PokéLLMon (GPT-4o), 64% with the 8B model. Ladder Elo 1300–1500 | measured |
| PokéLLMon, Hu et al. 2024 [S2] | Pokémon Showdown | The whole action, with injected facts and voting | Type chart and move effects injected as text; turn feedback fed back | GPT-4 26% → 58% vs the heuristic bot with injected knowledge; 49% vs ladder humans | measured |
| Suspicion-Agent, Guo et al. 2023 [S3] | Leduc Hold'em | The whole action, with theory-of-mind prompting | None | +47 chips average over four bots, but −22 vs CFR+; "nearly one dollar" and "several minutes" per game; 100 games per pairing "due to budget" | measured |
| Xia et al., AAMAS 2025 [S4] | Hearthstone | Offline only: a fine-tuned T5 encodes card text; GPT-4 writes deck summaries once | A Q-network trained by self-play plays | 96/76/68% vs tree search L0/L1/L2; GPT-4o as player 60/24/12%. Test decks hold up to 50% unseen cards | measured |
| UrzaGPT, Bertram 2025 [S5] | MTG draft (17lands NEO picks) | The pick | None | Zero-shot GPT-4o 43% pick accuracy (38% when given full card text); random 22.1%; specialist model 68%; LoRA-tuned 8B model 66.2% | measured |
| Build, Don't Play, Ma and Wang 2026 [S6] | Hearthstone Battlegrounds | Language-model agents built the simulator and 23 bot versions in 20 days; the shipped bot is a PPO policy | The policy plays | Avg place 1.60 and 80% first places over its last 20 ladder records, vs 2.34 and 59% for the server's top ten; 0.03 s per decision vs up to 26 s for frontier models | measured (abstract only) |
| Code World Models, Lehrach et al. 2025 [S7] | 10 OpenSpiel games incl. Leduc, Gin Rummy | Offline: game code, legal moves, value heuristic, hidden-state inference | (IS)MCTS on the generated code | Beats or matches Gemini 2.5 Pro as the player in 9 of 10 games; 2 to 500 LLM calls per game, all offline | measured |
| Cardiverse, Li et al., EMNLP 2025 [S8] | 19 generated card games | Offline: 12 strategy prompts become Python scoring functions; with negated copies, 24 | Self-play picks a subset; at play the agent averages its scores. "Without calling LLMs in each game decision" | Win-rate advantage over random +16.3 (×10²) vs ≤ 2.3 for CoT, ReAct, Reflexion and Agent-Pro | measured |
| Strategist, Light et al. 2024 [S10] | GOPS, Avalon | Offline for GOPS: the model rewrites a Python value function from self-play feedback | MCTS plays GOPS | Score 1.5 vs −0.54 to 0.09 for other improvement methods; wins 52.5% vs ReAct, 61.1% vs ReCon | measured |
| Werewolf agent, Xu et al., ICML 2024 [S11] | Werewolf | Reasons and proposes candidate actions | An RL policy picks one candidate | Beats other LLM agents; human-level in human games | measured (abstract only) |
| CICERO, Meta FAIR 2022 [S12] | Diplomacy | The messages, grounded in chosen plans | A planning module predicts moves and picks plans | More than double the average human score over 40 games; top 10% of players with more than one game | measured |
| SwiftSage, Lin et al., NeurIPS 2023 [S13] | ScienceWorld (not a card game) | GPT-4 plans only when a trigger fires | A 770M model acts the rest of the time | Score 84.7 vs 36.4 (ReAct) and 45.3 (Reflexion); 757 tokens per action vs 1,971 and 2,983 | measured |

### 1.1 Where a model helped

- **Proposing and scoring candidates inside a search.** In PokéChamp the model filled three slots, and the model-free baseline lost 40 points of win rate (84% vs 44%) [S1] (measured). The authors credit the 1v1 puzzle result mainly to the one-step lookahead code, not to the model [S1] (argued). The paper has no ablation per slot.
- **Small models are usable inside search.** Llama 3.1 8B in PokéChamp's slots beat PokéLLMon running on GPT-4o 64% of the time [S1] (measured).
- **Reading card text into numbers, once.** Xia et al. encode card text offline and let a small network play. They report gains on decks of up to 50% unseen cards [S4] (measured).
- **Writing code and knowledge offline** [S6–S10] (measured), as in Bottom line item 3.
- **Language itself.** CICERO's language model writes messages, and a separate planner chooses the moves [S12] (measured). None of the ten draft games has a message channel.

### 1.2 Where a model was bad

- **Game facts.** Models "mistakenly claim non-existent type-advantage relationships or, even worse, reverse the advantage relationships". GPT-4 scored 84.0% on 324 type pairs. Injecting the type chart and move effects raised the win rate from 36% to 58% [S2] (measured). Suspicion-Agent reports that GPT-4 "struggles to consistently generate accurate mathematical equations" and that quality falls as prompts grow [S3] (argued).
- **Chain-of-thought.** Asking for reasoning before the action lowered PokéLLMon's win rate from 58% to 54%. It also raised the rate of switches on consecutive turns ("panic switching") from 6.2% to 10.8%. Voting over 3 samples raised the win rate to 64%, at 3 calls per decision [S2] (measured).
- **Predicting the opponent.** PokéChamp's top-1 accuracy on the opponent's next action was 13–16% [S1] (measured). It struggled against stall and heavy switching, and humans exploited it [S1] (measured, reported).
- **Drafting.** Zero-shot GPT-4o picked the human's card 43% of the time, against 68% for a specialist model. Full card text lowered it to 38% [S5] (measured).
- **Deterministic games against search.** GTBench reports that models "almost always fail" against simple MCTS in complete-information deterministic games, and stay competitive in probabilistic, incomplete-information ones [S14] (measured, abstract only).
- **Solver-grade play.** "All state-of-the-art LLMs underperform in playing optimal poker" [S15] (measured, abstract only). Suspicion-Agent on GPT-4 lost to CFR+ [S3] (measured).
- **Legality.** LLM policies make "frequent illegal moves" [S7] (argued). Untuned 7–8B models "largely do not adhere to the prompt" when drafting [S5] (measured).

### 1.3 How often, how fast, how much

- **Per-decision calls are slow against a game clock.** PokéChamp lost about a third of its ladder games on a 15 s per-turn increment with 150 s total [S1] (measured). Frontier models took up to 26 s per Battlegrounds decision, and inside a 1 s turn they kept at most 26% of tasks [S6] (measured, abstract only).
- **Per-game cost of a frontier model as the player:** about $1 per Leduc game on GPT-4 [S3] (measured).
- **Calling only on triggers cuts tokens.** SwiftSage hands control to the large model only when the agent is stuck (5 steps with no reward), the small model's action is invalid, the decision is critical, or an observation is unexpected. That gave 757 tokens per action, against 1,856 to 2,983 for prompting baselines that call every step [S13] (measured).
- **This repository.** The Cats Haiku tournament, through `claude -p`, took 128.6 minutes for 12 games: 10.7 min per game, with 30+ calls per game (`docs/games/cats_llm_tournament_results.md:3-5, 92`) (measured by the project). The adapter's docstring puts a call at about 3–8 s (`src/ai/cats_llm_adapter.py:15-17`) (argued).

### 1.4 The offline pattern

The model reads each card or rule once and writes a tag, a value or a short function. A rule or search bot then plays with no model. Published forms, from least to most ambitious:

1. **Card-to-feature.** The model encodes card text into features that the bot reads: Xia et al. [S4] (measured). Their deck summaries were written once by GPT-4.
2. **Heuristic functions chosen by self-play.** The model proposes 12 strategies, each becomes a scoring function, and self-play over 400 games per candidate picks the subset [S8] (measured). The authors put the pattern as "an LLM-free selection and aggregation process ... eliminating the need for costly runtime inference" [S9] (argued).
3. **Value functions improved against search.** The model rewrites the value function where MCTS and the game outcome disagree most [S10] (measured).
4. **Whole simulators.** In Code World Models the hard cases were Gin Rummy (transition accuracy 0.75 on test) and Hand of War. The authors put this down to multi-stage scoring logic learned from five trajectories [S7] (measured). That does not apply here, because the engine already exists.

All four keep the model's errors out of play: a wrong function loses its self-play selection, and a wrong tag fails a test. A per-decision model fails during play.

---

## 2. Claude Haiku 5.5: the facts the wiring depends on

All from Anthropic's documents fetched 2026-12-12 [D1–D8] (docs), except where tagged.

- **Model id `claude-haiku-5-5`**, released 2026-10-07, retirement not before 2027-10-07. The models overview calls it "fastest", for "high-volume, latency-sensitive tasks such as classification, extraction, and routing". Context 1M tokens, max output 128K [D2].
- **Price per million tokens, prompts up to 100,000 tokens:** input $0.10, output $0.50. A 5-minute cache write costs $0.125, a 1-hour write $0.20, and a cache read $0.01. Over 100,000 prompt tokens, every price is 5× higher. The Batch API is 50% off, and the discount stacks with the cache multipliers [D1]. Haiku 4.5, the previous model, costs $1 / $5 [D1].
- **Prompt caching** [D3]. The minimum cacheable prefix is 512 tokens; a shorter prefix silently does not cache. The default lifetime is 5 minutes, refreshed free on each hit, and `"ttl": "1h"` is optional. A cache entry "only becomes available after the first response starts", so parallel first calls all pay full price. Caches are isolated per workspace. Changing tools, the system prompt, `tool_choice`, thinking or effort invalidates part or all of the cache.
- **Rate limits** [D4]. At the Start tier Haiku 5.5 allows 4,000 requests, 2,000,000 input tokens and 400,000 output tokens per minute. Cache reads do not count toward the input limit. A "ramp limit" can return 429 (`ramp_limit_exceeded`) after a sudden burst even under those limits. The Start tier's spend cap is $500 per month. A spend-cap 429 has no `retry-after`, and retries fail until the month turns.
- **Batch API** [D5]. Up to 100,000 requests or 256 MB per batch. "Most batches" finish within an hour, and a batch can take up to 24 hours. Cache hits inside a batch are best-effort, "typically ... 30 percent to 98 percent". The docs advise the 1-hour lifetime for batches. `max_tokens: 0`, `stream` and `speed` are not allowed. Batch requests do not count against the Messages API rate limits.
- **Structured outputs** [D6]. `output_config.format` takes a JSON schema, and Haiku 5.5 supports it. The first use of a schema adds compile latency, and compiled grammars are cached for 24 hours from last use. Changing `output_config.format` "invalidates any prompt cache for that conversation thread". Numeric constraints such as `minimum` and `maximum` are **not supported**, and neither are string length limits. Output may break the schema on `stop_reason: "refusal"` or `"max_tokens"`. "A property that asks for the model's thinking or step-by-step reasoning might lead to a `reasoning_extraction` refusal. Ask for a short explanation instead."
- **Thinking** [D7, D8]. Adaptive thinking is on by default, and the default effort is `medium`. Thinking tokens "are billed as output tokens, even when the thinking text isn't returned". `thinking: {"type": "disabled"}` works at effort `low`, `medium` or `high`. "Telling the model in the prompt to answer directly didn't stop it from thinking." With thinking off, the model can skip a tool call it needs when JSON output is also requested; the bot design here uses no tools.
- **Sampling.** Non-default `temperature`, `top_p` or `top_k` returns a 400 on Haiku 5.5 [D7]. A call cannot be seeded, so the same prompt can give different answers.
- **Refusals.** Haiku 5.5 has "no server-side fallback". A refusal must be handled in the client, and resending the same request "usually returns another refusal" [D8].
- **Latency.** Anthropic publishes no number. Artificial Analysis measured about 215 output tokens per second at every effort. Time to the first answer token, which includes thinking, was 5.69 s at `low`, 9.67 s at `medium` and 17.13 s at `high`. The prompt length is not stated, and thinking-off was not measured [T1] (third-party). With thinking off, 100 output tokens take about 0.5 s at that speed, plus an unpublished time to first token. About 1 s per call in total is a guess. Measure p50 and p95 once an API key exists.

**What the repository has today.** No module calls the Anthropic API, and `anthropic` is not in `requirements-server.txt`. Claude is reached by a `claude -p` subprocess (`src/ai/llm/api_provider.py:181-256`, plus inlined copies in `cats_llm_adapter.py:43-104` and `clankers_llm_adapter.py:42-48`). The ai-core note §5 lists every call site (`docs/draft-door/ai-core.md:139-153`). Three habits would break on Haiku 5.5 or hide errors:

- `LLMConfig.temperature = 0.3` (`src/ai/llm/config.py:67`) would return a 400 on every Haiku 5.5 request if passed through.
- JSON is parsed by regex. A failed parse becomes schema defaults: `""`, `0.5`, `False` (`api_provider.py:282-325`). In `ultra.py:402` a missing field defaults to `should_play=True`. A bad answer then turns into a play without any error.
- Both bot schemas ask for a `reasoning` field (`cats_llm_adapter.py:196-214`, `llm/prompts.py:217-221`). The docs allow a short explanation and refuse requests for step-by-step reasoning, and [S2] measured that reasoning before the action lowered the win rate.

---

## 3. What a thousand decisions cost

Assumptions: each decision has 2,000 input tokens and 100 output tokens, with thinking off. Prices are Haiku 5.5's, for prompts up to 100,000 tokens [D1]. Cost per decision = (uncached × $0.10 + 5-minute write × $0.125 + 1-hour write × $0.20 + read × $0.01 + output × $0.50) / 1,000,000, and half that in a batch. All rows are ours.

| Setup | Extra assumption | $ per 1,000 decisions |
|---|---|---|
| Synchronous, no cache | — | **0.250** |
| Synchronous, 5-minute cache | 1,500 of the 2,000 tokens are a shared prefix; one write per 30-decision game, reads otherwise | **0.121** |
| Synchronous, 5-minute cache | 1,800 shared tokens, same | 0.095 |
| Batch, no cache | — | **0.125** |
| Batch + cache | 1,500 shared, every request hits | **0.058** |
| Batch + cache | 1,500 shared, 30% hits (the docs' low end), 5-minute writes on misses | 0.118 |
| Batch + cache | as above with 1-hour writes | 0.157, dearer than no cache |
| Synchronous, thinking on at `low` | about 1,200 thinking tokens (guess: 5.69 s × 215 tok/s [T1]) | 0.85 |
| Synchronous, thinking on at `medium` (the default) | about 2,000 thinking tokens (guess: 9.67 s × 214 tok/s [T1]) | 1.25 |

What follows from the table:

- Once the prefix is cached, the 100 output tokens are 40–55% of the cost. Short answers matter more than any further input saving (ours).
- A batch fits offline work only, since it can take hours [D5]. Inside a batch, caching pays only when the hit rate is high (ours, rows 5–7).
- At $0.25 per 1,000 decisions, a 30-decision game costs under one cent even without caching (ours). Dollars are not what limits a live model. Latency and proof are (§1.3, §5).
- **An offline card pass:** 1,500 shared tokens (rules and the tag schema), 400 per card, 250 out. That costs $0.32 per 1,000 cards synchronous without cache, and $0.09 in a batch with cache hits. With thinking on at about 2,000 tokens it costs $0.59 per 1,000 cards in a batch. The repository holds about 3,450 real MTG cards and about 4,400 custom ones (`CLAUDE.md`, "Card Sets"). Reading all of them costs $0.71 to $4.63 (ours). Offline, the cost allows thinking and a second, checking pass.

---

## 4. Design rules

### 4.1 When to call

1. **Never inside search, and never for what code can compute.** Legal moves, damage, lethal, card counts and known decklists stay in code. PokéChamp lost a third of its games to the clock with a model inside search [S1]. This engine runs about 4 to 40 games per second per core (`docs/draft-door/research/search.md:9`), so the search already needs the time.
2. **Prefer offline.** The default use is one pass per card or per deck that writes data the bot reads (§1.4). A live call needs its own paired test (§4.5) and a named decision kind on an allow list.
3. **Gate live calls.** Call only when search or the heuristic has produced a short list of legal candidates (two to eight) whose values are within a set margin. That margin is the "critical" trigger of [S13]. Also call for a choice code cannot score, such as a modal card with no profile, the one case `docs/draft-door/games/mtg.md:153` names. The model chooses among the candidates; it never invents an action [S11, S1].
4. **Give it facts, not memory.** Put the relevant card texts, rules and what the bot already knows into the prompt, as PokéLLMon had to with the type chart [S2]. Build the prompt only from the seat's own view (for SCP, `scp.public_board(state, viewer_id)`). The model must never see hidden cards.

### 4.2 The request

One request shape per decision kind, kept byte-stable across calls (field names from [D3, D6, D7]):

```python
client = anthropic.AsyncAnthropic(timeout=DEADLINE_S, max_retries=0)  # live play: no SDK retries
resp = await client.messages.create(
    model="claude-haiku-5-5",
    max_tokens=64,
    thinking={"type": "disabled"},
    output_config={"effort": "low", "format": {"type": "json_schema", "schema": CHOICE}},
    system=[
        {"type": "text", "text": GAME_RULES_AND_SCHEMA_NOTE},                       # per game, frozen
        {"type": "text", "text": MATCH_GLOSSARY, "cache_control": {"type": "ephemeral"}},  # both decklists + card texts, sorted
    ],
    messages=[{"role": "user", "content": SITUATION_AND_NUMBERED_CANDIDATES}],
)
CHOICE = {"type": "object", "properties": {"choice": {"type": "integer"}},
          "required": ["choice"], "additionalProperties": False}
```

- **The schema is fixed.** Check the candidate index range in code: the API has no `minimum` or `maximum`, and changing the schema per decision would reset the prompt cache and recompile the grammar [D6].
- **No reasoning field.** It risks a `reasoning_extraction` refusal [D6, D8], it costs output tokens, and it lowered win rate in [S2]. If a log line is wanted, add one fixed enum field, such as the candidate's role tag.
- **No `temperature`** [D7]. Check `stop_reason` before reading the content: `refusal` and `max_tokens` fall back (§4.4).
- **Keep the cached prefix at 512 tokens or more** [D3], or it does not cache. Two decklists with card texts will pass that. A rules block alone may not.
- **Warm before fan-out.** In a tournament, send one call per match and start the rest after its response begins [D3]. Ramp up slowly to avoid `ramp_limit_exceeded` [D4].
- **Offline passes differ:** use the Batch API, adaptive thinking at `medium` or `high`, and the 1-hour cache lifetime [D5]. The few extra dollars buy accuracy where nobody waits.

### 4.3 What to cache, and by what key

Three caches, each with its own key:

| Cache | Where | Key | Life |
|---|---|---|---|
| Prompt prefix | Anthropic's servers | The exact bytes of model + system blocks up to the breakpoint. Serialize decklists and glossaries in sorted order with no timestamps or object ids | 5 minutes, refreshed on every hit [D3] |
| Live answers | Local, per process or on disk | sha256 of (game, decision kind, engine rules version, prompt template version, model id, thinking and effort settings, a canonical situation: card names not object ids, unordered zones sorted, only the fields the prompt shows) | Until any part of the key changes |
| Offline card data | Committed to the repo next to the card set | (game, card name, sha256 of the card's rules text, cost and stats, tag schema version, model id) | Until the card or schema changes; a test fails when an entry is stale |

- The live answer cache also makes paired runs repeatable. Calls cannot be seeded [D7], so a rerun replays logged answers by key.
- The current disk cache keys card strategy by name alone and keeps it a year (`src/ai/llm/cache.py:37-51`). A changed card would keep its old answer.

### 4.4 Budget and fallback

- **Off by default.** Every bot plays a complete game with the model absent, which is the ai-core rule (`docs/draft-door/ai-core.md:229-234`).
- **The fallback is the choice the bot already computed**, never a schema default. It is used on timeout, connection error, 429, 5xx, `refusal`, `max_tokens`, unparseable JSON, or an index out of range.
- **Deadline per call.** Start with 2 s (guess) and set it from the measured p95. Use `max_retries=0` in live play: the SDK's 2 default retries would triple the wall time [skill reference]. Start the call concurrently with the bot's own search and take whichever result the deadline allows.
- **Caps:** a fixed number of calls per game per decision kind, and a dollar cap per process computed from the `usage` fields. Also set a spend limit in the Console below the tier cap [D4]. After three consecutive failures, stop calling for the session.
- **Log every call:** decision kind, key, `input_tokens`, `cache_read_input_tokens`, `cache_creation_input_tokens`, `output_tokens`, latency, outcome, and whether the answer differed from the fallback. A cache-read count of zero on repeat calls means something in the prefix changes between calls [D3].

### 4.5 How to prove the model helps

1. **Shadow first.** Run the bot with the call made but not acted on, and log the model's choice beside the bot's. If they agree on nearly every gated decision, the call cannot move the win rate much. Drop it before running games. The agreement threshold is a guess, to be set per game.
2. **Paired games.** Model-on and model-off bots play the same seeds and decks, with seats swapped, against the same opponent. This needs the per-bot RNG of ai-core units 7–8 (`ai-core.md:249-250`). Otherwise the model's different answers shift every later shuffle, and the two runs stop being paired. Chess engine testing scores game pairs as one unit (the pentanomial model). It stops with a sequential probability ratio test, which its authors say gives a "substantial saving of testing resources" [S16] (argued). Variance-reduction work in poker reports "more than a factor of 10" fewer hands needed [S17] (measured).
3. **A chance control.** Add a third arm that picks at random among the same gated candidates. A model that does not beat random selection among good candidates adds nothing beyond the gate.
4. **Report three numbers per decision kind:** the win-rate change with its interval from the harness (ai-core units 9–10, `ai-core.md:251-252`), dollars per game, and p95 seconds per call. Keep a call site only if the interval clears zero; otherwise delete it.

---

## 5. Sources

Papers and write-ups (what was read in brackets):

- [S1] Karten, Nguyen, Jin. "PokéChamp: an Expert-level Minimax Language Agent." ICML 2025. https://arxiv.org/abs/2503.04094 (HTML v1: method, Table 2, limitations).
- [S2] Hu et al. "PokéLLMon: A Human-Parity Agent for Pokémon Battles with Large Language Models." 2024. https://arxiv.org/abs/2402.01118 (HTML: strategies, ablations, failure modes).
- [S3] Guo et al. "Suspicion-Agent: Playing Imperfect Information Games with Theory of Mind Aware GPT-4." 2023, COLM 2024. https://arxiv.org/abs/2309.17277 (HTML v3: Table 1, limitations).
- [S4] Xia, Fang, Guo, Du, Xu. "Integrating Large Language Models with Reinforcement Learning for Generalization in Strategic Card Games." AAMAS 2025 extended abstract. https://aamas.csc.liv.ac.uk/Proceedings/aamas2025/pdfs/p2795.pdf (full 2 pages incl. Table 1).
- [S5] Bertram. "UrzaGPT: LoRA-Tuned Large Language Models for Card Selection in Collectible Card Games." 2025. https://arxiv.org/abs/2508.08382 (HTML v1).
- [S6] Ma, Wang. "Build, Don't Play: Self-Improving LLM Research Agents Develop a Hearthstone Battlegrounds AI That Rivals Top Players." 2026-10-24. https://arxiv.org/abs/2610.33845 (abstract page only).
- [S7] Lehrach et al. "Code World Models for General Game Playing." 2025, ICLR 2026. https://arxiv.org/abs/2510.04542 (HTML v1, first 100k characters).
- [S8] Li, Zhang, Sohn, Hu, Usman, Kapadia. "Cardiverse: Harnessing LLMs for Novel Card Game Prototyping." EMNLP 2025. https://arxiv.org/abs/2502.07128 (HTML v2: gameplay-AI section, Table 3).
- [S9] Li, Zhang, Kapadia. "Scalable Gameplay AI through Composition of LLM-Generated Heuristics." ICML 2025 Workshop on Programmatic Representations for Agent Learning. https://icml.cc/virtual/2025/49863 (abstract).
- [S10] Light et al. "Strategist: Self-improvement of LLM Decision Making via Bi-Level Tree Search." 2024. https://arxiv.org/abs/2408.10635 (HTML v3, first half).
- [S11] Xu, Yu, Fang, Wang, Wu. "Language Agents with Reinforcement Learning for Strategic Play in the Werewolf Game." ICML 2024. https://arxiv.org/abs/2310.18940 (abstract via search results).
- [S12] Meta FAIR Diplomacy Team. "Human-level play in the game of Diplomacy by combining language models with strategic reasoning." Science 2022. https://ai.meta.com/research/cicero/ (project page).
- [S13] Lin et al. "SwiftSage: A Generative Agent with Fast and Slow Thinking for Complex Interactive Tasks." NeurIPS 2023. https://arxiv.org/abs/2305.17390 (PDF pp. 5–9: switching rules, Table 1, cost paragraph).
- [S14] Duan et al. "GTBench: Uncovering the Strategic Reasoning Limitations of LLMs via Game-Theoretic Evaluations." NeurIPS 2024. https://arxiv.org/abs/2402.12348 (abstract via search results).
- [S15] Zhuang et al. "PokerBench: Training Large Language Models to become Professional Poker Players." AAAI 2025. https://arxiv.org/abs/2501.08328 (abstract).
- [S16] Stockfish developers. "Fishtest Mathematics." https://official-stockfish.github.io/docs/fishtest-wiki/Fishtest-Mathematics.html (page).
- [S17] Burch, Schmid, Moravčík, Bowling. "AIVAT: A New Variance Reduction Technique for Agent Evaluation in Imperfect Information Games." 2016, AAAI-17 workshop. https://arxiv.org/abs/1612.06915 (abstract).
- [S18] Wang et al. "Can Large Language Models Master Complex Card Games?" NeurIPS 2025. https://arxiv.org/abs/2509.01328 (HTML v5: Table 3 and fine-tuning results). It found that API models, zero-shot, scored win rates of 0.18–0.35 in DouDizhu and 0.00–0.02 in GuanDan, and that 7–9B models fine-tuned on 0.4–1M teacher-bot decisions per game approached the teachers.

Anthropic documents, fetched 2026-12-12:

- [D1] Pricing. https://platform.claude.com/docs/en/about-claude/pricing
- [D2] Models overview, and Claude Haiku 5.5 overview. https://platform.claude.com/docs/en/about-claude/models/overview ; https://platform.claude.com/docs/en/models/haiku-5-5/overview
- [D3] Prompt caching. https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- [D4] Rate limits. https://platform.claude.com/docs/en/api/rate-limits
- [D5] Batch processing. https://platform.claude.com/docs/en/build-with-claude/batch-processing
- [D6] Structured outputs. https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- [D7] Thinking. https://platform.claude.com/docs/en/build-with-claude/thinking
- [D8] Prompting Claude Haiku 5.5. https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5
- [skill reference] The bundled `claude-api` reference: SDK client defaults (`max_retries` 2, timeouts retried).

Third party:

- [T1] Artificial Analysis, "Claude Haiku 5.5" release page (output speed and time to first answer token by effort). https://artificialanalysis.ai/models/releases/claude-haiku-5-5

---

## 6. What this means for ten card games on one slow Python engine

Recommendations a planner can take or leave.

1. **No live model calls in any draft-door bot at first.** All ten game notes reached that conclusion independently (`games/cats.md:141`, `clankers.md:113`, `depths.md:104`, `finance.md:205`, `hearthstone.md:136`, `minecraft.md:108-112`, `mtg.md:153`, `pokemon.md:299-302`, `scp.md:152`, `yugioh.md:337`). [S1], [S4] and [S6] measured the same.
2. **Haiku's job is one offline pass per card.** It drafts a card profile or effect-table entry (role, targets, timing, value numbers) as JSON in the repo, keyed by name plus a text hash. A per-card fire test checks each entry, and the bot reads the JSON. Run it as a batch with thinking on. Every MTG card in the repo costs under $5 (§3). The task is generating data, not deciding moves.
3. **Build the single client of ai-core §7.8 with the settings in §4.2–4.4.** Delete the `claude -p` providers, the regex JSON parsing with schema defaults, the `temperature` pass-through, and the name-only card cache (§2).
4. **A live call needs four things:** an allow-listed decision kind, a gate (close candidates, or no profile), a deadline with the bot's own choice as fallback, and a paired test that clears zero (§4.5). The only candidate named so far is an MTG modal choice on a card with no profile. A census test should keep that number at zero.
5. **"Ultra" should mean a larger search budget, not a model per turn.** The game notes say the same (`hearthstone.md:136`, `scp.md:152`). Per-decision models lost to shallow search [S4] and were nearly 900 times slower than a built bot (26 s against 0.03 s) [S6].
6. **Stronger models earn their keep offline as builders and sparring partners.** They can propose evaluation functions or priors, with the harness choosing among them by paired self-play [S8, S10]. They can also look for lines the bot misses, saved as regression positions (`scp.md:152`). At 4–40 games per second per core, scoring one candidate over 400 games takes about 10–100 s of CPU (ours). That is affordable offline and not on the shared machine during a tournament.
7. **No model writes the player's text.** The owner wants less text on screen. Move explanations come from templates over events, as the game notes say, and flavor text is static card data shown on right-click.
8. **Operations:** an API key on the deploy host with a Console spend limit set; the Start tier's limits are far above what bots need [D4]. Offline passes go through the Batch API, which has its own limits and no ramp limit [D4, D5].
